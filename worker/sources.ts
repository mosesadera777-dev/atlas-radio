import { publicUrl } from "./guard";
import { decodeText, readIcy } from "./icy";
import { rawIcyRequest } from "./raw-icy";
import type { NowPlaying } from "../src/types/now-playing";

export interface Found {
  text: string;
  source: NonNullable<NowPlaying["source"]>;
  /** What the server calls itself. Helps to recognize titles that are only the station's name. */
  stationName: string;
  /** Some stations send the address of the cover along with the title. */
  cover: string | null;
}

export type Guard = (value: string, base?: string) => URL | null;
export const guardFor = (ownHost: string): Guard => (value, base) => publicUrl(value, base, ownHost);

const USER_AGENT = "AtlasRadio/1.0 (+https://atlas-radio.com)";
const HOPS = 5;
const TEXT_LIMIT = 200_000;

/** Follows redirects by hand, so that every address on the way passes the guard. */
async function open(start: URL, guard: Guard, signal: AbortSignal, headers: Record<string, string> = {}): Promise<{ res: Response; url: URL } | null> {
  let url = start;
  for (let hop = 0; hop < HOPS; hop++) {
    const res = await fetch(url, {
      headers: { "User-Agent": USER_AGENT, Accept: "*/*", ...headers },
      redirect: "manual",
      cache: "no-store",
      signal,
    });
    if (res.status < 300 || res.status > 399) return { res, url };
    res.body?.cancel().catch(() => {});
    const next = guard(res.headers.get("location") ?? "", url.href);
    if (!next) return null;
    url = next;
  }
  return null;
}

/** The start of a text answer. A stream that never ends must not fill the memory. */
async function readText(res: Response): Promise<string> {
  if (!res.ok || !res.body) return "";
  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (size < TEXT_LIMIT) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value);
      size += value.length;
    }
  } finally {
    reader.cancel().catch(() => {});
  }
  const all = new Uint8Array(size);
  let at = 0;
  for (const chunk of chunks) {
    all.set(chunk, at);
    at += chunk.length;
  }
  return decodeText(all);
}

async function getText(url: URL | null, guard: Guard, signal: AbortSignal): Promise<string> {
  if (!url) return "";
  try {
    const opened = await open(url, guard, signal);
    return opened ? await readText(opened.res) : "";
  } catch {
    return "";
  }
}

const imageUrl = (value: string): string | null => (/^https:\/\/\S+\.(jpe?g|png|webp)(\?\S*)?$/i.test(value) ? value : null);

// ----------------------------------------------------------------------- HLS

/** The title of the newest segment in a media playlist. */
export function titleFromPlaylist(text: string): string {
  const infos = [...text.matchAll(/^#EXTINF:[\d.]*\s*,(.*)$/gm)].map((m) => m[1].trim()).filter(Boolean);
  const last = infos.at(-1) ?? "";
  if (!/\b(title|artist)="/.test(last)) return last;
  const attr = (name: string) => new RegExp(`\\b${name}="([^"]*)`).exec(last)?.[1].trim() ?? "";
  return [attr("artist"), attr("title")].filter(Boolean).join(" - ");
}

async function fromHls(url: URL, text: string, guard: Guard, signal: AbortSignal): Promise<Found | null> {
  let playlist = text;
  if (/^#EXT-X-STREAM-INF/m.test(text)) {
    const variant = /^#EXT-X-STREAM-INF[^\n]*\n+([^#\s][^\n]*)/m.exec(text)?.[1].trim();
    playlist = await getText(variant ? guard(variant, url.href) : null, guard, signal);
  }
  const title = titleFromPlaylist(playlist);
  return title ? { text: title, source: "hls", stationName: "", cover: null } : null;
}

// ------------------------------------------------------------ status pages

interface IcecastSource {
  listenurl?: string;
  server_name?: string;
  artist?: string;
  title?: string;
}

export function titleFromIcecast(json: string, path: string): { text: string; stationName: string } | null {
  let stats: { icestats?: { source?: IcecastSource | IcecastSource[] } };
  try {
    stats = JSON.parse(json);
  } catch {
    return null; // Icecast writes invalid JSON when a title is empty
  }
  const sources = [stats.icestats?.source ?? []].flat();
  const mount = sources.find((s) => {
    try {
      return new URL(s.listenurl ?? "").pathname === path;
    } catch {
      return false;
    }
  });
  const source = mount ?? (sources.length === 1 ? sources[0] : undefined);
  const title = source?.title?.trim();
  if (!source || !title) return null;
  const artist = source.artist?.trim();
  return { text: artist && !title.includes(artist) ? `${artist} - ${title}` : title, stationName: source.server_name ?? "" };
}

/** 7.html: seven comma-separated values, the last one being the title. */
export function titleFromShoutcast(html: string): string {
  const row = /<body[^>]*>([\s\S]*?)<\/body>/i.exec(html)?.[1] ?? html;
  const values = row.replace(/<[^>]+>/g, "").trim().split(",");
  return values.length >= 7 && values.slice(0, 6).every((v) => /^\s*\d*\s*$/.test(v)) ? values.slice(6).join(",").trim() : "";
}

/** Servers that do not put titles into the stream often have them on a status page. */
async function fromStatusPage(url: URL, guard: Guard, signal: AbortSignal): Promise<Found | null> {
  const [icecast, shoutcast] = await Promise.all([
    getText(guard("/status-json.xsl", url.href), guard, signal),
    getText(guard("/7.html", url.href), guard, signal),
  ]);
  const ice = titleFromIcecast(icecast, url.pathname);
  if (ice) return { ...ice, source: "icecast", cover: null };
  const shout = titleFromShoutcast(shoutcast);
  return shout ? { text: shout, source: "shoutcast", stationName: "", cover: null } : null;
}

// ------------------------------------------------------------------ the stream

const isPlaylist = (type: string, url: URL) => /mpegurl|scpls|pls\+xml/i.test(type) || /\.(m3u8?|pls)$/i.test(url.pathname);

/** Asks the station what is on. Null when it does not say. */
export async function readStation(start: URL, guard: Guard, signal: AbortSignal, depth = 0): Promise<Found | null> {
  let opened: Awaited<ReturnType<typeof open>>;
  try {
    opened = await open(start, guard, signal, { "Icy-MetaData": "1" });
  } catch {
    if (signal.aborted) return null;
    // Old Shoutcast servers answer "ICY 200 OK", which is not HTTP, and fetch gives up.
    const icy = await rawIcyRequest(start, USER_AGENT, signal);
    return icy ? { text: icy.title, source: "icy", stationName: icy.stationName, cover: imageUrl(icy.url) } : null;
  }
  if (!opened) return null;

  const { res, url } = opened;
  const type = res.headers.get("content-type") ?? "";
  if (!res.ok || !res.body) {
    res.body?.cancel().catch(() => {});
    return null;
  }

  if (isPlaylist(type, url)) {
    const text = await readText(res);
    if (/^#EXT-X-/m.test(text)) return fromHls(url, text, guard, signal);
    const entry = /^(?:File\d+=)?(https?:\/\/\S+)/im.exec(text)?.[1];
    const next = entry && depth < 2 ? guard(entry) : null;
    return next ? readStation(next, guard, signal, depth + 1) : null;
  }

  const metaint = Number(res.headers.get("icy-metaint"));
  const stationName = res.headers.get("icy-name") ?? "";
  if (metaint > 0) {
    const icy = await readIcy(res.body, metaint);
    if (icy) return { text: icy.title, source: "icy", stationName, cover: imageUrl(icy.url) };
  } else {
    res.body.cancel().catch(() => {});
  }
  if (/text\/html/i.test(type)) return null; // a web page, not a stream
  const status = await fromStatusPage(url, guard, signal);
  return status && { ...status, stationName: status.stationName || stationName };
}

import { LEFT_OUT } from "@/content/left-out";
import { GENRES, matchesGenre } from "@/lib/genres";
import { lastingAddress } from "@/lib/stream-address";
import { LONGEST_NAME, cleanName, isFestive, isLocalStation, isSuitable, stationTags } from "@/lib/tags";
import type { Station, StationQuery } from "@/types/station";

// The servers listed at /json/servers. "all" leads to whichever of them are up.
const MIRRORS = [
  "https://de1.api.radio-browser.info",
  "https://fi1.api.radio-browser.info",
  "https://de2.api.radio-browser.info",
  "https://all.api.radio-browser.info",
];

let preferred = 0;

async function request<T>(path: string, params: Record<string, string> = {}): Promise<T> {
  const qs = new URLSearchParams(params).toString();
  let lastError: unknown;

  for (let i = 0; i < MIRRORS.length; i++) {
    const idx = (preferred + i) % MIRRORS.length;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 6000);
    try {
      const res = await fetch(`${MIRRORS[idx]}/json/${path}${qs ? `?${qs}` : ""}`, {
        signal: ctrl.signal,
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      preferred = idx;
      return (await res.json()) as T;
    } catch (err) {
      lastError = err;
    } finally {
      clearTimeout(timer);
    }
  }
  throw new Error(`All Radio Browser mirrors failed: ${String(lastError)}`);
}

/** UUID to page slug, loaded only when live results need linking to their pages. */
let pages: Promise<Record<string, string>> | null = null;
const loadPages = () =>
  (pages ??= import("@/data/station-pages.json").then(
    (m) => m.default as Record<string, string>,
    () => ({}) as Record<string, string>
  ));

/** Somebody who types a name should find it. A list to browse leaves out what does not belong in it. */
const isListed = (s: Station) => isLocalStation(s) && !isFestive(s) && cleanName(s.name).length <= LONGEST_NAME;

function belongs(s: Station, { name, tag }: StationQuery): boolean {
  if (!isSuitable(s) || LEFT_OUT.has(s.stationuuid) || (!name && !isListed(s))) return false;
  // The directory looks for parts of words, so "reggae" also brings reggaeton.
  const genre = GENRES.find((g) => g.tag === tag);
  return !genre || matchesGenre(stationTags(s), genre);
}

/** One page of the live directory, and whether there is another one after it. */
export async function findStations(q: StationQuery): Promise<{ stations: Station[]; more: boolean }> {
  const limit = q.limit ?? 50;
  const params: Record<string, string> = {
    hidebroken: "true",
    is_https: "true",
    order: q.order ?? "clickcount",
    reverse: q.order === "name" ? "false" : "true",
    limit: String(limit),
    offset: String(q.offset ?? 0),
  };
  if (q.countrycode) params.countrycode = q.countrycode;
  if (q.tag) params.tag = q.tag;
  if (q.language) params.language = q.language.toLowerCase();
  if (q.name) params.name = q.name;
  const [found, slugs] = await Promise.all([request<Station[]>("stations/search", params), loadPages()]);
  return {
    stations: found
      .filter((s) => belongs(s, q))
      .map((s) => ({ ...s, name: cleanName(s.name), url_resolved: lastingAddress(s.url_resolved), slug: slugs[s.stationuuid] })),
    more: found.length >= limit,
  };
}

export const searchStations = async (q: StationQuery): Promise<Station[]> => (await findStations(q)).stations;

/** Today's address of a stream. Asking for it also counts as a play in the directory. */
export async function resolveStream(uuid: string, fallback: string): Promise<string> {
  try {
    const r = await request<{ ok: boolean; url: string }>(`url/${uuid}`);
    return r.ok && r.url ? lastingAddress(r.url) : fallback;
  } catch {
    return fallback;
  }
}

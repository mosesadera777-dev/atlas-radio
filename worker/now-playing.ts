import { LIVE_FALLBACK, type NowPlaying } from "../src/types/now-playing";
import { fold, searchTerms, type SongDetails } from "../src/lib/song-search";
import { lookUp, type LookUp } from "./enrich";
import { guardFor, readStation, type Guard } from "./sources";
import { cleanText, parseTrack } from "./track";

/*
 * GET /api/now-playing?url=<stream>&station=<name>
 *
 * Reads the current song from the station itself and adds a cover. Answers are
 * shared for a few seconds between everybody who listens to the same station.
 * The answer is always 200 with status "track" or "live", so that the player
 * never has to treat "no title" as an error. Nothing about the visitor is
 * logged or passed on: no request header reaches the station.
 */
const TRACK_SECONDS = 15;
const LIVE_SECONDS = 60; // stations without titles rarely start sending them
const SONG_SECONDS = 7 * 24 * 3600;
const UNKNOWN_SONG_SECONDS = 24 * 3600;
const BUSY_SECONDS = 5 * 60; // a catalog did not answer and may know more later
const STATION_TIMEOUT_MS = 7000;

type Context = Pick<ExecutionContext, "waitUntil">;

const LIVE = (): NowPlaying => ({
  status: "live",
  raw: null,
  artist: null,
  title: LIVE_FALLBACK,
  album: null,
  artwork: null,
  link: null,
  source: null,
  artworkSource: null,
  checkedAt: new Date().toISOString(),
});

/** Songs repeat, so covers are remembered for a week. */
async function detailsFor(artist: string, title: string, ctx: Context): Promise<SongDetails | null> {
  const cache = caches.default;
  const key = `https://atlas-radio.com/api/song/${encodeURIComponent(fold(artist))}/${encodeURIComponent(fold(title))}`;
  const hit = await cache.match(key);
  if (hit) return ((await hit.json()) as LookUp).details;

  const found = await lookUp(artist, title);
  const seconds = !found.answered ? BUSY_SECONDS : found.details ? SONG_SECONDS : UNKNOWN_SONG_SECONDS;
  ctx.waitUntil(cache.put(key, Response.json(found, { headers: { "Cache-Control": `public, max-age=${seconds}` } })));
  return found.details;
}

async function ask(url: URL, station: string, guard: Guard, ctx: Context): Promise<NowPlaying> {
  const found = await readStation(url, guard, AbortSignal.timeout(STATION_TIMEOUT_MS));
  const track = found && parseTrack(found.text, [station, found.stationName]);
  if (!track) return LIVE();

  const terms = searchTerms(track);
  const details = terms && (await detailsFor(...terms, ctx).catch(() => null));
  const artwork = details?.artwork ?? found.cover;
  return {
    status: "track",
    raw: track.raw,
    artist: details?.artist ?? track.artist,
    title: details?.title ?? track.title,
    album: details?.album ?? null,
    artwork,
    link: details?.link ?? null,
    source: found.source,
    artworkSource: details?.artwork ? details.artworkSource : artwork ? "station" : null,
    checkedAt: new Date().toISOString(),
  };
}

function headersFor(request: Request, seconds: number): Headers {
  const headers = new Headers({
    "Cache-Control": `public, max-age=${seconds}`,
    "X-Content-Type-Options": "nosniff",
    "X-Robots-Tag": "noindex",
  });
  // `next dev` runs on another port than `wrangler dev`.
  const origin = request.headers.get("Origin") ?? "";
  if (/^http:\/\/localhost(:\d+)?$/.test(origin)) headers.set("Access-Control-Allow-Origin", origin);
  return headers;
}

export async function nowPlaying(request: Request, ctx: Context, guard?: Guard): Promise<Response> {
  const here = new URL(request.url);
  const refuse = (error: string, status: number) => Response.json({ error }, { status, headers: headersFor(request, 0) });

  if (request.method !== "GET") return refuse("method_not_allowed", 405);
  // Other websites should not use this as their own title service.
  if (request.headers.get("Sec-Fetch-Site") === "cross-site") return refuse("forbidden", 403);
  const allowed = guard ?? guardFor(here.hostname);
  const url = allowed(here.searchParams.get("url") ?? "");
  if (!url) return refuse("bad_stream_url", 400);
  const station = cleanText(here.searchParams.get("station") ?? "").slice(0, 120);

  const key = `https://atlas-radio.com/api/now-playing?${new URLSearchParams({ url: url.href, station: fold(station) })}`;
  const hit = await caches.default.match(key);
  const answer = hit ? ((await hit.json()) as NowPlaying) : await ask(url, station, allowed, ctx).catch(LIVE);
  const seconds = answer.status === "track" ? TRACK_SECONDS : LIVE_SECONDS;
  if (!hit) {
    const copy = Response.json(answer, { headers: { "Cache-Control": `public, max-age=${seconds}` } });
    ctx.waitUntil(caches.default.put(key, copy));
  }
  return Response.json(answer, { headers: headersFor(request, 10) });
}

import type { NowPlaying } from "@/types/now-playing";
import type { SongDetails } from "@/lib/song-search";
import { useNowPlaying } from "@/store/now-playing";
import { usePlayer } from "@/store/player";

/**
 * Asks the edge what the current station is playing.
 *
 * Browsers cannot read ICY titles themselves: the metadata sits inside the
 * audio stream and most stations refuse cross-origin reads. The Worker reads
 * it and caches the answer, so many listeners of one station cost one request.
 *
 * `next dev` has no Worker. Point NEXT_PUBLIC_NOW_PLAYING_ENDPOINT at a running
 * `wrangler dev` to see titles there; without it, the player shows its fallback
 * text and makes no request.
 */
const ENDPOINT =
  process.env.NEXT_PUBLIC_NOW_PLAYING_ENDPOINT ??
  (process.env.NODE_ENV === "production" ? "/api/now-playing" : "");

const WITH_TRACK_MS = 20_000;
const WITHOUT_TRACK_MS = 90_000;
const FAILED_MS = 120_000;
const ITUNES_PAUSE_MS = 60 * 60_000; // after a refusal
const HIDDEN_FACTOR = 3; // titles still update on the lock screen, only less often

let started = false;
let timer: ReturnType<typeof setTimeout> | null = null;
let request: AbortController | null = null;
let lastCheck = 0;
let lookedUp: { raw: string; details: SongDetails | null } | null = null; // the latest song this browser asked about
let askAgainAt = 0;

const withDetails = (answer: NowPlaying): NowPlaying =>
  !answer.artwork && lookedUp?.details && lookedUp.raw === answer.raw ? { ...answer, ...lookedUp.details } : answer;

/**
 * iTunes gave the edge nothing in a live test, probably because so many
 * services share Cloudflare's addresses, but it answers browsers. So if a song
 * arrives without a cover, ask once from here, with nothing but its name.
 */
async function lookUp(answer: NowPlaying) {
  const { raw, artwork } = answer;
  if (!raw || artwork || lookedUp?.raw === raw || Date.now() < askAgainAt) return;
  lookedUp = { raw, details: null };
  try {
    const { searchITunes, searchTerms } = await import("@/lib/song-search");
    const terms = searchTerms(answer);
    const details = terms && (await searchITunes(...terms, { credentials: "omit", referrerPolicy: "no-referrer" }));
    if (!details || lookedUp?.raw !== raw) return;
    lookedUp = { raw, details };
    const { track } = useNowPlaying.getState();
    if (track?.raw === raw) useNowPlaying.setState({ track: withDetails(track) });
  } catch {
    // Blocked or busy. The browser logs every refusal as an error, so don't collect one per song.
    askAgainAt = Date.now() + ITUNES_PAUSE_MS;
    if (lookedUp?.raw === raw) lookedUp = null; // a refusal is not an answer
  }
}

function stop() {
  if (timer) clearTimeout(timer);
  timer = null;
  request?.abort();
  request = null;
}

function plan(ms: number) {
  if (timer) clearTimeout(timer);
  timer = setTimeout(check, document.hidden ? ms * HIDDEN_FACTOR : ms);
}

async function check() {
  const { current, status } = usePlayer.getState();
  if (!current || status !== "playing") return;

  request?.abort();
  const mine = new AbortController();
  request = mine;
  lastCheck = Date.now();

  try {
    const query = new URLSearchParams({ url: current.url_resolved, station: current.name.trim().slice(0, 120) });
    const res = await fetch(`${ENDPOINT}?${query}`, { signal: mine.signal });
    if (!res.ok) throw new Error(String(res.status));
    const answer = (await res.json()) as NowPlaying;
    if (mine.signal.aborted) return;
    const track = answer.status === "track" ? withDetails(answer) : null;
    useNowPlaying.setState({ stationuuid: current.stationuuid, track });
    plan(track ? WITH_TRACK_MS : WITHOUT_TRACK_MS);
    if (track) void lookUp(track);
  } catch {
    if (mine.signal.aborted) return;
    // Offline, or the edge had a problem: keep the fallback text, try later.
    useNowPlaying.setState({ stationuuid: current.stationuuid, track: null });
    plan(FAILED_MS);
  }
}

/** Follows the player. Call once, in the browser. */
export function initNowPlaying() {
  if (started || !ENDPOINT) return;
  started = true;

  usePlayer.subscribe((state, prev) => {
    if (state.current?.stationuuid !== prev.current?.stationuuid) {
      stop();
      useNowPlaying.setState({ stationuuid: state.current?.stationuuid ?? null, track: null });
    }
    if (state.status === "playing" && prev.status !== "playing") void check();
    else if (state.status === "paused" || state.status === "idle" || state.status === "error") stop();
  });

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && timer && Date.now() - lastCheck > WITH_TRACK_MS) void check();
  });
}

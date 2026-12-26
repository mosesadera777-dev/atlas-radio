import type Hls from "hls.js";
import type { Station } from "@/types/station";
import { claimsHls, isHlsAddress, prefersOwnHls } from "@/lib/hls";
import { resolveStream } from "@/lib/radio-api";
import { usePlayer, type PlayerStatus } from "@/store/player";
import { useLibrary } from "@/store/library";
import { initMediaSession } from "@/lib/media-session";
import { getFade, onFade } from "@/lib/master-fade";
import {
  connectVisualizer,
  disconnectVisualizer,
  prepareVisualizer,
  visualizerSupported,
} from "@/lib/visualizer";

export const MAX_RETRIES = 5;
const CONNECT_TIMEOUT_MS = 15000;
const VOLUME_KEY = "atlas-volume";

const set = usePlayer.setState;
const get = usePlayer.getState;

let audio: HTMLAudioElement | null = null;
let hls: Hls | null = null;
let hlsRecoveries = 0;
let ownHls = false; // hls.js could not read the stream, so the browser's own player gets a try
let loadId = 0; // identifies the latest stream load (cancels stale work)
let wantPlaying = false; // what the listener asked for
let retries = 0;
let retryTimer: ReturnType<typeof setTimeout> | null = null;
let watchdog: ReturnType<typeof setTimeout> | null = null;
let altUrl: string | null = null; // fresh URL from the Radio Browser lookup
let ignorePause = false; // true while WE are changing the source
let token = 0; // identifies the latest "play" request
let recordedToken = -1; // last play request saved to Recently Played
let held = false; // the radio was on and waits for somebody to finish speaking

// Visualizer / CORS handling
const noCors = new Set<string>(); // stations whose server refused CORS
let lastUrl = ""; // URL of the load in progress
let pendingCors = false; // a CORS-mode load that has not succeeded yet
let loadedWithCors = false; // the current load is readable by the visualizer

function clearWatchdog() {
  if (watchdog) clearTimeout(watchdog);
  watchdog = null;
}

function clearTimers() {
  if (retryTimer) clearTimeout(retryTimer);
  retryTimer = null;
  clearWatchdog();
}

function armWatchdog() {
  clearWatchdog();
  watchdog = setTimeout(() => {
    watchdog = null;
    if (wantPlaying) scheduleReconnect();
  }, CONNECT_TIMEOUT_MS);
}

function destroyHls() {
  if (hls) {
    hls.destroy();
    hls = null;
  }
}

/** Stop playback AND close the network connection to the stream. */
function halt(status: PlayerStatus) {
  wantPlaying = false;
  pendingCors = false;
  loadId++;
  clearTimers();
  destroyHls();
  disconnectVisualizer();
  if (audio) {
    ignorePause = true;
    audio.pause();
    audio.removeAttribute("src");
    audio.load();
    setTimeout(() => {
      ignorePause = false;
    }, 300);
  }
  set({ status, attempt: 0 });
}

function startStream(url: string) {
  const station = get().current;
  if (!station) return;

  const a = getAudio();
  const mine = ++loadId;
  lastUrl = url;

  destroyHls();
  hlsRecoveries = 0;
  ignorePause = true;
  setTimeout(() => {
    ignorePause = false;
  }, 300);
  armWatchdog();

  if ((station.hls === 1 || isHlsAddress(url)) && !ownHls && !prefersOwnHls(a)) {
    // hls.js feeds the player through the browser's own buffer, which the
    // visualizer can read without any CORS setting on the audio element.
    pendingCors = false;
    loadedWithCors = true;
    a.removeAttribute("crossorigin");
    a.removeAttribute("src");
    a.load();

    import("hls.js")
      .then(({ default: HlsLib }) => {
        if (mine !== loadId || !wantPlaying) return; // superseded or stopped
        if (!HlsLib.isSupported()) {
          if (claimsHls(a)) playDirectly(a, url, station, mine);
          else scheduleReconnect();
          return;
        }
        const h = new HlsLib();
        hls = h;

        h.on(HlsLib.Events.MANIFEST_PARSED, () => {
          a.play().catch((e) => {
            if (mine === loadId) onPlayError(e);
          });
        });
        h.on(HlsLib.Events.ERROR, (_evt, data) => {
          if (!data.fatal || mine !== loadId) return;
          if (data.type === HlsLib.ErrorTypes.MEDIA_ERROR && hlsRecoveries < 2) {
            hlsRecoveries++;
            h.recoverMediaError();
            return;
          }
          if (!wantPlaying) return;
          if (data.type === HlsLib.ErrorTypes.NETWORK_ERROR && claimsHls(a)) {
            // Some servers do not let scripts read their playlists.
            ownHls = true;
            startStream(url);
          } else {
            scheduleReconnect();
          }
        });

        h.loadSource(url);
        h.attachMedia(a);
      })
      .catch(() => {
        if (mine === loadId && wantPlaying) scheduleReconnect();
      });
    return;
  }

  playDirectly(a, url, station, mine);
}

function playDirectly(a: HTMLAudioElement, url: string, station: Station, mine: number) {
  // Ask for CORS access so the visualizer can read the audio. If the server
  // refuses, the 'error' handler retries once without it: playback always wins.
  const useCors = visualizerSupported() && !noCors.has(station.stationuuid);
  pendingCors = useCors;
  loadedWithCors = useCors;
  if (useCors) a.crossOrigin = "anonymous";
  else a.removeAttribute("crossorigin");

  a.src = url;
  a.load();
  const p = a.play();
  if (p !== undefined) {
    p.catch((e) => {
      if (mine === loadId) onPlayError(e);
    });
  }
}

function onPlayError(err: unknown) {
  const name = err instanceof DOMException ? err.name : "";
  if (name === "AbortError") return; // a newer load replaced this one
  if (name === "NotAllowedError") {
    halt("paused"); // browser blocked autoplay; the user must press play
    return;
  }
  // A failed CORS-mode load is handled by the 'error' event handler.
  if (pendingCors) return;
  if (wantPlaying) scheduleReconnect();
}

function pickUrl(station: Station): string {
  // The address on the page can be weeks old. If it fails, today's is the best bet; after that, take turns.
  return altUrl && retries % 2 === 1 ? altUrl : station.url_resolved;
}

function scheduleReconnect() {
  if (!wantPlaying || retryTimer) return;
  const station = get().current;
  if (!station) return;

  clearWatchdog();

  if (retries >= MAX_RETRIES) {
    halt("error");
    return;
  }

  ownHls = false;
  retries += 1;
  const delay = Math.min(1000 * 2 ** (retries - 1), 16000); // 1,2,4,8,16 s
  set({ status: "reconnecting", attempt: retries });

  retryTimer = setTimeout(() => {
    retryTimer = null;
    if (!wantPlaying) return;
    startStream(pickUrl(station));
  }, delay);
}

function attach(a: HTMLAudioElement) {
  a.addEventListener("playing", () => {
    clearWatchdog();
    retries = 0;
    pendingCors = false;
    set({ status: "playing", attempt: 0 });

    // Visualizer: only streams loaded with CORS access can be analysed.
    if (loadedWithCors) connectVisualizer(a, loadId);
    else disconnectVisualizer();

    // The station has moved and today's address works: keep that one.
    const station = get().current;
    if (station && lastUrl === altUrl) set({ current: { ...station, url_resolved: lastUrl } });

    // Save to Recently Played, once per play request, only on real success.
    const cur = get().current;
    if (cur && recordedToken !== token) {
      recordedToken = token;
      useLibrary.getState().addRecent(cur);
    }
  });

  a.addEventListener("waiting", () => {
    if (wantPlaying && get().status === "playing") {
      set({ status: "loading" });
      armWatchdog();
    }
  });

  a.addEventListener("error", () => {
    if (!wantPlaying) return;
    const station = get().current;
    if (pendingCors && station && lastUrl) {
      // The server may not allow cross-origin audio. Retry once without CORS.
      noCors.add(station.stationuuid);
      startStream(lastUrl);
      return;
    }
    scheduleReconnect();
  });

  a.addEventListener("ended", () => {
    // A live stream should never end, so treat it as a dropped connection.
    if (wantPlaying) scheduleReconnect();
  });

  a.addEventListener("pause", () => {
    if (ignorePause || !wantPlaying) return;
    // Paused from outside (headphones, lock screen, another tab).
    halt("paused");
  });

  // Internet came back: reconnect immediately instead of waiting.
  window.addEventListener("online", () => {
    const station = get().current;
    if (wantPlaying && station) {
      clearTimers();
      retries = 0;
      set({ status: "loading", attempt: 0 });
      startStream(station.url_resolved);
    }
  });
}

function getAudio(): HTMLAudioElement {
  if (audio) return audio;
  const a = new Audio();
  a.preload = "none";

  let vol = get().volume;
  try {
    const saved = parseFloat(localStorage.getItem(VOLUME_KEY) ?? "");
    if (!Number.isNaN(saved)) vol = Math.min(1, Math.max(0, saved));
  } catch {
    /* storage blocked: use the default volume */
  }
  a.volume = Math.min(1, vol * getFade());
  set({ volume: vol });

  attach(a);
  audio = a;
  onFade(() => {
    if (audio) audio.volume = Math.min(1, get().volume * getFade());
  });
  return a;
}

// ---------------------------------------------------------------- public API

/** Call once when the app starts. */
export function initEngine() {
  getAudio();
  initMediaSession({
    play: () => {
      if (!wantPlaying) togglePlay();
    },
    pause: () => {
      if (wantPlaying) togglePlay();
    },
    stop: stopPlayback,
    prev: () => playAdjacent(-1),
    next: () => playAdjacent(1),
  });
}

export function playStation(station: Station) {
  if (!station.url_resolved) return;
  getAudio();
  prepareVisualizer(); // inside the click, so the browser allows it
  const mine = ++token;
  clearTimers();
  retries = 0;
  altUrl = null;
  ownHls = false;
  wantPlaying = true;
  set({ current: station, status: "loading", attempt: 0 });

  // Start right away, inside the click, because iOS requires it.
  startStream(station.url_resolved);

  // In the background: count the click and fetch the freshest URL.
  resolveStream(station.stationuuid, station.url_resolved).then((url) => {
    if (token === mine && url && url !== station.url_resolved) altUrl = url;
  });
}

export function togglePlay() {
  const station = get().current;
  if (!station) return;

  if (wantPlaying) {
    halt("paused");
  } else {
    // Live radio: resuming means reconnecting to "now", not old buffered audio.
    prepareVisualizer();
    clearTimers();
    retries = 0;
    wantPlaying = true;
    set({ status: "loading", attempt: 0 });
    startStream(station.url_resolved);
  }
}

export function stopPlayback() {
  token++;
  halt("idle");
  set({ current: null });
}

/** Skip through Favorites (or Recently Played if there are no favorites). */
export function playAdjacent(dir: 1 | -1) {
  const { favorites, recents } = useLibrary.getState();
  const cur = get().current;

  const inFavorites =
    !!cur && favorites.some((f) => f.stationuuid === cur.stationuuid);
  const list = inFavorites || favorites.length > 1 ? favorites : recents;
  if (list.length === 0) return;

  const i = cur ? list.findIndex((s) => s.stationuuid === cur.stationuuid) : -1;
  const idx =
    i === -1
      ? dir === 1
        ? 0
        : list.length - 1
      : (i + dir + list.length) % list.length;

  const next = list[idx];
  if (next && next.stationuuid !== cur?.stationuuid) playStation(next);
}

export function setVolume(v: number) {
  const vol = Math.min(1, Math.max(0, v));
  getAudio().volume = Math.min(1, vol * getFade()); // iPhones ignore this; use the side buttons
  set({ volume: vol });
  try {
    localStorage.setItem(VOLUME_KEY, String(vol));
  } catch {
    /* ignore */
  }
}

/** Pause the radio (used by the sleep timer and alarm snooze). */
export function pausePlayback() {
  held = false;
  if (wantPlaying) halt("paused");
}

/** Let the radio wait while something else speaks. The answer lets it play on, unless somebody has started or stopped it by then. */
export function holdPlayback(): () => void {
  if (!wantPlaying) return () => {};
  halt("paused");
  held = true;
  return () => {
    if (held && !wantPlaying) togglePlay();
    held = false;
  };
}

let fadeSupported: boolean | null = null;

/**
 * Can this browser change the radio's volume? iPhones cannot: Safari ignores
 * volume writes, so fades have no effect there.
 */
export function radioFadeSupported(): boolean {
  if (fadeSupported !== null) return fadeSupported;
  if (typeof window === "undefined") return true;
  const probe = new Audio();
  probe.volume = 0.5;
  fadeSupported = Math.abs(probe.volume - 0.5) < 0.01;
  return fadeSupported;
}

/**
 * A copy of the current stream's audio, for live captions. Returns null when
 * the station doesn't allow its audio to be read (about half don't).
 * The radio itself is unaffected: this only reads a copy.
 */
export function getCaptureTrack(): MediaStreamTrack | null {
  if (!audio || !loadedWithCors) return null;
  try {
    const el = audio as HTMLAudioElement & { captureStream?: () => MediaStream };
    if (typeof el.captureStream !== "function") return null;
    return el.captureStream().getAudioTracks()[0] ?? null;
  } catch {
    return null; // the browser refused: not readable
  }
}

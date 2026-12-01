import type { Station } from "@/types/station";
import { resolveStream } from "@/lib/radio-api";
import { usePlayer, type PlayerStatus } from "@/store/player";

export const MAX_RETRIES = 5;
const CONNECT_TIMEOUT_MS = 15000;
const VOLUME_KEY = "atlas-volume";

const set = usePlayer.setState;
const get = usePlayer.getState;

let audio: HTMLAudioElement | null = null;
let wantPlaying = false; // what the listener asked for
let retries = 0;
let retryTimer: ReturnType<typeof setTimeout> | null = null;
let watchdog: ReturnType<typeof setTimeout> | null = null;
let altUrl: string | null = null; // fresh URL from the Radio Browser lookup
let ignorePause = false; // true while WE are changing the source
let token = 0; // identifies the latest "play" request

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

/** Stop playback AND close the network connection to the stream. */
function halt(status: PlayerStatus) {
  wantPlaying = false;
  clearTimers();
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
  const a = getAudio();
  ignorePause = true;
  a.src = url;
  a.load();
  setTimeout(() => {
    ignorePause = false;
  }, 300);
  armWatchdog();
  const p = a.play();
  if (p !== undefined) p.catch(onPlayError);
}

function onPlayError(err: unknown) {
  const name = err instanceof DOMException ? err.name : "";
  if (name === "AbortError") return; // a newer load replaced this one
  if (name === "NotAllowedError") {
    halt("paused"); // browser blocked autoplay; the user must press play
    return;
  }
  if (wantPlaying) scheduleReconnect();
}

function pickUrl(station: Station): string {
  // Retry the same URL first, then alternate with the freshly looked-up one.
  return altUrl && retries % 2 === 0 ? altUrl : station.url_resolved;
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
    set({ status: "playing", attempt: 0 });
  });

  a.addEventListener("waiting", () => {
    if (wantPlaying && get().status === "playing") {
      set({ status: "loading" });
      armWatchdog();
    }
  });

  a.addEventListener("error", () => {
    if (wantPlaying) scheduleReconnect();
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
  a.volume = vol;
  set({ volume: vol });

  attach(a);
  audio = a;
  return a;
}

// ---------------------------------------------------------------- public API

/** Call once when the app starts (loads the saved volume). */
export function initEngine() {
  getAudio();
}

export function playStation(station: Station) {
  if (!station.url_resolved) return;
  getAudio();
  const mine = ++token;
  clearTimers();
  retries = 0;
  altUrl = null;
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

export function setVolume(v: number) {
  const vol = Math.min(1, Math.max(0, v));
  getAudio().volume = vol; // note: iPhones ignore this; use the side buttons
  set({ volume: vol });
  try {
    localStorage.setItem(VOLUME_KEY, String(vol));
  } catch {
    /* ignore */
  }
}

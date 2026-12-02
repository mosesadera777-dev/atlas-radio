import type { Station } from "@/types/station";
import { pausePlayback, playStation, radioFadeSupported } from "@/lib/audio-engine";
import { stopAmbience } from "@/lib/ambience";
import { setFade } from "@/lib/master-fade";
import { usePlayer } from "@/store/player";
import { useLibrary } from "@/store/library";
import { useTimers } from "@/store/timers";

const TICK_MS = 250;
const SLEEP_FADE_MAX_MS = 60_000;
const ALARM_RAMP_MS = 60_000;
const SNOOZE_MS = 5 * 60_000;
const BLOCKED_CHECK_MS = 4_000;
const RINGING_BANNER_MS = 90_000;
const ALARM_KEY = "atlas-alarm";

const get = useTimers.getState;
const set = useTimers.setState;

let ticker: ReturnType<typeof setInterval> | null = null;
let ramp: { start: number; ms: number } | null = null; // alarm fade-in
let wakeLock: { release: () => Promise<void> } | null = null;
let hooked = false;

// ---------------------------------------------------------------- ticking

function ensureTicker() {
  const s = get();
  const needed = s.sleepEndsAt !== null || s.alarm !== null || ramp !== null;
  if (needed && !ticker) ticker = setInterval(tickTimers, TICK_MS);
  if (!needed && ticker) {
    clearInterval(ticker);
    ticker = null;
  }
}

/** Runs several times a second while a timer, alarm or fade is active. */
export function tickTimers() {
  const now = Date.now();

  const alarm = get().alarm;
  if (alarm && now >= alarm.at) fireAlarm(alarm);

  const s = get();
  let factor = 1;

  if (s.sleepEndsAt !== null && s.sleepTotalMs !== null) {
    const remaining = s.sleepEndsAt - now;
    if (remaining <= 0) {
      finishSleep();
      return;
    }
    const fadeMs = Math.min(SLEEP_FADE_MAX_MS, s.sleepTotalMs / 2);
    if (remaining < fadeMs) factor *= Math.pow(remaining / fadeMs, 2); // gentle curve
  }

  if (ramp) {
    const t = (now - ramp.start) / ramp.ms;
    if (t >= 1) ramp = null;
    else factor *= t * t;
  }

  setFade(factor);
  ensureTicker();
}

// ---------------------------------------------------------------- sleep timer

export function startSleepTimer(minutes: number) {
  const ms = minutes * 60_000;
  set({ sleepEndsAt: Date.now() + ms, sleepTotalMs: ms });
  ensureTicker();
}

export function cancelSleepTimer() {
  set({ sleepEndsAt: null, sleepTotalMs: null });
  if (!ramp) setFade(1);
  ensureTicker();
}

function finishSleep() {
  set({ sleepEndsAt: null, sleepTotalMs: null });
  ramp = null;
  pausePlayback();
  stopAmbience();
  setFade(1); // so the next time you press play, the volume is normal
  ensureTicker();
}

// ---------------------------------------------------------------- alarm

type WakeLockApi = { request: (type: "screen") => Promise<{ release: () => Promise<void> }> };

async function acquireWakeLock() {
  try {
    const api = (navigator as unknown as { wakeLock?: WakeLockApi }).wakeLock;
    if (!api || document.visibilityState !== "visible" || wakeLock) return;
    wakeLock = await api.request("screen");
  } catch {
    /* not supported, or refused: the alarm still works while the tab is open */
  }
}

function releaseWakeLock() {
  if (wakeLock) wakeLock.release().catch(() => {});
  wakeLock = null;
}

function saveAlarm(alarm: { at: number; station: Station | null } | null) {
  try {
    if (alarm) localStorage.setItem(ALARM_KEY, JSON.stringify(alarm));
    else localStorage.removeItem(ALARM_KEY);
  } catch {
    /* storage blocked */
  }
}

export function armAlarm(at: number, station: Station | null) {
  const alarm = { at, station };
  set({ alarm, alarmState: "idle" });
  saveAlarm(alarm);
  void acquireWakeLock();
  ensureTicker();
}

export function cancelAlarm() {
  set({ alarm: null });
  saveAlarm(null);
  releaseWakeLock();
  ensureTicker();
}

function fallbackStation(): Station | null {
  const { favorites, recents } = useLibrary.getState();
  return favorites[0] ?? recents[0] ?? null;
}

function fireAlarm(alarm: { at: number; station: Station | null }) {
  set({ alarm: null });
  saveAlarm(null);
  releaseWakeLock();

  const station = alarm.station ?? fallbackStation();
  set({ alarmState: "ringing", alarmStation: station });

  if (!station) {
    set({ alarmState: "blocked" });
    return;
  }

  // Wake up gently: start silent and rise over a minute (not possible on iPhones).
  if (radioFadeSupported()) {
    ramp = { start: Date.now(), ms: ALARM_RAMP_MS };
    setFade(0);
  }
  playStation(station);

  // If the browser refused to start audio by itself, say so clearly.
  setTimeout(() => {
    if (get().alarmState !== "ringing") return;
    const status = usePlayer.getState().status;
    if (status !== "playing" && status !== "loading" && status !== "reconnecting") {
      set({ alarmState: "blocked" });
    }
  }, BLOCKED_CHECK_MS);

  // Tidy the banner up after a while if nobody touched it.
  setTimeout(() => {
    if (get().alarmState === "ringing") set({ alarmState: "idle" });
  }, RINGING_BANNER_MS);
}

/** Stop the radio and hide the alarm banner. */
export function stopAlarm() {
  ramp = null;
  pausePlayback();
  setFade(1);
  set({ alarmState: "idle" });
  ensureTicker();
}

/** Keep the radio on, just hide the banner. */
export function dismissAlarm() {
  set({ alarmState: "idle" });
}

/** Quiet the radio and ring again in five minutes. */
export function snoozeAlarm() {
  const station = get().alarmStation;
  stopAlarm();
  armAlarm(Date.now() + SNOOZE_MS, station);
}

/** The browser blocked automatic playback: the user taps to start it. */
export function startBlockedAlarm() {
  const station = get().alarmStation ?? fallbackStation();
  ramp = null;
  setFade(1);
  set({ alarmState: "idle" });
  if (station) playStation(station);
  ensureTicker();
}

// ---------------------------------------------------------------- startup

/** Restore a saved alarm and keep timers accurate when the tab comes back. */
export function initTimers() {
  if (hooked) return;
  hooked = true;

  try {
    const raw = localStorage.getItem(ALARM_KEY);
    if (raw) {
      const saved = JSON.parse(raw) as { at?: unknown; station?: Station | null };
      if (typeof saved.at === "number" && saved.at > Date.now()) {
        set({ alarm: { at: saved.at, station: saved.station ?? null } });
        void acquireWakeLock();
      } else {
        saveAlarm(null);
      }
    }
  } catch {
    saveAlarm(null);
  }

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState !== "visible") return;
    if (get().alarm) void acquireWakeLock(); // wake locks drop when a tab is hidden
    tickTimers(); // timers may have been delayed while the tab was in the background
  });

  ensureTicker();
}

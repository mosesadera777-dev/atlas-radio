// Live captions: the browser's speech recogniser listens to the radio's own
// audio track (no microphone). Experimental: it needs desktop Chrome, Edge or
// Opera, and a station that allows its audio to be read.

import { getCaptureTrack } from "@/lib/audio-engine";
import { localeLabel, resolveLocale } from "@/lib/locales";
import { usePlayer } from "@/store/player";
import { useCaptions } from "@/store/captions";

const CONSENT_KEY = "atlas-captions-consent";
const LOCALE_KEY = "atlas-captions-locale";
const SIZE_KEY = "atlas-captions-size";
const MAX_LINES = 60;
const MAX_QUICK_RESTARTS = 6;
const HEALTHY_SESSION_MS = 5000;

// ---------------------------------------------------------------- types
// The Web Speech API is missing from many TypeScript setups, so describe the
// small part we use here.

interface SRAlternative {
  transcript: string;
}
interface SRResult {
  isFinal: boolean;
  0: SRAlternative;
}
interface SREvent {
  resultIndex: number;
  results: ArrayLike<SRResult>;
}
interface SRErrorEvent {
  error: string;
}
interface SRInstance {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  processLocally?: boolean;
  onresult: ((e: SREvent) => void) | null;
  onerror: ((e: SRErrorEvent) => void) | null;
  onend: (() => void) | null;
  start: (track?: MediaStreamTrack) => void;
  abort: () => void;
}
interface SRStatic {
  new (): SRInstance;
  available?: (o: { langs: string[]; processLocally: boolean }) => Promise<string>;
  install?: (o: { langs: string[]; processLocally: boolean }) => Promise<boolean>;
}

const set = useCaptions.setState;
const get = useCaptions.getState;

function getCtor(): SRStatic | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: SRStatic; webkitSpeechRecognition?: SRStatic };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

// ---------------------------------------------------------------- support check

/**
 * Only browsers that can transcribe an audio track are allowed. Older ones
 * ignore the track and would quietly switch the microphone on instead.
 */
export function browserSupportsStreamCaptions(ua: string, hasApi: boolean): boolean {
  if (!hasApi) return false;
  if (/Android|iP(hone|ad|od)|CriOS|FxiOS/.test(ua)) return false;

  const edge = /Edg\/(\d+)/.exec(ua);
  if (edge) return Number(edge[1]) >= 135;

  const opera = /OPR\/(\d+)/.exec(ua);
  if (opera) return Number(opera[1]) >= 120;

  const chrome = /Chrome\/(\d+)/.exec(ua);
  if (chrome) return Number(chrome[1]) >= 135;

  return false; // Firefox, Safari and everything else
}

export function captionsSupported(): boolean {
  if (typeof window === "undefined") return false;
  return browserSupportsStreamCaptions(navigator.userAgent, getCtor() !== null);
}

// ---------------------------------------------------------------- recognition

interface Session {
  rec: SRInstance;
  track: MediaStreamTrack;
  startedAt: number;
  stationId: string;
}

let active: Session | null = null;
let restarts = 0;
let restartTimer: ReturnType<typeof setTimeout> | null = null;
let lineId = 0;
let lastStationId = "";
let hooked = false;

function wanted(): boolean {
  const s = get();
  const p = usePlayer.getState();
  return s.open && s.consent && p.status === "playing" && !!p.current;
}

function stopRecognition() {
  if (restartTimer) clearTimeout(restartTimer);
  restartTimer = null;

  const session = active;
  active = null;
  if (session) {
    session.rec.onresult = null;
    session.rec.onerror = null;
    session.rec.onend = null;
    try {
      session.rec.abort();
    } catch {
      /* already stopped */
    }
    try {
      session.track.stop(); // releases our copy only; the radio keeps playing
    } catch {
      /* already ended */
    }
  }
  if (get().interim) set({ interim: "" });
}

function fail(message: string) {
  stopRecognition();
  set({ status: "error", message });
}

function addLines(texts: string[], marker = false) {
  if (texts.length === 0) return;
  const added = texts.map((text) => ({ id: ++lineId, text, marker }));
  set((s) => ({ lines: [...s.lines, ...added].slice(-MAX_LINES) }));
}

function handleResult(session: Session, ev: SREvent) {
  if (active !== session) return;
  restarts = 0;

  const finals: string[] = [];
  let interim = "";
  for (let i = ev.resultIndex; i < ev.results.length; i++) {
    const result = ev.results[i];
    const text = (result[0]?.transcript ?? "").trim();
    if (!text) continue;
    if (result.isFinal) finals.push(text);
    else interim += (interim ? " " : "") + text;
  }

  addLines(finals);
  set({ interim });
}

function handleError(session: Session, code: string) {
  if (active !== session) return;
  switch (code) {
    case "no-speech": // quiet or music: the session ends, and we restart it
    case "aborted":
    case "network": // retried with a delay, see scheduleRestart
      return;
    case "not-allowed":
    case "service-not-allowed":
      fail(
        "Your browser blocked speech recognition. If it asked for the microphone, this browser can’t caption the stream, so captions are off."
      );
      return;
    case "language-not-supported":
      fail(
        get().onDevice
          ? "That language isn’t available on this device. Turn off Private mode or pick another language."
          : "That language isn’t supported. Pick another language."
      );
      return;
    case "audio-capture":
      fail("Couldn’t read the station’s audio. Try another station.");
      return;
    default:
      fail(`Speech recognition stopped (${code}).`);
  }
}

function scheduleRestart(session: Session) {
  if (active !== session || !wanted()) return;

  // A session that ran for a while was healthy (music has no speech to hear),
  // so only quick, repeated failures count against the limit.
  const healthy = Date.now() - session.startedAt > HEALTHY_SESSION_MS;
  if (healthy) restarts = 0;

  if (!healthy && restarts >= MAX_QUICK_RESTARTS) {
    fail("Captions stopped after repeated interruptions. Press Try again.");
    return;
  }

  const delay = healthy ? 400 : Math.min(400 * 2 ** restarts, 5000);
  if (!healthy) restarts += 1;
  restartTimer = setTimeout(() => {
    restartTimer = null;
    if (active === session && wanted()) startRecognition();
  }, delay);
}

function startRecognition() {
  const Ctor = getCtor();
  const station = usePlayer.getState().current;
  if (!Ctor || !station) return;

  stopRecognition();

  const track = getCaptureTrack();
  if (!track) {
    set({ status: "unreadable", message: "" });
    return;
  }

  const s = get();
  const lang = resolveLocale(s.locale, station);

  const rec = new Ctor();
  rec.continuous = true;
  rec.interimResults = true;
  rec.lang = lang;
  if (s.onDevice) rec.processLocally = true;

  const session: Session = { rec, track, startedAt: Date.now(), stationId: station.stationuuid };
  active = session;

  rec.onresult = (ev) => handleResult(session, ev);
  rec.onerror = (ev) => handleError(session, ev.error);
  rec.onend = () => scheduleRestart(session);

  try {
    rec.start(track);
    set({ status: "listening", message: "", activeLocale: lang });
  } catch (err) {
    fail(`Couldn’t start captions: ${err instanceof Error ? err.message : String(err)}`);
  }
}

/** Decide what captions should be doing right now. Safe to call any time. */
export function syncCaptions() {
  const s = get();

  if (!s.open) {
    stopRecognition();
    return;
  }
  if (!captionsSupported()) {
    stopRecognition();
    set({ status: "unsupported" });
    return;
  }
  if (!s.consent) {
    stopRecognition();
    set({ status: "needs-consent" });
    return;
  }

  const p = usePlayer.getState();
  if (!p.current || p.status !== "playing") {
    stopRecognition();
    set({ status: "waiting", message: "" });
    return;
  }

  if (lastStationId !== p.current.stationuuid) {
    lastStationId = p.current.stationuuid;
    if (get().lines.length > 0) addLines([`— ${p.current.name.trim()} —`], true);
  }

  if (active && active.stationId === p.current.stationuuid) return; // already listening to this one
  restarts = 0;
  startRecognition();
}

// ---------------------------------------------------------------- controls

export function openCaptions() {
  set({ open: true });
  syncCaptions();
}

export function closeCaptions() {
  set({ open: false, status: "off", message: "", interim: "" });
  stopRecognition();
}

export function acceptConsent() {
  set({ consent: true });
  try {
    localStorage.setItem(CONSENT_KEY, "1");
  } catch {
    /* storage blocked */
  }
  syncCaptions();
}

/** Stop and start again, e.g. after a setting changed or an error. */
export function restartCaptions() {
  stopRecognition();
  restarts = 0;
  syncCaptions();
}

export function setCaptionLocale(locale: string) {
  set({ locale });
  try {
    localStorage.setItem(LOCALE_KEY, locale);
  } catch {
    /* storage blocked */
  }
  if (get().open) restartCaptions();
}

export function cycleCaptionSize() {
  const next = ((get().size + 1) % 3) as 0 | 1 | 2;
  set({ size: next });
  try {
    localStorage.setItem(SIZE_KEY, String(next));
  } catch {
    /* storage blocked */
  }
}

export function clearCaptions() {
  set({ lines: [], interim: "" });
}

/** Private mode: recognise on this device instead of a cloud service. */
export async function setOnDevice(on: boolean) {
  if (!on) {
    set({ onDevice: false, message: "" });
    if (get().open) restartCaptions();
    return;
  }

  const Ctor = getCtor();
  if (!Ctor || typeof Ctor.available !== "function") {
    set({ onDevice: false, message: "Private mode isn’t available in this browser." });
    return;
  }

  const station = usePlayer.getState().current;
  const langs = [resolveLocale(get().locale, station)];

  try {
    const availability = await Ctor.available({ langs, processLocally: true });
    if (availability === "unavailable") {
      set({
        onDevice: false,
        message: `Private mode doesn’t support ${localeLabel(langs[0])} on this device.`,
      });
      return;
    }
    if (availability !== "available") {
      stopRecognition();
      set({ status: "downloading", message: "Downloading the language pack…" });
      const ok = typeof Ctor.install === "function" ? await Ctor.install({ langs, processLocally: true }) : false;
      if (!ok) {
        set({ onDevice: false });
        if (get().open) restartCaptions();
        set({ message: "The language pack couldn’t be installed." }); // after the restart, which clears messages
        return;
      }
    }
    set({ onDevice: true, message: "" });
    if (get().open) restartCaptions();
  } catch {
    set({ onDevice: false });
    if (get().open) restartCaptions();
    set({ message: "Private mode couldn’t be started." });
  }
}

// ---------------------------------------------------------------- startup

/** Load saved settings and follow the player. Call once when the app starts. */
export function initCaptions() {
  if (hooked || typeof window === "undefined") return;
  hooked = true;

  let consent = false;
  let locale = "auto";
  let size: 0 | 1 | 2 = 1;
  try {
    consent = localStorage.getItem(CONSENT_KEY) === "1";
    locale = localStorage.getItem(LOCALE_KEY) || "auto";
    const savedSize = Number(localStorage.getItem(SIZE_KEY));
    if (savedSize === 0 || savedSize === 1 || savedSize === 2) size = savedSize;
  } catch {
    /* storage blocked: use the defaults */
  }

  const Ctor = getCtor();
  set({ consent, locale, size, onDeviceAvailable: typeof Ctor?.available === "function" });

  usePlayer.subscribe((state, prev) => {
    if (state.status !== prev.status || state.current !== prev.current) syncCaptions();
  });
}

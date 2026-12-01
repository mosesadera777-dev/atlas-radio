// Reads a COPY of the audio (via captureStream) so the sound you hear is never
// routed through Web Audio. If anything here fails, playback is unaffected.

type Capturable = HTMLMediaElement & {
  captureStream?: () => MediaStream;
  mozCaptureStream?: () => MediaStream;
};

function makeBuffer(n: number) {
  return new Uint8Array(n);
}

let ctx: AudioContext | null = null;
let analyser: AnalyserNode | null = null;
let source: MediaStreamAudioSourceNode | null = null;
let data: ReturnType<typeof makeBuffer> | null = null;
let connectedFor = -1;
let supportedCache: boolean | null = null;

/**
 * Real audio analysis is limited to Chromium browsers (Chrome, Edge, Brave).
 * Firefox and Safari get the animated fallback, so playback is never at risk.
 */
export function visualizerSupported(): boolean {
  if (typeof window === "undefined") return false;
  if (supportedCache !== null) return supportedCache;

  const ua = navigator.userAgent;
  const iOS =
    /iP(hone|ad|od)/.test(ua) ||
    (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.platform));
  const chromium = /Chrome|Chromium|Edg|OPR/.test(ua);

  const probe = document.createElement("audio") as Capturable;
  const canCapture = typeof probe.captureStream === "function";

  supportedCache =
    !iOS &&
    chromium &&
    canCapture &&
    typeof window.AudioContext === "function";
  return supportedCache;
}

/** Call from a click/tap so the browser allows the audio context to run. */
export function prepareVisualizer() {
  if (!visualizerSupported()) return;
  try {
    if (!ctx) {
      ctx = new AudioContext({ latencyHint: "playback" });
      analyser = ctx.createAnalyser();
      analyser.fftSize = 128;
      analyser.smoothingTimeConstant = 0.8;
      data = makeBuffer(analyser.frequencyBinCount);

      // Silent output path so the browser always keeps analysing.
      const mute = ctx.createGain();
      mute.gain.value = 0;
      analyser.connect(mute);
      mute.connect(ctx.destination);
    }
    if (ctx.state === "suspended") void ctx.resume();
  } catch (err) {
    console.info("[visualizer] could not start:", err);
    ctx = null;
    analyser = null;
    data = null;
  }
}

function disconnectSource() {
  if (source) {
    try {
      source.disconnect();
    } catch {
      /* already disconnected */
    }
    source = null;
  }
}

/** Attach the analyser to the stream that just started playing. */
export function connectVisualizer(a: HTMLAudioElement, loadKey: number) {
  if (!ctx || !analyser) return;
  if (connectedFor === loadKey && source) return;

  disconnectSource();
  try {
    const el = a as Capturable;
    const stream = el.captureStream ? el.captureStream() : null;
    if (!stream || stream.getAudioTracks().length === 0) return;

    source = ctx.createMediaStreamSource(stream);
    source.connect(analyser);
    connectedFor = loadKey;
    if (ctx.state === "suspended") void ctx.resume();
  } catch (err) {
    // Typically: the station does not allow cross-origin access.
    console.info("[visualizer] capture not available for this stream:", err);
  }
}

export function disconnectVisualizer() {
  disconnectSource();
  connectedFor = -1;
  if (ctx && ctx.state === "running") void ctx.suspend();
}

/** Latest frequency levels (0 to 255 per bin), or null when not available. */
export function getFrequencyData() {
  if (!analyser || !data) return null;
  analyser.getByteFrequencyData(data);
  return data;
}

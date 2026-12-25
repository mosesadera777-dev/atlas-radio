// Ambient sounds, synthesized live with Web Audio. No audio files needed.
// The radio itself never goes through this: it uses its own <audio> element.

import { getFade, onFade } from "@/lib/master-fade";
import { AMBIENCE_IDS, useAmbience, type AmbienceId } from "@/store/ambience";

const STORAGE_KEY = "atlas-ambience";
const CHANNEL_SCALE = 0.6; // slider at 100% is still a gentle background level

// ---------------------------------------------------------------- sound maths
// Pure functions that fill an array with samples. Easy to test on their own.

type Rng = () => number;

export function fillWhite(d: Float32Array, rnd: Rng = Math.random) {
  for (let i = 0; i < d.length; i++) d[i] = rnd() * 2 - 1;
}

function normalise(d: Float32Array, peak = 0.9) {
  let max = 0;
  for (let i = 0; i < d.length; i++) max = Math.max(max, Math.abs(d[i]));
  if (max === 0) return;
  const k = peak / max;
  for (let i = 0; i < d.length; i++) d[i] *= k;
}

/** Make the last sample meet the first, so a looped buffer has no click. */
export function makePeriodic(d: Float32Array) {
  const n = d.length;
  if (n < 2) return;
  const delta = d[n - 1] - d[0];
  for (let i = 0; i < n; i++) d[i] -= (delta * i) / (n - 1);
}

export function fillPink(d: Float32Array, rnd: Rng = Math.random) {
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
  for (let i = 0; i < d.length; i++) {
    const w = rnd() * 2 - 1;
    b0 = 0.99886 * b0 + w * 0.0555179;
    b1 = 0.99332 * b1 + w * 0.0750759;
    b2 = 0.969 * b2 + w * 0.153852;
    b3 = 0.8665 * b3 + w * 0.3104856;
    b4 = 0.55 * b4 + w * 0.5329522;
    b5 = -0.7616 * b5 - w * 0.016898;
    d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11;
    b6 = w * 0.115926;
  }
  makePeriodic(d);
  normalise(d);
}

export function fillBrown(d: Float32Array, rnd: Rng = Math.random) {
  let last = 0;
  for (let i = 0; i < d.length; i++) {
    const w = rnd() * 2 - 1;
    last = (last + 0.02 * w) / 1.02;
    d[i] = last * 3.5;
  }
  makePeriodic(d);
  normalise(d);
}

/** Sparse, short, decaying noise bursts: the pops and clicks of a vinyl record. */
export function fillCrackle(d: Float32Array, sampleRate: number, rnd: Rng = Math.random) {
  const popChance = 9 / sampleRate; // about 9 pops per second
  let env = 0;
  let decay = 0.9;
  for (let i = 0; i < d.length; i++) {
    if (rnd() < popChance) {
      env = 0.15 + Math.pow(rnd(), 3) * 0.85;
      decay = 0.86 + rnd() * 0.08;
    }
    d[i] = (rnd() * 2 - 1) * env;
    env *= decay;
    if (env < 0.001) env = 0;
  }
}

// ---------------------------------------------------------------- audio graph

type Channel = { gain: GainNode; stop: () => void };

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
const channels: Partial<Record<AmbienceId, Channel>> = {};
let fadeHooked = false;
let suspendTimer: ReturnType<typeof setTimeout> | null = null;

function noiseBuffer(c: AudioContext, kind: "white" | "pink" | "brown" | "crackle", seconds: number) {
  const buf = c.createBuffer(1, Math.floor(c.sampleRate * seconds), c.sampleRate);
  const data = buf.getChannelData(0);
  if (kind === "white") fillWhite(data);
  else if (kind === "pink") fillPink(data);
  else if (kind === "brown") fillBrown(data);
  else fillCrackle(data, c.sampleRate);
  return buf;
}

function loopSource(c: AudioContext, buffer: AudioBuffer): AudioBufferSourceNode {
  const s = c.createBufferSource();
  s.buffer = buffer;
  s.loop = true;
  s.start(0, Math.random() * buffer.duration);
  return s;
}

function filter(c: AudioContext, type: BiquadFilterType, frequency: number, q = 1): BiquadFilterNode {
  const f = c.createBiquadFilter();
  f.type = type;
  f.frequency.value = frequency;
  f.Q.value = q;
  return f;
}

function gainNode(c: AudioContext, value: number): GainNode {
  const g = c.createGain();
  g.gain.value = value;
  return g;
}

/** Slowly wobbles a gain node's level, so the sound breathes instead of droning. */
function wobble(c: AudioContext, target: AudioParam, rateHz: number, depth: number): OscillatorNode {
  const lfo = c.createOscillator();
  lfo.frequency.value = rateHz;
  const amount = gainNode(c, depth);
  lfo.connect(amount);
  amount.connect(target);
  lfo.start();
  return lfo;
}

type Builder = (c: AudioContext, out: AudioNode) => () => void;

function safeStop(node: { stop: () => void }) {
  try {
    node.stop();
  } catch {
    /* already stopped */
  }
}

const buildRain: Builder = (c, out) => {
  const hiss = loopSource(c, noiseBuffer(c, "pink", 5));
  const hp = filter(c, "highpass", 500);
  const lp = filter(c, "lowpass", 7500);
  hiss.connect(hp);
  hp.connect(lp);
  lp.connect(gainNode(c, 0.9)).connect(out);

  const sparkle = loopSource(c, noiseBuffer(c, "white", 3));
  const sparkleGain = gainNode(c, 0.25);
  sparkle.connect(filter(c, "bandpass", 4200, 0.6)).connect(sparkleGain).connect(out);
  const gusts = wobble(c, sparkleGain.gain, 0.15, 0.12);

  let alive = true;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const drip = () => {
    if (!alive) return;
    const t = c.currentTime;
    const o = c.createOscillator();
    const g = c.createGain();
    const f = 1400 + Math.random() * 2200;
    o.type = "sine";
    o.frequency.setValueAtTime(f, t);
    o.frequency.exponentialRampToValueAtTime(f * 0.6, t + 0.05);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.05 + Math.random() * 0.06, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + 0.09);
    timer = setTimeout(drip, 70 + Math.random() * 260);
  };
  drip();

  return () => {
    alive = false;
    if (timer) clearTimeout(timer);
    [hiss, sparkle, gusts].forEach(safeStop);
  };
};

const buildVinyl: Builder = (c, out) => {
  const crackle = loopSource(c, noiseBuffer(c, "crackle", 6));
  crackle.connect(filter(c, "highpass", 900)).connect(gainNode(c, 0.7)).connect(out);

  const hiss = loopSource(c, noiseBuffer(c, "pink", 4));
  hiss.connect(filter(c, "highpass", 3000)).connect(gainNode(c, 0.06)).connect(out);

  return () => {
    [crackle, hiss].forEach(safeStop);
  };
};

const buildCafe: Builder = (c, out) => {
  const stops: Array<{ stop: () => void }> = [];
  const babble = noiseBuffer(c, "pink", 6);

  // A low murmur underneath
  const bed = loopSource(c, noiseBuffer(c, "brown", 5));
  bed.connect(filter(c, "lowpass", 500)).connect(gainNode(c, 0.5)).connect(out);
  stops.push(bed);

  // Several "voices": band-limited noise that rises and falls at its own pace
  for (let i = 0; i < 5; i++) {
    const voice = loopSource(c, babble);
    const level = gainNode(c, 0.5);
    voice
      .connect(filter(c, "bandpass", 350 + Math.random() * 1450, 1.2))
      .connect(level)
      .connect(gainNode(c, 0.35))
      .connect(out);
    stops.push(voice, wobble(c, level.gain, 0.8 + Math.random() * 2.7, 0.45));
  }

  // The odd cup clink
  let alive = true;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const clink = () => {
    if (!alive) return;
    const t = c.currentTime;
    const base = 3200 + Math.random() * 1600;
    for (const mult of [1, 1.5]) {
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = "sine";
      o.frequency.value = base * mult;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.04 / mult, t + 0.003);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
      o.connect(g).connect(out);
      o.start(t);
      o.stop(t + 0.2);
    }
    timer = setTimeout(clink, 2500 + Math.random() * 5500);
  };
  timer = setTimeout(clink, 1500 + Math.random() * 2500);

  return () => {
    alive = false;
    if (timer) clearTimeout(timer);
    stops.forEach(safeStop);
  };
};

const buildTraffic: Builder = (c, out) => {
  const rumble = loopSource(c, noiseBuffer(c, "brown", 6));
  rumble.connect(filter(c, "lowpass", 160)).connect(gainNode(c, 1)).connect(out);

  const washBuffer = noiseBuffer(c, "pink", 6);
  const wash = loopSource(c, washBuffer);
  const washGain = gainNode(c, 0.25);
  wash.connect(filter(c, "bandpass", 380, 0.5)).connect(washGain).connect(out);
  const swell = wobble(c, washGain.gain, 0.06, 0.12);

  // A car passes now and then: a noise band sweeping up and away, panned across
  let alive = true;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const pass = () => {
    if (!alive) return;
    const t = c.currentTime;
    const d = 4 + Math.random() * 3;
    const src = c.createBufferSource();
    src.buffer = washBuffer;
    const band = filter(c, "bandpass", 250, 3);
    band.frequency.setValueAtTime(250, t);
    band.frequency.linearRampToValueAtTime(900, t + d * 0.5);
    band.frequency.linearRampToValueAtTime(260, t + d);
    const g = c.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.55, t + d * 0.5);
    g.gain.linearRampToValueAtTime(0, t + d);
    src.connect(band).connect(g);
    if (typeof c.createStereoPanner === "function") {
      const pan = c.createStereoPanner();
      const side = Math.random() < 0.5 ? -1 : 1;
      pan.pan.setValueAtTime(0.9 * side, t);
      pan.pan.linearRampToValueAtTime(-0.9 * side, t + d);
      g.connect(pan).connect(out);
    } else {
      g.connect(out);
    }
    src.start(t, Math.random() * 2);
    src.stop(t + d + 0.1);
    timer = setTimeout(pass, 5000 + Math.random() * 9000);
  };
  timer = setTimeout(pass, 1500 + Math.random() * 2500);

  return () => {
    alive = false;
    if (timer) clearTimeout(timer);
    [rumble, wash, swell].forEach(safeStop);
  };
};

const BUILDERS: Record<AmbienceId, Builder> = {
  rain: buildRain,
  vinyl: buildVinyl,
  cafe: buildCafe,
  traffic: buildTraffic,
};

function ensureContext(): AudioContext | null {
  if (typeof window === "undefined" || typeof window.AudioContext !== "function") return null;
  if (!ctx) {
    ctx = new AudioContext();
    master = ctx.createGain();
    master.gain.value = getFade();
    master.connect(ctx.destination);
  }
  if (!fadeHooked) {
    fadeHooked = true;
    onFade((f) => {
      if (ctx && master) master.gain.setTargetAtTime(f, ctx.currentTime, 0.05);
    });
  }
  return ctx;
}

/** Start or stop each sound so that only the audible ones are running. */
function syncChannels() {
  if (!ctx || !master) return;
  const { levels, running } = useAmbience.getState();

  for (const id of AMBIENCE_IDS) {
    const level = running ? levels[id] : 0;
    const existing = channels[id];

    if (level > 0 && !existing) {
      const gain = ctx.createGain();
      gain.gain.value = 0;
      gain.connect(master);
      channels[id] = { gain, stop: BUILDERS[id](ctx, gain) };
    }

    const channel = channels[id];
    if (!channel) continue;

    channel.gain.gain.setTargetAtTime(level * CHANNEL_SCALE, ctx.currentTime, 0.08);

    if (level === 0) {
      // Fade out first, then release the nodes.
      const dying = channel;
      delete channels[id];
      setTimeout(() => {
        dying.stop();
        try {
          dying.gain.disconnect();
        } catch {
          /* already disconnected */
        }
      }, 500);
    }
  }
}

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(useAmbience.getState().levels));
  } catch {
    /* storage blocked */
  }
}

/** Load the saved mix. Does not start any sound: browsers need a tap first. */
export function initAmbience() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const saved = JSON.parse(raw) as Partial<Record<AmbienceId, unknown>>;
    const levels = { ...useAmbience.getState().levels };
    for (const id of AMBIENCE_IDS) {
      const v = saved[id];
      if (typeof v === "number" && v >= 0 && v <= 1) levels[id] = v;
    }
    useAmbience.setState({ levels });
  } catch {
    /* ignore a corrupt saved mix */
  }
}

export function startAmbience() {
  const c = ensureContext();
  if (!c) return;
  if (suspendTimer) clearTimeout(suspendTimer);
  suspendTimer = null;
  if (c.state === "suspended") void c.resume();
  useAmbience.setState({ running: true });
  syncChannels();
}

export function stopAmbience() {
  useAmbience.setState({ running: false });
  syncChannels();
  if (ctx) {
    const c = ctx;
    if (suspendTimer) clearTimeout(suspendTimer);
    suspendTimer = setTimeout(() => {
      if (!useAmbience.getState().running && c.state === "running") void c.suspend();
    }, 800);
  }
}

export function toggleAmbience() {
  if (useAmbience.getState().running) stopAmbience();
  else startAmbience();
}

/** Move one slider. Call from a user action so the browser allows sound. */
export function setAmbienceLevel(id: AmbienceId, level: number) {
  const value = Math.min(1, Math.max(0, level));
  useAmbience.setState((s) => ({ levels: { ...s.levels, [id]: value } }));
  save();

  const { levels, running } = useAmbience.getState();
  const anyOn = AMBIENCE_IDS.some((k) => levels[k] > 0);

  if (value > 0 && !running) startAmbience();
  else if (!anyOn && running) stopAmbience();
  else syncChannels();
}

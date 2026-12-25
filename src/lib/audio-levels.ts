import { getFrequencyData } from "@/lib/visualizer";
import { usePlayer } from "@/store/player";

/**
 * One smoothed picture of the sound per animation frame, shared by the globe
 * and the tuning eye.
 *
 * Only about half of all stations let the browser read their audio. For the
 * rest the levels follow a slow synthetic wave, so the instruments still show
 * that something is on air without pretending to measure it.
 */
export const BANDS = 24;

const bands = new Float32Array(BANDS);
const state = { bands, level: 0, measured: false };

let last = 0;
let lastSignal = -Infinity;

function synthetic(i: number, now: number): number {
  return 0.26 + 0.12 * Math.sin(now / 900 + i * 0.7) + 0.07 * Math.sin(now / 370 + i * 1.9);
}

export function sampleLevels(now: number): Readonly<typeof state> {
  if (now - last < 4) return state; // already sampled for this frame
  const dt = Math.min(100, now - last);
  last = now;

  const playing = usePlayer.getState().status === "playing";
  const data = playing ? getFrequencyData() : null;
  if (data?.some((v) => v > 0)) lastSignal = now;
  state.measured = playing && now - lastSignal < 4000;

  // The top bins of a compressed stream are close to empty, so leave them out.
  const usable = data ? Math.floor(data.length * 0.62) : 0;
  let sum = 0;
  for (let i = 0; i < BANDS; i++) {
    let target = 0;
    if (state.measured && data) {
      const from = Math.floor((i * usable) / BANDS);
      const to = Math.max(from + 1, Math.floor(((i + 1) * usable) / BANDS));
      let total = 0;
      for (let j = from; j < to; j++) total += data[j];
      target = Math.min(1, (total / (to - from) / 255) * 1.2);
    } else if (playing) {
      target = synthetic(i, now);
    }
    // Quick to rise, slow to fall, like a needle with a little weight.
    const speed = target > bands[i] ? 0.018 : 0.006;
    bands[i] += (target - bands[i]) * (1 - Math.exp(-dt * speed));
    sum += bands[i];
  }
  state.level = sum / BANDS;
  return state;
}

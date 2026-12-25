import { LAND, LAND_FROM, LAND_STEP } from "@/data/land";

/** The globe is engraved: fine lines along the parallels that grow thick where there is land. */
export interface Parallel {
  lat: number;
  /** Western and eastern ends of the land it crosses, in degrees. */
  land: [number, number][];
}

export const PARALLELS: Parallel[] = LAND.split(" ").map((group, i) => ({
  lat: LAND_FROM + i * LAND_STEP,
  land: (group.match(/..../g) ?? []).map((ends) => [
    parseInt(ends.slice(0, 2), 36) / 2 - 180,
    parseInt(ends.slice(2), 36) / 2 - 180,
  ]),
}));

/** Distance between two lines, in radians. */
export const LINE_STEP = (LAND_STEP * Math.PI) / 180;
/** Share of that distance which a line fills over land. */
export const LAND_WEIGHT = 0.56;

/**
 * How far the globe leans towards the viewer. Leaning two thirds of the way
 * keeps every city on the needle in sight without looking down on the poles.
 */
export const leanFor = (lat: number): number => lat * 0.66;

const RAD = Math.PI / 180;

/** The globe seen from `lon` and `lean`, as SVG paths around 0,0. Used until, or instead of, the live one. */
export function drawGlobe(lon: number, lean: number, radius: number): { sea: string; land: { d: string; weight: number }[] } {
  const sinLean = Math.sin(lean * RAD);
  const cosLean = Math.cos(lean * RAD);
  const sweep = lean > 0 ? 0 : 1;
  const n = (v: number) => String(Math.round(v * 10) / 10);
  let sea = "";
  const land: { d: string; weight: number }[] = [];

  for (const parallel of PARALLELS) {
    // Seen from outside, a parallel is an ellipse. Half of it, or less, is on this side.
    const phi = parallel.lat * RAD;
    const edge = -Math.tan(phi) * Math.tan(lean * RAD);
    if (edge >= 1) continue;
    const half = edge <= -1 ? 180 : Math.acos(edge) / RAD;
    const rx = radius * Math.cos(phi);
    const ry = rx * Math.abs(sinLean);
    const point = (angle: number) =>
      `${n(rx * Math.sin(angle * RAD))} ${n(rx * sinLean * Math.cos(angle * RAD) - radius * cosLean * Math.sin(phi))}`;
    const arc = (from: number, to: number) =>
      `M${point(from)}A${n(rx)} ${n(ry)} 0 ${to - from > 180 ? 1 : 0} ${sweep} ${point(to)}`;

    sea += half === 180 ? arc(-180, 0) + arc(0, 180) : arc(-half, half);
    let d = "";
    for (const [west, east] of parallel.land) {
      for (const turn of [-360, 0, 360]) {
        const from = Math.max(west - lon + turn, -half);
        const to = Math.min(east - lon + turn, half);
        if (to - from > 0.8) d += to - from > 359 ? arc(-180, 0) + arc(0, 180) : arc(from, to);
      }
    }
    if (d) {
      const weight = Math.max(0.2, Math.cos(phi - lean * RAD)) * radius * LINE_STEP * LAND_WEIGHT;
      land.push({ d, weight: Math.round(weight * 10) / 10 });
    }
  }
  return { sea, land };
}

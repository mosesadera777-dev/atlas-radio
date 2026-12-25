/** Shared by the printed dial and the code that turns it. See dial-layout.ts for how names find their place. */
export const ROWS = 8;

export interface DialFace {
  /** Position of every full degree in px, from 180° W to 180° E. */
  scale: number[];
  /** Capitals from west to east. `x` is the middle of the dot. */
  cities: { code: string; x: number; row: number }[];
}

/** Any longitude as a value from -180 up to 180. */
export const wrapLongitude = (lon: number): number => ((((lon + 180) % 360) + 360) % 360) - 180;

export function longitudeToX(scale: number[], lon: number): number {
  const degree = wrapLongitude(lon) + 180;
  const i = Math.min(359, Math.floor(degree));
  return scale[i] + (scale[i + 1] - scale[i]) * (degree - i);
}

export function xToLongitude(scale: number[], x: number): number {
  const around = scale[360];
  const p = ((x % around) + around) % around;
  let low = 0;
  let high = 360;
  while (high - low > 1) {
    const middle = (low + high) >> 1;
    if (scale[middle] <= p) low = middle;
    else high = middle;
  }
  return low - 180 + (p - scale[low]) / (scale[high] - scale[low]);
}

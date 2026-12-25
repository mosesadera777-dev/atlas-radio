/**
 * Geometry of the Atlas Radio mark on a 64 x 64 grid.
 *
 * Two halves of a globe, split by a tuning needle on the prime meridian. The
 * inner meridians are drawn as broadcast arcs, so the same shape reads as a
 * globe and as a transmitter. Shared by the React logo and scripts/make-icons.
 */
export const MARK_GLOBE =
  "M27 2.42A30 30 0 0 0 27 61.58V56.9A25.4 25.4 0 0 1 27 7.1Z" +
  "M37 2.42A30 30 0 0 1 37 61.58V56.9A25.4 25.4 0 0 0 37 7.1Z" +
  "M18.79 18A25 25 0 0 0 18.79 46H24.66A20.4 20.4 0 0 1 24.66 18Z" +
  "M45.21 18A25 25 0 0 1 45.21 46H39.34A20.4 20.4 0 0 0 39.34 18Z";

export const MARK_NEEDLE = { x: 29.6, y: 0, width: 4.8, height: 64 } as const;

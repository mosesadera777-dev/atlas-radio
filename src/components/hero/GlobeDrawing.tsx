import { drawGlobe, leanFor } from "@/lib/globe";

const R = 330;

/** The engraved globe as a still picture: rendered on the server, and kept when animation is not wanted or not possible. */
export default function GlobeDrawing({ lon, lat }: { lon: number; lat: number }) {
  const { sea, land } = drawGlobe(lon, leanFor(lat), R);
  return (
    <svg viewBox={`${-R} ${-R} ${2 * R} ${2 * R}`} className="absolute inset-0 size-full overflow-visible" fill="none" aria-hidden="true">
      <path d={sea} className="stroke-muted" strokeOpacity={0.5} />
      <g className="stroke-ink">
        {land.map(({ d, weight }, i) => (
          <path key={i} d={d} strokeWidth={weight} />
        ))}
      </g>
    </svg>
  );
}

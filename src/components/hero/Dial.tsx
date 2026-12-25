import { memo } from "react";
import { getCountry } from "@/lib/countries";
import { ROWS, type DialFace } from "@/lib/dial";

const SECTIONS = 24;
const DEGREES = 360 / SECTIONS;

/** Every degree gets a mark, every tenth a number, and every fifth where the scale is wide enough. */
function marks(scale: number[], from: number) {
  let path = "";
  const numbers: { x: number; text: string }[] = [];
  for (let i = from; i < from + DEGREES; i++) {
    const lon = i - 180;
    path += `M${scale[i]} 0v${lon % 10 === 0 ? 11 : lon % 5 === 0 ? 8 : 5}`;
    const wide = scale[Math.min(360, i + 5)] - scale[Math.max(0, i - 5)] > 130;
    if (lon % 10 === 0 || (lon % 5 === 0 && wide)) {
      const degrees = Math.abs(lon);
      numbers.push({ x: scale[i], text: degrees === 0 || degrees === 180 ? `${degrees}°` : `${degrees}° ${lon < 0 ? "W" : "E"}` });
    }
  }
  return { path, numbers };
}

/**
 * The printed strip: 219 capitals from west to east, north at the top. The
 * names are ordinary links to the country pages, so they work without scripts
 * and search engines can follow them. Receiver.tsx makes them turn the dial.
 */
function Dial({ face, start, busy }: { face: DialFace; start: number; busy: string[] }) {
  const around = face.scale[360];
  const popular = new Set(busy);
  return Array.from({ length: SECTIONS }, (_, s) => {
    const from = face.scale[s * DEGREES];
    const to = face.scale[(s + 1) * DEGREES];
    const middle = (from + to) / 2;
    const turns = Math.round((start - middle) / around);
    const { path, numbers } = marks(face.scale, s * DEGREES);
    return (
      <div
        key={s}
        data-middle={middle.toFixed(1)}
        className="absolute inset-y-0 left-0"
        style={turns ? { transform: `translateX(${turns * around}px)` } : undefined}
      >
        {face.cities
          .filter((c) => c.x >= from && c.x < to)
          .map(({ code, x, row }) => {
            const country = getCountry(code);
            return country ? (
              <a
                key={code}
                href={`/country/${country.slug}`}
                data-city={code}
                data-busy={popular.has(code) || undefined}
                draggable={false}
                className="dial-city"
                style={{ left: x, top: `calc(${row} * var(--row))` }}
              >
                {country.capital.replace("'", "’")}
                <span className="sr-only">, {country.name}</span>
              </a>
            ) : null;
          })}
        <svg className="dial-marks" style={{ top: `calc(${ROWS} * var(--row))` }} aria-hidden="true">
          <path d={path} />
        </svg>
        {numbers.map(({ x, text }) => (
          <span key={text} aria-hidden="true" className="dial-number readout" style={{ left: x, top: `calc(${ROWS} * var(--row))` }}>
            {text}
          </span>
        ))}
      </div>
    );
  });
}

export default memo(Dial);

import { COUNTRIES, type Country } from "@/data/countries";
import { ROWS, longitudeToX, wrapLongitude, type DialFace } from "@/lib/dial";

/*
 * Prints the face of the dial. Runs at build time only.
 *
 * Every capital sits at its true longitude, with north at the top. Europe and
 * West Africa are crowded while the Pacific is nearly empty, so the scale is
 * not linear: like the wavebands of an old receiver it is stretched wherever
 * more names meet than there are rows.
 */
const LABEL_SIZE = 13; // px, must match .dial-city in globals.css
const BEFORE = 5; // from the left edge of a label to the middle of its dot
const AFTER = 8; // from the middle of the dot to the name
const GAP = 12; // free space between two labels
const EMPTY = 6; // px per degree where there is nothing to print

/** Advance widths of Archivo at 80% width, for a font size of 100 px. */
const ADVANCE: [number, string][] = [
  [16, " "],
  [20, "'’ijlí"],
  [24, ",.I"],
  [27, "ft-r"],
  [43, "svyzșckx"],
  [47, "LTaegáãåéăJbdhnopuñó"],
  [53, "FYVSZ"],
  [57, "APBK"],
  [61, "CDHNRUw"],
  [64, "GOQ"],
  [74, "MmW"],
];
const advance = new Map(ADVANCE.flatMap(([width, letters]) => [...letters].map((letter) => [letter, width] as const)));

export const labelWidth = (name: string): number =>
  BEFORE + AFTER + ([...name].reduce((sum, letter) => sum + (advance.get(letter) ?? 50), 0) * LABEL_SIZE) / 100;

interface Label {
  country: Country;
  from: number;
  to: number;
  /** Row that its latitude asks for, compared with its neighbors. */
  wish: number;
  row: number;
}

const apart = (a: number, b: number) => Math.abs(wrapLongitude(a - b));

const WISH = new Map(
  COUNTRIES.map((c) => {
    const around = COUNTRIES.filter((o) => apart(o.lon, c.lon) < 9);
    const north = around.filter((o) => o.lat > c.lat).length;
    return [c.code, (north / Math.max(1, around.length - 1)) * (ROWS - 1)];
  })
);

/** Starts with an even scale and widens it a little at a time where names collide. */
function stretch(): number[] {
  const degrees = new Array<number>(360).fill(EMPTY);
  for (let round = 0; round < 2000; round++) {
    const scale = [0];
    for (const width of degrees) scale.push(scale[scale.length - 1] + width);
    const labels = place(scale);
    const crowd = labels.map((l) => labels.filter((o) => overlap(o, { from: l.from, to: l.from + 0.01 }, scale[360])));
    const tight = crowd.filter((c) => c.length > ROWS);
    if (tight.length === 0) return scale;
    for (const names of tight) {
      const middle = names.reduce((sum, l) => sum + wrapLongitude(l.country.lon - names[0].country.lon), 0) / names.length;
      const lon = names[0].country.lon + middle;
      for (let i = 0; i < 360; i++) {
        const t = apart(i - 179.5, lon) / 4;
        if (t < 3) degrees[i] *= 1 + 0.03 * Math.exp((-t * t) / 2);
      }
    }
  }
  throw new Error("The dial has no room for all cities. Add a row.");
}

const overlap = (a: { from: number; to: number }, b: { from: number; to: number }, around: number) =>
  [-around, 0, around].some((turn) => a.from + turn < b.to && b.from < a.to + turn);

const place = (scale: number[]): Label[] =>
  [...COUNTRIES]
    .sort((a, b) => a.lon - b.lon || b.lat - a.lat)
    .map((country) => {
      const from = longitudeToX(scale, country.lon) - BEFORE;
      return { country, from, to: from + labelWidth(country.capital) + GAP, wish: WISH.get(country.code)!, row: -1 };
    });

export function printDial(): DialFace {
  const scale = stretch();
  const labels = place(scale);
  const free = (label: Label, row: number, except?: Label) =>
    labels.every((o) => o.row !== row || o === label || o === except || !overlap(o, label, scale[360]));
  const cost = (label: Label, row: number) => (label.wish - row) ** 2;

  // From west to east there is always a free row, because no more than ROWS names meet anywhere.
  for (const label of labels) {
    for (let row = 0; row < ROWS; row++) {
      if (free(label, row) && (label.row < 0 || cost(label, row) < cost(label, label.row))) label.row = row;
    }
    if (label.row < 0) throw new Error(`No row for ${label.country.capital}`);
  }
  // Then move or swap names as long as that brings them closer to their latitude.
  for (let round = 0; round < 30; round++) {
    for (const a of labels) {
      for (let row = 0; row < ROWS; row++) if (cost(a, row) < cost(a, a.row) && free(a, row)) a.row = row;
      for (const b of labels) {
        if (a.row === b.row || cost(a, b.row) + cost(b, a.row) >= cost(a, a.row) + cost(b, b.row)) continue;
        if (free(a, b.row, b) && free(b, a.row, a)) [a.row, b.row] = [b.row, a.row];
      }
    }
  }

  const round = (x: number) => Math.round(x * 10) / 10;
  return {
    scale: scale.map(round),
    cities: labels.map((l) => ({ code: l.country.code, x: round(l.from + BEFORE), row: l.row })),
  };
}

import { describe, expect, it } from "vitest";
import { COUNTRIES, getCountry } from "@/lib/countries";
import { ROWS, longitudeToX, wrapLongitude, xToLongitude } from "@/lib/dial";
import { labelWidth, printDial } from "@/lib/dial-layout";
import { PARALLELS, drawGlobe, leanFor } from "@/lib/globe";
import { homeCity } from "@/lib/home-city";

const face = printDial();
const around = face.scale[360];

describe("the printed dial", () => {
  it("has every capital, from west to east", () => {
    expect(face.cities.map((c) => c.code).sort()).toEqual(COUNTRIES.map((c) => c.code).sort());
    const xs = face.cities.map((c) => c.x);
    expect(xs).toEqual([...xs].sort((a, b) => a - b));
    for (const c of face.cities) expect(c.row).toBeLessThan(ROWS);
  });
  it("prints no name over another, not even across the date line", () => {
    const boxes = face.cities.map((c) => ({ ...c, from: c.x - 5, to: c.x - 5 + labelWidth(getCountry(c.code)!.capital) }));
    for (const a of boxes) {
      for (const b of boxes) {
        if (a === b || a.row !== b.row) continue;
        for (const turn of [-around, 0, around]) expect(a.from + turn < b.to && b.from < a.to + turn, `${a.code} / ${b.code}`).toBe(false);
      }
    }
  });
  it("puts names where they are on the map", () => {
    for (const c of face.cities) expect(wrapLongitude(xToLongitude(face.scale, c.x) - getCountry(c.code)!.lon)).toBeCloseTo(0, 1);
    for (let lon = -180; lon < 180; lon += 7.3) expect(xToLongitude(face.scale, longitudeToX(face.scale, lon))).toBeCloseTo(lon, 6);
    expect(xToLongitude(face.scale, longitudeToX(face.scale, 100) - 3 * around)).toBeCloseTo(100, 6);
  });
});

describe("the globe", () => {
  it("knows where land is", () => {
    const isLand = (lat: number, lon: number) => PARALLELS.find((p) => p.lat === lat)!.land.some(([w, e]) => lon >= w && lon <= e);
    expect(isLand(0, 25)).toBe(true); // Congo basin
    expect(isLand(-24, 134)).toBe(true); // Australia
    expect(isLand(50, 90)).toBe(true); // Siberia
    expect(isLand(0, -30)).toBe(false); // Atlantic
    expect(isLand(20, -160)).toBe(false); // Pacific
  });
  it("can be drawn from everywhere", () => {
    for (const c of COUNTRIES) {
      const { sea, land } = drawGlobe(c.lon, leanFor(c.lat), 330);
      expect(sea + land.map((l) => l.d).join(), c.capital).not.toMatch(/NaN|Infinity|undefined/);
      expect(land.length, c.capital).toBeGreaterThan(5);
    }
  });
});

describe("homeCity", () => {
  it("finds the visitor's country from the clock alone", () => {
    expect(homeCity("Africa/Nairobi").code).toBe("KE");
    expect(homeCity("Africa/Lagos").code).toBe("NG");
    expect(homeCity("America/Los_Angeles").code).toBe("US");
    expect(homeCity("Asia/Calcutta").code).toBe("IN");
    expect(homeCity("Europe/Kiev").code).toBe("UA");
    expect(homeCity("Etc/Unknown")).toBeDefined();
  });
});

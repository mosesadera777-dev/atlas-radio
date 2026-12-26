import { existsSync, readFileSync, statSync } from "node:fs";
import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import { FILM, STEPS } from "@/content/how-to";
import { displayScript } from "@/lib/display-script";
import { KNOWN_KEYS } from "@/lib/guest";
import { howToFilm } from "@/lib/jsonld";

const file = (path: string) => new URL(`../../public${path}`, import.meta.url);

describe("the how-to film", () => {
  it("has its files, small enough for a phone connection", () => {
    for (const path of [FILM.file, FILM.captions, FILM.poster, FILM.thumb]) expect(existsSync(file(path)), path).toBe(true);
    expect(statSync(file(FILM.file)).size).toBeLessThan(10_000_000);
    expect(statSync(file(FILM.poster)).size).toBeLessThan(200_000);
    expect(statSync(file(FILM.thumb)).size).toBeLessThan(20_000);
  });
  it("has steps in order, each long enough to watch", () => {
    const ends = [...STEPS.slice(1).map((s) => s.at), FILM.seconds];
    STEPS.forEach((s, i) => expect(ends[i] - s.at, s.title).toBeGreaterThan(5));
    expect(new Set(STEPS.map((s) => s.id)).size).toBe(STEPS.length);
  });
  it("has captions that start with every step and end with the film", () => {
    const cues = [...readFileSync(file(FILM.captions), "utf8").matchAll(/^00:(\d\d\.\d{3}) --> 00:(\d\d\.\d{3})\n\S/gm)].map((m) => [Number(m[1]), Number(m[2])]);
    cues.forEach(([start, end], i) => {
      expect(start).toBeGreaterThan(i ? cues[i - 1][1] : 0);
      expect(end).toBeGreaterThan(start);
    });
    for (const { at, title } of STEPS) expect(cues.some(([start]) => start >= at && start < at + 1), title).toBe(true);
    expect(cues[cues.length - 1][1]).toBeLessThan(FILM.seconds + 1);
  });
  it("leads only to pages that exist", () => {
    const paths = sitemap().map((e) => new URL(e.url).pathname);
    for (const { href } of STEPS.flatMap((s) => s.links ?? [])) expect(paths).toContain(href.split("#")[0]);
  });
  it("tells search engines where each step begins", () => {
    const node = howToFilm({ path: "/how-it-works", name: "N", description: "D" });
    expect(node).toMatchObject({ "@type": "VideoObject", duration: `PT${FILM.seconds}S`, contentUrl: `https://atlas-radio.com${FILM.file}` });
    const clips = node.hasPart as { startOffset: number; endOffset: number; url: string }[];
    expect(clips.length).toBe(STEPS.length);
    for (const c of clips) {
      expect(c.url).toBe(`https://atlas-radio.com/how-it-works?t=${c.startOffset}`);
      expect(c.endOffset).toBeGreaterThan(c.startOffset);
    }
  });
});

describe("the hint for newcomers", () => {
  function firstPaint(saved: Record<string, string>) {
    const dataset: Record<string, string> = {};
    const page = { documentElement: { classList: { toggle: () => true }, dataset } };
    new Function("localStorage", "document", "matchMedia", displayScript)({ getItem: (k: string) => saved[k] ?? null }, page, () => ({ matches: false }));
    return "guest" in dataset;
  }
  it("shows on the first visit", () => {
    expect(firstPaint({})).toBe(true);
    expect(firstPaint({ "atlas-theme": "dark" })).toBe(true);
  });
  it("stays away from people who know the site", () => {
    expect(KNOWN_KEYS.length).toBe(3);
    for (const key of KNOWN_KEYS) expect(firstPaint({ [key]: "[]" }), key).toBe(false);
  });
});

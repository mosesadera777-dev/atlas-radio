import { describe, expect, it } from "vitest";
import { CONTINENT_GUIDES } from "@/content/continents";
import { countryStory, storyUpdated } from "@/content/countries";
import { GENRE_GUIDES } from "@/content/genres";
import { MIDNIGHT_ROUTE, TRADITIONS } from "@/content/holiday";
import { FIRST_STOPS } from "@/content/home";
import { CONTINENTS, COUNTRIES, getCountry } from "@/lib/countries";
import { countryListing, genreListing } from "@/lib/directory";
import { GENRES, getGenreBySlug } from "@/lib/genres";
import { countryDescription, countryQuestions, countryTitle, genreDescription, genreTitle } from "@/lib/page-copy";

const words = (text: string) => text.split(/\s+/).filter(Boolean);
const texts = (value: unknown): string[] =>
  typeof value === "string" ? [value] : value && typeof value === "object" ? Object.values(value).flatMap(texts) : [];

/** Every run of five words in a text. */
function runs(text: string): Set<string> {
  const w = words(text.toLowerCase());
  return new Set(w.slice(4).map((_, i) => w.slice(i, i + 5).join(" ")));
}
/** Share of these runs that two texts have in common. */
function similarity(x: Set<string>, y: Set<string>): number {
  return [...x].filter((run) => y.has(run)).length / Math.min(x.size, y.size);
}

describe("country guides", () => {
  const guides = COUNTRIES.map((c) => ({ c, text: texts(countryStory(c.code)).join(" ") }));

  it("exist for every country, with something to read", () => {
    for (const { c, text } of guides) expect(words(text).length, c.name).toBeGreaterThan(80);
  });
  it("are not copies of each other", () => {
    let worst = { share: 0, pair: "" };
    const sets = guides.map((g) => runs(g.text));
    for (let i = 0; i < guides.length; i++) {
      for (let j = i + 1; j < guides.length; j++) {
        const share = similarity(sets[i], sets[j]);
        if (share > worst.share) worst = { share, pair: `${guides[i].c.name} / ${guides[j].c.name}` };
      }
    }
    expect(worst.share, worst.pair).toBeLessThan(0.12);
  });
  it("carry a date", () => {
    for (const c of COUNTRIES) expect(storyUpdated(countryStory(c.code))).toMatch(/^\d{4}-\d\d-\d\d$/);
  });
  it("produce unique titles and descriptions of a useful length", () => {
    const titles = COUNTRIES.map(countryTitle);
    const descriptions = COUNTRIES.map((c) => countryDescription(c, countryListing(c.code), countryStory(c.code)));
    expect(new Set(titles).size).toBe(COUNTRIES.length);
    expect(new Set(descriptions).size).toBe(COUNTRIES.length);
    for (const t of titles) expect(t.length, t).toBeLessThanOrEqual(65);
    for (const d of descriptions) {
      expect(d.length, d).toBeGreaterThan(70);
      expect(d.length, d).toBeLessThanOrEqual(158);
    }
  });
  it("answer questions without gaps", () => {
    for (const c of COUNTRIES) {
      for (const q of countryQuestions(c, countryListing(c.code), countryStory(c.code), "2026-12-24")) {
        expect(`${q.question} ${q.answer}`, c.name).not.toMatch(/undefined|null|NaN|\s{2}| ,|\(\)/);
      }
    }
  });
  it("link to neighbors that exist", () => {
    for (const c of COUNTRIES) for (const code of c.near) expect(getCountry(code), `${c.name}: ${code}`).toBeDefined();
  });
});

describe("genre guides", () => {
  it("cover every genre with a few hundred words", () => {
    for (const g of GENRES) {
      const guide = GENRE_GUIDES[g.slug];
      expect(guide, g.slug).toBeDefined();
      expect(words(texts(guide).join(" ")).length, g.slug).toBeGreaterThan(280);
      for (const { code } of guide.places) expect(getCountry(code), `${g.slug}: ${code}`).toBeDefined();
      expect(getGenreBySlug(g.slug)).toBe(g);
    }
  });
  it("have unique titles and descriptions", () => {
    expect(new Set(GENRES.map(genreTitle)).size).toBe(GENRES.length);
    const descriptions = GENRES.map((g) => genreDescription(g, genreListing(g.slug), GENRE_GUIDES[g.slug]));
    expect(new Set(descriptions).size).toBe(GENRES.length);
    for (const d of descriptions) expect(d.length, d).toBeLessThanOrEqual(158);
  });
});

describe("other guides", () => {
  it("name only places that have a page", () => {
    for (const { code } of [...TRADITIONS, ...MIDNIGHT_ROUTE, ...FIRST_STOPS]) expect(getCountry(code), code).toBeDefined();
    for (const continent of CONTINENTS) expect(words(CONTINENT_GUIDES[continent]).length).toBeGreaterThan(35);
  });
  it("follow midnight from east to west", () => {
    const offset = (zone: string) => {
      const name = new Intl.DateTimeFormat("en-US", { timeZone: zone, timeZoneName: "longOffset" })
        .formatToParts(new Date("2026-12-31T12:00:00Z"))
        .find((p) => p.type === "timeZoneName")!.value;
      const [, sign, h, m] = /GMT(?:([+-])(\d\d):(\d\d))?/.exec(name)!;
      return h ? (sign === "-" ? -1 : 1) * (Number(h) + Number(m) / 60) : 0;
    };
    const hours = MIDNIGHT_ROUTE.map((stop) => offset(stop.timeZone ?? getCountry(stop.code)!.timeZone));
    expect(hours).toEqual([...hours].sort((a, b) => b - a));
    expect([hours[0], hours.at(-1)]).toEqual([14, -10]);
  });
});

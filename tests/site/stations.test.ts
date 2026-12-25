import { describe, expect, it } from "vitest";
import { HOLIDAY_PICKS } from "@/content/holiday";
import { HOME_STATIONS } from "@/content/home";
import { NOTES_UPDATED, STATION_NOTES } from "@/content/stations";
import { LEFT_OUT } from "@/content/left-out";
import { getCountry } from "@/lib/countries";
import { STATION_PAGES, countryListing, getStationNote, getStationRecord, holidayStations, relatedStations, stationUpdated, toStation } from "@/lib/directory";
import { stationLanguages } from "@/lib/languages";
import { stationDescription, stationTitle, streamFacts } from "@/lib/page-copy";
import { stationPlace } from "@/lib/station-text";
import { stationTags } from "@/lib/tags";

const words = (text: string) => text.split(/\s+/).filter(Boolean);
const repeated = (list: string[]) => list.filter((x, i) => list.indexOf(x) !== i);

describe("station notes", () => {
  it("each stand for one station", () => {
    expect(repeated(STATION_NOTES.map((n) => n.slug))).toEqual([]);
    expect(repeated(STATION_NOTES.map((n) => n.id))).toEqual([]);
    expect(repeated(STATION_NOTES.map((n) => `${n.code} ${n.name}`))).toEqual([]);
    for (const n of STATION_NOTES) expect(n.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });
  it("use facts the rest of the site understands", () => {
    for (const n of STATION_NOTES) {
      expect(getCountry(n.code), n.slug).toBeDefined();
      expect(stationLanguages({ language: n.languages.join(",") }), n.slug).toEqual(n.languages);
      expect(stationTags({ tags: n.formats.join(",") }), n.slug).toEqual(n.formats);
      expect(n.languages.length * n.formats.length, n.slug).toBeGreaterThan(0);
      expect(n.homepage ?? "", n.slug).toMatch(/^(https?:\/\/\S+)?$/);
      if (n.zone) expect(() => new Intl.DateTimeFormat("en", { timeZone: n.zone }), n.slug).not.toThrow();
      if (n.updated) expect(n.updated > NOTES_UPDATED, n.slug).toBe(true);
    }
  });
  it("say something, but not too much", () => {
    for (const n of STATION_NOTES) {
      expect(words(n.about).length, n.slug).toBeGreaterThanOrEqual(35);
      expect(words(n.about).length, n.slug).toBeLessThanOrEqual(90);
      expect(words(n.tip).length, n.slug).toBeGreaterThanOrEqual(8);
      expect(words(n.tip).length, n.slug).toBeLessThanOrEqual(45);
    }
  });
  it("are typeset with care", () => {
    for (const n of STATION_NOTES) {
      expect(`${n.name} ${n.about} ${n.tip}`, n.slug).not.toMatch(/['"—·]|\s{2}|\s[,.;:!?]|\.\./);
      expect(n.about, n.slug).toMatch(/[.!?”]$/);
      expect(n.tip, n.slug).toMatch(/[.!?”]$/);
    }
  });
  it("do not repeat each other", () => {
    const owner = new Map<string, string>();
    for (const n of STATION_NOTES) {
      const w = words(`${n.about} ${n.tip}`.toLowerCase());
      for (let i = 0; i + 8 <= w.length; i++) {
        const run = w.slice(i, i + 8).join(" ");
        expect(owner.get(run) ?? n.slug, run).toBe(n.slug);
        owner.set(run, n.slug);
      }
    }
  });
});

describe("station pages", () => {
  it("exist for every note, and for nothing else", () => {
    expect(STATION_PAGES.map((s) => s.slug).sort()).toEqual(STATION_NOTES.map((n) => n.slug).sort());
  });
  it("have unique titles and descriptions of a useful length", () => {
    const copy = STATION_PAGES.map((s) => {
      const place = stationPlace(toStation(s));
      return { title: stationTitle(s, place), description: stationDescription(getStationNote(s.slug!)!, place) };
    });
    expect(repeated(copy.map((c) => c.title))).toEqual([]);
    expect(repeated(copy.map((c) => c.description))).toEqual([]);
    for (const { title, description } of copy) {
      expect(title.length, title).toBeLessThanOrEqual(65);
      expect(description.length, description).toBeGreaterThan(100);
      expect(description.length, description).toBeLessThanOrEqual(158);
    }
  });
  it("state their facts without gaps", () => {
    for (const s of STATION_PAGES) {
      const text = streamFacts(s, countryListing(s.code), getCountry(s.code)!, "2026-12-25").join(" ");
      expect(text, s.slug).not.toMatch(/undefined|null|NaN|\s{2}/);
      expect(stationUpdated(s), s.slug).toMatch(/^\d{4}-\d\d-\d\d$/);
    }
  });
  it("lead on to others", () => {
    for (const s of STATION_PAGES) {
      const { sameCountry, sameSound } = relatedStations(s);
      expect(sameCountry.length + sameSound.length, s.slug).toBeGreaterThanOrEqual(6);
      expect(new Set(sameSound.map((x) => x.countrycode)).size, s.slug).toBe(sameSound.length);
      expect([...sameCountry, ...sameSound].map((x) => x.stationuuid), s.slug).not.toContain(s.id);
    }
  });
});

describe("chosen stations", () => {
  it("on the front page have a page and come from different countries", () => {
    const records = HOME_STATIONS.map((slug) => getStationRecord(slug));
    expect(records.every(Boolean)).toBe(true);
    expect(new Set(records.map((r) => r!.code)).size).toBe(HOME_STATIONS.length);
  });
  it("on the holiday page are all in the directory", () => {
    expect(holidayStations().map((s) => s.stationuuid)).toEqual(HOLIDAY_PICKS.map((p) => p.id));
    expect(repeated(HOLIDAY_PICKS.map((p) => p.id))).toEqual([]);
  });
  it("are never among the entries we leave out", () => {
    for (const { id } of [...STATION_NOTES, ...HOLIDAY_PICKS]) expect(LEFT_OUT.has(id), id).toBe(false);
  });
});

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { HOLIDAY_PICKS } from "@/content/holiday";
import { HOME_STATIONS } from "@/content/home";
import { NOTES_UPDATED, STATION_NOTES, type StationNote } from "@/content/stations";
import { getCountry } from "@/lib/countries";
import type { CountryListing, Directory, GenreListing, StationRecord } from "@/lib/directory-types";
import { stationLanguages } from "@/lib/languages";
import { stationTags } from "@/lib/tags";
import type { Station } from "@/types/station";

/*
 * The station snapshot, for pages that are rendered at build time. It is read
 * from disk instead of imported, which keeps the type checker fast and makes
 * the build fail if this file ever ends up in the browser bundle.
 */
const directory = JSON.parse(readFileSync(join(process.cwd(), "src/data/directory.json"), "utf8")) as Directory;

const byId = new Map(directory.stations.map((s) => [s.id, s]));
const bySlug = new Map(directory.stations.flatMap((s) => (s.slug ? [[s.slug, s] as const] : [])));
const notes = new Map(STATION_NOTES.map((n) => [n.slug, n]));

export const SYNCED_AT = directory.syncedAt;

/** The record in the shape the player and the live API use. */
export function toStation(r: StationRecord): Station {
  return {
    stationuuid: r.id,
    name: r.name,
    url_resolved: r.stream,
    homepage: r.homepage,
    favicon: r.favicon,
    tags: r.tags,
    country: getCountry(r.code)?.name ?? "",
    countrycode: r.code,
    state: r.state,
    language: r.language,
    codec: r.codec,
    bitrate: r.bitrate,
    votes: r.votes,
    clickcount: r.clicks,
    hls: r.hls,
    slug: r.slug,
  };
}

const pick = (ids: string[]): Station[] =>
  ids.flatMap((id) => {
    const record = byId.get(id);
    return record ? [toStation(record)] : [];
  });

const NO_COUNTRY: CountryListing = {
  total: 0,
  languages: [],
  genres: [],
  codecs: [],
  highQuality: 0,
  stations: [],
  updated: directory.syncedAt,
};
const NO_GENRE: GenreListing = { total: 0, countries: [], stations: [], updated: directory.syncedAt };

export const countryListing = (code: string): CountryListing => directory.countries[code] ?? NO_COUNTRY;
export const countryStations = (code: string): Station[] => pick(countryListing(code).stations);

export const genreListing = (slug: string): GenreListing => directory.genres[slug] ?? NO_GENRE;
export const genreStations = (slug: string): Station[] => pick(genreListing(slug).stations);

/** The front page's own choice, without stations that are off the air at the moment. */
export const homeStations = (): Station[] =>
  HOME_STATIONS.flatMap((slug) => {
    const record = bySlug.get(slug);
    return record && !record.silent ? [toStation(record)] : [];
  });

export const holidayStations = (): Station[] => pick(HOLIDAY_PICKS.map((p) => p.id));

export const totalStations = (): number => Object.values(directory.countries).reduce((sum, c) => sum + c.total, 0);

/** Dates are ISO days, so the later one is also the larger string. */
export const latest = (...days: string[]): string => days.reduce((a, b) => (a > b ? a : b));

/** Stations with their own page, in name order. */
export const STATION_PAGES: StationRecord[] = [...bySlug.values()].sort((a, b) => a.name.localeCompare(b.name, "en"));

export const getStationRecord = (slug: string): StationRecord | undefined => bySlug.get(slug);
export const getStationNote = (slug: string): StationNote | undefined => notes.get(slug);

/** The day a station's page last changed: its facts or its text, whichever came later. */
export const stationUpdated = (record: StationRecord): string =>
  latest(record.updated, notes.get(record.slug ?? "")?.updated ?? NOTES_UPDATED);

/**
 * Formats and languages of a station, and how much each one says about it. The
 * first of a list says the most, and "tango" says more than "news".
 */
const importance = (list: string[]) => list.map((trait, i) => [trait, 1 / (1 + i / 2)] as const);
const traits = (s: StationRecord) => new Map([...importance(stationTags(s)), ...importance(stationLanguages(s).map((l) => `in ${l}`))]);
const frequency = new Map<string, number>();
for (const s of STATION_PAGES) for (const trait of traits(s).keys()) frequency.set(trait, (frequency.get(trait) ?? 0) + 1);
const rarity = (trait: string) => Math.log(STATION_PAGES.length / frequency.get(trait)!);

function likeness(a: Map<string, number>, b: Map<string, number>): number {
  let sum = 0;
  for (const [trait, weight] of a) sum += b.has(trait) ? rarity(trait) * weight * b.get(trait)! : 0;
  return sum;
}

/** Other stations worth trying: from the same country, and with the same sound in other ones. */
export function relatedStations(record: StationRecord, size = 6): { sameCountry: Station[]; sameSound: Station[] } {
  const sameCountry = pick(countryListing(record.code).stations.filter((id) => id !== record.id)).slice(0, size);
  const sound = new Set(stationTags(record));
  const mine = traits(record);
  const countries = new Set([record.code]);
  const sameSound = STATION_PAGES.filter((s) => !s.silent && stationTags(s).some((t) => sound.has(t)))
    .map((s) => ({ s, score: likeness(mine, traits(s)) }))
    .sort((a, b) => b.score - a.score || b.s.clicks - a.s.clicks)
    .filter(({ s }) => !countries.has(s.code) && countries.add(s.code))
    .slice(0, size)
    .map(({ s }) => toStation(s));
  return { sameCountry, sameSound };
}

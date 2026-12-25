import type { HolidayPick } from "../src/content/holiday.ts";
import type { StationNote } from "../src/content/stations/types.ts";
import { LEFT_OUT } from "../src/content/left-out.ts";
import { COUNTRIES } from "../src/data/countries.ts";
import type { CountryListing, Directory, GenreListing, StationRecord, Tally } from "../src/lib/directory-types.ts";
import { GENRES, matchesGenre } from "../src/lib/genres.ts";
import { isLanguage, stationLanguages } from "../src/lib/languages.ts";
import { lastingAddress } from "../src/lib/stream-address.ts";
import { LONGEST_NAME, cleanName, isCountryName, isFestive, isLocalStation, isSuitable, sameStationKey, stationTags } from "../src/lib/tags.ts";

/*
 * Turns raw Radio Browser entries into the snapshot that the pages are built
 * from. Pure functions only: scripts/sync-stations.mts does the fetching.
 */

export interface RawStation {
  stationuuid: string;
  name: string;
  url: string;
  url_resolved: string;
  homepage: string;
  favicon: string;
  tags: string;
  countrycode: string;
  state: string;
  language: string;
  codec: string;
  bitrate: number;
  hls: number;
  votes: number;
  clickcount: number;
  lastcheckok: number;
}

/** What people have chosen, as opposed to what the numbers say. */
export interface Editorial {
  notes: readonly StationNote[];
  holiday: readonly HolidayPick[];
}

const PER_COUNTRY = 18;
/** Room for others in a country where most of the list is spoken for by stations with a page. */
const MIN_OTHERS = 6;
const PER_GENRE = 24;
const PER_FAMILY = 3;
/** Nothing but lossless audio runs above this. Larger numbers are typing errors or meant for video. */
const MAX_LOSSY_KBPS = 512;

// ------------------------------------------------------------- single entries

const url = (value: string, protocols: RegExp): string => {
  const trimmed = (value ?? "").trim();
  return protocols.test(trimmed) && URL.canParse(trimmed) && !/\s/.test(trimmed) ? trimmed : "";
};

/** A town or region. Half of what people enter here is the country again. */
function place(state: string): string {
  const s = (state ?? "").replace(/\s+/g, " ").trim();
  return s.length > 1 && s.length <= 40 && !/\d|https?:|@/.test(s) && !isCountryName(s) ? s : "";
}

/** The pictures of a television channel cost ten times the data, and browsers cannot play FLV at all. */
const isVideo = (raw: RawStation) => /H\.?26\d|FLV/i.test(raw.codec ?? "");

/** A usable record, or null if the entry has no business on the site. */
export function toRecord(raw: RawStation, today: string): StationRecord | null {
  const name = cleanName(raw.name);
  const stream = lastingAddress(url(raw.url_resolved || raw.url, /^https:\/\//i));
  if (!name || name.length > LONGEST_NAME || !stream || raw.lastcheckok === 0 || !isSuitable(raw) || LEFT_OUT.has(raw.stationuuid)) return null;
  const codec = (raw.codec ?? "").toUpperCase().split(",")[0].trim();
  const bitrate = Number(raw.bitrate) || 0;
  // Some people put the language among the tags and leave the field for it empty.
  const languages = [raw.language, (raw.tags ?? "").split(",").filter(isLanguage).join(",")].map((language) => stationLanguages({ language }));
  return {
    id: raw.stationuuid,
    name,
    stream,
    homepage: url(raw.homepage, /^https?:\/\//i),
    favicon: url(raw.favicon, /^https?:\/\//i).replace(/^http:/i, "https:"),
    tags: stationTags(raw).slice(0, 8).join(","),
    state: place(raw.state),
    code: (raw.countrycode ?? "").toUpperCase(),
    language: (languages.find((l) => l.length > 0) ?? []).slice(0, 4).join(","),
    codec: codec === "UNKNOWN" ? "" : codec,
    bitrate: bitrate >= 8 && (bitrate <= MAX_LOSSY_KBPS || codec === "FLAC") ? bitrate : 0,
    hls: raw.hls ? 1 : 0,
    votes: Math.max(0, Number(raw.votes) || 0),
    clicks: Math.max(0, Number(raw.clickcount) || 0),
    updated: today,
  };
}

/** What the note says about a station counts for more than what the community entered. */
const inOurWords = (note: StationNote): Partial<StationRecord> => ({
  name: note.name,
  code: note.code,
  slug: note.slug,
  state: note.city ?? "",
  language: note.languages.join(","),
  tags: note.formats.join(","),
  ...(note.homepage !== undefined && { homepage: note.homepage }),
});

/** On a logarithmic scale, so that one busy day or one app with a default station does not decide everything. */
const score = (s: StationRecord): number =>
  Math.log2(1 + s.clicks) +
  Math.log2(1 + s.votes) / 2 +
  (s.homepage ? 0.5 : 0) +
  (s.tags ? 0.4 : 0) +
  (s.favicon ? 0.3 : 0) +
  (s.bitrate ? 0.2 : 0);

/** Stations somebody has written about come first, then the ones people play. */
const byMerit = (a: StationRecord, b: StationRecord) =>
  Number(Boolean(b.slug)) - Number(Boolean(a.slug)) || score(b) - score(a) || a.name.localeCompare(b.name, "en") || a.id.localeCompare(b.id);

// ---------------------------------------------------------------------- lists

function tally(values: Iterable<string>, limit: number): Tally {
  const counts = new Map<string, number>();
  for (const v of values) counts.set(v, (counts.get(v) ?? 0) + 1);
  return [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "en")).slice(0, limit);
}

/** Lets no group take more than `each` places, unless there is nobody else to fill the list. */
function spread(stations: StationRecord[], limit: number, each: number, group: (s: StationRecord) => string): StationRecord[] {
  const used = new Map<string, number>();
  const first: StationRecord[] = [];
  const later: StationRecord[] = [];
  for (const s of stations) {
    const n = used.get(group(s)) ?? 0;
    used.set(group(s), n + 1);
    (n < each ? first : later).push(s);
  }
  return [...first, ...later].slice(0, limit);
}

/** "Antenne Bayern Chillout" and "Antenne Bayern 80er" are one family. */
const family = (s: StationRecord) => s.name.toLowerCase().split(/[\s-]+/).slice(0, 2).join(" ");

const facts = (s: StationRecord) => JSON.stringify([s.name, s.homepage, s.tags, s.state, s.language, s.codec, s.bitrate]);
const listed = (stations: string[], ...tallies: Tally[]) => JSON.stringify([stations, tallies.map((t) => t.map(([name]) => name))]);

export function buildDirectory(
  raw: RawStation[],
  today: string,
  { notes, holiday }: Editorial,
  previous?: Directory
): { directory: Directory; warnings: string[] } {
  const warnings: string[] = [];
  const before = new Map(previous?.stations.map((s) => [s.id, s]));
  const noted = new Set(notes.map((n) => n.id));
  const entries = new Map<string, StationRecord>();
  for (const entry of raw) {
    const record = isVideo(entry) && !noted.has(entry.stationuuid) ? null : toRecord(entry, today);
    if (record && !entries.has(record.id)) entries.set(record.id, record);
  }

  // Stations with a note. A page is a promise: if its entry has gone, another
  // entry of the same station takes over, and failing that the last known facts.
  const twins = Map.groupBy(entries.values(), (s) => sameStationKey(s.name, s.code));
  const chosen = new Map<string, StationRecord>();
  const enteredAs = new Map<string, string>(); // the community's name for a chosen station
  for (const note of notes) {
    const { slug, id, code, name } = note;
    let found = entries.get(id);
    if (!found) {
      found = twins.get(sameStationKey(name, code))?.sort(byMerit)[0];
      if (found) warnings.push(`${slug}: entry ${id} is gone, playing ${found.id} instead. Update the note.`);
    }
    const old = previous?.stations.find((s) => s.slug === slug);
    if (found) {
      chosen.set(found.id, { ...found, ...inOurWords(note) });
      enteredAs.set(found.id, found.name);
    } else if (old) {
      chosen.set(old.id, { ...old, ...inOurWords(note), silent: true, rank: undefined });
      warnings.push(`${slug}: the stream did not answer, keeping the facts from last time.`);
    } else warnings.push(`${slug}: no stream found and none known from before. The page is missing.`);
  }

  const festive = new Map<string, StationRecord>();
  for (const { id, code, name } of holiday) {
    const found = entries.get(id) ?? before.get(id); // most of them are only on the air in winter
    if (found) festive.set(id, { ...found, name, code });
    else warnings.push(`Holiday pick “${name}” (${id}) is gone. Replace it.`);
  }

  const known = new Set(COUNTRIES.map((c) => c.code));
  const all = [
    ...chosen.values(),
    ...[...entries.values()].filter((s) => !chosen.has(s.id) && !festive.has(s.id) && known.has(s.code) && isLocalStation(s)),
  ].sort(byMerit);
  for (const s of [...all, ...festive.values()]) {
    const old = before.get(s.id);
    if (old && facts(old) === facts(s)) s.updated = old.updated;
  }

  // Many stations are entered once per bitrate, or by several people. The same
  // name, with or without the country's, or the same stream counts as one station.
  const plays = new Map<string, number>();
  const nameOf = new Map(COUNTRIES.map((c) => [c.code, c.name.toLowerCase()]));
  const marksOf = (s: StationRecord) => {
    const names = [s.name, enteredAs.get(s.id) ?? s.name].flatMap((name) => [name, name.toLowerCase().replace(nameOf.get(s.code) ?? "", " ")]);
    return new Set([...names.filter((n) => n.trim()).map((n) => sameStationKey(n, s.code)), `${s.code}:${s.stream}`]);
  };
  const seen = new Map<string, string>(); // mark -> the station it stands for
  const unique = all.filter((s) => {
    const marks = marksOf(s);
    const twin = s.slug ? undefined : [...marks].map((m) => seen.get(m)).find(Boolean);
    const owner = twin ?? s.id;
    plays.set(owner, (plays.get(owner) ?? 0) + s.clicks);
    for (const m of marks) if (!seen.has(m)) seen.set(m, owner);
    return !twin && (s.slug || !isFestive(s));
  });
  const tagsOf = new Map(all.map((s) => [s.id, stationTags(s)]));
  const audible = all.filter((s) => !s.silent);

  const countries: Record<string, CountryListing> = {};
  const here = Map.groupBy(audible, (s) => s.code);
  const uniqueHere = Map.groupBy(unique, (s) => s.code);
  for (const { code } of COUNTRIES) {
    const streams = here.get(code) ?? [];
    const stations = uniqueHere.get(code) ?? [];
    const own = stations.filter((s) => s.slug);
    const others = stations.filter((s) => !s.slug);
    for (const s of own) if (!s.silent) s.rank = 1 + stations.filter((o) => plays.get(o.id)! > plays.get(s.id)!).length;
    const rated = streams.filter((s) => s.bitrate > 0);
    const listing: CountryListing = {
      total: streams.length,
      languages: tally(streams.flatMap((s) => stationLanguages(s)), 8),
      genres: tally(streams.flatMap((s) => GENRES.filter((g) => matchesGenre(tagsOf.get(s.id)!, g)).map((g) => g.slug)), GENRES.length),
      codecs: tally(streams.map((s) => s.codec).filter(Boolean), 3),
      highQuality: rated.length ? Math.round((rated.filter((s) => s.bitrate >= 96).length / rated.length) * 100) / 100 : 0,
      stations: [
        ...own.filter((s) => !s.silent),
        ...spread(others, Math.max(MIN_OTHERS, PER_COUNTRY - own.length), PER_FAMILY, family),
        ...own.filter((s) => s.silent),
      ].map((s) => s.id),
      updated: today,
    };
    const old = previous?.countries[code];
    if (old && listed(old.stations, old.languages, old.genres) === listed(listing.stations, listing.languages, listing.genres)) {
      listing.updated = old.updated;
    }
    countries[code] = listing;
  }

  const genres: Record<string, GenreListing> = {};
  for (const genre of GENRES) {
    const matches = (s: StationRecord) => matchesGenre(tagsOf.get(s.id)!, genre);
    const exact = (s: StationRecord) => tagsOf.get(s.id)!.includes(genre.tag);
    const streams = audible.filter(matches);
    // Stations tagged with the genre itself come before those that only have a related tag.
    const ranked = [...unique.filter(exact), ...unique.filter((s) => matches(s) && !exact(s))].filter((s) => !s.silent);
    const listing: GenreListing = {
      total: streams.length,
      countries: tally(streams.map((s) => s.code), 12),
      stations: spread(ranked, PER_GENRE, PER_FAMILY, (s) => s.code).map((s) => s.id),
      updated: today,
    };
    const old = previous?.genres[genre.slug];
    if (old && listed(old.stations, old.countries) === listed(listing.stations, listing.countries)) listing.updated = old.updated;
    genres[genre.slug] = listing;
  }

  const used = new Set([...Object.values(countries), ...Object.values(genres)].flatMap((l) => l.stations));
  const stations = [...all.filter((s) => used.has(s.id) || s.slug), ...festive.values()].sort(
    (a, b) => a.code.localeCompare(b.code) || byMerit(a, b)
  );
  return { directory: { syncedAt: today, stations, countries, genres }, warnings };
}

// --------------------------------------------------------------------- files

/** One entry per line, so that a new snapshot makes a readable diff. */
export function serialize(directory: Directory): string {
  const lines = (entries: [string, unknown][]) => entries.map(([k, v]) => `    ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(",\n");
  return `{
  "syncedAt": ${JSON.stringify(directory.syncedAt)},
  "genres": {
${lines(Object.entries(directory.genres))}
  },
  "countries": {
${lines(Object.entries(directory.countries))}
  },
  "stations": [
${directory.stations.map((s) => `    ${JSON.stringify(s)}`).join(",\n")}
  ]
}
`;
}

/** Which entry has which page, for search results in the browser. */
export function stationPages(directory: Directory): string {
  const pages = directory.stations.flatMap((s) => (s.slug ? [[s.id, s.slug]] : [])).sort((a, b) => a[1].localeCompare(b[1], "en"));
  return `${JSON.stringify(Object.fromEntries(pages), null, 2)}\n`;
}

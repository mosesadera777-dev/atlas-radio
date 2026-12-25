/** Shape of src/data/directory.json, written by scripts/sync-stations.mts. */
export interface StationRecord {
  id: string; // Radio Browser UUID
  name: string;
  stream: string;
  homepage: string;
  favicon: string;
  tags: string; // comma separated
  state: string; // the town for stations with a page, otherwise whatever region the community entered
  code: string; // ISO country code
  language: string; // comma separated, English names
  codec: string;
  bitrate: number;
  hls: 0 | 1;
  votes: number;
  clicks: number; // plays in the 24 hours before the sync
  /** Day on which one of these facts last changed. */
  updated: string;
  /** Set for stations with a note in src/content/stations, which have their own page. */
  slug?: string;
  /** Place among the stations of its country by plays, counted from 1. Only for stations with a page. */
  rank?: number;
  /** The stream did not answer on the day of the sync. The facts are from the last time it did. */
  silent?: true;
}

export type Tally = [name: string, stations: number][];

export interface CountryListing {
  /** Working https streams known for the country on the day of the sync. */
  total: number;
  languages: Tally;
  genres: Tally; // genre slugs
  codecs: Tally;
  /** Share of the streams with a known bitrate that run at 96 kbps or more, 0 to 1. */
  highQuality: number;
  stations: string[];
  updated: string;
}

export interface GenreListing {
  total: number;
  countries: Tally; // ISO codes
  stations: string[];
  updated: string;
}

export interface Directory {
  syncedAt: string; // YYYY-MM-DD
  stations: StationRecord[];
  countries: Record<string, CountryListing>;
  genres: Record<string, GenreListing>;
}

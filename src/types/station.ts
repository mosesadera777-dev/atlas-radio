export interface Station {
  stationuuid: string;
  name: string;
  url_resolved: string;
  homepage: string;
  favicon: string;
  tags: string;
  country: string;
  countrycode: string;
  language: string;
  codec: string;
  bitrate: number;
  votes: number;
  clickcount: number;
  hls?: number; // 1 when the stream is HLS (.m3u8)
}

export interface CountryInfo {
  name: string;
  iso_3166_1: string;
  stationcount: number;
}

export interface TagInfo {
  name: string;
  stationcount: number;
}

export interface LanguageInfo {
  name: string;
  iso_639: string | null;
  stationcount: number;
}

export interface StationQuery {
  countrycode?: string;
  tag?: string;
  language?: string;
  name?: string;
  limit?: number;
  offset?: number;
  order?: "clickcount" | "votes" | "name" | "random";
}

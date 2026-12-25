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
  state?: string; // city, region or state, as typed in by the community
  /** Set when Atlas Radio has a page for the station: /station/{slug} */
  slug?: string;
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

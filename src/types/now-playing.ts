/** What /api/now-playing answers. Shared by the Worker and the player. */
export interface NowPlaying {
  /** "track" when the station names the song, "live" when it does not. */
  status: "track" | "live";
  /** The text exactly as the station sent it. */
  raw: string | null;
  artist: string | null;
  title: string | null;
  album: string | null;
  /** Cover image over https. */
  artwork: string | null;
  /** Page for the song at the service the cover came from. */
  link: string | null;
  /** Where the song title was read. */
  source: "icy" | "icecast" | "shoutcast" | "hls" | null;
  /** Where the cover was found. "station" means that the stream itself named an image. */
  artworkSource: "itunes" | "musicbrainz" | "station" | null;
  /** When the station was asked, as an ISO date. */
  checkedAt: string;
}

/** Shown whenever a station does not say what it is playing. */
export const LIVE_FALLBACK = "Live Broadcast — Station On Air";

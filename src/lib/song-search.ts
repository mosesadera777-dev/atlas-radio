import type { NowPlaying } from "../types/now-playing";

/*
 * Finds a song in Apple's iTunes catalog, which is free and needs no key.
 *
 * The Worker and the browser share this file. Apple often turns away requests
 * from shared cloud addresses, so when the Worker returns without a cover, the
 * browser asks once itself. A result only counts if both artist and title
 * match: no cover is better than the wrong one.
 */
export type SongDetails = Pick<NowPlaying, "artist" | "title" | "album" | "artwork" | "link" | "artworkSource">;

/** Letters and digits only, so that "Beyoncé" equals "BEYONCE" and "Don't" equals "Dont". */
export const fold = (text: string): string =>
  text
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/['’`´]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();

/** The bare name: without brackets, guests and version notes. */
export const core = (text: string): string =>
  fold(
    text
      .replace(/[([{][^)\]}]*[)\]}]/g, " ")
      .replace(/\s(feat|ft|featuring|with|vs|x)\.?\s.*$/i, " ")
      .replace(/\s-\s.*(remaster|version|edit|mix|live|mono|stereo).*$/i, " ")
  ).replace(/^the /, "");

function overlap(a: string, b: string): number {
  const x = new Set(a.split(" "));
  const y = new Set(b.split(" "));
  return [...x].filter((word) => y.has(word)).length / Math.max(x.size, y.size);
}

/** Some stations add the album: "The Christmas Song - Acoustic Christmas". */
const pieces = (title: string): string[] => title.split(/\s[-–—]\s/);
export const mainTitle = (title: string): string => pieces(title)[0];

/** Whether a title from a catalog is the song that a station sent. */
export function sameTitle(catalog: string, sent: string): boolean {
  const x = core(catalog);
  return [sent, ...pieces(sent)].some((piece) => {
    const y = core(piece);
    return x !== "" && y !== "" && (x === y || x.replaceAll(" ", "") === y.replaceAll(" ", "") || overlap(x, y) >= 0.75);
  });
}

export function sameArtist(a: string, b: string): boolean {
  const [x, y] = [core(a), core(b)];
  if (!x || !y) return false;
  const [short, long] = x.length < y.length ? [x, y] : [y, x];
  // "Burna Boy" and "Burna Boy, Ed Sheeran": the same main artist
  return x === y || x.replaceAll(" ", "") === y.replaceAll(" ", "") || (short.length > 2 && long.startsWith(`${short} `)) || overlap(x, y) >= 0.6;
}

/** Whether a song in a catalog is the one that a station sent, as "Artist - Title" or as "Title - Artist". */
export const sameSong = (artist: string, title: string, first: string, second: string): boolean =>
  (sameArtist(artist, first) && sameTitle(title, second)) || (sameArtist(artist, second) && sameTitle(title, first));

/**
 * What to look for. "Drummer Boy-Titus Andronicus" may be a title and an artist
 * or one name with a hyphen, so that split is good for a search, not for the player.
 */
export function searchTerms({ artist, title }: Pick<NowPlaying, "artist" | "title">): [artist: string, title: string] | null {
  if (artist && title) return [artist, title];
  const guess = /^([^-]*\S)-(\S[^-]*)$/.exec(title ?? "");
  return guess && /\s/.test(guess[0]) ? [guess[1], guess[2]] : null;
}

export interface ITunesSong {
  artistName?: string;
  trackName?: string;
  collectionName?: string;
  collectionArtistName?: string;
  artworkUrl100?: string;
  trackViewUrl?: string;
}

export function pickSong(songs: ITunesSong[], artist: string, title: string): SongDetails | null {
  const matches = songs.filter(({ artistName = "", trackName = "" }) => sameSong(artistName, trackName, artist, title));
  // The cover of "Greatest Hits of 1983" by various artists is the last choice.
  const song = matches.find((s) => !/^various/i.test(s.collectionArtistName ?? "")) ?? matches[0];
  if (!song) return null;

  const cover = song.artworkUrl100?.replace(/\/\d+x\d+[a-z]*\.(jpg|png|webp)$/i, "/512x512bb.jpg") ?? "";
  const artwork = cover.startsWith("https://") ? cover : null;
  return {
    artist: song.artistName!,
    title: song.trackName!,
    album: song.collectionName?.replace(/ - (Single|EP)$/, "") ?? null,
    artwork,
    link: song.trackViewUrl?.startsWith("https://") ? song.trackViewUrl : null,
    artworkSource: artwork ? "itunes" : null,
  };
}

export async function searchITunes(artist: string, title: string, init: RequestInit): Promise<SongDetails | null> {
  const query = new URLSearchParams({ term: `${core(artist)} ${core(mainTitle(title))}`, media: "music", entity: "song", limit: "8" });
  const res = await fetch(`https://itunes.apple.com/search?${query}`, init);
  if (!res.ok) throw new Error(`iTunes answered ${res.status}`);
  const { results = [] } = (await res.json()) as { results?: ITunesSong[] };
  return pickSong(results, artist, title);
}

import type { NowPlaying } from "../src/types/now-playing";
import { fold } from "./track";

/*
 * Cover, album and correct spelling for a song, from two free catalogs that
 * need no key: Apple's iTunes Search API, then MusicBrainz with the Cover Art
 * Archive. A result only counts if both artist and title match. No cover is
 * better than the wrong one.
 */
export type Details = Pick<NowPlaying, "artist" | "title" | "album" | "artwork" | "link" | "artworkSource">;

export interface LookUp {
  details: Details | null;
  /** False if a catalog failed to answer, in which case "nothing found" must not be remembered. */
  answered: boolean;
}

const USER_AGENT = "AtlasRadio/1.0 (https://atlas-radio.com)"; // MusicBrainz asks for a name and a contact page

/** The bare name: without brackets, guests and version notes. */
const core = (text: string): string =>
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

export function sameTitle(a: string, b: string): boolean {
  const [x, y] = [core(a), core(b)];
  return x !== "" && y !== "" && (x === y || x.replaceAll(" ", "") === y.replaceAll(" ", "") || overlap(x, y) >= 0.75);
}

export function sameArtist(a: string, b: string): boolean {
  const [x, y] = [core(a), core(b)];
  if (!x || !y) return false;
  const [short, long] = x.length < y.length ? [x, y] : [y, x];
  // "Burna Boy" and "Burna Boy, Ed Sheeran": the same main artist
  return x === y || x.replaceAll(" ", "") === y.replaceAll(" ", "") || (short.length > 2 && long.startsWith(`${short} `)) || overlap(x, y) >= 0.6;
}

interface ITunesSong {
  artistName?: string;
  trackName?: string;
  collectionName?: string;
  artworkUrl100?: string;
  trackViewUrl?: string;
}

export function pickSong(songs: ITunesSong[], artist: string, title: string): Details | null {
  for (const song of songs) {
    if (!song.artistName || !song.trackName) continue;
    const straight = sameArtist(song.artistName, artist) && sameTitle(song.trackName, title);
    const swapped = sameArtist(song.artistName, title) && sameTitle(song.trackName, artist); // "Title - Artist"
    if (!straight && !swapped) continue;
    const cover = song.artworkUrl100?.replace(/\/\d+x\d+[a-z]*\.(jpg|png|webp)$/i, "/512x512bb.jpg") ?? null;
    return {
      artist: song.artistName,
      title: song.trackName,
      album: song.collectionName?.replace(/ - (Single|EP)$/, "") ?? null,
      artwork: cover?.startsWith("https://") ? cover : null,
      link: song.trackViewUrl?.startsWith("https://") ? song.trackViewUrl : null,
      artworkSource: cover ? "itunes" : null,
    };
  }
  return null;
}

async function askITunes(artist: string, title: string, signal: AbortSignal): Promise<Details | null> {
  const query = new URLSearchParams({ term: `${core(artist)} ${core(title)}`, media: "music", entity: "song", limit: "8" });
  const res = await fetch(`https://itunes.apple.com/search?${query}`, { signal });
  if (!res.ok) throw new Error(`iTunes answered ${res.status}`);
  const { results = [] } = (await res.json()) as { results?: ITunesSong[] };
  return pickSong(results, artist, title);
}

interface Recording {
  id: string;
  score?: number;
  title: string;
  "artist-credit"?: { name: string }[];
  releases?: { title: string; status?: string; "release-group"?: { id: string; "primary-type"?: string; "secondary-types"?: string[] } }[];
}

export function pickRecording(recordings: Recording[], artist: string, title: string) {
  for (const r of recordings) {
    const credit = r["artist-credit"]?.map((c) => c.name).join(", ") ?? "";
    if ((r.score ?? 0) < 85 || !sameArtist(credit, artist) || !sameTitle(r.title, title)) continue;
    const releases = r.releases ?? [];
    const release =
      releases.find((x) => x.status === "Official" && x["release-group"]?.["primary-type"] === "Album" && !x["release-group"]["secondary-types"]?.length) ??
      releases.find((x) => x.status === "Official") ??
      releases[0];
    return { id: r.id, artist: credit, title: r.title, album: release?.title ?? null, group: release?.["release-group"]?.id ?? null };
  }
  return null;
}

async function askMusicBrainz(artist: string, title: string, signal: AbortSignal): Promise<Details | null> {
  const query = new URLSearchParams({ query: `recording:"${core(title)}" AND artist:"${core(artist)}"`, fmt: "json", limit: "5" });
  const headers = { "User-Agent": USER_AGENT, Accept: "application/json" };
  const res = await fetch(`https://musicbrainz.org/ws/2/recording?${query}`, { headers, signal });
  if (!res.ok) throw new Error(`MusicBrainz answered ${res.status}`);
  const { recordings = [] } = (await res.json()) as { recordings?: Recording[] };
  const found = pickRecording(recordings, artist, title);
  if (!found) return null;

  let artwork: string | null = null;
  if (found.group) {
    // The archive answers with a redirect when it has a cover, and with 404 when it has not.
    const cover = `https://coverartarchive.org/release-group/${found.group}/front-500`;
    const check = await fetch(cover, { method: "HEAD", redirect: "manual", headers, signal }).catch(() => null);
    if (check && check.status < 400) artwork = cover;
  }
  return {
    artist: found.artist,
    title: found.title,
    album: found.album,
    artwork,
    link: `https://musicbrainz.org/recording/${found.id}`,
    artworkSource: artwork ? "musicbrainz" : null,
  };
}

export async function lookUp(artist: string, title: string): Promise<LookUp> {
  if (!core(artist) || !core(title)) return { details: null, answered: true };
  let answered = true;
  let fallback: Details | null = null;
  for (const ask of [askITunes, askMusicBrainz]) {
    try {
      const details = await ask(artist, title, AbortSignal.timeout(2500));
      if (details?.artwork) return { details, answered: true };
      fallback ??= details;
    } catch {
      answered = false; // busy, blocked or slow: try the next one
    }
  }
  return { details: fallback, answered };
}

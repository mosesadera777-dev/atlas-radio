import { core, mainTitle, sameArtist, sameTitle, searchITunes, type SongDetails } from "../src/lib/song-search";

/*
 * Cover, album and correct spelling for a song, from two free catalogs that
 * need no key: Apple's iTunes Search API, then MusicBrainz with the Cover Art
 * Archive.
 */
export interface LookUp {
  details: SongDetails | null;
  /** False if a catalog failed to answer, so that a better answer may follow soon. */
  answered: boolean;
}

const USER_AGENT = "AtlasRadio/1.0 (https://atlas-radio.com)"; // MusicBrainz asks for a name and a contact page

interface Release {
  title: string;
  status?: string;
  "release-group"?: { id: string; "primary-type"?: string; "secondary-types"?: string[] };
}

interface Recording {
  id: string;
  score?: number;
  title: string;
  "artist-credit"?: { name: string }[];
  releases?: Release[];
}

const COMPILATION = 2;

/** How well a release stands for a song: its album first, then its single. Compilations and bootlegs say little. */
function rank(release: Release): number {
  const group = release["release-group"];
  if (release.status !== "Official" || group?.["secondary-types"]?.length) return COMPILATION;
  return group?.["primary-type"] === "Album" ? 0 : 1;
}

export function pickRecording(recordings: Recording[], artist: string, title: string) {
  const matches = recordings.flatMap((r) => {
    const credit = r["artist-credit"]?.map((c) => c.name).join(", ") ?? "";
    if ((r.score ?? 0) < 85 || !sameArtist(credit, artist) || !sameTitle(r.title, title)) return [];
    const [release] = (r.releases ?? []).filter((x) => rank(x) < COMPILATION).sort((x, y) => rank(x) - rank(y));
    const found = { id: r.id, artist: credit, title: r.title, album: release?.title ?? null, group: release?.["release-group"]?.id ?? null };
    return [{ found, place: release ? rank(release) : COMPILATION }];
  });
  return matches.sort((x, y) => x.place - y.place)[0]?.found ?? null;
}

async function askMusicBrainz(artist: string, title: string, signal: AbortSignal): Promise<SongDetails | null> {
  const query = new URLSearchParams({ query: `recording:"${core(mainTitle(title))}" AND artist:"${core(artist)}"`, fmt: "json", limit: "10" });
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
  let fallback: SongDetails | null = null;
  const askITunes: typeof askMusicBrainz = (a, t, signal) => searchITunes(a, t, { signal, headers: { "User-Agent": USER_AGENT } });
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

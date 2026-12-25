import { beforeEach, describe, expect, it, vi } from "vitest";
import type { NowPlaying } from "@/types/now-playing";
import type { Station } from "@/types/station";

const station = (id: string) => ({ stationuuid: id, name: `Station ${id}`, url_resolved: `https://${id}.example.org/live` }) as Station;

const answer = (song: Partial<NowPlaying>): NowPlaying => ({
  status: "track",
  raw: "FELA KUTI - ZOMBIE",
  artist: "FELA KUTI",
  title: "ZOMBIE",
  album: null,
  artwork: null,
  link: null,
  source: "icy",
  artworkSource: null,
  checkedAt: "2026-12-25T00:00:00.000Z",
  ...song,
});

const ZOMBIE = {
  artistName: "Fela Kuti",
  trackName: "Zombie",
  collectionName: "Zombie",
  artworkUrl100: "https://is1-ssl.mzstatic.com/z/100x100bb.jpg",
  trackViewUrl: "https://music.apple.com/z",
};

let edge: () => NowPlaying;
let itunes: () => Response | Promise<Response>;
let asked: { host: string; url: URL; init?: RequestInit }[];

const count = (host: string) => asked.filter((a) => a.host === host).length;

/** The player, its store and the title service, fresh for every test. */
async function start() {
  const [{ initNowPlaying }, { useNowPlaying }, { usePlayer }] = await Promise.all([
    import("@/lib/now-playing"),
    import("@/store/now-playing"),
    import("@/store/player"),
    import("@/lib/song-search"), // loaded on demand in the browser; here it must not wait for the clock
  ]);
  initNowPlaying();
  const play = async (id: string) => {
    usePlayer.setState({ current: station(id), status: "loading" });
    usePlayer.setState({ status: "playing" });
    await vi.advanceTimersByTimeAsync(50);
  };
  return { play, shown: () => useNowPlaying.getState() };
}

beforeEach(() => {
  vi.resetModules();
  vi.useFakeTimers();
  vi.stubEnv("NEXT_PUBLIC_NOW_PLAYING_ENDPOINT", "https://edge.example.org/api/now-playing");
  vi.stubGlobal("document", { hidden: false, addEventListener: () => {} });
  asked = [];
  edge = () => answer({});
  itunes = () => Response.json({ results: [ZOMBIE] });
  vi.stubGlobal("fetch", async (input: string, init?: RequestInit) => {
    const url = new URL(input);
    asked.push({ host: url.hostname, url, init });
    return url.hostname === "itunes.apple.com" ? itunes() : Response.json(edge());
  });
  return () => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  };
});

describe("the song in the player", () => {
  it("gets its cover from the browser when the edge has none, once per song", async () => {
    const { play, shown } = await start();
    await play("a");
    expect(shown()).toMatchObject({
      stationuuid: "a",
      track: {
        raw: "FELA KUTI - ZOMBIE",
        artist: "Fela Kuti",
        title: "Zombie",
        album: "Zombie",
        artwork: "https://is1-ssl.mzstatic.com/z/512x512bb.jpg",
        artworkSource: "itunes",
        source: "icy",
      },
    });
    const request = asked.find((a) => a.host === "itunes.apple.com")!;
    expect(request.url.searchParams.get("term")).toBe("fela kuti zombie");
    expect(request.init).toMatchObject({ credentials: "omit", referrerPolicy: "no-referrer" });

    await vi.advanceTimersByTimeAsync(65_000);
    expect(count("edge.example.org")).toBeGreaterThanOrEqual(4);
    expect(count("itunes.apple.com")).toBe(1);
    expect(shown().track?.artworkSource).toBe("itunes");
  });

  it("leaves Apple alone when the edge has already found a cover", async () => {
    edge = () => answer({ artwork: "https://coverartarchive.org/x", artworkSource: "musicbrainz" });
    const { play, shown } = await start();
    await play("a");
    expect(count("itunes.apple.com")).toBe(0);
    expect(shown().track?.artworkSource).toBe("musicbrainz");
  });

  it("keeps the title when Apple refuses, and leaves it alone for an hour", async () => {
    itunes = () => new Response("busy", { status: 403 });
    const { play, shown } = await start();
    await play("a");
    expect(shown().track).toMatchObject({ artist: "FELA KUTI", title: "ZOMBIE", artwork: null });

    edge = () => answer({ raw: "Fela Kuti - Lady", artist: "Fela Kuti", title: "Lady" });
    await vi.advanceTimersByTimeAsync(45_000);
    expect(shown().track?.title).toBe("Lady");
    expect(count("itunes.apple.com")).toBe(1);

    edge = () => answer({});
    itunes = () => Response.json({ results: [ZOMBIE] });
    await vi.advanceTimersByTimeAsync(60 * 60_000);
    expect(count("itunes.apple.com")).toBe(2);
    expect(shown().track?.artworkSource).toBe("itunes");
  });

  it("never puts a late cover on another song", async () => {
    let deliver: (res: Response) => void = () => {};
    itunes = () => new Promise<Response>((resolve) => (deliver = resolve));
    const { play, shown } = await start();
    await play("a");
    edge = () => answer({ status: "live", raw: null, artist: null, title: null });
    await play("b");
    deliver(Response.json({ results: [ZOMBIE] }));
    await vi.advanceTimersByTimeAsync(50);
    expect(shown()).toEqual({ stationuuid: "b", track: null });
  });
});

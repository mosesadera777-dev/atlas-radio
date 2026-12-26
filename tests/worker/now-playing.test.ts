import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import type { ServerResponse } from "node:http";
import { nowPlaying } from "../../worker/now-playing";
import { titleFromIcecast, titleFromPlaylist, titleFromShoutcast } from "../../worker/sources";
import { LIVE_FALLBACK, type NowPlaying } from "../../src/types/now-playing";
import { audio, httpServer, icyStream, shoutcastV1, type FakeServer } from "./stations";

const META = "StreamTitle='FELA KUTI - ZOMBIE';StreamUrl='https://img.example.org/cover.jpg';";

let radio: FakeServer;
let old: FakeServer;
let catalogs: Record<string, () => Response>;
let asked: string[];
const stored = new Map<string, Response>();
const realFetch = globalThis.fetch;

/** The servers run on this machine, which the real guard refuses. Everything else stays forbidden. */
const allowLocal = (value: string, base?: string) => {
  const url = URL.canParse(value, base) ? new URL(value, base) : null;
  return url?.hostname === "127.0.0.1" ? url : null;
};

const pending: Promise<unknown>[] = [];
const ctx = { waitUntil: (p: Promise<unknown>) => void pending.push(p) };

async function ask(stream: string, station = "Test FM", headers: Record<string, string> = {}) {
  const query = new URLSearchParams({ url: stream, station });
  const res = await nowPlaying(new Request(`https://atlas-radio.com/api/now-playing?${query}`, { headers }), ctx, allowLocal);
  await Promise.all(pending.splice(0));
  return { res, body: (await res.json()) as NowPlaying };
}

beforeAll(async () => {
  const live = (headers: Record<string, string>, data: Buffer) => (_: unknown, res: ServerResponse) => {
    res.writeHead(200, { "Content-Type": "audio/mpeg", ...headers });
    res.write(data); // and never end, like a live stream
  };
  radio = await httpServer({
    "/icy": live({ "icy-metaint": "16000", "icy-name": "Test FM" }, icyStream(16000, META)),
    "/own-name": live({ "icy-metaint": "4096", "icy-name": "Test FM Nairobi" }, icyStream(4096, "StreamTitle='Test FM Nairobi - Hits all day';")),
    "/silent": live({ "icy-metaint": "1000" }, icyStream(1000, "", "", "", "")),
    "/plain": live({ server: "Icecast 2.4.4" }, audio(5000)),
    "/status-json.xsl": (_, res) =>
      res.end(
        JSON.stringify({
          icestats: {
            source: [
              { listenurl: "http://x:8000/other", title: "Wrong - Song" },
              { listenurl: "http://x:8000/plain", server_name: "Plain", artist: "Miriam Makeba", title: "Pata Pata" },
            ],
          },
        })
      ),
    "/moved": (_, res) => res.writeHead(302, { Location: "/icy" }).end(),
    "/escape": (_, res) => res.writeHead(302, { Location: "http://10.0.0.1/secret" }).end(),
    "/loop": (_, res) => res.writeHead(302, { Location: "/loop" }).end(),
    "/list.m3u": (_, res) => res.writeHead(200, { "Content-Type": "audio/x-mpegurl" }).end(`#EXTM3U\n${radio.origin}/icy\n`),
    "/list.pls": (_, res) => res.writeHead(200, { "Content-Type": "audio/x-scpls" }).end(`[playlist]\nFile1=${radio.origin}/icy\n`),
    "/master.m3u8": (_, res) =>
      res.writeHead(200, { "Content-Type": "application/vnd.apple.mpegurl" }).end("#EXTM3U\n#EXT-X-STREAM-INF:BANDWIDTH=64000\nlow/index.m3u8\n"),
    "/low/index.m3u8": (_, res) =>
      res.end('#EXTM3U\n#EXT-X-TARGETDURATION:10\n#EXTINF:10,title="Old",artist="Gone"\n1.ts\n#EXTINF:10,title="Halo",artist="Beyoncé"\n2.ts\n'),
    "/page": (_, res) => res.writeHead(200, { "Content-Type": "text/html" }).end("<html>Hello</html>"),
    "/gone": (_, res) => res.writeHead(404).end(),
  });
  old = await shoutcastV1("Tabu Ley Rochereau - Pitié");
});

afterAll(() => Promise.all([radio.close(), old.close()]));

beforeEach(() => {
  stored.clear();
  asked = [];
  catalogs = {
    "itunes.apple.com": () =>
      Response.json({
        results: [
          {
            artistName: "Fela Kuti",
            trackName: "Zombie",
            collectionName: "Zombie",
            artworkUrl100: "https://is1-ssl.mzstatic.com/z/100x100bb.jpg",
            trackViewUrl: "https://music.apple.com/z",
          },
        ],
      }),
    "musicbrainz.org": () => Response.json({ recordings: [] }),
  };
  vi.stubGlobal("caches", {
    default: {
      match: async (key: string) => stored.get(key)?.clone(),
      put: async (key: string, res: Response) => void stored.set(key, res),
    },
  });
  // Catalogs are stand-ins. Stations go over real connections on this machine.
  vi.stubGlobal("fetch", (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(input instanceof Request ? input.url : input);
    if (url.hostname === "127.0.0.1") return realFetch(url, { ...init, cache: undefined });
    asked.push(url.hostname);
    const answer = catalogs[url.hostname];
    return answer ? Promise.resolve(answer()) : Promise.reject(new Error(`unexpected call to ${url.hostname}`));
  });
  return () => vi.unstubAllGlobals();
});

describe("GET /api/now-playing", () => {
  it("reads the song from the stream and adds the cover", async () => {
    const { res, body } = await ask(`${radio.origin}/icy`);
    expect(res.status).toBe(200);
    expect(body).toMatchObject({
      status: "track",
      raw: "FELA KUTI - ZOMBIE",
      artist: "Fela Kuti",
      title: "Zombie",
      album: "Zombie",
      artwork: "https://is1-ssl.mzstatic.com/z/512x512bb.jpg",
      link: "https://music.apple.com/z",
      source: "icy",
      artworkSource: "itunes",
    });
    expect(Date.parse(body.checkedAt)).toBeGreaterThan(0);
  });

  it("speaks ICY to servers that do not speak HTTP", async () => {
    const { body } = await ask(`${old.origin}/;stream.mp3`);
    expect(body).toMatchObject({ status: "track", artist: "Tabu Ley Rochereau", title: "Pitié", source: "icy" });
    expect(old.hits.at(-1)).toContain("Icy-MetaData: 1");
  });

  it("reads HLS playlists, status pages, redirects and playlist files", async () => {
    expect((await ask(`${radio.origin}/master.m3u8`)).body).toMatchObject({ artist: "Beyoncé", title: "Halo", source: "hls" });
    expect((await ask(`${radio.origin}/plain`)).body).toMatchObject({ artist: "Miriam Makeba", title: "Pata Pata", source: "icecast" });
    for (const path of ["/moved", "/list.m3u", "/list.pls"]) {
      expect((await ask(`${radio.origin}${path}`)).body, path).toMatchObject({ title: "Zombie", source: "icy" });
    }
  });

  it("answers with the fallback when there is no title, never with an error", async () => {
    for (const path of ["/silent", "/own-name", "/page", "/gone", "/loop", "/escape", "/nothing-here"]) {
      const { res, body } = await ask(`${radio.origin}${path}`);
      expect(res.status, path).toBe(200);
      expect(body, path).toMatchObject({ status: "live", raw: null, artist: null, title: LIVE_FALLBACK, artwork: null });
    }
    expect((await ask("http://127.0.0.1:9/dead")).body.status).toBe("live");
  });

  it("falls back to the station's own cover when the catalogs know nothing", async () => {
    catalogs = {};
    expect((await ask(`${radio.origin}/icy`)).body).toMatchObject({
      artist: "FELA KUTI",
      artwork: "https://img.example.org/cover.jpg",
      artworkSource: "station",
    });
  });

  it("asks MusicBrainz when iTunes has nothing, and checks that the cover exists", async () => {
    catalogs = {
      "itunes.apple.com": () => Response.json({ results: [] }),
      "musicbrainz.org": () =>
        Response.json({
          recordings: [
            {
              id: "rec-1",
              score: 100,
              title: "Zombie",
              "artist-credit": [{ name: "Fela Kuti" }],
              releases: [{ title: "Zombie", status: "Official", "release-group": { id: "rg-1", "primary-type": "Album" } }],
            },
          ],
        }),
      "coverartarchive.org": () => new Response(null, { status: 307, headers: { Location: "https://archive.org/x" } }),
    };
    expect((await ask(`${radio.origin}/icy`)).body).toMatchObject({
      artwork: "https://coverartarchive.org/release-group/rg-1/front-500",
      link: "https://musicbrainz.org/recording/rec-1",
      artworkSource: "musicbrainz",
    });
  });

  it("shares one answer between listeners, and remembers the cover", async () => {
    await ask(`${radio.origin}/icy`);
    const calls = radio.hits.length;
    await ask(`${radio.origin}/icy`);
    expect(radio.hits.length).toBe(calls);
    expect(asked).toEqual(["itunes.apple.com"]);

    for (const key of [...stored.keys()]) if (key.includes("now-playing")) stored.delete(key);
    await ask(`${radio.origin}/icy`);
    expect(radio.hits.length).toBe(calls + 1);
    expect(asked).toEqual(["itunes.apple.com"]);
  });

  it("asks again soon when a catalog was busy, and only then", async () => {
    const remembered = () => {
      const [key] = [...stored.keys()].filter((k) => k.includes("/api/song/"));
      return stored.get(key)?.headers.get("Cache-Control");
    };
    const busy = () => new Response("busy", { status: 503 });
    const knowsWithoutCover = () =>
      Response.json({ recordings: [{ id: "rec-1", score: 100, title: "Zombie", "artist-credit": [{ name: "Fela Kuti" }], releases: [] }] });

    const album = { title: "Zombie", status: "Official", "release-group": { id: "rg-1", "primary-type": "Album" } };
    const knowsWithAlbum = () =>
      Response.json({ recordings: [{ id: "rec-1", score: 100, title: "Zombie", "artist-credit": [{ name: "Fela Kuti" }], releases: [album] }] });

    catalogs = { "itunes.apple.com": busy, "musicbrainz.org": busy };
    expect((await ask(`${radio.origin}/icy`)).body).toMatchObject({ status: "track", artist: "FELA KUTI" });
    expect(remembered()).toBe("public, max-age=30");

    stored.clear();
    catalogs = { "itunes.apple.com": busy, "musicbrainz.org": knowsWithAlbum, "coverartarchive.org": busy };
    await ask(`${radio.origin}/icy`);
    expect(remembered()).toBe("public, max-age=30");

    stored.clear();
    catalogs = { "itunes.apple.com": busy, "musicbrainz.org": knowsWithoutCover };
    expect((await ask(`${radio.origin}/icy`)).body).toMatchObject({ artist: "Fela Kuti", artworkSource: "station" });
    expect(remembered()).toBe("public, max-age=300");

    stored.clear();
    catalogs = { "itunes.apple.com": () => Response.json({ results: [] }), "musicbrainz.org": knowsWithoutCover };
    await ask(`${radio.origin}/icy`);
    expect(remembered()).toBe("public, max-age=604800");

    stored.clear();
    catalogs = { "itunes.apple.com": () => Response.json({ results: [] }), "musicbrainz.org": () => Response.json({ recordings: [] }) };
    await ask(`${radio.origin}/icy`);
    expect(remembered()).toBe("public, max-age=86400");
  });

  it("tells the station nothing about the visitor", async () => {
    await ask(`${radio.origin}/icy`, "Test FM", { Cookie: "a=b", "CF-Connecting-IP": "203.0.113.9", "User-Agent": "Visitor/1.0", Referer: "https://atlas-radio.com/x" });
    const request = radio.hits.at(-1)!;
    expect(request).toContain('"icy-metadata":"1"');
    for (const secret of ["203.0.113.9", "a=b", "Visitor/1.0", "atlas-radio.com/x"]) expect(request).not.toContain(secret);
  });

  it("refuses bad requests", async () => {
    expect((await ask("http://10.0.0.1/")).res.status).toBe(400);
    expect((await ask("")).res.status).toBe(400);
    expect((await ask(`${radio.origin}/icy`, "x", { "Sec-Fetch-Site": "cross-site" })).res.status).toBe(403);
    const post = await nowPlaying(new Request("https://atlas-radio.com/api/now-playing", { method: "POST" }), ctx);
    expect(post.status).toBe(405);
  });
});

describe("status pages", () => {
  it("copes with broken answers", () => {
    expect(titleFromIcecast('{"icestats":{"source":{"title": - ,}}}', "/x")).toBeNull();
    expect(titleFromIcecast('{"icestats":{}}', "/x")).toBeNull();
    expect(titleFromShoutcast("<html><body>1,1,20,100,1,128,Artist - Title, Part 2</body></html>")).toBe("Artist - Title, Part 2");
    expect(titleFromShoutcast("<html><body>Welcome, to, our, page, and, so, on</body></html>")).toBe("");
    expect(titleFromPlaylist("#EXTM3U\n#EXTINF:6.0,\nseg.ts\n")).toBe("");
  });
});

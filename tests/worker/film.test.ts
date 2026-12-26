import { describe, expect, it } from "vitest";
import { film, partOf } from "../../worker/film";

const FILE = Uint8Array.from({ length: 1000 }, (_, i) => i % 251);
const assets = {
  fetch: async (input: RequestInfo | URL) => {
    const request = input as Request;
    if (!request.url.endsWith("/film/tour.mp4")) return new Response("Not found", { status: 404 });
    if (request.headers.get("If-None-Match") === '"v1"') return new Response(null, { status: 304, headers: { ETag: '"v1"' } });
    const headers = { "Content-Type": "video/mp4", "Content-Length": "1000", ETag: '"v1"', "Cache-Control": "public, max-age=86400" };
    return new Response(request.method === "HEAD" ? null : FILE, { headers });
  },
};
const ask = (headers: Record<string, string> = {}, { method = "GET", file = "tour.mp4" } = {}) =>
  film(new Request(`https://atlas-radio.com/film/${file}`, { method, headers }), assets as unknown as Fetcher);
const bytes = async (res: Response) => [...new Uint8Array(await res.arrayBuffer())];

describe("the film", () => {
  it("answers the two-byte question of an iPhone", async () => {
    const res = await ask({ Range: "bytes=0-1" });
    expect(res.status).toBe(206);
    expect(res.headers.get("Content-Range")).toBe("bytes 0-1/1000");
    expect(res.headers.get("Content-Length")).toBe("2");
    expect(res.headers.get("Content-Type")).toBe("video/mp4");
    expect(res.headers.get("ETag")).toBe('"v1"');
    expect(res.headers.get("Cache-Control")).toBe("public, max-age=86400");
    expect(await bytes(res)).toEqual([0, 1]);
  });
  it("sends a part from the middle, the rest, or the end", async () => {
    const middle = await ask({ Range: "bytes=250-253" });
    expect(await bytes(middle)).toEqual([250, 0, 1, 2]);
    const rest = await ask({ Range: "bytes=990-" });
    expect(rest.headers.get("Content-Range")).toBe("bytes 990-999/1000");
    expect(await bytes(rest)).toEqual([...FILE.slice(990)]);
    const end = await ask({ Range: "bytes=-3" });
    expect(await bytes(end)).toEqual([...FILE.slice(-3)]);
  });
  it("passes the film on as it comes in when a player wants it from the start", async () => {
    const sent: ReadableStreamDefaultController<Uint8Array>[] = [];
    const slow = { fetch: async () => new Response(new ReadableStream<Uint8Array>({ start: (c) => void sent.push(c) }), { headers: { "Content-Length": "1000" } }) };
    for (const range of ["bytes=0-", "bytes=0-999", "bytes=0-5000"]) {
      const request = new Request("https://atlas-radio.com/film/tour.mp4", { headers: { Range: range } });
      const res = await film(request, slow as unknown as Fetcher); // would wait forever if it read the whole film first
      expect(res.status).toBe(206);
      expect(res.headers.get("Content-Range")).toBe("bytes 0-999/1000");
      sent.at(-1)!.enqueue(FILE);
      sent.at(-1)!.close();
      expect((await bytes(res)).length).toBe(1000);
    }
  });
  it("cuts parts even if the file does not tell its size", async () => {
    const silent = { fetch: async () => new Response(new Blob([FILE]).stream()) };
    const res = await film(new Request("https://atlas-radio.com/film/tour.mp4", { headers: { Range: "bytes=0-" } }), silent as unknown as Fetcher);
    expect(res.headers.get("Content-Range")).toBe("bytes 0-999/1000");
    expect((await bytes(res)).length).toBe(1000);
  });
  it("sends everything, and says that parts are possible, when nobody asks for one", async () => {
    const res = await ask();
    expect(res.status).toBe(200);
    expect(res.headers.get("Accept-Ranges")).toBe("bytes");
    expect(res.headers.has("Content-Range")).toBe(false);
    expect((await bytes(res)).length).toBe(1000);
  });
  it("sends everything when the browser has parts of an older film", async () => {
    expect((await ask({ Range: "bytes=500-", "If-Range": '"v0"' })).status).toBe(200);
    expect((await ask({ Range: "bytes=500-", "If-Range": '"v1"' })).status).toBe(206);
  });
  it("refuses a part behind the end", async () => {
    const res = await ask({ Range: "bytes=1000-" });
    expect(res.status).toBe(416);
    expect(res.headers.get("Content-Range")).toBe("bytes */1000");
  });
  it("answers HEAD without a body, and leaves other answers alone", async () => {
    const head = await ask({ Range: "bytes=0-1" }, { method: "HEAD" });
    expect(head.status).toBe(200);
    expect(head.headers.get("Accept-Ranges")).toBe("bytes");
    expect((await ask({ "If-None-Match": '"v1"' })).status).toBe(304);
    expect((await ask({ Range: "bytes=0-1" }, { file: "other.mp4" })).status).toBe(404);
  });
});

describe("reading a range", () => {
  it.each([
    ["bytes=0-1", [0, 1]],
    ["bytes=0-", [0, 99]],
    ["bytes=40-500", [40, 99]],
    ["bytes=-10", [90, 99]],
    ["bytes=-500", [0, 99]],
    ["bytes=100-", null],
    ["bytes=-0", null],
    ["bytes=9-3", undefined],
    ["bytes=-", undefined],
    ["bytes=0-1,5-6", undefined],
    ["pages=1-2", undefined],
  ])("%s", (range, part) => expect(partOf(range, 100)).toEqual(part));
});

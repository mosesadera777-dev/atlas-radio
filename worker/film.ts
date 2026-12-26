/*
 * The how-to film, sent in parts.
 *
 * An iPhone first asks for two bytes of a film and plays it only if it gets
 * exactly those two. Other browsers need parts to jump to a later scene.
 * Static files on Cloudflare are always sent whole, so the part that was
 * asked for is cut out here.
 */
const ONE_PART = /^bytes=(\d*)-(\d*)$/;

/** First and last byte of the part, null if there is no such part, undefined if the header is to be ignored. */
export function partOf(range: string, size: number): [number, number] | null | undefined {
  const [, from, to] = ONE_PART.exec(range) ?? [];
  if (!from && !to) return undefined; // several parts, or not a range at all
  if (!from) return to && Number(to) > 0 && size > 0 ? [Math.max(0, size - Number(to)), size - 1] : null;
  if (to && Number(to) < Number(from)) return undefined;
  return Number(from) < size ? [Number(from), to ? Math.min(Number(to), size - 1) : size - 1] : null;
}

export async function film(request: Request, assets: Pick<Fetcher, "fetch">): Promise<Response> {
  const whole = await assets.fetch(request);
  if (whole.status !== 200) return whole;

  const headers = new Headers(whole.headers);
  headers.set("Accept-Ranges", "bytes");
  const range = request.method === "GET" ? request.headers.get("Range") : null;
  const version = request.headers.get("If-Range"); // the file that the browser has the other parts of
  if (!range || (version && version !== headers.get("ETag"))) return new Response(whole.body, { headers });

  // Most players begin by asking for everything from the first byte on. That needs no cutting, so it goes out as it comes in.
  const told = headers.has("Content-Encoding") ? 0 : Number(headers.get("Content-Length"));
  const start = told > 0 ? partOf(range, told) : null;
  if (start && start[0] === 0 && start[1] === told - 1) {
    headers.set("Content-Range", `bytes 0-${told - 1}/${told}`);
    return new Response(whole.body, { status: 206, headers });
  }

  const bytes = await whole.arrayBuffer();
  const size = bytes.byteLength;
  const part = partOf(range, size);
  if (part === undefined) return new Response(bytes, { headers });
  if (part === null) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${size}`, "Accept-Ranges": "bytes" } });

  const [first, last] = part;
  headers.set("Content-Range", `bytes ${first}-${last}/${size}`);
  headers.set("Content-Length", String(last - first + 1));
  return new Response(new Uint8Array(bytes, first, last - first + 1), { status: 206, headers });
}

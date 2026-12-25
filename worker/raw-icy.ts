import { connect } from "cloudflare:sockets";
import { decodeText, readIcy, type IcyFields } from "./icy";

const HEADER_LIMIT = 16_384;

/** One GET request over a plain socket, for servers that speak ICY instead of HTTP. */
export async function rawIcyRequest(url: URL, userAgent: string, signal: AbortSignal): Promise<(IcyFields & { stationName: string }) | null> {
  const secure = url.protocol === "https:";
  const socket = connect(
    { hostname: url.hostname.replace(/^\[|\]$/g, ""), port: Number(url.port) || (secure ? 443 : 80) },
    { secureTransport: secure ? "on" : "off", allowHalfOpen: false }
  );
  const hangUp = () => void socket.close().catch(() => {});
  signal.addEventListener("abort", hangUp, { once: true });
  // A refused connection rejects these as well. The read below already reports it.
  socket.opened.catch(() => {});
  socket.closed.catch(() => {});

  try {
    const writer = socket.writable.getWriter();
    await writer.write(
      new TextEncoder().encode(
        `GET ${url.pathname}${url.search} HTTP/1.0\r\nHost: ${url.host}\r\nUser-Agent: ${userAgent}\r\nIcy-MetaData: 1\r\nAccept: */*\r\n\r\n`
      )
    );
    writer.releaseLock();

    const reader = (socket.readable as ReadableStream<Uint8Array>).getReader();
    let head = new Uint8Array(0);
    let end = -1;
    while (end < 0 && head.length < HEADER_LIMIT) {
      const { done, value } = await reader.read();
      if (done) return null;
      const joined = new Uint8Array(head.length + value.length);
      joined.set(head);
      joined.set(value, head.length);
      head = joined;
      end = headerEnd(head);
    }
    if (end < 0) return null;

    const lines = decodeText(head.subarray(0, end)).split(/\r?\n/);
    if (!/^(ICY|HTTP\/1\.[01]) 200/.test(lines[0])) return null;
    const header = (name: string) =>
      lines.find((l) => l.toLowerCase().startsWith(`${name}:`))?.slice(name.length + 1).trim() ?? "";

    // The first audio bytes came along with the headers, so put them back in front.
    const rest = head.subarray(end);
    const body = new ReadableStream<Uint8Array>({
      start: (c) => {
        if (rest.length > 0) c.enqueue(rest);
      },
      async pull(c) {
        const { done, value } = await reader.read();
        if (done) c.close();
        else c.enqueue(value);
      },
    });
    const icy = await readIcy(body, Number(header("icy-metaint")));
    return icy && { ...icy, stationName: header("icy-name") };
  } catch {
    return null; // refused, reset, or out of time
  } finally {
    signal.removeEventListener("abort", hangUp);
    hangUp();
  }
}

function headerEnd(bytes: Uint8Array): number {
  for (let i = 0; i < bytes.length - 1; i++) {
    if (bytes[i] !== 10) continue;
    if (bytes[i + 1] === 10) return i + 2;
    if (bytes[i + 1] === 13 && bytes[i + 2] === 10) return i + 3;
  }
  return -1;
}

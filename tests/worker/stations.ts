import http from "node:http";
import net from "node:net";
import type { AddressInfo } from "node:net";

/** One ICY metadata block: a length byte, then the text padded to a multiple of 16. */
export function icyBlock(text: string | Uint8Array): Buffer {
  const bytes = typeof text === "string" ? Buffer.from(text, "utf8") : Buffer.from(text);
  const size = Math.ceil(bytes.length / 16);
  const block = Buffer.alloc(1 + size * 16);
  block[0] = size;
  bytes.copy(block, 1);
  return block;
}

export const audio = (n: number) => Buffer.alloc(n, 0xaa);

/** A stream: audio, metadata, audio, metadata, ... and then silence with an open connection, like live radio. */
export const icyStream = (metaint: number, ...titles: (string | Uint8Array)[]) =>
  Buffer.concat([...titles.flatMap((t) => [audio(metaint), t.length === 0 ? Buffer.from([0]) : icyBlock(t)]), audio(metaint)]);

export interface FakeServer {
  origin: string;
  hits: string[];
  close: () => Promise<void>;
}

type Route = (req: http.IncomingMessage, res: http.ServerResponse) => void;

export async function httpServer(routes: Record<string, Route>): Promise<FakeServer> {
  const hits: string[] = [];
  const server = http.createServer((req, res) => {
    hits.push(`${req.url} ${JSON.stringify(req.headers)}`);
    const route = routes[(req.url ?? "").split("?")[0]];
    if (route) route(req, res);
    else res.writeHead(404).end("no such mount");
  });
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  return {
    origin: `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
    hits,
    close: () =>
      new Promise((r) => {
        server.closeAllConnections();
        server.close(() => r());
      }),
  };
}

/** An old Shoutcast server. It answers "ICY 200 OK", which HTTP clients refuse to read. */
export async function shoutcastV1(title: string): Promise<FakeServer> {
  const hits: string[] = [];
  const open = new Set<net.Socket>();
  const server = net.createServer((socket) => {
    open.add(socket);
    socket.on("error", () => {});
    socket.on("close", () => open.delete(socket));
    socket.once("data", (request) => {
      hits.push(request.toString());
      const head = "ICY 200 OK\r\nicy-name:Old Tower FM\r\ncontent-type:audio/mpeg\r\nicy-metaint:8192\r\n\r\n";
      const stream = Buffer.concat([Buffer.from(head), icyStream(8192, `StreamTitle='${title}';StreamUrl='';`)]);
      // In awkward pieces, so that headers and metadata are cut in the middle.
      for (let i = 0; i < stream.length; i += 1000) socket.write(stream.subarray(i, i + 1000));
    });
  });
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  return {
    origin: `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
    hits,
    close: () =>
      new Promise((r) => {
        open.forEach((s) => s.destroy());
        server.close(() => r());
      }),
  };
}

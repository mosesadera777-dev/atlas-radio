import net from "node:net";

/** The part of "cloudflare:sockets" that the Worker uses, on top of a real TCP connection. */
export function connect({ hostname, port }: { hostname: string; port: number }) {
  const socket = net.connect(port, hostname);
  const opened = new Promise<void>((resolve, reject) => {
    socket.once("connect", () => resolve());
    socket.once("error", reject);
  });
  const closed = new Promise<void>((resolve, reject) => {
    socket.once("close", () => resolve());
    socket.once("error", reject);
  });
  return {
    opened,
    closed,
    close: async () => void socket.destroy(),
    writable: new WritableStream<Uint8Array>({
      write: (chunk) => new Promise<void>((resolve, reject) => socket.write(chunk, (e) => (e ? reject(e) : resolve()))),
    }),
    readable: new ReadableStream<Uint8Array>({
      start(c) {
        socket.on("data", (d) => c.enqueue(new Uint8Array(d)));
        socket.on("end", () => c.close());
        socket.on("error", (e) => c.error(e));
      },
      cancel: () => void socket.destroy(),
    }),
  };
}

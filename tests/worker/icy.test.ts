import { describe, expect, it } from "vitest";
import { decodeText, parseIcy, readIcy } from "../../worker/icy";
import { icyStream } from "./stations";

const chunked = (data: Buffer, size: number) =>
  new ReadableStream<Uint8Array>({
    start(c) {
      for (let i = 0; i < data.length; i += size) c.enqueue(new Uint8Array(data.subarray(i, i + size)));
      c.close();
    },
  });

describe("parseIcy", () => {
  it("reads title and address", () => {
    expect(parseIcy("StreamTitle='Fela Kuti - Zombie';StreamUrl='https://x.org/a.jpg';")).toEqual({
      title: "Fela Kuti - Zombie",
      url: "https://x.org/a.jpg",
    });
  });
  it("survives quotes and semicolons inside the title", () => {
    expect(parseIcy("StreamTitle='Guns N' Roses - Sweet Child O' Mine; Live';StreamUrl='';").title).toBe("Guns N' Roses - Sweet Child O' Mine; Live");
    expect(parseIcy("StreamTitle='It's Mine';").title).toBe("It's Mine");
  });
  it("ignores padding and unknown fields", () => {
    expect(parseIcy("StreamTitle='A - B';adw_ad='false';durationMilliseconds='1000';\0\0\0").title).toBe("A - B");
    expect(parseIcy("StreamTitle='';").title).toBe("");
    expect(parseIcy("garbage").title).toBe("");
  });
});

describe("decodeText", () => {
  it("reads UTF-8", () => expect(decodeText(Buffer.from("Björk – Jóga"))).toBe("Björk – Jóga"));
  it("reads Western single-byte text", () => {
    expect(decodeText(Buffer.from("StreamTitle='Beyonc\xe9 - D\xe9j\xe0 Vu';", "latin1"))).toBe("StreamTitle='Beyoncé - Déjà Vu';");
  });
  it("is not misled by many accents", () => {
    for (const text of ["Zoé - À été mêlée", "Ääniä yössä - Hyvää yötä", "Die Ärzte - Größer", "José Jiménez - Corazón español"]) {
      expect(decodeText(Buffer.from(text, "latin1"))).toBe(text);
    }
  });
  it("reads Cyrillic single-byte text", () => {
    // "Кино - Группа крови" in windows-1251
    const bytes = Buffer.from([0xca, 0xe8, 0xed, 0xee, 0x20, 0x2d, 0x20, 0xc3, 0xf0, 0xf3, 0xef, 0xef, 0xe0, 0x20, 0xea, 0xf0, 0xee, 0xe2, 0xe8]);
    expect(decodeText(Buffer.concat([Buffer.from("StreamTitle='"), bytes, Buffer.from("';")]))).toBe("StreamTitle='Кино - Группа крови';");
  });
});

describe("readIcy", () => {
  it.each([1, 7, 16, 1000, 1_000_000])("finds the title in chunks of %i bytes", async (size) => {
    const stream = icyStream(500, "StreamTitle='Miriam Makeba - Pata Pata';");
    expect((await readIcy(chunked(stream, size), 500))?.title).toBe("Miriam Makeba - Pata Pata");
  });
  it("waits for the next block when the first is empty", async () => {
    const stream = icyStream(400, "", "StreamTitle='';", "StreamTitle='Youssou N'Dour - 7 Seconds';");
    expect((await readIcy(chunked(stream, 333), 400))?.title).toBe("Youssou N'Dour - 7 Seconds");
  });
  it("gives up after a few empty blocks", async () => {
    expect(await readIcy(chunked(icyStream(400, "", "", "", "StreamTitle='Too late';"), 333), 400)).toBeNull();
  });
  it("gives up when the stream ends or the interval makes no sense", async () => {
    expect(await readIcy(chunked(Buffer.alloc(100), 10), 500)).toBeNull();
    expect(await readIcy(chunked(Buffer.alloc(100), 10), 0)).toBeNull();
    expect(await readIcy(chunked(Buffer.alloc(100), 10), 9_999_999)).toBeNull();
  });
});

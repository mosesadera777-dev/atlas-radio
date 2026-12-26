import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { noticeFor, pack, settle, unpack } from "@/lib/new-icon";

/** The part of a browser's storage that the notice uses. */
function storage(content: Record<string, string> = {}): Storage {
  const map = new Map(Object.entries(content));
  return {
    get length() {
      return map.size;
    },
    key: (i) => [...map.keys()][i] ?? null,
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => void map.set(key, value),
    removeItem: (key) => void map.delete(key),
    clear: () => map.clear(),
  };
}
const everything = (s: Storage) => Object.fromEntries(Array.from({ length: s.length }, (_, i) => [s.key(i)!, s.getItem(s.key(i)!)!]));

const used = {
  "atlas-favorites": '[{"stationuuid":"1","name":"Test “FM”","url_resolved":"https://example.org/live"}]',
  atlas_saved_tracks: '[{"title":"Fela Kuti - Zombie"}]',
  "atlas-volume": "0.4",
};

describe("the notice about the new icon", () => {
  it("offers the swap to people who used this copy before, until they answer", () => {
    const old = storage(used);
    expect(noticeFor(old)).toBe("offer");
    expect(noticeFor(old)).toBe("offer");
    settle(old);
    expect(noticeFor(old)).toBeNull();
  });
  it("asks for the favorites in a new copy, also after a restart", () => {
    const fresh = storage({ "someone-else": "x" });
    expect(noticeFor(fresh)).toBe("paste");
    fresh.setItem("atlas-volume", "0.8");
    expect(noticeFor(fresh)).toBe("paste");
  });
  it("carries everything over, and nothing else", () => {
    const old = storage({ ...used, "someone-else": "secret" });
    const fresh = storage();
    noticeFor(fresh);
    expect(pack(old)).not.toContain("secret");
    expect(unpack(pack(old), fresh)).toBe(true);
    expect(everything(fresh)).toEqual({ ...used, "atlas-icon": "settled" });
    expect(noticeFor(fresh)).toBeNull();
  });
  it("leaves the storage alone when the text is something else", () => {
    const cut = pack(storage(used)).slice(0, -5);
    for (const text of ["", "https://example.org", '{"atlas-volume":"1"}', cut]) {
      const fresh = storage();
      expect(unpack(text, fresh), text).toBe(false);
      expect(everything(fresh)).toEqual({});
    }
  });
  it("takes no foreign keys and no odd values out of the text", () => {
    const fresh = storage();
    const prefix = pack(storage()).replace("{}", "");
    expect(unpack(`${prefix}{"other":"x","atlas-icon":"new","atlas-volume":7,"atlas-theme":"dark"}`, fresh)).toBe(true);
    expect(everything(fresh)).toEqual({ "atlas-theme": "dark", "atlas-icon": "settled" });
  });
  it("would not forget a setting: every key of the site starts with its name", () => {
    const files = (dir: string): string[] =>
      readdirSync(dir).flatMap((name) => (statSync(join(dir, name)).isDirectory() ? files(join(dir, name)) : [join(dir, name)]));
    const keys = files("src").flatMap((file) => [...readFileSync(file, "utf8").matchAll(/\b[A-Z_]*KEY = "([^"]+)"/g)].map((m) => m[1]));
    expect(keys.length).toBeGreaterThan(8);
    for (const key of keys) expect(key).toMatch(/^atlas[-_]/);
  });
});

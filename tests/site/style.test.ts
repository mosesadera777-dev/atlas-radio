import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const root = new URL("../../", import.meta.url).pathname;
const files = (dir: string, types: RegExp): string[] =>
  readdirSync(join(root, dir), { recursive: true, encoding: "utf8" })
    .filter((f) => types.test(f))
    .map((f) => join(dir, f));
const read = (file: string) => readFileSync(join(root, file), "utf8");

describe("house style", () => {
  const sources = [...files("src", /\.(tsx?|css)$/), ...files("worker", /\.ts$/), "public/manifest.webmanifest", "public/sw.js", "README.md"];

  it("has no emoji", () => {
    const found = sources.flatMap((file) => [...read(file).matchAll(/\p{Extended_Pictographic}|\p{Regional_Indicator}/gu)].map((m) => `${file}: ${m[0]}`));
    expect(found.filter((f) => !/[©®™]$/.test(f))).toEqual([]);
  });
  it("has no gradient utilities or gradient text", () => {
    const found = sources.filter((file) => /\bbg-(gradient|linear|radial|conic)|bg-clip-text|\bfrom-(indigo|purple|violet|pink|blue)-/.test(read(file)));
    expect(found).toEqual([]);
  });
});

describe("advertising", () => {
  const client = /ADSENSE_CLIENT = "(ca-pub-\d+)"/.exec(read("src/config/ads.ts"))![1];

  it("matches ads.txt", () => {
    expect(read("public/ads.txt").trim()).toBe(`google.com, ${client.replace("ca-", "")}, DIRECT, f08c47fec0942fa0`);
  });
  it("is labeled the way Google allows", () => {
    expect(read("src/components/ads/AdSlot.tsx")).toMatch(/>Advertisements</);
  });
  it("stays away from everything that plays", () => {
    const withAds = files("src", /\.tsx$/).filter((file) => /<AdSlot\b/.test(read(file)));
    expect(withAds.length).toBeGreaterThan(0);
    for (const file of withAds) expect(file).toMatch(/^src\/app\/\(site\)\/.*page\.tsx$/);
    for (const file of ["src/app/embed/page.tsx", "src/app/not-found.tsx", "src/app/layout.tsx", "src/app/(site)/layout.tsx"]) expect(read(file)).not.toMatch(/AdSlot|AdSenseScript/);
  });
  it("reserves a fixed size before anything loads", () => {
    expect(read("src/app/globals.css")).toMatch(/\.ad-box \{\s*width: 300px;\s*height: 250px;/);
  });
});

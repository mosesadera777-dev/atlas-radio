import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { COUNTRIES } from "@/lib/countries";
import { STATION_PAGES } from "@/lib/directory";
import { GENRES } from "@/lib/genres";
import { pageMetadata } from "@/lib/metadata";

const entries = sitemap();
const paths = entries.map((e) => e.url.replace("https://atlas-radio.com", "") || "/");

describe("sitemap", () => {
  it("lists every country, genre and station page once", () => {
    expect(new Set(paths).size).toBe(paths.length);
    for (const c of COUNTRIES) expect(paths).toContain(`/country/${c.slug}`);
    for (const g of GENRES) expect(paths).toContain(`/genre/${g.slug}`);
    for (const s of STATION_PAGES) expect(paths).toContain(`/station/${s.slug}`);
    expect(paths.length).toBe(COUNTRIES.length + GENRES.length + STATION_PAGES.length + 10);
  });
  it("still has every address that search engines know from before", () => {
    const known = readFileSync(new URL("./known-urls.txt", import.meta.url), "utf8").trim().split("\n");
    expect(known.length).toBe(240);
    expect(known.filter((path) => !paths.includes(path))).toEqual([]);
  });
  it("uses clean https addresses", () => {
    for (const { url } of entries) expect(url).toMatch(/^https:\/\/atlas-radio\.com(\/[a-z0-9-]+){0,2}$/);
  });
  it("dates pages by their content, never in the future", () => {
    const tomorrow = new Date(Date.now() + 86_400_000).toISOString().slice(0, 10);
    for (const { url, lastModified } of entries) {
      expect(lastModified, url).toMatch(/^20\d\d-\d\d-\d\d$/);
      expect(String(lastModified) <= tomorrow, url).toBe(true);
    }
  });
  it("leaves out pages that must not be indexed", () => {
    expect(paths.filter((p) => /^\/(embed|404|_not-found|api)\b/.test(p))).toEqual([]);
  });
});

describe("robots.txt", () => {
  it("opens the site and points to the sitemap", () => {
    const { rules, sitemap: at } = robots();
    expect(rules).toMatchObject({ userAgent: "*", allow: "/" });
    expect([rules].flat()[0].disallow).toEqual(["/api/", "/*?_rsc="]);
    expect(at).toBe("https://atlas-radio.com/sitemap.xml");
  });
});

describe("page metadata", () => {
  it("gives every page its own canonical, also for social networks", () => {
    const m = pageMetadata({ title: "T", description: "D", path: "/country/kenya" });
    expect(m.alternates?.canonical).toBe("https://atlas-radio.com/country/kenya");
    expect(m.openGraph).toMatchObject({ url: "https://atlas-radio.com/country/kenya", title: "T", description: "D" });
    expect(m.robots).toBeUndefined();
  });
});

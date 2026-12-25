import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import AdSlot from "@/components/ads/AdSlot";
import { READ_PAGES } from "@/config/ads";
import { COUNTRIES } from "@/lib/countries";
import { STATION_PAGES } from "@/lib/directory";
import { GENRES } from "@/lib/genres";

// As it will be once AdSense has approved the site and every unit has its ID.
vi.mock("@/config/ads", async (original) => ({
  ...(await original<typeof import("@/config/ads")>()),
  AD_UNITS: { home: "1111111111", directory: "2222222222", station: "3333333333" },
  SHOW_AD_SLOTS: false,
}));

const pages = [
  "/",
  ...GENRES.map((g) => `/genre/${g.slug}`),
  ...COUNTRIES.map((c) => `/country/${c.slug}`),
  ...STATION_PAGES.map((s) => `/station/${s.slug}`),
];

const markup = (page: string) => renderToStaticMarkup(createElement(AdSlot, { placement: "directory", page }));

describe("ads", () => {
  it("appear only on pages that a person has read, and so does the AdSense code", () => {
    const read = Object.keys(READ_PAGES).sort();
    expect(pages.filter((page) => markup(page) !== "").sort()).toEqual(read);
    for (const page of read) {
      expect(markup(page)).toContain('data-ad-slot="2222222222"');
      expect(markup(page)).toContain("adsbygoogle.js?client=ca-pub-");
    }
  });

  it("gives the day of the reading for each page", () => {
    for (const day of Object.values(READ_PAGES)) expect(day).toMatch(/^20\d\d-\d\d-\d\d$/);
  });
});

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

describe("ads", () => {
  it("appear only on pages that a person has read", () => {
    const shown = pages.filter((page) => AdSlot({ placement: "directory", page }) !== null);
    expect(shown.sort()).toEqual(Object.keys(READ_PAGES).sort());
  });

  it("gives the day of the reading for each page", () => {
    for (const day of Object.values(READ_PAGES)) expect(day).toMatch(/^20\d\d-\d\d-\d\d$/);
  });
});

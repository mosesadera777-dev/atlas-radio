/*
 * Refreshes the station snapshot the pages are built from.
 *
 *   npm run data:sync
 *
 * Writes src/data/directory.json and src/data/station-pages.json. Read the
 * warnings, look at the diff, build, and commit both files. Once a month is
 * plenty: search and "more stations" are always live.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { HOLIDAY_PICKS } from "../src/content/holiday.ts";
import { STATION_NOTES } from "../src/content/stations/index.ts";
import type { Directory } from "../src/lib/directory-types.ts";
import { buildDirectory, serialize, stationPages, type RawStation } from "./build-directory.mts";

const MIRRORS = ["https://de1.api.radio-browser.info", "https://de2.api.radio-browser.info", "https://all.api.radio-browser.info"];
const USER_AGENT = process.env.SYNC_USER_AGENT ?? "radio-directory-sync/1.0";
const PAGE = 10_000;
/** Fewer than this means the mirror is not healthy, and the old snapshot is better. */
const MINIMUM = 20_000;

const DIRECTORY = new URL("../src/data/directory.json", import.meta.url);
const PAGES = new URL("../src/data/station-pages.json", import.meta.url);

async function fetchPage(offset: number): Promise<RawStation[]> {
  const query = new URLSearchParams({
    hidebroken: "true",
    is_https: "true",
    order: "name",
    limit: String(PAGE),
    offset: String(offset),
  });
  let lastError: unknown;
  for (const mirror of MIRRORS) {
    try {
      const res = await fetch(`${mirror}/json/stations/search?${query}`, {
        headers: { "User-Agent": USER_AGENT },
        signal: AbortSignal.timeout(120_000),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return (await res.json()) as RawStation[];
    } catch (error) {
      console.warn(`${mirror} failed: ${error instanceof Error ? error.message : String(error)}`);
      lastError = error;
    }
  }
  throw new Error("No Radio Browser mirror answered", { cause: lastError });
}

const raw: RawStation[] = [];
for (let offset = 0; ; offset += PAGE) {
  const page = await fetchPage(offset);
  raw.push(...page);
  console.log(`${raw.length} stations fetched`);
  if (page.length < PAGE) break;
}
if (raw.length < MINIMUM) throw new Error(`Only ${raw.length} stations came back. Keeping the old snapshot.`);

const today = new Date().toISOString().slice(0, 10);
const previous = existsSync(DIRECTORY) ? (JSON.parse(readFileSync(DIRECTORY, "utf8")) as Directory) : undefined;
const { directory, warnings } = buildDirectory(raw, today, { notes: STATION_NOTES, holiday: HOLIDAY_PICKS }, previous);
writeFileSync(DIRECTORY, serialize(directory));
writeFileSync(PAGES, stationPages(directory));

const pages = directory.stations.filter((s) => s.slug).length;
const empty = Object.entries(directory.countries).filter(([, c]) => c.stations.length === 0).map(([code]) => code);
console.log(`${directory.stations.length} stations kept, ${pages} of ${STATION_NOTES.length} notes have a page.`);
console.log(empty.length ? `No stations for: ${empty.join(", ")}` : "Every country has stations.");
for (const warning of warnings) console.warn(`! ${warning}`);

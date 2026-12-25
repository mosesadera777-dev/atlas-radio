/*
 * Imported by the site and by scripts/sync-stations.mts, which runs without a
 * bundler. That is why the paths carry their extension.
 */
import type { StationNote } from "./types.ts";
import { africa } from "./africa.ts";
import { americas } from "./americas.ts";
import { asiaEast } from "./asia-east.ts";
import { asiaWestSouth } from "./asia-west-south.ts";
import { europeEast } from "./europe-east.ts";
import { europeWest } from "./europe-west.ts";
import { oceania } from "./oceania.ts";

export type { StationNote } from "./types.ts";

/** Day the station notes were last reviewed as a whole. */
export const NOTES_UPDATED = "2026-12-25";

export const STATION_NOTES: readonly StationNote[] = [
  ...africa,
  ...americas,
  ...asiaEast,
  ...asiaWestSouth,
  ...europeEast,
  ...europeWest,
  ...oceania,
];

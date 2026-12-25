import type { CountryStory } from "./types";
import { africaCentralEastSouth } from "./africa-central-east-south";
import { africaNorthWest } from "./africa-north-west";
import { asiaSouthEast } from "./asia-south-east";
import { asiaWestCentral } from "./asia-west-central";
import { caribbean } from "./caribbean";
import { europeNorthWest } from "./europe-north-west";
import { europeSouthEast } from "./europe-south-east";
import { latinAmerica } from "./latin-america";
import { northAmerica } from "./north-america";
import { oceania } from "./oceania";

export type { CountryStory } from "./types";

/** Day the country guides were last reviewed as a whole. */
export const STORIES_UPDATED = "2026-12-25";

export const COUNTRY_STORIES: Readonly<Record<string, CountryStory>> = {
  ...africaNorthWest,
  ...africaCentralEastSouth,
  ...northAmerica,
  ...caribbean,
  ...latinAmerica,
  ...asiaWestCentral,
  ...asiaSouthEast,
  ...europeNorthWest,
  ...europeSouthEast,
  ...oceania,
};

/** The guide for an ISO country code. Every country in the atlas has one; tests make sure of it. */
export function countryStory(code: string): CountryStory {
  const story = COUNTRY_STORIES[code];
  if (!story) throw new Error(`No guide written for country ${code}`);
  return story;
}

export const storyUpdated = (story: CountryStory) => story.updated ?? STORIES_UPDATED;

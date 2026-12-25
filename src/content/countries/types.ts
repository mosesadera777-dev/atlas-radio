/**
 * The hand-written guide for one country.
 *
 * House rules: only facts that can be checked, no superlatives without a
 * reason, and nothing that would be true of any country. When a guide is
 * corrected, set `updated` so that readers and the sitemap see the new date.
 */
export interface CountryStory {
  /** National or public broadcaster, as listeners know it. */
  broadcaster: string;
  /** Languages heard on air, most common first. */
  languages: string[];
  /** What the dial is like now. */
  today: string;
  /** How radio got there. */
  history: string;
  /** Music and programs to listen for. */
  sound: string;
  /** Day of the last change, if later than STORIES_UPDATED. */
  updated?: string;
}

export type StoryBook = Record<string, CountryStory>;

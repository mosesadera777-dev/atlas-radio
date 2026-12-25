/**
 * What an editor has to say about one station. A station gets its own page
 * because somebody wrote a note for it, never because it turned up in the data.
 *
 * House rules: say who runs the station, what it is known for and what to
 * listen for. Only facts that can be checked, nothing that is true of any
 * station, no presenters' names and no figures that will be wrong next year.
 * Listen to the entry first: some of them play a different station.
 */
export interface StationNote {
  /** Public address: /station/{slug}. Never change or reuse one. */
  slug: string;
  /** ISO code of the country the station belongs to. */
  code: string;
  /** Radio Browser UUID of the entry that the page plays. */
  id: string;
  /** Name as listeners know it. The community's entries are often untidy. */
  name: string;
  /** Where the station sits. Left out if it has no town of its own. */
  city?: string;
  /** IANA time zone, if it differs from the one of the country's capital. */
  zone?: string;
  /** Languages on the air, the main one first, in the spelling of src/lib/languages.ts. */
  languages: string[];
  /** What you hear, in lower case and in the words of src/lib/genres.ts where they fit. */
  formats: string[];
  /** Official website, where the community's entry has none or a wrong one. Empty if we know of none. */
  homepage?: string;
  about: string;
  /** When or with what to begin. */
  tip: string;
  /** Day this note last changed (YYYY-MM-DD), if that was after NOTES_UPDATED in index.ts. */
  updated?: string;
}

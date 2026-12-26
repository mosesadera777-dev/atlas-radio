export const SITE_URL = "https://atlas-radio.com";
export const SITE_NAME = "Atlas Radio";
export const CONTACT_EMAIL = "hello@atlas-radio.com";

export const SITE_DESCRIPTION =
  "Listen to live radio from 219 countries and territories. Tune in by country, genre or language, see which song is playing, and read each place's radio story.";

/** Absolute URL for a path on the public site. */
export const absoluteUrl = (path = "/") => (path === "/" ? SITE_URL : `${SITE_URL}${path}`);

/** The date the text of these pages was last revised. Shown to readers and used for sitemap dates. */
export const PAGES_UPDATED = {
  howItWorks: "2026-12-26",
  about: "2026-12-26",
  contact: "2026-12-25",
  privacy: "2026-12-26",
  terms: "2026-12-24",
  dmca: "2026-12-25",
} as const;

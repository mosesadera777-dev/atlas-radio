/**
 * Google AdSense.
 *
 * The client ID must match public/ads.txt. Ad units stay empty until AdSense
 * has approved the site: create the units under Ads > By ad unit > Display
 * ads, then paste each ten-digit slot ID here. A placement without an ID
 * renders nothing, because empty boxes labeled as ads hurt a review.
 *
 * To see the reserved boxes while designing, build with NEXT_PUBLIC_SHOW_AD_SLOTS=1.
 */
export const ADSENSE_CLIENT = "ca-pub-3908203094786754";

export const AD_UNITS = {
  /** Homepage, between two editorial sections. */
  home: "",
  /** Country and genre pages, after the guide text. */
  directory: "",
  /** Station pages, after "About this station". */
  station: "",
} as const satisfies Record<string, string>;

/**
 * Pages that may show ads, with the day a person read and approved all of
 * their texts. Google allows no ads beside texts drafted with AI that nobody
 * has reviewed, so an ad place on any other page renders nothing, and the AdSense
 * code is not loaded there. Add a page only when somebody has really read it.
 * In AdSense, "Auto ads" must stay off: it chooses its own places on a page.
 */
export const READ_PAGES: Readonly<Record<string, string>> = {
  "/": "2026-12-25",
};

export type AdPlacement = keyof typeof AD_UNITS;

export const SHOW_AD_SLOTS = process.env.NEXT_PUBLIC_SHOW_AD_SLOTS === "1";

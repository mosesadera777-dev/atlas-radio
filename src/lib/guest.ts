/*
 * "New here?" on the front page is for people who have not used the site yet.
 * Whether to show it is decided before the first paint, in lib/display-script.ts,
 * so that nothing on the page moves.
 */
export const TOUR_KEY = "atlas-tour";

/** Anything saved under these names means that somebody has been here before. */
export const KNOWN_KEYS = [TOUR_KEY, "atlas-recents", "atlas-favorites"];

/** The film was opened, or the hint was closed: do not show the hint again. */
export function markKnown() {
  delete document.documentElement.dataset.guest;
  try {
    localStorage.setItem(TOUR_KEY, "seen");
  } catch {
    /* storage blocked: the hint comes back next time */
  }
}

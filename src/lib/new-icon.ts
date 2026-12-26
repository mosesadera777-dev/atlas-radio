/*
 * An iPhone or iPad keeps the icon that an app had when it was added to the Home
 * Screen, and no website can change it. Whoever has the old logo has to add the
 * app once more. The new copy starts with an empty storage of its own, so
 * favorites and settings travel over the clipboard.
 */
export type IconNotice = "offer" | "paste";

const MARK = "atlas-icon"; // "new": added with the new logo. "settled": nothing left to ask.
const PREFIX = "Atlas Radio favorites and settings: ";

const isOurs = (key: string): boolean => /^atlas[-_]/.test(key) && key !== MARK;
const keysOf = (storage: Storage): string[] => Array.from({ length: storage.length }, (_, i) => storage.key(i) ?? "").filter(isOurs);

/** What to say to somebody who opens the app from the Home Screen of an iPhone or iPad. */
export function noticeFor(storage: Storage): IconNotice | null {
  const mark = storage.getItem(MARK);
  if (mark === "settled") return null;
  if (mark !== "new") {
    if (keysOf(storage).length > 0) return "offer"; // used before, so it may still have the old logo
    storage.setItem(MARK, "new");
  }
  return "paste";
}

export function settle(storage: Storage) {
  storage.setItem(MARK, "settled");
}

/** Everything this copy of the app remembers, as text. */
export function pack(storage: Storage): string {
  return PREFIX + JSON.stringify(Object.fromEntries(keysOf(storage).map((key) => [key, storage.getItem(key)])));
}

/** Stores what pack() wrote. False if the text is something else. */
export function unpack(text: string, storage: Storage): boolean {
  if (!text.startsWith(PREFIX)) return false;
  let saved: unknown;
  try {
    saved = JSON.parse(text.slice(PREFIX.length));
  } catch {
    return false; // cut off on the way
  }
  for (const [key, value] of Object.entries(saved ?? {})) {
    if (isOurs(key) && typeof value === "string") storage.setItem(key, value);
  }
  settle(storage);
  return true;
}

import { create } from "zustand";
import type { Station } from "@/types/station";

const FAV_KEY = "atlas-favorites";
const REC_KEY = "atlas-recents";
const MAX_RECENTS = 20;
const MAX_FAVORITES = 500;

function read(key: string): Station[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (s): s is Station =>
        !!s &&
        typeof s === "object" &&
        typeof (s as Station).stationuuid === "string" &&
        typeof (s as Station).url_resolved === "string"
    );
  } catch {
    return [];
  }
}

function write(key: string, list: Station[]) {
  try {
    localStorage.setItem(key, JSON.stringify(list));
  } catch {
    /* storage full or blocked: the in-memory list still works */
  }
}

interface LibraryState {
  favorites: Station[];
  recents: Station[];
  hydrated: boolean;
  hydrate: () => void;
  toggleFavorite: (station: Station) => void;
  addRecent: (station: Station) => void;
  clearRecents: () => void;
}

export const useLibrary = create<LibraryState>()((set, get) => ({
  favorites: [],
  recents: [],
  hydrated: false,

  // Loads saved data. Runs in the browser after the page has loaded, so the
  // server-rendered page and the first browser render always match.
  hydrate: () => {
    set({ favorites: read(FAV_KEY), recents: read(REC_KEY), hydrated: true });
  },

  toggleFavorite: (station) => {
    if (!get().hydrated) get().hydrate();
    const favs = get().favorites;
    const exists = favs.some((f) => f.stationuuid === station.stationuuid);
    const next = exists
      ? favs.filter((f) => f.stationuuid !== station.stationuuid)
      : [station, ...favs].slice(0, MAX_FAVORITES);
    write(FAV_KEY, next);
    set({ favorites: next });
  },

  addRecent: (station) => {
    if (!get().hydrated) get().hydrate();
    const next = [
      station,
      ...get().recents.filter((r) => r.stationuuid !== station.stationuuid),
    ].slice(0, MAX_RECENTS);
    write(REC_KEY, next);
    set({ recents: next });
  },

  clearRecents: () => {
    write(REC_KEY, []);
    set({ recents: [] });
  },
}));

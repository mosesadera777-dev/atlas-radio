import { create } from "zustand";

// Key and shape are older than this file. New fields are optional, so lists
// saved by earlier versions of the site keep working.
const KEY = "atlas_saved_tracks";
const MAX = 100;

export interface SavedTrack {
  title: string; // "Artist - Title", as the station sent it
  stationName?: string;
  savedAt: string;
  artwork?: string;
}

function parse(raw: string | null): SavedTrack[] {
  try {
    const list: unknown = JSON.parse(raw ?? "[]");
    if (!Array.isArray(list)) return [];
    return list.flatMap((item): SavedTrack[] => {
      if (typeof item === "string") return [{ title: item, savedAt: new Date(0).toISOString() }];
      if (item && typeof item === "object" && typeof (item as SavedTrack).title === "string") return [item as SavedTrack];
      return [];
    });
  } catch {
    return [];
  }
}

interface SavedTracksState {
  tracks: SavedTrack[];
  open: boolean; // the drawer
  hydrate: () => void;
  toggle: (track: Omit<SavedTrack, "savedAt">) => void;
  remove: (title: string) => void;
  clear: () => void;
}

export const useSavedTracks = create<SavedTracksState>()((set, get) => {
  const save = (tracks: SavedTrack[]) => {
    set({ tracks });
    try {
      localStorage.setItem(KEY, JSON.stringify(tracks));
    } catch {
      /* storage full or blocked: the list still works until the page closes */
    }
  };
  return {
    tracks: [],
    open: false,
    hydrate: () => {
      try {
        set({ tracks: parse(localStorage.getItem(KEY)) });
      } catch {
        /* storage blocked */
      }
    },
    toggle: (track) => {
      const { tracks } = get();
      const rest = tracks.filter((t) => t.title !== track.title);
      save(rest.length < tracks.length ? rest : [{ ...track, savedAt: new Date().toISOString() }, ...tracks].slice(0, MAX));
    },
    remove: (title) => save(get().tracks.filter((t) => t.title !== title)),
    clear: () => save([]),
  };
});

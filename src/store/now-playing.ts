import { create } from "zustand";
import type { NowPlaying } from "@/types/now-playing";

interface NowPlayingState {
  /** Station the answer belongs to, so a late answer never labels the wrong one. */
  stationuuid: string | null;
  track: NowPlaying | null; // null while unknown or when the station names no song
}

export const useNowPlaying = create<NowPlayingState>()(() => ({
  stationuuid: null,
  track: null,
}));

import { create } from "zustand";

export type Theme = "light" | "dark" | "system";

interface DisplayState {
  /** False until the saved choices have been read in the browser. */
  ready: boolean;
  theme: Theme;
  /** Christmas and New Year accents. */
  festive: boolean;
  /** Falling snow. Only shown while festive mode is on. */
  snow: boolean;
  reducedMotion: boolean;
}

export const useDisplay = create<DisplayState>()(() => ({
  ready: false,
  theme: "system",
  festive: false,
  snow: false,
  reducedMotion: false,
}));

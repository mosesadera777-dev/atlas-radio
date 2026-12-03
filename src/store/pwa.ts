import { create } from "zustand";

interface PwaState {
  canInstall: boolean; // the browser offered an install prompt (Chrome, Edge, Android)
  isIos: boolean; // iPhone/iPad: installing is a manual "Add to Home Screen"
  installed: boolean; // already running as an installed app
  updateReady: boolean; // a new version is waiting
  offline: boolean;
  iosHintOpen: boolean;
}

export const usePwa = create<PwaState>()(() => ({
  canInstall: false,
  isIos: false,
  installed: false,
  updateReady: false,
  offline: false,
  iosHintOpen: false,
}));

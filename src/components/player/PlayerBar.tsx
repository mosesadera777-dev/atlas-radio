"use client";

import { useEffect } from "react";
import dynamic from "next/dynamic";
import { initCaptions } from "@/lib/captions";
import { initEngine } from "@/lib/audio-engine";
import { initNowPlaying } from "@/lib/now-playing";
import { useLibrary } from "@/store/library";
import { usePlayer } from "@/store/player";
import { useSavedTracks } from "@/store/saved-tracks";
import SavedTracksDialog from "./SavedTracks";

// Nobody needs the controls before the first station is on.
const Bar = dynamic(() => import("./Bar"), { ssr: false });

export default function PlayerBar() {
  const current = usePlayer((s) => s.current);

  useEffect(() => {
    useLibrary.getState().hydrate();
    initEngine();
    initCaptions();
    initNowPlaying();

    // Keep several open tabs in sync.
    const onStorage = (e: StorageEvent) => {
      if (e.key === "atlas-favorites" || e.key === "atlas-recents") useLibrary.getState().hydrate();
      if (e.key === "atlas_saved_tracks") useSavedTracks.getState().hydrate();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  return (
    <>
      <SavedTracksDialog />
      {current && <Bar />}
    </>
  );
}

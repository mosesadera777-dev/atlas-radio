import { create } from "zustand";

export const AMBIENCE_IDS = ["rain", "vinyl", "cafe", "traffic"] as const;
export type AmbienceId = (typeof AMBIENCE_IDS)[number];

export const AMBIENCE_META: Record<AmbienceId, { label: string; emoji: string }> = {
  rain: { label: "Rain", emoji: "🌧️" },
  vinyl: { label: "Vinyl crackle", emoji: "💿" },
  cafe: { label: "Café chatter", emoji: "☕" },
  traffic: { label: "Night traffic", emoji: "🚗" },
};

interface AmbienceState {
  levels: Record<AmbienceId, number>; // 0 to 1 per sound
  running: boolean;
}

export const useAmbience = create<AmbienceState>()(() => ({
  levels: { rain: 0, vinyl: 0, cafe: 0, traffic: 0 },
  running: false,
}));

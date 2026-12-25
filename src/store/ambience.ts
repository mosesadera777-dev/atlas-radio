import { CarFront, CloudRain, Coffee, Disc3, type LucideIcon } from "lucide-react";
import { create } from "zustand";

export const AMBIENCE_IDS = ["rain", "vinyl", "cafe", "traffic"] as const;
export type AmbienceId = (typeof AMBIENCE_IDS)[number];

export const AMBIENCE_META: Record<AmbienceId, { label: string; Icon: LucideIcon }> = {
  rain: { label: "Rain", Icon: CloudRain },
  vinyl: { label: "Vinyl crackle", Icon: Disc3 },
  cafe: { label: "Café chatter", Icon: Coffee },
  traffic: { label: "Night traffic", Icon: CarFront },
};

interface AmbienceState {
  levels: Record<AmbienceId, number>; // 0 to 1 per sound
  running: boolean;
}

export const useAmbience = create<AmbienceState>()(() => ({
  levels: { rain: 0, vinyl: 0, cafe: 0, traffic: 0 },
  running: false,
}));

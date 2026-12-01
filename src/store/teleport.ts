import { create } from "zustand";
import type { Station } from "@/types/station";

export type TeleportPhase = "idle" | "warping" | "arrived" | "failed";

interface TeleportState {
  phase: TeleportPhase;
  destination: Station | null;
  // Changes on every teleport so the explorer can jump to that country.
  arrival: { code: string; seq: number } | null;
}

export const useTeleportUi = create<TeleportState>()(() => ({
  phase: "idle",
  destination: null,
  arrival: null,
}));

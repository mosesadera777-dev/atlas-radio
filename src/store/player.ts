import { create } from "zustand";
import type { Station } from "@/types/station";

export type PlayerStatus =
  | "idle"
  | "loading"
  | "playing"
  | "paused"
  | "reconnecting"
  | "error";

interface PlayerState {
  current: Station | null;
  status: PlayerStatus;
  attempt: number; // reconnect attempt number, 0 when not reconnecting
  volume: number; // 0 to 1
}

export const usePlayer = create<PlayerState>()(() => ({
  current: null,
  status: "idle",
  attempt: 0,
  volume: 0.8,
}));

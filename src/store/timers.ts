import { create } from "zustand";
import type { Station } from "@/types/station";

export interface AlarmSetting {
  at: number; // when it should ring (milliseconds since 1970)
  station: Station | null;
}

export type AlarmState = "idle" | "ringing" | "blocked";

interface TimersState {
  sleepEndsAt: number | null;
  sleepTotalMs: number | null;
  alarm: AlarmSetting | null;
  alarmState: AlarmState; // what the banner shows after the alarm fires
  alarmStation: Station | null;
}

export const useTimers = create<TimersState>()(() => ({
  sleepEndsAt: null,
  sleepTotalMs: null,
  alarm: null,
  alarmState: "idle",
  alarmStation: null,
}));

"use client";

import { useEffect } from "react";
import { useTimers } from "@/store/timers";
import {
  dismissAlarm,
  initTimers,
  snoozeAlarm,
  startBlockedAlarm,
  stopAlarm,
} from "@/lib/timers";
import { initAmbience } from "@/lib/ambience";

const btn =
  "rounded-full px-4 py-1.5 text-sm font-medium transition-colors";

export default function TimersHost() {
  const alarmState = useTimers((s) => s.alarmState);
  const station = useTimers((s) => s.alarmStation);

  // Restore a saved alarm and the saved ambience mix once the page is in the browser.
  useEffect(() => {
    initTimers();
    initAmbience();
  }, []);

  if (alarmState === "idle") return null;

  const name = station?.name.trim();

  return (
    <div
      role="alertdialog"
      aria-live="assertive"
      aria-label="Alarm"
      className="fixed inset-x-3 top-3 z-[60] mx-auto max-w-md rounded-2xl bg-indigo-600 p-4 text-white shadow-2xl"
    >
      {alarmState === "ringing" ? (
        <>
          <p className="text-lg font-bold">⏰ Good morning!</p>
          <p className="mt-1 text-sm text-indigo-100">
            {name ? `${name} is fading in…` : "Your radio is starting…"}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button className={`${btn} bg-white text-indigo-700 hover:bg-indigo-50`} onClick={stopAlarm}>
              Stop
            </button>
            <button className={`${btn} bg-indigo-500 hover:bg-indigo-400`} onClick={snoozeAlarm}>
              Snooze 5 min
            </button>
            <button className={`${btn} text-indigo-100 hover:text-white`} onClick={dismissAlarm}>
              Keep listening
            </button>
          </div>
        </>
      ) : (
        <>
          <p className="text-lg font-bold">⏰ Alarm!</p>
          <p className="mt-1 text-sm text-indigo-100">
            {station
              ? "Your browser blocked automatic playback. Tap to start the radio."
              : "No station was chosen. Open Atlas Radio and press play."}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {station && (
              <button
                className={`${btn} bg-white text-indigo-700 hover:bg-indigo-50`}
                onClick={startBlockedAlarm}
              >
                Start radio
              </button>
            )}
            {station && (
              <button className={`${btn} bg-indigo-500 hover:bg-indigo-400`} onClick={snoozeAlarm}>
                Snooze 5 min
              </button>
            )}
            <button className={`${btn} text-indigo-100 hover:text-white`} onClick={dismissAlarm}>
              Dismiss
            </button>
          </div>
        </>
      )}
    </div>
  );
}

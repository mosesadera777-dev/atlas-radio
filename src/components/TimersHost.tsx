"use client";

import { useEffect } from "react";
import { AlarmClock } from "lucide-react";
import { useTimers } from "@/store/timers";
import { dismissAlarm, initTimers, snoozeAlarm, startBlockedAlarm, stopAlarm } from "@/lib/timers";
import { initAmbience } from "@/lib/ambience";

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
  const ringing = alarmState === "ringing";

  return (
    <div
      role="alertdialog"
      aria-live="assertive"
      aria-label="Alarm"
      className="panel rise fixed inset-x-3 top-3 z-[60] mx-auto max-w-md bg-raised p-4 shadow-2xl"
    >
      <p className="flex items-center gap-2 text-lg font-semibold">
        <AlarmClock className="size-5 text-needle" aria-hidden="true" />
        {ringing ? "Good morning" : "Your alarm is due"}
      </p>
      <p className="mt-1 text-muted">
        {ringing
          ? name
            ? `${name} is fading in.`
            : "Your radio is starting."
          : station
            ? "Your browser blocked automatic playback. Press Start radio."
            : "No station was chosen. Pick one and press play."}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {ringing ? (
          <button type="button" className="key key-main" onClick={stopAlarm}>
            Stop
          </button>
        ) : (
          station && (
            <button type="button" className="key key-main" onClick={startBlockedAlarm}>
              Start radio
            </button>
          )
        )}
        {(ringing || station) && (
          <button type="button" className="key" onClick={snoozeAlarm}>
            Snooze 5 min
          </button>
        )}
        <button type="button" className="key" onClick={dismissAlarm}>
          {ringing ? "Keep listening" : "Dismiss"}
        </button>
      </div>
    </div>
  );
}

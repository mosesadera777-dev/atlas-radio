"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Moon } from "lucide-react";
import type { Station } from "@/types/station";
import { useTimers } from "@/store/timers";
import { usePlayer } from "@/store/player";
import { useLibrary } from "@/store/library";
import { AMBIENCE_IDS, AMBIENCE_META, useAmbience } from "@/store/ambience";
import { armAlarm, cancelAlarm, cancelSleepTimer, startSleepTimer } from "@/lib/timers";
import { setAmbienceLevel, toggleAmbience } from "@/lib/ambience";
import { radioFadeSupported } from "@/lib/audio-engine";

// ---------------------------------------------------------------- helpers

function useNow(active: boolean): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!active) return;
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [active]);
  return now;
}

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

function formatCountdown(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
}

function formatAlarmTime(at: number): string {
  return new Date(at).toLocaleString([], {
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** The next time the clock will show HH:MM (today if still ahead, else tomorrow). */
function nextOccurrence(value: string): number {
  const [h, m] = value.split(":").map(Number);
  const d = new Date();
  d.setHours(h || 0, m || 0, 0, 0);
  if (d.getTime() <= Date.now() + 1000) d.setDate(d.getDate() + 1);
  return d.getTime();
}

const sectionTitle = "text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400";
const chipBtn =
  "rounded-full border border-slate-200 px-3 py-1.5 text-sm font-medium hover:border-indigo-400 dark:border-slate-700 dark:hover:border-indigo-500";
const primaryBtn =
  "rounded-full bg-indigo-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-indigo-500 disabled:opacity-50";
const fieldCls =
  "h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-900";

// ---------------------------------------------------------------- sections

function SleepSection() {
  const endsAt = useTimers((s) => s.sleepEndsAt);
  const now = useNow(endsAt !== null);
  const [fadeOk, setFadeOk] = useState(true);

  useEffect(() => {
    setFadeOk(radioFadeSupported());
  }, []);

  return (
    <section>
      <h3 className={sectionTitle}>Sleep timer</h3>

      {endsAt === null ? (
        <>
          <div className="mt-2 flex flex-wrap gap-2">
            {[15, 30, 60].map((min) => (
              <button key={min} className={chipBtn} onClick={() => startSleepTimer(min)}>
                {min} min
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            {fadeOk
              ? "The volume fades out over the last minute, then the radio pauses."
              : "This device can’t fade the radio volume, so it will stop at the end. Ambience still fades."}
          </p>
        </>
      ) : (
        <div className="mt-2 flex items-center justify-between gap-3">
          <p>
            Stopping in{" "}
            <span className="font-mono text-base font-semibold tabular-nums">
              {formatCountdown(endsAt - now)}
            </span>
          </p>
          <button className={chipBtn} onClick={cancelSleepTimer}>
            Cancel
          </button>
        </div>
      )}
    </section>
  );
}

function AlarmSection() {
  const alarm = useTimers((s) => s.alarm);
  const current = usePlayer((s) => s.current);
  const favorites = useLibrary((s) => s.favorites);
  const recents = useLibrary((s) => s.recents);
  const now = useNow(alarm !== null);

  const [time, setTime] = useState("07:00");
  const [pick, setPick] = useState("");

  const candidates = useMemo(() => {
    const seen = new Set<string>();
    const out: Station[] = [];
    for (const s of [current, ...favorites, ...recents]) {
      if (s && !seen.has(s.stationuuid)) {
        seen.add(s.stationuuid);
        out.push(s);
      }
    }
    return out;
  }, [current, favorites, recents]);

  const chosen = candidates.find((s) => s.stationuuid === pick) ?? candidates[0] ?? null;

  return (
    <section>
      <h3 className={sectionTitle}>Wake-up alarm</h3>

      {alarm ? (
        <div className="mt-2">
          <p>
            Rings <span className="font-semibold">{formatAlarmTime(alarm.at)}</span>
            <span className="text-slate-500 dark:text-slate-400">
              {" "}
              (in {formatCountdown(alarm.at - now)})
            </span>
          </p>
          {alarm.station && (
            <p className="truncate text-slate-500 dark:text-slate-400">{alarm.station.name.trim()}</p>
          )}
          <button className={`${chipBtn} mt-2`} onClick={cancelAlarm}>
            Cancel alarm
          </button>
        </div>
      ) : (
        <div className="mt-2 space-y-2">
          <div className="flex gap-2">
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              aria-label="Alarm time"
              className={`${fieldCls} w-32 shrink-0`}
            />
            <select
              value={chosen?.stationuuid ?? ""}
              onChange={(e) => setPick(e.target.value)}
              disabled={candidates.length === 0}
              aria-label="Alarm station"
              className={fieldCls}
            >
              {candidates.length === 0 && <option value="">Play or favorite a station first</option>}
              {candidates.map((s) => (
                <option key={s.stationuuid} value={s.stationuuid}>
                  {s.name.trim()}
                </option>
              ))}
            </select>
          </div>
          <button
            className={primaryBtn}
            disabled={!chosen || !time}
            onClick={() => chosen && armAlarm(nextOccurrence(time), chosen)}
          >
            Set alarm
          </button>
        </div>
      )}

      <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
        Works only while this tab stays open and your device stays awake (plugged in is best). A web
        page can’t wake a sleeping device. Play a station once first so the browser allows sound.
      </p>
    </section>
  );
}

function AmbienceSection() {
  const levels = useAmbience((s) => s.levels);
  const running = useAmbience((s) => s.running);

  return (
    <section>
      <div className="flex items-center justify-between">
        <h3 className={sectionTitle}>Ambience mixer</h3>
        <button className={chipBtn} onClick={toggleAmbience}>
          {running ? "Stop" : "Start"}
        </button>
      </div>

      <div className="mt-2 space-y-2">
        {AMBIENCE_IDS.map((id) => (
          <label key={id} className="flex items-center gap-3">
            <span className="w-6 text-center text-lg" aria-hidden="true">
              {AMBIENCE_META[id].emoji}
            </span>
            <span className="w-28 shrink-0">{AMBIENCE_META[id].label}</span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={levels[id]}
              onChange={(e) => setAmbienceLevel(id, parseFloat(e.target.value))}
              aria-label={`${AMBIENCE_META[id].label} level`}
              className="min-w-0 flex-1 accent-indigo-500"
            />
          </label>
        ))}
      </div>

      <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
        Layered quietly under the radio. Generated live, so there are no audio files.
      </p>
    </section>
  );
}

// ---------------------------------------------------------------- popover

interface Props {
  placement: "below" | "above";
  variant: "header" | "bar";
}

export default function ToolsPopover({ placement, variant }: Props) {
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  const sleepEndsAt = useTimers((s) => s.sleepEndsAt);
  const alarm = useTimers((s) => s.alarm);
  const ambienceRunning = useAmbience((s) => s.running);
  const now = useNow(sleepEndsAt !== null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const anyActive = sleepEndsAt !== null || alarm !== null || ambienceRunning;

  const triggerCls =
    variant === "header"
      ? "inline-flex h-9 items-center gap-2 rounded-full border border-slate-200 bg-white px-3 text-sm font-medium hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-indigo-500"
      : "inline-flex items-center gap-1.5 rounded-full p-2 text-slate-500 hover:bg-slate-200/60 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-700/60 dark:hover:text-white";

  const panelCls =
    placement === "below"
      ? "absolute inset-x-3 top-full z-40 mt-2 sm:inset-x-auto sm:right-0 sm:w-80"
      : "absolute inset-x-3 bottom-full z-40 mb-2 sm:inset-x-auto sm:right-0 sm:w-80";

  return (
    <div ref={boxRef} className="sm:relative">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label="Sleep timer, alarm and ambience"
        title="Sleep timer, alarm and ambience"
        className={triggerCls}
      >
        <span className="relative">
          <Moon className="h-5 w-5" />
          {anyActive && (
            <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-slate-900" />
          )}
        </span>
        {sleepEndsAt !== null ? (
          <span className="font-mono text-xs tabular-nums">{formatCountdown(sleepEndsAt - now)}</span>
        ) : (
          variant === "header" && <span className="hidden md:inline">Sleep &amp; ambience</span>
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Sleep timer, alarm and ambience"
          className={`${panelCls} max-h-[70vh] space-y-5 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-4 text-sm text-slate-900 shadow-xl dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100`}
        >
          <SleepSection />
          <AlarmSection />
          <AmbienceSection />
        </div>
      )}
    </div>
  );
}

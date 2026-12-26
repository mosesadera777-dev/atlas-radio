"use client";

import { useMemo, useRef, useState, useSyncExternalStore } from "react";
import { MoonStar } from "lucide-react";
import type { Station } from "@/types/station";
import { useTimers } from "@/store/timers";
import { usePlayer } from "@/store/player";
import { useLibrary } from "@/store/library";
import { AMBIENCE_IDS, AMBIENCE_META, useAmbience } from "@/store/ambience";
import { armAlarm, cancelAlarm, cancelSleepTimer, startSleepTimer } from "@/lib/timers";
import { setAmbienceLevel, toggleAmbience } from "@/lib/ambience";
import { radioFadeSupported } from "@/lib/audio-engine";
import { useDismiss } from "@/lib/use-dismiss";
import { useNow } from "@/lib/use-now";

// ---------------------------------------------------------------- helpers

const pad = (n: number) => String(n).padStart(2, "0");

function formatCountdown(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
}

function formatAlarmTime(at: number): string {
  return new Date(at).toLocaleString([], { weekday: "short", hour: "2-digit", minute: "2-digit" });
}

/** The next time the clock will show HH:MM (today if still ahead, else tomorrow). */
function nextOccurrence(value: string): number {
  const [h, m] = value.split(":").map(Number);
  const d = new Date();
  d.setHours(h || 0, m || 0, 0, 0);
  if (d.getTime() <= Date.now() + 1000) d.setDate(d.getDate() + 1);
  return d.getTime();
}

/** Time left on the sleep timer. The shared clock lags by up to two seconds, so right after the start this would be more than was set. */
function useSleepLeft(): string | null {
  const endsAt = useTimers((s) => s.sleepEndsAt);
  const total = useTimers((s) => s.sleepTotalMs);
  const now = useNow(endsAt !== null);
  return endsAt !== null && total !== null && now > 0 ? formatCountdown(Math.min(total, endsAt - now)) : null;
}

const noSubscription = () => () => {};
const title = "font-semibold";
const note = "mt-2 text-sm leading-snug text-muted";

// ---------------------------------------------------------------- sections

function SleepSection() {
  const running = useTimers((s) => s.sleepEndsAt !== null);
  const left = useSleepLeft();
  const fadeOk = useSyncExternalStore(noSubscription, radioFadeSupported, () => true);

  return (
    <section>
      <h3 className={title}>Sleep timer</h3>
      {!running ? (
        <>
          <div className="mt-2 grid grid-cols-3 gap-1.5">
            {[15, 30, 60].map((min) => (
              <button key={min} type="button" className="key px-2" onClick={() => startSleepTimer(min)}>
                {min} min
              </button>
            ))}
          </div>
          <p className={note}>
            {fadeOk
              ? "The volume fades over the last minute, then the radio stops."
              : "This device can’t fade the radio, so it stops at the end. Ambience still fades."}
          </p>
        </>
      ) : (
        <div className="mt-2 flex items-center justify-between gap-3">
          <p>
            Stopping in <span className="readout text-base">{left ?? "…"}</span>
          </p>
          <button type="button" className="key" onClick={cancelSleepTimer}>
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
      <h3 className={title}>Wake-up alarm</h3>
      {alarm ? (
        <div className="mt-2">
          <p>
            Rings {formatAlarmTime(alarm.at)}
            {now > 0 && (
              <>
                , in <span className="readout">{formatCountdown(alarm.at - now)}</span>
              </>
            )}
          </p>
          {alarm.station && <p className="truncate text-muted">{alarm.station.name.trim()}</p>}
          <button type="button" className="key mt-2" onClick={cancelAlarm}>
            Cancel alarm
          </button>
        </div>
      ) : (
        <div className="mt-2 space-y-2">
          <div className="grid grid-cols-[max-content_minmax(0,1fr)] gap-1.5">
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              aria-label="Alarm time"
              className="field w-auto"
            />
            <select
              value={chosen?.stationuuid ?? ""}
              onChange={(e) => setPick(e.target.value)}
              disabled={candidates.length === 0}
              aria-label="Alarm station"
              className="field"
            >
              {candidates.length === 0 && <option value="">Play a station first</option>}
              {candidates.map((s) => (
                <option key={s.stationuuid} value={s.stationuuid}>
                  {s.name.trim()}
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            className="key w-full"
            disabled={!chosen || !time}
            onClick={() => chosen && armAlarm(nextOccurrence(time), chosen)}
          >
            Set alarm
          </button>
        </div>
      )}
      <p className={note}>
        Keep this tab open and the device awake: a web page can’t wake a sleeping phone. Play a station once first, so
        the browser allows sound.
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
        <h3 className={title}>Ambience mixer</h3>
        <button type="button" className={`key ${running ? "key-on" : ""}`} aria-pressed={running} onClick={toggleAmbience}>
          {running ? "Stop" : "Start"}
        </button>
      </div>
      <div className="mt-2">
        {AMBIENCE_IDS.map((id) => {
          const { label, Icon } = AMBIENCE_META[id];
          return (
            <label key={id} className="flex items-center gap-3 py-1">
              <Icon className="size-[1.1rem] shrink-0 text-muted" aria-hidden="true" />
              <span className="w-28 shrink-0">{label}</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={levels[id]}
                onChange={(e) => setAmbienceLevel(id, parseFloat(e.target.value))}
                aria-label={`${label} level`}
                className="range min-w-0 flex-1"
              />
            </label>
          );
        })}
      </div>
      <p className={note}>Mixed quietly under the radio and generated live on your device.</p>
    </section>
  );
}

// ---------------------------------------------------------------- popover

/** Sleep timer, alarm and ambience. "below" for the header, "above" for the player. */
export default function ToolsPopover({ placement }: { placement: "below" | "above" }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useDismiss(open, () => setOpen(false), box);

  const asleepSoon = useTimers((s) => s.sleepEndsAt !== null);
  const left = useSleepLeft();
  const alarm = useTimers((s) => s.alarm);
  const ambienceRunning = useAmbience((s) => s.running);
  const anyActive = asleepSoon || alarm !== null || ambienceRunning;

  return (
    <div ref={box} className="sm:relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label="Sleep timer, alarm and ambience"
        title="Sleep timer, alarm and ambience"
        className={
          placement === "below" ? `key ${asleepSoon ? "" : "key-square"}` : `key-flat ${asleepSoon ? "w-auto gap-1.5 px-2" : ""}`
        }
      >
        <span className="relative">
          <MoonStar className="size-[1.15rem]" aria-hidden="true" />
          {anyActive && <span className="lamp lamp-on absolute -right-1 -top-1" />}
        </span>
        {left && <span className="readout text-xs">{left}</span>}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Sleep timer, alarm and ambience"
          className={`panel rise absolute inset-x-3 z-40 max-h-[70dvh] space-y-6 overflow-y-auto p-4 text-[0.95rem] text-ink shadow-xl sm:inset-x-auto sm:right-0 sm:w-[21rem] ${
            placement === "below" ? "top-full mt-2" : "bottom-full mb-2"
          }`}
        >
          <SleepSection />
          <AlarmSection />
          <AmbienceSection />
        </div>
      )}
    </div>
  );
}

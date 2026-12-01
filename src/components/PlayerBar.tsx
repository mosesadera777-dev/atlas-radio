"use client";

import { useEffect } from "react";
import {
  Loader2,
  Pause,
  Play,
  RefreshCw,
  Volume1,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { usePlayer, type PlayerStatus } from "@/store/player";
import {
  MAX_RETRIES,
  initEngine,
  setVolume,
  stopPlayback,
  togglePlay,
} from "@/lib/audio-engine";
import { flagEmoji } from "@/lib/radio-api";
import StationLogo from "./StationLogo";

function statusText(status: PlayerStatus, attempt: number): string {
  switch (status) {
    case "loading":
      return "Connecting…";
    case "playing":
      return "Live";
    case "paused":
      return "Paused";
    case "reconnecting":
      return `Reconnecting… (${attempt}/${MAX_RETRIES})`;
    case "error":
      return "Station offline. Tap to retry or pick another.";
    default:
      return "";
  }
}

export default function PlayerBar() {
  const current = usePlayer((s) => s.current);
  const status = usePlayer((s) => s.status);
  const attempt = usePlayer((s) => s.attempt);
  const volume = usePlayer((s) => s.volume);

  useEffect(() => {
    initEngine();
  }, []);

  if (!current) return null;

  const busy = status === "loading" || status === "reconnecting";
  const VolumeIcon = volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2;

  return (
    <div
      role="region"
      aria-label="Audio player"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-white/30 bg-white/70 backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/70"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
        <StationLogo
          key={current.stationuuid}
          name={current.name}
          favicon={current.favicon}
          homepage={current.homepage}
          size={48}
        />

        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold">{current.name.trim()}</p>
          <p
            aria-live="polite"
            className={`truncate text-sm ${
              status === "error"
                ? "text-red-500"
                : status === "playing"
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "text-slate-500 dark:text-slate-400"
            }`}
          >
            {current.countrycode && (
              <span className="mr-1">{flagEmoji(current.countrycode)}</span>
            )}
            {status === "playing" && "● "}
            {statusText(status, attempt)}
          </p>
        </div>

        {/* Animated bars: purely visual, they move only while playing */}
        <div className="hidden h-6 items-end gap-0.5 sm:flex" aria-hidden="true">
          {[0, 0.2, 0.4, 0.1, 0.3].map((delay, i) => (
            <span
              key={i}
              className={`eq-bar h-full w-1 rounded-full bg-indigo-500 ${
                status === "playing" ? "playing" : ""
              }`}
              style={{ animationDelay: `${delay}s` }}
            />
          ))}
        </div>

        <button
          onClick={togglePlay}
          aria-label={status === "playing" ? "Pause" : "Play"}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-white shadow hover:bg-indigo-500"
        >
          {busy ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : status === "playing" ? (
            <Pause className="h-5 w-5" fill="currentColor" />
          ) : status === "error" ? (
            <RefreshCw className="h-5 w-5" />
          ) : (
            <Play className="h-5 w-5 translate-x-px" fill="currentColor" />
          )}
        </button>

        <div className="hidden items-center gap-2 sm:flex">
          <button
            onClick={() => setVolume(volume === 0 ? 0.8 : 0)}
            aria-label={volume === 0 ? "Unmute" : "Mute"}
            className="text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
          >
            <VolumeIcon className="h-5 w-5" />
          </button>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={volume}
            onChange={(e) => setVolume(parseFloat(e.target.value))}
            aria-label="Volume"
            className="w-24 accent-indigo-500"
          />
        </div>

        <button
          onClick={stopPlayback}
          aria-label="Close player"
          className="rounded-full p-2 text-slate-400 hover:bg-slate-200/60 hover:text-slate-900 dark:hover:bg-slate-700/60 dark:hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}

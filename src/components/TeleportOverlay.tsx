"use client";

import { useRef } from "react";
import { Globe } from "lucide-react";
import { useTeleportUi, type TeleportPhase } from "@/store/teleport";
import { flagEmoji } from "@/lib/radio-api";
import { describeLocalTime, getClock } from "@/lib/cultural-context";

export default function TeleportOverlay() {
  const phase = useTeleportUi((s) => s.phase);
  const dest = useTeleportUi((s) => s.destination);

  // Remember the last visible phase so the content stays put while fading out.
  const lastShown = useRef<TeleportPhase>("warping");
  if (phase !== "idle") lastShown.current = phase;
  const shown = phase !== "idle" ? phase : lastShown.current;

  const clock = dest?.countrycode ? getClock(dest.countrycode) : null;
  const local = clock ? describeLocalTime(clock.timeZone) : null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-hidden={phase === "idle"}
      className={`fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 px-6 text-center text-white backdrop-blur-md transition-opacity duration-500 ${
        phase === "idle" ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      {shown === "warping" && (
        <div className="flex flex-col items-center">
          <div className="relative flex h-40 w-40 items-center justify-center">
            {[0, 0.5, 1].map((delay) => (
              <span
                key={delay}
                className="warp-ring absolute h-24 w-24 rounded-full border-2 border-indigo-400"
                style={{ animationDelay: `${delay}s` }}
              />
            ))}
            <Globe
              className="relative h-16 w-16 animate-spin text-indigo-300"
              style={{ animationDuration: "3s" }}
            />
          </div>
          <p className="mt-6 text-2xl font-bold">Teleporting…</p>
          <p className="mt-1 text-sm text-slate-300">Scanning the planet for a signal</p>
        </div>
      )}

      {shown === "arrived" && dest && (
        <div className="flex max-w-md flex-col items-center">
          <span className="pop-in text-8xl leading-none" aria-hidden="true">
            {dest.countrycode ? flagEmoji(dest.countrycode) : "🌍"}
          </span>
          <p className="mt-6 text-sm uppercase tracking-widest text-indigo-300">Arrived in</p>
          <p className="mt-1 text-3xl font-bold">{dest.country || "somewhere on Earth"}</p>
          <p className="mt-3 truncate text-lg text-slate-200">{dest.name.trim()}</p>
          {clock && local && (
            <p className="mt-4 text-sm text-slate-300">
              {local.vibe.emoji} {local.time} in {clock.capital} · {local.vibe.label}
            </p>
          )}
        </div>
      )}

      {shown === "failed" && (
        <div className="flex flex-col items-center">
          <span className="text-6xl" aria-hidden="true">
            📡
          </span>
          <p className="mt-4 text-2xl font-bold">No signal found</p>
          <p className="mt-1 text-sm text-slate-300">
            Check your connection and try teleporting again.
          </p>
        </div>
      )}
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { describeLocalTime, getClock } from "@/lib/cultural-context";
import { flagEmoji } from "@/lib/radio-api";

interface Props {
  code: string; // ISO country code
  label: string; // e.g. "Exploring" or "Tuned in to"
}

function regionName(code: string): string {
  try {
    return new Intl.DisplayNames(["en"], { type: "region" }).of(code.toUpperCase()) ?? code;
  } catch {
    return code.toUpperCase();
  }
}

export default function CulturalBanner({ code, label }: Props) {
  const clock = getClock(code);
  const [now, setNow] = useState<Date | null>(null);

  // Start the clock in the browser only, so server and browser renders match.
  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 5000);
    return () => clearInterval(id);
  }, []);

  if (!clock || !now) return null;
  const local = describeLocalTime(clock.timeZone, now);
  if (!local) return null;

  const { vibe } = local;

  return (
    <section
      aria-label={`Local time in ${clock.capital}`}
      className="mt-6 overflow-hidden rounded-2xl p-4 text-white shadow-sm sm:p-5"
      style={{ backgroundImage: `linear-gradient(135deg, ${vibe.from}, ${vibe.to})` }}
    >
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <div className="flex items-center gap-3">
          <span className="text-4xl leading-none" aria-hidden="true">
            {vibe.emoji}
          </span>
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-white/80">
              {label} {flagEmoji(code)} {regionName(code)}
            </p>
            <p className="text-xl font-bold leading-tight">{vibe.label}</p>
          </div>
        </div>

        <div className="ml-auto text-right">
          <p className="font-mono text-3xl font-semibold tabular-nums leading-none">
            {local.time}
          </p>
          <p className="mt-1 text-xs text-white/80">
            {local.dayLabel} in {clock.capital} · {local.offsetText}
          </p>
        </div>
      </div>

      <p className="mt-3 text-sm text-white/90">{vibe.tagline}</p>
    </section>
  );
}

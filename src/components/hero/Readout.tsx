"use client";

import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, Loader2, Pause, Play } from "lucide-react";
import FitLine from "@/components/FitLine";
import LocalTime, { LocalOffset } from "@/components/LocalTime";
import { getCountry, inSentence } from "@/lib/countries";
import { count, formatPosition } from "@/lib/format";
import { usePlayer } from "@/store/player";

/** The window above the dial: where the needle stands, and the keys to tune in. */
export default function Readout({
  code,
  stations,
  finding,
  problem,
  onStep,
  onTune,
}: {
  code: string;
  stations: number;
  finding: boolean;
  problem: string | null;
  onStep: (direction: 1 | -1) => void;
  onTune: () => void;
}) {
  const country = getCountry(code);
  const current = usePlayer((s) => (s.current?.countrycode?.toUpperCase() === code ? s.current : null));
  const status = usePlayer((s) => s.status);
  if (!country) return null;

  const busy = finding || (current !== null && (status === "loading" || status === "reconnecting"));
  const playing = current !== null && status === "playing";

  return (
    <div className="receiver-readout">
      <div className="flex min-w-0 items-center gap-4 max-lg:justify-between lg:flex-row-reverse lg:justify-end lg:gap-6">
        <div className="min-w-0">
          {/* the padding gives letters such as g and y room, which the cut-off edge would shorten */}
          <p className="display -mb-[0.14em] truncate pb-[0.14em] text-[1.9rem] sm:text-4xl xl:text-[2.75rem]">{country.capital.replace("'", "’")}</p>
          <p className="mt-1.5 text-[0.95rem] text-muted">
            <FitLine rest={<LocalOffset timeZone={country.timeZone} />}>
              <span className="text-ink">{country.name}</span>, <LocalTime timeZone={country.timeZone} />
            </FitLine>
          </p>
        </div>
        <div className="flex shrink-0 gap-1.5">
          <button type="button" className="key key-square" onClick={() => onStep(-1)} aria-label="Turn the dial west">
            <ChevronLeft className="size-5" aria-hidden="true" />
          </button>
          <button type="button" className="key key-square" onClick={() => onStep(1)} aria-label="Turn the dial east">
            <ChevronRight className="size-5" aria-hidden="true" />
          </button>
        </div>
      </div>
      <div className="flex min-w-0 items-center gap-4">
        <button type="button" className="key min-h-12 min-w-32 text-base" onClick={onTune} disabled={stations === 0 && !current}>
          {busy ? (
            <Loader2 className="size-5 animate-spin" aria-hidden="true" />
          ) : playing ? (
            <Pause className="size-5" fill="currentColor" aria-hidden="true" />
          ) : (
            <Play className="size-5" fill="currentColor" aria-hidden="true" />
          )}
          {playing ? "Pause" : busy ? "Tuning in" : "Tune in"}
        </button>
        <div className="min-w-0 text-[0.95rem] leading-snug">
          {problem ? (
            <p>{problem}</p>
          ) : (
            <>
              <p className="flex items-center gap-2 text-muted">
                {playing && <span className="lamp lamp-on" aria-hidden="true" />}
                <span className={current ? "truncate text-ink" : "readout truncate"}>
                  {current ? current.name : formatPosition(country.lat, country.lon)}
                </span>
              </p>
              <Link href={`/country/${country.slug}`} className="link inline-flex items-center gap-1.5">
                {stations > 0 ? `${count(stations, "station")} in ${inSentence(country)}` : `Read about ${inSentence(country)}`}
                <ArrowRight className="size-3.5 shrink-0" aria-hidden="true" />
              </Link>
            </>
          )}
        </div>
      </div>
      <span className="needle max-lg:hidden" aria-hidden="true" />
    </div>
  );
}

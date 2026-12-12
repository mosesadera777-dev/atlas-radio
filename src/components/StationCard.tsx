"use client";

import { Loader2, Pause, Play } from "lucide-react";
import type { Station } from "@/types/station";
import { flagEmoji } from "@/lib/radio-api";
import { usePlayer } from "@/store/player";
import { playStation, togglePlay } from "@/lib/audio-engine";
import StationLogo from "./StationLogo";
import FavoriteButton from "./FavoriteButton";
import EmbedButton from "./EmbedButton";

export default function StationCard({ station }: { station: Station }) {
  // null for every card except the one that is currently loaded
  const myStatus = usePlayer((s) =>
    s.current?.stationuuid === station.stationuuid ? s.status : null
  );

  const isCurrent = myStatus !== null;
  const busy = myStatus === "loading" || myStatus === "reconnecting";
  const playing = myStatus === "playing";

  const tags = station.tags
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean)
    .slice(0, 3);

  const quality = [station.codec, station.bitrate ? `${station.bitrate}k` : ""]
    .filter(Boolean)
    .join(" · ");

  function onPlayClick() {
    if (isCurrent && myStatus !== "error") togglePlay();
    else playStation(station);
  }

  return (
    <article
      className={`flex items-center gap-2 rounded-2xl border bg-white p-3 transition-shadow hover:shadow-md dark:bg-slate-900 ${
        isCurrent
          ? "border-indigo-500 ring-1 ring-indigo-500"
          : "border-slate-200 dark:border-slate-800"
      }`}
    >
      <StationLogo
        name={station.name}
        favicon={station.favicon}
        homepage={station.homepage}
      />

      <div className="min-w-0 flex-1 pl-1">
        <h3 className="truncate font-semibold">{station.name.trim()}</h3>
        <p className="truncate text-sm text-slate-500 dark:text-slate-400">
          {station.countrycode && (
            <span className="mr-1">{flagEmoji(station.countrycode)}</span>
          )}
          {station.country}
          {quality && <span className="text-slate-400"> · {quality}</span>}
        </p>
        {tags.length > 0 && (
          <div className="mt-1.5 flex flex-wrap gap-1">
            {tags.map((t) => (
              <span
                key={t}
                className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px] text-slate-600 dark:bg-slate-800 dark:text-slate-300"
              >
                {t}
              </span>
            ))}
          </div>
        )}
      </div>

      <FavoriteButton station={station} />
      <EmbedButton station={station} />

      <button
        onClick={onPlayClick}
        disabled={!station.url_resolved}
        aria-label={`${playing ? "Pause" : "Play"} ${station.name}`}
        className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-white hover:bg-indigo-500 disabled:opacity-40"
      >
        {busy ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : playing ? (
          <Pause className="h-4 w-4" fill="currentColor" />
        ) : (
          <Play className="h-4 w-4 translate-x-px" fill="currentColor" />
        )}
      </button>
    </article>
  );
}

"use client";

import Link from "next/link";
import { Loader2, Pause, Play } from "lucide-react";
import type { Station } from "@/types/station";
import { usePlayer } from "@/store/player";
import { useNowPlaying } from "@/store/now-playing";
import { playStation, togglePlay } from "@/lib/audio-engine";
import { LIVE_FALLBACK } from "@/types/now-playing";
import { stationPlace, stationQuality } from "@/lib/station-text";
import { stationTags, tagLabel } from "@/lib/tags";
import CountryPlate from "./CountryPlate";
import EmbedButton from "./EmbedButton";
import FavoriteButton from "./FavoriteButton";
import TrackArt from "./player/TrackArt";

/** One preset on the receiver: press the key to tune in, press the name to read about the station. */
export default function StationCard({
  station,
  headingLevel = 3,
  note,
}: {
  station: Station;
  headingLevel?: 2 | 3;
  /** A sentence on why it is worth hearing. */
  note?: string;
}) {
  // null for every card except the one that is currently loaded
  const status = usePlayer((s) => (s.current?.stationuuid === station.stationuuid ? s.status : null));
  const track = useNowPlaying((s) => (s.stationuuid === station.stationuuid ? s.track : null));

  const active = status !== null;
  const busy = status === "loading" || status === "reconnecting";
  const playing = status === "playing";
  const name = station.name.trim();
  const tags = stationTags(station).slice(0, 2).map(tagLabel);
  const Heading = `h${headingLevel}` as const;

  return (
    <article
      data-reveal
      className={`panel relative flex min-w-0 flex-col gap-3 p-3 transition-colors ${
        active ? "border-line-strong bg-raised" : "hover:border-line-strong"
      }`}
    >
      {active && <span aria-hidden="true" className="absolute inset-y-2 left-0 w-[3px] rounded-r-sm bg-needle" />}
      <div className="flex min-w-0 items-center gap-3">
        <TrackArt station={station} artwork={playing ? (track?.artwork ?? null) : null} size={56} />
        <div className="min-w-0 flex-1">
          <Heading className="truncate font-semibold leading-snug">
            {station.slug ? (
              <Link href={`/station/${station.slug}`} prefetch={false} className="hover:underline">
                {name}
              </Link>
            ) : (
              name
            )}
          </Heading>
          <p className="mt-0.5 flex min-w-0 items-center gap-2 text-sm text-muted">
            {station.countrycode && <CountryPlate code={station.countrycode} />}
            <span className="truncate">{stationPlace(station)}</span>
          </p>
        </div>
        <button
          type="button"
          onClick={() => (active && status !== "error" ? togglePlay() : playStation(station))}
          disabled={!station.url_resolved}
          aria-label={`${playing || busy ? "Pause" : "Play"} ${name}`}
          className={`key size-12 shrink-0 rounded-full p-0 ${active ? "key-on" : ""}`}
        >
          {busy ? (
            <Loader2 className="size-5 animate-spin" aria-hidden="true" />
          ) : playing ? (
            <Pause className="size-5" fill="currentColor" aria-hidden="true" />
          ) : (
            <Play className="size-5 translate-x-px" fill="currentColor" aria-hidden="true" />
          )}
        </button>
      </div>

      {note && <p className="flex-1 text-[0.95rem] leading-snug">{note}</p>}

      <div className="flex min-w-0 items-center gap-2 border-t border-line pt-1.5 text-sm text-muted">
        {active ? (
          <p className="flex min-w-0 flex-1 items-center gap-2 text-ink" aria-live="polite">
            <span
              aria-hidden="true"
              className={`lamp ${playing ? "lamp-on" : busy ? "lamp-busy" : status === "error" ? "lamp-error" : ""}`}
            />
            <span className="truncate">
              {playing
                ? (track?.raw ?? LIVE_FALLBACK)
                : busy
                  ? "Connecting"
                  : status === "error"
                    ? "Offline right now"
                    : "Paused"}
            </span>
          </p>
        ) : (
          <p className="min-w-0 flex-1 truncate capitalize">{tags.join(", ")}</p>
        )}
        {!active && <span className="readout shrink-0 text-xs">{stationQuality(station)}</span>}
        <span className="-mr-1 flex shrink-0">
          <EmbedButton station={station} />
          <FavoriteButton station={station} />
        </span>
      </div>
    </article>
  );
}

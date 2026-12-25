"use client";

import { ExternalLink, Loader2, Pause, Play } from "lucide-react";
import { playStation, togglePlay } from "@/lib/audio-engine";
import { stationPlace } from "@/lib/station-text";
import { useNowPlaying } from "@/store/now-playing";
import { usePlayer } from "@/store/player";
import { LIVE_FALLBACK } from "@/types/now-playing";
import type { Station } from "@/types/station";
import EmbedButton from "./EmbedButton";
import FavoriteButton from "./FavoriteButton";
import TrackArt from "./player/TrackArt";

/** The front of the station's page: its name, what is on air, and one large key to tune in. */
export default function StationPanel({ station }: { station: Station }) {
  const status = usePlayer((s) => (s.current?.stationuuid === station.stationuuid ? s.status : null));
  const track = useNowPlaying((s) => (s.stationuuid === station.stationuuid ? s.track : null));

  const busy = status === "loading" || status === "reconnecting";
  const playing = status === "playing";
  const on = playing || busy;
  const song = playing ? track : null;

  return (
    <div className="panel p-5 sm:p-8">
      <div className="flex flex-wrap items-center gap-5 sm:flex-nowrap sm:gap-8">
        <TrackArt station={station} artwork={song?.artwork ?? null} size={112} />
        <div className="min-w-0 flex-1 basis-60">
          {/* Several countries have a "Kiss FM", so the place belongs to the heading. */}
          <h1 className="display break-words text-3xl sm:text-5xl">
            {station.name}
            <span className="sr-only">, </span>
            <span className="mt-2 block font-sans text-lg font-normal leading-normal tracking-normal text-muted">{stationPlace(station)}</span>
          </h1>
        </div>
      </div>

      <div className="mt-6 flex min-h-14 items-center gap-3 border-y border-line py-3" aria-live="polite">
        <span
          aria-hidden="true"
          className={`lamp ${playing ? "lamp-on" : busy ? "lamp-busy" : status === "error" ? "lamp-error" : ""}`}
        />
        <p className="min-w-0 leading-snug">
          {song ? (
            <>
              <span className="font-semibold">{song.title ?? song.raw}</span>
              {song.artist && <span className="text-muted"> by {song.artist}</span>}
              {song.album && <span className="text-muted">, from {song.album}</span>}
            </>
          ) : (
            <span className={playing ? "" : "text-muted"}>
              {playing
                ? LIVE_FALLBACK
                : busy
                  ? "Connecting to the station"
                  : status === "error"
                    ? "The station isn’t answering. Try again in a little while."
                    : "Press listen to tune in. If the station names its songs, the title and cover appear here."}
            </span>
          )}
        </p>
      </div>

      <div className="mt-6 flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={() => (status !== null && status !== "error" ? togglePlay() : playStation(station))}
          className="key key-main min-h-12 min-w-40 px-6 text-base"
        >
          {busy ? (
            <Loader2 className="size-5 animate-spin" aria-hidden="true" />
          ) : playing ? (
            <Pause className="size-5" fill="currentColor" aria-hidden="true" />
          ) : (
            <Play className="size-5" fill="currentColor" aria-hidden="true" />
          )}
          {on ? "Pause" : "Listen live"}
        </button>
        <FavoriteButton station={station} className="key min-h-12 w-12 px-0" />
        <EmbedButton station={station} label="Embed" />
        {station.homepage && (
          <a href={station.homepage} target="_blank" rel="noopener nofollow" className="key min-h-12">
            <ExternalLink className="size-4" aria-hidden="true" />
            Station website
          </a>
        )}
      </div>
    </div>
  );
}

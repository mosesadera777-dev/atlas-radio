"use client";

import { useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import {
  Bookmark,
  ChevronDown,
  ChevronUp,
  Loader2,
  Pause,
  Play,
  RefreshCw,
  SkipBack,
  SkipForward,
  Volume1,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { MAX_RETRIES, playAdjacent, setVolume, stopPlayback, togglePlay } from "@/lib/audio-engine";
import { gsap, motionAllowed, useGSAP } from "@/lib/motion";
import { useLibrary } from "@/store/library";
import { useNowPlaying } from "@/store/now-playing";
import { usePlayer, type PlayerStatus } from "@/store/player";
import { useSavedTracks } from "@/store/saved-tracks";
import { LIVE_FALLBACK } from "@/types/now-playing";
import { CaptionsButton, CaptionsPanel } from "@/components/Captions";
import FavoriteButton from "@/components/FavoriteButton";
import FitLine from "@/components/FitLine";
import ToolsPopover from "@/components/ToolsPopover";
import { SavedTracksButton } from "./SavedTracks";
import SongLinks from "./SongLinks";
import TrackArt from "./TrackArt";
import TuningEye from "./TuningEye";
import VolumeKnob from "./VolumeKnob";

const LAMP: Record<PlayerStatus, string> = {
  idle: "",
  paused: "",
  loading: "lamp-busy",
  reconnecting: "lamp-busy",
  playing: "lamp-on",
  error: "lamp-error",
};

const [LIVE, ON_AIR] = LIVE_FALLBACK.split(/(?= — )/);

function statusText(status: PlayerStatus, attempt: number): ReactNode {
  switch (status) {
    case "loading":
      return "Connecting";
    case "reconnecting":
      return `Signal lost. Reconnecting, try ${attempt} of ${MAX_RETRIES}`;
    case "paused":
      return "Paused";
    case "error":
      return "Station offline. Retry, or pick another one.";
    default:
      return <FitLine rest={ON_AIR}>{LIVE}</FitLine>;
  }
}

/** The receiver at the bottom of the screen: what is on, and every control for it. */
export default function Bar() {
  const current = usePlayer((s) => s.current)!;
  const status = usePlayer((s) => s.status);
  const attempt = usePlayer((s) => s.attempt);
  const volume = usePlayer((s) => s.volume);
  const canSkip = useLibrary((s) => s.favorites.length > 1 || s.recents.length > 1);
  const answer = useNowPlaying((s) => (s.stationuuid === current.stationuuid ? s.track : null));
  const [expanded, setExpanded] = useState(false);

  const track = status === "playing" ? answer : null;
  const saved = useSavedTracks((s) => !!track?.raw && s.tracks.some((t) => t.title === track.raw));

  const bar = useRef<HTMLDivElement>(null);
  const face = useRef<HTMLDivElement>(null);

  // The receiver rises into place once, when the first station starts.
  useGSAP(
    () => {
      if (motionAllowed()) gsap.from(bar.current, { yPercent: 110, duration: 0.55, clearProps: "transform" });
    },
    { scope: bar }
  );

  // A new station or song slides in like a dial moving to the next name. The end
  // state is spelled out, because a song often arrives while the station is still moving.
  useGSAP(
    () => {
      if (!motionAllowed() || !face.current) return;
      gsap.fromTo(
        face.current.children,
        { x: 18, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.4, stagger: 0.05, overwrite: true, clearProps: "transform,opacity" }
      );
    },
    { dependencies: [current.stationuuid, track?.raw], scope: face }
  );

  const busy = status === "loading" || status === "reconnecting";
  const playing = status === "playing";
  const name = current.name.trim();
  const headline = track ? (track.title ?? track.raw) : name;
  const VolumeIcon = volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2;

  const extras = (
    <>
      <button
        type="button"
        className="key-flat"
        disabled={!track?.raw && !saved}
        aria-pressed={saved}
        aria-label={saved ? "Remove this song from saved songs" : "Save this song"}
        title={track ? (saved ? "Saved" : "Save this song") : "Nothing to save: the station sends no song titles"}
        onClick={() =>
          track?.raw &&
          useSavedTracks.getState().toggle({ title: track.raw, stationName: name, artwork: track.artwork ?? undefined })
        }
      >
        <Bookmark
          className={`size-[1.15rem] ${saved ? "text-needle" : ""} ${track ? "" : "opacity-45"}`}
          fill={saved ? "currentColor" : "none"}
          aria-hidden="true"
        />
      </button>
      <SongLinks title={track?.raw ?? null} link={track?.link ?? null} />
      <SavedTracksButton />
      <FavoriteButton station={current} />
      <CaptionsButton />
      <ToolsPopover placement="above" />
    </>
  );

  const skip = (dir: 1 | -1) => (
    <button
      type="button"
      onClick={() => playAdjacent(dir)}
      disabled={!canSkip}
      aria-label={dir === 1 ? "Next saved station" : "Previous saved station"}
      title={canSkip ? undefined : "Add favorites to skip between them"}
      className="key-flat disabled:opacity-35"
    >
      {dir === 1 ? <SkipForward className="size-5" aria-hidden="true" /> : <SkipBack className="size-5" aria-hidden="true" />}
    </button>
  );

  return (
    <div
      ref={bar}
      role="region"
      aria-label="Radio player"
      className="player-bar fixed inset-x-0 bottom-0 z-40 border-t border-line-strong bg-surface pb-safe shadow-[0_-8px_24px_-16px_rgb(0_0_0/0.5)]"
    >
      <CaptionsPanel />

      {/* Second row on phones */}
      {expanded && (
        <div id="player-extras" className="flex items-center justify-between border-b border-line px-3 py-1.5 lg:hidden">
          {skip(-1)}
          {extras}
          {skip(1)}
        </div>
      )}

      <div className="shell flex items-center gap-3 py-2.5 lg:gap-5 lg:py-3">
        <div ref={face} className="flex min-w-0 flex-1 items-center gap-3">
          <TrackArt station={current} artwork={track?.artwork ?? null} size={52} />
          <div className="min-w-0 flex-1" aria-live="polite">
            <p className="truncate font-semibold leading-tight">
              {track || !current.slug ? (
                headline
              ) : (
                <Link href={`/station/${current.slug}`} className="hover:underline">
                  {headline}
                </Link>
              )}
            </p>
            <p className="mt-1 flex items-center gap-2 text-sm leading-tight text-muted">
              <span className={`lamp ${LAMP[status]}`} aria-hidden="true" />
              <span className="truncate">
                {track ? (track.artist ? `${track.artist}, on ${name}` : `On ${name}`) : statusText(status, attempt)}
              </span>
            </p>
          </div>
        </div>

        <span className="hidden sm:block">
          <TuningEye size={44} />
        </span>

        <div className="flex items-center gap-1">
          <span className="hidden lg:block">{skip(-1)}</span>
          <button
            type="button"
            onClick={togglePlay}
            aria-label={playing || busy ? "Pause" : status === "error" ? "Retry" : "Play"}
            className="key size-12 rounded-full p-0 lg:size-14"
          >
            {busy ? (
              <Loader2 className="size-5 animate-spin" aria-hidden="true" />
            ) : playing ? (
              <Pause className="size-5" fill="currentColor" aria-hidden="true" />
            ) : status === "error" ? (
              <RefreshCw className="size-5" aria-hidden="true" />
            ) : (
              <Play className="size-5 translate-x-px" fill="currentColor" aria-hidden="true" />
            )}
          </button>
          <span className="hidden lg:block">{skip(1)}</span>
        </div>

        <div className="hidden items-center lg:flex">{extras}</div>

        <div className="hidden items-center gap-1 lg:flex">
          <button
            type="button"
            onClick={() => setVolume(volume === 0 ? 0.8 : 0)}
            aria-label={volume === 0 ? "Unmute" : "Mute"}
            className="key-flat"
          >
            <VolumeIcon className="size-5" aria-hidden="true" />
          </button>
          <VolumeKnob />
        </div>

        <button
          type="button"
          onClick={() => setExpanded((e) => !e)}
          aria-expanded={expanded}
          aria-controls="player-extras"
          aria-label={expanded ? "Fewer controls" : "More controls"}
          className="key-flat -ml-2 lg:hidden"
        >
          {expanded ? <ChevronDown className="size-5" aria-hidden="true" /> : <ChevronUp className="size-5" aria-hidden="true" />}
        </button>
        <button
          type="button"
          onClick={stopPlayback}
          aria-label="Turn off the radio"
          title="Turn off the radio"
          className={`key-flat -ml-2 lg:ml-0 lg:inline-flex ${expanded ? "" : "max-lg:hidden"}`}
        >
          <X className="size-5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

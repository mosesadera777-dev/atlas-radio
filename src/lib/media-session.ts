import type { Station } from "@/types/station";
import { useNowPlaying } from "@/store/now-playing";
import { usePlayer } from "@/store/player";

interface Handlers {
  play: () => void;
  pause: () => void;
  stop: () => void;
  prev: () => void;
  next: () => void;
}

let started = false;

function artworkFor(station: Station, cover: string | null): MediaImage[] {
  if (cover) return [{ src: cover, sizes: "600x600" }];
  const favicon = (station.favicon ?? "").trim();
  const own = { src: "/icons/v2-icon-512.png", sizes: "512x512", type: "image/png" };
  return /^https?:\/\//i.test(favicon)
    ? [{ src: favicon.replace(/^http:\/\//i, "https://"), sizes: "256x256" }, own]
    : [own];
}

/** Lock screens show the song when the station names it, otherwise the station. */
function updateMetadata() {
  const ms = navigator.mediaSession;
  const station = usePlayer.getState().current;
  if (!station) {
    ms.metadata = null;
    return;
  }
  const { stationuuid, track } = useNowPlaying.getState();
  const song = stationuuid === station.stationuuid ? track : null;
  const name = station.name.trim();
  try {
    ms.metadata = new MediaMetadata({
      title: song?.title ?? name,
      artist: song ? (song.artist ?? name) : station.country || "Live radio",
      album: song ? name : "Atlas Radio",
      artwork: artworkFor(station, song?.artwork ?? null),
    });
  } catch {
    /* some browsers reject odd artwork values; the audio still plays */
  }
}

function updateState(status: string) {
  navigator.mediaSession.playbackState =
    status === "idle"
      ? "none"
      : status === "paused" || status === "error"
        ? "paused"
        : "playing";
}

/** Connects the lock screen / headphone / keyboard media keys to the player. */
export function initMediaSession(h: Handlers) {
  if (started) return;
  if (typeof navigator === "undefined" || !("mediaSession" in navigator)) return;
  started = true;

  const ms = navigator.mediaSession;
  const bind = (action: MediaSessionAction, fn: () => void) => {
    try {
      ms.setActionHandler(action, fn);
    } catch {
      /* this browser does not support that action */
    }
  };

  bind("play", h.play);
  bind("pause", h.pause);
  bind("stop", h.stop);
  bind("previoustrack", h.prev);
  bind("nexttrack", h.next);

  usePlayer.subscribe((state, prev) => {
    if (state.current !== prev.current) updateMetadata();
    if (state.status !== prev.status || state.current !== prev.current) {
      updateState(state.status);
    }
  });

  useNowPlaying.subscribe(updateMetadata);

  updateMetadata();
  updateState(usePlayer.getState().status);
}

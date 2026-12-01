import type { Station } from "@/types/station";
import { usePlayer } from "@/store/player";

interface Handlers {
  play: () => void;
  pause: () => void;
  stop: () => void;
  prev: () => void;
  next: () => void;
}

let started = false;

function artworkFor(station: Station): MediaImage[] {
  const out: MediaImage[] = [];

  const fav = (station.favicon ?? "").trim();
  if (/^https?:\/\//i.test(fav)) {
    out.push({ src: fav.replace(/^http:\/\//i, "https://"), sizes: "256x256" });
  }

  try {
    const host = new URL(station.homepage).hostname;
    if (host) {
      out.push({
        src: `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=256`,
        sizes: "256x256",
      });
    }
  } catch {
    /* no valid homepage */
  }

  return out;
}

function updateMetadata(station: Station | null) {
  const ms = navigator.mediaSession;
  if (!station) {
    ms.metadata = null;
    return;
  }
  try {
    ms.metadata = new MediaMetadata({
      title: station.name.trim(),
      artist: station.country || "Live radio",
      album: "Atlas Radio",
      artwork: artworkFor(station),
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
    if (state.current !== prev.current) updateMetadata(state.current);
    if (state.status !== prev.status || state.current !== prev.current) {
      updateState(state.status);
    }
  });

  const s = usePlayer.getState();
  updateMetadata(s.current);
  updateState(s.status);
}

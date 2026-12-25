"use client";

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import type Hls from "hls.js";
import { Loader2, Pause, Play, Volume2, VolumeX } from "lucide-react";
import { claimsHls, isHlsAddress, prefersOwnHls } from "@/lib/hls";
import { LogoMark } from "./brand/Logo";
import StationLogo from "./StationLogo";

function safeHttpUrl(value: string): string {
  try {
    const u = new URL(value);
    return u.protocol === "http:" || u.protocol === "https:" ? value : "";
  } catch {
    return "";
  }
}

/** Points the audio element at a stream. hls.js is loaded only for stations that need it. */
async function connect(audio: HTMLAudioElement, stream: string, onFatal: () => void): Promise<Hls | null> {
  const HlsLib = isHlsAddress(stream) && !prefersOwnHls(audio) ? (await import("hls.js")).default : null;
  if (!HlsLib || (!HlsLib.isSupported() && claimsHls(audio))) {
    audio.src = stream;
    return null;
  }
  const hls = new HlsLib();
  hls.on(HlsLib.Events.ERROR, (_event, data) => {
    if (!data.fatal) return;
    hls.destroy();
    if (data.type !== HlsLib.ErrorTypes.NETWORK_ERROR || !claimsHls(audio)) return onFatal();
    // Some servers do not let scripts read their playlists. The browser's own player may still manage.
    audio.src = stream;
    audio.play().catch((e: DOMException) => {
      if (e.name !== "AbortError") onFatal();
    });
  });
  hls.loadSource(stream);
  hls.attachMedia(audio);
  return hls;
}

export default function EmbedPlayer() {
  const params = useSearchParams();
  const name = params.get("name") || "Atlas Radio Live";
  const stream = safeHttpUrl(params.get("stream") || "");
  const country = params.get("country") || "";
  const favicon = safeHttpUrl(params.get("favicon") || "");

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const hlsRef = useRef<Hls | null>(null);
  const turn = useRef(0); // number of the newest press, so that an older one cannot start the sound
  const [status, setStatus] = useState<"idle" | "loading" | "playing" | "error">("idle");
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    const audio = new Audio();
    audio.preload = "none";
    audioRef.current = audio;

    const onPlaying = () => setStatus("playing");
    const onPause = () => setStatus((s) => (s === "error" ? "error" : "idle"));
    const onWaiting = () => setStatus("loading");
    const onError = () => setStatus("error");

    audio.addEventListener("playing", onPlaying);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("waiting", onWaiting);
    audio.addEventListener("error", onError);

    return () => {
      audio.removeEventListener("playing", onPlaying);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("waiting", onWaiting);
      audio.removeEventListener("error", onError);
      hlsRef.current?.destroy();
      hlsRef.current = null;
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
    };
  }, []);

  const stop = () => {
    const audio = audioRef.current;
    if (!audio) return;
    turn.current++;
    hlsRef.current?.destroy();
    hlsRef.current = null;
    audio.pause();
    // Drop the connection so a live stream does not keep buffering
    audio.removeAttribute("src");
    audio.load();
    setStatus("idle");
  };

  const togglePlay = async () => {
    const audio = audioRef.current;
    if (!audio || !stream) return;

    if (status === "playing" || status === "loading") {
      stop();
      return;
    }

    const mine = ++turn.current;
    try {
      setStatus("loading");
      audio.muted = muted;
      hlsRef.current?.destroy();
      const hls = await connect(audio, stream, () => setStatus("error"));
      if (mine !== turn.current) return hls?.destroy();
      hlsRef.current = hls;
      await audio.play();
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") return;
      setStatus("error");
    }
  };

  const toggleMute = () => {
    const audio = audioRef.current;
    const next = !muted;
    if (audio) audio.muted = next;
    setMuted(next);
  };

  return (
    <div className="flex h-dvh w-full items-center gap-3 overflow-hidden border border-line bg-surface px-3">
      <StationLogo name={name} favicon={favicon} size={48} />

      <div className="min-w-0 flex-1">
        <h1 className="truncate font-semibold leading-tight">{name}</h1>
        <p className="mt-1 flex items-center gap-2 text-xs text-muted">
          <span
            aria-hidden="true"
            className={`lamp ${
              status === "playing" ? "lamp-on" : status === "loading" ? "lamp-busy" : status === "error" ? "lamp-error" : ""
            }`}
          />
          <span className="truncate">{status === "error" ? "Stream unavailable" : country || "Live radio"}</span>
        </p>
      </div>

      <a
        href="https://atlas-radio.com"
        target="_blank"
        rel="noopener"
        aria-label="Open Atlas Radio"
        title="Atlas Radio"
        className="shrink-0 rounded-sm"
      >
        <LogoMark size={26} />
      </a>

      <button type="button" onClick={toggleMute} aria-label={muted ? "Unmute" : "Mute"} className="key-flat shrink-0">
        {muted ? <VolumeX className="size-[1.1rem]" aria-hidden="true" /> : <Volume2 className="size-[1.1rem]" aria-hidden="true" />}
      </button>

      <button
        type="button"
        onClick={togglePlay}
        disabled={!stream}
        aria-label={status === "playing" ? "Pause" : "Play"}
        className="key size-12 shrink-0 rounded-full p-0"
      >
        {status === "loading" ? (
          <Loader2 className="size-5 animate-spin" aria-hidden="true" />
        ) : status === "playing" ? (
          <Pause className="size-5" fill="currentColor" aria-hidden="true" />
        ) : (
          <Play className="size-5 translate-x-px" fill="currentColor" aria-hidden="true" />
        )}
      </button>
    </div>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Play, Pause, Loader2, Radio, ExternalLink, Volume2, VolumeX } from "lucide-react";

function safeHttpUrl(value: string): string {
  try {
    const u = new URL(value);
    return u.protocol === "http:" || u.protocol === "https:" ? value : "";
  } catch {
    return "";
  }
}

export default function EmbedPlayer() {
  const params = useSearchParams();
  const name = params.get("name") || "Atlas Radio Live";
  const stream = safeHttpUrl(params.get("stream") || "");
  const country = params.get("country") || "";
  const favicon = safeHttpUrl(params.get("favicon") || "");

  const audioRef = useRef<HTMLAudioElement | null>(null);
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
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
    };
  }, []);

  const stop = () => {
    const audio = audioRef.current;
    if (!audio) return;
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

    try {
      setStatus("loading");
      audio.src = stream;
      audio.muted = muted;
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
    <div className="flex h-screen w-full items-center justify-between gap-3 bg-slate-950 px-4 text-white">
      <div className="flex min-w-0 items-center gap-3">
        {favicon ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={favicon}
            alt={name}
            className="h-11 w-11 shrink-0 rounded-xl border border-slate-800 bg-slate-900 object-cover"
          />
        ) : (
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-800 bg-indigo-500/15 text-indigo-400">
            <Radio className="h-5 w-5" />
          </div>
        )}

        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span
              className={`h-2 w-2 shrink-0 rounded-full ${
                status === "playing"
                  ? "animate-pulse bg-emerald-400"
                  : status === "error"
                  ? "bg-rose-500"
                  : "bg-slate-500"
              }`}
            />
            <p className="truncate text-sm font-semibold text-white">{name}</p>
          </div>
          <div className="mt-0.5 flex items-center gap-2 text-[11px] text-slate-400">
            {country && <span className="truncate">{country}</span>}
            {status === "error" && <span className="text-rose-400">Stream unavailable</span>}
            <a
              href="https://atlas-radio.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-1 font-medium text-indigo-400 hover:text-indigo-300"
            >
              Powered by Atlas Radio
              <ExternalLink className="h-2.5 w-2.5" />
            </a>
          </div>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          onClick={toggleMute}
          aria-label={muted ? "Unmute" : "Mute"}
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-800 bg-slate-900 text-slate-300 transition-colors hover:bg-slate-800 hover:text-white"
        >
          {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
        </button>

        <button
          type="button"
          onClick={togglePlay}
          disabled={!stream}
          aria-label={status === "playing" ? "Pause" : "Play"}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-600 text-white shadow-sm transition-colors hover:bg-indigo-500 disabled:opacity-40"
        >
          {status === "loading" ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : status === "playing" ? (
            <Pause className="h-4 w-4 fill-current" />
          ) : (
            <Play className="h-4 w-4 translate-x-px fill-current" />
          )}
        </button>
      </div>
    </div>
  );
}

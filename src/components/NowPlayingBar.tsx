"use client";
import React, { useEffect, useState } from "react";
import { Music, ExternalLink, Heart } from "lucide-react";

const h = React.createElement;

export default function NowPlayingBar({ streamUrl, stationName }: { streamUrl?: string; stationName?: string }) {
  const [track, setTrack] = useState<string | null>(null);
  const [savedTracks, setSavedTracks] = useState<string[]>([]);

  useEffect(() => {
    try {
      setSavedTracks(JSON.parse(localStorage.getItem("atlas_saved_tracks") || "[]"));
    } catch {}
  }, []);

  useEffect(() => {
    if (!streamUrl) {
      setTrack(null);
      return;
    }
    let cancelled = false;

    const fetchTrack = async () => {
      try {
        const workerBase = "https://" + "atlas-now-playing.mosesadera777" + ".workers.dev";
        const res = await fetch(`${workerBase}?url=${encodeURIComponent(streamUrl)}`);
        const data = await res.json();
        if (!cancelled) setTrack(data.title || null);
      } catch {
        if (!cancelled) setTrack(null);
      }
    };

    fetchTrack();
    const interval = window.setInterval(fetchTrack, 20000);
    return () => {
      cancelled = true;
      window.clearInterval(interval);
    };
  }, [streamUrl]);

  if (!streamUrl || !track) return null;

  const isSaved = savedTracks.includes(track);
  const toggleSave = () => {
    const updated = isSaved ? savedTracks.filter((t) => t !== track) : [track, ...savedTracks].slice(0, 50);
    setSavedTracks(updated);
    try { localStorage.setItem("atlas_saved_tracks", JSON.stringify(updated)); } catch {}
  };

  const query = encodeURIComponent(track);
  const ytUrl = "https://youtube.com" + "/results?search_query=" + query;
  const spUrl = "https://spotify.com" + "/search/" + query;

  return h("div", {
    className: "mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-300/30 bg-slate-950/60 px-3 py-2 text-xs text-slate-100",
  },
    h("div", { className: "flex min-w-0 flex-1 items-center gap-2" },
      h(Music, { className: "h-3.5 w-3.5 shrink-0 animate-pulse text-amber-300" }),
      h("span", { className: "truncate font-medium text-white", title: `${track} — ${stationName || ""}` }, `Now Playing: ${track}`)
    ),
    h("div", { className: "flex shrink-0 items-center gap-1.5" },
      h("button", {
        type: "button",
        onClick: toggleSave,
        className: `inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold transition-colors ${
          isSaved ? "border-rose-400/50 bg-rose-500/20 text-rose-200" : "border-white/15 bg-white/5 text-slate-300 hover:text-white"
        }`,
      }, h(Heart, { className: `h-3 w-3 ${isSaved ? "fill-rose-400 text-rose-400" : ""}` }), isSaved ? "Saved" : "Save"),
      h("a", {
        href: ytUrl,
        target: "_blank",
        rel: "noopener noreferrer",
        className: "inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2 py-1 text-[11px] font-semibold text-cyan-300 hover:bg-white/10",
      }, "YouTube", h(ExternalLink, { className: "h-2.5 w-2.5" })),
      h("a", {
        href: spUrl,
        target: "_blank",
        rel: "noopener noreferrer",
        className: "inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2 py-1 text-[11px] font-semibold text-emerald-300 hover:bg-white/10",
      }, "Spotify", h(ExternalLink, { className: "h-2.5 w-2.5" }))
    )
  );
}

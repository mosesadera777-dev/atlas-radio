"use client";
import React, { useEffect, useState } from "react";
import { Music, ExternalLink, Heart, ListMusic, Trash2, X, Copy, Check, Sparkles } from "lucide-react";

const h = React.createElement;

export interface SavedTrackItem {
  title: string;
  stationName?: string;
  savedAt: string;
}

export default function NowPlayingBar({ streamUrl, stationName }: { streamUrl?: string; stationName?: string }) {
  const [track, setTrack] = useState<string | null>(null);
  const [savedTracks, setSavedTracks] = useState<SavedTrackItem[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [copiedTitle, setCopiedTitle] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = JSON.parse(localStorage.getItem("atlas_saved_tracks") || "[]");
      if (Array.isArray(raw)) {
        const normalized: SavedTrackItem[] = raw.map((item) =>
          typeof item === "string"
            ? { title: item, savedAt: new Date().toISOString() }
            : item
        );
        setSavedTracks(normalized);
      }
    } catch {}
  }, []);

  const persistTracks = (items: SavedTrackItem[]) => {
    setSavedTracks(items);
    try {
      localStorage.setItem("atlas_saved_tracks", JSON.stringify(items));
    } catch {}
  };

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

  if (!streamUrl) return null;

  const isSaved = !!track && savedTracks.some((t) => t.title === track);

  const toggleSave = () => {
    if (!track) return;
    if (isSaved) {
      persistTracks(savedTracks.filter((t) => t.title !== track));
    } else {
      const next: SavedTrackItem[] = [
        { title: track, stationName, savedAt: new Date().toISOString() },
        ...savedTracks,
      ].slice(0, 100);
      persistTracks(next);
    }
  };

  const removeTrack = (title: string) => {
    persistTracks(savedTracks.filter((t) => t.title !== title));
  };

  const copyTitle = async (title: string) => {
    try {
      await navigator.clipboard.writeText(title);
      setCopiedTitle(title);
      window.setTimeout(() => setCopiedTitle(null), 1800);
    } catch {}
  };

  const query = track ? encodeURIComponent(track) : encodeURIComponent(`${stationName || "radio"} playlist`);
  const ytUrl = "https://youtube.com" + "/results?search_query=" + query;
  const spUrl = "https://spotify.com" + "/search/" + query;
  const shazamUrl = "https://shazam.com";
  return h(React.Fragment, null,
    h("div", {
      className: "mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-300/25 bg-slate-950/75 px-3 py-2 text-xs text-slate-100 backdrop-blur-md",
    },
      track
        ? h("div", { className: "flex min-w-0 flex-1 items-center gap-2" },
            h(Music, { className: "h-3.5 w-3.5 shrink-0 animate-pulse text-amber-300" }),
            h("span", { className: "truncate font-medium text-white", title: `${track} — ${stationName || ""}` }, `Now Playing: ${track}`)
          )
        : h("div", { className: "flex min-w-0 flex-1 items-center gap-2 text-slate-300" },
            h(Sparkles, { className: "h-3.5 w-3.5 shrink-0 text-cyan-400" }),
            h("span", { className: "truncate text-[11px]" }, `Live Broadcast (${stationName || "Station"}) · Identify song via Shazam or playlist`)
          ),
      h("div", { className: "flex shrink-0 flex-wrap items-center gap-1.5" },
        track
          ? h("button", {
              type: "button",
              onClick: toggleSave,
              className: `inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold transition-colors ${
                isSaved ? "border-rose-400/50 bg-rose-500/20 text-rose-200" : "border-white/15 bg-white/5 text-slate-300 hover:text-white"
              }`,
            }, h(Heart, { className: `h-3 w-3 ${isSaved ? "fill-rose-400 text-rose-400" : ""}` }), isSaved ? "Saved" : "Save")
          : h("a", {
              href: shazamUrl,
              target: "_blank",
              rel: "noopener noreferrer",
              className: "inline-flex items-center gap-1 rounded-lg border border-sky-400/30 bg-sky-500/15 px-2 py-1 text-[11px] font-semibold text-sky-200 hover:bg-sky-500/25",
            }, "Shazam", h(ExternalLink, { className: "h-2.5 w-2.5" })),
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
        }, "Spotify", h(ExternalLink, { className: "h-2.5 w-2.5" })),
        h("button", {
          type: "button",
          onClick: () => setDrawerOpen(true),
          className: "inline-flex items-center gap-1 rounded-lg border border-amber-300/40 bg-amber-400/15 px-2.5 py-1 text-[11px] font-bold text-amber-200 hover:bg-amber-400/25",
        }, h(ListMusic, { className: "h-3 w-3" }), `Saved (${savedTracks.length})`)
      )
    ),
    drawerOpen && h("div", {
      className: "fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-4 backdrop-blur-sm sm:items-center",
      onClick: () => setDrawerOpen(false),
    },
      h("div", {
        className: "flex max-h-[80vh] w-full max-w-lg flex-col rounded-2xl border border-white/15 bg-slate-900/95 p-5 text-slate-100 shadow-2xl",
        onClick: (e: React.MouseEvent) => e.stopPropagation(),
      },
        h("div", { className: "flex items-center justify-between border-b border-white/10 pb-3" },
          h("div", { className: "flex items-center gap-2" },
            h(ListMusic, { className: "h-4 w-4 text-amber-300" }),
            h("h3", { className: "text-sm font-bold text-white" }, `Discovered & Saved Tracks (${savedTracks.length})`)
          ),
          h("button", {
            type: "button",
            onClick: () => setDrawerOpen(false),
            className: "rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white",
          }, h(X, { className: "h-4 w-4" }))
        ),
        savedTracks.length === 0
          ? h("p", { className: "py-10 text-center text-xs text-slate-400" }, "No tracks saved yet. Tap Save whenever a station broadcasts a song title!")
          : h("div", { className: "mt-3 flex-1 space-y-2 overflow-y-auto pr-1" },
              savedTracks.map((item) => {
                const q = encodeURIComponent(item.title);
                const itemYt = "https://youtube.com" + "/results?search_query=" + q;
                const itemSp = "https://spotify.com" + "/search/" + q;
                return h("div", {
                  key: `${item.title}-${item.savedAt}`,
                  className: "flex flex-col justify-between gap-2 rounded-xl border border-white/10 bg-slate-950/70 p-3 sm:flex-row sm:items-center",
                },
                  h("div", { className: "min-w-0 flex-1" },
                    h("p", { className: "truncate text-xs font-semibold text-white", title: item.title }, item.title),
                    item.stationName && h("p", { className: "mt-0.5 truncate text-[11px] text-slate-400" }, `Heard on ${item.stationName}`)
                  ),
                  h("div", { className: "flex shrink-0 items-center gap-1.5" },
                    h("button", {
                      type: "button",
                      onClick: () => copyTitle(item.title),
                      title: "Copy track name",
                      className: "rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-300 hover:text-white",
                    }, h(copiedTitle === item.title ? Check : Copy, { className: "h-3 w-3 text-emerald-400" })),
                    h("a", {
                      href: itemYt,
                      target: "_blank",
                      rel: "noopener noreferrer",
                      className: "rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-[11px] font-semibold text-cyan-300 hover:bg-white/10",
                    }, "YT"),
                    h("a", {
                      href: itemSp,
                      target: "_blank",
                      rel: "noopener noreferrer",
                      className: "rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-[11px] font-semibold text-emerald-300 hover:bg-white/10",
                    }, "Spotify"),
                    h("button", {
                      type: "button",
                      onClick: () => removeTrack(item.title),
                      title: "Remove",
                      className: "rounded-lg border border-rose-500/20 bg-rose-500/10 p-1.5 text-rose-400 hover:bg-rose-500/20",
                    }, h(Trash2, { className: "h-3 w-3" }))
                  )
                );
              })
            ),
        savedTracks.length > 0 && h("div", { className: "mt-3 flex items-center justify-between border-t border-white/10 pt-3 text-[11px] text-slate-400" },
          h("span", null, "Stored locally in your browser"),
          h("button", {
            type: "button",
            onClick: () => persistTracks([]),
            className: "font-semibold text-rose-400 hover:text-rose-300",
          }, "Clear All")
        )
      )
    )
  );
}

"use client";

import { useEffect } from "react";
import { ExternalLink, ListMusic, Trash2 } from "lucide-react";
import Dialog from "@/components/Dialog";
import { useSavedTracks } from "@/store/saved-tracks";

export function SavedTracksButton() {
  const count = useSavedTracks((s) => s.tracks.length);
  return (
    <button
      type="button"
      className="key-flat relative"
      aria-label={`Saved songs, ${count}`}
      title="Saved songs"
      onClick={() => useSavedTracks.setState({ open: true })}
    >
      <ListMusic className="size-[1.2rem]" aria-hidden="true" />
      {count > 0 && <span className="readout absolute right-0 top-0 rounded-sm bg-bg px-0.5 text-[0.65rem] text-ink">{count}</span>}
    </button>
  );
}

export default function SavedTracksDialog() {
  const { tracks, open, hydrate, remove, clear } = useSavedTracks();

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  return (
    <Dialog open={open} onClose={() => useSavedTracks.setState({ open: false })} title="Saved songs">
      {tracks.length === 0 ? (
        <p className="py-6 text-muted">
          Nothing saved yet. When a station names the song it is playing, press the bookmark in the player to keep it
          here.
        </p>
      ) : (
        <>
          <ul className="divide-y divide-line">
            {tracks.map((t) => {
              const q = encodeURIComponent(t.title);
              return (
                <li key={`${t.title}-${t.savedAt}`} className="flex items-center gap-3 py-3 first:pt-0">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium" title={t.title}>
                      {t.title}
                    </p>
                    {t.stationName && <p className="truncate text-sm text-muted">Heard on {t.stationName}</p>}
                  </div>
                  {[
                    { name: "Spotify", href: `https://open.spotify.com/search/${q}` },
                    { name: "YouTube", href: `https://www.youtube.com/results?search_query=${q}` },
                  ].map((s) => (
                    <a
                      key={s.name}
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-sm underline decoration-needle underline-offset-4 hover:text-needle-ink"
                    >
                      {s.name}
                      <ExternalLink className="size-3" aria-hidden="true" />
                    </a>
                  ))}
                  <button type="button" onClick={() => remove(t.title)} aria-label={`Remove ${t.title}`} className="key-flat">
                    <Trash2 className="size-4" aria-hidden="true" />
                  </button>
                </li>
              );
            })}
          </ul>
          <div className="mt-4 flex items-center justify-between gap-4 border-t border-line pt-4 text-sm text-muted">
            <span>Kept in this browser only.</span>
            <button type="button" onClick={clear} className="key min-h-9">
              Remove all
            </button>
          </div>
        </>
      )}
    </Dialog>
  );
}

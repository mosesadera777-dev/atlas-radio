"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { Clock, Heart, Loader2, RadioTower, RefreshCw, Search, X, type LucideIcon } from "lucide-react";
import { FILTER_LANGUAGES } from "@/lib/languages";
import { GENRES } from "@/lib/genres";
import { findStations } from "@/lib/radio-api";
import { sameStationKey } from "@/lib/tags";
import { useLibrary } from "@/store/library";
import type { Station } from "@/types/station";
import CountryPicker from "./CountryPicker";
import StationGrid from "./StationGrid";

const PAGE = 24;
const PAGES_AT_ONCE = 3; // for as long as they bring only stations that are on the page already
const ENOUGH = 6;
const CUT_AT = 18; // the built-in lists stop here. A shorter one is complete.
const TYPING_PAUSE_MS = 400;

interface Filters {
  country: string;
  tag: string;
  language: string;
  query: string;
}

type View = "discover" | "favorites" | "recent";

const TABS: { id: View; label: string; Icon: LucideIcon }[] = [
  { id: "discover", label: "Stations", Icon: RadioTower },
  { id: "favorites", label: "Favorites", Icon: Heart },
  { id: "recent", label: "Recent", Icon: Clock },
];

// The open tab lives in the address: the installed app has shortcuts to
// /#favorites and /#recent.
const HASH_EVENT = "atlas:view";
const subscribeToView = (notify: () => void) => {
  window.addEventListener("hashchange", notify);
  window.addEventListener(HASH_EVENT, notify);
  return () => {
    window.removeEventListener("hashchange", notify);
    window.removeEventListener(HASH_EVENT, notify);
  };
};
const currentView = (): View => {
  const hash = window.location.hash.slice(1);
  return hash === "favorites" || hash === "recent" ? hash : "discover";
};
function openView(view: View) {
  const { pathname, search } = window.location;
  window.history.replaceState(window.history.state, "", view === "discover" ? pathname + search : `#${view}`);
  window.dispatchEvent(new Event(HASH_EVENT));
}

export interface StationBrowserProps {
  /** Rendered on the server, so the list is there before any script runs. */
  stations: Station[];
  country?: string;
  tag?: string;
  /** Favorites and Recent tabs. Homepage only. */
  withLibrary?: boolean;
}

export default function StationBrowser({ stations: initial, country = "", tag = "", withLibrary = false }: StationBrowserProps) {
  const start: Filters = { country, tag, language: "", query: "" };
  const [filters, setFilters] = useState(start);
  const [stations, setStations] = useState(initial);
  const [phase, setPhase] = useState<"ready" | "loading" | "more" | "error">("ready");
  const [hasMore, setHasMore] = useState(initial.length >= CUT_AT);

  const request = useRef(0); // number of the newest request; older answers are ignored
  const asked = useRef(0); // how far into the live directory this list has got
  const typing = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isStart = (f: Filters) => (Object.keys(start) as (keyof Filters)[]).every((k) => f[k] === start[k]);
  const changed = !isStart(filters);

  /** Adds stations from the live directory that are not among those already shown. */
  async function load(f: Filters, before: Station[], from: number) {
    const id = ++request.current;
    const name = f.query.trim();
    setPhase(before.length > 0 ? "more" : "loading");
    // Many stations are listed once per bitrate. In a search by name all of them count.
    const marks = (s: Station) => (name ? [s.stationuuid] : [s.stationuuid, sameStationKey(s.name, s.countrycode)]);
    const seen = new Set(before.flatMap(marks));
    const list = [...before];
    let offset = from;
    let more = true;
    try {
      for (let i = 0; i < PAGES_AT_ONCE && more && list.length < before.length + ENOUGH; i++) {
        const page = await findStations({
          countrycode: f.country || undefined,
          tag: f.tag || undefined,
          language: f.language || undefined,
          name: name || undefined,
          limit: PAGE,
          offset,
        });
        if (id !== request.current) return;
        offset += PAGE;
        more = page.more;
        for (const s of page.stations) {
          if (marks(s).some((m) => seen.has(m))) continue;
          marks(s).forEach((m) => seen.add(m));
          list.push(s);
        }
      }
      asked.current = offset;
      setStations(list);
      setHasMore(more);
      setPhase("ready");
    } catch {
      if (id === request.current) setPhase("error");
    }
  }
  const run = (f: Filters) => load(f, [], 0);

  function update(patch: Partial<Filters>) {
    const next = { ...filters, ...patch };
    setFilters(next);
    if (typing.current) clearTimeout(typing.current);
    if (isStart(next)) {
      request.current++;
      asked.current = 0;
      setStations(initial);
      setHasMore(initial.length >= CUT_AT);
      setPhase("ready");
    } else if (patch.query !== undefined) {
      typing.current = setTimeout(() => void run(next), TYPING_PAUSE_MS);
    } else {
      void run(next);
    }
  }

  const view = useSyncExternalStore(subscribeToView, currentView, () => "discover" as View);
  const shown: View = withLibrary ? view : "discover";
  const favorites = useLibrary((s) => s.favorites);
  const recents = useLibrary((s) => s.recents);
  const clearRecents = useLibrary((s) => s.clearRecents);
  const library = shown === "favorites" ? favorites : recents;
  const counts = { discover: 0, favorites: favorites.length, recent: recents.length };

  return (
    <div>
      {withLibrary && (
        <div role="tablist" aria-label="Station lists" className="mb-5 inline-flex gap-1.5">
          {TABS.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={shown === id}
              onClick={() => openView(id)}
              className={`key px-3 ${shown === id ? "key-on" : ""}`}
            >
              <Icon className="size-4 max-[400px]:hidden" aria-hidden="true" />
              {label}
              {counts[id] > 0 && <span className="readout text-xs opacity-70">{counts[id]}</span>}
            </button>
          ))}
        </div>
      )}

      {shown === "discover" ? (
        <>
          <search className="grid gap-2 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.6fr)_repeat(3,minmax(0,1fr))]">
            <label className="relative block">
              <span className="sr-only">Station name</span>
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
              <input
                type="search"
                value={filters.query}
                onChange={(e) => update({ query: e.target.value })}
                placeholder="Station name"
                className="field pl-9"
              />
            </label>
            <CountryPicker selected={filters.country} onSelect={(code) => update({ country: code })} />
            <select value={filters.tag} onChange={(e) => update({ tag: e.target.value })} aria-label="Genre" className="field">
              <option value="">Any genre</option>
              {GENRES.map((g) => (
                <option key={g.slug} value={g.tag}>
                  {g.label}
                </option>
              ))}
            </select>
            <select
              value={filters.language}
              onChange={(e) => update({ language: e.target.value })}
              aria-label="Language"
              className="field"
            >
              <option value="">Any language</option>
              {FILTER_LANGUAGES.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </search>

          {changed && (
            <button type="button" onClick={() => update(start)} className="mt-3 inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
              <X className="size-4" aria-hidden="true" /> Clear filters
            </button>
          )}

          <div className="mt-5" aria-live="polite" aria-busy={phase === "loading"}>
            {phase === "loading" ? (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3" role="status" aria-label="Loading stations">
                {Array.from({ length: 9 }, (_, i) => (
                  <div key={i} className="panel h-[121px] animate-pulse" />
                ))}
              </div>
            ) : phase === "error" ? (
              <div className="panel p-6">
                <p className="font-semibold">The station directory didn’t answer</p>
                <p className="mt-1 text-muted">Check your connection, then try again. Your favorites still work.</p>
                <button type="button" onClick={() => void run(filters)} className="key mt-4">
                  <RefreshCw className="size-4" aria-hidden="true" /> Try again
                </button>
              </div>
            ) : stations.length === 0 ? (
              <p className="panel p-6 text-muted">
                No station matches these filters. Try another genre or language, or clear the filters.
              </p>
            ) : (
              <StationGrid stations={stations}>
                {hasMore && (
                  <div className="mt-6 flex justify-center">
                    <button
                      type="button"
                      onClick={() => void load(filters, stations, asked.current)}
                      disabled={phase === "more"}
                      className="key min-h-11 px-6"
                    >
                      {phase === "more" && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
                      Show more stations
                    </button>
                  </div>
                )}
              </StationGrid>
            )}
          </div>
        </>
      ) : library.length === 0 ? (
        <p className="panel p-6 text-muted">
          {shown === "favorites" ? (
            <>
              No favorites yet. Press the heart on any station to keep it here.{" "}
              <Link href="/how-it-works#save" className="link">
                See how
              </Link>
            </>
          ) : (
            "Nothing played yet. Stations you listen to appear here."
          )}
        </p>
      ) : (
        <>
          <StationGrid stations={library} />
          {shown === "recent" && (
            <button type="button" onClick={clearRecents} className="key mt-5">
              Clear history
            </button>
          )}
        </>
      )}
    </div>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import {
  Clock,
  Compass,
  Heart,
  Loader2,
  Radio,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import { getCountries, getLanguages, searchStations } from "@/lib/radio-api";
import type { CountryInfo, LanguageInfo, Station } from "@/types/station";
import { useLibrary } from "@/store/library";
import { usePlayer } from "@/store/player";
import { useTeleportUi } from "@/store/teleport";
import CountryPicker from "./CountryPicker";
import GenreChips from "./GenreChips";
import StationCard from "./StationCard";
import ThemeToggle from "./ThemeToggle";
import CulturalBanner from "./CulturalBanner";
import TeleportButton from "./TeleportButton";
import ToolsPopover from "./ToolsPopover";
import InstallButton from "./InstallButton";
import SeoFooter from "./SeoFooter";
import SponsorBanner from "./SponsorBanner";

const PAGE = 24;

type View = "discover" | "favorites" | "recent";

export interface ExplorerProps { initialCountry?: string; initialTag?: string; seoHeading?: string; seoSubheading?: string; }
export default function Explorer({ initialCountry = "", initialTag = "", seoHeading, seoSubheading }: ExplorerProps) {
  const [view, setView] = useState<View>("discover");

  // Filters
  const [country, setCountry] = useState(initialCountry);
  const [tag, setTag] = useState(initialTag);
  const [language, setLanguage] = useState("");
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");

  // Lists for the filter controls
  const [countries, setCountries] = useState<CountryInfo[]>([]);
  const [languages, setLanguages] = useState<LanguageInfo[]>([]);

  // Results
  const [stations, setStations] = useState<Station[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [error, setError] = useState("");
  const [retryTick, setRetryTick] = useState(0);

  // Saved stations
  const favorites = useLibrary((s) => s.favorites);
  const recents = useLibrary((s) => s.recents);
  const hydrated = useLibrary((s) => s.hydrated);
  const clearRecents = useLibrary((s) => s.clearRecents);

  // Cultural Context: the selected country, or the country of the station playing
  const current = usePlayer((s) => s.current);
  const bannerCode = country || current?.countrycode?.toUpperCase() || "";

  // Home-screen shortcuts open /#favorites and /#recent
  useEffect(() => {
    const hash = window.location.hash;
    if (hash === "#favorites") setView("favorites");
    else if (hash === "#recent") setView("recent");
  }, []);

  // Teleport: jump to the destination country behind the arrival animation
  const arrival = useTeleportUi((s) => s.arrival);
  useEffect(() => {
    if (!arrival) return;
    setView("discover");
    setCountry(arrival.code);
    setTag("");
    setLanguage("");
    setQuery("");
    setDebouncedQuery("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [arrival]);

  const reqId = useRef(0);

  // Load country and language lists once. If they fail, the app still works.
  useEffect(() => {
    getCountries().then(setCountries).catch(() => {});
    getLanguages().then(setLanguages).catch(() => {});
  }, []);

  // Wait 400 ms after typing stops before searching.
  useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(query.trim()), 400);
    return () => clearTimeout(t);
  }, [query]);

  // Fetch the first page whenever a filter changes.
  useEffect(() => {
    const id = ++reqId.current;
    setLoading(true);
    setError("");

    searchStations({
      countrycode: country || undefined,
      tag: tag || undefined,
      language: language || undefined,
      name: debouncedQuery || undefined,
      limit: PAGE,
      offset: 0,
    })
      .then((result) => {
        if (id !== reqId.current) return; // a newer request replaced this one
        setStations(result);
        setHasMore(result.length === PAGE);
      })
      .catch((e) => {
        if (id !== reqId.current) return;
        setStations([]);
        setHasMore(false);
        setError(e instanceof Error ? e.message : "Something went wrong");
      })
      .finally(() => {
        if (id === reqId.current) setLoading(false);
      });
  }, [country, tag, language, debouncedQuery, retryTick]);

  async function loadMore() {
    const id = reqId.current;
    setLoadingMore(true);
    try {
      const next = await searchStations({
        countrycode: country || undefined,
        tag: tag || undefined,
        language: language || undefined,
        name: debouncedQuery || undefined,
        limit: PAGE,
        offset: stations.length,
      });
      if (id !== reqId.current) return;
      setStations((prev) => {
        const seen = new Set(prev.map((s) => s.stationuuid));
        return [...prev, ...next.filter((s) => !seen.has(s.stationuuid))];
      });
      setHasMore(next.length === PAGE);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoadingMore(false);
    }
  }

  const filtersActive = Boolean(country || tag || language || query);
  function clearFilters() {
    setCountry("");
    setTag("");
    setLanguage("");
    setQuery("");
  }

  const control =
    "h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-900";

  const tabs: { id: View; label: string; Icon: typeof Compass; count?: number }[] = [
    { id: "discover", label: "Discover", Icon: Compass },
    { id: "favorites", label: "Favorites", Icon: Heart, count: hydrated ? favorites.length : undefined },
    { id: "recent", label: "Recent", Icon: Clock, count: hydrated ? recents.length : undefined },
  ];

  const libraryList = view === "favorites" ? favorites : recents;

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden">
      <header className="relative z-30 border-b border-slate-200 bg-white/70 backdrop-blur dark:border-slate-800 dark:bg-slate-950/70">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <Radio className="h-6 w-6 text-indigo-500" />
            <span className="text-lg font-bold">Atlas Radio</span>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <InstallButton />
            <ToolsPopover placement="below" variant="header" />
            <TeleportButton />
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-32 pt-8">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Tune in anywhere on Earth
        </h1>
        <p className="mt-2 text-slate-500 dark:text-slate-400">
          Pick a country, a genre or a language, and explore live stations.
        </p>

        {/* View tabs */}
        <div
          role="tablist"
          aria-label="Station views"
          className="mt-6 inline-flex rounded-full border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-900"
        >
          {tabs.map(({ id, label, Icon, count }) => (
            <button
              key={id}
              role="tab"
              aria-selected={view === id}
              onClick={() => setView(id)}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                view === id
                  ? "bg-indigo-600 text-white"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
              {count !== undefined && count > 0 && (
                <span className="text-xs opacity-80">{count}</span>
              )}
            </button>
          ))}
        </div>

        {view === "discover" ? (
          <>
            <SponsorBanner />

            {bannerCode && (
              <CulturalBanner code={bannerCode} label={country ? "Exploring" : "Tuned in to"} />
            )}

            {/* Filters */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <CountryPicker countries={countries} selected={country} onSelect={setCountry} />

              <div className="relative min-w-[12rem] flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search station name…"
                  className={`${control} w-full pl-9`}
                />
              </div>

              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                aria-label="Language"
                className={control}
              >
                <option value="">Any language</option>
                {languages.map((l) => (
                  <option key={l.name} value={l.name}>
                    {l.name.charAt(0).toUpperCase() + l.name.slice(1)}
                  </option>
                ))}
              </select>
            </div>

            <div className="mt-4">
              <GenreChips selected={tag} onSelect={setTag} />
            </div>

            {filtersActive && (
              <button
                onClick={clearFilters}
                className="mt-4 inline-flex items-center gap-1 text-sm text-indigo-600 hover:underline dark:text-indigo-400"
              >
                <X className="h-3.5 w-3.5" /> Clear filters
              </button>
            )}

            {/* Results */}
            <section className="mt-6" aria-live="polite">
              {loading ? (
                <div className="grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {Array.from({ length: 9 }).map((_, i) => (
                    <div
                      key={i}
                      className="h-[88px] animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800"
                    />
                  ))}
                </div>
              ) : error ? (
                <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center dark:border-red-900 dark:bg-red-950/40">
                  <p className="font-medium text-red-700 dark:text-red-300">
                    Couldn’t load stations
                  </p>
                  <p className="mt-1 text-sm text-red-600/80 dark:text-red-300/70">{error}</p>
                  <button
                    onClick={() => setRetryTick((n) => n + 1)}
                    className="mt-4 inline-flex items-center gap-2 rounded-full bg-red-600 px-4 py-2 text-sm font-medium text-white"
                  >
                    <RefreshCw className="h-4 w-4" /> Try again
                  </button>
                </div>
              ) : stations.length === 0 ? (
                <p className="py-16 text-center text-slate-500 dark:text-slate-400">
                  No stations found. Try a different genre, language or country.
                </p>
              ) : (
                <>
                  <div className="grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {stations.map((s) => (
                      <StationCard key={s.stationuuid} station={s} />
                    ))}
                  </div>

                  {hasMore && (
                    <div className="mt-8 flex justify-center">
                      <button
                        onClick={loadMore}
                        disabled={loadingMore}
                        className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium hover:border-indigo-400 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900"
                      >
                        {loadingMore && <Loader2 className="h-4 w-4 animate-spin" />}
                        Load more
                      </button>
                    </div>
                  )}
                </>
              )}
            </section>
          </>
        ) : (
          <section className="mt-6" aria-live="polite">
            {view === "recent" && recents.length > 0 && (
              <div className="mb-3 flex justify-end">
                <button
                  onClick={clearRecents}
                  className="text-sm text-indigo-600 hover:underline dark:text-indigo-400"
                >
                  Clear history
                </button>
              </div>
            )}

            {libraryList.length === 0 ? (
              <p className="py-16 text-center text-slate-500 dark:text-slate-400">
                {view === "favorites"
                  ? "No favorites yet. Tap the heart on any station to save it here."
                  : "Nothing played yet. Stations you listen to will appear here."}
              </p>
            ) : (
              <div className="grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {libraryList.map((s) => (
                  <StationCard key={s.stationuuid} station={s} />
                ))}
              </div>
            )}
          </section>
        )}
            </main>
      <SeoFooter />
    </div>
  );
}

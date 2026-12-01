"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Globe, Search } from "lucide-react";
import type { CountryInfo } from "@/types/station";
import { flagEmoji } from "@/lib/radio-api";

interface Props {
  countries: CountryInfo[];
  selected: string; // ISO code, or "" for worldwide
  onSelect: (code: string) => void;
}

export default function CountryPicker({ countries, selected, onSelect }: Props) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const boxRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Close on outside click or Escape; focus the search box when opened.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    inputRef.current?.focus();
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return countries;
    return countries.filter(
      (c) => c.name.toLowerCase().includes(q) || c.iso_3166_1.toLowerCase() === q
    );
  }, [countries, query]);

  const current = countries.find((c) => c.iso_3166_1 === selected);

  function pick(code: string) {
    onSelect(code);
    setOpen(false);
    setQuery("");
  }

  const row =
    "flex w-full items-center gap-3 px-3 py-2 text-left text-sm hover:bg-slate-100 dark:hover:bg-slate-800";

  return (
    <div ref={boxRef} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-indigo-500"
      >
        {current ? (
          <span className="text-lg leading-none">{flagEmoji(current.iso_3166_1)}</span>
        ) : (
          <Globe className="h-4 w-4 text-indigo-500" />
        )}
        <span className="max-w-[10rem] truncate">{current ? current.name : "Worldwide"}</span>
        <ChevronDown className="h-4 w-4 text-slate-400" />
      </button>

      {open && (
        <div className="absolute left-0 z-30 mt-2 w-80 max-w-[90vw] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-900">
          <div className="flex items-center gap-2 border-b border-slate-200 px-3 dark:border-slate-700">
            <Search className="h-4 w-4 text-slate-400" />
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search countries…"
              className="h-11 w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
            />
          </div>

          <ul role="listbox" className="max-h-72 overflow-y-auto py-1">
            {!query && (
              <li>
                <button className={row} onClick={() => pick("")}>
                  <Globe className="h-5 w-5 text-indigo-500" />
                  <span className="flex-1 font-medium">Worldwide</span>
                  {selected === "" && <Check className="h-4 w-4 text-indigo-500" />}
                </button>
              </li>
            )}
            {filtered.map((c) => (
              <li key={c.iso_3166_1}>
                <button className={row} onClick={() => pick(c.iso_3166_1)}>
                  <span className="text-lg leading-none">{flagEmoji(c.iso_3166_1)}</span>
                  <span className="flex-1 truncate">{c.name}</span>
                  <span className="text-xs text-slate-400">
                    {c.stationcount.toLocaleString()}
                  </span>
                  {selected === c.iso_3166_1 && <Check className="h-4 w-4 text-indigo-500" />}
                </button>
              </li>
            ))}
            {filtered.length === 0 && (
              <li className="px-3 py-6 text-center text-sm text-slate-400">
                No country matches “{query}”
              </li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}

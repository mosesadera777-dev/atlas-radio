"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Globe, Search } from "lucide-react";
import { COUNTRIES, getCountry } from "@/lib/countries";
import { useDismiss } from "@/lib/use-dismiss";
import CountryPlate from "./CountryPlate";

interface Props {
  selected: string; // ISO code, or "" for worldwide
  onSelect: (code: string) => void;
  /** Shown while no country is selected. Without it the list offers "Any country". */
  label?: string;
}

const fold = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

export default function CountryPicker({ selected, onSelect, label }: Props) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  useDismiss(open, () => setOpen(false), box);

  useEffect(() => {
    if (open) input.current?.focus();
  }, [open]);

  const filtered = useMemo(() => {
    const q = fold(query.trim());
    if (!q) return COUNTRIES;
    return COUNTRIES.filter((c) => fold(c.name).includes(q) || c.code.toLowerCase() === q || fold(c.capital).startsWith(q));
  }, [query]);

  const current = getCountry(selected);

  function pick(code: string) {
    onSelect(code);
    setOpen(false);
    setQuery("");
  }

  const row = "flex w-full items-center gap-3 px-3 py-2 text-left hover:bg-line";

  return (
    <div ref={box} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="key min-h-11 w-full justify-start"
      >
        {current ? <CountryPlate code={current.code} /> : <Globe className="size-[1.1rem] text-muted" aria-hidden="true" />}
        <span className="min-w-0 flex-1 truncate text-left">{current ? current.name : (label ?? "Any country")}</span>
        <ChevronDown className="size-4 text-muted" aria-hidden="true" />
      </button>

      {open && (
        <div className="panel rise absolute left-0 z-30 mt-2 w-80 max-w-[calc(100vw-2rem)] overflow-hidden bg-raised shadow-xl">
          <label className="flex items-center gap-2 border-b border-line px-3">
            <Search className="size-4 text-muted" aria-hidden="true" />
            <span className="sr-only">Search countries or capitals</span>
            <input
              ref={input}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Country or capital"
              className="h-11 w-full bg-transparent text-base outline-none placeholder:text-muted"
            />
          </label>
          <ul role="listbox" aria-label="Countries" className="max-h-72 overflow-y-auto py-1">
            {!query && !label && (
              <li role="option" aria-selected={selected === ""}>
                <button type="button" className={row} onClick={() => pick("")}>
                  <Globe className="size-[1.1rem] text-muted" aria-hidden="true" />
                  <span className="flex-1 font-medium">Any country</span>
                  {selected === "" && <Check className="size-4 text-needle" aria-hidden="true" />}
                </button>
              </li>
            )}
            {filtered.map((c) => (
              <li key={c.code} role="option" aria-selected={selected === c.code}>
                <button type="button" className={row} onClick={() => pick(c.code)}>
                  <CountryPlate code={c.code} />
                  <span className="min-w-0 flex-1 truncate">{c.name}</span>
                  {selected === c.code && <Check className="size-4 text-needle" aria-hidden="true" />}
                </button>
              </li>
            ))}
            {filtered.length === 0 && <li className="px-3 py-6 text-center text-muted">No country matches “{query}”.</li>}
          </ul>
        </div>
      )}
    </div>
  );
}

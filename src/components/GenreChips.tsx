"use client";

import { GENRES } from "@/lib/genres";

interface Props {
  selected: string; // "" means all genres
  onSelect: (tag: string) => void;
}

export default function GenreChips({ selected, onSelect }: Props) {
  const chip = (active: boolean) =>
    `shrink-0 rounded-full border px-3 py-1.5 text-sm font-medium transition-colors ${
      active
        ? "border-indigo-600 bg-indigo-600 text-white"
        : "border-slate-200 bg-white text-slate-700 hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-indigo-500"
    }`;

  return (
    <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
      <button className={chip(selected === "")} onClick={() => onSelect("")}>
        🌍 All
      </button>
      {GENRES.map((g) => (
        <button
          key={g.tag}
          className={chip(selected === g.tag)}
          onClick={() => onSelect(selected === g.tag ? "" : g.tag)}
          aria-pressed={selected === g.tag}
        >
          {g.emoji} {g.label}
        </button>
      ))}
    </div>
  );
}

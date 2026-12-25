"use client";

import { Heart } from "lucide-react";
import type { Station } from "@/types/station";
import { useLibrary } from "@/store/library";

export default function FavoriteButton({ station, className = "key-flat" }: { station: Station; className?: string }) {
  const fav = useLibrary((s) => s.favorites.some((f) => f.stationuuid === station.stationuuid));
  const toggle = useLibrary((s) => s.toggleFavorite);
  const label = fav ? `Remove ${station.name.trim()} from favorites` : `Add ${station.name.trim()} to favorites`;

  return (
    <button type="button" onClick={() => toggle(station)} aria-pressed={fav} aria-label={label} title={label} className={className}>
      <Heart className={`size-[1.15rem] ${fav ? "text-needle" : ""}`} fill={fav ? "currentColor" : "none"} aria-hidden="true" />
    </button>
  );
}

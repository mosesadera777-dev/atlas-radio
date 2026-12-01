"use client";

import { Heart } from "lucide-react";
import type { Station } from "@/types/station";
import { useLibrary } from "@/store/library";

export default function FavoriteButton({
  station,
  className = "",
}: {
  station: Station;
  className?: string;
}) {
  const fav = useLibrary((s) =>
    s.favorites.some((f) => f.stationuuid === station.stationuuid)
  );
  const toggle = useLibrary((s) => s.toggleFavorite);

  return (
    <button
      onClick={() => toggle(station)}
      aria-pressed={fav}
      aria-label={
        fav
          ? `Remove ${station.name} from favorites`
          : `Add ${station.name} to favorites`
      }
      className={`rounded-full p-1.5 transition-colors ${
        fav ? "text-rose-500" : "text-slate-400 hover:text-rose-500"
      } ${className}`}
    >
      <Heart className="h-5 w-5" fill={fav ? "currentColor" : "none"} />
    </button>
  );
}

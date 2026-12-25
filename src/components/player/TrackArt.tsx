"use client";

import { useState } from "react";
import type { Station } from "@/types/station";
import StationLogo from "@/components/StationLogo";

/** Album cover when the song is known, the station's logo otherwise. */
export default function TrackArt({ station, artwork, size }: { station: Station; artwork: string | null; size: number }) {
  const [broken, setBroken] = useState<string | null>(null);
  if (!artwork || broken === artwork) {
    return <StationLogo key={station.stationuuid} name={station.name} favicon={station.favicon} size={size} />;
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={artwork}
      alt=""
      width={size}
      height={size}
      referrerPolicy="no-referrer"
      onError={() => setBroken(artwork)}
      className="rise shrink-0 rounded-md border border-line object-cover"
      style={{ width: size, height: size }}
    />
  );
}

"use client";
import { useEffect, useState } from "react";
import { searchStations } from "@/lib/radio-api";
import type { Station } from "@/types/station";

export default function Home() {
  const [stations, setStations] = useState<Station[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    searchStations({ countrycode: "CZ", limit: 5 })
      .then(setStations)
      .catch((e) => setError(String(e)));
  }, []);

  return (
    <main className="p-8">
      <h1 className="text-2xl font-bold">Atlas Radio</h1>
      {error && <p className="text-red-500">{error}</p>}
      <ul>
        {stations.map((s) => (
          <li key={s.stationuuid}>{s.name}</li>
        ))}
      </ul>
    </main>
  );
}
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { SatelliteDish } from "lucide-react";
import { useTeleportUi } from "@/store/teleport";
import { getCountry } from "@/lib/countries";
import { describeLocalTime } from "@/lib/local-time";
import CountryPlate from "./CountryPlate";

/** Full-screen tuning sweep while a random station is found, then the destination. */
export default function TeleportOverlay() {
  const phase = useTeleportUi((s) => s.phase);
  const dest = useTeleportUi((s) => s.destination);
  const arrival = useTeleportUi((s) => s.arrival);
  const router = useRouter();

  // Land on the destination country's page. The player lives in the layout, so
  // the radio keeps playing through the navigation.
  useEffect(() => {
    const country = getCountry(arrival?.code);
    if (country) router.push(`/country/${country.slug}`);
  }, [arrival, router]);

  if (phase === "idle") return null;

  const country = getCountry(dest?.countrycode);
  const local = country ? describeLocalTime(country.timeZone) : null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="rise fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-bg/95 px-6 text-center"
    >
      {phase === "warping" && (
        <>
          <div aria-hidden="true" className="relative h-28 w-full">
            <div className="scale absolute inset-x-0 top-0" />
            <div className="scale absolute inset-x-0 bottom-0 rotate-180" />
            <div className="absolute inset-y-0 left-1/2">
              <div className="sweep h-full w-[3px] bg-needle" />
            </div>
          </div>
          <p className="display mt-8 text-3xl sm:text-4xl">Looking for a signal</p>
          <p className="mt-2 text-muted">Sweeping the dial for a station you haven’t heard yet</p>
        </>
      )}

      {phase === "arrived" && dest && (
        <div className="rise flex max-w-xl flex-col items-center">
          {country && <CountryPlate code={country.code} large />}
          <p className="display mt-5 text-4xl sm:text-5xl">{country?.name ?? (dest.country || "Somewhere on Earth")}</p>
          <p className="mt-3 max-w-full truncate text-lg">{dest.name.trim()}</p>
          {country && local && (
            <p className="mt-2 text-muted">
              It is <span className="readout text-ink">{local.time}</span> in {country.capital}
            </p>
          )}
        </div>
      )}

      {phase === "failed" && (
        <>
          <SatelliteDish className="size-12 text-muted" aria-hidden="true" />
          <p className="display mt-5 text-3xl">No signal found</p>
          <p className="mt-2 text-muted">Check your connection, then try again.</p>
        </>
      )}
    </div>
  );
}

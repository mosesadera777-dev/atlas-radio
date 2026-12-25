"use client";

import Link from "next/link";
import { MINUTE, useNow } from "@/lib/use-now";
import CountryPlate from "./CountryPlate";

export interface MidnightStop {
  city: string;
  country: string;
  code: string;
  slug: string;
  /** Minutes ahead of UTC on 31 December. */
  offset: number;
}

const time = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", weekday: "short" });

const zone = (offset: number) => {
  const h = Math.floor(Math.abs(offset) / 60);
  const m = Math.abs(offset) % 60;
  return `UTC${offset < 0 ? "−" : "+"}${h}${m ? `:${String(m).padStart(2, "0")}` : ""}`;
};

/** New Year moving west, one stop after another, in the visitor's own time. */
export default function Midnight({ stops }: { stops: MidnightStop[] }) {
  const now = useNow(true, MINUTE);
  const today = now ? new Date(now) : null;
  // During the first days of January, keep showing the night that has just passed.
  const year = today ? today.getUTCFullYear() + (today.getUTCMonth() === 0 && today.getUTCDate() < 3 ? 0 : 1) : 0;

  return (
    <ol className="border-t border-line-strong">
      {stops.map((s) => {
        const midnight = Date.UTC(year, 0, 1) - s.offset * MINUTE;
        const past = now > 0 && now >= midnight;
        return (
          <li key={s.offset} className="border-b border-line">
            <Link
              href={`/country/${s.slug}`}
              prefetch={false}
              className="group grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-4 py-2.5 sm:grid-cols-[auto_minmax(0,1fr)_6rem_9rem]"
            >
              <span aria-hidden="true" className={`h-6 w-[3px] rounded-sm ${past ? "bg-needle" : "bg-line-strong"}`} />
              <span className="min-w-0">
                <span className="flex items-center gap-2.5 font-semibold group-hover:underline">
                  <CountryPlate code={s.code} />
                  <span className="truncate">{s.city}</span>
                </span>
                <span className="block truncate text-sm text-muted">{s.country}</span>
              </span>
              <span className="readout hidden text-sm text-muted sm:block">{zone(s.offset)}</span>
              <span className="readout text-right text-sm">{now ? time.format(midnight) : "--:--"}</span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}

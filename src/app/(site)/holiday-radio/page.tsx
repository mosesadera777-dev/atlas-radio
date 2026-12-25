import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import CountryPlate from "@/components/CountryPlate";
import FestiveControls from "@/components/FestiveControls";
import JsonLd from "@/components/JsonLd";
import Midnight, { type MidnightStop } from "@/components/Midnight";
import StationGrid from "@/components/StationGrid";
import { HOLIDAY_PICKS, HOLIDAY_UPDATED, MIDNIGHT_ROUTE, TRADITIONS } from "@/content/holiday";
import { getCountry } from "@/lib/countries";
import { SYNCED_AT, holidayStations, latest } from "@/lib/directory";
import { formatDate } from "@/lib/format";
import { breadcrumbList, stationCollection, utcOffsetMinutes } from "@/lib/jsonld";
import { pageMetadata } from "@/lib/metadata";

const path = "/holiday-radio";
const description =
  "Christmas and New Year radio from around the world: stations with holiday music, broadcasts worth an alarm, and midnight in every time zone in your own time.";

export const metadata: Metadata = pageMetadata({ title: "Christmas and New Year radio, live worldwide", description, path });

function midnightStops(): MidnightStop[] {
  const eve = new Date("2026-12-31T12:00:00Z"); // the season decides daylight saving time, not the year
  return MIDNIGHT_ROUTE.map(({ code, city, timeZone }) => {
    const c = getCountry(code)!;
    return { city: city ?? c.capital, country: c.name, code, slug: c.slug, offset: utcOffsetMinutes(timeZone ?? c.timeZone, eve) };
  });
}

export default function HolidayRadioPage() {
  const stations = holidayStations();
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Holiday radio", path },
  ];
  return (
    <div className="shell pt-8 sm:pt-12">
      <JsonLd
        graph={[
          breadcrumbList(crumbs),
          stationCollection({ path, name: "Holiday radio", description, updated: latest(HOLIDAY_UPDATED, SYNCED_AT) }, stations),
        ]}
      />
      <Breadcrumbs crumbs={crumbs} />

      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-14">
        <header className="max-w-3xl">
          <h1 className="display text-4xl sm:text-5xl lg:text-6xl">Holiday radio, from Manila to Reykjavík</h1>
          <p className="mt-6 text-lg leading-relaxed">
            Between December and Epiphany, radio does what it does best: it puts a whole country in the same room. Somebody reads
            greetings for sailors, a choirboy sings alone, a bell strikes twelve. This page collects the stations that play holiday
            music and the broadcasts that are worth setting an alarm for.
          </p>
        </header>
        <FestiveControls />
      </div>

      {stations.length > 0 && (
        <section aria-labelledby="stations" className="mt-14">
          <h2 id="stations" className="display text-2xl sm:text-3xl">
            Stations with holiday music
          </h2>
          <p className="mb-5 mt-3 max-w-[62ch] text-muted">
            Some of these play carols all year. Others wake up in November and fall silent again in January.
          </p>
          <StationGrid stations={stations} notes={Object.fromEntries(HOLIDAY_PICKS.map((p) => [p.id, p.why]))} />
        </section>
      )}

      <section aria-labelledby="traditions" className="mt-20">
        <h2 id="traditions" className="display text-2xl sm:text-3xl">
          Broadcasts worth an alarm
        </h2>
        <p className="mt-3 max-w-[62ch] text-muted">
          In calendar order. Dates are local, so check the time in the country before you set one.
        </p>
        <ol className="mt-6 border-t border-line-strong">
          {TRADITIONS.map((t) => {
            const country = getCountry(t.code)!;
            return (
              <li key={t.title} className="grid gap-x-10 gap-y-2 border-b border-line py-6 md:grid-cols-[14rem_minmax(0,1fr)]">
                <div>
                  <p className="readout text-sm">{t.when}</p>
                  <Link href={`/country/${country.slug}`} prefetch={false} className="mt-2 inline-flex items-center gap-2.5 text-sm text-muted hover:text-ink hover:underline">
                    <CountryPlate code={t.code} />
                    {country.name}
                  </Link>
                </div>
                <div className="max-w-[62ch]">
                  <h3 className="text-lg font-semibold leading-snug">{t.title}</h3>
                  <p className="mt-1.5 leading-relaxed text-muted">{t.text}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      <section aria-labelledby="midnight" className="mt-20 grid gap-10 lg:grid-cols-[22rem_minmax(0,1fr)] lg:gap-14">
        <div>
          <h2 id="midnight" className="display text-2xl sm:text-3xl">
            Midnight, hour by hour
          </h2>
          <p className="mt-4 leading-relaxed text-muted">
            The new year begins on Kiritimati, an atoll in Kiribati, and reaches Tahiti exactly 24 hours later. The two are only about
            2,300 kilometers apart, and their clocks always show the same time. The date line runs between them.
          </p>
          <p className="mt-4 leading-relaxed text-muted">
            Follow it by radio. The times on the right are in your own time zone: open a country a few minutes before, choose a talk
            or public station, and wait for the countdown.
          </p>
        </div>
        <Midnight stops={midnightStops()} />
      </section>

      <p className="mt-16 border-t border-line pt-5 text-sm text-muted">
        Revised {formatDate(HOLIDAY_UPDATED)}. Do you know a holiday broadcast that belongs here?{" "}
        <Link href="/contact" className="link">
          Tell us
        </Link>
        .
      </p>
    </div>
  );
}

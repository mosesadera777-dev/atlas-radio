import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import AdSlot from "@/components/ads/AdSlot";
import CountryPlate from "@/components/CountryPlate";
import Hero from "@/components/hero/Hero";
import JsonLd from "@/components/JsonLd";
import QuestionList from "@/components/QuestionList";
import StationBrowser from "@/components/StationBrowser";
import { SITE_DESCRIPTION, SITE_NAME } from "@/config/site";
import { FIRST_STOPS, HOME_QUESTIONS } from "@/content/home";
import { CONTINENTS, COUNTRIES, getCountry, regionsOf } from "@/lib/countries";
import { SYNCED_AT, STATION_PAGES, genreListing, homeStations, totalStations } from "@/lib/directory";
import { formatDate, formatNumber } from "@/lib/format";
import { GENRES, genreName } from "@/lib/genres";
import { organization, website } from "@/lib/jsonld";
import { pageMetadata } from "@/lib/metadata";

const title = `${SITE_NAME}: live radio from every country`;

export const metadata: Metadata = {
  ...pageMetadata({ title, description: SITE_DESCRIPTION, path: "/" }),
  title: { absolute: title },
};

export default function Home() {
  const stations = homeStations();
  return (
    <>
      <JsonLd graph={[organization(), website()]} />
      <Hero />

      <div className="shell">
        <section aria-labelledby="stations" className="mt-20">
          <h2 id="stations" className="display text-3xl sm:text-4xl">
            On air right now
          </h2>
          <p className="mb-6 mt-3 max-w-[62ch] leading-relaxed text-muted">
            {stations.length} stations from {stations.length} countries that are good places to start. Use the filters to search all{" "}
            {formatNumber(totalStations())} streams by name, country, genre or language.
          </p>
          <StationBrowser stations={stations} withLibrary />
        </section>

        <section aria-labelledby="dial" className="mt-24 grid gap-10 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-14">
          <div className="prose-atlas">
            <h2 id="dial">
              Why there are cities on the dial
            </h2>
            <p>
              On the big receivers of the late 1930s, the glass carried the names of places. Hilversum, Luxembourg, Athlone, Beromünster,
              Droitwich: you turned the needle to one of them, waited for the tubes to warm up, and heard what people there were
              hearing. Most listeners never went to any of those places, but they knew them by their voices.
            </p>
            <p>
              The internet made it possible to hear almost any station from anywhere, and then mostly forgot about it. Streaming
              services sort music by mood and guess what you already like. A radio station does something else. It belongs to a town.
              It knows about the road work, the weather and last night’s match, and it plays what the neighbors asked for.
            </p>
            <p>
              Atlas Radio puts the names back on the glass. All {COUNTRIES.length} capitals on the dial above are printed where they lie
              on the map, west to east. Behind each one is a page with its live stations, its local time and a short history of its
              airwaves, written for this site.
            </p>
          </div>
          <div>
            <h2 className="font-semibold">Five continents</h2>
            <ul className="mt-3 border-t border-line">
              {CONTINENTS.map((c) => (
                <li key={c} className="border-b border-line">
                  <Link href={`/countries#${c.toLowerCase()}`} className="group flex items-baseline justify-between gap-3 py-2.5">
                    <span className="font-medium group-hover:underline">{c}</span>
                    <span className="readout text-sm text-muted">
                      {regionsOf(c).reduce((n, r) => n + r.countries.length, 0)}
                      <span className="sr-only"> countries</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <Link href="/countries" className="key mt-5">
              All countries
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </section>

        <section aria-labelledby="genres" className="mt-24">
          <h2 id="genres" className="display text-3xl sm:text-4xl">
            By sound
          </h2>
          <p className="mb-6 mt-3 max-w-[62ch] leading-relaxed text-muted">
            Seventeen genres, each with its stations, a short history and the places that do it best.
          </p>
          <ul className="grid border-t border-line-strong sm:grid-cols-2 sm:gap-x-10 lg:grid-cols-3">
            {GENRES.map((g) => (
              <li key={g.slug} className="border-b border-line">
                <Link href={`/genre/${g.slug}`} prefetch={false} className="group flex items-baseline justify-between gap-3 py-3">
                  <span className="display text-xl group-hover:underline">{genreName(g)}</span>
                  <span className="readout text-sm text-muted">
                    {formatNumber(genreListing(g.slug).total)}
                    <span className="sr-only"> stations</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <AdSlot placement="home" page="/" />

        <section aria-labelledby="stops" className="mt-24">
          <h2 id="stops" className="display text-3xl sm:text-4xl">
            Six places to begin
          </h2>
          <ul className="mt-6 grid gap-x-10 border-t border-line-strong md:grid-cols-2">
            {FIRST_STOPS.map((stop) => {
              const country = getCountry(stop.code)!;
              return (
                <li key={stop.code} className="border-b border-line py-6">
                  <h3 className="text-lg font-semibold leading-snug">
                    <Link href={`/country/${country.slug}`} className="hover:underline">
                      {stop.title}
                    </Link>
                  </h3>
                  <p className="mt-1.5 max-w-[56ch] leading-relaxed text-muted">{stop.why}</p>
                  <p className="mt-3 flex items-center gap-2.5 text-sm text-muted">
                    <CountryPlate code={stop.code} />
                    {country.name}
                  </p>
                </li>
              );
            })}
          </ul>
        </section>

        <QuestionList className="mt-24" title="Good to know" questions={HOME_QUESTIONS} />

        <p className="mt-16 border-t border-line pt-5 text-sm text-muted">
          Figures counted on {formatDate(SYNCED_AT)}. {STATION_PAGES.length} stations have{" "}
          <Link href="/stations" className="link">
            a page of their own
          </Link>
          . Around Christmas, have a look at{" "}
          <Link href="/holiday-radio" className="link">
            holiday radio
          </Link>
          .
        </p>
      </div>
    </>
  );
}

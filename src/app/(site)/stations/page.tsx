import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import CountryPlate from "@/components/CountryPlate";
import JsonLd from "@/components/JsonLd";
import { COUNTRIES } from "@/lib/countries";
import { STATION_PAGES, SYNCED_AT, totalStations } from "@/lib/directory";
import { formatDate, formatNumber } from "@/lib/format";
import { breadcrumbList, linkCollection } from "@/lib/jsonld";
import { pageMetadata } from "@/lib/metadata";
import { stationTags, tagLabel } from "@/lib/tags";

const path = "/stations";
const groups = COUNTRIES.map((country) => ({ country, stations: STATION_PAGES.filter((s) => s.code === country.code) }))
  .filter((g) => g.stations.length > 0)
  .sort((a, b) => a.country.name.localeCompare(b.country.name, "en"));

const description = `${STATION_PAGES.length} radio stations from ${groups.length} countries, picked one by one: what each is known for, what to listen for, and a player to hear it live.`;

export const metadata: Metadata = pageMetadata({ title: "Radio stations by country, A to Z", description, path });

export default function StationsPage() {
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Stations", path },
  ];
  return (
    <div className="shell pt-8 sm:pt-12">
      <JsonLd
        graph={[
          breadcrumbList(crumbs),
          linkCollection({ path, name: "Stations from A to Z", description, updated: SYNCED_AT }, STATION_PAGES.map((s) => ({ name: s.name, path: `/station/${s.slug}` }))),
        ]}
      />
      <Breadcrumbs crumbs={crumbs} />
      <header className="mt-6 max-w-3xl">
        <h1 className="display text-4xl sm:text-5xl lg:text-6xl">Stations from A to Z</h1>
        <p className="mt-6 text-lg leading-relaxed">
          These {STATION_PAGES.length} stations from {groups.length} countries have a page of their own. Each one says who runs the
          station, what it is known for and what to listen for, next to the player and the facts about the stream. We pick them one by
          one: national broadcasters, city stations, student radio, a few that exist only online.
        </p>
        <p className="mt-4 leading-relaxed text-muted">
          They are a small part of the {formatNumber(totalStations())} streams counted on {formatDate(SYNCED_AT)}. To find any of the
          others, use the{" "}
          <Link href="/" className="link">
            search on the front page
          </Link>{" "}
          or open a{" "}
          <Link href="/countries" className="link">
            country
          </Link>
          . Is a station missing that should have a page?{" "}
          <Link href="/contact" className="link">
            Write to us
          </Link>
          .
        </p>
      </header>

      <div className="mt-12 columns-1 gap-10 sm:columns-2 lg:columns-3">
        {groups.map(({ country, stations }) => (
          <section key={country.code} className="mb-8 break-inside-avoid">
            <h2 className="flex items-center gap-2.5 border-b border-line-strong pb-2 font-semibold">
              <CountryPlate code={country.code} />
              <Link href={`/country/${country.slug}`} prefetch={false} className="hover:underline">
                {country.name}
              </Link>
            </h2>
            <ul>
              {stations.map((s) => (
                <li key={s.id} className="border-b border-line py-2 leading-snug">
                  <Link href={`/station/${s.slug}`} prefetch={false} className="font-medium hover:underline">
                    {s.name}
                  </Link>
                  <span className="block text-sm text-muted">{stationTags(s).slice(0, 3).map(tagLabel).join(", ")}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import CountryJump from "@/components/CountryJump";
import JsonLd from "@/components/JsonLd";
import { CONTINENT_GUIDES } from "@/content/continents";
import { CONTINENTS, COUNTRIES, regionsOf } from "@/lib/countries";
import { SYNCED_AT, countryListing, totalStations } from "@/lib/directory";
import { formatDate, formatNumber } from "@/lib/format";
import { breadcrumbList, linkCollection } from "@/lib/jsonld";
import { pageMetadata } from "@/lib/metadata";

const path = "/countries";
const description = `Live radio from ${COUNTRIES.length} countries and territories, sorted by continent and region. Every place has its stations, its local time and a guide to its airwaves.`;

export const metadata: Metadata = pageMetadata({ title: "Radio by country: all 219 places", description, path });

const anchor = (name: string) => name.toLowerCase();

export default function CountriesPage() {
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Countries", path },
  ];
  return (
    <div className="shell pt-8 sm:pt-12">
      <JsonLd
        graph={[
          breadcrumbList(crumbs),
          linkCollection(
            { path, name: "Radio by country", description, updated: SYNCED_AT },
            COUNTRIES.map((c) => ({ name: c.name, path: `/country/${c.slug}` }))
          ),
        ]}
      />
      <Breadcrumbs crumbs={crumbs} />

      <header className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-end lg:gap-14">
        <div className="max-w-3xl">
          <h1 className="display text-4xl sm:text-5xl lg:text-6xl">Radio by country</h1>
          <p className="mt-6 text-lg leading-relaxed">
            All {COUNTRIES.length} countries and territories in the atlas. The number beside each name is how many working streams we
            counted there on {formatDate(SYNCED_AT)}: {formatNumber(totalStations())} in total.
          </p>
        </div>
        <CountryJump />
      </header>

      <nav aria-label="Continents" className="mt-10 flex flex-wrap gap-2">
        {CONTINENTS.map((c) => (
          <a key={c} href={`#${anchor(c)}`} className="key">
            {c}
          </a>
        ))}
      </nav>

      {CONTINENTS.map((continent) => (
        <section key={continent} id={anchor(continent)} aria-labelledby={`${anchor(continent)}-title`} className="mt-16 border-t border-line-strong pt-8">
          <h2 id={`${anchor(continent)}-title`} className="display text-3xl sm:text-4xl">
            {continent}
          </h2>
          <p className="mt-4 max-w-[68ch] leading-relaxed text-muted">{CONTINENT_GUIDES[continent]}</p>
          <div className="mt-8 columns-1 gap-10 sm:columns-2 lg:columns-3">
            {regionsOf(continent).map(({ region, countries }) => (
              <div key={region} className="mb-8 break-inside-avoid-column">
                {region !== (continent as string) && <h3 className="pb-2 font-semibold">{region}</h3>}
                <ul className="border-t border-line">
                  {countries.map((c) => (
                    <li key={c.code} className="border-b border-line">
                      <Link href={`/country/${c.slug}`} prefetch={false} className="group flex items-baseline gap-3 py-1.5">
                        <span className="min-w-0 flex-1 truncate font-medium group-hover:underline">{c.name}</span>
                        <span className="readout text-sm text-muted">{countryListing(c.code).total || "none"}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

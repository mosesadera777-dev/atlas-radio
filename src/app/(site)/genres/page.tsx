import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import JsonLd from "@/components/JsonLd";
import { GENRES_UPDATED, genreGuide } from "@/content/genres";
import { getCountry } from "@/lib/countries";
import { SYNCED_AT, genreListing, latest } from "@/lib/directory";
import { count, formatDate, inWords } from "@/lib/format";
import { GENRES, genreName } from "@/lib/genres";
import { breadcrumbList, linkCollection } from "@/lib/jsonld";
import { pageMetadata } from "@/lib/metadata";

const path = "/genres";
const description =
  "Live radio by genre, from news and talk to jazz, reggae and lo-fi. Each of the 17 genres has its stations, a short history and the countries that do it best.";

export const metadata: Metadata = pageMetadata({ title: "Radio by genre: 17 ways to listen", description, path });

export default function GenresPage() {
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Genres", path },
  ];
  return (
    <div className="shell pt-8 sm:pt-12">
      <JsonLd
        graph={[
          breadcrumbList(crumbs),
          linkCollection(
            { path, name: "Radio by genre", description, updated: latest(GENRES_UPDATED, SYNCED_AT) },
            GENRES.map((g) => ({ name: `${genreName(g)} radio`, path: `/genre/${g.slug}` }))
          ),
        ]}
      />
      <Breadcrumbs crumbs={crumbs} />
      <header className="mt-6 max-w-3xl">
        <h1 className="display text-4xl sm:text-5xl lg:text-6xl">Radio by genre</h1>
        <p className="mt-6 text-lg leading-relaxed">
          Stations describe themselves with tags, and no two agree on what they mean. We sorted the common ones into 17 genres and
          wrote a guide to each: what you will hear, how it got on the radio, and where in the world to begin.
        </p>
      </header>

      <ul className="mt-12 border-t border-line-strong">
        {GENRES.map((g) => {
          const listing = genreListing(g.slug);
          const top = listing.countries.slice(0, 3).flatMap(([code]) => getCountry(code)?.name ?? []);
          return (
            <li key={g.slug} className="grid gap-x-10 gap-y-2 border-b border-line py-6 lg:grid-cols-[16rem_minmax(0,1fr)_16rem]">
              <h2 className="display text-2xl">
                <Link href={`/genre/${g.slug}`} className="hover:underline">
                  {genreName(g)}
                </Link>
              </h2>
              <p className="max-w-[62ch] leading-relaxed">{genreGuide(g.slug).lead}</p>
              <p className="text-sm leading-relaxed text-muted">
                {count(listing.total, "live stream")}
                {top.length > 0 && `, most of them from ${inWords(top)}`}
              </p>
            </li>
          );
        })}
      </ul>
      <p className="mt-6 text-sm text-muted">Counted on {formatDate(SYNCED_AT)}. A station with several tags counts in several genres.</p>
    </div>
  );
}

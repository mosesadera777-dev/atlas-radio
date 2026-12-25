import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import AdSlot from "@/components/ads/AdSlot";
import Breadcrumbs from "@/components/Breadcrumbs";
import CountryPlate from "@/components/CountryPlate";
import JsonLd from "@/components/JsonLd";
import LocalTime from "@/components/LocalTime";
import MeterList from "@/components/MeterList";
import QuestionList from "@/components/QuestionList";
import SpecSheet from "@/components/SpecSheet";
import StationBrowser from "@/components/StationBrowser";
import TuneInTimes from "@/components/TuneInTimes";
import { countryStory, storyUpdated } from "@/content/countries";
import { COUNTRIES, getCountryBySlug, inSentence, nearbyCountries } from "@/lib/countries";
import { SYNCED_AT, countryListing, countryStations, latest } from "@/lib/directory";
import { count, formatDate, formatPosition, inWords } from "@/lib/format";
import { genreName, getGenreBySlug } from "@/lib/genres";
import { breadcrumbList, stationCollection } from "@/lib/jsonld";
import { pageMetadata } from "@/lib/metadata";
import { countryDescription, countryQuestions, countryTitle } from "@/lib/page-copy";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => COUNTRIES.map((c) => ({ slug: c.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const country = getCountryBySlug((await params).slug);
  if (!country) return {};
  return pageMetadata({
    title: countryTitle(country),
    description: countryDescription(country, countryListing(country.code), countryStory(country.code)),
    path: `/country/${country.slug}`,
  });
}

export default async function CountryPage({ params }: Props) {
  const country = getCountryBySlug((await params).slug);
  if (!country) notFound();

  const story = countryStory(country.code);
  const listing = countryListing(country.code);
  const stations = countryStations(country.code);
  const name = inSentence(country);
  const path = `/country/${country.slug}`;
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Countries", path: "/countries" },
    { name: country.name, path },
  ];
  const genres = listing.genres.flatMap(([slug, value]) => {
    const genre = getGenreBySlug(slug);
    return genre ? [{ label: genreName(genre), value, href: `/genre/${slug}` }] : [];
  });

  return (
    <div className="shell pt-8 sm:pt-12">
      <JsonLd
        graph={[
          breadcrumbList(crumbs),
          stationCollection(
            {
              path,
              name: `Live radio from ${name}`,
              description: countryDescription(country, listing, story),
              updated: latest(storyUpdated(story), listing.updated),
            },
            stations
          ),
        ]}
      />
      <Breadcrumbs crumbs={crumbs} />

      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-14">
        <header>
          <h1 className="display text-4xl sm:text-5xl lg:text-6xl">Live radio from {name}</h1>
          <p className="mt-6 max-w-[62ch] text-lg leading-relaxed">{story.today}</p>
        </header>
        <SpecSheet
          specs={[
            {
              label: "Local time",
              value: <LocalTime timeZone={country.timeZone} detail />,
            },
            { label: "Capital", value: country.capital },
            { label: "Languages", value: inWords(story.languages) },
            { label: "Broadcaster", value: story.broadcaster },
            { label: "Listed here", value: listing.total > 0 ? count(listing.total, "live stream") : "No live streams right now" },
            { label: "Dial position", value: <span className="readout text-sm">{formatPosition(country.lat, country.lon)}</span> },
          ]}
        />
      </div>

      <section aria-labelledby="stations" className="mt-14">
        <h2 id="stations" className="display flex items-center gap-3 text-2xl sm:text-3xl">
          Stations from {name}
          <CountryPlate code={country.code} />
        </h2>
        <div className="mt-5">
          {stations.length > 0 ? (
            <StationBrowser stations={stations} country={country.code} />
          ) : (
            <p className="panel p-6 text-muted">
              No station from {name} offers a stream that browsers can play right now. The neighbors below do.
            </p>
          )}
        </div>
      </section>

      <div className="mt-20 grid gap-12 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-14">
        <article className="prose-atlas">
          <h2>How radio came to {name}</h2>
          <p>{story.history}</p>
          <h2>What to listen for</h2>
          <p>{story.sound}</p>
        </article>
        {genres.length > 0 && (
          <section aria-labelledby="formats">
            <h2 id="formats" className="font-semibold">
              What stations here play
            </h2>
            <p className="mb-3 mt-1 text-sm leading-relaxed text-muted">
              Streams from {name} by genre, counted on {formatDate(SYNCED_AT)}. A station can appear in more than one.
            </p>
            <MeterList rows={genres.slice(0, 8)} unit="streams" />
          </section>
        )}
      </div>

      <AdSlot placement="directory" page={path} />

      <section aria-labelledby="times" className="mt-16 max-w-3xl">
        <h2 id="times" className="display text-2xl sm:text-3xl">
          When to tune in
        </h2>
        <p className="mb-4 mt-3 leading-relaxed text-muted">
          Radio is at its most local when people there are up and about. These are the hours to aim for in {country.capital}.
        </p>
        <TuneInTimes timeZone={country.timeZone} city={country.capital} />
      </section>

      <QuestionList
        className="mt-16"
        title={`Questions about radio in ${name}`}
        questions={countryQuestions(country, listing, story, SYNCED_AT)}
      />

      <section aria-labelledby="near" className="mt-16">
        <h2 id="near" className="display text-2xl sm:text-3xl">
          Next on the dial
        </h2>
        <p className="mt-3 text-muted">The places closest to {name}.</p>
        <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {nearbyCountries(country).map((c) => (
            <li key={c.code}>
              <Link href={`/country/${c.slug}`} className="panel flex items-center gap-3 px-4 py-3 hover:border-line-strong">
                <CountryPlate code={c.code} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{c.name}</span>
                  <span className="block truncate text-sm text-muted">{c.capital}</span>
                </span>
                <span className="readout text-sm text-muted">{countryListing(c.code).total || ""}</span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-muted">
          Or go to the{" "}
          <Link href="/countries" className="link">
            list of all countries
          </Link>
          .
        </p>
      </section>

      <p className="mt-16 border-t border-line pt-5 text-sm text-muted">
        Guide revised {formatDate(storyUpdated(story))}. Station figures from {formatDate(SYNCED_AT)}, based on Radio Browser. Something
        wrong?{" "}
        <Link href="/contact" className="link">
          Tell us
        </Link>
        .
      </p>
    </div>
  );
}

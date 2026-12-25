import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import AdSlot from "@/components/ads/AdSlot";
import Breadcrumbs from "@/components/Breadcrumbs";
import CountryPlate from "@/components/CountryPlate";
import JsonLd from "@/components/JsonLd";
import MeterList from "@/components/MeterList";
import QuestionList from "@/components/QuestionList";
import StationBrowser from "@/components/StationBrowser";
import { GENRES_UPDATED, genreGuide } from "@/content/genres";
import { getCountry } from "@/lib/countries";
import { SYNCED_AT, genreListing, genreStations, latest } from "@/lib/directory";
import { count, formatDate } from "@/lib/format";
import { GENRES, genreInSentence, genreName, getGenreBySlug } from "@/lib/genres";
import { breadcrumbList, stationCollection } from "@/lib/jsonld";
import { pageMetadata } from "@/lib/metadata";
import { genreDescription, genreTitle } from "@/lib/page-copy";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => GENRES.map((g) => ({ slug: g.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const genre = getGenreBySlug((await params).slug);
  if (!genre) return {};
  return pageMetadata({
    title: genreTitle(genre),
    description: genreDescription(genre, genreListing(genre.slug), genreGuide(genre.slug)),
    path: `/genre/${genre.slug}`,
  });
}

export default async function GenrePage({ params }: Props) {
  const genre = getGenreBySlug((await params).slug);
  if (!genre) notFound();

  const guide = genreGuide(genre.slug);
  const listing = genreListing(genre.slug);
  const stations = genreStations(genre.slug);
  const name = genreName(genre);
  const path = `/genre/${genre.slug}`;
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Genres", path: "/genres" },
    { name, path },
  ];
  const countries = listing.countries.flatMap(([code, value]) => {
    const country = getCountry(code);
    return country ? [{ label: country.name, value, href: `/country/${country.slug}` }] : [];
  });

  return (
    <div className="shell pt-8 sm:pt-12">
      <JsonLd
        graph={[
          breadcrumbList(crumbs),
          stationCollection(
            { path, name: `${name} radio`, description: guide.lead, updated: latest(GENRES_UPDATED, listing.updated) },
            stations
          ),
        ]}
      />
      <Breadcrumbs crumbs={crumbs} />

      <header className="mt-6 max-w-4xl">
        <h1 className="display text-4xl sm:text-5xl lg:text-6xl">{name} radio</h1>
        <p className="mt-6 max-w-[62ch] text-lg leading-relaxed">{guide.lead}</p>
      </header>

      <section aria-labelledby="stations" className="mt-12">
        <h2 id="stations" className="display text-2xl sm:text-3xl">
          {count(listing.total, "live station")}
        </h2>
        <div className="mt-5">
          <StationBrowser stations={stations} tag={genre.tag} />
        </div>
      </section>

      <div className="mt-20 grid gap-12 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-14">
        <article className="prose-atlas">
          {guide.sections.map((s) => (
            <section key={s.title}>
              <h2>{s.title}</h2>
              <p>{s.text}</p>
            </section>
          ))}
        </article>
        {countries.length > 0 && (
          <section aria-labelledby="where">
            <h2 id="where" className="font-semibold">
              Where the stations are
            </h2>
            <p className="mb-3 mt-1 text-sm leading-relaxed text-muted">
              Countries with the most {genreInSentence(genre)} streams, counted on {formatDate(SYNCED_AT)}.
            </p>
            <MeterList rows={countries} unit="streams" />
          </section>
        )}
      </div>

      <AdSlot placement="directory" page={path} />

      <section aria-labelledby="places" className="mt-16">
        <h2 id="places" className="display text-2xl sm:text-3xl">
          Five places to start
        </h2>
        <ul className="mt-5 border-t border-line">
          {guide.places.map(({ code, why }) => {
            const country = getCountry(code)!;
            return (
              <li key={code} className="grid gap-x-8 gap-y-1 border-b border-line py-4 sm:grid-cols-[16rem_minmax(0,1fr)]">
                <Link href={`/country/${country.slug}`} className="flex items-center gap-3 font-semibold hover:underline">
                  <CountryPlate code={code} />
                  {country.name}
                </Link>
                <p className="max-w-[62ch] text-muted">{why}</p>
              </li>
            );
          })}
        </ul>
        <p className="mt-5 text-muted">
          Looking for somewhere else? Every place we cover is in the{" "}
          <Link href="/countries" className="link">
            list of countries
          </Link>
          .
        </p>
      </section>

      <QuestionList className="mt-16" title={`Questions about ${genreInSentence(genre)} radio`} questions={guide.faq} />

      <nav aria-labelledby="other" className="mt-16">
        <h2 id="other" className="display text-2xl sm:text-3xl">
          Other genres
        </h2>
        <ul className="mt-5 flex flex-wrap gap-2">
          {GENRES.filter((g) => g.slug !== genre.slug).map((g) => (
            <li key={g.slug}>
              <Link href={`/genre/${g.slug}`} className="key">
                {genreName(g)}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <p className="mt-16 border-t border-line pt-5 text-sm text-muted">
        Guide revised {formatDate(GENRES_UPDATED)}. Station figures from {formatDate(SYNCED_AT)}, based on Radio Browser.
      </p>
    </div>
  );
}

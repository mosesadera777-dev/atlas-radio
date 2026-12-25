import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import AdSlot from "@/components/ads/AdSlot";
import Breadcrumbs from "@/components/Breadcrumbs";
import JsonLd from "@/components/JsonLd";
import LocalTime from "@/components/LocalTime";
import SpecSheet from "@/components/SpecSheet";
import StationGrid from "@/components/StationGrid";
import StationPanel from "@/components/StationPanel";
import { getCountry, inSentence } from "@/lib/countries";
import {
  STATION_PAGES,
  SYNCED_AT,
  countryListing,
  getStationNote,
  getStationRecord,
  relatedStations,
  stationUpdated,
  toStation,
} from "@/lib/directory";
import { formatDate, formatNumber, inWords, megabytesPerHour } from "@/lib/format";
import { genreInSentence } from "@/lib/genres";
import { breadcrumbList, broadcastService } from "@/lib/jsonld";
import { stationLanguages } from "@/lib/languages";
import { pageMetadata } from "@/lib/metadata";
import { stationDescription, stationGenres, stationTitle, streamFacts } from "@/lib/page-copy";
import { stationPlace, stationQuality } from "@/lib/station-text";
import { stationTags, tagLabel } from "@/lib/tags";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => STATION_PAGES.map((s) => ({ slug: s.slug! }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const record = getStationRecord(slug);
  const note = getStationNote(slug);
  if (!record || !note) return {};
  const place = stationPlace(toStation(record));
  return pageMetadata({
    title: stationTitle(record, place),
    description: stationDescription(note, place),
    path: `/station/${slug}`,
  });
}

export default async function StationPage({ params }: Props) {
  const { slug } = await params;
  const record = getStationRecord(slug);
  const note = getStationNote(slug);
  const country = getCountry(record?.code);
  if (!record || !note || !country) notFound();

  const station = toStation(record);
  const languages = stationLanguages(record);
  const genres = stationGenres(record).slice(0, 3);
  const { sameCountry, sameSound } = relatedStations(record);
  const place = inSentence(country);
  const timeZone = note.zone ?? country.timeZone;
  const path = `/station/${slug}`;
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Countries", path: "/countries" },
    { name: country.name, path: `/country/${country.slug}` },
    { name: record.name, path },
  ];

  return (
    <div className="shell pt-8 sm:pt-12">
      <JsonLd graph={[breadcrumbList(crumbs), broadcastService(station, { path, about: note.about, timeZone, day: SYNCED_AT })]} />
      <Breadcrumbs crumbs={crumbs} />

      <div className="mt-6">
        <StationPanel station={station} />
      </div>

      <div className="mt-14 grid gap-12 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-14">
        <article className="prose-atlas">
          <h2>About {record.name}</h2>
          <p>{note.about}</p>

          <h2>Where to start</h2>
          <p>{note.tip}</p>

          <h2>The stream</h2>
          {streamFacts(record, countryListing(record.code), country, SYNCED_AT).map((p) => (
            <p key={p}>{p}</p>
          ))}

          <h2>Around it</h2>
          <p>
            Our guide to <Link href={`/country/${country.slug}`}>radio in {place}</Link> tells how broadcasting began there, what the
            other stations play and when to tune in.
            {genres.length > 0 && (
              <>
                {" "}
                For more of the same kind from other countries, see{" "}
                {genres.map((g, i) => (
                  <span key={g.slug}>
                    {i > 0 && (i === genres.length - 1 ? " and " : ", ")}
                    <Link href={`/genre/${g.slug}`}>{genreInSentence(g)} radio</Link>
                  </span>
                ))}
                .
              </>
            )}
          </p>
        </article>

        <div>
          <SpecSheet
            title="Station facts"
            specs={[
              {
                label: record.state ? "Based in" : "Country",
                value: (
                  <Link href={`/country/${country.slug}`} className="link">
                    {stationPlace(station)}
                  </Link>
                ),
              },
              {
                label: "Local time",
                value: (
                  <>
                    <LocalTime timeZone={timeZone} /> <span className="text-muted">in {record.state || country.capital}</span>
                  </>
                ),
              },
              { label: languages.length > 1 ? "Languages" : "Language", value: inWords(languages) },
              { label: "On the air", value: inWords(stationTags(record).map(tagLabel)) },
              { label: "Stream", value: stationQuality(station).replace("k ", " kbps ") || "Unknown" },
              ...(record.bitrate > 0 ? [{ label: "Data use", value: `About ${megabytesPerHour(record.bitrate)} MB an hour` }] : []),
              ...(record.votes >= 10 ? [{ label: "Votes", value: `${formatNumber(record.votes)} from Radio Browser users` }] : []),
              { label: "Last checked", value: <time dateTime={SYNCED_AT}>{formatDate(SYNCED_AT)}</time> },
            ]}
          />
          <p className="mt-4 text-sm leading-relaxed text-muted">
            The sound comes straight from the station’s own server. Does something else play here, is a fact wrong, or is this your
            station?{" "}
            <Link href="/contact" className="link">
              Tell us
            </Link>{" "}
            and we will correct or remove the entry. Page revised {formatDate(stationUpdated(record))}.
          </p>
        </div>
      </div>

      <AdSlot placement="station" page={path} />

      {sameCountry.length > 0 && (
        <section aria-labelledby="same-country" className="mt-16">
          <h2 id="same-country" className="display text-2xl sm:text-3xl">
            More from {place}
          </h2>
          <div className="mt-5">
            <StationGrid stations={sameCountry} />
          </div>
        </section>
      )}

      {sameSound.length > 0 && (
        <section aria-labelledby="same-sound" className="mt-16">
          <h2 id="same-sound" className="display text-2xl sm:text-3xl">
            A similar sound elsewhere
          </h2>
          <div className="mt-5">
            <StationGrid stations={sameSound} />
          </div>
        </section>
      )}

      <p className="mt-12 text-muted">
        Browse{" "}
        <Link href="/stations" className="link">
          all stations with a page
        </Link>
        , or pick another{" "}
        <Link href="/countries" className="link">
          country
        </Link>{" "}
        or{" "}
        <Link href="/genres" className="link">
          genre
        </Link>
        .
      </p>
    </div>
  );
}

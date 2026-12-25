import type { CountryStory } from "@/content/countries";
import type { GenreGuide } from "@/content/genres";
import type { StationNote } from "@/content/stations/types";
import { getCountry, inSentence, type Country } from "@/lib/countries";
import type { CountryListing, GenreListing, StationRecord } from "@/lib/directory-types";
import { count, formatDate, inWords, megabytesPerHour } from "@/lib/format";
import { GENRES, genreInSentence, genreName, matchesGenre, type Genre } from "@/lib/genres";
import { clip } from "@/lib/metadata";
import { stationCodec } from "@/lib/station-text";
import { stationTags } from "@/lib/tags";

/*
 * Titles, descriptions and the sentences that are written from data. Every
 * sentence states something the snapshot knows. Nothing here may guess: a
 * station without a language gets no sentence about languages.
 */

export interface Question {
  question: string;
  answer: string;
}

/** The first wording that fits, so that long names are not cut off in search results. */
const fitting = (max: number, ...options: string[]): string => options.find((o) => o.length <= max) ?? options[options.length - 1];

// ------------------------------------------------------------------ countries

export const countryTitle = (country: Country): string => {
  const name = inSentence(country);
  return fitting(48, `Radio stations in ${name}: listen live online`, `Radio stations in ${name}: listen live`, `Live radio from ${name}`);
};

export function countryDescription(country: Country, listing: CountryListing, story: CountryStory): string {
  const name = inSentence(country);
  if (listing.total === 0) {
    return clip(`Who broadcasts in ${name}, in which languages, how radio began there and which neighboring stations you can hear live.`);
  }
  return clip(
    `Listen live to ${count(listing.total, "radio station")} from ${name}, in ${inWords(story.languages.slice(0, 3))}. ` +
      `See the time in ${country.capital} and read how its radio began and what to listen for.`
  );
}

export function countryQuestions(country: Country, listing: CountryListing, story: CountryStory, day: string): Question[] {
  const name = inSentence(country);
  const questions: Question[] = [];

  if (listing.total > 0) {
    const spoken = listing.languages.slice(0, 3).map(([language, n]) => `${language} (${n})`);
    questions.push({
      question: `Which languages will I hear on radio in ${name}?`,
      answer:
        `On air you will mostly hear ${inWords(story.languages)}.` +
        (spoken.length > 0
          ? ` Among the ${count(listing.total, "stream")} we counted on ${formatDate(day)}, the languages named most often were ${inWords(spoken)}. Use the language filter above the list to narrow it down.`
          : ""),
    });

    const [codec] = listing.codecs[0] ?? [];
    const good = Math.round(listing.highQuality * 100);
    questions.push({
      question: `How much data does it take to listen to ${name}?`,
      answer:
        `${codec ? `The most common format here is ${codec}. ` : ""}` +
        (good >= 50
          ? `${good}% of the streams with a known bitrate run at 96 kbps or more, so plan for about ${megabytesPerHour(128)} MB an hour. `
          : `Only ${good}% of the streams with a known bitrate reach 96 kbps, so most take less than ${megabytesPerHour(96)} MB an hour. `) +
        "Where a station gives its bitrate, the card shows it: multiply it by 0.45 to get megabytes per hour.",
    });
  }

  const near = country.near.map((code) => getCountry(code)?.name).filter((n): n is string => Boolean(n));
  questions.push(
    listing.total > 0
      ? {
          question: `What if a station from ${name} is silent?`,
          answer:
            `Stations go off air for maintenance, at night or when a stream address changes, and the player tries to reconnect by itself. ` +
            `If it gives up, look at the local time in ${country.capital} and try again during the day there` +
            (near.length > 0 ? `, or listen in on ${inWords(near.slice(0, 2))} next door.` : "."),
        }
      : {
          question: `Why are there no stations from ${name} to play?`,
          answer:
            `When we last checked, on ${formatDate(day)}, no station from ${name} offered a working stream over a secure connection, which browsers require.` +
            (near.length > 0 ? ` The nearest places with stations are ${inWords(near.slice(0, 3))}.` : ""),
        }
  );
  return questions;
}

// -------------------------------------------------------------------- genres

export const genreTitle = (genre: Genre): string => `${genreName(genre)} radio stations: listen live online`;

export function genreDescription(genre: Genre, listing: GenreListing, guide: GenreGuide): string {
  const from = listing.countries.slice(0, 3).flatMap(([code]) => getCountry(code)?.name ?? []);
  const start = `${count(listing.total, `live ${genreInSentence(genre)} station`)}${from.length > 0 ? `, with the most from ${inWords(from)}` : ""}.`;
  return clip(`${start} ${guide.lead}`);
}

// ------------------------------------------------------------------ stations

export function stationGenres(record: StationRecord): Genre[] {
  const tags = stationTags(record);
  return GENRES.filter((g) => matchesGenre(tags, g));
}

export const stationTitle = (record: StationRecord, place: string): string =>
  fitting(
    50,
    `${record.name} live: listen online from ${place}`,
    `${record.name}: listen live from ${place}`,
    `${record.name}, ${place}`,
    `${record.name} live radio`
  );

/** Opens with what the page is for and goes on with what is special about the station, so no two are alike. */
export const stationDescription = (note: StationNote, place: string): string => clip(`Listen to ${note.name} live from ${place}. ${note.about}`);

function streamSentence(record: StationRecord): string {
  const { bitrate } = record;
  const codec = stationCodec(record);
  if (!bitrate) return codec ? `The stream is sent as ${codec}.` : "";
  const efficient = codec.startsWith("AAC") || codec === "Ogg";
  const verdict =
    codec === "FLAC"
      ? "a lossless format that keeps every detail and needs a fast connection"
      : bitrate >= 256
        ? "as good as internet radio usually gets"
        : bitrate >= 160
          ? "enough for good speakers"
          : bitrate >= 96
            ? efficient
              ? "a clean, full sound"
              : "the usual quality for internet radio"
            : bitrate >= 48 && efficient
              ? "a good balance between sound and data"
              : "made for speech and slow connections, so music will sound a little thin";
  return `The stream runs at ${bitrate} kbps${codec ? ` in ${codec}` : ""}, ${verdict}. An hour of listening uses about ${megabytesPerHour(bitrate)} MB.`;
}

const PLACE = ["the most", "the second most", "the third most", "the fourth most", "the fifth most"];

/** How often a station is played, if that is worth a mention. */
function popularity(record: StationRecord, listing: CountryListing, country: Country, day: string): string {
  const { rank } = record;
  if (!rank || record.clicks === 0) return "";
  const from = `played station from ${inSentence(country)} in the Radio Browser directory, which knew ${count(listing.total, "working stream")} from there`;
  if (rank <= PLACE.length && listing.total >= 10) return `On ${formatDate(day)} this was ${PLACE[rank - 1]} ${from}.`;
  if (rank <= 20 && listing.total >= 100) {
    return `On ${formatDate(day)} this was one of the 20 most ${from.replace("station", "stations")}.`;
  }
  return "";
}

/** What the last count says about a station and its stream. */
export function streamFacts(record: StationRecord, listing: CountryListing, country: Country, day: string): string[] {
  const silence =
    `The stream did not answer when we last checked, on ${formatDate(day)}. ` +
    "Small stations come back as often as they disappear, so it is worth a try: the player knocks several times before it gives up.";
  return [record.silent ? silence : popularity(record, listing, country, day), streamSentence(record)].filter(Boolean);
}

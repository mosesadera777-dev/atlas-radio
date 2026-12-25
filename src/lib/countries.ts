import { CONTINENTS, COUNTRIES, REGIONS, type Continent, type Country, type Region } from "@/data/countries";

export { CONTINENTS, COUNTRIES, REGIONS };
export type { Continent, Country, Region };

const byCode = new Map(COUNTRIES.map((c) => [c.code, c]));
const bySlug = new Map(COUNTRIES.map((c) => [c.slug, c]));

export const getCountry = (code: string | null | undefined): Country | undefined =>
  code ? byCode.get(code.toUpperCase()) : undefined;

export const getCountryBySlug = (slug: string): Country | undefined => bySlug.get(slug.toLowerCase());

/** "in the Netherlands", "in Kenya": country names that need an article in a sentence. */
const WITH_THE = new Set([
  "AE", "AX", "BS", "CD", "CF", "CG", "CZ", "DO", "FO", "GB", "GM", "IM", "KM", "KY", "MH", "MV", "NL", "PH", "SB", "SC", "TC", "US", "VI",
]);

export const inSentence = (country: Country): string =>
  WITH_THE.has(country.code) ? `the ${country.name}` : country.name;

export const nearbyCountries = (country: Country): Country[] =>
  country.near.map((code) => byCode.get(code)).filter((c): c is Country => c !== undefined);

/** Every region of a continent with its countries, in the order of the data file. */
export function regionsOf(continent: Continent): { region: Region; countries: Country[] }[] {
  return (Object.keys(REGIONS) as Region[])
    .filter((region) => REGIONS[region] === continent)
    .map((region) => ({ region, countries: COUNTRIES.filter((c) => c.region === region) }));
}

const POPULAR = "KE US GB NG ZA IN DE FR BR JP CA AU ES IT GH TZ".split(" ");

export const POPULAR_COUNTRIES: Country[] = POPULAR.map((code) => byCode.get(code)).filter(
  (c): c is Country => c !== undefined
);

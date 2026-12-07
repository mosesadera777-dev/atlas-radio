import { GENRES } from "./genres";
export const SITE_URL = "https://atlas-radio.com";
export const COUNTRY_CODES: string[] = ["AD", "AE", "AF", "AG", "AL", "AM", "AO", "AR", "AT", "AU", "AW", "AX", "AZ", "BA", "BB", "BD", "BE", "BF", "BG", "BH", "BI", "BJ", "BM", "BN", "BO", "BR", "BS", "BT", "BW", "BY", "BZ", "CA", "CD", "CF", "CG", "CH", "CI", "CL", "CM", "CN", "CO", "CR", "CU", "CV", "CW", "CY", "CZ", "DE", "DJ", "DK", "DM", "DO", "DZ", "EC", "EE", "EG", "ER", "ES", "ET", "FI", "FJ", "FM", "FO", "FR", "GA", "GB", "GD", "GE", "GG", "GH", "GI", "GL", "GM", "GN", "GP", "GQ", "GR", "GT", "GU", "GW", "GY", "HK", "HN", "HR", "HT", "HU", "ID", "IE", "IL", "IM", "IN", "IQ", "IR", "IS", "IT", "JE", "JM", "JO", "JP", "KE", "KG", "KH", "KI", "KM", "KN", "KP", "KR", "KW", "KY", "KZ", "LA", "LB", "LC", "LI", "LK", "LR", "LS", "LT", "LU", "LV", "LY", "MA", "MC", "MD", "ME", "MG", "MH", "MK", "ML", "MM", "MN", "MO", "MQ", "MR", "MT", "MU", "MV", "MW", "MX", "MY", "MZ", "NA", "NC", "NE", "NG", "NI", "NL", "NO", "NP", "NR", "NZ", "OM", "PA", "PE", "PF", "PG", "PH", "PK", "PL", "PR", "PS", "PT", "PW", "PY", "QA", "RE", "RO", "RS", "RU", "RW", "SA", "SB", "SC", "SD", "SE", "SG", "SI", "SK", "SL", "SM", "SN", "SO", "SR", "SS", "ST", "SV", "SY", "SZ", "TC", "TD", "TG", "TH", "TJ", "TL", "TM", "TN", "TO", "TR", "TT", "TV", "TW", "TZ", "UA", "UG", "US", "UY", "UZ", "VA", "VC", "VE", "VI", "VN", "VU", "WS", "XK", "YE", "ZA", "ZM", "ZW"];
export interface SeoCountry { code: string; name: string; slug: string; }
export interface SeoGenre { label: string; tag: string; emoji: string; slug: string; }
function slugify(s: string): string {
  return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}
const dn = typeof Intl !== "undefined" && Intl.DisplayNames ? new Intl.DisplayNames(["en"], { type: "region" }) : null;
const seen = new Set<string>();
export const SEO_COUNTRIES: SeoCountry[] = COUNTRY_CODES.map((code) => {
  let name = code;
  try { name = dn?.of(code) || code; } catch { name = code; }
  let slug = slugify(name) || code.toLowerCase();
  if (seen.has(slug)) slug = `${slug}-${code.toLowerCase()}`;
  seen.add(slug);
  return { code, name, slug };
}).sort((a, b) => a.name.localeCompare(b.name));
export const SEO_GENRES: SeoGenre[] = GENRES.map((g) => ({ ...g, slug: slugify(g.tag || g.label) }));
export const getCountryBySlug = (slug: string) => SEO_COUNTRIES.find((c) => c.slug === slug.toLowerCase());
export const getGenreBySlug = (slug: string) => SEO_GENRES.find((g) => g.slug === slug.toLowerCase());
export const FEATURED_COUNTRIES: SeoCountry[] = ["KE","US","GB","RU","NG","ZA","GH","DE","FR","BR","JP","IN","CA","AU","ES","IT","MX","AE","EG","TZ","UG","TR","KR","AR"]
  .map((code) => SEO_COUNTRIES.find((c) => c.code === code)).filter((c): c is SeoCountry => Boolean(c));

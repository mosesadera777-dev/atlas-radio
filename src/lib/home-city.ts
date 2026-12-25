import { COUNTRIES, getCountry, type Country } from "@/lib/countries";
import { wrapLongitude } from "@/lib/dial";

/** Zones that are not a capital's own, or that browsers still report under an old name. */
const OTHER_ZONES: Record<string, string> = {
  "America/Chicago": "US",
  "America/Denver": "US",
  "America/Phoenix": "US",
  "America/Los_Angeles": "US",
  "America/Detroit": "US",
  "America/Anchorage": "US",
  "Pacific/Honolulu": "US",
  "America/Vancouver": "CA",
  "America/Edmonton": "CA",
  "America/Winnipeg": "CA",
  "America/Halifax": "CA",
  "America/Tijuana": "MX",
  "America/Monterrey": "MX",
  "America/Buenos_Aires": "AR",
  "America/Fortaleza": "BR",
  "America/Manaus": "BR",
  "America/Bahia": "BR",
  "America/Recife": "BR",
  "Asia/Calcutta": "IN",
  "Asia/Katmandu": "NP",
  "Asia/Rangoon": "MM",
  "Asia/Saigon": "VN",
  "Asia/Makassar": "ID",
  "Asia/Urumqi": "CN",
  "Asia/Almaty": "KZ",
  "Asia/Yekaterinburg": "RU",
  "Asia/Novosibirsk": "RU",
  "Asia/Vladivostok": "RU",
  "Australia/Melbourne": "AU",
  "Australia/Brisbane": "AU",
  "Australia/Perth": "AU",
  "Australia/Adelaide": "AU",
  "Atlantic/Canary": "ES",
  "Atlantic/Faeroe": "FO",
  "Europe/Kiev": "UA",
};

/**
 * The visitor's country, guessed from the clock of their device alone. Nothing
 * is looked up and nothing leaves the browser.
 */
export function homeCity(zone: string, now: Date = new Date()): Country {
  const known = COUNTRIES.find((c) => c.timeZone === zone) ?? getCountry(OTHER_ZONES[zone]);
  if (known) return known;
  // Otherwise the capital where the sun stands about as high.
  const lon = wrapLongitude(-now.getTimezoneOffset() / 4);
  const distance = (c: Country) => Math.abs(wrapLongitude(c.lon - lon));
  return COUNTRIES.reduce((best, c) => (distance(c) < distance(best) ? c : best));
}

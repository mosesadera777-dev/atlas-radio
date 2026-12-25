import type { Station } from "@/types/station";
import { getCountry } from "@/lib/countries";
import { titleCase } from "@/lib/tags";

/** City or region when the community filled it in, otherwise the country. */
export function stationPlace(station: Pick<Station, "countrycode" | "country" | "state">): string {
  const country = getCountry(station.countrycode)?.name ?? station.country ?? "";
  const state = (station.state ?? "").trim();
  if (!state || state.length > 40 || /\d|https?:|@/.test(state)) return country;
  const place = state === state.toLowerCase() || state === state.toUpperCase() ? titleCase(state.toLowerCase()) : state;
  return place.toLowerCase() === country.toLowerCase() ? country : `${place}, ${country}`;
}

const CODECS: Record<string, string> = { "AAC+": "AAC+", AAC: "AAC", MP3: "MP3", OGG: "Ogg", FLAC: "FLAC" };

export function stationCodec(station: Pick<Station, "codec" | "hls">): string {
  const codec = (station.codec ?? "").toUpperCase().split(",")[0].trim();
  return CODECS[codec] ?? (station.hls === 1 ? "HLS" : codec === "UNKNOWN" ? "" : codec);
}

/** "128k MP3" */
export function stationQuality(station: Pick<Station, "codec" | "bitrate" | "hls">): string {
  const rate = station.bitrate > 0 && station.bitrate <= 2000 ? `${station.bitrate}k` : "";
  return [rate, stationCodec(station)].filter(Boolean).join(" ");
}

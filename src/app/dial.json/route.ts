import { COUNTRIES } from "@/lib/countries";
import { countryStations } from "@/lib/directory";

export const dynamic = "force-static";

/** One station per country for the dial on the front page, which loads this file once the page itself is ready. */
export function GET() {
  const first = COUNTRIES.flatMap(({ code }) => countryStations(code).slice(0, 1).map((station) => [code, station] as const));
  return Response.json(Object.fromEntries(first));
}

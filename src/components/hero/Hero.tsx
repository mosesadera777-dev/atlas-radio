import Link from "next/link";
import NewHere from "@/components/film/NewHere";
import TeleportButton from "@/components/TeleportButton";
import { COUNTRIES } from "@/lib/countries";
import { countryListing } from "@/lib/directory";
import { printDial } from "@/lib/dial-layout";
import Receiver from "./Receiver";

const BRIGHT = 48; // this many countries with the most stations are printed brighter

export default function Hero() {
  const stations = Object.fromEntries(COUNTRIES.map((c) => [c.code, countryListing(c.code).total]));
  const busy = COUNTRIES.map((c) => c.code)
    .sort((a, b) => stations[b] - stations[a])
    .slice(0, BRIGHT);

  return (
    <Receiver face={printDial()} stations={stations} busy={busy}>
      <h1 className="display text-[2.35rem] sm:text-5xl lg:text-[min(4.1vw,3.9rem)]">Live radio from every country, on one dial</h1>
      <p className="mt-4 max-w-[44ch] text-pretty leading-relaxed text-muted sm:text-lg">
        Turn the needle to any of {COUNTRIES.length} capitals and hear what is on the air there right now. It is free, and there is
        nothing to sign up for.
      </p>
      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
        <TeleportButton large />
        <span className="flex gap-x-5">
          <Link href="/countries" className="link">
            Countries
          </Link>
          <Link href="/genres" className="link">
            Genres
          </Link>
        </span>
      </div>
      <NewHere />
    </Receiver>
  );
}

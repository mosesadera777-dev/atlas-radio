import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { ABOUT_NAV, BROWSE_NAV, LEGAL_NAV } from "@/config/nav";
import { POPULAR_COUNTRIES } from "@/lib/countries";
import { GENRES } from "@/lib/genres";
import ConsentButton from "./ConsentButton";

const heading = "text-sm font-semibold";
const links = "mt-3 space-y-2 text-sm text-muted [&_a:hover]:text-ink [&_a:hover]:underline";

/** Linked from every page, so that people and crawlers can reach every hub and policy page. */
export default function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-line bg-surface pb-40">
      <div className="shell grid gap-10 pt-12 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1.6fr_1.4fr_1fr]">
        <div className="sm:col-span-2 lg:col-span-1">
          <Link href="/" aria-label="Atlas Radio, home" className="inline-block rounded-sm">
            <Logo size={28} />
          </Link>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">
            A directory and player for live radio around the world. Stations own their streams and their names; we only
            help you find them.
          </p>
        </div>

        <nav aria-label="Browse">
          <h2 className={heading}>Browse</h2>
          <ul className={links}>
            {BROWSE_NAV.map((item) => (
              <li key={item.href}>
                <Link href={item.href}>{item.label}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Popular countries">
          <h2 className={heading}>Popular countries</h2>
          <ul className={`${links} grid grid-cols-2 gap-x-6 space-y-0 [&>li]:mb-2`}>
            {POPULAR_COUNTRIES.map((c) => (
              <li key={c.code}>
                <Link href={`/country/${c.slug}`} prefetch={false}>
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Genres">
          <h2 className={heading}>Genres</h2>
          <ul className={`${links} grid grid-cols-2 gap-x-6 space-y-0 [&>li]:mb-2`}>
            {GENRES.map((g) => (
              <li key={g.slug}>
                <Link href={`/genre/${g.slug}`} prefetch={false}>
                  {g.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Atlas Radio and policies">
          <h2 className={heading}>Atlas Radio</h2>
          <ul className={links}>
            {[...ABOUT_NAV, ...LEGAL_NAV].map((item) => (
              <li key={item.href}>
                <Link href={item.href}>{item.label}</Link>
              </li>
            ))}
            <ConsentButton />
          </ul>
        </nav>
      </div>
      <div className="shell mt-12">
        <p className="border-t border-line pt-5 text-sm text-muted">
          Station listings come from the community-run{" "}
          <a href="https://www.radio-browser.info" rel="noopener" target="_blank" className="link">
            Radio Browser
          </a>{" "}
          database. All trademarks belong to their owners.
        </p>
      </div>
    </footer>
  );
}

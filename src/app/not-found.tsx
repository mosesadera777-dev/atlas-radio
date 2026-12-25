import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import SiteFooter from "@/components/site/SiteFooter";
import { BROWSE_NAV } from "@/config/nav";
import { POPULAR_COUNTRIES } from "@/lib/countries";

// Next.js adds the noindex tag to this page by itself.
export const metadata: Metadata = { title: "Nothing on this frequency" };

/**
 * Next.js sends this file along with every page of the site, so it is made of
 * plain links. The player and its scripts would double the size of /embed.
 */
export default function NotFound() {
  return (
    <>
      <header className="site-header relative border-b border-line pt-safe">
        <div className="shell flex min-h-16 flex-wrap items-center gap-x-6 gap-y-1 py-2">
          <Link href="/" aria-label="Atlas Radio, home" className="mr-auto rounded-sm">
            <Logo />
          </Link>
          <nav aria-label="Main" className="flex flex-wrap gap-x-5 text-[0.95rem]">
            {BROWSE_NAV.map((item) => (
              <Link key={item.href} href={item.href} className="py-1.5 hover:underline">
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      <main className="shell pt-16 sm:pt-24">
        <p className="readout text-muted">404</p>
        <h1 className="display mt-3 text-4xl sm:text-6xl">Nothing on this frequency</h1>
        <p className="mt-6 max-w-[52ch] text-lg leading-relaxed text-muted">
          The page you asked for has moved or never existed. The stations are still on air, so pick another way in.
        </p>
        <p className="mt-8">
          <Link href="/" className="key key-main min-h-12 px-6 text-base">
            Go to the front page
          </Link>
        </p>
        <h2 className="mt-14 font-semibold">People often look for</h2>
        <ul className="mt-3 flex max-w-3xl flex-wrap gap-x-6 gap-y-2">
          {POPULAR_COUNTRIES.map((c) => (
            <li key={c.code}>
              <Link href={`/country/${c.slug}`} prefetch={false} className="link">
                {c.name}
              </Link>
            </li>
          ))}
        </ul>
      </main>
      <SiteFooter />
    </>
  );
}

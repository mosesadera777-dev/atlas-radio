import Link from "next/link";
import { FEATURED_COUNTRIES, SEO_GENRES } from "@/lib/seo";
export default function SeoFooter() {
  return (
    <footer className="mt-16 border-t border-slate-200/80 pt-8 pb-32 text-xs text-slate-500 dark:border-slate-800/80 dark:text-slate-400">
      <div className="mx-auto max-w-6xl px-4 space-y-6">
        <div>
          <h2 className="mb-2.5 font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">Browse Live Radio by Country</h2>
          <div className="flex flex-wrap gap-x-3 gap-y-1.5">
            <Link href="/" className="hover:text-indigo-600 dark:hover:text-indigo-400">All Countries</Link>
            {FEATURED_COUNTRIES.map((c) => (
              <Link key={c.code} href={`/country/${c.slug}`} className="hover:text-indigo-600 dark:hover:text-indigo-400">{c.name} Radio</Link>
            ))}
          </div>
        </div>
        <div>
          <h2 className="mb-2.5 font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">Popular Radio Genres</h2>
          <div className="flex flex-wrap gap-x-3 gap-y-1.5">
            {SEO_GENRES.map((g) => (
              <Link key={g.slug} href={`/genre/${g.slug}`} className="hover:text-indigo-600 dark:hover:text-indigo-400">{g.label} Radio</Link>
            ))}
          </div>
        </div>
        <p className="text-[11px] text-slate-400 dark:text-slate-500">Atlas Radio — Stream live FM, AM, and online radio stations from over 200 countries worldwide for free.</p>
      </div>
    
        <nav aria-label="Site pages" className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs">
          <Link href="/about" className="hover:underline">About</Link>
          <Link href="/privacy" className="hover:underline">Privacy Policy</Link>
          <Link href="/contact" className="hover:underline">Contact &amp; Sponsorships</Link>
        </nav>
      </footer>
  );
}

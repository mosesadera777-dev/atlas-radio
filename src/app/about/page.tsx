import type { Metadata } from "next";
import Link from "next/link";
import SeoFooter from "@/components/SeoFooter";

export const metadata: Metadata = {
  title: "About Atlas Radio | Global Live FM & Online Radio Directory",
  description:
    "Learn how Atlas Radio connects listeners worldwide to thousands of live FM, AM, and internet radio stations across over 200 countries for free.",
  alternates: { canonical: "https://atlas-radio.com/about" },
};

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <main className="mx-auto max-w-3xl space-y-6 px-4 pb-8 pt-10">
        <Link
          href="/"
          className="inline-flex items-center text-xs font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
        >
          ← Back to Live Radio Explorer
        </Link>

        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">About Atlas Radio</h1>

        <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          <strong>Atlas Radio</strong> is a free, browser-based global radio directory designed to
          make live broadcasts from every corner of the planet accessible in one click, with no
          sign-up walls or intrusive pop-ups.
        </p>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            What You Can Do on Atlas Radio
          </h2>
          <ul className="list-disc space-y-1.5 pl-5 text-sm text-slate-600 dark:text-slate-300">
            <li>Stream live FM, AM, and internet radio stations from over 200 countries and territories.</li>
            <li>Filter broadcasts by country, musical genre, or spoken language in real time.</li>
            <li>Use <strong>Teleport</strong> to jump instantly into random local stations across global timezones.</li>
            <li>Save personal Favorites, track recent listening history, and set a Sleep Timer for overnight listening.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Broadcaster &amp; Partner Inquiries
          </h2>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Station owners, independent podcasters, and audio brands looking to feature a station or
            partner with Atlas Radio can reach us anytime via our{" "}
            <Link href="/contact" className="font-medium text-indigo-600 underline dark:text-indigo-400">
              Contact &amp; Sponsorships page
            </Link>
            .
          </p>
        </section>
      </main>
      <SeoFooter />
    </div>
  );
}

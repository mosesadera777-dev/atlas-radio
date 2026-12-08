import type { Metadata } from "next";
import Link from "next/link";
import SeoFooter from "@/components/SeoFooter";

export const metadata: Metadata = {
  title: "Privacy Policy | Atlas Radio",
  description:
    "Read the Atlas Radio privacy policy covering local browser storage, third-party audio streams, cookies, and partner disclosures.",
  alternates: { canonical: "https://atlas-radio.com/privacy" },
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <main className="mx-auto max-w-3xl space-y-6 px-4 pb-8 pt-10">
        <Link
          href="/"
          className="inline-flex items-center text-xs font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
        >
          ← Back to Live Radio Explorer
        </Link>

        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Privacy Policy</h1>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Last updated: December 2026</p>
        </div>

        <section className="space-y-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            1. Overview &amp; Local Storage
          </h2>
          <p>
            Atlas Radio (https://atlas-radio.com) respects your privacy. Your saved favorite
            stations, recent listening history, theme preference, and banner dismissal settings are
            stored locally in your browser via localStorage and are not sold to third parties.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            2. Third-Party Radio Streams
          </h2>
          <p>
            When you play a radio station, your browser connects directly to the audio stream URL
            provided by that broadcaster. Broadcasters may receive standard connection metadata
            (such as your IP address and browser user-agent) necessary to deliver the audio stream.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            3. Advertising, Cookies &amp; Affiliate Disclosures
          </h2>
          <p>
            Atlas Radio may display clearly labeled partner links, station sponsorships, or
            third-party advertising networks (such as Google AdSense). Third-party vendors may use
            cookies or web beacons to serve ads based on prior visits to this or other websites.
            Some partner links on this site are affiliate links, meaning we may earn a commission at
            no extra cost to you if you sign up or purchase through them.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">4. Contact</h2>
          <p>
            If you have any questions regarding privacy, copyright, or broadcaster listings, please
            reach out via our{" "}
            <Link href="/contact" className="font-medium text-indigo-600 underline dark:text-indigo-400">
              Contact page
            </Link>
            .
          </p>
        </section>
      </main>
      <SeoFooter />
    </div>
  );
}

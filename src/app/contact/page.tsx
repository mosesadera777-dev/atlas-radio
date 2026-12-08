import type { Metadata } from "next";
import Link from "next/link";
import SeoFooter from "@/components/SeoFooter";

const EMAIL = "mosesadera777@gmail.com";

export const metadata: Metadata = {
  title: "Contact & Station Sponsorships | Atlas Radio",
  description:
    "Contact Atlas Radio for station submissions, featured station sponsorships, partner advertising, or general support.",
  alternates: { canonical: "https://atlas-radio.com/contact" },
};

export default function ContactPage() {
  const card =
    "rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900";
  const link =
    "inline-flex text-sm font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400";

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <main className="mx-auto max-w-3xl space-y-6 px-4 pb-8 pt-10">
        <Link
          href="/"
          className="inline-flex items-center text-xs font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
        >
          ← Back to Live Radio Explorer
        </Link>

        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Contact &amp; Sponsorships</h1>

        <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          Have a question, want to update a station stream, or interested in featuring your radio
          station or brand on Atlas Radio? Reach out using the channels below.
        </p>

        <section className={card}>
          <h2 className="text-base font-semibold">Featured Station &amp; Partner Slots</h2>
          <p className="mt-1 mb-3 text-sm text-slate-600 dark:text-slate-300">
            Promote your live radio station, podcast network, or audio product in our non-intrusive
            partner placement across 200+ country pages.
          </p>
          <a
            className={link}
            href={`mailto:${EMAIL}?subject=Atlas%20Radio%20Sponsorship%20Inquiry`}
          >
            Email Sponsorship Team →
          </a>
        </section>

        <section className={card}>
          <h2 className="text-base font-semibold">General Support &amp; Stream Updates</h2>
          <p className="mt-1 mb-3 text-sm text-slate-600 dark:text-slate-300">
            Need to report a broken stream URL, request a station removal, or share feedback on
            Atlas Radio?
          </p>
          <a className={link} href={`mailto:${EMAIL}?subject=Atlas%20Radio%20Support`}>
            Send Support Email →
          </a>
        </section>
      </main>
      <SeoFooter />
    </div>
  );
}

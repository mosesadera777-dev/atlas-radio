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

function gmailLink(subject: string) {
  return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(EMAIL)}&su=${encodeURIComponent(subject)}`;
}

function mailtoLink(subject: string) {
  return `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}`;
}

export default function ContactPage() {
  const card =
    "rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900";
  const primary =
    "inline-flex items-center justify-center rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-indigo-500 transition-colors";
  const secondary =
    "inline-flex items-center justify-center rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 transition-colors";

  const sponsorSubject = "Atlas Radio Sponsorship Inquiry";
  const supportSubject = "Atlas Radio Support";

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
          station or brand on Atlas Radio? Email us at{" "}
          <span className="select-all font-medium text-slate-900 dark:text-white">{EMAIL}</span>{" "}
          or use the buttons below.
        </p>

        <section className={card}>
          <h2 className="text-base font-semibold">Featured Station &amp; Partner Slots</h2>
          <p className="mb-3 mt-1 text-sm text-slate-600 dark:text-slate-300">
            Promote your live radio station, podcast network, or audio product in our non-intrusive
            partner placement across 200+ country pages.
          </p>
          <div className="flex flex-wrap gap-2">
            <a
              className={primary}
              href={gmailLink(sponsorSubject)}
              target="_blank"
              rel="noopener noreferrer"
            >
              Write in Gmail ↗
            </a>
            <a className={secondary} href={mailtoLink(sponsorSubject)}>
              Open mail app
            </a>
          </div>
        </section>

        <section className={card}>
          <h2 className="text-base font-semibold">General Support &amp; Stream Updates</h2>
          <p className="mb-3 mt-1 text-sm text-slate-600 dark:text-slate-300">
            Need to report a broken stream URL, request a station removal, or share feedback on
            Atlas Radio?
          </p>
          <div className="flex flex-wrap gap-2">
            <a
              className={primary}
              href={gmailLink(supportSubject)}
              target="_blank"
              rel="noopener noreferrer"
            >
              Write in Gmail ↗
            </a>
            <a className={secondary} href={mailtoLink(supportSubject)}>
              Open mail app
            </a>
          </div>
        </section>
      </main>
      <SeoFooter />
    </div>
  );
}

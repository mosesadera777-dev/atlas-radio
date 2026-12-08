"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ACTIVE_SPONSOR } from "@/lib/sponsors";

const DISMISS_KEY = "atlas_radio_sponsor_dismissed_at";
const DISMISS_TTL_MS = 24 * 60 * 60 * 1000;

export default function SponsorBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!ACTIVE_SPONSOR.enabled) return;
    try {
      const raw = localStorage.getItem(DISMISS_KEY);
      if (raw) {
        const at = Number(raw);
        if (!Number.isNaN(at) && Date.now() - at < DISMISS_TTL_MS) return;
      }
    } catch {
      // ignore storage errors
    }
    setVisible(true);
  }, []);

  if (!ACTIVE_SPONSOR.enabled || !visible) return null;

  const handleDismiss = () => {
    setVisible(false);
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {
      // ignore storage errors
    }
  };

  const isExternal = ACTIVE_SPONSOR.href.startsWith("http");
  const btn =
    "inline-flex items-center justify-center rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-indigo-500 transition-colors";

  return (
    <aside
      aria-label="Sponsored partner recommendation"
      className="relative mb-5 overflow-hidden rounded-2xl border border-slate-200/90 bg-gradient-to-r from-slate-50 via-white to-indigo-50/40 px-4 py-3 shadow-sm dark:border-slate-800/90 dark:from-slate-900/90 dark:via-slate-900/80 dark:to-indigo-950/30"
    >
      <div className="flex flex-col gap-3 pr-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-500/10 text-base dark:bg-indigo-400/10"
          >
            {ACTIVE_SPONSOR.icon}
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-full border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-500/10 dark:text-indigo-300">
                {ACTIVE_SPONSOR.badge}
              </span>
              <Link
                href="/contact?inquiry=sponsorship"
                className="text-[11px] text-slate-400 transition-colors hover:text-indigo-600 dark:text-slate-500 dark:hover:text-indigo-400"
              >
                Advertise here
              </Link>
            </div>
            <p className="mt-1 text-xs font-semibold text-slate-900 dark:text-white sm:text-sm">
              {ACTIVE_SPONSOR.title}
            </p>
            <p className="mt-0.5 line-clamp-2 text-xs text-slate-600 dark:text-slate-400">
              {ACTIVE_SPONSOR.description}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {isExternal ? (
            <a
              href={ACTIVE_SPONSOR.href}
              target="_blank"
              rel="sponsored noopener noreferrer"
              className={btn}
            >
              {ACTIVE_SPONSOR.ctaLabel} ↗
            </a>
          ) : (
            <Link href={ACTIVE_SPONSOR.href} className={btn}>
              {ACTIVE_SPONSOR.ctaLabel} →
            </Link>
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={handleDismiss}
        aria-label="Dismiss partner notice"
        title="Hide for 24 hours"
        className="absolute right-2.5 top-2.5 flex h-6 w-6 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-200/70 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
      >
        ✕
      </button>
    </aside>
  );
}

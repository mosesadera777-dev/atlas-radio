"use client";

import { useEffect, useState } from "react";
import { useCaptions } from "@/store/captions";
import { usePlayer } from "@/store/player";
import { LOCALES, localeLabel, resolveLocale } from "@/lib/locales";
import {
  acceptConsent,
  clearCaptions,
  closeCaptions,
  cycleCaptionSize,
  openCaptions,
  restartCaptions,
  setCaptionLocale,
  setOnDevice,
} from "@/lib/captions";

const SIZE_CLASSES = ["text-base", "text-lg sm:text-xl", "text-xl sm:text-2xl"];
const VISIBLE_LINES = 3;

export function CaptionsButton() {
  const open = useCaptions((s) => s.open);

  return (
    <button
      onClick={() => (open ? closeCaptions() : openCaptions())}
      aria-pressed={open}
      aria-label="Live captions (experimental)"
      title="Live captions (experimental)"
      className={`rounded-md border px-1.5 py-0.5 text-xs font-bold tracking-wide transition-colors ${
        open
          ? "border-indigo-600 bg-indigo-600 text-white"
          : "border-slate-400 text-slate-500 hover:border-indigo-500 hover:text-slate-900 dark:border-slate-500 dark:text-slate-400 dark:hover:text-white"
      }`}
    >
      CC
    </button>
  );
}

const small =
  "rounded-md border border-white/20 px-2 py-1 text-xs text-slate-200 hover:border-white/50 hover:text-white";

export function CaptionsPanel() {
  const open = useCaptions((s) => s.open);
  const status = useCaptions((s) => s.status);
  const message = useCaptions((s) => s.message);
  const lines = useCaptions((s) => s.lines);
  const interim = useCaptions((s) => s.interim);
  const locale = useCaptions((s) => s.locale);
  const onDevice = useCaptions((s) => s.onDevice);
  const onDeviceAvailable = useCaptions((s) => s.onDeviceAvailable);
  const size = useCaptions((s) => s.size);
  const station = usePlayer((s) => s.current);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const id = setTimeout(() => setCopied(false), 1500);
    return () => clearTimeout(id);
  }, [copied]);

  if (!open) return null;

  const detected = localeLabel(resolveLocale("auto", station));
  const speech = lines.filter((l) => !l.marker);
  const shown = lines.slice(-VISIBLE_LINES);

  async function copy() {
    try {
      await navigator.clipboard.writeText(speech.map((l) => l.text).join("\n"));
      setCopied(true);
    } catch {
      /* clipboard blocked: nothing to do */
    }
  }

  return (
    <div
      role="region"
      aria-label="Live captions"
      className="absolute inset-x-0 bottom-full z-30 border-t border-white/10 bg-slate-950/90 text-white backdrop-blur-md"
    >
      <div className="mx-auto max-w-3xl px-4 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-auto text-xs font-semibold uppercase tracking-wide text-indigo-300">
            Live captions · experimental
          </span>

          <select
            value={locale}
            onChange={(e) => setCaptionLocale(e.target.value)}
            aria-label="Caption language"
            className="max-w-[10rem] rounded-md border border-white/20 bg-slate-900 px-2 py-1 text-xs text-white"
          >
            <option value="auto">Auto ({detected})</option>
            {LOCALES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.label}
              </option>
            ))}
          </select>

          {onDeviceAvailable && (
            <label className="flex items-center gap-1 text-xs text-slate-200">
              <input
                type="checkbox"
                checked={onDevice}
                onChange={(e) => void setOnDevice(e.target.checked)}
                className="accent-indigo-500"
              />
              Private
            </label>
          )}

          <button onClick={cycleCaptionSize} className={small} aria-label="Change text size">
            Aa
          </button>
          <button onClick={copy} disabled={speech.length === 0} className={`${small} disabled:opacity-40`}>
            {copied ? "Copied" : "Copy"}
          </button>
          <button onClick={clearCaptions} disabled={lines.length === 0} className={`${small} disabled:opacity-40`}>
            Clear
          </button>
          <button onClick={closeCaptions} className={small} aria-label="Turn captions off">
            ✕
          </button>
        </div>

        <div className="mt-3 min-h-[4.5rem]">
          {status === "unsupported" && (
            <p className="text-sm text-slate-300">
              Live captions need desktop Chrome, Edge or Opera (version 135 or newer). They
              transcribe the radio’s audio directly, so no microphone is needed. This browser
              can’t do that yet.
            </p>
          )}

          {status === "needs-consent" && (
            <div className="space-y-3 text-sm text-slate-200">
              <p>
                Captions send the station’s audio to your browser’s speech service (Google for
                Chrome, Microsoft for Edge) to turn it into text. Turn on <strong>Private</strong>{" "}
                (if shown) to keep it on this device. Captions can be inaccurate, and work best
                for talk and news, not music.
              </p>
              <div className="flex gap-2">
                <button
                  onClick={acceptConsent}
                  className="rounded-full bg-indigo-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-indigo-500"
                >
                  Turn on captions
                </button>
                <button onClick={closeCaptions} className={small}>
                  Cancel
                </button>
              </div>
            </div>
          )}

          {status === "waiting" && (
            <p className="text-sm text-slate-300">
              {message || "Press play on a station and captions will appear here."}
            </p>
          )}

          {status === "unreadable" && (
            <p className="text-sm text-slate-300">
              This station doesn’t allow its audio to be transcribed. Many don’t. Try another
              station, ideally a talk or news one.
            </p>
          )}

          {status === "downloading" && (
            <p className="text-sm text-slate-300">{message || "Downloading the language pack…"}</p>
          )}

          {status === "error" && (
            <div className="space-y-2 text-sm">
              <p className="text-red-300">{message}</p>
              <button onClick={restartCaptions} className={small}>
                Try again
              </button>
            </div>
          )}

          {status === "listening" && (
            <>
              {shown.length === 0 && !interim ? (
                <p className="text-sm text-slate-300">
                  Listening in {localeLabel(resolveLocale(locale, station))}… captions work best on
                  talk and news, not music.
                </p>
              ) : (
                <div className={`space-y-1 leading-snug ${SIZE_CLASSES[size]}`}>
                  <div role="log" aria-live="polite" className="space-y-1">
                    {shown.map((l) =>
                      l.marker ? (
                        <p key={l.id} className="text-xs text-slate-400">
                          {l.text}
                        </p>
                      ) : (
                        <p key={l.id}>{l.text}</p>
                      )
                    )}
                  </div>
                  {interim && (
                    <p aria-hidden="true" className="italic text-slate-400">
                      {interim}
                    </p>
                  )}
                </div>
              )}
              {message && <p className="mt-2 text-xs text-amber-300">{message}</p>}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

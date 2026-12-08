"use client";

import { useState } from "react";
import { Code, Check, Copy, X } from "lucide-react";

interface EmbedStation {
  name: string;
  url_resolved?: string | null;
  url?: string | null;
  country?: string | null;
  favicon?: string | null;
}

const esc = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

export default function EmbedButton({ station }: { station: EmbedStation }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const streamUrl = station.url_resolved || station.url || "";
  if (!streamUrl) return null;

  const stationName = (station.name || "Radio").trim();
  const params = new URLSearchParams({ name: stationName, stream: streamUrl });
  if (station.country) params.set("country", station.country);
  if (station.favicon) params.set("favicon", station.favicon);
  const query = params.toString();

  const embedSrc = `https://atlas-radio.com/embed?${query}`;
  const iframeCode = `<iframe src="${esc(embedSrc)}" width="100%" height="84" style="border:0;border-radius:14px;overflow:hidden;" allow="autoplay" loading="lazy" title="${esc(stationName)} - Atlas Radio"></iframe>`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(iframeCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard blocked: the textarea is still selectable
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        title="Embed this radio player on your website"
        aria-label={`Embed ${stationName}`}
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-100 hover:text-indigo-600 dark:hover:bg-slate-800 dark:hover:text-indigo-400"
      >
        <Code className="h-4 w-4" />
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-slate-800 dark:bg-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Embed {stationName}
                </h3>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Copy and paste this snippet into any website, WordPress blog, or church page.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close embed modal"
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 overflow-hidden rounded-xl border border-slate-800">
              <iframe
                src={`/embed?${query}`}
                width="100%"
                height="84"
                style={{ border: 0 }}
                title="Embed preview"
              />
            </div>

            <div className="mt-4">
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                HTML Embed Code
              </label>
              <textarea
                readOnly
                rows={4}
                value={iframeCode}
                onFocus={(e) => e.currentTarget.select()}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 font-mono text-xs text-slate-800 focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200"
              />
            </div>

            <div className="mt-4 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Close
              </button>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-indigo-500"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? "Copied!" : "Copy Embed Code"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

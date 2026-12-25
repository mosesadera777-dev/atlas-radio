"use client";

import { useState } from "react";
import { Check, Code, Copy } from "lucide-react";
import { SITE_URL } from "@/config/site";
import type { Station } from "@/types/station";
import Dialog from "./Dialog";

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export default function EmbedButton({ station, label }: { station: Station; label?: string }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const stream = station.url_resolved;
  if (!stream) return null;

  const name = (station.name || "Radio").trim();
  const params = new URLSearchParams({ name, stream });
  if (station.country) params.set("country", station.country);
  if (station.favicon) params.set("favicon", station.favicon);
  const query = params.toString();
  const code = `<iframe src="${esc(`${SITE_URL}/embed?${query}`)}" width="100%" height="84" style="border:0;border-radius:8px;overflow:hidden" allow="autoplay" loading="lazy" title="${esc(name)}, live on Atlas Radio"></iframe>`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard blocked: the text can still be selected */
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        title="Put this player on your website"
        aria-label={`Embed ${name}`}
        className={label ? "key min-h-12" : "key-flat"}
      >
        <Code className="size-[1.1rem]" aria-hidden="true" />
        {label}
      </button>
      <Dialog open={open} onClose={() => setOpen(false)} title={`Embed ${name}`}>
        <p className="text-muted">Paste this code into any website or blog to show a small player for this station.</p>
        <iframe src={`/embed?${query}`} width="100%" height="84" title="Preview of the embedded player" className="mt-4 rounded-lg" />
        <label className="mt-4 block text-sm font-semibold" htmlFor={`embed-${station.stationuuid}`}>
          HTML code
        </label>
        <textarea
          id={`embed-${station.stationuuid}`}
          readOnly
          rows={4}
          value={code}
          onFocus={(e) => e.currentTarget.select()}
          className="well readout mt-1.5 w-full p-3 text-xs"
        />
        <button type="button" onClick={copy} className="key key-main mt-3">
          {copied ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
          {copied ? "Copied" : "Copy code"}
        </button>
      </Dialog>
    </>
  );
}

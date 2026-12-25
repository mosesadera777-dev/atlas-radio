"use client";

import { useRef, useState } from "react";
import { Check, Copy, ExternalLink, Search } from "lucide-react";
import { useDismiss } from "@/lib/use-dismiss";

const search = (title: string) => {
  const q = encodeURIComponent(title);
  return [
    { label: "Spotify", href: `https://open.spotify.com/search/${q}` },
    { label: "YouTube", href: `https://www.youtube.com/results?search_query=${q}` },
  ];
};

function External({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center justify-between gap-3 rounded-md px-3 py-2 hover:bg-line"
    >
      {children}
      <ExternalLink className="size-3.5 text-muted" aria-hidden="true" />
    </a>
  );
}

/** Where to hear or identify the current song. */
export default function SongLinks({ title, link }: { title: string | null; link: string | null }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useDismiss(open, () => setOpen(false), box);

  async function copy() {
    if (!title) return;
    try {
      await navigator.clipboard.writeText(title);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard blocked: nothing to do */
    }
  }

  return (
    <div ref={box} className="sm:relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label="Find this song"
        title="Find this song"
        className="key-flat"
      >
        <Search className="size-[1.1rem]" aria-hidden="true" />
      </button>
      {open && (
        <div
          role="dialog"
          aria-label="Find this song"
          className="panel rise absolute inset-x-3 bottom-full z-40 mb-2 p-2 text-[0.95rem] text-ink shadow-xl sm:inset-x-auto sm:right-0 sm:w-64"
        >
          {title ? (
            <>
              <p className="px-3 pb-2 pt-1 font-semibold leading-snug">{title}</p>
              {link && <External href={link}>Song details</External>}
              {search(title).map((s) => (
                <External key={s.label} href={s.href}>
                  {s.label}
                </External>
              ))}
              <button
                type="button"
                onClick={copy}
                className="flex w-full items-center justify-between gap-3 rounded-md px-3 py-2 text-left hover:bg-line"
              >
                {copied ? "Copied" : "Copy the title"}
                {copied ? (
                  <Check className="size-4 text-tune" aria-hidden="true" />
                ) : (
                  <Copy className="size-4 text-muted" aria-hidden="true" />
                )}
              </button>
            </>
          ) : (
            <>
              <p className="px-3 pb-2 pt-1 leading-snug text-muted">
                This station doesn’t send song titles. A listening app can recognize the song from its sound.
              </p>
              <External href="https://www.shazam.com/">Open Shazam</External>
            </>
          )}
        </div>
      )}
    </div>
  );
}

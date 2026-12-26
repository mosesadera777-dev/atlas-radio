"use client";

import { useState } from "react";
import { Check, ClipboardPaste, Copy } from "lucide-react";
import { pack, settle, unpack, type IconNotice } from "@/lib/new-icon";
import { useLibrary } from "@/store/library";
import { usePwa } from "@/store/pwa";
import { useSavedTracks } from "@/store/saved-tracks";
import Dialog from "./Dialog";

const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

function close() {
  try {
    settle(localStorage);
  } catch {
    /* storage blocked: the notice comes back next time */
  }
  usePwa.setState({ iconNotice: null });
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section aria-label={title} className="panel rise fixed inset-x-3 bottom-28 z-50 mx-auto max-w-sm bg-raised p-4 shadow-2xl">
      <div className="flex items-start gap-3.5">
        {/* eslint-disable-next-line @next/next/no-img-element -- a small static file, already in the offline copy */}
        <img src="/icons/v2-apple-touch-icon.png" alt="" width={52} height={52} className="shrink-0 rounded-xl" />
        <div className="min-w-0">
          <p className="font-semibold">{title}</p>
          {children}
        </div>
      </div>
    </section>
  );
}

/** In the old copy of the app: why the icon is still the old one, and how to swap it. */
function Offer() {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState<boolean | null>(null);

  async function copy() {
    try {
      await navigator.clipboard.writeText(pack(localStorage));
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <>
      <Panel title="Atlas Radio has a new logo">
        <p className="mt-1 text-sm text-muted">
          Your Home Screen may still show the purple one. Swapping it takes a minute or two, and your favorites come along.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" onClick={() => setOpen(true)} className="key key-main">
            Show me how
          </button>
          <button type="button" onClick={close} className="key">
            No, thanks
          </button>
        </div>
      </Panel>
      <Dialog open={open} onClose={() => setOpen(false)} title="Get the new icon">
        <p className="text-muted">An iPhone or iPad keeps the icon from the day an app was added. So add Atlas Radio once more:</p>
        <ol className="mt-4 list-decimal space-y-4 pl-5 marker:text-needle">
          <li>
            Copy your favorites, saved songs and settings.
            <button type="button" onClick={copy} className="key key-main mt-2 flex">
              {copied ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
              {copied ? "Copied" : "Copy favorites"}
            </button>
            {copied === false && (
              <span role="alert" className="mt-2 block text-sm">
                That did not work. Please tap the button once more.
              </span>
            )}
          </li>
          <li>
            Open <strong>atlas-radio.com</strong> in Safari. Tap the three dots, then <strong>Share</strong>, then{" "}
            <strong>Add to Home Screen</strong>. On older iPhones, Share is in the toolbar.
          </li>
          <li>
            Open the new icon and tap <strong>Paste favorites</strong>.
          </li>
          <li>When your favorites are there, touch and hold the old icon and remove it.</li>
        </ol>
      </Dialog>
    </>
  );
}

/** In the new copy: takes over what the old one had. */
function Paste() {
  const [state, setState] = useState<"ask" | "blocked" | "wrong" | "done">("ask");
  const favorites = useLibrary((s) => s.favorites.length);
  const songs = useSavedTracks((s) => s.tracks.length);

  async function paste() {
    try {
      const text = await navigator.clipboard.readText();
      if (!unpack(text.trim(), localStorage)) return setState("wrong");
    } catch {
      return setState("blocked");
    }
    useLibrary.getState().hydrate();
    useSavedTracks.getState().hydrate();
    setState("done");
  }

  if (state === "done") {
    return (
      <Panel title="Your favorites are here">
        <p role="status" className="mt-1 text-sm text-muted">
          {count(favorites, "favorite", "favorites")} and {count(songs, "saved song", "saved songs")} came along. Now you can touch and
          hold the old icon and remove it.
        </p>
        {/* Theme, volume and alarm are read when the app starts. */}
        <button type="button" onClick={() => window.location.reload()} className="key key-main mt-3">
          Done
        </button>
      </Panel>
    );
  }
  return (
    <Panel title="Moving from the old icon?">
      <p className="mt-1 text-sm text-muted">If you copied your favorites there, paste them here. Your phone may ask you to allow it.</p>
      {state !== "ask" && (
        <p role="alert" className="mt-2 text-sm">
          {state === "wrong"
            ? "Those are not your favorites. Open the old icon, copy them once more and come back."
            : "Nothing was pasted. Tap the button once more and allow it."}
        </p>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={paste} className="key key-main">
          <ClipboardPaste className="size-4" aria-hidden="true" />
          Paste favorites
        </button>
        <button type="button" onClick={close} className="key">
          Skip
        </button>
      </div>
    </Panel>
  );
}

export default function NewIcon({ notice }: { notice: IconNotice }) {
  return notice === "offer" ? <Offer /> : <Paste />;
}

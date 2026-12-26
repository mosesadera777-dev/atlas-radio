"use client";

import Link from "next/link";
import { Play, X } from "lucide-react";
import { FILM } from "@/content/how-to";
import { markKnown } from "@/lib/guest";

/** Shows newcomers the way to the film. Hidden for everybody else, see lib/guest.ts. */
export default function NewHere() {
  return (
    <div className="panel mt-4 hidden w-fit max-w-full items-center gap-1 pr-1 guest:flex sm:mt-6">
      <Link href="/how-it-works" className="group flex min-w-0 items-center gap-3 rounded-md p-1.5 pr-1 sm:gap-3.5 sm:p-2 sm:pr-1">
        <span className="relative shrink-0 overflow-hidden rounded-sm">
          {/* eslint-disable-next-line @next/next/no-img-element -- a small static file */}
          <img src={FILM.thumb} alt="" width={48} height={60} loading="lazy" className="block h-12 w-auto sm:h-15" />
          <span className="absolute inset-0 grid place-items-center bg-black/25">
            <Play className="size-5 text-white" fill="currentColor" aria-hidden="true" />
          </span>
        </span>
        <span className="leading-snug">
          <strong className="block font-semibold">New here?</strong>
          <span className="text-[0.95rem] text-muted group-hover:text-ink">See how it works in {FILM.seconds} seconds</span>
        </span>
      </Link>
      <button type="button" onClick={markKnown} aria-label="Close this hint" className="key-flat shrink-0">
        <X className="size-4" aria-hidden="true" />
      </button>
    </div>
  );
}

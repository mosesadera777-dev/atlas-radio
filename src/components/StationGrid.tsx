"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Station } from "@/types/station";
import StationCard from "./StationCard";

const PHONE_CARDS = 10; // on phones the rest waits behind a key, so that the text below is within reach

/**
 * Grid of station cards. Cards below the fold rise into place as they scroll
 * into view. Cards that are already visible are never hidden, and GSAP loads
 * after the page is ready, so the animation cannot delay the first paint.
 */
export default function StationGrid({
  stations,
  headingLevel,
  notes,
  children,
}: {
  stations: Station[];
  headingLevel?: 2 | 3;
  /** A sentence for some of the cards, by station UUID. */
  notes?: Record<string, string>;
  /** Shown below the cards once all of them are visible. */
  children?: ReactNode;
}) {
  const grid = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const short = !open && stations.length > PHONE_CARDS + 2;
  const list = stations.map((s) => s.stationuuid).join();

  useEffect(() => {
    let undo = () => {};
    let gone = false;
    void import("@/lib/motion").then(({ gsap, MOTION_OK, ScrollTrigger }) => {
      if (gone) return;
      const media = gsap.matchMedia();
      undo = () => media.revert();
      media.add(MOTION_OK, () => {
        const below = gsap.utils
          .toArray<HTMLElement>("[data-reveal]", grid.current)
          .filter((card) => !card.dataset.shown && card.getBoundingClientRect().top > window.innerHeight);
        if (below.length === 0) return;
        // Transparent, not hidden: the Tab key must still reach the cards.
        gsap.set(below, { opacity: 0, y: 20 });
        ScrollTrigger.batch(below, {
          start: "top 94%",
          once: true,
          onEnter: (cards) => {
            cards.forEach((card) => ((card as HTMLElement).dataset.shown = "1"));
            gsap.to(cards, { opacity: 1, y: 0, duration: 0.45, stagger: 0.05, clearProps: "transform,opacity" });
          },
        });
      });
    });
    return () => {
      gone = true;
      undo();
    };
  }, [list]);

  return (
    <>
      <div
        ref={grid}
        className={`grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-2 lg:grid-cols-3 ${short ? "max-sm:[&>:nth-child(n+11)]:hidden" : ""}`}
      >
        {stations.map((s) => (
          <StationCard key={s.stationuuid} station={s} headingLevel={headingLevel} note={notes?.[s.stationuuid]} />
        ))}
      </div>
      {short && (
        <button type="button" onClick={() => setOpen(true)} className="key mt-4 min-h-11 w-full sm:hidden">
          Show all {stations.length} stations
        </button>
      )}
      {children && <div className={short ? "max-sm:hidden" : ""}>{children}</div>}
    </>
  );
}

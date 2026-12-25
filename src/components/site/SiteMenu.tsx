"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { ABOUT_NAV, BROWSE_NAV, LEGAL_NAV } from "@/config/nav";
import { useDismiss } from "@/lib/use-dismiss";
import { DisplaySettings } from "./DisplayMenu";

/** Menu for phones and tablets. The same links are in the footer of every page. */
export default function SiteMenu() {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const close = () => setOpen(false);
  useDismiss(open, close, box);

  return (
    <div ref={box} className="lg:hidden">
      <button
        type="button"
        className="key key-square"
        aria-expanded={open}
        aria-controls="site-menu"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen((o) => !o)}
      >
        {open ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
      </button>
      {open && (
        <div
          id="site-menu"
          className="rise absolute inset-x-0 top-full z-40 max-h-[calc(100dvh-4rem)] overflow-y-auto border-b border-line bg-surface shadow-xl"
        >
          <div className="shell space-y-5 py-5">
            <nav aria-label="Menu">
              <ul className="divide-y divide-line border-y border-line">
                {[...BROWSE_NAV, ...ABOUT_NAV].map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} onClick={close} className="display block py-3 text-xl">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
              <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted">
                {LEGAL_NAV.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} onClick={close} className="hover:text-ink">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <DisplaySettings />
          </div>
        </div>
      )}
    </div>
  );
}

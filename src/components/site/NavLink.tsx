"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const SECTIONS: Record<string, string> = {
  "/countries": "/country/",
  "/genres": "/genre/",
  "/stations": "/station/",
};

/** A header link that knows when its section is open. */
export default function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  const path = usePathname();
  const active = path === href || (SECTIONS[href] !== undefined && path.startsWith(SECTIONS[href]));
  return (
    <Link
      href={href}
      aria-current={path === href ? "page" : active ? "true" : undefined}
      className={`relative flex h-full items-center px-2.5 text-[0.95rem] font-medium transition-colors hover:text-ink ${
        active ? "text-ink" : "text-muted"
      }`}
    >
      {children}
      {active && <span aria-hidden="true" className="absolute inset-x-2.5 bottom-0 h-[3px] bg-needle" />}
    </Link>
  );
}

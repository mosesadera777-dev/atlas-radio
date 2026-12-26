export interface NavItem {
  href: string;
  label: string;
}

export const BROWSE_NAV: NavItem[] = [
  { href: "/countries", label: "Countries" },
  { href: "/genres", label: "Genres" },
  { href: "/stations", label: "Stations" },
  { href: "/holiday-radio", label: "Holiday radio" },
];

export const ABOUT_NAV: NavItem[] = [
  { href: "/how-it-works", label: "How it works" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

/** Policy pages. They must stay reachable from every page. */
export const LEGAL_NAV: NavItem[] = [
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms of Service" },
  { href: "/dmca", label: "Copyright and DMCA" },
];

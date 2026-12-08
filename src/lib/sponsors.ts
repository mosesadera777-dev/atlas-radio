export interface SponsorOffer {
  id: string;
  badge: string;
  title: string;
  description: string;
  ctaLabel: string;
  href: string;
  icon: string;
  enabled: boolean;
}

/** Edit this file to swap in real affiliate links or direct sponsorships. */
export const ACTIVE_SPONSOR: SponsorOffer = {
  id: "atlas-partner-slot-1",
  badge: "Partner Pick",
  title: "Unlock Geo-Restricted Radio & Listen Privately Anywhere",
  description:
    "Stream international broadcasts without regional blocks and protect your connection on public Wi-Fi.",
  ctaLabel: "Explore Offer",
  href: "/contact?inquiry=sponsorship",
  icon: "🛡️",
  enabled: true,
};

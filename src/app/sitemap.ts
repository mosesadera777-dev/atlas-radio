import type { MetadataRoute } from "next";
import { PAGES_UPDATED, absoluteUrl } from "@/config/site";
import { countryStory, storyUpdated } from "@/content/countries";
import { GENRES_UPDATED } from "@/content/genres";
import { HOLIDAY_UPDATED } from "@/content/holiday";
import { NOTES_UPDATED } from "@/content/stations";
import { COUNTRIES } from "@/lib/countries";
import { STATION_PAGES, SYNCED_AT, countryListing, genreListing, latest, stationUpdated } from "@/lib/directory";
import { GENRES } from "@/lib/genres";

export const dynamic = "force-static";

/*
 * Every indexable page, with the day its content last changed: the later of
 * its text and its station data. The build time is not used, because Google
 * stops trusting dates that change without the page changing. "priority" and
 * "changefreq" are left out, because Google ignores them.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const page = (path: string, lastModified: string) => ({ url: absoluteUrl(path), lastModified });
  return [
    page("/", SYNCED_AT),
    page("/countries", SYNCED_AT),
    page("/genres", latest(GENRES_UPDATED, SYNCED_AT)),
    page("/stations", latest(NOTES_UPDATED, SYNCED_AT)),
    page("/holiday-radio", latest(HOLIDAY_UPDATED, SYNCED_AT)),
    ...COUNTRIES.map((c) => page(`/country/${c.slug}`, latest(storyUpdated(countryStory(c.code)), countryListing(c.code).updated))),
    ...GENRES.map((g) => page(`/genre/${g.slug}`, latest(GENRES_UPDATED, genreListing(g.slug).updated))),
    ...STATION_PAGES.map((s) => page(`/station/${s.slug}`, stationUpdated(s))),
    page("/how-it-works", PAGES_UPDATED.howItWorks),
    page("/about", PAGES_UPDATED.about),
    page("/contact", PAGES_UPDATED.contact),
    page("/privacy", PAGES_UPDATED.privacy),
    page("/terms", PAGES_UPDATED.terms),
    page("/dmca", PAGES_UPDATED.dmca),
  ];
}

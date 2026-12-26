import { SITE_DESCRIPTION, SITE_NAME, SITE_URL, absoluteUrl } from "@/config/site";
import { FILM, STEPS } from "@/content/how-to";
import { getCountry } from "@/lib/countries";
import { languageCode, stationLanguages } from "@/lib/languages";
import { stationTags, tagLabel } from "@/lib/tags";
import type { Station } from "@/types/station";

/** Structured data builders. See https://schema.org for the vocabulary. */
export type JsonLdNode = Record<string, unknown>;

const drop = (node: JsonLdNode): JsonLdNode =>
  Object.fromEntries(Object.entries(node).filter(([, v]) => v !== undefined && v !== "" && !(Array.isArray(v) && v.length === 0)));

const httpUrl = (url: string): string | undefined => (/^https?:\/\/[^\s]+$/i.test(url) ? url : undefined);

export interface Crumb {
  name: string;
  path: string;
}

export const breadcrumbList = (crumbs: Crumb[]): JsonLdNode => ({
  "@type": "BreadcrumbList",
  itemListElement: crumbs.map((c, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: c.name,
    item: absoluteUrl(c.path),
  })),
});

export const organization = (): JsonLdNode => ({
  "@type": "Organization",
  "@id": `${SITE_URL}/#organization`,
  name: SITE_NAME,
  url: SITE_URL,
  logo: { "@type": "ImageObject", url: absoluteUrl("/icons/v2-icon-512.png"), width: 512, height: 512 },
});

export const website = (): JsonLdNode => ({
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  name: SITE_NAME,
  url: SITE_URL,
  description: SITE_DESCRIPTION,
  inLanguage: "en",
  publisher: { "@id": `${SITE_URL}/#organization` },
});

function broadcaster(station: Station, id?: string, about?: string): JsonLdNode {
  const place = (station.state ?? "").trim();
  return drop({
    "@type": "RadioStation",
    "@id": id,
    name: station.name.trim(),
    description: about,
    url: httpUrl(station.homepage),
    image: httpUrl(station.favicon),
    address: drop({
      "@type": "PostalAddress",
      addressCountry: station.countrycode,
      // For stations with a page we know the town. For the others it is whatever people typed in.
      [station.slug ? "addressLocality" : "addressRegion"]: place.length < 40 ? place : undefined,
    }),
  });
}

/** UTC offset of a time zone on a given day, as "+03:00". */
export function utcOffset(timeZone: string, date: Date): string {
  const name = new Intl.DateTimeFormat("en-US", { timeZone, timeZoneName: "longOffset" })
    .formatToParts(date)
    .find((p) => p.type === "timeZoneName")?.value;
  return name?.replace("GMT", "") || "+00:00";
}

export function utcOffsetMinutes(timeZone: string, date: Date): number {
  const [hours, minutes] = utcOffset(timeZone, date).slice(1).split(":").map(Number);
  return (utcOffset(timeZone, date).startsWith("-") ? -1 : 1) * (hours * 60 + minutes);
}

/** What only the station's own page knows about it. */
interface OwnPage {
  path: string;
  about: string;
  timeZone: string;
  /** Day the time difference is worked out for, YYYY-MM-DD. */
  day: string;
}

/** A station as a broadcast service run by a radio station. */
export function broadcastService(station: Station, own?: OwnPage): JsonLdNode {
  const country = getCountry(station.countrycode);
  const page = own && absoluteUrl(own.path);
  return drop({
    "@type": "BroadcastService",
    "@id": page && `${page}#broadcast`,
    name: station.name.trim(),
    broadcastDisplayName: station.name.trim(),
    url: page ?? (station.slug ? absoluteUrl(`/station/${station.slug}`) : undefined),
    serviceType: "Radio broadcast",
    category: stationTags(station).slice(0, 5).map(tagLabel),
    inLanguage: stationLanguages(station).map((l) => languageCode(l) ?? l),
    areaServed: country && { "@type": "Country", name: country.name },
    broadcastTimezone: own && utcOffset(own.timeZone, new Date(`${own.day}T12:00:00Z`)),
    broadcaster: broadcaster(station, page && `${page}#station`, own?.about),
    potentialAction: page && { "@type": "ListenAction", target: page },
  });
}

interface CollectionPage {
  path: string;
  name: string;
  description: string;
  updated: string;
}

const collection = (page: CollectionPage, items: JsonLdNode[]): JsonLdNode => ({
  "@type": "CollectionPage",
  "@id": `${absoluteUrl(page.path)}#page`,
  url: absoluteUrl(page.path),
  name: page.name,
  description: page.description,
  dateModified: page.updated,
  inLanguage: "en",
  isPartOf: { "@id": `${SITE_URL}/#website` },
  mainEntity: {
    "@type": "ItemList",
    numberOfItems: items.length,
    itemListElement: items.map((item, i) => ({ "@type": "ListItem", position: i + 1, ...item })),
  },
});

/** A country or genre page: a list of stations, described in full. */
export const stationCollection = (page: CollectionPage, stations: Station[]): JsonLdNode =>
  collection(page, stations.map((s) => ({ item: broadcastService(s) })));

/** A hub: a list of links to other pages of the site. */
export const linkCollection = (page: CollectionPage, links: Crumb[]): JsonLdNode =>
  collection(page, links.map((l) => ({ name: l.name, url: absoluteUrl(l.path) })));

/** The how-to film, with its steps as key moments. Google wants an address with a time for each of them. */
export const howToFilm = ({ path, name, description }: { path: string; name: string; description: string }): JsonLdNode => ({
  "@type": "VideoObject",
  "@id": `${absoluteUrl(path)}#film`,
  name,
  description,
  thumbnailUrl: [absoluteUrl(FILM.poster)],
  contentUrl: absoluteUrl(FILM.file),
  uploadDate: `${FILM.made}T12:00:00Z`,
  duration: `PT${FILM.seconds}S`,
  inLanguage: "en",
  publisher: { "@id": `${SITE_URL}/#organization` },
  hasPart: STEPS.map((step, i) => ({
    "@type": "Clip",
    name: step.title,
    startOffset: Math.floor(step.at),
    endOffset: i + 1 < STEPS.length ? Math.floor(STEPS[i + 1].at) : FILM.seconds,
    url: `${absoluteUrl(path)}?t=${Math.floor(step.at)}`,
  })),
});

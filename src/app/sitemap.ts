import type { MetadataRoute } from "next";
import { SEO_COUNTRIES, SEO_GENRES, SITE_URL } from "@/lib/seo";
export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: SITE_URL, lastModified: now, changeFrequency: "daily", priority: 1.0 },
    ...SEO_GENRES.map((g) => ({ url: `${SITE_URL}/genre/${g.slug}`, lastModified: now, changeFrequency: "daily" as const, priority: 0.85 })),
    ...SEO_COUNTRIES.map((c) => ({ url: `${SITE_URL}/country/${c.slug}`, lastModified: now, changeFrequency: "weekly" as const, priority: 0.8 })),
  ];
}

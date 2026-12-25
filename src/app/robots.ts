import type { MetadataRoute } from "next";
import { SITE_URL } from "@/config/site";

export const dynamic = "force-static";

/*
 * Everything is open except two kinds of address that are not pages: the
 * now-playing service, and the "?_rsc=" copies of pages that Next.js fetches
 * while people click around. Without the second rule those show up in Search
 * Console as duplicates.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/*?_rsc="] },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}

import type { MetadataRoute } from "next";

import { INDEXABLE, SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  // Previews and *.vercel.app test copies stay out of search results (INDEXABLE).
  return {
    rules: INDEXABLE
      ? [
          {
            userAgent: "*",
            // CMS photos live under /api/media/file/ — they appear in share previews and
            // in Event structured data, so Google must be able to fetch them. The most
            // specific rule wins, so the rest of /api/ stays blocked.
            allow: ["/", "/api/media/file/"],
            disallow: ["/api/", "/admin"],
          },
        ]
      : [{ userAgent: "*", disallow: "/" }],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}

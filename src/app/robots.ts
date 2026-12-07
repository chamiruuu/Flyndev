import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

/** /robots.txt: every crawler is welcome; the visitor-city lookup under /api/ is not a page. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: "/api/" }],
    sitemap: `${site.url}/sitemap.xml`,
    host: site.url,
  };
}

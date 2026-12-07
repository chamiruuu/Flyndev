import type { MetadataRoute } from "next";
import { servicePages } from "@/data/servicePages";
import { projects, site } from "@/lib/site";

/** /sitemap.xml: every page search engines should know about. Flight logs follow `projects` automatically. */
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const pages = ["", "/flights", "/contact", "/privacy", "/terms"].map((p) => ({
    url: `${site.url}${p}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: p === "" ? 1 : p === "/flights" || p === "/contact" ? 0.8 : 0.3,
  }));
  const flights = projects.map((p) => ({
    url: `${site.url}/flights/${p.slug}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));
  const servicesList = servicePages.map((s) => ({
    url: `${site.url}/services/${s.slug}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));
  return [...pages, ...servicesList, ...flights];
}

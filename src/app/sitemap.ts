import type { MetadataRoute } from "next";
import { SEO_PAGES } from "@/lib/seoPages";
import { SITE } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: SITE.url, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE.url}/editor`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    ...SEO_PAGES.map((p) => ({ url: `${SITE.url}/${p.slug}`, lastModified: now, changeFrequency: "monthly" as const, priority: 0.8 })),
    ...["about", "privacy", "terms", "contact"].map((s) => ({ url: `${SITE.url}/${s}`, lastModified: now, changeFrequency: "yearly" as const, priority: 0.3 })),
  ];
}

export const dynamic = "force-static";

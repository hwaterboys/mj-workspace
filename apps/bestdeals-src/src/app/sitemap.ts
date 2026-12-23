import type { MetadataRoute } from "next";
import { isExpired, readDeals } from "@/lib/deals";
import { siteUrl, withTrailingSlash } from "@/lib/site";
import { categories, stores } from "@/lib/taxonomy";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  const now = new Date();
  const loc = (path: string) => `${base}${withTrailingSlash(path)}`;
  const pages: MetadataRoute.Sitemap = [
    { url: loc("/"), lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: loc("/deals"), lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: loc("/discounts"), lastModified: now, changeFrequency: "daily", priority: 0.7 },
    { url: loc("/about"), lastModified: now, changeFrequency: "monthly", priority: 0.4 },
    { url: loc("/disclosure"), lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: loc("/privacy"), lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: loc("/terms"), lastModified: now, changeFrequency: "yearly", priority: 0.3 },
  ];
  for (const c of categories) {
    pages.push({
      url: loc(`/category/${c.id}`),
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.8,
    });
  }
  for (const s of stores) {
    pages.push({
      url: loc(`/store/${s.id}`),
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.5,
    });
  }
  for (const d of readDeals()) {
    if (isExpired(d)) continue;
    pages.push({
      url: loc(`/deal/${d.slug}`),
      lastModified: new Date(d.createdAt),
      changeFrequency: "weekly",
      priority: 0.6,
    });
  }
  return pages;
}

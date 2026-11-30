import type { MetadataRoute } from "next";
import { storeCatalog } from "@/lib/server/store";
import { SITE_URL } from "@/lib/server/email";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { summaries } = await storeCatalog();
  const now = new Date();

  const staticEntries: MetadataRoute.Sitemap = [
    { url: SITE_URL, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/products`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/quote`, lastModified: now, changeFrequency: "weekly", priority: 0.6 },
    { url: `${SITE_URL}/contact`, lastModified: now, changeFrequency: "monthly", priority: 0.4 },
    { url: `${SITE_URL}/track`, lastModified: now, changeFrequency: "monthly", priority: 0.2 },
  ];

  const productEntries: MetadataRoute.Sitemap = summaries.map((p) => ({
    url: `${SITE_URL}/products/${p.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: p.featured ? 0.9 : 0.7,
  }));

  return [...staticEntries, ...productEntries];
}

import "server-only";
import { storeCatalog } from "@/lib/server/store";
import { SITE_URL } from "@/lib/server/email";
import { allPosts } from "@/lib/blog";
import { hubList } from "@/lib/blog-hubs";
import { mediaUrl } from "@/lib/media";

type Entry = { loc: string; lastmod?: string; images?: string[] };
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const today = () => new Date().toISOString().slice(0, 10);
const absUrl = (u: string) => (u.startsWith("http") ? u : `${SITE_URL}${u}`);

export const SITEMAPS = ["pages", "products", "guides", "guide-hubs"] as const;
export type SitemapName = (typeof SITEMAPS)[number];

export async function sitemapEntries(name: SitemapName): Promise<Entry[]> {
  const d = today();
  if (name === "pages") {
    const { categories } = await storeCatalog();
    return [
      "", "/products", "/business", "/international", "/quote", "/blog", "/about", "/artwork-guidelines", "/editorial-policy",
      "/contact", "/track", "/shipping-policy", "/refund-policy", "/terms", "/privacy",
    ].map((p) => ({ loc: `${SITE_URL}${p}`, lastmod: d })).concat(categories.map((c) => ({ loc: `${SITE_URL}/products?category=${c.id}`, lastmod: d })));
  }
  if (name === "products") {
    const { summaries } = await storeCatalog();
    return summaries.map((p) => ({ loc: `${SITE_URL}/products/${p.slug}`, lastmod: d, images: (p.images ?? []).slice(0, 5).map((k) => absUrl(mediaUrl(k))) }));
  }
  if (name === "guides") return allPosts().map((p) => ({ loc: `${SITE_URL}/blog/${p.slug}`, lastmod: p.date }));
  const latest = allPosts()[0]?.date ?? d;
  return (["industry", "topic", "market"] as const).flatMap((k) => hubList(k).map((h) => ({ loc: `${SITE_URL}/blog/${k}/${h.slug}`, lastmod: latest })));
}

export function urlsetXml(entries: Entry[]) {
  const body = entries
    .map((e) => `<url><loc>${esc(e.loc)}</loc>${e.lastmod ? `<lastmod>${e.lastmod}</lastmod>` : ""}${(e.images ?? []).map((i) => `<image:image><image:loc>${esc(i)}</image:loc></image:image>`).join("")}</url>`)
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${body}\n</urlset>\n`;
}

export function indexXml() {
  const d = today();
  const body = SITEMAPS.map((n) => `<sitemap><loc>${SITE_URL}/sitemaps/${n}.xml</loc><lastmod>${d}</lastmod></sitemap>`).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</sitemapindex>\n`;
}

export const xmlHeaders = { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600" };

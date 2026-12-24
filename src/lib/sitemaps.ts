import "server-only";
import { storeCatalog } from "@/lib/server/store";
import { SITE_URL } from "@/lib/server/email";
import { allPosts } from "@/lib/blog";
import { getHub, hubList } from "@/lib/blog-hubs";
import { mediaUrl } from "@/lib/media";

type Entry = { loc: string; lastmod?: string; images?: string[] };
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const absUrl = (u: string) => (u.startsWith("http") ? u : `${SITE_URL}${u}`);

export const SITEMAPS = ["pages", "categories", "products", "guides", "guide-hubs"] as const;
export type SitemapName = (typeof SITEMAPS)[number];

/** lastmod is only given where we know the real date: search engines ignore it on sites that fake it. */
export async function sitemapEntries(name: SitemapName): Promise<Entry[]> {
  const newest = (dates: (string | undefined)[]) => dates.filter((x): x is string => Boolean(x)).sort().at(-1);
  if (name === "pages") {
    return ["", "/business", "/international", "/quote", "/about", "/artwork-guidelines", "/editorial-policy", "/contact", "/vendors", "/shipping-policy", "/refund-policy", "/terms", "/privacy"].map((p) => ({ loc: `${SITE_URL}${p}` }));
  }
  if (name === "categories") {
    const { categories, summaries, updated } = await storeCatalog();
    const entry = (path: string, items: typeof summaries): Entry => ({ loc: `${SITE_URL}${path}`, lastmod: newest(items.map((p) => updated[p.slug])) });
    return [
      entry("/products", summaries),
      ...categories.flatMap((c) => {
        const items = summaries.filter((p) => p.category === c.id);
        const subs = [...new Set(items.map((p) => p.subcategory).filter((x): x is string => Boolean(x)))].map((x) => ({ x, list: items.filter((p) => p.subcategory === x) }));
        // Tiny or whole-category subgroups would be near-duplicates of a product or its category.
        return [entry(`/products?category=${c.id}`, items), ...subs.filter((g) => g.list.length >= 3 && g.list.length < items.length).map((g) => entry(`/products?category=${c.id}&subcategory=${encodeURIComponent(g.x)}`, g.list))];
      }),
    ];
  }
  if (name === "products") {
    const { summaries, updated } = await storeCatalog();
    return summaries.map((p) => ({ loc: `${SITE_URL}/products/${p.slug}`, lastmod: updated[p.slug], images: (p.images ?? []).slice(0, 5).map((k) => absUrl(mediaUrl(k))) }));
  }
  if (name === "guides") return allPosts().map((p) => ({ loc: `${SITE_URL}/blog/${p.slug}`, lastmod: p.date }));
  const latest = allPosts()[0]?.date;
  return [{ loc: `${SITE_URL}/blog`, lastmod: latest }, ...(["industry", "topic", "market"] as const).flatMap((k) => hubList(k).map((h) => ({ loc: `${SITE_URL}/blog/${k}/${h.slug}`, lastmod: newest((getHub(k, h.slug)?.posts ?? []).map((p) => p.date)) })))];
}

export function urlsetXml(entries: Entry[]) {
  const body = entries
    .map((e) => `<url><loc>${esc(e.loc)}</loc>${e.lastmod ? `<lastmod>${e.lastmod}</lastmod>` : ""}${(e.images ?? []).map((i) => `<image:image><image:loc>${esc(i)}</image:loc></image:image>`).join("")}</url>`)
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${body}\n</urlset>\n`;
}

export async function indexXml() {
  const body = (await Promise.all(SITEMAPS.map(async (n) => {
    const last = (await sitemapEntries(n)).map((e) => e.lastmod ?? "").sort().at(-1);
    return `<sitemap><loc>${SITE_URL}/sitemaps/${n}.xml</loc>${last ? `<lastmod>${last}</lastmod>` : ""}</sitemap>`;
  }))).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</sitemapindex>\n`;
}

export const xmlHeaders = { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600" };

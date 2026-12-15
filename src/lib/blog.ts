import "server-only";
import fs from "node:fs";
import path from "node:path";

/**
 * Blog posts live in src/content/blog/<slug>.md as simple "key: value" frontmatter + a Markdown subset
 * rendered by <BlogBody>: "## "/"### " headings, "- " bullets, "| a | b |" tables, paragraphs,
 * **bold** and [text](/internal-link).
 */
export type BlogPost = {
  slug: string;
  title: string;
  description: string;
  date: string; // YYYY-MM-DD
  category: string;
  industry: string;
  market: string; // India | Europe | India vs Europe | International | a country name
  audience: string;
  body: string;
};

const DIR = path.join(process.cwd(), "src", "content", "blog");

function parse(slug: string, raw: string): BlogPost | null {
  const m = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) return null;
  const meta: Record<string, string> = {};
  for (const line of m[1].split("\n")) {
    const i = line.indexOf(":");
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  if (!meta.title || !meta.date) return null;
  return {
    slug,
    title: meta.title,
    description: meta.description ?? "",
    date: meta.date,
    category: meta.category ?? "Guides",
    industry: meta.industry ?? "General",
    market: meta.market ?? "India",
    audience: meta.audience ?? "Businesses",
    body: m[2].trim(),
  };
}

let cache: BlogPost[] | null = null;
export function allPosts(): BlogPost[] {
  if (cache) return cache;
  const files = fs.existsSync(DIR) ? fs.readdirSync(DIR).filter((f) => f.endsWith(".md")) : [];
  cache = files
    .map((f) => parse(f.replace(/\.md$/, ""), fs.readFileSync(path.join(DIR, f), "utf8")))
    .filter((p): p is BlogPost => p !== null)
    .sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));
  return cache;
}

export function getPost(slug: string) {
  return allPosts().find((p) => p.slug === slug);
}

export const slugify = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export function industries() {
  const map = new Map<string, number>();
  for (const p of allPosts()) if (p.industry !== "General") map.set(p.industry, (map.get(p.industry) ?? 0) + 1);
  return [...map.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([name, count]) => ({ name, slug: slugify(name), count }));
}

export function topics() {
  const map = new Map<string, number>();
  for (const p of allPosts()) map.set(p.category, (map.get(p.category) ?? 0) + 1);
  return [...map.entries()].sort((a, b) => b[1] - a[1]).map(([name, count]) => ({ name, slug: slugify(name), count }));
}

/** Market hubs. Country-specific posts (market = a European country) roll up into "Europe". */
const MARKET_HUBS = ["India", "Europe", "India vs Europe", "International"] as const;
export const marketHub = (market: string) => ((MARKET_HUBS as readonly string[]).includes(market) ? market : "Europe");
export function markets() {
  const map = new Map<string, number>();
  for (const p of allPosts()) map.set(marketHub(p.market), (map.get(marketHub(p.market)) ?? 0) + 1);
  return MARKET_HUBS.filter((m) => map.has(m)).map((name) => ({ name, slug: slugify(name), count: map.get(name)! }));
}

export const headingId = (text: string) => slugify(text.replace(/\*\*|\[|\]\([^)]*\)/g, ""));

/** Splits a post into its opening answer paragraph, its main body and its FAQ pairs. */
export function postParts(post: BlogPost) {
  const blocks = post.body.split(/\n\s*\n/);
  const lead = blocks[0] && !blocks[0].startsWith("#") && !blocks[0].startsWith("|") && !blocks[0].startsWith("- ") ? blocks[0].trim() : "";
  const rest = (lead ? blocks.slice(1) : blocks).join("\n\n");
  const i = rest.search(/^## Frequently asked questions\s*$/m);
  const main = i >= 0 ? rest.slice(0, i).trim() : rest.trim();
  const faqText = i >= 0 ? rest.slice(i).replace(/^## Frequently asked questions\s*$/m, "") : "";
  const faqs: { q: string; a: string }[] = [];
  for (const chunk of faqText.split(/^### /m).slice(1)) {
    const [q, ...ans] = chunk.split("\n");
    const a = ans.join("\n").trim();
    if (q.trim() && a) faqs.push({ q: q.trim(), a });
  }
  const headings = [...main.matchAll(/^## (.+)$/gm)].map((m) => ({ text: m[1].trim(), id: headingId(m[1]) }));
  const words = post.body.split(/\s+/).length;
  return { lead, main, faqs, headings, words, minutes: Math.max(2, Math.round(words / 220)) };
}

/** Product slugs a post links to, in order of first mention. */
export const productLinks = (post: BlogPost) => [...new Set([...post.body.matchAll(/\]\(\/products\/([a-z0-9-]+)\)/g)].map((m) => m[1]))];

let byProduct: Map<string, BlogPost[]> | null = null;
/** Guides that link to a product, for "guides for this product" on product pages. */
export function postsForProduct(slug: string) {
  if (!byProduct) {
    byProduct = new Map();
    for (const p of allPosts()) for (const s of productLinks(p)) byProduct.set(s, [...(byProduct.get(s) ?? []), p]);
  }
  return byProduct.get(slug) ?? [];
}

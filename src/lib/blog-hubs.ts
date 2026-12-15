import "server-only";
import fs from "node:fs";
import path from "node:path";
import { allPosts, industries, marketHub, markets, productLinks, slugify, topics, type BlogPost } from "@/lib/blog";

export type HubKind = "industry" | "topic" | "market";
export type Hub = { kind: HubKind; name: string; slug: string; posts: BlogPost[]; intro: string; title: string; description: string };

type Copy = Record<string, { intro?: string; title?: string; description?: string }>;
let copy: Record<HubKind, Copy> | null = null;
function hubCopy() {
  if (copy) return copy;
  const f = path.join(process.cwd(), "src", "content", "blog-hubs.json");
  copy = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : { industry: {}, topic: {}, market: {} };
  return copy!;
}

const lists: Record<HubKind, () => { name: string; slug: string }[]> = { industry: industries, topic: topics, market: markets };
const match: Record<HubKind, (p: BlogPost, name: string) => boolean> = {
  industry: (p, n) => p.industry === n,
  topic: (p, n) => p.category === n,
  market: (p, n) => marketHub(p.market) === n,
};

export const hubList = (kind: HubKind) => lists[kind]();

export function getHub(kind: HubKind, slug: string): Hub | null {
  const h = lists[kind]().find((x) => x.slug === slug);
  if (!h) return null;
  const posts = allPosts().filter((p) => match[kind](p, h.name));
  const c = hubCopy()[kind]?.[slug] ?? {};
  const lower = h.name.toLowerCase();
  const fallback = {
    industry: {
      title: `Printing and packaging for ${lower}: India and Europe guides`,
      description: `${posts.length} guides for ${lower}: what to print, India vs EU labelling rules, costs, materials and sourcing print from India.`,
      intro: `Everything ${lower} need to plan print and packaging, from first launch runs to export to Europe.`,
    },
    topic: {
      title: `${h.name}: printing guides for businesses`,
      description: `${posts.length} guides on ${lower} for businesses in India and Europe.`,
      intro: `Practical guides on ${lower}, written for businesses that print in India or buy print from India.`,
    },
    market: {
      title: `${h.name} printing guides`,
      description: `${posts.length} printing and packaging guides for businesses in ${h.name === "India vs Europe" ? "India and Europe" : h.name}.`,
      intro: `Guides for businesses in ${h.name === "India vs Europe" ? "India and Europe" : h.name}.`,
    },
  }[kind];
  return { kind, name: h.name, slug: h.slug, posts, intro: c.intro ?? fallback.intro, title: c.title ?? fallback.title, description: c.description ?? fallback.description };
}

/** Products most linked from a hub's guides. */
export function hubProducts(hub: Hub, limit = 6) {
  const count = new Map<string, number>();
  for (const p of hub.posts) for (const s of productLinks(p)) count.set(s, (count.get(s) ?? 0) + 1);
  return [...count.entries()].sort((a, b) => b[1] - a[1]).slice(0, limit).map(([s]) => s);
}

export const hubPath = (kind: HubKind, name: string) => `/blog/${kind}/${slugify(name)}`;

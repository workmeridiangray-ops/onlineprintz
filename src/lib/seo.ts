import type { Metadata } from "next";
import { SITE_URL } from "@/lib/server/email";

/** Shared search / answer-engine helpers. Every absolute URL comes from NEXT_PUBLIC_SITE_URL, so moving to
 * the real domain is one environment-variable change: canonicals, sitemaps, schema and llms.txt all follow. */
export const SITE_NAME = "Online Printz";
export const ORG_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const LOGO_URL = `${SITE_URL}/brand/logo.png`;

export const abs = (path: string) => (path.startsWith("http") ? path : `${SITE_URL}${path.startsWith("/") ? "" : "/"}${path}`);

/** Public profiles (Instagram, LinkedIn, etc.) for schema sameAs, set as a comma-separated env var. */
export const SOCIAL_LINKS = (process.env.NEXT_PUBLIC_SOCIAL_LINKS ?? "")
  .split(",")
  .map((s) => s.trim())
  .filter((s) => /^https:\/\//.test(s));

/** Serialise JSON-LD safely for a <script> tag. */
export const ld = (data: unknown) => ({ __html: JSON.stringify(data).replace(/</g, "\\u003c") });

export const breadcrumbs = (items: { name: string; path: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: abs(it.path) })),
});

export const faqPage = (faqs: { q: string; a: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
});

/** Dynamic social card (see /og). */
export const ogImage = (title: string, kicker?: string) =>
  `${SITE_URL}/og?title=${encodeURIComponent(title.slice(0, 120))}${kicker ? `&kicker=${encodeURIComponent(kicker.slice(0, 60))}` : ""}`;

/** Markdown-ish to plain text, for schema answers and llms-full.txt. */
export const plain = (s: string) => s.replace(/\*\*([^*]+)\*\*/g, "$1").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/\s+/g, " ").trim();

/** Adds " · Online Printz" only when the whole title still fits in a search result. */
export const fitTitle = (t: string): Metadata["title"] => (t.length + SITE_NAME.length + 3 <= 60 ? t : { absolute: t });

/** Trims a description to search-snippet length at a word boundary. */
export function clampDesc(s: string, max = 158) {
  const t = s.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[\s,;:.–—-]+$/, "")}…`;
}

/** Title, description, canonical and social tags for one page. Every indexable page must set its own canonical. */
export function pageMeta({ title, description, path, image, kicker, absoluteTitle }: { title: string; description: string; path: string; image?: string; kicker?: string; absoluteTitle?: boolean }): Metadata {
  const desc = clampDesc(description);
  const img = image ?? ogImage(title, kicker ?? SITE_NAME);
  return {
    title: absoluteTitle ? { absolute: title } : fitTitle(title),
    description: desc,
    alternates: { canonical: path },
    openGraph: { type: "website", siteName: SITE_NAME, locale: "en_IN", title, description: desc, url: path, images: [image ? { url: img } : { url: img, width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image", title, description: desc, images: [img] },
  };
}

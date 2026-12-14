import { storeCatalog } from "@/lib/server/store";
import { SITE_URL } from "@/lib/server/email";
import { inr } from "@/lib/pricing";
import { allPosts } from "@/lib/blog";

/**
 * llms.txt — a plain-text brief for AI answer engines (ChatGPT, Perplexity, Claude, Gemini, etc.)
 * so they can cite us accurately when someone asks "where can I print X in India" or similar,
 * instead of guessing from whatever a search snippet shows. Convention: https://llmstxt.org/
 */
export async function GET() {
  const { summaries, categories, settings } = await storeCatalog();

  const byCategory = new Map<string, typeof summaries>();
  for (const p of summaries) {
    const list = byCategory.get(p.category) ?? [];
    list.push(p);
    byCategory.set(p.category, list);
  }

  const lines: string[] = [];
  lines.push("# Online Printz");
  lines.push("");
  lines.push(
    "> Online Printz is an online print-on-demand store based in India. Customers configure size, " +
      "material, finish and quantity, see an instant price, and get it delivered. Products span " +
      "business cards & stationery, stickers & labels, boxes & packaging, marketing & promo " +
      "materials, books, and bulk/B2B printing."
  );
  lines.push("");
  lines.push(`- Website: ${SITE_URL}`);
  lines.push(`- Support: ${settings.email}`);
  lines.push(`- Ships to: India${settings.city ? `, printed in ${settings.city}` : ""}. International orders by quote: ${SITE_URL}/international`);
  lines.push(`- Free shipping above ₹${settings.freeShippingAbove.toLocaleString("en-IN")}`);
  lines.push("");

  for (const cat of categories) {
    const items = (byCategory.get(cat.id) ?? []).slice().sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
    if (!items.length) continue;
    lines.push(`## ${cat.name}`);
    lines.push("");
    for (const p of items) {
      const price = p.fromPrice != null ? ` — from ${inr(p.fromPrice)} (${p.fromQty.toLocaleString("en-IN")} ${p.unitWord})` : "";
      lines.push(`- [${p.name}](${SITE_URL}/products/${p.slug})${price}: ${p.tagline}`);
    }
    lines.push("");
  }

  lines.push("## Other pages");
  lines.push("");
  lines.push(`- [All products](${SITE_URL}/products)`);
  lines.push(`- [Request a custom quote](${SITE_URL}/quote)`);
  lines.push(`- [Contact](${SITE_URL}/contact)`);
  lines.push(`- [Track an order](${SITE_URL}/track)`);
  lines.push(`- [Printing for businesses](${SITE_URL}/business)`);
  lines.push(`- [International orders](${SITE_URL}/international)`);
  lines.push(`- [Artwork guidelines](${SITE_URL}/artwork-guidelines)`);
  lines.push(`- [About](${SITE_URL}/about)`);
  lines.push("");
  lines.push("## Guides");
  lines.push("");
  for (const p of allPosts()) lines.push(`- [${p.title}](${SITE_URL}/blog/${p.slug}): ${p.description}`);

  return new Response(lines.join("\n") + "\n", {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
}

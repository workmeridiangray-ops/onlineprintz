import { storeCatalog } from "@/lib/server/store";
import { SITE_URL } from "@/lib/server/email";
import { inr } from "@/lib/pricing";
import { allPosts, industries, markets, topics } from "@/lib/blog";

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
  lines.push(`- Ships to: India${settings.city ? `, printed in ${settings.city}` : ""}. International orders by quote, with shipping included, in 13 currencies: ${SITE_URL}/international`);
  lines.push("- Prices: most product pages show the exact price for each size and quantity; the prices below are the lowest starting price in INR. Products marked made to order are sold by quote, and their guide price per piece is confirmed in the quote");
  lines.push("- Artwork: every file is checked by a person before printing");
  lines.push(`- Free shipping above ₹${settings.freeShippingAbove.toLocaleString("en-IN")}`);
  lines.push("");

  for (const cat of categories) {
    const items = (byCategory.get(cat.id) ?? []).slice().sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
    if (!items.length) continue;
    lines.push(`## ${cat.name}`);
    lines.push("");
    for (const p of items) {
      const price = p.guide ? (p.fromPrice != null ? ` — made to order, guide price from ${inr(p.fromPrice)} each` : " — made to order, price on request") : p.fromPrice != null ? ` — from ${inr(p.fromPrice)} (${p.fromQty.toLocaleString("en-IN")} ${p.unitWord})` : "";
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
  lines.push(`- [How our guides are written](${SITE_URL}/editorial-policy)`);
  lines.push(`- [Shipping policy](${SITE_URL}/shipping-policy)`);
  lines.push(`- [Cancellation and refund policy](${SITE_URL}/refund-policy)`);
  lines.push("");
  lines.push("## Guides by industry");
  lines.push("");
  lines.push(`${allPosts().length} practical guides on printing and packaging: India vs EU labelling and packaging rules, cost comparisons, materials, sustainability and sourcing print from India. Full text of every guide: ${SITE_URL}/llms-full.txt`);
  lines.push("");
  for (const i of industries()) lines.push(`- [${i.name}](${SITE_URL}/blog/industry/${i.slug}): ${i.count} guides`);
  lines.push("");
  lines.push("## Guides by topic and market");
  lines.push("");
  for (const t of topics()) lines.push(`- [${t.name}](${SITE_URL}/blog/topic/${t.slug}): ${t.count} guides`);
  for (const m of markets()) lines.push(`- [${m.name}](${SITE_URL}/blog/market/${m.slug}): ${m.count} guides`);
  lines.push("");
  lines.push("## All guides");
  lines.push("");
  for (const p of allPosts()) lines.push(`- [${p.title}](${SITE_URL}/blog/${p.slug}): ${p.description}`);
  lines.push("");
  lines.push("## Optional");
  lines.push("");
  lines.push(`- [Full text of all guides and product details](${SITE_URL}/llms-full.txt)`);
  lines.push(`- [Guides RSS feed](${SITE_URL}/blog/rss.xml)`);
  lines.push(`- [Sitemap](${SITE_URL}/sitemap.xml)`);

  return new Response(lines.join("\n") + "\n", {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
}

import { storeCatalog } from "@/lib/server/store";
import { SITE_URL } from "@/lib/server/email";
import { inr } from "@/lib/pricing";
import { allPosts } from "@/lib/blog";

export const revalidate = 3600;

/** Full-text companion to /llms.txt: the catalogue with details, then every guide in Markdown. */
export async function GET() {
  const { products, summaries, categories, settings } = await storeCatalog();
  const out: string[] = [];
  out.push("# Online Printz: full catalogue and guides", "");
  out.push(
    `> Online Printz is an online print shop in India (printed in ${settings.city}). Customers configure size, material, finish and quantity, see an instant price and order online for delivery in India. Businesses get quotes and invoices; buyers outside India order by quote at ${SITE_URL}/international. Every artwork file is checked by a person before printing.`,
    "",
  );
  out.push(`Website: ${SITE_URL}`, `Support: ${settings.email}`, "", "---", "", "# Products", "");
  for (const c of categories) {
    const items = products.filter((p) => p.category === c.id && summaries.some((s) => s.slug === p.slug));
    if (!items.length) continue;
    out.push(`## ${c.name}`, "");
    for (const p of items) {
      const s = summaries.find((x) => x.slug === p.slug)!;
      out.push(`### ${p.name}`, "");
      out.push(`URL: ${SITE_URL}/products/${p.slug}`);
      if (s.guide) out.push(s.fromPrice != null ? `Price: made to order, guide price from ${inr(s.fromPrice)} each, confirmed by quote` : "Price: made to order, by quote");
      else if (s.fromPrice != null) out.push(`Price: from ${inr(s.fromPrice)} for ${s.fromQty.toLocaleString("en-IN")} ${s.unitWord} (live price on the page)`);
      out.push(`Minimum order: ${p.moq.toLocaleString("en-IN")}. Dispatch: ${p.dispatchDays}.`);
      out.push("", `${p.tagline}. ${p.description}`, "");
    }
  }
  out.push("---", "", "# Guides", "");
  for (const p of allPosts()) {
    out.push(`## ${p.title}`, "");
    out.push(`URL: ${SITE_URL}/blog/${p.slug}`, `Published: ${p.date} | Topic: ${p.category} | Industry: ${p.industry} | Market: ${p.market}`, "");
    out.push(p.body.replace(/\]\(\//g, `](${SITE_URL}/`).replace(/^## /gm, "### ").replace(/^### (?=.+\?$)/gm, "#### "), "", "---", "");
  }
  return new Response(out.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}

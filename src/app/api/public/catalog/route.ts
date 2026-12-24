import { NextResponse } from "next/server";
import { loadCatalog } from "@/lib/server/store";

// Public, read-only product list for external integrations (the WhatsApp ordering
// bot). Deliberately leaves out rate tables (base/bwRates/addons/binding/etc.) —
// those stay server-side; a price is always fetched fresh via POST /api/public/order
// or /api/cart/price, never computed from this response.
export async function GET() {
  const cat = await loadCatalog();
  const products = cat.products
    .filter((p) => p.active !== false && p.pricing.model !== "guide")
    .map((p) => ({
      slug: p.slug,
      name: p.name,
      category: p.category,
      subcategory: p.subcategory,
      tagline: p.tagline,
      moq: p.moq,
      qtyPresets: p.qtyPresets,
      pricingModel: p.pricing.model,
      minPages: p.pricing.model === "book" ? p.pricing.minPages : undefined,
      maxPages: p.pricing.model === "book" ? p.pricing.maxPages : undefined,
      pageMultiple: p.pricing.model === "book" ? p.pricing.pageMultiple ?? 1 : undefined,
      options: p.options.map((g) => ({
        id: g.id,
        label: g.label,
        choices: g.choices.map((c) => ({ id: c.id, label: c.label, hint: c.hint })),
      })),
      defaults: p.defaults ?? {},
    }));
  const categories = cat.categories.map((c) => ({ id: c.id, name: c.name }));
  return NextResponse.json({ categories, products });
}

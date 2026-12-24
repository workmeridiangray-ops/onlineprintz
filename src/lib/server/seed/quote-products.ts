import type { Category, GuideType, Product } from "@/lib/types";
import data from "./quote-products.json";

/** Extra top-level categories these products need. */
export const QUOTE_CATEGORIES: Category[] = [
  { id: "apparel-bags", name: "Apparel & Bags", blurb: "Custom T-shirts, hoodies, uniforms, caps and bags with your logo" },
  { id: "gifts-office", name: "Gifts & Office", blurb: "Mugs, bottles, pens, ID cards, awards, photo gifts and welcome kits" },
];

type Row = { slug: string; name: string; category: string; subcategory: string; art: string; description: string; types: GuideType[] };

export const quoteProducts = (): Product[] =>
  (data as Row[]).map((r) => ({
    slug: r.slug,
    name: r.name,
    category: r.category,
    subcategory: r.subcategory,
    tagline: r.types.length > 1 ? `${r.types.length} types · made to order` : "Made to order",
    description: r.description,
    // Set per job in the quote.
    hsn: "",
    gstRate: 18,
    moq: 1,
    qtyPresets: [1],
    dispatchDays: "",
    options: [],
    pricing: { model: "guide", types: r.types },
    weightPerUnitG: 0,
    art: r.art as Product["art"],
    // Drafts: the owner publishes them from Admin → Products.
    active: false,
    images: [],
  }));

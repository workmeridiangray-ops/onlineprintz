import Link from "next/link";
import { notFound } from "next/navigation";
import { requirePerm } from "@/lib/server/admin-auth";
import { loadCatalog } from "@/lib/server/store";
import { GuideEditor } from "@/components/admin/GuideEditor";
import { ProductEditor } from "@/components/admin/ProductEditor";
import type { Product } from "@/lib/types";

export const dynamic = "force-dynamic";

function template(model: "unit" | "book" | "guide", category: string): Product {
  if (model === "guide")
    return { slug: "", name: "", category, tagline: "Made to order", description: "", hsn: "", gstRate: 18, moq: 1, qtyPresets: [1], dispatchDays: "", options: [], pricing: { model: "guide", types: [{ name: "Standard", price: null }] }, weightPerUnitG: 0, art: "box", active: false, images: [] };
  const base = {
    slug: "",
    name: "",
    category,
    tagline: "",
    description: "",
    hsn: "4911",
    gstRate: 18,
    dispatchDays: "2–3 working days",
    weightPerUnitG: 10,
    active: false,
    images: [],
  };
  if (model === "book")
    return {
      ...base,
      art: "book",
      moq: 1,
      qtyPresets: [1, 10, 25, 50],
      options: [
        { id: "size", label: "Size", choices: [{ id: "a4", label: "A4" }, { id: "a5", label: "A5" }] },
        { id: "color", label: "Inner pages", choices: [{ id: "bw", label: "Black & white" }, { id: "color", label: "Full colour" }] },
        { id: "paper", label: "Paper", choices: [{ id: "std", label: "70 GSM White" }] },
        { id: "binding", label: "Binding", choices: [{ id: "perfect", label: "Perfect binding" }] },
      ],
      pricing: {
        model: "book",
        minPages: 20,
        maxPages: 800,
        bwRates: { a4: [{ minPages: 1, maxPages: 800, rate: 0.7 }], a5: [{ minPages: 1, maxPages: 800, rate: 0.35 }] },
        colorAddon: { a4: 2.5, a5: 1.2 },
        paperAddon: { std: 0 },
        binding: { a4: { perfect: 45 }, a5: { perfect: 32 } },
        copyTiers: [{ minQty: 1, multiplier: 1 }, { minQty: 25, multiplier: 0.85 }],
      },
    };
  return {
    ...base,
    art: "card",
    moq: 100,
    qtyPresets: [100, 250, 500, 1000],
    options: [
      { id: "size", label: "Size", choices: [{ id: "standard", label: "Standard" }] },
      { id: "paper", label: "Paper", choices: [{ id: "std", label: "300 GSM Art card" }] },
    ],
    pricing: {
      model: "unit",
      base: { standard: { std: 1 } },
      addons: {},
      qtyTiers: [{ minQty: 1, multiplier: 1 }, { minQty: 500, multiplier: 0.85 }, { minQty: 1000, multiplier: 0.75 }],
      setupFee: 49,
    },
  };
}

export default async function EditProduct({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ model?: string }> }) {
  await requirePerm("catalog");
  const { slug } = await params;
  const { model } = await searchParams;
  const { products, categories } = await loadCatalog();
  const isNew = slug === "new";
  const product = isNew ? template(model === "book" || model === "guide" ? model : "unit", categories[0]?.id ?? "") : products.find((p) => p.slug === slug);
  if (!product) notFound();

  return (
    <>
      <div className="mx-auto max-w-7xl px-5 py-8">
        <Link href="/admin/products" className="text-sm font-semibold text-electric">← All products</Link>
        <h1 className="mb-6 mt-2 text-2xl font-extrabold tracking-tight">{isNew ? `New ${model === "book" ? "per-page" : model === "guide" ? "quote-only" : "per-piece"} product` : product.name}</h1>
        {product.pricing.model === "guide" ? <GuideEditor initial={product} categories={categories} isNew={isNew} /> : <ProductEditor initial={product} categories={categories} isNew={isNew} />}
      </div>
    </>
  );
}

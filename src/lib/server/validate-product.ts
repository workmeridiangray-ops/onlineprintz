import "server-only";
import { defaultSelection } from "@/lib/catalog";
import { quote } from "@/lib/pricing";
import type { Category, Product } from "@/lib/types";

const REQUIRED = { unit: ["size", "paper"], book: ["size", "color", "paper", "binding"] } as const;
const num = (v: unknown) => typeof v === "number" && Number.isFinite(v) && v >= 0;

/** Rejects malformed products before they reach the store (bad prices must never go live). */
export function validateProduct(p: Product, categories: Category[]): string | null {
  if (!p || typeof p !== "object") return "Invalid product";
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.slug ?? "") || p.slug.length > 80) return "URL may only use lowercase letters, numbers and dashes";
  if (!p.name?.trim()) return "Name is required";
  if (!categories.some((c) => c.id === p.category)) return "Pick a category";
  if (!/^\d{4,8}$/.test(p.hsn ?? "")) return "HSN code must be 4–8 digits";
  if (![0, 5, 12, 18, 28].includes(p.gstRate)) return "GST rate must be 0, 5, 12, 18 or 28%";
  if (!Number.isInteger(p.moq) || p.moq < 1) return "Minimum order must be at least 1";
  if (!Array.isArray(p.qtyPresets) || !p.qtyPresets.length || !p.qtyPresets.every((n) => Number.isInteger(n) && n > 0)) return "Add at least one quick-pick quantity";
  if (!num(p.weightPerUnitG)) return "Weight must be a number";
  const model = p.pricing?.model;
  if (model !== "unit" && model !== "book") return "Unknown pricing model";
  for (const id of REQUIRED[model]) if (!p.options.some((g) => g.id === id)) return `Missing the "${id}" option group`;
  for (const g of p.options) {
    if (!g.label?.trim()) return "Every option group needs a name";
    if (!g.choices.length) return `"${g.label}" needs at least one choice`;
    if (g.choices.some((c) => !c.label?.trim())) return `Every choice in "${g.label}" needs a name`;
    if (new Set(g.choices.map((c) => c.id)).size !== g.choices.length) return `Duplicate choices in "${g.label}"`;
  }
  const tiers = model === "unit" ? p.pricing.qtyTiers : (p.pricing as Extract<Product["pricing"], { model: "book" }>).copyTiers;
  if (!tiers?.length || tiers.some((t) => !Number.isInteger(t.minQty) || t.minQty < 1 || !(t.multiplier > 0 && t.multiplier <= 1)))
    return "Bulk discount tiers must have a quantity ≥ 1 and a discount between 0 and 100%";

  if (p.pricing.model === "unit") {
    const cells = Object.values(p.pricing.base).flatMap((r) => Object.values(r));
    if (!cells.length) return "Enter at least one base price";
    if (!cells.every((v) => num(v) && v > 0)) return "Base prices must be greater than 0";
    for (const m of Object.values(p.pricing.addons ?? {})) if (!Object.values(m).every(num)) return "Add-on prices must be 0 or more";
    if (p.pricing.setupFee !== undefined && !num(p.pricing.setupFee)) return "Setup fee must be 0 or more";
  } else {
    const b = p.pricing;
    if (!(Number.isInteger(b.minPages) && Number.isInteger(b.maxPages) && b.minPages >= 1 && b.maxPages >= b.minPages)) return "Check the min/max pages";
    for (const [size, bands] of Object.entries(b.bwRates)) {
      const sorted = [...bands].sort((x, y) => x.minPages - y.minPages);
      if (!sorted.every((t) => num(t.rate) && t.rate > 0 && t.maxPages >= t.minPages)) return `Check the page bands for ${size}`;
      for (let i = 1; i < sorted.length; i++) if (sorted[i].minPages <= sorted[i - 1].maxPages) return `Page bands overlap for ${size}`;
    }
  }
  const q = quote(p, defaultSelection(p));
  if (!q.ok) return `The default options can't be priced: ${q.error}. Fill in the first size/paper combination.`;
  return null;
}

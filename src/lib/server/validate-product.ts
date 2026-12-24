import "server-only";
import { defaultSelection } from "@/lib/catalog";
import { quote } from "@/lib/pricing";
import type { Category, Product } from "@/lib/types";

const REQUIRED = { unit: ["size", "paper"], book: ["size", "color", "paper", "binding"], grid: ["size"] } as const;
const num = (v: unknown) => typeof v === "number" && Number.isFinite(v) && v >= 0;

function checkOptions(options: Product["options"]): string | null {
  for (const g of options) {
    if (!g.label?.trim()) return "Every question or option group needs a name";
    if (!g.choices?.length) return `"${g.label}" needs at least one choice`;
    if (g.choices.some((c) => !c.label?.trim())) return `Every choice in "${g.label}" needs a name`;
    if (new Set(g.choices.map((c) => c.id)).size !== g.choices.length) return `Duplicate choices in "${g.label}"`;
  }
  return new Set(options.map((g) => g.id)).size === options.length ? null : "Two questions share the same id";
}

/** Rejects malformed products before they reach the store (bad prices must never go live). */
export function validateProduct(p: Product, categories: Category[]): string | null {
  if (!p || typeof p !== "object") return "Invalid product";
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.slug ?? "") || p.slug.length > 80) return "URL may only use lowercase letters, numbers and dashes";
  if (!p.name?.trim()) return "Name is required";
  if (!categories.some((c) => c.id === p.category)) return "Pick a category";
  if (p.pricing?.model === "guide") {
    const types = p.pricing.types;
    if (!Array.isArray(types) || !types.length || types.length > 200) return "Add between 1 and 200 types";
    if (types.some((t) => typeof t.name !== "string" || !t.name.trim() || t.name.length > 80)) return "Every type needs a name";
    if (types.some((t) => t.price !== null && !(num(t.price) && t.price > 0))) return "Prices must be greater than 0, or empty for price on request";
    if (new Set(types.map((t) => t.name.trim().toLowerCase())).size !== types.length) return "Two types have the same name";
    if (!Array.isArray(p.qtyPresets) || !p.qtyPresets.length || !p.qtyPresets.every((n) => Number.isInteger(n) && n > 0)) return "Add at least one quantity";
    if (!Array.isArray(p.options) || p.options.length > 20) return "Use up to 20 questions";
    return checkOptions(p.options);
  }
  if (!/^\d{4,8}$/.test(p.hsn ?? "")) return "HSN code must be 4–8 digits";
  if (![0, 5, 12, 18, 28].includes(p.gstRate)) return "GST rate must be 0, 5, 12, 18 or 28%";
  if (!Number.isInteger(p.moq) || p.moq < 1) return "Minimum order must be at least 1";
  if (!Array.isArray(p.qtyPresets) || !p.qtyPresets.length || !p.qtyPresets.every((n) => Number.isInteger(n) && n > 0)) return "Add at least one quick-pick quantity";
  if (!num(p.weightPerUnitG)) return "Weight must be a number";
  const model = p.pricing?.model;
  if (model !== "unit" && model !== "book" && model !== "grid") return "Unknown pricing model";
  const mixed = p.pricing.model === "book" && p.pricing.mixedColor;
  for (const id of REQUIRED[model]) if (!(mixed && id === "color") && !p.options.some((g) => g.id === id)) return `Missing the "${id}" option group`;
  if (p.pricing.model === "book") {
    for (const m of [p.pricing.bindingTiers, p.pricing.lamination])
      for (const bySize of Object.values(m ?? {}))
        for (const tiers of Object.values(bySize))
          if (!Array.isArray(tiers) || !tiers.length || tiers.some((t) => !Number.isInteger(t.minQty) || t.minQty < 1 || !num(t.price))) return "Copy-based binding and cover prices must be numbers";
  }
  const optErr = checkOptions(p.options);
  if (optErr) return optErr;
  if (p.pricing.model === "grid") {
    const g = p.pricing;
    if (!g.breaks.length || g.breaks.some((b, i) => !Number.isInteger(b) || b < 1 || (i && b <= g.breaks[i - 1]))) return "Quantity breaks must be whole numbers in increasing order";
    const sizeIds = new Set(p.options.find((o) => o.id === "size")!.choices.map((c) => c.id));
    for (const [size, combos] of Object.entries(g.totals)) {
      if (!sizeIds.has(size)) return `Prices reference a size that no longer exists (${size})`;
      for (const row of Object.values(combos)) {
        if (row.length !== g.breaks.length) return "Every price row needs one value per quantity break";
        if (row.some((v) => v !== null && !(num(v) && v > 0))) return "Prices must be greater than 0 (leave empty if not offered)";
      }
    }
    const q = quote(p, defaultSelection(p));
    return q.ok ? null : `The default options can't be priced: ${q.error}`;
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

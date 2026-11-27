import type { Product, Quote, Selection, QtyTier, BookPricing, UnitPricing } from "./types";

const round2 = (n: number) => Math.round(n * 100) / 100;

function tierFor(tiers: QtyTier[], qty: number): QtyTier {
  const sorted = [...tiers].sort((a, b) => b.minQty - a.minQty);
  return sorted.find((t) => qty >= t.minQty) ?? { minQty: 0, multiplier: 1 };
}

function tierLabel(t: QtyTier) {
  const pct = Math.round((1 - t.multiplier) * 100);
  return pct > 0 ? `${pct}% bulk discount (${t.minQty}+)` : "Standard rate";
}

function validate(product: Product, sel: Selection): string | null {
  for (const g of product.options) {
    const picked = sel.options[g.id];
    if (!picked) return `Choose a ${g.label.toLowerCase()}`;
    if (!g.choices.some((c) => c.id === picked)) return `Invalid ${g.label.toLowerCase()}`;
  }
  if (!Number.isInteger(sel.quantity) || sel.quantity < product.moq)
    return `Minimum order is ${product.moq} ${product.pricing.model === "book" ? "copies" : "units"}`;
  if (sel.quantity > 100000) return "For orders above 1,00,000 units, request a custom quote";
  return null;
}

function quoteUnit(p: UnitPricing, sel: Selection, product: Product): Quote {
  const size = sel.options.size;
  const paper = sel.options.paper ?? "default";
  const base = p.base[size]?.[paper];
  if (base === undefined) return { ok: false, error: "This size and paper combination isn't available" };

  const breakdown: { label: string; amount: number }[] = [{ label: "Base print (per unit)", amount: base }];
  let unit = base;
  for (const [groupId, map] of Object.entries(p.addons ?? {})) {
    const add = map[sel.options[groupId]] ?? 0;
    if (add) {
      const g = product.options.find((o) => o.id === groupId);
      const c = g?.choices.find((x) => x.id === sel.options[groupId]);
      breakdown.push({ label: `${c?.label ?? groupId} (per unit)`, amount: add });
      unit += add;
    }
  }
  const tier = tierFor(p.qtyTiers, sel.quantity);
  const unitAfter = round2(unit * tier.multiplier);
  let subtotal = unitAfter * sel.quantity;
  if (p.setupFee) {
    breakdown.push({ label: "Setup & proofing", amount: p.setupFee });
    subtotal += p.setupFee;
  }
  return { ok: true, unitPrice: unitAfter, subtotal: round2(subtotal), tierLabel: tierLabel(tier), breakdown };
}

function quoteBook(p: BookPricing, sel: Selection): Quote {
  const pages = sel.pages ?? 0;
  if (!Number.isInteger(pages) || pages < p.minPages || pages > p.maxPages)
    return { ok: false, error: `Page count must be between ${p.minPages} and ${p.maxPages}` };
  if (p.pageMultiple && pages % p.pageMultiple !== 0)
    return { ok: false, error: `Page count must be a multiple of ${p.pageMultiple}` };
  const size = sel.options.size;
  const tiers = p.bwRates[size];
  const pageTier = tiers?.find((t) => pages >= t.minPages && pages <= t.maxPages);
  if (!pageTier) return { ok: false, error: "No rate for this size and page count" };

  const color = sel.options.color === "color";
  const perPage =
    pageTier.rate + (color ? p.colorAddon[size] ?? 0 : 0) + (p.paperAddon?.[sel.options.paper] ?? 0);
  const binding = p.binding[size]?.[sel.options.binding];
  if (binding === undefined) return { ok: false, error: "This binding isn't available in this size" };

  const perCopyRaw = round2(pages * perPage) + binding;
  const tier = tierFor(p.copyTiers, sel.quantity);
  const perCopy = round2(perCopyRaw * tier.multiplier);
  return {
    ok: true,
    unitPrice: perCopy,
    subtotal: round2(perCopy * sel.quantity),
    tierLabel: tierLabel(tier),
    breakdown: [
      { label: `Inner pages (${pages} × ₹${perPage.toFixed(2)})`, amount: round2(pages * perPage) },
      { label: "Cover, lamination & binding", amount: binding },
    ],
  };
}

/** Single source of truth — used by the configurator AND re-run on the server at checkout. */
export function quote(product: Product, sel: Selection): Quote {
  const err = validate(product, sel);
  if (err) return { ok: false, error: err };
  return product.pricing.model === "book" ? quoteBook(product.pricing, sel) : quoteUnit(product.pricing, sel, product);
}

export const inr = (n: number) =>
  "₹" + n.toLocaleString("en-IN", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });

import type { Product, Quote, Selection, QtyTier, BookPricing, UnitPricing, GridPricing } from "./types";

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
  if (product.pricing.model === "grid") return null; // quantity rules live in quoteGrid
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

/** The combo key for a selection: chosen choice ids of every non-size group, in option order. */
export function comboKey(product: Product, options: Record<string, string>) {
  const ids = product.options.filter((g) => g.id !== "size").map((g) => options[g.id]);
  return ids.length ? ids.join("|") : "_";
}

/** Price row for the current size + options (or undefined if that combination isn't offered). */
export function gridRow(product: Product, options: Record<string, string>) {
  if (product.pricing.model !== "grid") return undefined;
  return product.pricing.totals[options.size]?.[comboKey(product, options)];
}

/** Total for any quantity: break rate below × qty, capped by every larger break's total. */
export function gridTotal(p: GridPricing, row: (number | null)[], qty: number): number | null {
  let floor = -1;
  for (let i = 0; i < p.breaks.length; i++) if (p.breaks[i] <= qty && row[i] != null) floor = i;
  if (floor < 0) return null;
  let total = p.breaks[floor] === qty ? row[floor]! : (row[floor]! / p.breaks[floor]) * qty;
  for (let i = floor + 1; i < p.breaks.length; i++) if (row[i] != null && p.breaks[i] >= qty) total = Math.min(total, row[i]!);
  return round2(total);
}

function quoteGrid(product: Product, p: GridPricing, sel: Selection): Quote {
  const row = gridRow(product, sel.options);
  if (!row || !row.some((v) => v != null)) return { ok: false, error: "This combination isn't available — try another size or option" };
  const q = sel.quantity;
  const first = p.breaks.findIndex((_, i) => row[i] != null);
  const min = p.breaks[first];
  if (!Number.isInteger(q) || q < min) return { ok: false, error: `Minimum order is ${min.toLocaleString("en-IN")} for this option` };
  if (q > 1_000_000) return { ok: false, error: "For very large orders, request a custom quote" };
  if (p.fixedQty && !p.breaks.some((b, i) => b === q && row[i] != null))
    return { ok: false, error: "Choose one of the listed quantities" };
  const total = gridTotal(p, row, q);
  if (total === null) return { ok: false, error: "No price for this quantity" };
  const unit = total / q;
  const baseUnit = row[first]! / min;
  const save = Math.round((1 - unit / baseUnit) * 100);
  let subtotal = total;
  const breakdown = [{ label: `${q.toLocaleString("en-IN")} pcs × ₹${unit.toFixed(unit < 10 ? 2 : 1)}`, amount: total }];
  if (p.setupFee) {
    subtotal += p.setupFee;
    breakdown.push({ label: "Setup & proofing", amount: p.setupFee });
  }
  return { ok: true, unitPrice: round2(unit), subtotal: round2(subtotal), tierLabel: save >= 1 ? `You save ${save}% per piece` : "Standard rate", breakdown };
}

/** All break prices for the current selection — powers the quantity ladder. */
export function gridLadder(product: Product, options: Record<string, string>) {
  if (product.pricing.model !== "grid") return [];
  const p = product.pricing;
  const row = gridRow(product, options);
  if (!row) return [];
  const first = row.findIndex((v) => v != null);
  const baseUnit = first >= 0 ? row[first]! / p.breaks[first] : 0;
  return p.breaks
    .map((qty, i) => {
      if (row[i] == null) return null;
      const total = gridTotal(p, row, qty)!;
      return { qty, total, unit: total / qty, save: baseUnit ? Math.round((1 - total / qty / baseUnit) * 100) : 0 };
    })
    .filter((x): x is { qty: number; total: number; unit: number; save: number } => x !== null);
}

/** Single source of truth — used by the configurator AND re-run on the server at checkout. */
export function quote(product: Product, sel: Selection): Quote {
  const err = validate(product, sel);
  if (err) return { ok: false, error: err };
  if (product.pricing.model === "grid") return quoteGrid(product, product.pricing, sel);
  return product.pricing.model === "book" ? quoteBook(product.pricing, sel) : quoteUnit(product.pricing, sel, product);
}

export const inr = (n: number) =>
  "₹" + n.toLocaleString("en-IN", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });

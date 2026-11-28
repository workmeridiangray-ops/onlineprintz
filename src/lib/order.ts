import { gstFor, shippingFor, type TaxLine } from "./gst";
import { quote } from "./pricing";
import type { Coupon, Product, PublicSettings, Selection } from "./types";

export type CartLine = Selection & { id: string; artworkName?: string; fileKey?: string };

export type PricedLine = CartLine & { name: string; unitPrice: number; subtotal: number; gstRate: number; hsn: string; weightG: number; error?: string };

export type OrderTotals = {
  lines: PricedLine[];
  subtotal: number;
  discount: number;
  couponCode: string | null;
  couponError: string | null;
  shipping: number;
  taxes: TaxLine[];
  taxTotal: number;
  total: number;
  weightKg: number;
  valid: boolean;
};

export type PricingContext = {
  products: Product[];
  settings: Pick<PublicSettings, "storeState" | "freeShippingAbove" | "flatShipping" | "gstRegistered">;
  coupon?: Coupon | null;
};

const r2 = (n: number) => Math.round(n * 100) / 100;

export function couponDiscount(c: Coupon, subtotal: number): { amount: number; error: string | null } {
  if (subtotal < c.minSubtotal) return { amount: 0, error: `Add ₹${Math.ceil(c.minSubtotal - subtotal)} more to use ${c.code}` };
  let amt = c.type === "percent" ? (subtotal * c.value) / 100 : c.value;
  if (c.maxDiscount !== null) amt = Math.min(amt, c.maxDiscount);
  return { amount: r2(Math.min(amt, subtotal)), error: null };
}

/**
 * Prices a whole cart. Runs in the browser for display AND on the server before creating the
 * payment — the server never trusts a price sent by the client.
 * A coupon discount reduces the taxable value (GST is charged on the discounted price).
 */
export function priceOrder(cart: CartLine[], buyerState: string | undefined, ctx: PricingContext): OrderTotals {
  const lines: PricedLine[] = cart.map((line) => {
    const p = ctx.products.find((x) => x.slug === line.slug && x.active !== false);
    if (!p) return { ...line, name: "Unavailable product", unitPrice: 0, subtotal: 0, gstRate: 0, hsn: "", weightG: 0, error: "This product is no longer available" };
    const q = quote(p, line);
    const weightG = p.weightPerUnitG * line.quantity * (p.pricing.model === "book" ? Math.max(1, (line.pages ?? 100) / 200) : 1);
    if (!q.ok) return { ...line, name: p.name, unitPrice: 0, subtotal: 0, gstRate: p.gstRate, hsn: p.hsn, weightG, error: q.error };
    return { ...line, name: p.name, unitPrice: q.unitPrice, subtotal: q.subtotal, gstRate: p.gstRate, hsn: p.hsn, weightG };
  });

  const subtotal = r2(lines.reduce((s, l) => s + l.subtotal, 0));
  const cd = ctx.coupon ? couponDiscount(ctx.coupon, subtotal) : { amount: 0, error: null };
  const discount = cd.amount;
  const shipping = shippingFor(subtotal - discount, ctx.settings);

  // GST per rate bucket; the discount is spread across lines in proportion to their value.
  const factor = subtotal > 0 ? (subtotal - discount) / subtotal : 1;
  const buckets = new Map<number, number>();
  for (const l of lines) buckets.set(l.gstRate, (buckets.get(l.gstRate) ?? 0) + l.subtotal * factor);
  if (shipping) buckets.set(18, (buckets.get(18) ?? 0) + shipping);

  const merged = new Map<string, number>();
  // Not GST-registered yet → no GST may be collected.
  if (ctx.settings.gstRegistered)
  for (const [rate, taxable] of buckets)
    for (const t of gstFor(taxable, rate, buyerState, ctx.settings.storeState)) merged.set(t.label, r2((merged.get(t.label) ?? 0) + t.amount));
  const taxes = [...merged].map(([label, amount]) => ({ label, amount }));
  const taxTotal = r2(taxes.reduce((s, t) => s + t.amount, 0));

  return {
    lines,
    subtotal,
    discount,
    couponCode: ctx.coupon && !cd.error ? ctx.coupon.code : null,
    couponError: cd.error,
    shipping,
    taxes,
    taxTotal,
    total: r2(subtotal - discount + shipping + taxTotal),
    weightKg: Math.max(0.1, r2(lines.reduce((s, l) => s + l.weightG, 0) / 1000)),
    valid: lines.length > 0 && lines.every((l) => !l.error),
  };
}

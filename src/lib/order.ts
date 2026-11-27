import { getProduct } from "./catalog";
import { gstFor, shippingFor, type TaxLine } from "./gst";
import { quote } from "./pricing";
import type { Selection } from "./types";

export type CartLine = Selection & { id: string; artworkName?: string; fileKey?: string };

export type PricedLine = CartLine & { name: string; unitPrice: number; subtotal: number; gstRate: number; hsn: string; weightG: number; error?: string };

export type OrderTotals = {
  lines: PricedLine[];
  subtotal: number;
  shipping: number;
  taxes: TaxLine[];
  taxTotal: number;
  total: number;
  weightKg: number;
  valid: boolean;
};

const r2 = (n: number) => Math.round(n * 100) / 100;

/**
 * Prices a whole cart from the catalog. Runs in the browser for display AND on the server
 * before creating a Razorpay order — the server never trusts a price sent by the client.
 */
export function priceOrder(cart: CartLine[], buyerState?: string): OrderTotals {
  const lines: PricedLine[] = cart.map((line) => {
    const p = getProduct(line.slug);
    if (!p) return { ...line, name: "Unknown product", unitPrice: 0, subtotal: 0, gstRate: 0, hsn: "", weightG: 0, error: "Product no longer available" };
    const q = quote(p, line);
    const weightG = p.weightPerUnitG * line.quantity * (p.pricing.model === "book" ? Math.max(1, (line.pages ?? 100) / 200) : 1);
    if (!q.ok) return { ...line, name: p.name, unitPrice: 0, subtotal: 0, gstRate: p.gstRate, hsn: p.hsn, weightG, error: q.error };
    return { ...line, name: p.name, unitPrice: q.unitPrice, subtotal: q.subtotal, gstRate: p.gstRate, hsn: p.hsn, weightG };
  });

  const subtotal = r2(lines.reduce((s, l) => s + l.subtotal, 0));
  const shipping = shippingFor(subtotal);

  // GST per rate bucket (products can carry different rates); shipping taxed at 18%.
  const buckets = new Map<number, number>();
  for (const l of lines) buckets.set(l.gstRate, (buckets.get(l.gstRate) ?? 0) + l.subtotal);
  if (shipping) buckets.set(18, (buckets.get(18) ?? 0) + shipping);

  const merged = new Map<string, number>();
  for (const [rate, taxable] of buckets)
    for (const t of gstFor(taxable, rate, buyerState)) merged.set(t.label, r2((merged.get(t.label) ?? 0) + t.amount));
  const taxes = [...merged].map(([label, amount]) => ({ label, amount }));
  const taxTotal = r2(taxes.reduce((s, t) => s + t.amount, 0));

  return {
    lines,
    subtotal,
    shipping,
    taxes,
    taxTotal,
    total: r2(subtotal + shipping + taxTotal),
    weightKg: Math.max(0.1, r2(lines.reduce((s, l) => s + l.weightG, 0) / 1000)),
    valid: lines.length > 0 && lines.every((l) => !l.error),
  };
}

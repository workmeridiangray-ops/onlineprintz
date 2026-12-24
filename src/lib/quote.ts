import { gstFor, type TaxLine } from "./gst";

// Quote maths, shared by the admin editor, the customer's quote page and the server.
/** Two-decimal currencies only, so minor units are always x100. */
export const CURRENCIES = ["INR", "USD", "EUR", "GBP", "AED", "AUD", "CAD", "SGD", "NZD", "SAR", "QAR", "MYR", "ZAR"] as const;

export type QuoteItem = { name: string; details: string; quantity: number; amount: number; hsn: string; gstRate: number };
export type QuoteAddress = { name: string; phone: string; company?: string; gstin?: string; address: string; city: string; state: string; pincode: string; whatsapp?: boolean };
export type QuoteTotals = { subtotal: number; shipping: number; taxes: TaxLine[]; taxTotal: number; total: number };

export const r2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;
export const isExport = (country: string) => country !== "India";

/** Exports carry no GST (zero-rated); Indian quotes get the same per-rate split as the store checkout. */
export function quoteTotals(items: Pick<QuoteItem, "amount" | "gstRate">[], shipping: number, ctx: { country: string; buyerState?: string; storeState: string; gstRegistered: boolean }): QuoteTotals {
  const subtotal = r2(items.reduce((s, i) => s + (Number(i.amount) || 0), 0));
  const ship = r2(Number(shipping) || 0);
  const taxes = new Map<string, number>();
  if (ctx.gstRegistered && !isExport(ctx.country)) {
    const buckets = new Map<number, number>();
    for (const i of items) buckets.set(i.gstRate, (buckets.get(i.gstRate) ?? 0) + (Number(i.amount) || 0));
    if (ship) buckets.set(18, (buckets.get(18) ?? 0) + ship);
    for (const [rate, taxable] of buckets)
      if (rate > 0) for (const t of gstFor(taxable, rate, ctx.buyerState, ctx.storeState)) taxes.set(t.label, r2((taxes.get(t.label) ?? 0) + t.amount));
  }
  const list = [...taxes].map(([label, amount]) => ({ label, amount }));
  const taxTotal = r2(list.reduce((s, t) => s + t.amount, 0));
  return { subtotal, shipping: ship, taxes: list, taxTotal, total: r2(subtotal + ship + taxTotal) };
}

export const fmtMoney = (n: number, currency: string) =>
  new Intl.NumberFormat(currency === "INR" ? "en-IN" : "en-US", { style: "currency", currency, currencyDisplay: currency === "INR" ? "symbol" : "code" }).format(n).replace(/\u00a0/g, " ");

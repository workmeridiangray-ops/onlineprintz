import type { Product } from "./types";

/** Multiplies every price of one product by (1 + pct/100), rounded to paise. */
export function adjustPrices(p: Product, pct: number): Product {
  const f = 1 + pct / 100;
  const r = (n: number) => Math.round(n * f * 100) / 100;
  const d = structuredClone(p);
  const pr = d.pricing;
  if (pr.model === "guide") pr.types.forEach((t) => (t.price = t.price == null ? null : r(t.price)));
  else if (pr.model === "grid") for (const sz of Object.values(pr.totals)) for (const row of Object.values(sz)) row.forEach((v, i) => (row[i] = v == null ? null : r(v)));
  else if (pr.model === "unit") {
    for (const row of Object.values(pr.base)) for (const k of Object.keys(row)) row[k] = r(row[k]);
    for (const m of Object.values(pr.addons ?? {})) for (const k of Object.keys(m)) m[k] = r(m[k]);
  } else {
    for (const bands of Object.values(pr.bwRates)) for (const t of bands) t.rate = r(t.rate);
    for (const k of Object.keys(pr.colorAddon)) pr.colorAddon[k] = r(pr.colorAddon[k]);
    for (const m of Object.values(pr.binding)) for (const k of Object.keys(m)) m[k] = r(m[k]);
  }
  return d;
}


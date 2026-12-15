import type { GridPricing } from "@/lib/types";

/**
 * Makes sure a bigger quantity never costs more per piece than a smaller one for the same size
 * and options. Only ever lowers a price: where a break's per-piece rate is above the best rate
 * of any smaller break, its total is brought down to that rate. Returns how many prices changed.
 */
export function smoothGrid(p: GridPricing): { pricing: GridPricing; changed: number } {
  let changed = 0;
  const totals: GridPricing["totals"] = {};
  for (const [size, combos] of Object.entries(p.totals)) {
    totals[size] = {};
    for (const [combo, row] of Object.entries(combos)) {
      let best = Infinity;
      totals[size][combo] = row.map((v, i) => {
        if (v == null) return v;
        const q = p.breaks[i];
        const unit = v / q;
        if (unit > best + 1e-9) {
          changed++;
          return Math.floor(best * q * 100 + 1e-6) / 100;
        }
        best = Math.min(best, unit);
        return v;
      });
    }
  }
  return { pricing: { ...p, totals }, changed };
}

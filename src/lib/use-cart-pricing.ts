"use client";

import { useEffect, useRef, useState } from "react";
import type { CartLine, OrderTotals } from "./order";

/** Prices the cart on the server (rate tables never ship to the browser). Debounced, latest-wins. */
export function useCartPricing(lines: CartLine[], state: string, coupon: string | undefined, enabled = true) {
  const [totals, setTotals] = useState<OrderTotals | null>(null);
  const [summaries, setSummaries] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const seq = useRef(0);

  useEffect(() => {
    if (!enabled) return;
    const id = ++seq.current;
    setLoading(true);
    const t = setTimeout(async () => {
      try {
        const r = await fetch("/api/cart/price", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ cart: lines, state, coupon }),
        });
        const d = await r.json();
        if (id !== seq.current) return;
        if (r.ok) {
          setTotals(d.totals);
          setSummaries(d.summaries);
        }
      } finally {
        if (id === seq.current) setLoading(false);
      }
    }, 150);
    return () => clearTimeout(t);
  }, [lines, state, coupon, enabled]);

  return { totals, summaries, loading };
}

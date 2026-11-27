"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { CartLine } from "./order";
import type { Coupon } from "./types";

type CartCtx = {
  lines: CartLine[];
  ready: boolean;
  add: (line: Omit<CartLine, "id">) => void;
  remove: (id: string) => void;
  clear: () => void;
  count: number;
  coupon: Coupon | null;
  setCoupon: (c: Coupon | null) => void;
};

const Ctx = createContext<CartCtx | null>(null);
const KEY = "op_cart_v1";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);
  const [coupon, setCouponState] = useState<Coupon | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setLines(JSON.parse(raw));
      const c = localStorage.getItem(KEY + "_coupon");
      if (c) setCouponState(JSON.parse(c));
    } catch {}
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(lines));
    } catch {}
  }, [lines, ready]);

  const add = useCallback((line: Omit<CartLine, "id">) => {
    setLines((ls) => [...ls, { ...line, id: Math.random().toString(36).slice(2, 10) }]);
  }, []);
  const remove = useCallback((id: string) => setLines((ls) => ls.filter((l) => l.id !== id)), []);
  const setCoupon = useCallback((c: Coupon | null) => {
    setCouponState(c);
    try {
      if (c) localStorage.setItem(KEY + "_coupon", JSON.stringify(c));
      else localStorage.removeItem(KEY + "_coupon");
    } catch {}
  }, []);
  const clear = useCallback(() => {
    setLines([]);
    setCoupon(null);
  }, [setCoupon]);

  const value = useMemo(
    () => ({ lines, ready, add, remove, clear, count: lines.length, coupon, setCoupon }),
    [lines, ready, add, remove, clear, coupon, setCoupon],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart must be used inside CartProvider");
  return c;
}

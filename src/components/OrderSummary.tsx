"use client";

import { useState } from "react";
import { inr } from "@/lib/pricing";
import { useCart } from "@/lib/cart";
import { useStore } from "@/lib/store-context";
import type { OrderTotals } from "@/lib/order";

export function OrderSummary({ totals, children, couponInput = true }: { totals: OrderTotals; children?: React.ReactNode; couponInput?: boolean }) {
  const { settings } = useStore();
  const { coupon, setCoupon } = useCart();
  const [code, setCode] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const toFree = settings.freeShippingAbove - (totals.subtotal - totals.discount);

  async function apply(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    const r = await fetch("/api/coupons/apply", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code }) });
    const d = await r.json();
    setBusy(false);
    if (!r.ok) return setErr(d.error);
    setCoupon(d.coupon);
    setCode("");
  }

  return (
    <div className="card p-6">
      <h2 className="text-lg font-bold">Order summary</h2>
      <dl className="mt-5 space-y-2.5 text-sm">
        <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd className="font-medium">{inr(totals.subtotal)}</dd></div>
        {coupon && (
          <div className="flex items-center justify-between">
            <dt className="flex items-center gap-2 text-emerald-700">
              <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-bold tracking-wide">{coupon.code}</span>
              <button className="text-xs text-muted underline" onClick={() => setCoupon(null)}>remove</button>
            </dt>
            <dd className="font-medium text-emerald-700">{totals.discount ? `− ${inr(totals.discount)}` : "—"}</dd>
          </div>
        )}
        {totals.couponError && <p className="text-xs text-amber-700">{totals.couponError}</p>}
        <div className="flex justify-between"><dt className="text-muted">Shipping</dt><dd className="font-medium">{totals.shipping ? inr(totals.shipping) : "Free"}</dd></div>
        {totals.taxes.map((t) => (
          <div key={t.label} className="flex justify-between"><dt className="text-muted">{t.label}</dt><dd className="font-medium">{inr(t.amount)}</dd></div>
        ))}
        <div className="flex justify-between border-t border-line pt-3 text-base"><dt className="font-bold">Total</dt><dd className="font-extrabold">{inr(totals.total)}</dd></div>
      </dl>
      {couponInput && !coupon && (
        <form onSubmit={apply} className="mt-5">
          <div className="flex gap-2">
            <input className="input !py-2.5 uppercase" placeholder="Coupon code" value={code} onChange={(e) => setCode(e.target.value)} aria-label="Coupon code" />
            <button className="btn-ghost !py-2.5" disabled={busy || !code.trim()}>Apply</button>
          </div>
          {err && <p className="mt-1.5 text-xs text-red-600">{err}</p>}
        </form>
      )}
      {totals.subtotal > 0 && toFree > 0 && (
        <p className="mt-4 rounded-lg bg-ocean/10 px-3 py-2 text-xs font-medium text-navy">Add {inr(Math.ceil(toFree))} more for free shipping</p>
      )}
      {children && <div className="mt-6">{children}</div>}
    </div>
  );
}

export function SummarySkeleton() {
  return (
    <div className="card space-y-3 p-6">
      <div className="h-5 w-32 animate-pulse rounded bg-line" />
      {[0, 1, 2, 3].map((i) => <div key={i} className="h-4 animate-pulse rounded bg-line/70" />)}
      <div className="h-11 animate-pulse rounded-xl bg-line" />
    </div>
  );
}

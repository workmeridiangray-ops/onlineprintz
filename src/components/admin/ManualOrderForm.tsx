"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useCart } from "@/lib/cart";
import { useCartPricing } from "@/lib/use-cart-pricing";
import { INDIAN_STATES, DEFAULT_STORE_STATE } from "@/lib/gst";
import { inr } from "@/lib/pricing";
import { validateCustomer, type Customer } from "@/lib/checkout-schema";

/**
 * Manual / counter order creation for staff taking orders over the phone or in person.
 * Reuses the normal storefront cart: staff browse /products and "Add to cart" exactly
 * like a customer (same localStorage cart), then land here to attach the customer's
 * details and finalize — either marking it paid now (cash/UPI collected offline) or
 * leaving it pending so a payment link / Razorpay checkout can be sent separately.
 */
export function ManualOrderForm() {
  const { lines, ready, clear, remove, coupon } = useCart();
  const router = useRouter();
  const [c, setC] = useState<Customer>({ name: "", email: "", phone: "", company: "", gstin: "", address: "", city: "", state: DEFAULT_STORE_STATE, pincode: "" });
  const [markPaid, setMarkPaid] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<string | null>(null);
  const { totals, summaries } = useCartPricing(lines, c.state, coupon?.code, ready);

  const set = (k: keyof Customer) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setC((v) => ({ ...v, [k]: e.target.value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const v = validateCustomer(c);
    if (v) return setError(v);
    if (!totals?.valid) return setError("Cart has an invalid item");
    setError(null);
    setBusy(true);
    try {
      const r = await fetch("/api/admin/orders/create-manual", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cart: lines, customer: c, coupon: coupon?.code, markPaid }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error ?? "Could not create the order");
      clear();
      setDone(d.number);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  if (!ready) return <div className="mx-auto max-w-7xl px-5 py-16" />;

  if (done)
    return (
      <div className="mx-auto max-w-xl px-5 py-24 text-center">
        <h1 className="text-3xl font-extrabold">Order {done} created</h1>
        <p className="mt-2 text-muted">{markPaid ? "Marked paid — it's in the file-check queue." : "Left pending — send the customer a payment link or collect payment, then mark it paid from the order page."}</p>
        <div className="mt-8 flex justify-center gap-3">
          <Link href={`/admin/orders/${done}`} className="btn-primary">View order →</Link>
          <Link href="/admin/orders/new" className="btn-ghost">New order</Link>
        </div>
      </div>
    );

  return (
    <div className="mx-auto max-w-7xl px-5 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">New print order</h1>
          <p className="mt-1 text-sm text-muted">For phone and walk-in customers. Browse products and add items, then fill in their details here.</p>
        </div>
        <Link href="/products" target="_blank" className="btn-ghost">Browse products to add items ↗</Link>
      </div>

      {!lines.length ? (
        <div className="card mt-8 p-10 text-center text-muted">
          Cart is empty. <Link href="/products" target="_blank" className="font-semibold text-electric">Open the product catalog</Link>, configure the item and quantity, and add it to cart — then come back here.
        </div>
      ) : (
        <form onSubmit={submit} className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
          <div className="space-y-6">
            <section className="card p-6">
              <h2 className="text-lg font-bold">Customer</h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <label className="block sm:col-span-2"><span className="label">Full name</span><input className="input" value={c.name} onChange={set("name")} /></label>
                <label className="block"><span className="label">Email</span><input className="input" type="email" value={c.email} onChange={set("email")} /></label>
                <label className="block"><span className="label">Mobile</span><input className="input" inputMode="tel" value={c.phone} onChange={set("phone")} placeholder="10-digit mobile" /></label>
                <label className="block"><span className="label">Company (optional)</span><input className="input" value={c.company} onChange={set("company")} /></label>
                <label className="block"><span className="label">GSTIN (optional)</span><input className="input uppercase" value={c.gstin} onChange={set("gstin")} /></label>
              </div>
            </section>

            <section className="card p-6">
              <h2 className="text-lg font-bold">Delivery address</h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <label className="block sm:col-span-2"><span className="label">Address</span><textarea className="input min-h-[84px]" value={c.address} onChange={(e) => setC((v) => ({ ...v, address: e.target.value }))} /></label>
                <label className="block"><span className="label">City</span><input className="input" value={c.city} onChange={set("city")} /></label>
                <label className="block">
                  <span className="label">State</span>
                  <select className="input" value={c.state} onChange={set("state")}>
                    {INDIAN_STATES.map((s) => <option key={s.code} value={s.code}>{s.name}</option>)}
                  </select>
                </label>
                <label className="block"><span className="label">Pincode</span><input className="input" inputMode="numeric" maxLength={6} value={c.pincode} onChange={set("pincode")} /></label>
              </div>
            </section>

            <section className="card p-6">
              <h2 className="text-lg font-bold">Items</h2>
              <ul className="mt-4 divide-y divide-line">
                {(totals?.lines ?? lines.map((l) => ({ id: l.id, name: "…", quantity: l.quantity, subtotal: 0, note: l.note }))).map((l) => (
                  <li key={l.id} className="flex justify-between gap-4 py-3 text-sm">
                    <div>
                      <div className="font-semibold">{l.name} × {l.quantity.toLocaleString("en-IN")}</div>
                      <div className="text-muted">{summaries[l.id]}</div>
                      {l.note && <div className="text-xs text-muted">Note: {l.note}</div>}
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="font-semibold">{inr(l.subtotal)}</div>
                      <button type="button" className="text-xs text-red-600" onClick={() => remove(l.id)}>Remove</button>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <div className="lg:sticky lg:top-32 lg:self-start">
            <div className="card space-y-4 p-6">
              {totals ? (
                <>
                  <div className="flex justify-between text-sm"><span className="text-muted">Subtotal</span><span>{inr(totals.subtotal)}</span></div>
                  <div className="flex justify-between text-sm"><span className="text-muted">Shipping</span><span>{inr(totals.shipping)}</span></div>
                  <div className="flex justify-between text-sm"><span className="text-muted">Tax</span><span>{inr(totals.taxTotal)}</span></div>
                  <div className="flex justify-between border-t border-line pt-3 text-lg font-extrabold"><span>Total</span><span>{inr(totals.total)}</span></div>
                </>
              ) : (
                <p className="text-sm text-muted">Pricing…</p>
              )}

              <label className="flex items-start gap-2.5 rounded-lg bg-ice px-3 py-2.5 text-sm">
                <input type="checkbox" className="mt-0.5" checked={markPaid} onChange={(e) => setMarkPaid(e.target.checked)} />
                <span>Payment already collected (cash / UPI) — mark paid now</span>
              </label>
              {!markPaid && <p className="text-xs text-muted">Order will be created pending payment — send a payment link or collect it, then mark paid from the order page.</p>}

              {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
              <button type="submit" className="btn-primary w-full !py-3.5 !text-base" disabled={busy || !totals?.valid}>
                {busy ? "Creating…" : "Create order"}
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}

"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useCart } from "@/lib/cart";
import { INDIAN_STATES } from "@/lib/gst";
import { useStore } from "@/lib/store-context";
import { useCartPricing } from "@/lib/use-cart-pricing";
import { inr } from "@/lib/pricing";
import { validateCustomer, type Customer } from "@/lib/checkout-schema";
import { OrderSummary, SummarySkeleton } from "@/components/OrderSummary";

declare global {
  interface Window {
    Razorpay?: new (opts: Record<string, unknown>) => { open: () => void; on: (e: string, cb: (r: unknown) => void) => void };
  }
}

function loadRazorpay() {
  return new Promise<boolean>((resolve) => {
    if (window.Razorpay) return resolve(true);
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

type Ship = { available: boolean; etdDays?: number; courier?: string; demo?: boolean; error?: string } | null;

export default function CheckoutPage() {
  const { lines, ready, clear, coupon } = useCart();
  const { settings } = useStore();
  const router = useRouter();
  const [c, setC] = useState<Customer>({ name: "", email: "", phone: "", company: "", gstin: "", address: "", city: "", state: settings.storeState, pincode: "" });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [ship, setShip] = useState<Ship>(null);
  const { totals, summaries } = useCartPricing(lines, c.state, coupon?.code, ready);

  // Signed-in customers: prefill from their last order.
  useEffect(() => {
    fetch("/api/account/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d?.profile && setC((v) => ({ ...v, ...Object.fromEntries(Object.entries(d.profile).filter(([, x]) => x)) })))
      .catch(() => {});
  }, []);

  const set = (k: keyof Customer) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setC((v) => ({ ...v, [k]: e.target.value }));

  // Debounced "abandoned cart" signal: once there's a valid email and a priced
  // cart, let the recovery email follow up if they never pay. Quiet failure —
  // this is a background nicety, not something the customer should ever see.
  useEffect(() => {
    if (busy || !totals?.valid || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email)) return;
    const t = setTimeout(() => {
      fetch("/api/cart/abandon", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: c.email, name: c.name, phone: c.phone, cart: lines, state: c.state }),
      }).catch(() => {});
    }, 2500);
    return () => clearTimeout(t);
  }, [c.email, c.name, c.phone, c.state, lines, totals?.valid, busy]);

  async function checkPincode(pin: string) {
    if (!/^[1-9]\d{5}$/.test(pin)) return setShip(null);
    const r = await fetch(`/api/shipping/serviceability?pincode=${pin}&weight=${totals?.weightKg ?? 0.5}`);
    const d = await r.json();
    setShip(r.ok ? d : { available: false, error: d.error });
  }

  function finish(receipt: string, demo: boolean, token: string) {
    sessionStorage.setItem("op_last_order", JSON.stringify({ receipt, token, demo, totals: totals!, customer: { name: c.name, email: c.email }, etd: ship?.etdDays }));
    clear();
    router.push(`/order/success?ref=${receipt}`);
  }

  async function pay(e: React.FormEvent) {
    e.preventDefault();
    const v = validateCustomer(c);
    if (v) return setError(v);
    if (ship && !ship.available) return setError("Sorry, we can't deliver to this pincode yet");
    setError(null);
    setBusy(true);
    try {
      const res = await fetch("/api/checkout/create-order", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ cart: lines, customer: c, coupon: coupon?.code }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not start payment");

      if (data.mode === "demo") {
        const vr = await fetch("/api/checkout/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ receipt: data.receipt }) });
        const vd = await vr.json();
        if (!vr.ok) throw new Error(vd.error);
        return finish(data.receipt, true, vd.token);
      }

      if (!(await loadRazorpay()) || !window.Razorpay) throw new Error("Couldn't load the payment window. Check your connection.");
      const rz = new window.Razorpay({
        key: data.keyId,
        order_id: data.orderId,
        amount: data.amount,
        currency: "INR",
        name: "Online Printz",
        description: `Order ${data.receipt}`,
        image: "/brand/app-icon.png",
        prefill: { name: c.name, email: c.email, contact: c.phone },
        theme: { color: "#087FF5" },
        modal: { ondismiss: () => setBusy(false) },
        handler: async (resp: Record<string, string>) => {
          const vr = await fetch("/api/checkout/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ...resp, receipt: data.receipt }),
          });
          const vd = await vr.json();
          if (!vr.ok) {
            setError(vd.error ?? "Payment verification failed");
            setBusy(false);
            return;
          }
          finish(data.receipt, false, vd.token);
        },
      });
      rz.on("payment.failed", () => {
        setError("Payment failed. No money was taken — please try again.");
        setBusy(false);
      });
      rz.open();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setBusy(false);
    }
  }

  if (!ready) return <div className="mx-auto max-w-7xl px-5 py-16" />;
  if (!lines.length)
    return (
      <div className="mx-auto max-w-xl px-5 py-24 text-center">
        <h1 className="text-3xl font-extrabold">Nothing to check out</h1>
        <Link href="/products" className="btn-primary mt-8">Browse products</Link>
      </div>
    );

  return (
    <div className="mx-auto max-w-7xl px-5 py-12">
      <h1 className="text-3xl font-extrabold tracking-tight">Checkout</h1>
      <p className="mt-2 text-sm text-muted">
        Delivering outside India? <Link href="/international" className="font-semibold text-electric">Get an international quote</Link> with shipping included.
      </p>
      <form onSubmit={pay} className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <section className="card p-6">
            <h2 className="text-lg font-bold">Contact</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="block sm:col-span-2"><span className="label">Full name</span><input className="input" value={c.name} onChange={set("name")} autoComplete="name" /></label>
              <label className="block"><span className="label">Email</span><input className="input" type="email" value={c.email} onChange={set("email")} autoComplete="email" /></label>
              <label className="block"><span className="label">Mobile</span><input className="input" inputMode="tel" value={c.phone} onChange={set("phone")} autoComplete="tel" placeholder="10-digit mobile" /></label>
              <label className="block"><span className="label">Company (optional)</span><input className="input" value={c.company} onChange={set("company")} autoComplete="organization" /></label>
              <label className="block"><span className="label">GSTIN (optional)</span><input className="input uppercase" value={c.gstin} onChange={set("gstin")} placeholder="If you have one" /></label>
              <label className="flex items-start gap-2.5 text-sm sm:col-span-2">
                <input type="checkbox" className="mt-1" checked={Boolean(c.whatsapp)} onChange={(e) => setC((v) => ({ ...v, whatsapp: e.target.checked }))} />
                <span>Send me order updates on WhatsApp at this number</span>
              </label>
            </div>
          </section>

          <section className="card p-6">
            <h2 className="text-lg font-bold">Delivery address</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="block sm:col-span-2"><span className="label">Address</span><textarea className="input min-h-[84px]" value={c.address} onChange={set("address")} autoComplete="street-address" /></label>
              <label className="block"><span className="label">City</span><input className="input" value={c.city} onChange={set("city")} autoComplete="address-level2" /></label>
              <label className="block">
                <span className="label">State</span>
                <select className="input" value={c.state} onChange={set("state")}>
                  {INDIAN_STATES.map((s) => <option key={s.code} value={s.code}>{s.name}</option>)}
                </select>
              </label>
              <label className="block">
                <span className="label">Pincode</span>
                <input
                  className="input"
                  inputMode="numeric"
                  maxLength={6}
                  value={c.pincode}
                  onChange={(e) => {
                    set("pincode")(e);
                    if (e.target.value.length === 6) checkPincode(e.target.value);
                    else setShip(null);
                  }}
                  autoComplete="postal-code"
                />
              </label>
              <div className="flex items-end">
                {ship && (
                  <p className={`rounded-lg px-3 py-2.5 text-sm font-medium ${ship.available ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"}`}>
                    {ship.available ? `✓ Delivers in ~${ship.etdDays ?? 5} days after dispatch` : ship.error ?? "Not serviceable yet"}
                  </p>
                )}
              </div>
            </div>
          </section>

          <section className="card p-6">
            <h2 className="text-lg font-bold">Items</h2>
            <ul className="mt-4 divide-y divide-line">
              {(totals?.lines ?? []).map((l) => (
                <li key={l.id} className="flex justify-between gap-4 py-3 text-sm">
                  <div>
                    <div className="font-semibold">{l.name} × {l.quantity.toLocaleString("en-IN")}</div>
                    <div className="text-muted">{summaries[l.id]}</div>
                    {l.note && <div className="text-xs text-muted">Note: {l.note}</div>}
                  </div>
                  <div className="font-semibold">{inr(l.subtotal)}</div>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <div className="lg:sticky lg:top-32 lg:self-start">
          {totals ? (
          <OrderSummary totals={totals} couponInput={!busy}>
            {error && <p className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
            <button type="submit" className="btn-primary w-full !py-3.5 !text-base" disabled={busy || !totals?.valid}>
              {busy ? "Processing…" : `Pay ${inr(totals!.total)}`}
            </button>
            <p className="mt-3 text-center text-xs text-muted">UPI · Cards · Netbanking · Wallets — secured by Razorpay</p>
            <p className="mt-2 text-center text-[11px] leading-relaxed text-muted">
              By paying you agree to our <Link href="/terms" target="_blank" className="underline hover:text-electric">Terms</Link> and{" "}
              <Link href="/refund-policy" target="_blank" className="underline hover:text-electric">Cancellation &amp; Refund Policy</Link>. Custom-printed orders are non-refundable.
            </p>
          </OrderSummary>
          ) : (
            <SummarySkeleton />
          )}
        </div>
      </form>
    </div>
  );
}

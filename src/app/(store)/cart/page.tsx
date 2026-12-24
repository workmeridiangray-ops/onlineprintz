"use client";

import Link from "next/link";
import { useCart } from "@/lib/cart";
import { useStore } from "@/lib/store-context";
import { useCartPricing } from "@/lib/use-cart-pricing";
import { inr } from "@/lib/pricing";
import { ProductVisual } from "@/components/ProductVisual";
import { OrderSummary, SummarySkeleton } from "@/components/OrderSummary";

export default function CartPage() {
  const { lines, remove, ready, coupon } = useCart();
  const { products, settings } = useStore();
  const { totals, summaries } = useCartPricing(lines, settings.storeState, coupon?.code, ready);

  if (!ready) return <div className="mx-auto max-w-7xl px-5 py-16" />;

  if (!lines.length)
    return (
      <div className="mx-auto max-w-xl px-5 py-24 text-center">
        <h1 className="text-3xl font-extrabold">Your cart is empty</h1>
        <p className="mt-3 text-muted">Configure a product to see your price and add it here.</p>
        <Link href="/products" className="btn-primary mt-8">Browse products</Link>
      </div>
    );

  return (
    <div className="mx-auto max-w-7xl px-5 py-12">
      <h1 className="text-3xl font-extrabold tracking-tight">Your cart</h1>
      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
        <ul className="space-y-4">
          {lines.map((line) => {
            const l = totals?.lines.find((x) => x.id === line.id);
            const p = products.find((x) => x.slug === line.slug);
            return (
              <li key={line.id} className="card flex gap-5 p-4">
                <div className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-ice">{p && <ProductVisual product={p} sizes="96px" />}</div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <Link href={`/products/${line.slug}`} className="font-semibold hover:text-electric">{l?.name ?? p?.name ?? "…"}</Link>
                      <p className="mt-1 text-sm text-muted">{summaries[line.id] ?? " "}</p>
                      {line.note && <p className="mt-1 text-xs text-muted">Note: {line.note}</p>}
                    </div>
                    <div className="text-right font-bold">{l ? inr(l.subtotal) : <span className="inline-block h-5 w-16 animate-pulse rounded bg-line" />}</div>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm">
                    <span className="text-muted">
                      Qty {line.quantity.toLocaleString("en-IN")}
                      {l && !l.error ? ` · ${inr(l.unitPrice)} each` : ""}
                      {line.artworkName ? ` · File: ${line.artworkName}` : " · Artwork to follow"}
                    </span>
                    <button onClick={() => remove(line.id)} className="font-semibold text-red-600/80 hover:text-red-600">Remove</button>
                  </div>
                  {l?.error && <p className="mt-2 text-sm text-red-600">{l.error}</p>}
                </div>
              </li>
            );
          })}
        </ul>
        <div>
          {totals ? (
            <OrderSummary totals={totals}>
              <Link href="/checkout" className={`btn-primary w-full !py-3.5 ${totals.valid ? "" : "pointer-events-none opacity-50"}`}>
                Proceed to checkout
              </Link>
              {settings.gstRegistered && <p className="mt-3 text-center text-xs text-muted">GST shown for delivery within {settings.city}&apos;s state. The final split is set by your delivery address.</p>}
            </OrderSummary>
          ) : (
            <SummarySkeleton />
          )}
        </div>
      </div>
    </div>
  );
}

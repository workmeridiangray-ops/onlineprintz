import { inr } from "@/lib/pricing";
import { FREE_SHIPPING_ABOVE } from "@/lib/gst";
import type { OrderTotals } from "@/lib/order";

export function OrderSummary({ totals, children }: { totals: OrderTotals; children?: React.ReactNode }) {
  const toFree = FREE_SHIPPING_ABOVE - totals.subtotal;
  return (
    <div className="card p-6">
      <h2 className="text-lg font-bold">Order summary</h2>
      <dl className="mt-5 space-y-2.5 text-sm">
        <div className="flex justify-between">
          <dt className="text-muted">Subtotal</dt>
          <dd className="font-medium">{inr(totals.subtotal)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-muted">Shipping</dt>
          <dd className="font-medium">{totals.shipping ? inr(totals.shipping) : "Free"}</dd>
        </div>
        {totals.taxes.map((t) => (
          <div key={t.label} className="flex justify-between">
            <dt className="text-muted">{t.label}</dt>
            <dd className="font-medium">{inr(t.amount)}</dd>
          </div>
        ))}
        <div className="flex justify-between border-t border-line pt-3 text-base">
          <dt className="font-bold">Total</dt>
          <dd className="font-extrabold">{inr(totals.total)}</dd>
        </div>
      </dl>
      {totals.subtotal > 0 && toFree > 0 && (
        <p className="mt-4 rounded-lg bg-ocean/10 px-3 py-2 text-xs font-medium text-navy">
          Add {inr(Math.ceil(toFree))} more for free shipping
        </p>
      )}
      {children && <div className="mt-6">{children}</div>}
    </div>
  );
}

import Link from "next/link";
import { notFound } from "next/navigation";
import { requirePerm } from "@/lib/server/admin-auth";
import { getOrder } from "@/lib/server/orders";
import { STATUS_LABEL } from "@/lib/server/schema";
import { shiprocketEnabled } from "@/lib/server/shiprocket";
import { stateName } from "@/lib/checkout-schema";
import { roleCan } from "@/lib/roles";
import { fmtMoney } from "@/lib/quote";
import { inr } from "@/lib/pricing";
import { STATUS_CLS } from "@/components/admin/status";
import { FileReview, NoteForm, RefundForm, ShipmentForm, StatusActions } from "@/components/admin/OrderActions";

export const dynamic = "force-dynamic";

const FILE_CLS: Record<string, string> = {
  missing: "bg-amber-50 text-amber-800",
  uploaded: "bg-sky-50 text-sky-700",
  approved: "bg-emerald-50 text-emerald-700",
  rejected: "bg-red-50 text-red-700",
};

export default async function AdminOrder({ params }: { params: Promise<{ number: string }> }) {
  const me = await requirePerm("orders");
  const o = await getOrder((await params).number);
  if (!o) notFound();
  const taxes: { label: string; amount: number }[] = JSON.parse(o.taxJson);
  const canPrint = o.items.every((i) => i.fileStatus === "approved");
  const left = o.paidAt ? Math.round((o.total - o.refundedAmount) * 100) / 100 : 0;
  const reviewable = ["paid", "file_check"].includes(o.status);

  return (
    <>
      <div className="mx-auto max-w-7xl px-5 py-8">
        <Link href="/admin" className="text-sm font-semibold text-electric">← All orders</Link>
        <div className="mt-3 flex flex-wrap items-center gap-4">
          <h1 className="text-2xl font-extrabold">{o.number}</h1>
          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${STATUS_CLS[o.status]}`}>{STATUS_LABEL[o.status]}</span>
          {o.invoiceNumber && (
            <a className="text-sm font-semibold text-electric" href={`/api/orders/${o.number}/invoice`} target="_blank">Invoice {o.invoiceNumber} ↗</a>
          )}
          {o.creditNotes.map((c) => <a key={c.id} className="text-sm font-semibold text-electric" href={`/api/orders/${o.number}/invoice?credit=${c.id}`} target="_blank">Credit note {c.number} ↗</a>)}
          {o.quoteNumber && <span className="text-sm text-muted">From quote {o.quoteNumber}</span>}
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_340px]">
          <div className="space-y-6">
            <section className="card divide-y divide-line">
              {o.items.map((i) => (
                <div key={i.id} className="p-5">
                  <div className="flex flex-wrap justify-between gap-4">
                    <div>
                      <div className="font-bold">{i.name} × {i.quantity.toLocaleString("en-IN")}</div>
                      <div className="text-sm text-muted">{i.summary}</div>
                      <div className="mt-1 text-xs text-muted">HSN {i.hsn} · GST {i.gstRate}% · {inr(i.unitPrice)} each</div>
                    </div>
                    <div className="font-bold">{inr(i.subtotal)}</div>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-3 rounded-xl bg-ice px-4 py-3 text-sm">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${FILE_CLS[i.fileStatus]}`}>{i.fileStatus}</span>
                    {i.archivedAt ? (
                      <a className="font-semibold text-electric hover:underline" href={i.driveLink ?? "#"} target="_blank">📁 {i.fileName} — in Google Drive archive</a>
                    ) : i.fileKey ? (
                      <a className="font-semibold text-electric hover:underline" href={`/api/admin/files/${o.number}/${i.id}`}>⬇ {i.fileName}</a>
                    ) : (
                      <span className="text-muted">Customer hasn&apos;t uploaded artwork yet</span>
                    )}
                    {i.fileNote && <span className="text-xs text-red-700">Note sent: {i.fileNote}</span>}
                  </div>
                  {i.note && <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900"><b>Customer note:</b> {i.note}</p>}
                  {reviewable && i.fileStatus === "uploaded" && <FileReview number={o.number} itemId={i.id} />}
                </div>
              ))}
              <div className="space-y-1.5 p-5 text-sm">
                <div className="flex justify-between"><span className="text-muted">Subtotal</span><span>{inr(o.subtotal)}</span></div>
                <div className="flex justify-between"><span className="text-muted">Shipping</span><span>{o.shipping ? inr(o.shipping) : "Free"}</span></div>
                {taxes.map((t) => (
                  <div key={t.label} className="flex justify-between"><span className="text-muted">{t.label}</span><span>{inr(t.amount)}</span></div>
                ))}
                <div className="flex justify-between border-t border-line pt-2 font-bold"><span>Total</span><span>{inr(o.total)}</span></div>
                {o.foreignTotal && <div className="flex justify-between text-muted"><span>Charged as (1 {o.currency} = ₹{o.fxRate})</span><span>{fmtMoney(o.foreignTotal, o.currency)}</span></div>}
                {o.refundedAmount > 0 && <div className="flex justify-between font-semibold text-red-700"><span>Refunded</span><span>− {inr(o.refundedAmount)}</span></div>}
                {o.razorpayPaymentId && <div className="pt-1 text-xs text-muted">Razorpay payment {o.razorpayPaymentId}</div>}
              </div>
            </section>

            <section className="card p-5">
              <h2 className="font-bold">Activity</h2>
              <div className="mt-3"><NoteForm number={o.number} /></div>
              <ul className="mt-4 space-y-2.5 text-sm">
                {o.events.map((e) => (
                  <li key={e.id} className="flex gap-3">
                    <span className="w-32 shrink-0 text-xs text-muted">{e.createdAt.toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</span>
                    <span className={e.type === "note" ? "rounded bg-amber-50 px-2 text-amber-900" : ""}>{e.message}</span>
                    <span className="ml-auto text-xs capitalize text-silver">{e.actor}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <aside className="space-y-6">
            <section className="card p-5">
              <h2 className="mb-4 font-bold">Next step</h2>
              <StatusActions number={o.number} status={o.status} canPrint={canPrint} hasAwb={Boolean(o.awb)} />
              {left > 0 && roleCan(me.role, "refunds") && <div className="mt-3"><RefundForm key={left} number={o.number} left={left} online={Boolean(o.razorpayPaymentId)} /></div>}
            </section>
            {["printing", "dispatched"].includes(o.status) && (
              <section className="card p-5">
                <h2 className="mb-4 font-bold">Shipment</h2>
                <ShipmentForm number={o.number} shiprocket={shiprocketEnabled && o.country === "India"} awb={o.awb} courier={o.courier} trackingUrl={o.trackingUrl} hasShiprocketShipment={!!o.shiprocketShipmentId} />
              </section>
            )}
            <section className="card p-5 text-sm">
              <h2 className="font-bold">Customer</h2>
              <p className="mt-2">{o.name}{o.company ? ` · ${o.company}` : ""}</p>
              <p className="text-muted">
                <a href={`mailto:${o.email}`} className="hover:text-electric">{o.email}</a><br />
                <a href={`tel:${o.phone}`} className="hover:text-electric">{o.phone}</a>
                {o.gstin && <><br />GSTIN {o.gstin}</>}
              </p>
              <h3 className="mt-4 font-bold">Ship to</h3>
              <p className="mt-1 text-muted">{o.address}<br />{o.city}, {o.country === "India" ? stateName(o.state) : ""} {o.pincode}{o.country !== "India" && <><br />{o.country}</>}</p>
              <p className="mt-2 text-xs text-muted">WhatsApp updates: {o.whatsappOptIn ? "yes" : "not opted in"}</p>
              <p className="mt-2 text-xs text-muted">Weight ~{o.weightKg} kg</p>
            </section>
          </aside>
        </div>
      </div>
    </>
  );
}

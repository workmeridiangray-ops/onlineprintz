import Link from "next/link";
import type { Metadata } from "next";
import { getOrder, tokenMatches } from "@/lib/server/orders";
import { STATUS_LABEL } from "@/lib/server/schema";
import { fmtMoney } from "@/lib/quote";
import { inr } from "@/lib/pricing";
import { StatusSteps } from "@/components/StatusSteps";
import { ArtworkUploader } from "@/components/ArtworkUploader";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Order status", robots: { index: false } };

const FILE_BADGE: Record<string, [string, string]> = {
  missing: ["Artwork needed", "bg-amber-50 text-amber-800"],
  uploaded: ["File received — checking", "bg-sky-50 text-sky-700"],
  approved: ["File approved", "bg-emerald-50 text-emerald-700"],
  rejected: ["New file needed", "bg-red-50 text-red-700"],
};

export default async function TrackOrder({ params, searchParams }: { params: Promise<{ number: string }>; searchParams: Promise<{ t?: string }> }) {
  const { number } = await params;
  const { t } = await searchParams;
  const o = await getOrder(number);
  if (!o || !tokenMatches(o, t))
    return (
      <div className="mx-auto max-w-md px-5 py-24 text-center">
        <h1 className="text-2xl font-extrabold">Order not found</h1>
        <p className="mt-2 text-muted">This link may be incomplete. Look up your order with your email instead.</p>
        <Link href="/track" className="btn-primary mt-6">Find my order</Link>
      </div>
    );

  const canUpload = ["paid", "file_check", "pending_payment"].includes(o.status);
  const customerEvents = o.events.filter((e) => e.type !== "note");

  return (
    <div className="mx-auto max-w-4xl px-5 py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-muted">Order</p>
          <h1 className="text-3xl font-extrabold tracking-tight">{o.number}</h1>
          <p className="mt-1 text-sm text-muted">Placed {o.createdAt.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })} · {o.foreignTotal ? fmtMoney(o.foreignTotal, o.currency) : inr(o.total)}</p>
        </div>
        {o.invoiceNumber && (
          <a href={`/api/orders/${o.number}/invoice?t=${t}`} target="_blank" className="btn-ghost">
            Download invoice
          </a>
        )}
        {o.creditNotes.map((c) => (
          <a key={c.id} href={`/api/orders/${o.number}/invoice?t=${t}&credit=${c.id}`} target="_blank" className="btn-ghost">Credit note, {inr(c.total)}</a>
        ))}
      </div>

      <div className="card mt-8 p-6">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="font-bold">{STATUS_LABEL[o.status]}</h2>
          {o.awb && (
            <span className="text-sm text-muted">
              {o.courier} · AWB {o.awb}{" "}
              {o.trackingUrl && <a className="font-semibold text-electric" href={o.trackingUrl} target="_blank">Track →</a>}
            </span>
          )}
        </div>
        <StatusSteps status={o.status} />
      </div>

      <div className="card mt-6 divide-y divide-line">
        {o.items.map((i) => {
          const [badge, cls] = FILE_BADGE[i.fileStatus];
          return (
            <div key={i.id} className="flex flex-wrap items-start justify-between gap-4 p-5">
              <div className="min-w-0 flex-1">
                <div className="font-semibold">{i.name} × {i.quantity.toLocaleString("en-IN")}</div>
                <div className="text-sm text-muted">{i.summary}</div>
                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                  <span className={`rounded-full px-2.5 py-1 font-semibold ${cls}`}>{badge}</span>
                  {i.fileName && <span className="truncate text-muted">{i.fileName}</span>}
                </div>
                {i.fileStatus === "rejected" && i.fileNote && <p className="mt-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{i.fileNote}</p>}
              </div>
              <div className="text-right">
                <div className="font-semibold">{o.foreignTotal ? fmtMoney(i.subtotal / o.fxRate, o.currency) : inr(i.subtotal)}</div>
                {canUpload && (i.fileStatus === "missing" || i.fileStatus === "rejected" || i.fileStatus === "uploaded") && (
                  <div className="mt-2">
                    <ArtworkUploader number={o.number} token={t!} itemId={i.id} label={i.fileStatus === "uploaded" ? "Replace file" : "Upload artwork"} />
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <div className="card p-6 text-sm">
          <h3 className="font-bold">Delivering to</h3>
          <p className="mt-2 text-muted">{o.name}<br />{o.address}<br />{o.city} {o.pincode}{o.country !== "India" && `, ${o.country}`}<br />{o.phone}</p>
        </div>
        <div className="card p-6 text-sm">
          <h3 className="font-bold">Activity</h3>
          <ul className="mt-2 space-y-2">
            {customerEvents.slice(0, 6).map((e) => (
              <li key={e.id} className="flex gap-3">
                <span className="w-24 shrink-0 text-xs text-muted">{e.createdAt.toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</span>
                <span>{e.message}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

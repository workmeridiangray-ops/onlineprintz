import Link from "next/link";
import type { Metadata } from "next";
import { customerEmail } from "@/lib/server/customer-auth";
import { ordersForEmail } from "@/lib/server/orders";
import { listEnquiriesForEmail, listMessages } from "@/lib/server/admin-data";
import { STATUS_LABEL } from "@/lib/server/schema";
import { inr } from "@/lib/pricing";
import { AccountLogin, ReorderButton, SignOut, TicketThread } from "@/components/AccountClient";

export const metadata: Metadata = { title: "My account", robots: { index: false } };
export const dynamic = "force-dynamic";

const CLS: Record<string, string> = {
  file_check: "bg-amber-50 text-amber-800",
  paid: "bg-amber-50 text-amber-800",
  printing: "bg-sky-50 text-sky-700",
  dispatched: "bg-indigo-50 text-indigo-700",
  delivered: "bg-emerald-50 text-emerald-700",
  cancelled: "bg-red-50 text-red-700",
  refunded: "bg-red-50 text-red-700",
};

export default async function AccountPage() {
  const email = await customerEmail();
  if (!email)
    return (
      <div className="mx-auto max-w-md px-5 py-20">
        <p className="eyebrow">My account</p>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight">Sign in to your orders</h1>
        <p className="mt-2 text-muted">No password needed — we&apos;ll email you a 6-digit code.</p>
        <AccountLogin />
      </div>
    );

  const orders = await ordersForEmail(email);
  const needFiles = orders.filter((o) => ["paid", "file_check"].includes(o.status) && o.items.some((i) => i.fileStatus === "missing" || i.fileStatus === "rejected"));
  const tickets = await listEnquiriesForEmail(email);
  const ticketThreads = await Promise.all(tickets.map((t) => listMessages(t.id)));

  return (
    <div className="mx-auto max-w-5xl px-5 py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">My account</p>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight">Your orders</h1>
          <p className="mt-1 text-sm text-muted">Signed in as {email}</p>
        </div>
        <SignOut />
      </div>

      {needFiles.length > 0 && (
        <div className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-900">
          <b>Action needed:</b> {needFiles.length} order{needFiles.length > 1 ? "s need" : " needs"} artwork.{" "}
          <Link className="font-semibold underline" href={`/track/${needFiles[0].number}?t=${needFiles[0].accessToken}`}>Upload now →</Link>
        </div>
      )}

      {orders.length === 0 ? (
        <div className="card mt-8 p-12 text-center">
          <p className="text-muted">No orders yet with this email.</p>
          <Link href="/products" className="btn-primary mt-6">Start an order</Link>
        </div>
      ) : (
        <div className="mt-8 space-y-4">
          {orders.map((o) => (
            <div key={o.id} className="card p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3">
                    <span className="font-bold">{o.number}</span>
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${CLS[o.status] ?? "bg-slate-100"}`}>{STATUS_LABEL[o.status]}</span>
                  </div>
                  <div className="mt-1 text-sm text-muted">{o.createdAt.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })} · {inr(o.total)}</div>
                  <div className="mt-2 text-sm">{o.items.map((i) => `${i.name} × ${i.quantity.toLocaleString("en-IN")}`).join(" · ")}</div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Link href={`/track/${o.number}?t=${o.accessToken}`} className="btn-ghost !py-2 text-xs">Track & files</Link>
                  {o.invoiceNumber && <a href={`/api/orders/${o.number}/invoice?t=${o.accessToken}`} target="_blank" className="btn-ghost !py-2 text-xs">Invoice</a>}
                  <ReorderButton number={o.number} />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {tickets.length > 0 && (
        <div className="mt-12">
          <h2 className="text-xl font-extrabold tracking-tight">Support messages</h2>
          <div className="mt-4 space-y-4">
            {tickets.map((t, i) => (
              <div key={t.id} className="card p-5">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-semibold">{t.product ?? (t.type === "quote" ? "Quote request" : "Message")}</span>
                  <span className="rounded-full bg-ice px-2.5 py-0.5 text-xs font-semibold capitalize text-muted">{t.status}</span>
                </div>
                <p className="mt-2 whitespace-pre-wrap rounded-xl bg-ice px-4 py-3 text-sm">{t.message}</p>
                {ticketThreads[i].map((m) => (
                  <div key={m.id} className={`mt-2 rounded-lg px-3 py-2 text-sm ${m.sender === "admin" ? "bg-electric/10" : "bg-ice"}`}>
                    <div className="text-[10px] font-bold uppercase tracking-wide text-muted">
                      {m.sender === "admin" ? "Online Printz" : "You"} · {m.createdAt.toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                    </div>
                    <p className="mt-0.5 whitespace-pre-wrap">{m.message}</p>
                  </div>
                ))}
                <TicketThread id={t.id} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

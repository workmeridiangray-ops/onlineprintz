import type { Metadata } from "next";
import Link from "next/link";
import { getQuote, isExpired, quoteTokenOk, totalsFor } from "@/lib/server/quotes";
import { getOrder } from "@/lib/server/orders";
import { getSettings } from "@/lib/server/store";
import { razorpayEnabled } from "@/lib/server/razorpay";
import { fmtMoney } from "@/lib/quote";
import { QuoteAccept } from "@/components/QuoteAccept";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Your quote", robots: { index: false, follow: false }, referrer: "no-referrer" };

export default async function CustomerQuote({ params, searchParams }: { params: Promise<{ number: string }>; searchParams: Promise<{ t?: string }> }) {
  const [{ number }, { t }] = await Promise.all([params, searchParams]);
  const q = await getQuote(number);
  if (!q || !quoteTokenOk(q, t) || q.status === "draft")
    return (
      <div className="mx-auto max-w-md px-5 py-24 text-center">
        <h1 className="text-2xl font-extrabold">Quote not found</h1>
        <p className="mt-2 text-muted">This link may be incomplete. Open it again from our email, or ask us to resend it.</p>
        <Link href="/contact" className="btn-primary mt-6">Contact us</Link>
      </div>
    );
  const [tot, s, order] = await Promise.all([totalsFor(q), getSettings(), q.orderNumber ? getOrder(q.orderNumber) : null]);
  const expired = isExpired(q);
  const m = (n: number) => fmtMoney(n, q.currency);
  return (
    <div className="mx-auto max-w-3xl px-5 py-12">
      <p className="eyebrow">Quote {q.number}</p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight">Prepared for {q.company || q.name}</h1>
      <p className="mt-1 text-sm text-muted">Valid until {q.validUntil.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" })}</p>

      <div className="card mt-8 divide-y divide-line">
        {q.items.map((i, n) => (
          <div key={n} className="flex justify-between gap-4 p-5">
            <div className="min-w-0"><div className="font-semibold">{i.name} × {i.quantity.toLocaleString("en-IN")}</div><div className="text-sm text-muted">{i.details}</div></div>
            <div className="shrink-0 font-semibold">{m(i.amount)}</div>
          </div>
        ))}
        <div className="space-y-1.5 p-5 text-sm">
          <div className="flex justify-between"><span className="text-muted">Shipping</span><span>{tot.shipping ? m(tot.shipping) : "Included"}</span></div>
          {tot.taxes.map((x) => <div key={x.label} className="flex justify-between"><span className="text-muted">{x.label}</span><span>{m(x.amount)}</span></div>)}
          <div className="flex justify-between border-t border-line pt-3 text-lg font-extrabold"><span>Total</span><span>{m(tot.total)}</span></div>
        </div>
      </div>
      {q.notes && <p className="mt-6 whitespace-pre-wrap text-sm leading-relaxed">{q.notes}</p>}
      {q.country !== "India" && <p className="mt-4 text-sm text-muted">Import duties and taxes in {q.country === "Other" ? "your country" : q.country} are paid by the receiver unless stated above.</p>}

      <div className="mt-8">
        {q.status === "paid" ? (
          <div className="card p-6"><h2 className="font-bold">Paid, thank you</h2>{order && <Link href={`/track/${order.number}?t=${order.accessToken}`} className="btn-primary mt-4">Upload artwork and track your order</Link>}</div>
        ) : q.status === "cancelled" || expired ? (
          <div className="card p-6"><h2 className="font-bold">{expired ? "This quote has expired" : "This quote was withdrawn"}</h2><p className="mt-1 text-sm text-muted">Reply to our email and we&apos;ll send you an updated one.</p></div>
        ) : (
          <QuoteAccept number={q.number} token={q.accessToken} country={q.country} total={m(tot.total)} online={razorpayEnabled} bankDetails={s.bankDetails} accepted={q.status === "accepted"} initial={q.address ?? { name: q.name, phone: q.phone, company: q.company ?? "", address: "", city: "", state: "", pincode: "" }} />
        )}
      </div>
    </div>
  );
}

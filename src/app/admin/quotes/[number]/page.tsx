import Link from "next/link";
import { notFound } from "next/navigation";
import { can, requirePerm } from "@/lib/server/admin-auth";
import { getQuote, isExpired, quoteUrl, totalsFor } from "@/lib/server/quotes";
import { getSettings } from "@/lib/server/store";
import { stateName } from "@/lib/checkout-schema";
import { fmtMoney } from "@/lib/quote";
import { PageHead } from "@/components/admin/ui";
import { QUOTE_CLS } from "@/components/admin/status";
import { QuoteEditor } from "@/components/admin/QuoteEditor";
import { QuoteActions } from "@/components/admin/QuoteActions";

export const dynamic = "force-dynamic";

export default async function QuotePage({ params }: { params: Promise<{ number: string }> }) {
  await requirePerm("enquiries");
  const q = await getQuote((await params).number);
  if (!q) notFound();
  const [s, t, canConfirm] = await Promise.all([getSettings(), totalsFor(q), can("refunds")]);
  const editable = !["paid", "cancelled"].includes(q.status);
  const day = new Date(q.validUntil.getTime() + 5.5 * 3600e3).toISOString().slice(0, 10);
  return (
    <div className="mx-auto max-w-5xl px-5 py-8">
      <Link href="/admin/quotes" className="text-sm font-semibold text-electric">← All quotes</Link>
      <div className="mt-3"><PageHead title={`${q.number} · ${fmtMoney(t.total, q.currency)}`} sub={`${q.company || q.name}, ${q.country}`}>
        <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${QUOTE_CLS[q.status]}`}>{q.status}</span>
      </PageHead></div>
      {isExpired(q) && <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">This quote has expired. Set a new date below and send it again.</p>}
      <div className="card mt-6 space-y-4 p-5">
        <QuoteActions number={q.number} status={q.status} url={quoteUrl(q)} phone={q.phone} abroad={q.country !== "India"} canConfirm={canConfirm} />
        {q.orderNumber && <p className="text-sm">Paid, now order <Link className="font-semibold text-electric" href={`/admin/orders/${q.orderNumber}`}>{q.orderNumber}</Link></p>}
        {q.address && <p className="text-sm text-muted"><b className="text-navy">Deliver to:</b> {q.address.name}, {q.address.address}, {q.address.city}, {stateName(q.address.state)} {q.address.pincode}, {q.country} · {q.address.phone}{q.address.gstin && ` · GSTIN ${q.address.gstin}`}</p>}
      </div>
      {editable ? (
        <QuoteEditor
          key={q.itemsJson + day + q.shipping + q.fxRate}
          storeState={s.state}
          gstRegistered={Boolean(s.gstin)}
          initial={{
            number: q.number, enquiryId: q.enquiryId, name: q.name, email: q.email, phone: q.phone, company: q.company ?? "", country: q.country, currency: q.currency, fxRate: String(q.fxRate),
            items: q.items.map((i) => ({ name: i.name, details: i.details, quantity: String(i.quantity), amount: String(i.amount), hsn: i.hsn, gstRate: String(i.gstRate) })),
            shipping: String(q.shipping), weightKg: String(q.weightKg), notes: q.notes ?? "", validUntil: day,
          }}
        />
      ) : (
        <ul className="card mt-6 divide-y divide-line">
          {q.items.map((i, n) => <li key={n} className="flex justify-between gap-4 p-5 text-sm"><div><b>{i.name}</b> × {i.quantity.toLocaleString("en-IN")}<div className="text-muted">{i.details}</div></div><b>{fmtMoney(i.amount, q.currency)}</b></li>)}
        </ul>
      )}
    </div>
  );
}

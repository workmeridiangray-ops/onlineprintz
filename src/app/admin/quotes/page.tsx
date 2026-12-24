import Link from "next/link";
import { requirePerm } from "@/lib/server/admin-auth";
import { isExpired, listQuotes, totalsFor } from "@/lib/server/quotes";
import { fmtMoney } from "@/lib/quote";
import { PageHead } from "@/components/admin/ui";
import { QUOTE_CLS } from "@/components/admin/status";

export const dynamic = "force-dynamic";
const TABS = [["all", "All"], ["draft", "Drafts"], ["sent", "Sent"], ["accepted", "Awaiting payment"], ["paid", "Paid"], ["cancelled", "Cancelled"]] as const;

export default async function QuotesPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  await requirePerm("enquiries");
  const { tab = "all" } = await searchParams;
  const rows = await listQuotes(tab);
  const totals = await Promise.all(rows.map(totalsFor));
  return (
    <div className="mx-auto max-w-6xl px-5 py-8">
      <PageHead title="Quotes" sub="Priced offers for bulk and overseas customers. A paid quote becomes an order.">
        <Link href="/admin/quotes/new" className="btn-primary !py-2.5">New quote</Link>
      </PageHead>
      <div className="mt-6 flex flex-wrap gap-1.5">
        {TABS.map(([k, l]) => <Link key={k} href={`/admin/quotes?tab=${k}`} className={`rounded-lg px-3.5 py-2 text-sm font-semibold ${tab === k ? "bg-navy text-white" : "bg-white hover:bg-white/70"}`}>{l}</Link>)}
      </div>
      <div className="card mt-4 overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="bg-ice text-left text-xs uppercase tracking-wider text-muted"><tr><th className="px-5 py-3">Quote</th><th className="px-5 py-3">Customer</th><th className="px-5 py-3">Items</th><th className="px-5 py-3">Status</th><th className="px-5 py-3 text-right">Total</th></tr></thead>
          <tbody className="divide-y divide-line">
            {rows.length === 0 && <tr><td colSpan={5} className="px-5 py-14 text-center text-muted">No quotes here.</td></tr>}
            {rows.map((q, i) => (
              <tr key={q.id}>
                <td className="px-5 py-3.5"><Link href={`/admin/quotes/${q.number}`} className="font-bold text-electric hover:underline">{q.number}</Link><div className="text-xs text-muted">{q.createdAt.toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</div></td>
                <td className="px-5 py-3.5"><div className="font-medium">{q.company || q.name}</div><div className="text-xs text-muted">{q.country}</div></td>
                <td className="px-5 py-3.5 text-muted">{q.items.map((x) => `${x.name} ×${x.quantity}`).join(", ")}</td>
                <td className="px-5 py-3.5"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${QUOTE_CLS[q.status]}`}>{q.status}</span>{isExpired(q) && <span className="ml-1.5 text-xs font-semibold text-red-700">Expired</span>}</td>
                <td className="px-5 py-3.5 text-right font-semibold">{fmtMoney(totals[i].total, q.currency)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

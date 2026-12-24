import Link from "next/link";
import { requirePerm } from "@/lib/server/admin-auth";
import { marginReport, monthReport } from "@/lib/server/reports";
import { inr } from "@/lib/pricing";
import { PageHead } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

function shift(month: string, d: number) {
  const [y, m] = month.split("-").map(Number);
  const t = new Date(Date.UTC(y, m - 1 + d, 1));
  return t.toISOString().slice(0, 7);
}

export default async function Reports({ searchParams }: { searchParams: Promise<{ month?: string }> }) {
  await requirePerm("reports");
  const now = new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 7);
  let { month = now } = await searchParams;
  if (!/^\d{4}-\d{2}$/.test(month)) month = now;
  const [r, margin] = await Promise.all([monthReport(month), marginReport(month)]);
  const label = new Date(`${month}-01T00:00:00Z`).toLocaleDateString("en-IN", { month: "long", year: "numeric", timeZone: "UTC" });
  const max = Math.max(1, ...r.daily.map((d) => d.total));
  const [y, m] = month.split("-").map(Number);
  const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const byDay = new Map(r.daily.map((d) => [Number(d.date.slice(8)), d.total]));

  return (
    <>
      <div className="mx-auto max-w-7xl px-5 py-8">
        <PageHead title="Reports" sub="Invoices by payment date, refunds by refund date (IST)">
          <div className="flex flex-wrap items-center gap-2">
            <Link href={`/admin/reports?month=${shift(month, -1)}`} className="btn-ghost !px-3 !py-2">←</Link>
            <span className="w-36 text-center font-semibold">{label}</span>
            <Link href={`/admin/reports?month=${shift(month, 1)}`} className="btn-ghost !px-3 !py-2">→</Link>
            <a href={`/api/admin/reports/credit-notes.csv?month=${month}`} className="btn-ghost !py-2.5">Credit notes (CSV)</a>
            <a href={`/api/admin/reports/gst.csv?month=${month}`} className="btn-primary !py-2.5">Download GST register (CSV)</a>
          </div>
        </PageHead>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {[
            ["Gross sales", inr(r.gross), `${r.orders} orders · incl. GST`],
            ["Taxable value", inr(r.taxable), `after ${inr(r.discount)} discounts`],
            ["GST invoiced", inr(r.cgst + r.sgst + r.igst), `CGST ${inr(r.cgst)} · SGST ${inr(r.sgst)} · IGST ${inr(r.igst)}`],
            ["Refunded", inr(r.refunds), `${r.refundCount} credit notes · incl. GST ${inr(r.refundTax)}`],
            ["Average order", inr(r.aov), `${r.b2b} B2B with GSTIN · ${r.exports} exports`],
          ].map(([k, v, d]) => (
            <div key={k} className="card p-5">
              <div className="text-xs font-semibold uppercase tracking-wider text-muted">{k}</div>
              <div className="mt-1 text-xl font-extrabold tabular-nums">{v}</div>
              <div className="mt-1 text-xs text-muted">{d}</div>
            </div>
          ))}
        </div>

        <div className="card mt-6 p-6">
          <h2 className="font-bold">Daily sales</h2>
          <p className="text-xs text-muted">Order totals incl. GST</p>
          <div className="mt-5 flex h-40 items-end gap-[3px]" role="img" aria-label={`Daily sales for ${label}`}>
            {Array.from({ length: daysInMonth }, (_, i) => {
              const v = byDay.get(i + 1) ?? 0;
              return (
                <div key={i} className="group relative flex-1">
                  <div className="rounded-t bg-electric/85 transition group-hover:bg-electric" style={{ height: `${Math.max(v ? 4 : 1, (v / max) * 150)}px`, opacity: v ? 1 : 0.15 }} />
                  {v > 0 && <div className="pointer-events-none absolute bottom-full left-1/2 mb-1 hidden -translate-x-1/2 whitespace-nowrap rounded bg-navy px-2 py-1 text-[11px] text-white group-hover:block">{i + 1} · {inr(v)}</div>}
                </div>
              );
            })}
          </div>
          <div className="mt-1 flex justify-between text-[11px] text-muted"><span>1</span><span>{Math.ceil(daysInMonth / 2)}</span><span>{daysInMonth}</span></div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <div className="card overflow-hidden">
            <h2 className="px-5 pt-5 font-bold">Top products</h2>
            <table className="mt-3 w-full text-sm">
              <thead className="bg-ice text-left text-xs uppercase tracking-wider text-muted"><tr><th className="px-5 py-2">Product</th><th className="px-5 py-2 text-right">Units</th><th className="px-5 py-2 text-right">Sales (ex-GST)</th></tr></thead>
              <tbody className="divide-y divide-line/70">
                {r.top.length === 0 && <tr><td colSpan={3} className="px-5 py-8 text-center text-muted">No sales this month</td></tr>}
                {r.top.map((t) => <tr key={t.name}><td className="px-5 py-2.5">{t.name}</td><td className="px-5 py-2.5 text-right tabular-nums">{Number(t.qty).toLocaleString("en-IN")}</td><td className="px-5 py-2.5 text-right font-semibold tabular-nums">{inr(Math.round(Number(t.revenue)))}</td></tr>)}
              </tbody>
            </table>
          </div>
          <div className="card overflow-hidden">
            <h2 className="px-5 pt-5 font-bold">Sales by state</h2>
            <table className="mt-3 w-full text-sm">
              <thead className="bg-ice text-left text-xs uppercase tracking-wider text-muted"><tr><th className="px-5 py-2">State</th><th className="px-5 py-2 text-right">Orders</th><th className="px-5 py-2 text-right">Sales</th></tr></thead>
              <tbody className="divide-y divide-line/70">
                {r.byState.length === 0 && <tr><td colSpan={3} className="px-5 py-8 text-center text-muted">No sales this month</td></tr>}
                {r.byState.map((s) => <tr key={s.state}><td className="px-5 py-2.5">{s.state}</td><td className="px-5 py-2.5 text-right tabular-nums">{s.orders}</td><td className="px-5 py-2.5 text-right font-semibold tabular-nums">{inr(Math.round(s.total))}</td></tr>)}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card mt-6 overflow-x-auto">
          <div className="flex flex-wrap items-center justify-between gap-2 px-5 pt-5">
            <div>
              <h2 className="font-bold">Margin report</h2>
              <p className="text-xs text-muted">Revenue (ex-GST) vs. cost per unit set on each product · {margin.coveragePct}% of this month&apos;s revenue has a cost on file</p>
            </div>
            {margin.marginPct !== null && (
              <div className="text-right">
                <div className="text-2xl font-extrabold text-emerald-700">{inr(margin.totalMargin)}</div>
                <div className="text-xs text-muted">{margin.marginPct}% margin on products with cost set</div>
              </div>
            )}
          </div>
          <table className="mt-3 w-full text-sm">
            <thead className="bg-ice text-left text-xs uppercase tracking-wider text-muted">
              <tr><th className="px-5 py-2">Product</th><th className="px-5 py-2 text-right">Units</th><th className="px-5 py-2 text-right">Revenue</th><th className="px-5 py-2 text-right">Cost</th><th className="px-5 py-2 text-right">Margin</th></tr>
            </thead>
            <tbody className="divide-y divide-line/70">
              {margin.products.length === 0 && <tr><td colSpan={5} className="px-5 py-8 text-center text-muted">No sales this month</td></tr>}
              {margin.products.map((p) => (
                <tr key={p.slug}>
                  <td className="px-5 py-2.5">
                    <Link href={`/admin/products/${p.slug}`} className="hover:text-electric">{p.name}</Link>
                  </td>
                  <td className="px-5 py-2.5 text-right tabular-nums">{p.qty.toLocaleString("en-IN")}</td>
                  <td className="px-5 py-2.5 text-right font-semibold tabular-nums">{inr(p.revenue)}</td>
                  <td className="px-5 py-2.5 text-right tabular-nums">{p.totalCost !== null ? inr(p.totalCost) : <span className="text-amber-600">cost not set</span>}</td>
                  <td className="px-5 py-2.5 text-right font-semibold tabular-nums">{p.margin !== null ? `${inr(p.margin)} (${p.marginPct}%)` : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {margin.coveragePct < 100 && (
            <p className="px-5 py-3 text-xs text-muted">
              Set a &quot;Cost per unit&quot; on more products in <Link href="/admin/products" className="font-semibold text-electric">Products &amp; pricing</Link> to improve coverage. That&apos;s the field in each product&apos;s editor.
            </p>
          )}
        </div>
      </div>
    </>
  );
}

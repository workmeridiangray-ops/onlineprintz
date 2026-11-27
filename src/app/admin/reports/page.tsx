import Link from "next/link";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/server/admin-auth";
import { monthReport } from "@/lib/server/reports";
import { inr } from "@/lib/pricing";
import { AdminBar } from "@/components/admin/AdminBar";
import { PageHead } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

function shift(month: string, d: number) {
  const [y, m] = month.split("-").map(Number);
  const t = new Date(Date.UTC(y, m - 1 + d, 1));
  return t.toISOString().slice(0, 7);
}

export default async function Reports({ searchParams }: { searchParams: Promise<{ month?: string }> }) {
  if (!(await isAdmin())) redirect("/admin/login");
  const now = new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 7);
  let { month = now } = await searchParams;
  if (!/^\d{4}-\d{2}$/.test(month)) month = now;
  const r = await monthReport(month);
  const label = new Date(`${month}-01T00:00:00Z`).toLocaleDateString("en-IN", { month: "long", year: "numeric", timeZone: "UTC" });
  const max = Math.max(1, ...r.daily.map((d) => d.total));
  const [y, m] = month.split("-").map(Number);
  const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const byDay = new Map(r.daily.map((d) => [Number(d.date.slice(8)), d.total]));

  return (
    <>
      <AdminBar />
      <div className="mx-auto max-w-7xl px-5 py-8">
        <PageHead title="Reports" sub="Paid orders only, by payment date (IST)">
          <div className="flex items-center gap-2">
            <Link href={`/admin/reports?month=${shift(month, -1)}`} className="btn-ghost !px-3 !py-2">←</Link>
            <span className="w-36 text-center font-semibold">{label}</span>
            <Link href={`/admin/reports?month=${shift(month, 1)}`} className="btn-ghost !px-3 !py-2">→</Link>
            <a href={`/api/admin/reports/gst.csv?month=${month}`} className="btn-primary !py-2.5">Download GST register (CSV)</a>
          </div>
        </PageHead>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Gross sales", inr(r.gross), `${r.orders} orders · incl. GST`],
            ["Taxable value", inr(r.taxable), `after ${inr(r.discount)} discounts`],
            ["GST collected", inr(r.cgst + r.sgst + r.igst), `CGST ${inr(r.cgst)} · SGST ${inr(r.sgst)} · IGST ${inr(r.igst)}`],
            ["Average order", inr(r.aov), `${r.b2b} B2B orders with GSTIN`],
          ].map(([k, v, d]) => (
            <div key={k} className="card p-5">
              <div className="text-xs font-semibold uppercase tracking-wider text-muted">{k}</div>
              <div className="mt-1 text-2xl font-extrabold">{v}</div>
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
      </div>
    </>
  );
}

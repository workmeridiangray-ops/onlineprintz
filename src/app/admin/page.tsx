import Link from "next/link";
import { redirect } from "next/navigation";
import { currentStaff } from "@/lib/server/admin-auth";
import { dashboardStats, listOrders } from "@/lib/server/orders";
import { STATUS_LABEL } from "@/lib/server/schema";
import { roleCan } from "@/lib/roles";
import { inr } from "@/lib/pricing";
import { STATUS_CLS } from "@/components/admin/status";

export const dynamic = "force-dynamic";

const TABS = [
  ["needs_action", "Needs action"],
  ["printing", "Printing"],
  ["dispatched", "Dispatched"],
  ["delivered", "Delivered"],
  ["all", "All paid"],
  ["pending_payment", "Unpaid"],
] as const;


export default async function AdminHome({ searchParams }: { searchParams: Promise<{ tab?: string; q?: string; denied?: string }> }) {
  const me = await currentStaff();
  if (!me) redirect("/admin/login");
  const { tab = "needs_action", q, denied } = await searchParams;
  const money = roleCan(me.role, "reports");
  const [stats, rows] = await Promise.all([dashboardStats(), listOrders({ status: tab, q })]);

  return (
    <>
      <div className="mx-auto max-w-7xl px-5 py-8">
        {denied && <p className="mb-5 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900">Your login doesn&apos;t include that page. Ask the owner if you need it.</p>}
        <div className={`grid gap-4 sm:grid-cols-2 ${money ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
          {[
            ["Needs action", stats.needsAction, "Paid orders waiting for file check"],
            ["On the press", stats.printing, "Approved and printing"],
            ["In transit", stats.dispatched, "Shipped, not yet delivered"],
            ...(money ? [["Paid revenue", inr(Math.round(stats.revenue)), `${stats.orders} paid orders, incl. GST, after refunds`]] : []),
          ].map(([k, v, d]) => (
            <div key={String(k)} className="card p-5">
              <div className="text-xs font-semibold uppercase tracking-wider text-muted">{k}</div>
              <div className="mt-1 text-3xl font-extrabold">{v}</div>
              <div className="mt-1 text-xs text-muted">{d}</div>
            </div>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-1.5">
            {TABS.map(([k, label]) => (
              <Link key={k} href={`/admin?tab=${k}`} className={`rounded-lg px-3.5 py-2 text-sm font-semibold ${tab === k ? "bg-navy text-white" : "bg-white text-navy hover:bg-white/70"}`}>
                {label}
              </Link>
            ))}
          </div>
          <form className="flex gap-2">
            <input type="hidden" name="tab" value={tab} />
            <input name="q" defaultValue={q} placeholder="Search order, name, email, phone" className="input !w-72 !py-2" />
          </form>
        </div>

        <div className="card mt-4 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-ice text-left text-xs uppercase tracking-wider text-muted">
              <tr>
                <th className="px-5 py-3">Order</th>
                <th className="px-5 py-3">Customer</th>
                <th className="px-5 py-3">Items</th>
                <th className="px-5 py-3">Files</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-14 text-center text-muted">No orders here.</td>
                </tr>
              )}
              {rows.map((o) => {
                const files = o.items.reduce(
                  (a, i) => ({ ...a, [i.fileStatus]: (a[i.fileStatus] ?? 0) + 1 }),
                  {} as Record<string, number>,
                );
                return (
                  <tr key={o.id} className="hover:bg-ice/60">
                    <td className="px-5 py-3.5">
                      <Link href={`/admin/orders/${o.number}`} className="font-bold text-electric hover:underline">{o.number}</Link>
                      <div className="text-xs text-muted">{o.createdAt.toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</div>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="font-medium">{o.name}</div>
                      <div className="text-xs text-muted">{o.city}{o.country !== "India" ? `, ${o.country}` : ""} · {o.phone}</div>
                    </td>
                    <td className="px-5 py-3.5 text-muted">{o.items.map((i) => `${i.name} ×${i.quantity}`).join(", ")}</td>
                    <td className="px-5 py-3.5 text-xs">
                      {files.missing ? <span className="mr-1 rounded bg-amber-50 px-1.5 py-0.5 font-semibold text-amber-800">{files.missing} missing</span> : null}
                      {files.uploaded ? <span className="mr-1 rounded bg-sky-50 px-1.5 py-0.5 font-semibold text-sky-700">{files.uploaded} to check</span> : null}
                      {files.rejected ? <span className="mr-1 rounded bg-red-50 px-1.5 py-0.5 font-semibold text-red-700">{files.rejected} rejected</span> : null}
                      {files.approved === o.items.length ? <span className="rounded bg-emerald-50 px-1.5 py-0.5 font-semibold text-emerald-700">All approved</span> : null}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS_CLS[o.status]}`}>{STATUS_LABEL[o.status]}</span>
                    </td>
                    <td className="px-5 py-3.5 text-right font-semibold">{inr(o.total)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

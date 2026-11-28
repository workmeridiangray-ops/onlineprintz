import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/server/admin-auth";
import { listCustomers } from "@/lib/server/orders";
import { inr } from "@/lib/pricing";
import { AdminBar } from "@/components/admin/AdminBar";

export const dynamic = "force-dynamic";

export default async function CustomersPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  if (!(await isAdmin())) redirect("/admin/login");
  const { q } = await searchParams;
  const rows = await listCustomers({ q });

  return (
    <>
      <AdminBar />
      <div className="mx-auto max-w-7xl px-5 py-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-2xl font-extrabold tracking-tight">Customers</h1>
          <form className="flex gap-2">
            <input name="q" defaultValue={q} placeholder="Search name, email, phone, company" className="input !w-80 !py-2" />
          </form>
        </div>

        <div className="card mt-4 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-ice text-left text-xs font-semibold uppercase tracking-wide text-muted">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Contact</th>
                <th className="px-4 py-3">Company / GSTIN</th>
                <th className="px-4 py-3 text-right">Orders</th>
                <th className="px-4 py-3 text-right">Total spend</th>
                <th className="px-4 py-3">Last order</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ice">
              {rows.map((c) => (
                <tr key={c.id}>
                  <td className="px-4 py-3 font-semibold">{c.name}</td>
                  <td className="px-4 py-3">
                    <div>{c.email}</div>
                    <div className="text-xs text-muted">{c.phone}</div>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted">{c.company || "—"}{c.gstin ? ` · ${c.gstin}` : ""}</td>
                  <td className="px-4 py-3 text-right">{c.stats.paidCount}</td>
                  <td className="px-4 py-3 text-right font-semibold">{inr(c.stats.totalSpend)}</td>
                  <td className="px-4 py-3 text-xs text-muted">{c.stats.lastOrderAt ? new Date(c.stats.lastOrderAt * 1000).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—"}</td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr><td colSpan={6} className="px-4 py-10 text-center text-muted">No customers yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

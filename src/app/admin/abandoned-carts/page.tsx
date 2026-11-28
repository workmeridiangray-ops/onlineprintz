import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/server/admin-auth";
import { listAbandonedCarts } from "@/lib/server/abandoned-carts";
import { loadCatalog } from "@/lib/server/store";
import { describeSelection } from "@/lib/catalog";
import { inr } from "@/lib/pricing";
import { AdminBar } from "@/components/admin/AdminBar";
import { ResendReminderButton } from "@/components/admin/AbandonedCartActions";

export const dynamic = "force-dynamic";

// The "Message Queue" equivalent — every cart someone built but never paid
// for, with its automatic reminder status, in one place. A daily cron (see
// /api/cron/abandoned-carts) emails a one-time reminder; this is also where
// to resend one by hand, e.g. while the cron isn't yet scheduled on hosting.
export default async function AbandonedCartsPage() {
  if (!(await isAdmin())) redirect("/admin/login");
  const [rows, catalog] = await Promise.all([listAbandonedCarts(), loadCatalog()]);

  return (
    <>
      <AdminBar />
      <div className="mx-auto max-w-7xl px-5 py-8">
        <h1 className="text-2xl font-extrabold tracking-tight">Abandoned carts</h1>
        <p className="mt-1 text-sm text-muted">{rows.length} unpaid cart{rows.length === 1 ? "" : "s"} with a known email, most recent first.</p>

        <div className="card mt-4 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-ice text-left text-xs font-semibold uppercase tracking-wide text-muted">
              <tr>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Cart</th>
                <th className="px-4 py-3 text-right">Value</th>
                <th className="px-4 py-3">Last seen</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ice">
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className="px-4 py-3">
                    <div className="font-semibold">{r.name || r.email}</div>
                    <div className="text-xs text-muted">{r.email}{r.phone ? ` · ${r.phone}` : ""}</div>
                  </td>
                  <td className="px-4 py-3 text-xs">
                    {r.cart.map((l, i) => {
                      const p = catalog.products.find((x) => x.slug === l.slug);
                      return <div key={i}>{p?.name ?? l.slug} × {l.quantity} {p ? `— ${describeSelection(l, catalog.products)}` : ""}</div>;
                    })}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold">{inr(r.total)}</td>
                  <td className="px-4 py-3 text-xs text-muted">{r.lastSeenAt.toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</td>
                  <td className="px-4 py-3 text-xs">{r.remindedAt ? "Reminded" : "Pending reminder"}</td>
                  <td className="px-4 py-3 text-right"><ResendReminderButton email={r.email} /></td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr><td colSpan={6} className="px-4 py-10 text-center text-muted">No abandoned carts — every priced checkout so far has converted or hasn&apos;t reached a saved email yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

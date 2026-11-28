import Link from "next/link";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/server/admin-auth";
import { listArtworkIssues } from "@/lib/server/orders";
import { STATUS_LABEL } from "@/lib/server/schema";
import { AdminBar } from "@/components/admin/AdminBar";

export const dynamic = "force-dynamic";

// Every line item across open orders that still needs artwork resolved —
// either nothing was ever uploaded, or it was uploaded and rejected at file
// check. One place to chase customers instead of hunting through every order.
export default async function ArtworkTrackerPage() {
  if (!(await isAdmin())) redirect("/admin/login");
  const rows = await listArtworkIssues();

  return (
    <>
      <AdminBar />
      <div className="mx-auto max-w-7xl px-5 py-8">
        <h1 className="text-2xl font-extrabold tracking-tight">Artwork tracker</h1>
        <p className="mt-1 text-sm text-muted">{rows.length} line{rows.length === 1 ? "" : "s"} waiting on artwork, across every open order.</p>

        <div className="card mt-4 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-ice text-left text-xs font-semibold uppercase tracking-wide text-muted">
              <tr>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Issue</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ice">
              {rows.map(({ item, order }) => (
                <tr key={item.id}>
                  <td className="px-4 py-3 font-semibold">{order.number}</td>
                  <td className="px-4 py-3">
                    <div>{order.name}</div>
                    <div className="text-xs text-muted">{order.phone}</div>
                  </td>
                  <td className="px-4 py-3">{item.name}<div className="text-xs text-muted">{item.summary}</div></td>
                  <td className="px-4 py-3 text-xs">{STATUS_LABEL[order.status]}</td>
                  <td className="px-4 py-3 text-xs">
                    {item.fileStatus === "missing" ? "Never uploaded" : `Rejected${item.fileNote ? ` — ${item.fileNote}` : ""}`}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link href={`/admin/orders/${order.number}`} className="text-xs font-semibold text-electric hover:underline">Open order →</Link>
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr><td colSpan={6} className="px-4 py-10 text-center text-muted">Nothing outstanding — every open order has usable artwork.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

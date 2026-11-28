import Link from "next/link";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/server/admin-auth";
import { productionSheet } from "@/lib/server/orders";
import { STATUS_LABEL } from "@/lib/server/schema";
import { AdminBar } from "@/components/admin/AdminBar";
import { PrintButton } from "@/components/admin/PrintButton";

export const dynamic = "force-dynamic";

// A printable worklist for the press: every approved line item currently in
// file-check or printing, grouped by product so similar jobs can be batched —
// e.g. run every "Standard Business Cards" job together regardless of which
// order it came from.
export default async function ProductionSheetPage() {
  if (!(await isAdmin())) redirect("/admin/login");
  const groups = await productionSheet();
  const total = groups.reduce((n, g) => n + g.rows.length, 0);

  return (
    <>
      <AdminBar />
      <div className="mx-auto max-w-7xl px-5 py-8 print:px-0 print:py-0">
        <div className="flex items-center justify-between print:hidden">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight">Production sheet</h1>
            <p className="mt-1 text-sm text-muted">{total} approved line{total === 1 ? "" : "s"} ready to run, grouped by product.</p>
          </div>
          <PrintButton />
        </div>

        {groups.map((g) => (
          <div key={g.slug} className="card mt-4 overflow-hidden">
            <div className="border-b border-ice bg-ice px-4 py-2.5 text-sm font-bold">{g.name} <span className="font-normal text-muted">· {g.rows.length} job{g.rows.length === 1 ? "" : "s"}</span></div>
            <table className="w-full text-sm">
              <thead className="text-left text-xs font-semibold uppercase tracking-wide text-muted">
                <tr>
                  <th className="px-4 py-2">Order</th>
                  <th className="px-4 py-2">Spec</th>
                  <th className="px-4 py-2 text-right">Qty</th>
                  <th className="px-4 py-2">Status</th>
                  <th className="px-4 py-2 print:hidden"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ice">
                {g.rows.map(({ item, order }) => (
                  <tr key={item.id}>
                    <td className="px-4 py-2 font-semibold">{order.number}</td>
                    <td className="px-4 py-2 text-xs">{item.summary}{item.note ? ` · "${item.note}"` : ""}</td>
                    <td className="px-4 py-2 text-right">{item.quantity}{item.pages ? ` × ${item.pages}pg` : ""}</td>
                    <td className="px-4 py-2 text-xs">{STATUS_LABEL[order.status]}</td>
                    <td className="px-4 py-2 text-right print:hidden">
                      <Link href={`/admin/orders/${order.number}`} className="text-xs font-semibold text-electric hover:underline">Open →</Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
        {groups.length === 0 && <div className="card mt-4 p-10 text-center text-muted">Nothing in production right now.</div>}
      </div>
    </>
  );
}

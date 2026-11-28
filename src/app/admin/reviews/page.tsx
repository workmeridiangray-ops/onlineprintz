import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/server/admin-auth";
import { listReviews } from "@/lib/server/reviews";
import { AdminBar } from "@/components/admin/AdminBar";
import { ReviewActions } from "@/components/admin/ReviewActions";

export const dynamic = "force-dynamic";

export default async function ReviewsPage() {
  if (!(await isAdmin())) redirect("/admin/login");
  const rows = await listReviews();
  const pending = rows.filter((r) => !r.approved);
  const approved = rows.filter((r) => r.approved);

  const Stars = ({ n }: { n: number }) => <span className="text-amber-500">{"★".repeat(n)}{"☆".repeat(5 - n)}</span>;

  return (
    <>
      <AdminBar />
      <div className="mx-auto max-w-5xl px-5 py-8">
        <h1 className="text-2xl font-extrabold tracking-tight">Reviews</h1>
        <p className="mt-1 text-sm text-muted">Nothing shows on a product page until you approve it here.</p>

        {!rows.length && <p className="card mt-8 p-10 text-center text-muted">No reviews yet.</p>}

        {pending.length > 0 && (
          <section className="mt-8">
            <h2 className="text-sm font-bold uppercase tracking-wide text-muted">Pending ({pending.length})</h2>
            <ul className="mt-3 space-y-3">
              {pending.map((r) => (
                <li key={r.id} className="card flex items-start justify-between gap-4 p-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-sm font-semibold">
                      <Stars n={r.rating} /> <span>{r.name}</span>
                      <span className="rounded-full bg-ice px-2 py-0.5 text-[11px] font-medium text-muted">{r.slug}</span>
                      {r.orderNumber && <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">Verified · {r.orderNumber}</span>}
                    </div>
                    <p className="mt-1.5 text-sm text-navy">{r.comment}</p>
                  </div>
                  <ReviewActions id={r.id} approved={false} />
                </li>
              ))}
            </ul>
          </section>
        )}

        {approved.length > 0 && (
          <section className="mt-8">
            <h2 className="text-sm font-bold uppercase tracking-wide text-muted">Published ({approved.length})</h2>
            <ul className="mt-3 space-y-3">
              {approved.map((r) => (
                <li key={r.id} className="card flex items-start justify-between gap-4 p-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-sm font-semibold">
                      <Stars n={r.rating} /> <span>{r.name}</span>
                      <span className="rounded-full bg-ice px-2 py-0.5 text-[11px] font-medium text-muted">{r.slug}</span>
                      {r.orderNumber && <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">Verified · {r.orderNumber}</span>}
                    </div>
                    <p className="mt-1.5 text-sm text-navy">{r.comment}</p>
                  </div>
                  <ReviewActions id={r.id} approved={true} />
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </>
  );
}

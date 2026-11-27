import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/server/admin-auth";
import { listCoupons } from "@/lib/server/store";
import { AdminBar } from "@/components/admin/AdminBar";
import { PageHead } from "@/components/admin/ui";
import { CouponManager } from "@/components/admin/CouponManager";

export const dynamic = "force-dynamic";

export default async function AdminCoupons() {
  if (!(await isAdmin())) redirect("/admin/login");
  const rows = await listCoupons();
  const toDay = (d: Date | null) => (d ? new Date(d.getTime() + 5.5 * 3600e3).toISOString().slice(0, 10) : null);
  return (
    <>
      <AdminBar />
      <div className="mx-auto max-w-6xl px-5 py-8">
        <PageHead title="Coupons" sub="Discounts apply before GST. Usage counts only paid orders." />
        <CouponManager
          initial={rows.map((r) => ({ ...r, startsAt: toDay(r.startsAt), endsAt: toDay(r.endsAt), createdAt: undefined }))}
        />
      </div>
    </>
  );
}

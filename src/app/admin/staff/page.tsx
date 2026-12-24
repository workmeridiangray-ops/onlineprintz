import { listStaff, requirePerm } from "@/lib/server/admin-auth";
import { PageHead } from "@/components/admin/ui";
import { StaffManager } from "@/components/admin/StaffManager";

export const dynamic = "force-dynamic";

export default async function StaffPage() {
  await requirePerm("staff");
  return (
    <div className="mx-auto max-w-5xl px-5 py-8">
      <PageHead title="Staff logins" sub="Give each person their own login. What they do is logged under their name." />
      <StaffManager staff={await listStaff()} />
    </div>
  );
}

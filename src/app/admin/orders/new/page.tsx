import { requirePerm } from "@/lib/server/admin-auth";
import { ManualOrderForm } from "@/components/admin/ManualOrderForm";

export const dynamic = "force-dynamic";

export default async function NewOrderPage() {
  await requirePerm("create_orders");
  return (
    <>
      <ManualOrderForm />
    </>
  );
}

import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/server/admin-auth";
import { AdminBar } from "@/components/admin/AdminBar";
import { ManualOrderForm } from "@/components/admin/ManualOrderForm";

export const dynamic = "force-dynamic";

export default async function NewOrderPage() {
  if (!(await isAdmin())) redirect("/admin/login");
  return (
    <>
      <AdminBar />
      <ManualOrderForm />
    </>
  );
}

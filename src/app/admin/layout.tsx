import type { Metadata } from "next";
import { currentStaff } from "@/lib/server/admin-auth";
import { ROLES } from "@/lib/roles";
import { AdminShell } from "@/components/admin/AdminShell";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const me = await currentStaff();
  return <AdminShell me={me ? { name: me.name, role: ROLES[me.role].label, perms: [...ROLES[me.role].perms] } : null}>{children}</AdminShell>;
}

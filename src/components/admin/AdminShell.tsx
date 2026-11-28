"use client";

import { usePathname } from "next/navigation";
import { AdminSidebar } from "./AdminSidebar";

/** Left-sidebar admin chrome (CRM/ERP style) for every /admin page except the login screen. */
export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname === "/admin/login") return <>{children}</>;
  return (
    <div className="min-h-screen bg-ice/40">
      <AdminSidebar />
      <main className="min-w-0 lg:pl-64 print:pl-0">{children}</main>
    </div>
  );
}

"use client";

import { Suspense } from "react";
import { usePathname } from "next/navigation";
import type { Perm } from "@/lib/roles";
import { AdminSidebar } from "./AdminSidebar";

export type Me = { name: string; role: string; perms: Perm[] } | null;

/** Left-sidebar admin chrome (CRM/ERP style) for every /admin page except the login screen. */
export function AdminShell({ me, children }: { me: Me; children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname === "/admin/login") return <>{children}</>;
  return (
    <div className="min-h-screen bg-ice/40">
      <Suspense fallback={<aside className="fixed inset-y-0 left-0 hidden w-64 bg-navy lg:block print:hidden" />}>
        <AdminSidebar me={me} />
      </Suspense>
      <main className="min-w-0 lg:pl-64 print:pl-0">{children}</main>
    </div>
  );
}

"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const NAV = [
  ["/admin", "Orders"],
  ["/admin/orders/new", "New order"],
  ["/admin/production", "Production"],
  ["/admin/artwork", "Artwork"],
  ["/admin/customers", "Customers"],
  ["/admin/abandoned-carts", "Abandoned carts"],
  ["/admin/products", "Products & pricing"],
  ["/admin/materials", "Materials"],
  ["/admin/coupons", "Coupons"],
  ["/admin/enquiries", "Enquiries"],
  ["/admin/reviews", "Reviews"],
  ["/admin/reports", "Reports"],
  ["/admin/settings", "Settings"],
] as const;

export function AdminBar() {
  const router = useRouter();
  const path = usePathname();
  const isActive = (href: string) =>
    href === "/admin" ? path === "/admin" || (path.startsWith("/admin/orders") && !path.startsWith("/admin/orders/new")) : path.startsWith(href);
  return (
    <header className="sticky top-0 z-30 bg-navy text-white shadow-[0_8px_24px_-12px_rgba(7,27,58,0.5)]">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-5 py-3">
        <Link href="/admin" className="flex shrink-0 items-center gap-3">
          <Image src="/brand/mark.svg" alt="" width={30} height={27} unoptimized />
          <span className="font-bold">Online Printz <span className="font-normal text-white/55">Admin</span></span>
        </Link>
        <nav className="hidden items-center gap-1 lg:flex">
          {NAV.map(([href, label]) => (
            <Link key={href} href={href} className={`rounded-lg px-3 py-2 text-[13px] font-medium transition ${isActive(href) ? "bg-white/12 text-white" : "text-white/65 hover:text-white"}`}>
              {label}
            </Link>
          ))}
        </nav>
        <div className="flex shrink-0 items-center gap-4 text-[13px]">
          <Link href="/" target="_blank" className="text-white/65 hover:text-white">Store ↗</Link>
          <button
            className="text-white/65 hover:text-white"
            onClick={async () => {
              await fetch("/api/admin/logout", { method: "POST" });
              router.push("/admin/login");
            }}
          >
            Sign out
          </button>
        </div>
      </div>
      <nav className="flex gap-1 overflow-x-auto px-3 pb-2 lg:hidden">
        {NAV.map(([href, label]) => (
          <Link key={href} href={href} className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium ${isActive(href) ? "bg-white/12" : "text-white/65"}`}>{label}</Link>
        ))}
      </nav>
    </header>
  );
}

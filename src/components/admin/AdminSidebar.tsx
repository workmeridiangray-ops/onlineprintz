"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

type Item = readonly [href: string, label: string, icon: string];
type Group = readonly [title: string, items: readonly Item[]];

// Simple stroke icon set so every row gets a glyph without pulling in an icon library.
const ICONS: Record<string, React.ReactNode> = {
  orders: <path d="M4 7h16M4 12h16M4 17h10" />,
  plus: <path d="M12 5v14M5 12h14" />,
  press: <path d="M6 3h12v6H6zM4 9h16v12H4zM9 14h6" />,
  file: <path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-5z M14 3v5h5" />,
  cart: <><circle cx="9" cy="20" r="1.4" /><circle cx="18" cy="20" r="1.4" /><path d="M2 3h2l2.6 13h11l2-9H6.2" /></>,
  box: <path d="M21 8l-9-5-9 5 9 5 9-5zM3 8v8l9 5 9-5V8M12 13v8" />,
  droplet: <path d="M12 3s7 7.2 7 11.5a7 7 0 1 1-14 0C5 10.2 12 3 12 3z" />,
  star: <path d="M12 3l2.6 5.6 6.1.6-4.6 4.1 1.3 6-5.4-3.2-5.4 3.2 1.3-6-4.6-4.1 6.1-.6L12 3z" />,
  users: <><circle cx="9" cy="8" r="3.2" /><path d="M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6M15.5 9a3 3 0 1 0 0-6M15 14.3c2.6.3 5 2.6 5 5.7" /></>,
  tag: <path d="M3 11.5V4h7.5L20 13.5 12.5 21 3 11.5zM7.5 8h.01" />,
  chat: <path d="M4 4h16v12H8l-4 4V4z" />,
  store: <path d="M3 9l1.5-5h15L21 9M3 9v11h18V9M3 9h18M9 20v-6h6v6" />,
  chart: <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />,
  gear: <><circle cx="12" cy="12" r="3.2" /><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1" /></>,
};

const GROUPS: readonly Group[] = [
  ["Overview", [["/admin", "Orders", "orders"], ["/admin/orders/new", "New order", "plus"]]],
  ["Fulfillment", [["/admin/production", "Production", "press"], ["/admin/artwork", "Artwork", "file"], ["/admin/abandoned-carts", "Abandoned carts", "cart"]]],
  ["Catalog", [["/admin/products", "Products & pricing", "box"], ["/admin/materials", "Materials", "droplet"], ["/admin/reviews", "Reviews", "star"]]],
  ["Customers & marketing", [["/admin/customers", "Customers", "users"], ["/admin/coupons", "Coupons", "tag"], ["/admin/enquiries", "Enquiries", "chat"], ["/admin/enquiries?type=vendor&tab=all", "Vendor applications", "store"]]],
  ["Insights", [["/admin/reports", "Reports", "chart"]]],
  ["", [["/admin/settings", "Settings", "gear"]]],
] as const;

function Icon({ name }: { name: string }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {ICONS[name]}
    </svg>
  );
}

function NavLinks({ pathname, onNavigate }: { pathname: string; onNavigate?: () => void }) {
  const params = useSearchParams();
  const isVendorView = pathname.startsWith("/admin/enquiries") && params.get("type") === "vendor";
  const isActive = (href: string) => {
    if (href === "/admin") return pathname === "/admin" || (pathname.startsWith("/admin/orders") && !pathname.startsWith("/admin/orders/new"));
    if (href.startsWith("/admin/enquiries?")) return isVendorView;
    if (href === "/admin/enquiries") return pathname.startsWith(href) && !isVendorView;
    return pathname.startsWith(href);
  };
  return (
    <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-5">
      {GROUPS.map(([title, items]) => (
        <div key={title || items[0][0]}>
          {title && <div className="px-3 pb-1.5 text-[11px] font-bold uppercase tracking-wider text-white/40">{title}</div>}
          <div className="space-y-0.5">
            {items.map(([href, label, icon]) => (
              <Link
                key={href}
                href={href}
                onClick={onNavigate}
                className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
                  isActive(href) ? "bg-electric/15 text-electric" : "text-white/70 hover:bg-white/8 hover:text-white"
                }`}
              >
                <Icon name={icon} />
                {label}
              </Link>
            ))}
          </div>
        </div>
      ))}
    </nav>
  );
}

export function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  if (pathname === "/admin/login") return null;

  return (
    <>
      {/* Mobile top bar */}
      <header className="sticky top-0 z-40 flex items-center justify-between gap-3 border-b border-line bg-navy px-4 py-3 text-white lg:hidden print:hidden">
        <button type="button" onClick={() => setOpen(true)} className="rounded-lg p-1.5 hover:bg-white/10" aria-label="Open menu">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
        </button>
        <Link href="/admin" className="flex items-center gap-2 font-bold">
          <Image src="/brand/mark.svg" alt="" width={24} height={22} unoptimized />
          Online Printz Admin
        </Link>
        <span className="w-9" />
      </header>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
          <div className="relative flex h-full w-72 flex-col bg-navy text-white shadow-xl">
            <div className="flex items-center justify-between px-4 py-4">
              <Link href="/admin" className="flex items-center gap-2 font-bold" onClick={() => setOpen(false)}>
                <Image src="/brand/mark.svg" alt="" width={26} height={24} unoptimized />
                Online Printz
              </Link>
              <button type="button" onClick={() => setOpen(false)} className="rounded-lg p-1.5 hover:bg-white/10" aria-label="Close menu">✕</button>
            </div>
            <NavLinks pathname={pathname} onNavigate={() => setOpen(false)} />
            <SidebarFooter router={router} />
          </div>
        </div>
      )}

      {/* Desktop fixed sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col bg-navy text-white lg:flex print:hidden">
        <Link href="/admin" className="flex items-center gap-2.5 border-b border-white/10 px-5 py-4 font-bold">
          <Image src="/brand/mark.svg" alt="" width={28} height={25} unoptimized />
          <span>Online Printz <span className="block text-xs font-normal text-white/50">Admin</span></span>
        </Link>
        <NavLinks pathname={pathname} />
        <SidebarFooter router={router} />
      </aside>
    </>
  );
}

function SidebarFooter({ router }: { router: ReturnType<typeof useRouter> }) {
  return (
    <div className="space-y-1 border-t border-white/10 px-3 py-3 text-[13px]">
      <Link href="/" target="_blank" className="block rounded-lg px-3 py-2 font-medium text-white/65 hover:bg-white/8 hover:text-white">Store ↗</Link>
      <button
        type="button"
        className="block w-full rounded-lg px-3 py-2 text-left font-medium text-white/65 hover:bg-white/8 hover:text-white"
        onClick={async () => {
          await fetch("/api/admin/logout", { method: "POST" });
          router.push("/admin/login");
        }}
      >
        Sign out
      </button>
    </div>
  );
}

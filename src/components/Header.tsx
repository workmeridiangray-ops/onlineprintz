"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useCart } from "@/lib/cart";
import { useStore } from "@/lib/store-context";
import { Logo } from "./Logo";
import { IconCart, IconUser } from "./Icons";

export function Header() {
  const { count, ready } = useCart();
  const { categories, products, settings } = useStore();
  const [open, setOpen] = useState(false);
  const [mobileExpanded, setMobileExpanded] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);

  // Distinct subcategories per category, derived from the live product list, in catalog order.
  const subcatsByCategory = useMemo(() => {
    const map = new Map<string, string[]>();
    for (const p of products) {
      if (!p.subcategory) continue;
      const list = map.get(p.category) ?? [];
      if (!list.includes(p.subcategory)) list.push(p.subcategory);
      map.set(p.category, list);
    }
    for (const list of map.values()) list.sort();
    return map;
  }, [products]);

  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-white/85 backdrop-blur-xl">
      <div className="bg-navy text-[12px] text-white/75">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-2">
          <span className="truncate">Free shipping above ₹{settings.freeShippingAbove.toLocaleString("en-IN")} · {settings.gstRegistered ? "GST invoice" : "Invoice"} on every order · Printed in {settings.city}</span>
          <span className="hidden shrink-0 gap-5 sm:flex">
            <Link href="/quote" className="hover:text-ocean">Bulk quote</Link>
            <Link href="/track" className="hover:text-ocean">Track order</Link>
          </span>
        </div>
      </div>
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-5 py-4">
        <Logo />
        <div className="flex items-center gap-2.5">
          <Link href="/account" className="btn-ghost hidden !px-3 !py-2.5 md:inline-flex" aria-label="My account">
            <IconUser className="h-[18px] w-[18px]" />
          </Link>
          <Link href="/products" className="btn-ghost hidden whitespace-nowrap !py-2.5 md:inline-flex">
            All products
          </Link>
          <Link href="/cart" className="btn-primary relative !py-2.5" aria-label="Cart">
            <IconCart />
            Cart
            {ready && count > 0 && (
              <span className="absolute -right-2 -top-2 grid h-5 min-w-5 place-items-center rounded-full bg-ocean px-1 text-[11px] font-bold text-navy">{count}</span>
            )}
          </Link>
          <button className="btn-ghost !px-3 !py-2.5 xl:hidden" onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open}>
            ☰
          </button>
        </div>
      </div>

      {/* Category navigation bar — a dropdown per category revealing its subcategories. */}
      <nav className="hidden border-t border-line/70 bg-white xl:block" onMouseLeave={() => setHovered(null)}>
        <div className="mx-auto flex max-w-7xl items-stretch gap-1 px-5">
          {categories.map((c) => {
            const subs = subcatsByCategory.get(c.id) ?? [];
            const isOpen = hovered === c.id;
            return (
              <div key={c.id} className="relative" onMouseEnter={() => setHovered(c.id)}>
                <Link
                  href={`/products?category=${c.id}`}
                  className={`flex items-center gap-1 whitespace-nowrap px-3 py-3 text-[13.5px] font-medium transition ${isOpen ? "text-electric" : "text-navy/75 hover:text-electric"}`}
                >
                  {c.name}
                  {subs.length > 0 && <span className={`text-[10px] transition ${isOpen ? "rotate-180" : ""}`}>▾</span>}
                </Link>
                {subs.length > 0 && isOpen && (
                  <div className="absolute left-0 top-full z-50 min-w-[260px] rounded-xl border border-line bg-white p-2 shadow-xl">
                    <Link href={`/products?category=${c.id}`} className="block rounded-lg px-3 py-2 text-[13px] font-semibold text-electric hover:bg-electric/5">
                      All {c.name}
                    </Link>
                    <div className="my-1 border-t border-line" />
                    {subs.map((s) => (
                      <Link
                        key={s}
                        href={`/products?category=${c.id}&subcategory=${encodeURIComponent(s)}`}
                        className="block rounded-lg px-3 py-2 text-[13px] text-navy/80 hover:bg-electric/5 hover:text-electric"
                      >
                        {s}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </nav>

      {open && (
        <nav className="border-t border-line bg-white px-5 py-3 xl:hidden">
          {categories.map((c) => {
            const subs = subcatsByCategory.get(c.id) ?? [];
            const expanded = mobileExpanded === c.id;
            return (
              <div key={c.id} className="border-b border-line/60 last:border-0">
                <div className="flex items-center justify-between">
                  <Link href={`/products?category=${c.id}`} onClick={() => setOpen(false)} className="block flex-1 py-2.5 text-sm font-medium">
                    {c.name}
                  </Link>
                  {subs.length > 0 && (
                    <button
                      className="px-2 py-2.5 text-xs text-muted"
                      aria-label={`Show ${c.name} subcategories`}
                      aria-expanded={expanded}
                      onClick={() => setMobileExpanded(expanded ? null : c.id)}
                    >
                      {expanded ? "▴" : "▾"}
                    </button>
                  )}
                </div>
                {expanded && subs.length > 0 && (
                  <div className="mb-2 ml-2 border-l border-line pl-3">
                    {subs.map((s) => (
                      <Link
                        key={s}
                        href={`/products?category=${c.id}&subcategory=${encodeURIComponent(s)}`}
                        onClick={() => setOpen(false)}
                        className="block py-1.5 text-[13px] text-navy/70"
                      >
                        {s}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
          <div className="mt-2 flex gap-4 border-t border-line pt-3 text-sm font-semibold text-electric">
            <Link href="/account" onClick={() => setOpen(false)}>My account</Link>
            <Link href="/track" onClick={() => setOpen(false)}>Track order</Link>
            <Link href="/quote" onClick={() => setOpen(false)}>Bulk quote</Link>
          </div>
        </nav>
      )}
    </header>
  );
}

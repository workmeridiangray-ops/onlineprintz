"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/lib/cart";
import { CATEGORIES } from "@/lib/catalog";
import { Logo } from "./Logo";

export function Header() {
  const { count, ready } = useCart();
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/90 backdrop-blur">
      <div className="bg-navy text-[12px] text-white/80">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-2">
          <span className="truncate">Free shipping above ₹999 · GST invoice on every order</span>
          <Link href="/track" className="hidden hover:text-ocean sm:block">Track your order →</Link>
        </div>
      </div>
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-5 py-4">
        <Logo />
        <nav className="hidden items-center gap-6 whitespace-nowrap text-sm font-medium xl:flex">
          {CATEGORIES.slice(0, 5).map((c) => (
            <Link key={c.id} href={`/products?category=${c.id}`} className="text-navy/80 transition hover:text-electric">
              {c.name}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <Link href="/products" className="btn-ghost hidden whitespace-nowrap !py-2.5 md:inline-flex">
            All products
          </Link>
          <Link href="/cart" className="btn-primary relative !py-2.5" aria-label="Cart">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M6 6h15l-1.5 9h-12z M6 6 5 3H2 M9 20a1 1 0 1 0 0-2 1 1 0 0 0 0 2zM18 20a1 1 0 1 0 0-2 1 1 0 0 0 0 2z" />
            </svg>
            Cart
            {ready && count > 0 && (
              <span className="absolute -right-2 -top-2 grid h-5 min-w-5 place-items-center rounded-full bg-ocean px-1 text-[11px] font-bold text-navy">
                {count}
              </span>
            )}
          </Link>
          <button className="btn-ghost !px-3 !py-2.5 xl:hidden" onClick={() => setOpen(!open)} aria-label="Menu">
            ☰
          </button>
        </div>
      </div>
      {open && (
        <nav className="border-t border-line bg-white px-5 py-3 xl:hidden">
          {CATEGORIES.map((c) => (
            <Link key={c.id} href={`/products?category=${c.id}`} onClick={() => setOpen(false)} className="block py-2 text-sm font-medium">
              {c.name}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}

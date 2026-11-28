"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/lib/cart";
import { useStore } from "@/lib/store-context";
import { Logo } from "./Logo";
import { IconCart, IconUser } from "./Icons";

export function Header() {
  const { count, ready } = useCart();
  const { categories, settings } = useStore();
  const [open, setOpen] = useState(false);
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
        <nav className="hidden min-w-0 items-center gap-5 whitespace-nowrap text-[13.5px] font-medium xl:flex 2xl:gap-6">
          {categories.slice(0, 6).map((c, i) => (
            <Link key={c.id} href={`/products?category=${c.id}`} className={`text-navy/75 transition hover:text-electric ${i >= 4 ? "hidden 2xl:inline" : ""}`}>
              {c.name}
            </Link>
          ))}
        </nav>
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
      {open && (
        <nav className="border-t border-line bg-white px-5 py-3 xl:hidden">
          {categories.map((c) => (
            <Link key={c.id} href={`/products?category=${c.id}`} onClick={() => setOpen(false)} className="block py-2 text-sm font-medium">
              {c.name}
            </Link>
          ))}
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

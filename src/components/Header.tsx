"use client";

import Link from "next/link";
import { useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/lib/cart";
import { useStore } from "@/lib/store-context";
import { Logo } from "./Logo";
import { IconCart, IconSearch, IconUser } from "./Icons";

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

  // Products grouped by category -> subcategory, so the nav can drop straight into a product
  // from the menu (e.g. hover "Restaurant, Bakery, Kitchen & Cafe" under Shop by Industry and
  // pick the exact box/sticker, or just click the subcategory to browse all of it).
  const productsByCategorySub = useMemo(() => {
    const map = new Map<string, Map<string, { slug: string; name: string }[]>>();
    for (const p of products) {
      if (!p.subcategory) continue;
      const bySub = map.get(p.category) ?? new Map<string, { slug: string; name: string }[]>();
      const list = bySub.get(p.subcategory) ?? [];
      list.push({ slug: p.slug, name: p.name });
      bySub.set(p.subcategory, list);
      map.set(p.category, bySub);
    }
    for (const bySub of map.values()) {
      for (const list of bySub.values()) list.sort((a, b) => a.name.localeCompare(b.name));
    }
    return map;
  }, [products]);

  // Mobile accordion needs a second level (subcategory -> its products); key by "category|subcategory".
  const [mobileSubExpanded, setMobileSubExpanded] = useState<string | null>(null);

  const router = useRouter();
  const [query, setQuery] = useState("");
  function submitSearch(e: FormEvent) {
    e.preventDefault();
    const q = query.trim();
    router.push(q ? `/products?q=${encodeURIComponent(q)}` : "/products");
  }

  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-white/85 backdrop-blur-xl">
      <div className="bg-navy text-[12px] text-white/75">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-2">
          <span className="hidden shrink-0 items-center gap-2 divide-x divide-white/20 sm:flex">
            <span className="pr-4">Free shipping above ₹{settings.freeShippingAbove.toLocaleString("en-IN")}*</span>
            <span className="px-4">Fast turnaround</span>
            <span className="pl-4">{settings.gstRegistered ? "GST invoice" : "Invoice"} on every order</span>
          </span>
          <span className="truncate sm:hidden">Free shipping above ₹{settings.freeShippingAbove.toLocaleString("en-IN")} · Printed in {settings.city}</span>
          <span className="hidden shrink-0 gap-5 sm:flex">
            <Link href="/business" className="hover:text-ocean">For businesses</Link>
            <Link href="/international" className="hover:text-ocean">International</Link>
            <Link href="/blog" className="hover:text-ocean">Guides</Link>
            <Link href="/track" className="hover:text-ocean">Track order</Link>
            <Link href="/contact" className="hover:text-ocean">Contact us</Link>
          </span>
        </div>
      </div>
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-5 py-4">
        <Logo />
        <form onSubmit={submitSearch} className="mx-auto hidden w-full max-w-md flex-1 items-center gap-2 rounded-full border border-line bg-ice/60 px-3.5 py-2 md:flex">
          <IconSearch className="h-[17px] w-[17px] shrink-0 text-muted" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products..."
            className="w-full bg-transparent text-[13px] text-navy outline-none placeholder:text-muted"
          />
        </form>
        <div className="ml-auto flex items-center gap-2.5">
          <Link href="/account" className="btn-ghost hidden !px-3 !py-2.5 md:inline-flex" aria-label="My account">
            <IconUser className="h-[18px] w-[18px]" />
          </Link>
          <Link href="/cart" className="btn-ghost relative !px-3 !py-2.5" aria-label="Cart">
            <IconCart />
            {ready && count > 0 && (
              <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-electric px-1 text-[11px] font-bold text-white">{count}</span>
            )}
          </Link>
          <Link href="/quote" className="btn-primary hidden whitespace-nowrap !py-2.5 sm:inline-flex">
            Get a Quote
          </Link>
          <button className="btn-ghost !px-3 !py-2.5 xl:hidden" onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open}>
            ☰
          </button>
        </div>
      </div>

      {/* Category navigation bar — a dropdown per category. One subcategory: a simple product
          list. Several subcategories: a mega-menu with one column per subcategory, each headed
          by a link to browse that whole subcategory, with its individual products underneath so
          people can jump straight to one (or just click the heading to browse the group). */}
      <nav className="hidden border-t border-line/70 bg-white xl:block" onMouseLeave={() => setHovered(null)}>
        <div className="mx-auto flex max-w-7xl flex-wrap items-stretch justify-center gap-x-0.5 px-5">
          {categories.map((c) => {
            const subs = subcatsByCategory.get(c.id) ?? [];
            const bySub = productsByCategorySub.get(c.id);
            const isOpen = hovered === c.id;
            return (
              <div key={c.id} className="relative" onMouseEnter={() => setHovered(c.id)}>
                <Link
                  href={`/products?category=${c.id}`}
                  className={`flex items-center gap-1 whitespace-nowrap px-2 py-2 text-[13px] font-medium transition ${isOpen ? "text-electric" : "text-navy/75 hover:text-electric"}`}
                >
                  {c.name}
                  {subs.length > 0 && <span className={`text-[10px] transition ${isOpen ? "rotate-180" : ""}`}>▾</span>}
                </Link>
                {subs.length > 1 && isOpen && (
                  <div className="absolute left-0 top-full z-50 flex max-w-[min(90vw,920px)] flex-wrap gap-1 rounded-xl border border-line bg-white p-3 shadow-xl">
                    <Link href={`/products?category=${c.id}`} className="mb-1 block w-full rounded-lg px-3 py-2 text-[13px] font-semibold text-electric hover:bg-electric/5">
                      All {c.name}
                    </Link>
                    {subs.map((s) => {
                      const items = bySub?.get(s) ?? [];
                      return (
                        <div key={s} className="w-[200px] shrink-0 px-2 py-1">
                          <Link
                            href={`/products?category=${c.id}&subcategory=${encodeURIComponent(s)}`}
                            className="block rounded-lg px-1 py-1.5 text-[12.5px] font-semibold uppercase tracking-wide text-navy hover:text-electric"
                          >
                            {s}
                          </Link>
                          <div className="mt-1 max-h-[280px] overflow-y-auto">
                            {items.map((p) => (
                              <Link
                                key={p.slug}
                                href={`/products/${p.slug}`}
                                className="block truncate rounded-lg px-1 py-1 text-[13px] text-navy/70 hover:bg-electric/5 hover:text-electric"
                                title={p.name}
                              >
                                {p.name}
                              </Link>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
                {subs.length === 1 && isOpen && (
                  <div className="absolute left-0 top-full z-50 min-w-[260px] rounded-xl border border-line bg-white p-2 shadow-xl">
                    <Link href={`/products?category=${c.id}`} className="block rounded-lg px-3 py-2 text-[13px] font-semibold text-electric hover:bg-electric/5">
                      All {c.name}
                    </Link>
                    <div className="my-1 border-t border-line" />
                    <div className="max-h-[320px] overflow-y-auto">
                      {(bySub?.get(subs[0]) ?? []).map((p) => (
                        <Link
                          key={p.slug}
                          href={`/products/${p.slug}`}
                          className="block truncate rounded-lg px-3 py-2 text-[13px] text-navy/80 hover:bg-electric/5 hover:text-electric"
                          title={p.name}
                        >
                          {p.name}
                        </Link>
                      ))}
                    </div>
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
            const bySub = productsByCategorySub.get(c.id);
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
                    {subs.map((s) => {
                      const subKey = `${c.id}|${s}`;
                      const subOpen = mobileSubExpanded === subKey;
                      const items = bySub?.get(s) ?? [];
                      return (
                        <div key={s}>
                          <div className="flex items-center justify-between">
                            <Link
                              href={`/products?category=${c.id}&subcategory=${encodeURIComponent(s)}`}
                              onClick={() => setOpen(false)}
                              className="block flex-1 py-1.5 text-[13px] text-navy/70"
                            >
                              {s}
                            </Link>
                            {items.length > 0 && (
                              <button
                                className="px-2 py-1.5 text-[10px] text-muted"
                                aria-label={`Show ${s} products`}
                                aria-expanded={subOpen}
                                onClick={() => setMobileSubExpanded(subOpen ? null : subKey)}
                              >
                                {subOpen ? "▴" : "▾"}
                              </button>
                            )}
                          </div>
                          {subOpen && items.length > 0 && (
                            <div className="mb-1.5 ml-2 border-l border-line/70 pl-3">
                              {items.map((p) => (
                                <Link
                                  key={p.slug}
                                  href={`/products/${p.slug}`}
                                  onClick={() => setOpen(false)}
                                  className="block py-1 text-[12.5px] text-navy/60"
                                >
                                  {p.name}
                                </Link>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2 border-t border-line pt-3 text-sm font-semibold text-electric">
            <Link href="/account" onClick={() => setOpen(false)}>My account</Link>
            <Link href="/track" onClick={() => setOpen(false)}>Track order</Link>
            <Link href="/quote" onClick={() => setOpen(false)}>Bulk quote</Link>
            <Link href="/business" onClick={() => setOpen(false)}>For businesses</Link>
            <Link href="/international" onClick={() => setOpen(false)}>International</Link>
            <Link href="/blog" onClick={() => setOpen(false)}>Guides</Link>
          </div>
        </nav>
      )}
    </header>
  );
}

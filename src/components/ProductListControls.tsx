"use client";

import { useEffect, useMemo, useState } from "react";
import type { ProductSummary } from "@/lib/types";
import { ProductCard } from "./ProductCard";
import { ProductListItem } from "./ProductListItem";

type Group = { label: string | null; items: ProductSummary[] };
type SortKey = "featured" | "price-asc" | "price-desc" | "name";
type ViewMode = "grid" | "list";

const SORT_LABEL: Record<SortKey, string> = {
  featured: "Featured",
  "price-asc": "Price: Low to High",
  "price-desc": "Price: High to Low",
  name: "Name: A-Z",
};

const VIEW_KEY = "opz-product-view";

export function ProductListControls({ groups }: { groups: Group[] }) {
  const [sort, setSort] = useState<SortKey>("featured");
  const [view, setView] = useState<ViewMode>("grid");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(VIEW_KEY);
      if (saved === "grid" || saved === "list") setView(saved);
    } catch {
      /* ignore — localStorage unavailable */
    }
    setHydrated(true);
  }, []);

  function updateView(next: ViewMode) {
    setView(next);
    try {
      window.localStorage.setItem(VIEW_KEY, next);
    } catch {
      /* ignore — localStorage unavailable */
    }
  }

  const totalCount = useMemo(() => groups.reduce((n, g) => n + g.items.length, 0), [groups]);

  const sortedFlat = useMemo(() => {
    if (sort === "featured") return null;
    const items = groups.flatMap((g) => g.items);
    const copy = [...items];
    if (sort === "price-asc") copy.sort((a, b) => (a.fromPrice ?? Infinity) - (b.fromPrice ?? Infinity));
    else if (sort === "price-desc") copy.sort((a, b) => (b.fromPrice ?? -Infinity) - (a.fromPrice ?? -Infinity));
    else if (sort === "name") copy.sort((a, b) => a.name.localeCompare(b.name));
    return copy;
  }, [sort, groups]);

  const Card = view === "grid" ? ProductCard : ProductListItem;
  const gridClass = view === "grid" ? "grid gap-5 sm:grid-cols-2 lg:grid-cols-3" : "flex flex-col gap-3";

  return (
    <div className={hydrated ? "" : "invisible"}>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
        <span className="text-sm font-medium text-muted">{totalCount} {totalCount === 1 ? "product" : "products"}</span>
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-sm font-medium text-muted">
            Sort by
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortKey)}
              className="rounded-full border border-line bg-white px-3 py-1.5 text-sm font-medium text-navy outline-none transition focus:border-electric"
            >
              {(Object.keys(SORT_LABEL) as SortKey[]).map((key) => (
                <option key={key} value={key}>{SORT_LABEL[key]}</option>
              ))}
            </select>
          </label>
          <div className="flex items-center overflow-hidden rounded-full border border-line">
            <button
              type="button"
              aria-label="Grid view"
              onClick={() => updateView("grid")}
              className={`grid h-9 w-9 place-items-center transition ${view === "grid" ? "bg-navy text-white" : "bg-white text-muted hover:text-navy"}`}
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><rect x="1" y="1" width="6" height="6" rx="1" fill="currentColor" /><rect x="9" y="1" width="6" height="6" rx="1" fill="currentColor" /><rect x="1" y="9" width="6" height="6" rx="1" fill="currentColor" /><rect x="9" y="9" width="6" height="6" rx="1" fill="currentColor" /></svg>
            </button>
            <button
              type="button"
              aria-label="List view"
              onClick={() => updateView("list")}
              className={`grid h-9 w-9 place-items-center transition ${view === "list" ? "bg-navy text-white" : "bg-white text-muted hover:text-navy"}`}
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><rect x="1" y="2" width="14" height="2.4" rx="1" fill="currentColor" /><rect x="1" y="6.8" width="14" height="2.4" rx="1" fill="currentColor" /><rect x="1" y="11.6" width="14" height="2.4" rx="1" fill="currentColor" /></svg>
            </button>
          </div>
        </div>
      </div>

      {sortedFlat ? (
        <div className={gridClass}>
          {sortedFlat.map((p) => <Card key={p.slug} product={p} />)}
        </div>
      ) : (
        groups.map((g) => (
          <div key={g.label ?? "__all"} className={g.label ? "mb-10" : ""}>
            {g.label && <h3 className="mb-4 text-sm font-bold uppercase tracking-wide text-muted">{g.label}</h3>}
            <div className={gridClass}>
              {g.items.map((p) => <Card key={p.slug} product={p} />)}
            </div>
          </div>
        ))
      )}
    </div>
  );
}

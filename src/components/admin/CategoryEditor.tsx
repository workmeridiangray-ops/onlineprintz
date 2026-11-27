"use client";

import { useState } from "react";
import type { Category } from "@/lib/types";
import { adminPost, useAdminAction } from "./ui";

export function CategoryEditor({ initial }: { initial: Category[] }) {
  const [list, setList] = useState(initial);
  const { busy, err, ok, run } = useAdminAction();
  const set = (i: number, patch: Partial<Category>) => setList((l) => l.map((c, j) => (j === i ? { ...c, ...patch } : c)));
  const move = (i: number, d: -1 | 1) =>
    setList((l) => {
      const a = [...l];
      const j = i + d;
      if (j < 0 || j >= a.length) return a;
      [a[i], a[j]] = [a[j], a[i]];
      return a;
    });

  return (
    <div className="card p-6">
      <h2 className="font-bold">Categories</h2>
      <p className="mb-4 text-xs text-muted">Order here is the order in the store menu and home page. Categories without visible products are hidden automatically.</p>
      <div className="space-y-2">
        {list.map((c, i) => (
          <div key={c.id} className="flex items-center gap-2">
            <div className="flex flex-col">
              <button className="text-xs text-muted hover:text-navy disabled:opacity-30" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Move up">▲</button>
              <button className="text-xs text-muted hover:text-navy disabled:opacity-30" disabled={i === list.length - 1} onClick={() => move(i, 1)} aria-label="Move down">▼</button>
            </div>
            <input className="input !w-64 !py-2 font-semibold" value={c.name} onChange={(e) => set(i, { name: e.target.value })} aria-label="Category name" />
            <input className="input !py-2 text-sm" value={c.blurb} onChange={(e) => set(i, { blurb: e.target.value })} aria-label="Category description" />
          </div>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          className="btn-ghost !py-2 text-xs"
          onClick={() => {
            const name = prompt("New category name");
            if (!name) return;
            const id = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
            if (list.some((c) => c.id === id)) return alert("That category exists");
            setList((l) => [...l, { id, name, blurb: "" }]);
          }}
        >
          + Add category
        </button>
        <button className="btn-primary !py-2 text-xs" disabled={busy} onClick={() => run(() => adminPost("categories/save", { categories: list }), "Categories saved")}>
          Save categories
        </button>
        {ok && <span className="text-sm text-emerald-700">{ok}</span>}
        {err && <span className="text-sm text-red-600">{err}</span>}
      </div>
    </div>
  );
}

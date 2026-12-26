"use client";

import Link from "next/link";
import { useState } from "react";
import { adminPost, useAdminAction } from "./ui";

type Draft = { slug: string; name: string; category: string; photos: number };

/** Products customers can't see yet: tick the ones that are ready and publish them together. */
export function DraftList({ drafts }: { drafts: Draft[] }) {
  const [picked, setPicked] = useState<string[]>([]);
  const { busy, err, ok, run } = useAdminAction();
  const sel = picked.filter((s) => drafts.some((d) => d.slug === s));
  const [find, setFind] = useState("");
  const shown = drafts.filter((d) => `${d.name} ${d.category}`.toLowerCase().includes(find.trim().toLowerCase()));
  const all = shown.length > 0 && shown.every((d) => sel.includes(d.slug));
  if (!drafts.length) return ok ? <p className="mt-6 text-sm text-emerald-700">{ok}</p> : null;
  return (
    <details className="card mt-6 p-5">
      <summary className="cursor-pointer text-sm font-bold">Drafts · {drafts.length} products customers can&apos;t see yet</summary>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <input className="input !w-full !py-2 text-sm sm:!w-64" type="search" aria-label="Find a draft" placeholder="Find by name or category" value={find} onChange={(e) => setFind(e.target.value)} />
        <button type="button" className="btn-ghost !py-2 text-xs" onClick={() => setPicked(all ? sel.filter((s) => !shown.some((d) => d.slug === s)) : [...new Set([...sel, ...shown.map((d) => d.slug)])])}>{all ? "Clear these" : `Select ${find.trim() ? "these" : "all"}`}</button>
        <button
          type="button"
          className="btn-primary !py-2 text-xs"
          disabled={busy || !sel.length}
          onClick={() => {
            if (confirm(`Show ${sel.length} ${sel.length === 1 ? "product" : "products"} in the store?`))
              run(async () => { const d = await adminPost("products/publish", { slugs: sel }); setPicked([]); return d; }, "Published. Customers can see them now.");
          }}
        >
          Publish {sel.length || ""} selected
        </button>
        {(ok || err) && <span className={`text-sm ${err ? "text-red-600" : "text-emerald-700"}`}>{err ?? ok}</span>}
      </div>
      <ul className="mt-3 grid gap-x-6 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((d) => (
          <li key={d.slug} className="flex items-center gap-3 border-b border-line/70 py-1 text-sm">
            <label className="flex min-h-11 min-w-0 flex-1 cursor-pointer items-center gap-3">
              <input type="checkbox" className="h-4 w-4 shrink-0 accent-electric" checked={sel.includes(d.slug)} onChange={(e) => setPicked(e.target.checked ? [...sel, d.slug] : sel.filter((s) => s !== d.slug))} />
              <span className="min-w-0"><span className="block font-medium">{d.name}</span><span className="block text-xs text-muted">{d.category} · {d.photos ? `${d.photos} photos` : "no photo"}</span></span>
            </label>
            <Link href={`/admin/products/${d.slug}`} className="grid min-h-11 place-items-center px-1 text-xs font-semibold text-electric">Edit</Link>
          </li>
        ))}
      </ul>
    </details>
  );
}

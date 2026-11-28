"use client";

import { useState } from "react";
import type { Category } from "@/lib/types";
import { adminPost, useAdminAction } from "./ui";

export function BulkPriceTools({ categories, sheetCount }: { categories: Category[]; sheetCount: number | null }) {
  const [pct, setPct] = useState("");
  const [cat, setCat] = useState("");
  const { busy, err, ok, run } = useAdminAction();
  return (
    <div className="card mt-6 grid gap-6 p-5 md:grid-cols-2">
      <div>
        <h2 className="text-sm font-bold">Adjust prices in bulk</h2>
        <p className="text-xs text-muted">Raise or lower every price at once — e.g. −5 to sit 5% below the rate sheet.</p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <select className="input !w-56 !py-2 text-sm" value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Category">
            <option value="">All products</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <input className="input !w-24 !py-2" type="number" step="0.5" placeholder="%" value={pct} onChange={(e) => setPct(e.target.value)} aria-label="Percent" />
          <button
            className="btn-primary !py-2 text-xs"
            disabled={busy || !pct || Number(pct) === 0}
            onClick={() => {
              const scope = cat ? categories.find((c) => c.id === cat)?.name : "ALL products";
              if (confirm(`Change every price in ${scope} by ${pct}%? This saves immediately.`))
                run(async () => { const d = await adminPost("products/adjust-all", { pct: Number(pct), category: cat || undefined }); setPct(""); return d; }, "Prices updated");
            }}
          >
            Apply
          </button>
        </div>
      </div>
      <div>
        <h2 className="text-sm font-bold">Rate sheet</h2>
        <p className="text-xs text-muted">
          {sheetCount ? `The deployed rate sheet has ${sheetCount} products. Re-applying updates options and prices; your names, photos and descriptions are kept. New products arrive hidden for review.` : "No rate sheet in this deployment."}
        </p>
        <button
          className="btn-ghost mt-3 !py-2 text-xs"
          disabled={busy || !sheetCount}
          onClick={() => { if (confirm("Re-apply the rate sheet? Any price edits made in admin since the last import will be overwritten.")) run(() => adminPost("products/apply-sheet", {}), "Rate sheet applied"); }}
        >
          Re-apply rate sheet
        </button>
      </div>
      {(ok || err) && <p className={`text-sm md:col-span-2 ${err ? "text-red-600" : "text-emerald-700"}`}>{err ?? ok}</p>}
    </div>
  );
}

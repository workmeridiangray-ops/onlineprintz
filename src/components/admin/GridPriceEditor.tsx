"use client";

import { useMemo, useState } from "react";
import { gridTotal, inr } from "@/lib/pricing";
import type { GridPricing, Product } from "@/lib/types";
import { NumCell } from "./ui";

/** Edits one size × option combination at a time — rate-sheet products can have thousands of prices. */
export function GridPriceEditor({ product, onChange, onAdjust }: { product: Product; onChange: (fn: (g: GridPricing) => void) => void; onAdjust: (pct: number) => void }) {
  const g = product.pricing as GridPricing;
  const others = product.options.filter((o) => o.id !== "size");
  const sizes = product.options.find((o) => o.id === "size")!.choices.filter((c) => g.totals[c.id]);
  const [size, setSize] = useState(sizes[0]?.id ?? "");
  const combos = Object.keys(g.totals[size] ?? {});
  const [combo, setCombo] = useState(combos[0] ?? "_");
  const [pct, setPct] = useState("");
  const row = g.totals[size]?.[combo] ?? g.totals[size]?.[combos[0]];
  const comboLabel = (key: string) =>
    key === "_" ? "Standard" : key.split("|").map((cid, i) => others[i]?.choices.find((c) => c.id === cid)?.label ?? cid).join(" · ");
  const count = useMemo(() => Object.values(g.totals).reduce((n, c) => n + Object.values(c).reduce((m, r) => m + r.filter((v) => v != null).length, 0), 0), [g]);

  return (
    <section className="card p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="font-bold">Rate-sheet prices</h2>
          <p className="text-xs text-muted">
            {count.toLocaleString("en-IN")} prices · {sizes.length} sizes · {g.breaks.length} quantity breaks. Totals are ex-GST for the whole quantity. Leave empty if not offered.
          </p>
        </div>
        <div className="rounded-xl bg-ice p-3">
          <div className="text-xs font-semibold text-muted">Adjust every price of this product</div>
          <div className="mt-1.5 flex items-center gap-2">
            <input className="input !w-24 !py-1.5" type="number" step="0.5" placeholder="e.g. -5" value={pct} onChange={(e) => setPct(e.target.value)} aria-label="Percent change" />
            <span className="text-sm">%</span>
            <button
              className="btn-ghost !py-1.5 text-xs"
              disabled={!pct || Number(pct) === 0 || Number(pct) <= -90}
              onClick={() => {
                if (confirm(`Change all ${count.toLocaleString("en-IN")} prices by ${pct}%? You can undo by not saving.`)) {
                  onAdjust(Number(pct));
                  setPct("");
                }
              }}
            >
              Apply
            </button>
          </div>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-3">
        <label className="block">
          <span className="label">Size</span>
          <select className="input !w-56 !py-2" value={size} onChange={(e) => { setSize(e.target.value); setCombo(Object.keys(g.totals[e.target.value] ?? {})[0] ?? "_"); }}>
            {sizes.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
          </select>
        </label>
        {combos.length > 1 && (
          <label className="block min-w-0 flex-1">
            <span className="label">Options</span>
            <select className="input !py-2" value={combo} onChange={(e) => setCombo(e.target.value)}>
              {combos.map((k) => <option key={k} value={k}>{comboLabel(k)}</option>)}
            </select>
          </label>
        )}
      </div>

      {row && (
        <table className="mt-5 w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-muted">
              <th className="pb-2 font-semibold">Quantity</th>
              <th className="pb-2 text-right font-semibold">Total ₹ (ex-GST)</th>
              <th className="pb-2 text-right font-semibold">Per piece</th>
              <th className="pb-2 text-right font-semibold">Customer pays</th>
            </tr>
          </thead>
          <tbody>
            {g.breaks.map((b, i) => {
              const v = row[i];
              const charged = v != null ? gridTotal(g, row, b) : null;
              return (
                <tr key={b} className="border-t border-line/60">
                  <td className="py-1.5 font-medium tabular-nums">{b.toLocaleString("en-IN")}</td>
                  <td className="w-40 py-1.5 pl-2">
                    <NumCell value={v ?? undefined} onChange={(nv) => onChange((d) => { d.totals[size][combo][i] = nv ?? null; })} />
                  </td>
                  <td className="py-1.5 text-right tabular-nums text-muted">{v != null ? `₹${(v / b).toFixed(v / b < 10 ? 3 : 2)}` : "—"}</td>
                  <td className="py-1.5 text-right tabular-nums">
                    {charged != null ? (
                      <span className={charged < (v ?? 0) - 0.005 ? "font-semibold text-amber-700" : ""} title={charged < (v ?? 0) - 0.005 ? "A larger quantity is cheaper, so this quantity is charged that lower price" : undefined}>
                        {inr(charged)}
                      </span>
                    ) : "—"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}

      <div className="mt-6 flex flex-wrap items-center gap-6 border-t border-line pt-5 text-sm">
        <label className="flex items-center gap-2">
          <input type="checkbox" className="h-4 w-4 accent-electric" checked={!!g.fixedQty} onChange={(e) => onChange((d) => { d.fixedQty = e.target.checked || undefined; })} />
          Only these quantities can be ordered
        </label>
        <span className="flex items-center gap-2">
          Setup fee per order line (₹)
          <span className="w-24"><NumCell value={g.setupFee ?? 0} onChange={(v) => onChange((d) => { d.setupFee = v || undefined; })} /></span>
        </span>
      </div>
    </section>
  );
}

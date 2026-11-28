"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { defaultSelection } from "@/lib/catalog";
import { useCart } from "@/lib/cart";
import { gridLadder, gridRow, inr, quote } from "@/lib/pricing";
import type { Product, Selection } from "@/lib/types";
import { uploadArtwork } from "@/lib/upload-client";

export function Configurator({ product }: { product: Product }) {
  const [sel, setSel] = useState<Selection>(() => defaultSelection(product));
  const [qtyText, setQtyText] = useState(String(sel.quantity));
  const [pagesText, setPagesText] = useState(String(sel.pages ?? ""));
  const [artwork, setArtwork] = useState<{ name: string; key: string } | undefined>();
  const [uploading, setUploading] = useState<number | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  async function onFile(file: File | undefined) {
    if (!file) return;
    setUploadError(null);
    setAdded(false);
    setUploading(0);
    try {
      const key = await uploadArtwork(file, setUploading);
      setArtwork({ name: file.name, key });
    } catch (e) {
      setUploadError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(null);
    }
  }
  const [showBreakdown, setShowBreakdown] = useState(false);
  const [added, setAdded] = useState(false);
  const { add } = useCart();

  const q = useMemo(() => quote(product, sel), [product, sel]);
  const isBook = product.pricing.model === "book";
  const isGrid = product.pricing.model === "grid";
  const unitWord = isBook ? "copies" : "units";
  const ladder = useMemo(() => (isGrid ? gridLadder(product, sel.options) : []), [isGrid, product, sel.options]);
  const [showAll, setShowAll] = useState(false);
  const [note, setNote] = useState("");

  /** For rate-sheet products, keep the picked choice and move other options to the nearest combination that has a price. */
  function repair(options: Record<string, string>, fixed: string): Record<string, string> {
    if (!isGrid || gridRow(product, options)) return options;
    const others = product.options.filter((g) => g.id !== "size");
    const sizes = fixed === "size" ? [options.size] : [options.size, ...Object.keys((product.pricing as { totals: Record<string, unknown> }).totals)];
    let best: Record<string, string> | null = null;
    let bestScore = -1;
    for (const size of sizes) {
      const combos = (product.pricing as { totals: Record<string, Record<string, unknown>> }).totals[size] ?? {};
      for (const key of Object.keys(combos)) {
        const ids = key === "_" ? [] : key.split("|");
        const cand: Record<string, string> = { size };
        others.forEach((g, i) => (cand[g.id] = ids[i]));
        if (cand[fixed] !== options[fixed]) continue;
        const score = others.filter((g) => cand[g.id] === options[g.id]).length + (size === options.size ? 10 : 0);
        if (score > bestScore) [best, bestScore] = [cand, score];
      }
    }
    return best ?? options;
  }

  const pick = (group: string, choice: string) => {
    setAdded(false);
    setSel((s) => {
      const options = repair({ ...s.options, [group]: choice }, group);
      if (!isGrid) return { ...s, options };
      // keep quantity valid for the new combination (minimums can differ by option)
      const row = gridLadder(product, options);
      let quantity = s.quantity;
      if (row.length && quantity < row[0].qty) quantity = row[0].qty;
      if ((product.pricing as { fixedQty?: boolean }).fixedQty && !row.some((r) => r.qty === quantity)) quantity = row[0]?.qty ?? quantity;
      setQtyText(String(quantity));
      return { ...s, options, quantity };
    });
  };
  const setQty = (n: number) => {
    setAdded(false);
    setQtyText(String(n));
    setSel((s) => ({ ...s, quantity: n }));
  };

  // Show which choices are unavailable for the current size (missing price in the matrix).
  const unavailable = (groupId: string, choiceId: string) => {
    if (isGrid) {
      if (groupId === "size") return !(product.pricing as { totals: Record<string, unknown> }).totals[choiceId];
      return !gridRow(product, { ...sel.options, [groupId]: choiceId }) && !gridRow(product, repair({ ...sel.options, [groupId]: choiceId }, groupId));
    }
    if (product.pricing.model !== "unit" || groupId !== "paper") return false;
    return product.pricing.base[sel.options.size]?.[choiceId] === undefined;
  };
  const cheaperBigger = isGrid && q.ok ? ladder.find((r) => r.qty > sel.quantity && r.total <= q.subtotal + 0.01) : undefined;
  const fixedQty = isGrid && (product.pricing as { fixedQty?: boolean }).fixedQty;

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <div className="space-y-7">
        {product.options.map((g) => (
          <fieldset key={g.id}>
            <legend className="label">{g.label}</legend>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {g.choices.map((c) => {
                const on = sel.options[g.id] === c.id;
                const off = unavailable(g.id, c.id);
                return (
                  <button
                    key={c.id}
                    type="button"
                    disabled={off}
                    onClick={() => pick(g.id, c.id)}
                    className={`rounded-xl border px-4 py-3 text-left transition ${
                      on ? "border-electric bg-electric/5 ring-2 ring-electric/20" : "border-line bg-white hover:border-electric/50"
                    } ${off ? "cursor-not-allowed opacity-40" : ""}`}
                  >
                    <span className={`block text-sm font-semibold ${on ? "text-electric" : ""}`}>{c.label}</span>
                    {c.hint && <span className="mt-0.5 block text-xs text-muted">{c.hint}</span>}
                  </button>
                );
              })}
            </div>
          </fieldset>
        ))}

        {isBook && product.pricing.model === "book" && (
          <div>
            <label className="label" htmlFor="pages">Number of pages (inner)</label>
            <input
              id="pages"
              type="number"
              inputMode="numeric"
              className="input max-w-[200px]"
              min={product.pricing.minPages}
              max={product.pricing.maxPages}
              step={product.pricing.pageMultiple ?? 1}
              value={pagesText}
              onChange={(e) => {
                setAdded(false);
                setPagesText(e.target.value);
                setSel((s) => ({ ...s, pages: parseInt(e.target.value || "0", 10) }));
              }}
            />
            <p className="mt-1.5 text-xs text-muted">
              {product.pricing.minPages}–{product.pricing.maxPages} pages
              {product.pricing.pageMultiple ? `, in multiples of ${product.pricing.pageMultiple}` : ""}
            </p>
          </div>
        )}

        {isGrid ? (
          <div>
            <span className="label">Quantity</span>
            <div className="card overflow-hidden !shadow-none">
              <table className="w-full text-sm">
                <thead className="bg-ice text-left text-[11px] uppercase tracking-wider text-muted">
                  <tr><th className="px-4 py-2.5">Quantity</th><th className="px-4 py-2.5 text-right">Price</th><th className="px-4 py-2.5 text-right">Per piece</th><th className="px-4 py-2.5 text-right">Saving</th></tr>
                </thead>
                <tbody className="divide-y divide-line/70">
                  {(showAll ? ladder : ladder.slice(0, 7)).map((r) => {
                    const on = r.qty === sel.quantity;
                    return (
                      <tr key={r.qty} onClick={() => setQty(r.qty)} className={`cursor-pointer transition ${on ? "bg-electric/8" : "hover:bg-ice/70"}`}>
                        <td className="px-4 py-2.5">
                          <span className={`mr-2 inline-block h-3.5 w-3.5 rounded-full border-2 align-[-2px] ${on ? "border-electric bg-electric shadow-[inset_0_0_0_2px_white]" : "border-silver"}`} />
                          <span className={on ? "font-bold text-electric" : "font-semibold"}>{r.qty.toLocaleString("en-IN")}</span>
                        </td>
                        <td className="px-4 py-2.5 text-right font-semibold tabular-nums">{inr(r.total)}</td>
                        <td className="px-4 py-2.5 text-right tabular-nums text-muted">₹{r.unit < 10 ? r.unit.toFixed(2) : r.unit.toFixed(1)}</td>
                        <td className="px-4 py-2.5 text-right">{r.save > 0 ? <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700">{r.save}%</span> : <span className="text-xs text-silver">—</span>}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {ladder.length > 7 && (
                <button type="button" className="w-full border-t border-line py-2.5 text-sm font-semibold text-electric hover:bg-ice/60" onClick={() => setShowAll((v) => !v)}>
                  {showAll ? "Show fewer quantities" : `Show all ${ladder.length} quantities`}
                </button>
              )}
            </div>
            {!fixedQty && (
              <div className="mt-3 flex items-center gap-3">
                <span className="text-sm text-muted">Or enter a quantity</span>
                <input
                  aria-label="Custom quantity"
                  type="number"
                  inputMode="numeric"
                  min={ladder[0]?.qty ?? 1}
                  className="input !w-36 !py-2"
                  value={qtyText}
                  onChange={(e) => {
                    setAdded(false);
                    setQtyText(e.target.value);
                    setSel((s) => ({ ...s, quantity: parseInt(e.target.value || "0", 10) }));
                  }}
                />
              </div>
            )}
            {cheaperBigger && (
              <button type="button" onClick={() => setQty(cheaperBigger.qty)} className="mt-3 w-full rounded-xl bg-ocean/10 px-4 py-2.5 text-left text-sm font-medium text-navy hover:bg-ocean/15">
                Tip: get <b>{cheaperBigger.qty.toLocaleString("en-IN")} pcs</b> for {cheaperBigger.total < (q.ok ? q.subtotal : 0) - 0.01 ? "less" : "the same price"} — {inr(cheaperBigger.total)} →
              </button>
            )}
          </div>
        ) : (
        <div>
          <span className="label">Quantity ({unitWord})</span>
          <div className="flex flex-wrap items-center gap-2">
            {product.qtyPresets.map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setQty(n)}
                className={`rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
                  sel.quantity === n ? "border-navy bg-navy text-white" : "border-line bg-white hover:border-electric/50"
                }`}
              >
                {n.toLocaleString("en-IN")}
              </button>
            ))}
            <input
              aria-label="Custom quantity"
              type="number"
              inputMode="numeric"
              min={product.moq}
              className="input !w-32 !py-2.5"
              value={qtyText}
              onChange={(e) => {
                setAdded(false);
                setQtyText(e.target.value);
                setSel((s) => ({ ...s, quantity: parseInt(e.target.value || "0", 10) }));
              }}
            />
          </div>
          <p className="mt-1.5 text-xs text-muted">Minimum order: {product.moq} {unitWord}. Bulk discounts apply automatically.</p>
        </div>
        )}

        {product.notePrompt && (
          <label className="block">
            <span className="label">Instructions</span>
            <textarea className="input min-h-[72px]" maxLength={300} placeholder={product.notePrompt} value={note} onChange={(e) => { setAdded(false); setNote(e.target.value); }} />
            <span className="mt-1 block text-xs text-muted">{product.notePrompt}</span>
          </label>
        )}

        <div>
          <span className="label">Artwork</span>
          <label
            className={`flex cursor-pointer items-center gap-4 rounded-xl border-2 border-dashed bg-white px-5 py-5 transition hover:border-electric/60 ${artwork ? "border-emerald-400" : "border-line"}`}
          >
            <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-lg text-lg text-white ${artwork ? "bg-emerald-500" : "brand-gradient"}`}>{artwork ? "✓" : "↑"}</span>
            <span className="min-w-0 flex-1 text-sm">
              <span className="block truncate font-semibold">
                {uploading !== null ? `Uploading… ${uploading}%` : artwork ? artwork.name : "Upload your design"}
              </span>
              {uploading !== null ? (
                <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-line">
                  <span className="block h-full bg-electric transition-all" style={{ width: `${uploading}%` }} />
                </span>
              ) : (
                <span className="text-muted">
                  {artwork ? "Uploaded. Click to replace." : "PDF, AI, CDR, PSD, EPS, PNG or JPG · up to 200 MB · 300 DPI · 3 mm bleed. You can also upload after ordering."}
                </span>
              )}
            </span>
            <input type="file" className="sr-only" accept=".pdf,.ai,.cdr,.psd,.png,.jpg,.jpeg,.eps,.tif,.tiff,.zip" disabled={uploading !== null} onChange={(e) => onFile(e.target.files?.[0])} />
          </label>
          {uploadError && <p className="mt-2 text-sm text-red-600">{uploadError}</p>}
        </div>
      </div>

      {/* Price panel */}
      <aside className="lg:sticky lg:top-32 lg:self-start">
        <div className="card overflow-hidden">
          <div className="bg-navy p-6 text-white">
            <div className="text-xs uppercase tracking-wider text-white/60">Your price</div>
            {q.ok ? (
              <>
                <div className="mt-1 text-4xl font-extrabold">{inr(q.subtotal)}</div>
                <div className="mt-1 text-sm text-white/70">
                  {sel.quantity.toLocaleString("en-IN")} {isBook ? "copies" : "pcs"} · {inr(q.unitPrice)} per {isBook ? "copy" : "piece"} · + GST
                </div>
                <div className="mt-3 inline-block rounded-full bg-ocean/15 px-3 py-1 text-xs font-semibold text-ocean">{q.tierLabel}</div>
              </>
            ) : (
              <div className="mt-2 text-sm text-amber-300">{q.error}</div>
            )}
          </div>
          <div className="space-y-4 p-6">
            {q.ok && (
              <button type="button" className="text-sm font-semibold text-electric" onClick={() => setShowBreakdown((v) => !v)}>
                {showBreakdown ? "Hide" : "Show"} price breakdown
              </button>
            )}
            {q.ok && showBreakdown && (
              <ul className="space-y-1.5 text-sm">
                {q.breakdown.map((b) => (
                  <li key={b.label} className="flex justify-between gap-4 text-muted">
                    <span>{b.label}</span>
                    <span className="font-medium text-navy">{inr(b.amount)}</span>
                  </li>
                ))}
              </ul>
            )}
            <ul className="space-y-1 text-sm text-muted">
              <li>Dispatch in {product.dispatchDays}</li>
              <li>Free file check before printing</li>
              <li>GST invoice with HSN {product.hsn}</li>
            </ul>
            <button
              type="button"
              className="btn-primary w-full !py-3.5 !text-base"
              disabled={!q.ok || uploading !== null}
              onClick={() => {
                add({ ...sel, note: note.trim() || undefined, artworkName: artwork?.name, fileKey: artwork?.key });
                setAdded(true);
              }}
            >
              {added ? "Added ✓ Add another" : "Add to cart"}
            </button>
            {added && (
              <Link href="/cart" className="btn-ghost w-full">
                Go to cart →
              </Link>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}

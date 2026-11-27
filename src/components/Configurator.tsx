"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { defaultSelection } from "@/lib/catalog";
import { useCart } from "@/lib/cart";
import { inr, quote } from "@/lib/pricing";
import type { Product, Selection } from "@/lib/types";

export function Configurator({ product }: { product: Product }) {
  const [sel, setSel] = useState<Selection>(() => defaultSelection(product));
  const [qtyText, setQtyText] = useState(String(sel.quantity));
  const [pagesText, setPagesText] = useState(String(sel.pages ?? ""));
  const [artwork, setArtwork] = useState<string | undefined>();
  const [showBreakdown, setShowBreakdown] = useState(false);
  const [added, setAdded] = useState(false);
  const { add } = useCart();

  const q = useMemo(() => quote(product, sel), [product, sel]);
  const isBook = product.pricing.model === "book";
  const unitWord = isBook ? "copies" : "units";

  const pick = (group: string, choice: string) => {
    setAdded(false);
    setSel((s) => ({ ...s, options: { ...s.options, [group]: choice } }));
  };
  const setQty = (n: number) => {
    setAdded(false);
    setQtyText(String(n));
    setSel((s) => ({ ...s, quantity: n }));
  };

  // Show which choices are unavailable for the current size (missing price in the matrix).
  const unavailable = (groupId: string, choiceId: string) => {
    if (product.pricing.model !== "unit" || groupId !== "paper") return false;
    return product.pricing.base[sel.options.size]?.[choiceId] === undefined;
  };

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

        <div>
          <span className="label">Artwork</span>
          <label className="flex cursor-pointer items-center gap-4 rounded-xl border-2 border-dashed border-line bg-white px-5 py-5 transition hover:border-electric/60">
            <span className="brand-gradient grid h-10 w-10 shrink-0 place-items-center rounded-lg text-lg text-white">↑</span>
            <span className="text-sm">
              <span className="block font-semibold">{artwork ?? "Upload your design"}</span>
              <span className="text-muted">PDF, AI, CDR, PSD, PNG or JPG · 300 DPI · 3 mm bleed. You can also send it after ordering.</span>
            </span>
            <input type="file" className="sr-only" accept=".pdf,.ai,.cdr,.psd,.png,.jpg,.jpeg,.eps" onChange={(e) => setArtwork(e.target.files?.[0]?.name)} />
          </label>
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
                  {inr(q.unitPrice)} per {isBook ? "copy" : "unit"} · + GST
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
              disabled={!q.ok}
              onClick={() => {
                add({ ...sel, artworkName: artwork });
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

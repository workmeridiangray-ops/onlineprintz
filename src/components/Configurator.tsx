"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { defaultSelection, optionDisplay } from "@/lib/catalog";
import { mediaUrl } from "@/lib/media";
import { useCart } from "@/lib/cart";
import { useStore } from "@/lib/store-context";
import { gridLadder, gridRow, inr, quote } from "@/lib/pricing";
import type { Product, Selection } from "@/lib/types";
import { uploadArtwork } from "@/lib/upload-client";

export function Configurator({ product }: { product: Product }) {
  const [sel, setSel] = useState<Selection>(() => defaultSelection(product));
  const [qtyText, setQtyText] = useState(String(sel.quantity));
  const [pagesText, setPagesText] = useState(String(sel.pages ?? ""));
  const [colorText, setColorText] = useState(String(sel.colorPages ?? 0));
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
  const { settings } = useStore();

  const q = useMemo(() => quote(product, sel), [product, sel]);
  const isBook = product.pricing.model === "book";
  const isGrid = product.pricing.model === "grid";
  const ladder = useMemo(() => (isGrid ? gridLadder(product, sel.options) : []), [isGrid, product, sel.options]);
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
  // Dropdown rows: every quantity break (grid) or quick-pick quantity (other products) with its price.
  const qtyOptions = useMemo(() => {
    if (isGrid) return ladder.map((r) => ({ qty: r.qty, total: r.total, unit: r.unit, save: r.save }));
    return product.qtyPresets.map((n) => {
      const r = quote(product, { ...sel, quantity: n });
      return r.ok ? { qty: n, total: r.subtotal, unit: r.unitPrice, save: 0 } : { qty: n, total: null, unit: null, save: 0 };
    });
  }, [isGrid, ladder, product, sel]);
  const cheaperBigger = isGrid && q.ok ? ladder.find((r) => r.qty > sel.quantity && r.total <= q.subtotal + 0.01) : undefined;
  const fixedQty = isGrid && (product.pricing as { fixedQty?: boolean }).fixedQty;

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <div className="space-y-7">
        {product.options.map((g) => {
          const mode = optionDisplay(g);
          if (mode === "dropdown")
            return (
              <div key={g.id}>
                <label className="label" htmlFor={`opt-${g.id}`}>{g.label}</label>
                <select id={`opt-${g.id}`} className="select" value={sel.options[g.id]} onChange={(e) => pick(g.id, e.target.value)}>
                  {g.choices.map((c) => {
                    const off = unavailable(g.id, c.id);
                    return (
                      <option key={c.id} value={c.id} disabled={off}>
                        {c.label}{c.hint ? ` — ${c.hint}` : ""}{off ? " (not available)" : ""}
                      </option>
                    );
                  })}
                </select>
              </div>
            );
          return (
            <fieldset key={g.id}>
              <legend className="label">{g.label}</legend>
              <div className={`grid gap-2.5 ${mode === "swatches" ? "grid-cols-2 sm:grid-cols-3" : "grid-cols-2 sm:grid-cols-3"}`}>
                {g.choices.map((c) => {
                  const on = sel.options[g.id] === c.id;
                  const off = unavailable(g.id, c.id);
                  return (
                    <button
                      key={c.id}
                      type="button"
                      disabled={off}
                      onClick={() => pick(g.id, c.id)}
                      aria-pressed={on}
                      className={`overflow-hidden rounded-xl border text-left transition ${
                        on ? "border-electric bg-white ring-2 ring-electric/25" : "border-line bg-white hover:border-electric/50"
                      } ${off ? "cursor-not-allowed opacity-40" : ""}`}
                    >
                      {mode === "swatches" && (
                        <span className="block aspect-[4/3] w-full border-b border-line bg-ice">
                          {c.image ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={mediaUrl(c.image)} alt={c.label} loading="lazy" className="h-full w-full object-cover" />
                          ) : (
                            <span className="grid h-full w-full place-items-center text-silver">
                              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 15l5-5 4 4 3-3 6 6" /></svg>
                            </span>
                          )}
                        </span>
                      )}
                      <span className="block px-3.5 py-2.5">
                        <span className={`block text-sm font-semibold leading-snug ${on ? "text-electric" : ""}`}>{c.label}</span>
                        {c.hint && <span className="mt-0.5 block text-xs text-muted">{c.hint}</span>}
                      </span>
                    </button>
                  );
                })}
              </div>
            </fieldset>
          );
        })}

        {isBook && product.pricing.model === "book" && (
          <div>
            <div className={product.pricing.mixedColor ? "grid max-w-[440px] gap-4 sm:grid-cols-2" : ""}>
            <div>
            <label className="label" htmlFor="pages">{product.pricing.mixedColor ? "Total inner pages" : "Number of pages (inner)"}</label>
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
            </div>
            {product.pricing.mixedColor && (
              <div>
                <label className="label" htmlFor="colorPages">Of which colour pages</label>
                <input
                  id="colorPages"
                  type="number"
                  inputMode="numeric"
                  className="input"
                  min={0}
                  max={sel.pages ?? undefined}
                  value={colorText}
                  onChange={(e) => {
                    setAdded(false);
                    setColorText(e.target.value);
                    setSel((s) => ({ ...s, colorPages: parseInt(e.target.value || "0", 10) }));
                  }}
                />
              </div>
            )}
            </div>
            <p className="mt-1.5 text-xs text-muted">
              {product.pricing.minPages}–{product.pricing.maxPages} pages
              {product.pricing.pageMultiple ? `, in multiples of ${product.pricing.pageMultiple}` : ""}
              {product.pricing.mixedColor ? ". Count every printed page; colour pages cost more, the rest print in black & white." : ""}
            </p>
          </div>
        )}

        <QuantityPicker
          options={qtyOptions}
          value={sel.quantity}
          unitWord={isBook ? "copies" : "pcs"}
          allowCustom={!fixedQty}
          min={isGrid ? (ladder[0]?.qty ?? 1) : product.moq}
          customText={qtyText}
          onPick={setQty}
          onCustom={(t) => {
            setAdded(false);
            setQtyText(t);
            setSel((s) => ({ ...s, quantity: parseInt(t || "0", 10) }));
          }}
        />
        {cheaperBigger && (
          <button type="button" onClick={() => setQty(cheaperBigger.qty)} className="-mt-3 w-full rounded-xl border border-line bg-white px-4 py-2.5 text-left text-sm text-navy transition hover:border-electric">
            Tip: get <b>{cheaperBigger.qty.toLocaleString("en-IN")} pcs</b> for {cheaperBigger.total < (q.ok ? q.subtotal : 0) - 0.01 ? "less" : "the same price"} — {inr(cheaperBigger.total)} <span className="text-electric">→</span>
          </button>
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
                  {sel.quantity.toLocaleString("en-IN")} {isBook ? "copies" : "pcs"} · {inr(q.unitPrice)} per {isBook ? "copy" : "piece"}{settings.gstRegistered ? " · + GST" : ""}
                </div>
                <div className="mt-3 inline-block rounded-full bg-ice px-3 py-1 text-xs font-semibold text-ocean">{q.tierLabel}</div>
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
              <li>{settings.gstRegistered ? `GST invoice with HSN ${product.hsn}` : "Invoice with every order"}</li>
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

type QtyOption = { qty: number; total: number | null; unit: number | null; save: number };

export function QuantityPicker(props: {
  hint?: string;
  options: QtyOption[];
  value: number;
  unitWord: string;
  allowCustom: boolean;
  min: number;
  customText: string;
  onPick: (n: number) => void;
  onCustom: (t: string) => void;
}) {
  const { options, value, unitWord } = props;
  const inList = options.some((o) => o.qty === value);
  const [custom, setCustom] = useState(false);
  const showInput = props.allowCustom && (custom || (!inList && value > 0));
  const label = (o: QtyOption) =>
    `${o.qty.toLocaleString("en-IN")} ${o.qty === 1 ? unitWord.replace(/ies$/, "y").replace(/s$/, "") : unitWord}` +
    (o.total != null ? `  —  ${inr(o.total)}  (${inr(o.unit!)} each)` : "") +
    (o.save > 0 ? `  ·  save ${o.save}%` : "");

  return (
    <div>
      <label className="label" htmlFor="qty-select">Quantity</label>
      <select
        id="qty-select"
        className="select"
        value={inList ? String(value) : "custom"}
        onChange={(e) => {
          if (e.target.value === "custom") return setCustom(true);
          setCustom(false);
          props.onPick(Number(e.target.value));
        }}
      >
        {options.map((o) => (
          <option key={o.qty} value={o.qty}>{label(o)}</option>
        ))}
        {props.allowCustom && <option value="custom">{inList ? "Custom quantity…" : `Custom: ${value.toLocaleString("en-IN")} ${unitWord}`}</option>}
      </select>
      {showInput ? (
        <div className="mt-2.5 flex items-center gap-3">
          <input
            aria-label="Custom quantity"
            type="number"
            inputMode="numeric"
            min={props.min}
            autoFocus={custom}
            className="input !w-40 !py-2.5"
            value={props.customText}
            onChange={(e) => props.onCustom(e.target.value)}
          />
          <span className="text-xs text-muted">{props.hint ?? `Minimum ${props.min.toLocaleString("en-IN")} ${unitWord}. Larger quantities get the better rate automatically.`}</span>
        </div>
      ) : (
        props.allowCustom && (
          <button type="button" className="mt-2 text-xs font-semibold text-electric" onClick={() => setCustom(true)}>
            Need a different quantity?
          </button>
        )
      )}
    </div>
  );
}

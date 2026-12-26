"use client";

import { EXTRA_ART, type ExtraArt } from "@/lib/art-extra";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { defaultSelection, optionDisplay } from "@/lib/catalog";
import { inr, quote } from "@/lib/pricing";
import { mediaUrl } from "@/lib/media";
import type { BookPricing, Category, GridPricing, OptionDisplay, OptionGroup, Product, QtyTier, UnitPricing } from "@/lib/types";
import { adjustPrices } from "@/lib/adjust-prices";
import { GridPriceEditor } from "./GridPriceEditor";
import { ProductVisual } from "@/components/ProductVisual";
import { Field, NumCell, adminPost, slugify } from "./ui";

const REQUIRED: Record<"unit" | "book" | "grid", string[]> = { unit: ["size", "paper"], book: ["size", "color", "paper", "binding"], grid: ["size"] };
const ART = ["card", "sticker", "flyer", "book", "box", "banner", "letter", "calendar", ...(Object.keys(EXTRA_ART) as ExtraArt[])] as const;

type Props = { initial: Product; categories: Category[]; isNew: boolean };

export function ProductEditor({ initial, categories, isNew }: Props) {
  const router = useRouter();
  const [p, setP] = useState<Product>(initial);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [uploading, setUploading] = useState<number | null>(null);
  const model = p.pricing.model as "unit" | "book" | "grid"; // quote-only products use GuideEditor

  const edit = (fn: (d: Product) => void) =>
    setP((cur) => {
      const d = structuredClone(cur);
      fn(d);
      return d;
    });
  const unit = p.pricing as UnitPricing;
  const book = p.pricing as BookPricing;
  const group = (id: string) => p.options.find((g) => g.id === id);
  const sizes = group("size")?.choices ?? [];
  const papers = group("paper")?.choices ?? [];

  // ── Live preview ──
  const [previewQty, setPreviewQty] = useState<number | "">("");
  const preview = useMemo(() => {
    try {
      const sel = defaultSelection(p);
      if (previewQty) sel.quantity = previewQty;
      return { sel, q: quote(p, sel) };
    } catch {
      return null;
    }
  }, [p, previewQty]);

  // ── Option editing ──
  function addChoice(gid: string, label: string) {
    if (!label.trim()) return;
    edit((d) => {
      const g = d.options.find((x) => x.id === gid)!;
      let id = slugify(label);
      while (g.choices.some((c) => c.id === id)) id += "_2";
      g.choices.push({ id, label: label.trim() });
    });
  }
  function removeChoice(gid: string, cid: string) {
    edit((d) => {
      const g = d.options.find((x) => x.id === gid)!;
      if (g.choices.length <= 1) return;
      g.choices = g.choices.filter((c) => c.id !== cid);
      // Clean pricing references so no orphan rates are left behind.
      if (d.pricing.model === "unit") {
        if (gid === "size") delete d.pricing.base[cid];
        if (gid === "paper") for (const row of Object.values(d.pricing.base)) delete row[cid];
        if (d.pricing.addons?.[gid]) delete d.pricing.addons[gid][cid];
      } else if (d.pricing.model === "book") {
        if (gid === "size") {
          delete d.pricing.bwRates[cid];
          delete d.pricing.colorAddon[cid];
          delete d.pricing.binding[cid];
        }
        if (gid === "paper" && d.pricing.paperAddon) delete d.pricing.paperAddon[cid];
        if (gid === "binding") for (const row of Object.values(d.pricing.binding)) delete row[cid];
      }
    });
  }
  function addGroup(label: string) {
    if (!label.trim() || model !== "unit") return;
    edit((d) => {
      let id = slugify(label);
      while (d.options.some((g) => g.id === id)) id += "_2";
      d.options.push({ id, label: label.trim(), choices: [{ id: "standard", label: "Standard" }] });
      const pr = d.pricing as UnitPricing;
      pr.addons = { ...(pr.addons ?? {}), [id]: { standard: 0 } };
    });
  }

  // ── Images ──
  async function uploadImages(files: FileList | null) {
    if (!files?.length) return;
    setMsg(null);
    for (const [i, file] of Array.from(files).entries()) {
      setUploading(i + 1);
      try {
        const s = await adminPost("media/sign", { name: file.name, size: file.size, type: file.type });
        const r = await fetch(s.url, { method: "PUT", headers: { "Content-Type": s.contentType }, body: file });
        if (!r.ok) throw new Error("Upload failed");
        edit((d) => {
          d.images = [...(d.images ?? []), s.key];
        });
      } catch (e) {
        setMsg({ ok: false, text: e instanceof Error ? e.message : "Upload failed" });
      }
    }
    setUploading(null);
  }

  async function uploadChoiceImage(gi: number, ci: number, file: File) {
    setMsg(null);
    try {
      const sgn = await adminPost("media/sign", { name: file.name, size: file.size, type: file.type });
      const r = await fetch(sgn.url, { method: "PUT", headers: { "Content-Type": sgn.contentType }, body: file });
      if (!r.ok) throw new Error("Upload failed");
      edit((d) => { d.options[gi].choices[ci].image = sgn.key; });
    } catch (e) {
      setMsg({ ok: false, text: e instanceof Error ? e.message : "Upload failed" });
    }
  }

  async function save() {
    setSaving(true);
    setMsg(null);
    try {
      await adminPost("products/save", { product: p, isNew });
      setMsg({ ok: true, text: "Saved. The store shows the new prices within 30 seconds." });
      if (isNew) router.push(`/admin/products/${p.slug}`);
      else router.refresh();
    } catch (e) {
      setMsg({ ok: false, text: e instanceof Error ? e.message : "Save failed" });
    } finally {
      setSaving(false);
    }
  }

  const tiers: QtyTier[] = model === "unit" ? unit.qtyTiers : model === "book" ? book.copyTiers : [];
  const setTiers = (fn: (t: QtyTier[]) => void) =>
    edit((d) => {
      if (d.pricing.model === "grid" || d.pricing.model === "guide") return;
      const t = d.pricing.model === "unit" ? d.pricing.qtyTiers : d.pricing.copyTiers;
      fn(t);
      t.sort((a, b) => a.minQty - b.minQty);
    });

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
      <div className="space-y-6">
        {/* Basics */}
        <section className="card p-6">
          <h2 className="mb-5 font-bold">Basics</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Product name"><input className="input" value={p.name} onChange={(e) => edit((d) => { d.name = e.target.value; if (isNew) d.slug = e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); })} /></Field>
            <Field label="URL" hint={isNew ? "Set once; can't change after saving" : "Locked — existing orders link to it"}>
              <input className="input" value={p.slug} disabled={!isNew} onChange={(e) => edit((d) => { d.slug = e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""); })} />
            </Field>
            <Field label="Category">
              <select className="input" value={p.category} onChange={(e) => edit((d) => { d.category = e.target.value; })}>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </Field>
            <Field label="Subcategory" hint="Finer grouping shown as a filter chip within the category, e.g. “Health & Beauty”, “Stickers by Shape”">
              <input className="input" value={p.subcategory ?? ""} onChange={(e) => edit((d) => { d.subcategory = e.target.value || undefined; })} />
            </Field>
            <Field label="Tagline"><input className="input" value={p.tagline} onChange={(e) => edit((d) => { d.tagline = e.target.value; })} /></Field>
            <Field label="Description" className="md:col-span-2"><textarea className="input min-h-[96px]" value={p.description} onChange={(e) => edit((d) => { d.description = e.target.value; })} /></Field>
            <Field label="HSN code"><input className="input" value={p.hsn} onChange={(e) => edit((d) => { d.hsn = e.target.value.replace(/\D/g, "").slice(0, 8); })} /></Field>
            <Field label="GST rate %">
              <select className="input" value={p.gstRate} onChange={(e) => edit((d) => { d.gstRate = Number(e.target.value); })}>
                {[0, 5, 12, 18, 28].map((r) => <option key={r} value={r}>{r}%</option>)}
              </select>
            </Field>
            <Field label="Dispatch time"><input className="input" value={p.dispatchDays} onChange={(e) => edit((d) => { d.dispatchDays = e.target.value; })} placeholder="2–3 working days" /></Field>
            <Field label="Shipping weight per unit (g)"><input className="input" type="number" min="1" value={p.weightPerUnitG} onChange={(e) => edit((d) => { d.weightPerUnitG = Number(e.target.value); })} /></Field>
            <Field label="Cost per unit (₹)" hint="What this costs you to make — material, ink, labor. Internal only, used for the Margin Report.">
              <input className="input" type="number" min="0" step="0.01" value={p.costPerUnit ?? ""} onChange={(e) => edit((d) => { d.costPerUnit = e.target.value === "" ? undefined : Number(e.target.value); })} />
            </Field>
            <Field label="Instructions prompt (optional)" hint="Shows a text box on the product, e.g. 'Foil colour — gold, silver or rose gold'" className="md:col-span-2">
              <input className="input" value={p.notePrompt ?? ""} onChange={(e) => edit((d) => { d.notePrompt = e.target.value || undefined; })} />
            </Field>
            <div className="flex flex-wrap gap-6 md:col-span-2">
              <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" className="h-4 w-4 accent-electric" checked={p.active !== false} onChange={(e) => edit((d) => { d.active = e.target.checked; })} /> Visible in store</label>
              <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" className="h-4 w-4 accent-electric" checked={!!p.featured} onChange={(e) => edit((d) => { d.featured = e.target.checked; })} /> Bestseller (home page)</label>
            </div>
          </div>
        </section>

        {/* Photos */}
        <section className="card p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-bold">Photos</h2>
              <p className="text-xs text-muted">First photo is the main image. Square or 4:3, at least 1200 px. Without photos, the branded illustration is shown.</p>
            </div>
            <label className="btn-ghost cursor-pointer !py-2 text-xs">
              {uploading ? `Uploading ${uploading}…` : "+ Add photos"}
              <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple className="sr-only" onChange={(e) => uploadImages(e.target.files)} />
            </label>
          </div>
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
            {(p.images ?? []).map((key, i) => (
              <div key={key} className="group relative aspect-square overflow-hidden rounded-xl border border-line">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={mediaUrl(key)} alt="" className="h-full w-full object-cover" />
                {i === 0 && <span className="absolute left-1.5 top-1.5 rounded bg-navy/85 px-1.5 py-0.5 text-[10px] font-semibold text-white">Main</span>}
                <div className="absolute inset-x-0 bottom-0 flex justify-between bg-gradient-to-t from-navy/80 to-transparent p-1.5 opacity-0 transition group-hover:opacity-100">
                  <button className="rounded bg-white/90 px-1.5 text-xs" disabled={i === 0} onClick={() => edit((d) => { const a = d.images!; [a[i - 1], a[i]] = [a[i], a[i - 1]]; })}>←</button>
                  <button className="rounded bg-white/90 px-1.5 text-xs text-red-600" onClick={() => edit((d) => { d.images = d.images!.filter((k) => k !== key); })}>Remove</button>
                </div>
              </div>
            ))}
            {!p.images?.length && (
              <div className="col-span-2 aspect-[2/1] overflow-hidden rounded-xl border border-dashed border-line sm:col-span-2">
                <ProductVisual product={p} />
              </div>
            )}
          </div>
          {!p.images?.length && (
            <div className="mt-4 flex items-center gap-3">
              <span className="label !mb-0">Illustration style</span>
              <select className="input !w-40 !py-1.5" value={p.art} onChange={(e) => edit((d) => { d.art = e.target.value as Product["art"]; })}>
                {ART.map((a) => <option key={a} value={a}>{a}</option>)}
              </select>
            </div>
          )}
        </section>

        {/* Options */}
        <section className="card p-6">
          <h2 className="font-bold">Options customers choose</h2>
          <p className="mb-5 text-xs text-muted">
            {model === "grid"
              ? "Choices come from the rate sheet — rename them freely. To add or remove choices, update the rate sheet and re-import."
              : model === "unit"
              ? "Size × Paper sets the base price. Every other option adds a per-unit charge."
              : "Priced per page by size, with colour and paper as per-page add-ons and a per-copy binding charge."}
          </p>
          <div className="space-y-5">
            {p.options.map((g, gi) => (
              <OptionEditor
                key={g.id}
                g={g}
                required={REQUIRED[model].includes(g.id) && !(g.id === "color" && model === "book" && book.mixedColor)}
                locked={model === "grid"}
                onLabel={(v) => edit((d) => { d.options[gi].label = v; })}
                onChoiceLabel={(ci, v) => edit((d) => { d.options[gi].choices[ci].label = v; })}
                onChoiceHint={(ci, v) => edit((d) => { d.options[gi].choices[ci].hint = v || undefined; })}
                onDisplay={(v) => edit((d) => { d.options[gi].display = v; })}
                onChoiceImage={(ci, f) => (f ? uploadChoiceImage(gi, ci, f) : edit((d) => { delete d.options[gi].choices[ci].image; }))}
                onAdd={(label) => addChoice(g.id, label)}
                onRemove={(cid) => removeChoice(g.id, cid)}
                onRemoveGroup={() => edit((d) => { d.options = d.options.filter((x) => x.id !== g.id); if (d.pricing.model === "unit") delete d.pricing.addons?.[g.id]; })}
              />
            ))}
          </div>
          {model === "unit" && <AddInline placeholder="New option group, e.g. Corner rounding" button="+ Add option group" onAdd={addGroup} />}
        </section>

        {/* Pricing */}
        {model === "grid" ? (
          <GridPriceEditor
            product={p}
            onChange={(fn) => edit((d) => fn(d.pricing as GridPricing))}
            onAdjust={(pct) => setP((cur) => adjustPrices(cur, pct))}
          />
        ) : model === "unit" ? (
          <section className="card p-6">
            <h2 className="font-bold">Base price per unit (₹)</h2>
            <p className="mb-4 text-xs text-muted">Leave a cell empty if that combination isn&apos;t offered — customers won&apos;t be able to pick it.</p>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-muted">
                    <th className="py-2 pr-3 font-semibold">Size \ {group("paper")?.label ?? "Paper"}</th>
                    {papers.map((pp) => <th key={pp.id} className="px-1 py-2 text-right font-semibold">{pp.label}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {sizes.map((sz) => (
                    <tr key={sz.id} className="border-t border-line/70">
                      <td className="py-1.5 pr-3 font-medium">{sz.label}</td>
                      {papers.map((pp) => (
                        <td key={pp.id} className="min-w-24 px-1 py-1.5">
                          <NumCell value={unit.base[sz.id]?.[pp.id]} onChange={(v) => edit((d) => { const b = (d.pricing as UnitPricing).base; b[sz.id] ??= {}; if (v === undefined) delete b[sz.id][pp.id]; else b[sz.id][pp.id] = v; })} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {p.options.filter((g) => !REQUIRED.unit.includes(g.id)).map((g) => (
              <div key={g.id} className="mt-6">
                <h3 className="text-sm font-bold">{g.label} — add per unit (₹)</h3>
                <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {g.choices.map((c) => (
                    <div key={c.id} className="flex items-center gap-3 rounded-lg bg-ice px-3 py-1.5">
                      <span className="flex-1 text-sm">{c.label}</span>
                      <div className="w-24"><NumCell value={unit.addons?.[g.id]?.[c.id] ?? 0} onChange={(v) => edit((d) => { const pr = d.pricing as UnitPricing; pr.addons ??= {}; pr.addons[g.id] ??= {}; pr.addons[g.id][c.id] = v ?? 0; })} /></div>
                    </div>
                  ))}
                </div>
              </div>
            ))}

            <div className="mt-6 flex items-center gap-3">
              <span className="text-sm font-bold">Setup & proofing fee per order line (₹)</span>
              <div className="w-28"><NumCell value={unit.setupFee ?? 0} onChange={(v) => edit((d) => { (d.pricing as UnitPricing).setupFee = v || undefined; })} /></div>
            </div>
          </section>
        ) : (
          <section className="card p-6">
            <h2 className="font-bold">Page rates (₹ per page, black & white)</h2>
            <p className="mb-4 text-xs text-muted">Rates by page-count band for each size. Colour, paper and binding are added below.</p>
            <div className="mb-4 flex flex-wrap gap-4">
              <Field label="Min pages"><div className="w-24"><NumCell step="1" value={book.minPages} onChange={(v) => edit((d) => { (d.pricing as BookPricing).minPages = v ?? 1; })} /></div></Field>
              <Field label="Max pages"><div className="w-24"><NumCell step="1" value={book.maxPages} onChange={(v) => edit((d) => { (d.pricing as BookPricing).maxPages = v ?? 1000; })} /></div></Field>
              <Field label="Pages in multiples of"><div className="w-24"><NumCell step="1" placeholder="any" value={book.pageMultiple} onChange={(v) => edit((d) => { (d.pricing as BookPricing).pageMultiple = v || undefined; })} /></div></Field>
            </div>
            <div className="space-y-4">
              {sizes.map((sz) => (
                <div key={sz.id} className="rounded-xl border border-line p-4">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="font-semibold">{sz.label}</span>
                    <button className="text-xs font-semibold text-electric" onClick={() => edit((d) => { const r = ((d.pricing as BookPricing).bwRates[sz.id] ??= []); const last = r.at(-1); r.push({ minPages: last ? last.maxPages + 1 : 1, maxPages: last ? last.maxPages + 500 : 500, rate: last?.rate ?? 1 }); })}>+ Add band</button>
                  </div>
                  <table className="w-full text-sm">
                    <thead><tr className="text-xs text-muted"><th className="text-left font-semibold">From page</th><th className="text-left font-semibold">To page</th><th className="text-right font-semibold">₹ / page</th><th /></tr></thead>
                    <tbody>
                      {(book.bwRates[sz.id] ?? []).map((t, ti) => (
                        <tr key={ti}>
                          <td className="py-1 pr-2"><NumCell step="1" value={t.minPages} onChange={(v) => edit((d) => { (d.pricing as BookPricing).bwRates[sz.id][ti].minPages = v ?? 1; })} /></td>
                          <td className="py-1 pr-2"><NumCell step="1" value={t.maxPages} onChange={(v) => edit((d) => { (d.pricing as BookPricing).bwRates[sz.id][ti].maxPages = v ?? 1; })} /></td>
                          <td className="py-1 pr-2"><NumCell value={t.rate} onChange={(v) => edit((d) => { (d.pricing as BookPricing).bwRates[sz.id][ti].rate = v ?? 0; })} /></td>
                          <td className="w-8 text-right"><button className="text-red-500" onClick={() => edit((d) => { (d.pricing as BookPricing).bwRates[sz.id].splice(ti, 1); })}>×</button></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ))}
            </div>
            <div className="mt-6 grid gap-6 md:grid-cols-2">
              <div>
                <h3 className="text-sm font-bold">Colour add-on (₹ per page)</h3>
                <div className="mt-2 space-y-1.5">
                  {sizes.map((sz) => (
                    <div key={sz.id} className="flex items-center gap-3 rounded-lg bg-ice px-3 py-1.5"><span className="flex-1 text-sm">{sz.label}</span><div className="w-24"><NumCell value={book.colorAddon[sz.id] ?? 0} onChange={(v) => edit((d) => { (d.pricing as BookPricing).colorAddon[sz.id] = v ?? 0; })} /></div></div>
                  ))}
                </div>
              </div>
              <div>
                <h3 className="text-sm font-bold">Paper add-on (₹ per page)</h3>
                <div className="mt-2 space-y-1.5">
                  {papers.map((pp) => (
                    <div key={pp.id} className="flex items-center gap-3 rounded-lg bg-ice px-3 py-1.5"><span className="flex-1 text-sm">{pp.label}</span><div className="w-24"><NumCell value={book.paperAddon?.[pp.id] ?? 0} onChange={(v) => edit((d) => { const pr = d.pricing as BookPricing; pr.paperAddon ??= {}; pr.paperAddon[pp.id] = v ?? 0; })} /></div></div>
                  ))}
                </div>
              </div>
            </div>
            <h3 className="mt-6 text-sm font-bold">{group("binding")?.label ?? "Binding"} — per copy (₹)</h3>
            <div className="mt-2 overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="text-left text-xs text-muted"><th className="py-2 pr-3 font-semibold">Size</th>{(group("binding")?.choices ?? []).map((b) => <th key={b.id} className="px-1 py-2 text-right font-semibold">{b.label}</th>)}</tr></thead>
                <tbody>
                  {sizes.map((sz) => (
                    <tr key={sz.id} className="border-t border-line/70">
                      <td className="py-1.5 pr-3 font-medium">{sz.label}</td>
                      {(group("binding")?.choices ?? []).map((b) => (
                        <td key={b.id} className="min-w-24 px-1 py-1.5 align-top">
                          {book.bindingTiers?.[sz.id]?.[b.id] ? (
                            <TierCells tiers={book.bindingTiers[sz.id][b.id]} onChange={(i, v) => edit((d) => { const t = (d.pricing as BookPricing).bindingTiers![sz.id][b.id]; t[i].price = v ?? 0; if (i === 0) (d.pricing as BookPricing).binding[sz.id][b.id] = v ?? 0; })} />
                          ) : (
                            <NumCell value={book.binding[sz.id]?.[b.id]} onChange={(v) => edit((d) => { const m = (d.pricing as BookPricing).binding; m[sz.id] ??= {}; if (v === undefined) delete m[sz.id][b.id]; else m[sz.id][b.id] = v; })} />
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {book.lamination && (
              <>
                <h3 className="mt-6 text-sm font-bold">{group("lamination")?.label ?? "Cover finish"} — per copy (₹), by number of copies</h3>
                <div className="mt-2 overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead><tr className="text-left text-xs text-muted"><th className="py-2 pr-3 font-semibold">Size</th>{(group("lamination")?.choices ?? []).map((b) => <th key={b.id} className="px-1 py-2 text-right font-semibold">{b.label}</th>)}</tr></thead>
                    <tbody>
                      {sizes.map((sz) => (
                        <tr key={sz.id} className="border-t border-line/70">
                          <td className="py-1.5 pr-3 align-top font-medium">{sz.label}</td>
                          {(group("lamination")?.choices ?? []).map((b) => (
                            <td key={b.id} className="min-w-24 px-1 py-1.5 align-top">
                              {book.lamination?.[sz.id]?.[b.id] ? (
                                <TierCells tiers={book.lamination[sz.id][b.id]} onChange={(i, v) => edit((d) => { (d.pricing as BookPricing).lamination![sz.id][b.id][i].price = v ?? 0; })} />
                              ) : (
                                <span className="text-xs text-muted">not offered</span>
                              )}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </section>
        )}

        {/* Quantity */}
        {model !== "grid" && (
        <section className="card p-6">
          <h2 className="font-bold">Quantity & bulk discounts</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <Field label={`Minimum order (${model === "book" ? "copies" : "units"})`}><input className="input" type="number" min="1" value={p.moq} onChange={(e) => edit((d) => { d.moq = Math.max(1, Number(e.target.value)); })} /></Field>
            <Field label="Quick-pick quantities" hint="Comma separated, e.g. 100, 250, 500, 1000">
              <input className="input" defaultValue={p.qtyPresets.join(", ")} onBlur={(e) => edit((d) => { const v = e.target.value.split(/[,\s]+/).map(Number).filter((n) => n > 0); if (v.length) d.qtyPresets = [...new Set(v)].sort((a, b) => a - b); })} />
            </Field>
          </div>
          <table className="mt-5 w-full max-w-md text-sm">
            <thead><tr className="text-left text-xs text-muted"><th className="pb-2 font-semibold">From quantity</th><th className="pb-2 text-right font-semibold">Discount %</th><th /></tr></thead>
            <tbody>
              {tiers.map((t, ti) => (
                <tr key={ti}>
                  <td className="py-1 pr-2"><NumCell step="1" value={t.minQty} onChange={(v) => setTiers((a) => { a[ti].minQty = v ?? 1; })} /></td>
                  <td className="py-1 pr-2"><NumCell step="1" value={Math.round((1 - t.multiplier) * 1000) / 10} onChange={(v) => setTiers((a) => { a[ti].multiplier = Math.max(0, 1 - (v ?? 0) / 100); })} /></td>
                  <td className="w-8 text-right">{ti > 0 && <button className="text-red-500" onClick={() => setTiers((a) => { a.splice(ti, 1); })}>×</button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <button className="mt-2 text-xs font-semibold text-electric" onClick={() => setTiers((a) => { const last = a.at(-1)!; a.push({ minQty: last.minQty * 2, multiplier: Math.max(0.3, last.multiplier - 0.05) }); })}>+ Add tier</button>
        </section>
        )}
      </div>

      {/* Sticky save + preview */}
      <aside className="xl:sticky xl:top-24 xl:self-start">
        <div className="card overflow-hidden">
          <div className="bg-navy p-5 text-white">
            <div className="text-xs uppercase tracking-wider text-white/55">Preview · default options</div>
            {preview?.q.ok ? (
              <>
                <div className="mt-1 text-3xl font-extrabold">{inr(preview.q.subtotal)}</div>
                <div className="text-sm text-white/65">{inr(preview.q.unitPrice)} each · {preview.q.tierLabel}</div>
              </>
            ) : (
              <div className="mt-2 text-sm text-amber-300">{preview && !preview.q.ok ? preview.q.error : "Fix the pricing to preview"}</div>
            )}
          </div>
          <div className="space-y-4 p-5">
            <Field label="Preview quantity">
              <input className="input !py-2" type="number" placeholder={String(p.qtyPresets[0])} value={previewQty} onChange={(e) => setPreviewQty(e.target.value ? Number(e.target.value) : "")} />
            </Field>
            {preview?.q.ok && (
              <ul className="space-y-1 text-xs text-muted">
                {preview.q.breakdown.map((b) => <li key={b.label} className="flex justify-between"><span>{b.label}</span><span className="text-navy">{inr(b.amount)}</span></li>)}
              </ul>
            )}
            <button className="btn-primary w-full" onClick={save} disabled={saving || !p.name.trim() || !p.slug}>
              {saving ? "Saving…" : isNew ? "Create product" : "Save changes"}
            </button>
            {msg && <p className={`text-sm ${msg.ok ? "text-emerald-700" : "text-red-600"}`}>{msg.text}</p>}
            {!isNew && p.active !== false && (
              <a href={`/products/${p.slug}`} target="_blank" className="block text-center text-sm font-semibold text-electric">View in store ↗</a>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}

function OptionEditor(props: {
  g: OptionGroup;
  required: boolean;
  locked?: boolean;
  onDisplay: (v: OptionDisplay) => void;
  onChoiceImage: (i: number, f: File | null) => void;
  onLabel: (v: string) => void;
  onChoiceLabel: (i: number, v: string) => void;
  onChoiceHint: (i: number, v: string) => void;
  onAdd: (label: string) => void;
  onRemove: (id: string) => void;
  onRemoveGroup: () => void;
}) {
  const { g } = props;
  return (
    <div className="rounded-xl border border-line p-4">
      <div className="flex items-center gap-3">
        <input className="input !w-56 !py-1.5 font-semibold" value={g.label} onChange={(e) => props.onLabel(e.target.value)} aria-label="Option group name" />
        <select className="input !w-44 !py-1.5 text-xs" value={optionDisplay(g)} onChange={(e) => props.onDisplay(e.target.value as OptionDisplay)} aria-label="Shown as">
          <option value="dropdown">Shown as dropdown</option>
          <option value="tiles">Shown as tiles</option>
          <option value="swatches">Shown as picture swatches</option>
        </select>
        {props.required || props.locked ? <span className="text-xs text-muted">{props.locked ? "From rate sheet" : "Pricing axis"}</span> : <button className="text-xs text-red-600" onClick={props.onRemoveGroup}>Remove group</button>}
      </div>
      <div className="mt-3 space-y-1.5">
        {g.choices.map((c, ci) => (
          <div key={c.id} className="flex items-center gap-2">
            <input className="input !py-1.5 text-sm" value={c.label} onChange={(e) => props.onChoiceLabel(ci, e.target.value)} aria-label="Choice name" />
            <input className="input !w-48 !py-1.5 text-sm" placeholder="Note (optional)" value={c.hint ?? ""} onChange={(e) => props.onChoiceHint(ci, e.target.value)} aria-label="Choice note" />
            {optionDisplay(g) === "swatches" && (
              c.image ? (
                <span className="flex shrink-0 items-center gap-1">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={mediaUrl(c.image)} alt="" className="h-8 w-8 rounded-md border border-line object-cover" />
                  <button className="text-xs text-red-500" onClick={() => props.onChoiceImage(ci, null)} aria-label="Remove photo">×</button>
                </span>
              ) : (
                <label className="shrink-0 cursor-pointer rounded-lg border border-dashed border-line px-2 py-1.5 text-xs font-semibold text-electric hover:border-electric">
                  + Photo
                  <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="sr-only" onChange={(e) => e.target.files?.[0] && props.onChoiceImage(ci, e.target.files[0])} />
                </label>
              )
            )}
            {!props.locked && <button className="px-2 text-red-500 disabled:opacity-30" disabled={g.choices.length <= 1 || (props.required && g.id === "color")} onClick={() => props.onRemove(c.id)} aria-label="Remove choice">×</button>}
          </div>
        ))}
      </div>
      {g.id !== "color" && !props.locked && <AddInline placeholder={`Add ${g.label.toLowerCase()} choice`} button="+ Add" onAdd={props.onAdd} small />}
    </div>
  );
}

function AddInline({ placeholder, button, onAdd, small }: { placeholder: string; button: string; onAdd: (v: string) => void; small?: boolean }) {
  const [v, setV] = useState("");
  return (
    <form
      className={`flex gap-2 ${small ? "mt-2" : "mt-5"}`}
      onSubmit={(e) => {
        e.preventDefault();
        onAdd(v);
        setV("");
      }}
    >
      <input className="input !py-1.5 text-sm" placeholder={placeholder} value={v} onChange={(e) => setV(e.target.value)} />
      <button className="btn-ghost shrink-0 !py-1.5 text-xs" disabled={!v.trim()}>{button}</button>
    </form>
  );
}

/** Editable prices for copy-count tiers ("1+ copies", "11+ copies"…); the tier boundaries stay fixed. */
function TierCells({ tiers, onChange }: { tiers: { minQty: number; price: number }[]; onChange: (i: number, v: number | undefined) => void }) {
  return (
    <div className="space-y-1">
      {tiers.map((t, i) => (
        <div key={t.minQty} className="flex items-center gap-1.5">
          <span className="w-10 shrink-0 text-right text-[11px] text-muted">{t.minQty}+</span>
          <NumCell value={t.price} onChange={(v) => onChange(i, v)} />
        </div>
      ))}
    </div>
  );
}

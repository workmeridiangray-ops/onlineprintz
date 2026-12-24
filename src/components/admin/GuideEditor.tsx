"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { mediaUrl } from "@/lib/media";
import type { Category, GuidePricing, Product } from "@/lib/types";
import { Field, NumCell, adminPost, useAdminAction } from "./ui";

/** Editor for quote-only products: details, photos and a price per type. */
export function GuideEditor({ initial, categories, isNew }: { initial: Product; categories: Category[]; isNew: boolean }) {
  const router = useRouter();
  const [p, setP] = useState(initial);
  const { busy, err, ok, run } = useAdminAction();
  const types = (p.pricing as GuidePricing).types;
  const setTypes = (t: GuidePricing["types"]) => setP({ ...p, pricing: { model: "guide", types: t } });
  const patch = (n: number, x: Partial<GuidePricing["types"][number]>) => setTypes(types.map((t, i) => (i === n ? { ...t, ...x } : t)));

  const [qty, setQty] = useState(initial.qtyPresets.join(", "));
  const patchQ = (n: number, x: Partial<Product["options"][number]>) => setP({ ...p, options: p.options.map((g, i) => (i === n ? { ...g, ...x } : g)) });
  /** Blank answers go, and long lists become a dropdown. */
  const cleaned = (): Product => ({
    ...p,
    qtyPresets: [...new Set(qty.split(/[,\s]+/).map(Number).filter((n) => Number.isInteger(n) && n > 0))].sort((a, b) => a - b),
    options: p.options.map((g) => {
      const choices = g.choices.filter((c) => c.label.trim());
      return { ...g, choices, display: choices.length > 6 ? "dropdown" : "tiles" };
    }),
  });

  async function addPhotos(files: FileList | null) {
    const keys: string[] = [];
    for (const f of Array.from(files ?? [])) {
      const s = await adminPost("media/sign", { name: f.name, size: f.size, type: f.type });
      const r = await fetch(s.url, { method: "PUT", body: f, headers: { "Content-Type": s.contentType } });
      if (!r.ok) throw new Error("Photo upload failed");
      keys.push(s.key);
    }
    setP((cur) => ({ ...cur, images: [...(cur.images ?? []), ...keys] }));
  }

  return (
    <form
      className="space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        const slug = p.slug || p.name.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);
        run(async () => {
          await adminPost("products/save", { product: { ...cleaned(), slug }, isNew });
          if (isNew) router.push(`/admin/products/${slug}`);
        }, "Saved");
      }}
    >
      <section className="card grid gap-4 p-6 md:grid-cols-2">
        <Field label="Name"><input className="input" value={p.name} onChange={(e) => setP({ ...p, name: e.target.value })} /></Field>
        <Field label="Short line under the name"><input className="input" value={p.tagline} onChange={(e) => setP({ ...p, tagline: e.target.value })} /></Field>
        <Field label="Category"><select className="input" value={p.category} onChange={(e) => setP({ ...p, category: e.target.value })}>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
        <Field label="Subcategory"><input className="input" value={p.subcategory ?? ""} onChange={(e) => setP({ ...p, subcategory: e.target.value || undefined })} /></Field>
        <Field label="Description" className="md:col-span-2"><textarea className="input min-h-[90px]" value={p.description} onChange={(e) => setP({ ...p, description: e.target.value })} /></Field>
        <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={p.active !== false} onChange={(e) => setP({ ...p, active: e.target.checked })} /> Show in the store</label>
      </section>

      <section className="card p-6">
        <h2 className="font-bold">Types and prices</h2>
        <p className="mt-1 text-xs text-muted">Rupees per piece, before GST. Leave a price empty to show &quot;On request&quot;. Quotes made from a customer request fill in this price for you.</p>
        <div className="mt-4 space-y-2">
          {types.map((t, n) => (
            <div key={n} className="flex flex-wrap items-center gap-2">
              <input className="input !w-auto min-w-0 flex-1 !py-1.5" aria-label={`Type ${n + 1}`} value={t.name} onChange={(e) => patch(n, { name: e.target.value })} />
              <div className="w-28"><NumCell value={t.price ?? undefined} onChange={(v) => patch(n, { price: v ?? null })} placeholder="On request" /></div>
              <select className="input !w-44 !py-1.5 text-sm" aria-label="Quantity the price is for" value={t.bulk ? "1" : ""} onChange={(e) => patch(n, { bulk: Boolean(e.target.value) })}><option value="1">100 to 1,000 pieces</option><option value="">Small quantity</option></select>
              <button type="button" className="text-sm font-semibold text-red-700" onClick={() => setTypes(types.filter((_, i) => i !== n))}>Remove</button>
            </div>
          ))}
        </div>
        <button type="button" className="btn-ghost mt-4 !py-2 text-sm" onClick={() => setTypes([...types, { name: "", price: null, bulk: true }])}>Add type</button>
      </section>

      <section className="card p-6">
        <h2 className="font-bold">Questions for the customer</h2>
        <p className="mt-1 text-xs text-muted">Style, material, colour and finish questions come from the type names above and set the price. These extra questions are sent to you with the request; they don&apos;t change the price shown.</p>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {p.options.map((g, n) => (
            <div key={g.id} className="rounded-xl border border-line p-4">
              <div className="flex items-center gap-2">
                <input className="input min-w-0 flex-1 !py-1.5 font-semibold" aria-label={`Question ${n + 1}`} placeholder="Question, e.g. Size" value={g.label} onChange={(e) => patchQ(n, { label: e.target.value })} />
                <button type="button" className="min-h-11 text-sm font-semibold text-red-700" onClick={() => setP({ ...p, options: p.options.filter((_, i) => i !== n) })}>Remove</button>
              </div>
              <textarea className="input mt-2 min-h-[110px] !py-2 text-sm" aria-label={`Answers for question ${n + 1}, one per line`} placeholder="One answer per line" value={g.choices.map((c) => c.label).join("\n")} onChange={(e) => patchQ(n, { choices: e.target.value.split("\n").map((label, i) => ({ id: g.choices[i]?.label === label ? g.choices[i].id : `c${i}-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`, label })) })} />
            </div>
          ))}
        </div>
        <button type="button" className="btn-ghost mt-4 !py-2 text-sm" onClick={() => setP({ ...p, options: [...p.options, { id: `ask-${Date.now().toString(36)}`, label: "", choices: [] }] })}>Add question</button>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <Field label="Quantities to offer, separated by commas"><input className="input" value={qty} onChange={(e) => setQty(e.target.value)} /></Field>
          <Field label="Hint under the notes box"><input className="input" value={p.notePrompt ?? ""} onChange={(e) => setP({ ...p, notePrompt: e.target.value || undefined })} /></Field>
        </div>
      </section>

      <section className="card p-6">
        <h2 className="font-bold">Photos</h2>
        <div className="mt-3 flex flex-wrap gap-3">
          {(p.images ?? []).map((k) => (
            <div key={k} className="w-24">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={mediaUrl(k)} alt="" className="aspect-square w-24 rounded-lg object-cover" />
              <button type="button" className="mt-1 text-xs font-semibold text-red-700" onClick={() => setP({ ...p, images: p.images?.filter((x) => x !== k) })}>Remove</button>
            </div>
          ))}
        </div>
        <label className="btn-ghost mt-3 inline-flex cursor-pointer !py-2 text-sm">Add photos<input type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple className="sr-only" onChange={(e) => { const f = e.target.files; run(() => addPhotos(f), "Photos added. Save to keep them."); }} /></label>
      </section>

      <div className="flex flex-wrap items-center gap-3">
        <button className="btn-primary" disabled={busy}>{busy ? "Working…" : "Save product"}</button>
        {!isNew && <Link href={`/products/${p.slug}`} target="_blank" className="btn-ghost">View in store</Link>}
        {ok && <span className="text-sm text-emerald-700">{ok}</span>}
        {err && <span className="text-sm text-red-600">{err}</span>}
      </div>
    </form>
  );
}

import Link from "next/link";
import { requirePerm } from "@/lib/server/admin-auth";
import { loadCatalog, readRateSheet } from "@/lib/server/store";
import { BulkPriceTools } from "@/components/admin/BulkPriceTools";
import { inr } from "@/lib/pricing";
import { PageHead } from "@/components/admin/ui";
import { ProductVisual } from "@/components/ProductVisual";
import { DraftList } from "@/components/admin/DraftList";
import { CategoryEditor } from "@/components/admin/CategoryEditor";

export const dynamic = "force-dynamic";

export default async function AdminProducts() {
  await requirePerm("catalog");
  const { products, categories, summaries } = await loadCatalog();
  const sheetCount = readRateSheet()?.products.length ?? null;
  const drafts = products
    .filter((p) => p.active === false)
    .map((p) => ({ slug: p.slug, name: p.name, category: categories.find((c) => c.id === p.category)?.name ?? p.category, photos: p.images?.length ?? 0 }));
  const from = new Map(summaries.map((x) => [x.slug, x]));

  return (
    <>
      <div className="mx-auto max-w-7xl px-5 py-8">
        <PageHead title="Products & pricing" sub={`${products.length - drafts.length} in the store, ${drafts.length} drafts · edit options, rate tables, bulk discounts and photos`}>
          <div className="flex gap-2">
            <Link href="/admin/products/new?model=unit" className="btn-primary !py-2.5">+ Per-piece product</Link>
            <Link href="/admin/products/new?model=guide" className="btn-ghost !py-2.5">+ Quote-only product</Link>
            <Link href="/admin/products/new?model=book" className="btn-ghost !py-2.5">+ Per-page product</Link>
          </div>
        </PageHead>
        <DraftList drafts={drafts} />
        <BulkPriceTools categories={categories} sheetCount={sheetCount} />

        {categories.map((c) => {
          const items = products.filter((p) => p.category === c.id);
          return (
            <section key={c.id} className="mt-8">
              <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-muted">{c.name} <span className="font-normal">· {items.length}</span></h2>
              {items.length === 0 ? (
                <p className="card px-5 py-4 text-sm text-muted">No products yet.</p>
              ) : (
                <div className="card divide-y divide-line/70">
                  {items.map((p) => {
                    const sm = from.get(p.slug);
                    return (
                      <Link key={p.slug} href={`/admin/products/${p.slug}`} className="flex items-center gap-4 px-4 py-3 transition hover:bg-ice/70">
                        <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg"><ProductVisual product={p} sizes="96px" /></div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold">{p.name}</span>
                            {p.active === false && <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">Draft</span>}
                            {p.featured && <span className="rounded bg-electric/10 px-1.5 py-0.5 text-[10px] font-semibold text-electric">Bestseller</span>}
                          </div>
                          <div className="truncate text-xs text-muted">
                            {p.pricing.model === "guide" ? `By quote · ${p.pricing.types.length} types` : p.pricing.model === "book" ? "Per page" : p.pricing.model === "grid" ? `Rate sheet · ${p.pricing.breaks.length} qty breaks` : "Per piece"} · MOQ {p.moq} · HSN {p.hsn} · GST {p.gstRate}% · {p.images?.length ?? 0} photos
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-bold">{sm?.fromPrice != null ? <>{inr(sm.fromPrice)}{sm.guide && <span className="font-normal text-muted"> each</span>}</> : sm?.guide ? "On request" : <span className="text-red-600">Pricing error</span>}</div>
                          <div className="text-[11px] text-muted">{sm?.fromQty.toLocaleString("en-IN")} {sm?.unitWord}</div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </section>
          );
        })}

        <section className="mt-12">
          <CategoryEditor initial={categories} />
        </section>
      </div>
    </>
  );
}

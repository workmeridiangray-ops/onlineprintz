import Link from "next/link";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/server/admin-auth";
import { loadCatalog } from "@/lib/server/store";
import { defaultSelection } from "@/lib/catalog";
import { inr, quote } from "@/lib/pricing";
import { AdminBar } from "@/components/admin/AdminBar";
import { PageHead } from "@/components/admin/ui";
import { ProductVisual } from "@/components/ProductVisual";
import { CategoryEditor } from "@/components/admin/CategoryEditor";

export const dynamic = "force-dynamic";

export default async function AdminProducts() {
  if (!(await isAdmin())) redirect("/admin/login");
  const { products, categories } = await loadCatalog();

  return (
    <>
      <AdminBar />
      <div className="mx-auto max-w-7xl px-5 py-8">
        <PageHead title="Products & pricing" sub={`${products.length} products · edit options, rate tables, bulk discounts and photos`}>
          <div className="flex gap-2">
            <Link href="/admin/products/new?model=unit" className="btn-primary !py-2.5">+ Per-piece product</Link>
            <Link href="/admin/products/new?model=book" className="btn-ghost !py-2.5">+ Per-page product</Link>
          </div>
        </PageHead>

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
                    const q = quote(p, defaultSelection(p));
                    return (
                      <Link key={p.slug} href={`/admin/products/${p.slug}`} className="flex items-center gap-4 px-4 py-3 transition hover:bg-ice/70">
                        <div className="h-14 w-20 shrink-0 overflow-hidden rounded-lg"><ProductVisual product={p} /></div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold">{p.name}</span>
                            {p.active === false && <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">Hidden</span>}
                            {p.featured && <span className="rounded bg-electric/10 px-1.5 py-0.5 text-[10px] font-semibold text-electric">Bestseller</span>}
                          </div>
                          <div className="truncate text-xs text-muted">
                            {p.pricing.model === "book" ? "Per page" : "Per piece"} · MOQ {p.moq} · HSN {p.hsn} · GST {p.gstRate}% · {p.images?.length ?? 0} photos
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-bold">{q.ok ? inr(q.subtotal) : <span className="text-red-600">Pricing error</span>}</div>
                          <div className="text-[11px] text-muted">{p.qtyPresets[0]} default</div>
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

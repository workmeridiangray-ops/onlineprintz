import Link from "next/link";
import type { Metadata } from "next";
import { storeCatalog } from "@/lib/server/store";
import { ProductCard } from "@/components/ProductCard";

export const metadata: Metadata = { title: "All products" };

export default async function ProductsPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const { category } = await searchParams;
  const { summaries: products, categories } = await storeCatalog();
  const active = categories.find((c) => c.id === category);
  const groups = (active ? [active] : categories).map((c) => ({ ...c, items: products.filter((p) => p.category === c.id) }));

  return (
    <div className="mx-auto max-w-7xl px-5 py-14">
      <p className="eyebrow">{active ? "Category" : "Catalogue"}</p>
      <h1 className="mt-3 text-3xl font-extrabold tracking-tight md:text-5xl">{active ? active.name : "All products"}</h1>
      <p className="mt-3 max-w-xl text-muted">{active ? active.blurb : "Configure any product to see your exact price — bulk discounts apply automatically."}</p>
      <div className="mt-8 flex flex-wrap gap-2">
        <Link href="/products" className={`rounded-full border px-4 py-2 text-sm font-medium transition ${!active ? "border-navy bg-navy text-white" : "border-line bg-white hover:border-electric"}`}>All</Link>
        {categories.map((c) => (
          <Link key={c.id} href={`/products?category=${c.id}`} className={`rounded-full border px-4 py-2 text-sm font-medium transition ${active?.id === c.id ? "border-navy bg-navy text-white" : "border-line bg-white hover:border-electric"}`}>
            {c.name}
          </Link>
        ))}
      </div>
      {groups.map((g) =>
        g.items.length ? (
          <section key={g.id} className="mt-14">
            {!active && (
              <div className="mb-6 flex items-baseline justify-between border-b border-line pb-3">
                <h2 className="text-xl font-bold tracking-tight">{g.name}</h2>
                <Link href={`/products?category=${g.id}`} className="text-sm font-semibold text-electric">View all {g.items.length} →</Link>
              </div>
            )}
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {(active ? g.items : g.items.slice(0, 6)).map((p) => <ProductCard key={p.slug} product={p} />)}
            </div>
          </section>
        ) : null,
      )}
      <div className="card mt-16 flex flex-wrap items-center justify-between gap-4 p-7">
        <div>
          <div className="font-bold">Don&apos;t see what you need?</div>
          <div className="text-sm text-muted">Custom sizes, special finishes and bulk runs — we&apos;ll quote within one working day.</div>
        </div>
        <Link href="/quote" className="btn-primary">Request a quote</Link>
      </div>
    </div>
  );
}

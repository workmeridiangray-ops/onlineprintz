import Link from "next/link";
import type { Metadata } from "next";
import { CATEGORIES, PRODUCTS } from "@/lib/catalog";
import { ProductCard } from "@/components/ProductCard";

export const metadata: Metadata = { title: "All products" };

export default async function ProductsPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const { category } = await searchParams;
  const active = CATEGORIES.find((c) => c.id === category);
  const groups = (active ? [active] : CATEGORIES).map((c) => ({ ...c, items: PRODUCTS.filter((p) => p.category === c.id) }));

  return (
    <div className="mx-auto max-w-7xl px-5 py-12">
      <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl">{active ? active.name : "All products"}</h1>
      <p className="mt-2 text-muted">{active ? active.blurb : "Configure any product to see your exact price."}</p>
      <div className="mt-6 flex flex-wrap gap-2">
        <Link href="/products" className={`rounded-full border px-4 py-1.5 text-sm font-medium ${!active ? "border-navy bg-navy text-white" : "border-line bg-white hover:border-electric"}`}>
          All
        </Link>
        {CATEGORIES.map((c) => (
          <Link key={c.id} href={`/products?category=${c.id}`} className={`rounded-full border px-4 py-1.5 text-sm font-medium ${active?.id === c.id ? "border-navy bg-navy text-white" : "border-line bg-white hover:border-electric"}`}>
            {c.name}
          </Link>
        ))}
      </div>
      {groups.map((g) =>
        g.items.length ? (
          <section key={g.id} className="mt-12">
            {!active && <h2 className="mb-5 text-xl font-bold">{g.name}</h2>}
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {g.items.map((p) => (
                <ProductCard key={p.slug} product={p} />
              ))}
            </div>
          </section>
        ) : null,
      )}
    </div>
  );
}

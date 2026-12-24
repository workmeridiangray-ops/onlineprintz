import Link from "next/link";
import type { Metadata } from "next";
import { abs, breadcrumbs, ld, pageMeta } from "@/lib/seo";
import { storeCatalog } from "@/lib/server/store";
import { inr } from "@/lib/pricing";
import { ProductCard } from "@/components/ProductCard";
import { ProductListControls } from "@/components/ProductListControls";

export async function generateMetadata({ searchParams }: { searchParams: Promise<{ category?: string; subcategory?: string; q?: string }> }): Promise<Metadata> {
  const { category, subcategory, q } = await searchParams;
  if (q && q.trim()) return { title: `Search: ${q.trim().slice(0, 60)}`, robots: { index: false, follow: true } };
  const { categories, summaries } = await storeCatalog();
  const active = categories.find((c) => c.id === category);
  if (!active) return pageMeta({ title: `All products: ${summaries.length} print and packaging items`, description: `Browse ${summaries.length} products across ${categories.length} ranges: ${categories.map((c) => c.name).join(", ")}. See the exact price for every size and quantity.`, path: "/products" });
  const items = summaries.filter((p) => p.category === active.id && (!subcategory || p.subcategory === subcategory));
  // An unknown filter shows the whole category, so it must not become a page of its own.
  const sub = subcategory && items.length ? subcategory : undefined;
  const listed = sub ? items : summaries.filter((p) => p.category === active.id);
  const prices = listed.filter((p) => !p.guide).map((p) => p.fromPrice).filter((n): n is number => n != null);
  const name = sub ?? active.name;
  return pageMeta({
    title: `${name}: ${listed.length} products, ${prices.length ? "bulk prices" : "guide prices"}`,
    description: `${prices.length ? `${name} from ${inr(Math.min(...prices))}. ` : `${name}: `}${listed.slice(0, 4).map((p) => p.name).join(", ")} and more. ${prices.length ? "Exact prices for every size, with bulk discounts applied." : "Compare guide prices and get a quote within one working day."}`,
    path: `/products?category=${active.id}${sub ? `&subcategory=${encodeURIComponent(sub)}` : ""}`,
  });
}

export default async function ProductsPage({ searchParams }: { searchParams: Promise<{ category?: string; subcategory?: string; q?: string }> }) {
  const { category, subcategory, q } = await searchParams;
  const { summaries: allProducts, categories } = await storeCatalog();

  // A header search takes over the whole page: ignore category/subcategory and show matches
  // across name, tagline and subcategory.
  if (q && q.trim()) {
    const needle = q.trim().toLowerCase();
    const matches = allProducts.filter((p) =>
      p.name.toLowerCase().includes(needle) || p.tagline.toLowerCase().includes(needle) || (p.subcategory ?? "").toLowerCase().includes(needle)
    );
    return (
      <div className="mx-auto max-w-7xl px-5 py-14">
        <p className="eyebrow">Search</p>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight md:text-5xl">Results for &ldquo;{q}&rdquo;</h1>
        <p className="mt-3 max-w-xl text-muted">{matches.length} {matches.length === 1 ? "product" : "products"} found.</p>
        <div className="mt-8">
          {matches.length > 0 ? (
            <ProductListControls groups={[{ label: null, items: matches }]} />
          ) : (
            <div className="card mt-2 p-8 text-center text-muted">
              No products matched that search. <Link href="/products" className="font-semibold text-electric">Browse all products →</Link>
            </div>
          )}
        </div>
      </div>
    );
  }

  const products = allProducts;
  const active = categories.find((c) => c.id === category);
  const groups = (active ? [active] : categories).map((c) => ({ ...c, items: products.filter((p) => p.category === c.id) }));

  // Within an active category, offer a second-level filter over its distinct subcategories.
  const subcats = active
    ? Array.from(new Set(products.filter((p) => p.category === active.id).map((p) => p.subcategory).filter((s): s is string => Boolean(s)))).sort()
    : [];
  const activeSub = active && subcategory && subcats.includes(subcategory) ? subcategory : undefined;

  const listed = active ? products.filter((p) => p.category === active.id) : products;
  const collection = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: active ? active.name : "All products",
    url: abs(active ? `/products?category=${active.id}` : "/products"),
    mainEntity: { "@type": "ItemList", numberOfItems: listed.length, itemListElement: listed.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: abs(`/products/${p.slug}`), name: p.name })) },
  };
  const crumbs = breadcrumbs([{ name: "Home", path: "/" }, { name: "Products", path: "/products" }, ...(active ? [{ name: active.name, path: `/products?category=${active.id}` }] : [])]);

  return (
    <div className="mx-auto max-w-7xl px-5 py-14">
      <script type="application/ld+json" dangerouslySetInnerHTML={ld(collection)} />
      <script type="application/ld+json" dangerouslySetInnerHTML={ld(crumbs)} />
      <p className="eyebrow">{active ? "Category" : "Catalogue"}</p>
      <h1 className="mt-3 text-3xl font-extrabold tracking-tight md:text-5xl">{active ? active.name : "All products"}</h1>
      <p className="mt-3 max-w-xl text-muted">{active ? active.blurb : "Configure any product to see your exact price — bulk discounts apply automatically."}</p>
      <div className="-mx-5 mt-8 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 [&>a]:shrink-0">
        <Link href="/products" className={`rounded-full border px-4 py-2 text-sm font-medium transition ${!active ? "border-navy bg-navy text-white" : "border-line bg-white hover:border-electric"}`}>All</Link>
        {categories.map((c) => (
          <Link key={c.id} href={`/products?category=${c.id}`} className={`rounded-full border px-4 py-2 text-sm font-medium transition ${active?.id === c.id ? "border-navy bg-navy text-white" : "border-line bg-white hover:border-electric"}`}>
            {c.name}
          </Link>
        ))}
      </div>
      {active && subcats.length > 0 && (
        <div className="-mx-5 mt-4 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 [&>a]:shrink-0">
          <Link href={`/products?category=${active.id}`} className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${!activeSub ? "border-electric bg-electric/10 text-electric" : "border-line bg-white text-muted hover:border-electric"}`}>All {active.name}</Link>
          {subcats.map((s) => (
            <Link key={s} href={`/products?category=${active.id}&subcategory=${encodeURIComponent(s)}`} className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${activeSub === s ? "border-electric bg-electric/10 text-electric" : "border-line bg-white text-muted hover:border-electric"}`}>
              {s}
            </Link>
          ))}
        </div>
      )}
      {groups.map((g) => {
        const items = active && activeSub ? g.items.filter((p) => p.subcategory === activeSub) : g.items;
        if (!items.length) return null;
        // When browsing a whole category with no subcategory filter, group its grid by subcategory for easier scanning.
        const bySub = active && !activeSub
          ? subcats.map((s) => ({ label: s, items: items.filter((p) => p.subcategory === s) })).filter((b) => b.items.length)
          : null;
        return (
          <section key={g.id} className="mt-14">
            {!active && (
              <div className="mb-6 flex items-baseline justify-between border-b border-line pb-3">
                <h2 className="text-xl font-bold tracking-tight">{g.name}</h2>
                <Link href={`/products?category=${g.id}`} className="text-sm font-semibold text-electric">View all {g.items.length} →</Link>
              </div>
            )}
            {active ? (
              <ProductListControls
                groups={
                  bySub && bySub.length > 1
                    ? bySub.map((b) => ({ label: b.label, items: b.items }))
                    : [{ label: null, items }]
                }
              />
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {items.slice(0, 6).map((p) => <ProductCard key={p.slug} product={p} />)}
              </div>
            )}
          </section>
        );
      })}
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

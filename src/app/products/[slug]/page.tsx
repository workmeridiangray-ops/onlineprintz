import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { PRODUCTS, categoryName, getProduct } from "@/lib/catalog";
import { Configurator } from "@/components/Configurator";
import { ProductArt } from "@/components/ProductArt";
import { ProductCard } from "@/components/ProductCard";

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = getProduct((await params).slug);
  return p ? { title: p.name, description: p.tagline } : {};
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const product = getProduct((await params).slug);
  if (!product) notFound();
  const related = PRODUCTS.filter((p) => p.category === product.category && p.slug !== product.slug).slice(0, 3);

  return (
    <div className="mx-auto max-w-7xl px-5 py-10">
      <nav className="text-sm text-muted">
        <Link href="/products" className="hover:text-electric">Products</Link> /{" "}
        <Link href={`/products?category=${product.category}`} className="hover:text-electric">{categoryName(product.category)}</Link> /{" "}
        <span className="text-navy">{product.name}</span>
      </nav>

      <div className="mt-6 grid gap-10 lg:grid-cols-[380px_1fr]">
        <div>
          <div className="card aspect-[4/3] overflow-hidden bg-gradient-to-br from-white to-[#e8f1fc] lg:aspect-square">
            <ProductArt art={product.art} slug={product.slug} />
          </div>
          <h1 className="mt-6 text-3xl font-extrabold tracking-tight">{product.name}</h1>
          <p className="mt-2 font-medium text-electric">{product.tagline}</p>
          <p className="mt-4 text-sm leading-relaxed text-muted">{product.description}</p>
        </div>
        <Configurator product={product} />
      </div>

      {related.length > 0 && (
        <section className="mt-20">
          <h2 className="text-xl font-bold">You might also need</h2>
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((p) => (
              <ProductCard key={p.slug} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { storeCatalog } from "@/lib/server/store";
import { Configurator } from "@/components/Configurator";
import { ProductCard } from "@/components/ProductCard";
import { ProductGallery } from "@/components/ProductGallery";
import { ProductReviews } from "@/components/ProductReviews";
import { ProductDetails } from "@/components/ProductDetails";
import { IconFileCheck, IconReceipt, IconTruck } from "@/components/Icons";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const { products } = await storeCatalog();
  const p = products.find((x) => x.slug === slug);
  return p ? { title: p.name, description: p.tagline } : {};
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { products, summaries, categories, settings } = await storeCatalog();
  const product = products.find((p) => p.slug === slug);
  if (!product) notFound();
  const cat = categories.find((c) => c.id === product.category);
  const related = summaries.filter((p) => p.category === product.category && p.slug !== product.slug).slice(0, 3);

  return (
    <div className="mx-auto max-w-7xl px-5 py-10">
      <nav className="text-sm text-muted">
        <Link href="/products" className="hover:text-electric">Products</Link> <span className="mx-1 text-silver">/</span>
        <Link href={`/products?category=${product.category}`} className="hover:text-electric">{cat?.name}</Link> <span className="mx-1 text-silver">/</span>
        <span className="text-navy">{product.name}</span>
      </nav>

      <div className="mt-6 grid gap-10 lg:grid-cols-[400px_1fr]">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <ProductGallery product={product} />
          <h1 className="mt-7 text-3xl font-extrabold tracking-tight">{product.name}</h1>
          <p className="mt-2 font-medium text-electric">{product.tagline}</p>
          <p className="mt-4 text-sm leading-relaxed text-muted">{product.description}</p>
          <ul className="mt-6 space-y-3 text-sm">
            <li className="flex items-center gap-3"><IconFileCheck className="h-5 w-5 text-electric" /> Free file check by a print specialist</li>
            <li className="flex items-center gap-3"><IconTruck className="h-5 w-5 text-electric" /> Dispatch in {product.dispatchDays}</li>
            <li className="flex items-center gap-3"><IconReceipt className="h-5 w-5 text-electric" /> {settings.gstRegistered ? `GST invoice · HSN ${product.hsn}` : "Invoice with every order"}</li>
          </ul>
        </div>
        <Configurator product={product} />
      </div>

      <ProductDetails product={product} />

      {related.length > 0 && (
        <section className="mt-24">
          <p className="eyebrow">Pairs well with</p>
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight">You might also need</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((p) => <ProductCard key={p.slug} product={p} />)}
          </div>
        </section>
      )}

      <ProductReviews slug={product.slug} />
    </div>
  );
}

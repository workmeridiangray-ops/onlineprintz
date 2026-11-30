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
import { inr } from "@/lib/pricing";
import { mediaUrl } from "@/lib/media";
import { SITE_URL } from "@/lib/server/email";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const { products, summaries } = await storeCatalog();
  const p = products.find((x) => x.slug === slug);
  if (!p) return {};
  const s = summaries.find((x) => x.slug === slug);
  const priceBit = s?.fromPrice != null ? ` — from ${inr(s.fromPrice)}` : "";

  // Soft binding, perfect binding etc. are options *inside* this one product, so a search for
  // "soft binding" or "spiral binding" only ever lands here — spell out each binding's own
  // per-copy charge (not the total book cost) so the search snippet shows a real, specific price
  // instead of a generic "from" figure that doesn't match what the searcher typed.
  if (p.slug === "print-on-demand-books") {
    const bindingPricing = (p.pricing as { binding?: Record<string, Record<string, number>> }).binding;
    const bindingNames: Record<string, string> = {
      perfect: "Perfect binding", soft: "Soft binding", spiral: "Spiral binding",
      wireo: "Wire-O binding", hardcase: "Hard case binding", rexin: "Rexin binding",
    };
    if (bindingPricing) {
      const perBinding = Object.entries(bindingNames).map(([id, label]) => {
        const prices = Object.values(bindingPricing).map((bySize) => bySize[id]).filter((n): n is number => n != null);
        if (!prices.length) return null;
        const min = Math.min(...prices);
        return min > 0 ? `${label} ${inr(min)}/copy` : `${label} included`;
      }).filter(Boolean);
      return {
        title: `Book Printing — Soft Binding, Perfect Binding, Spiral & More${priceBit}`,
        description: `Self-publish single copies or bulk runs. Binding charge only — printing is separate: ${perBinding.join(" · ")}. ${p.tagline}`,
        alternates: { canonical: `/products/${p.slug}` },
      };
    }
  }

  return {
    title: `${p.name}${priceBit}`,
    description: `${p.tagline}${priceBit ? ` — pricing starts at ${inr(s!.fromPrice!)}.` : ""} ${p.description}`.trim(),
    alternates: { canonical: `/products/${p.slug}` },
    openGraph: {
      type: "website",
      title: `${p.name}${priceBit}`,
      description: p.tagline,
      images: p.images?.[0] ? [{ url: mediaUrl(p.images[0]) }] : undefined,
    },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { products, summaries, categories, settings } = await storeCatalog();
  const product = products.find((p) => p.slug === slug);
  if (!product) notFound();
  const cat = categories.find((c) => c.id === product.category);
  const related = summaries.filter((p) => p.category === product.category && p.slug !== product.slug).slice(0, 3);
  const summary = summaries.find((s) => s.slug === product.slug);

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.tagline,
    image: (product.images ?? []).map((k) => mediaUrl(k)).map((u) => (u.startsWith("http") ? u : `${SITE_URL}${u}`)),
    category: cat?.name,
    url: `${SITE_URL}/products/${product.slug}`,
    ...(summary?.fromPrice != null
      ? {
          offers: {
            "@type": "Offer",
            priceCurrency: "INR",
            price: summary.fromPrice.toFixed(2),
            availability: "https://schema.org/InStock",
            url: `${SITE_URL}/products/${product.slug}`,
          },
        }
      : {}),
  };

  return (
    <div className="mx-auto max-w-7xl px-5 py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }} />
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

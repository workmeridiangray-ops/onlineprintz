import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { storeCatalog } from "@/lib/server/store";
import { GuideProduct } from "@/components/GuideProduct";
import { Configurator } from "@/components/Configurator";
import { ProductCard } from "@/components/ProductCard";
import { ProductGallery } from "@/components/ProductGallery";
import { ProductReviews } from "@/components/ProductReviews";
import { ProductDetails } from "@/components/ProductDetails";
import { IconFileCheck, IconReceipt, IconTruck } from "@/components/Icons";
import { inr } from "@/lib/pricing";
import { mediaUrl } from "@/lib/media";
import { SITE_URL } from "@/lib/server/email";
import { approvedReviews } from "@/lib/server/reviews";
import { postsForProduct } from "@/lib/blog";
import { abs, breadcrumbs, faqPage, ld, ogImage, ORG_ID, pageMeta, SITE_NAME } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const { products, summaries } = await storeCatalog();
  const p = products.find((x) => x.slug === slug);
  if (!p) return {};
  const s = summaries.find((x) => x.slug === slug);
  if (p.pricing.model === "guide") {
    const names = p.pricing.types.map((t) => t.name).filter((n) => n !== "Standard").slice(0, 5).join(", ").toLowerCase();
    return pageMeta({
      title: `${p.name}: types and guide prices`,
      description: `${p.description}${names ? ` Types: ${names}.` : ""}${s?.fromPrice != null ? ` Guide price from ${inr(s.fromPrice)} each.` : ""}`,
      path: `/products/${p.slug}`,
      image: p.images?.[0] ? mediaUrl(p.images[0]) : undefined,
    });
  }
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
      return pageMeta({ title: `Book Printing — Soft Binding, Perfect Binding, Spiral & More${priceBit}`, description: `Self-publish single copies or bulk runs. Binding charge only — printing is separate: ${perBinding.join(" · ")}. ${p.tagline}`, path: `/products/${p.slug}`, image: p.images?.[0] ? mediaUrl(p.images[0]) : undefined });
    }
  }

  const from = s?.fromPrice != null ? `${p.name} from ${inr(s.fromPrice)} for ${s.fromQty.toLocaleString("en-IN")} ${s.unitWord}. ` : "";
  return pageMeta({
    title: `${p.name}${priceBit}`,
    description: `${from}${p.description}`,
    path: `/products/${p.slug}`,
    kicker: s?.fromPrice != null ? `From ${inr(s.fromPrice)}` : undefined,
    image: p.images?.[0] ? mediaUrl(p.images[0]) : undefined,
  });
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { products, summaries, categories, settings } = await storeCatalog();
  const product = products.find((p) => p.slug === slug);
  if (!product) notFound();
  const cat = categories.find((c) => c.id === product.category);
  if (product.pricing.model === "guide")
    return <GuideProduct product={product} types={product.pricing.types} category={cat} gst={settings.gstRegistered} related={summaries.filter((p) => p.subcategory === product.subcategory && p.category === product.category && p.slug !== product.slug).slice(0, 3)} />;
  const related = summaries.filter((p) => p.category === product.category && p.slug !== product.slug).slice(0, 3);
  const summary = summaries.find((s) => s.slug === product.slug);

  const reviews = await approvedReviews(product.slug).catch(() => ({ rows: [], average: 0, count: 0 }));
  const guides = postsForProduct(product.slug).slice(0, 6);
  const unplain = product.category !== "ready" && product.category !== "ready-to-buy";
  const unit = product.pricing.model === "book" ? (product.moq === 1 ? "copy" : "copies") : "pieces";
  const faqs = [
    { q: `What is the minimum order for ${product.name}?`, a: `The minimum order for ${product.name} is ${product.moq.toLocaleString("en-IN")} ${unit}. Pick your options and quantity on this page to see the exact price before you order.` },
    { q: `How long does ${product.name} take to arrive?`, a: `${product.name} is dispatched in ${product.dispatchDays} after your artwork is approved. After dispatch, metro cities usually receive orders in 2 to 4 working days and the rest of India in 4 to 7 working days.` },
    ...(unplain ? [{ q: "Will someone check my artwork before printing?", a: "Yes. A print specialist checks every file for free before it is printed and contacts you if anything needs fixing, such as low resolution, missing bleed or text too close to the edge." }] : []),
    { q: "Do I get an invoice for my business?", a: settings.gstRegistered ? "Yes. Every order comes with an invoice, and you get a GST invoice when you add your GSTIN at checkout, so a registered business can claim input tax credit." : "Yes. Every order comes with an invoice that you can use for your business records." },
    { q: `Can I order ${product.name} from outside India?`, a: "Yes. Online checkout delivers within India, and buyers in Europe and other countries can order through the international quote form. The quote includes printing and shipping to your country; import duties and taxes are paid by the receiver unless agreed otherwise." },
  ];

  const days = product.dispatchDays.match(/\d+/g)?.map(Number).slice(0, 2);
  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${SITE_URL}/products/${product.slug}#product`,
    name: product.name,
    description: `${product.tagline}. ${product.description}`,
    sku: product.slug,
    brand: { "@type": "Brand", name: SITE_NAME },
    image: product.images?.length
      ? product.images.map((k) => mediaUrl(k)).map((u) => (u.startsWith("http") ? u : `${SITE_URL}${u}`))
      : [ogImage(product.name, SITE_NAME)],
    category: cat?.name,
    url: `${SITE_URL}/products/${product.slug}`,
    ...(reviews.count > 0
      ? {
          aggregateRating: { "@type": "AggregateRating", ratingValue: reviews.average, reviewCount: reviews.count, bestRating: 5, worstRating: 1 },
          review: reviews.rows.slice(0, 5).map((r) => ({
            "@type": "Review",
            author: { "@type": "Person", name: r.name },
            datePublished: new Date(r.createdAt).toISOString().slice(0, 10),
            reviewRating: { "@type": "Rating", ratingValue: r.rating, bestRating: 5 },
            reviewBody: r.comment,
          })),
        }
      : {}),
    ...(summary?.fromPrice != null
      ? {
          offers: {
            "@type": "Offer",
            priceCurrency: "INR",
            price: summary.fromPrice.toFixed(2),
            eligibleQuantity: { "@type": "QuantitativeValue", minValue: summary.fromQty, unitText: summary.unitWord },
            availability: "https://schema.org/InStock",
            itemCondition: "https://schema.org/NewCondition",
            url: `${SITE_URL}/products/${product.slug}`,
            seller: { "@id": ORG_ID },
            shippingDetails: {
              "@type": "OfferShippingDetails",
              shippingDestination: { "@type": "DefinedRegion", addressCountry: "IN" },
              ...(days?.length === 2 ? { deliveryTime: { "@type": "ShippingDeliveryTime", handlingTime: { "@type": "QuantitativeValue", minValue: days[0], maxValue: days[1], unitCode: "DAY" }, transitTime: { "@type": "QuantitativeValue", minValue: 2, maxValue: 7, unitCode: "DAY" } } } : {}),
              shippingRate: { "@type": "MonetaryAmount", value: summary.fromPrice >= settings.freeShippingAbove ? 0 : settings.flatShipping, currency: "INR" },
            },
            hasMerchantReturnPolicy: {
              "@type": "MerchantReturnPolicy",
              applicableCountry: "IN",
              returnPolicyCategory: "https://schema.org/MerchantReturnNotPermitted",
              url: abs("/refund-policy"),
            },
          },
        }
      : {}),
  };
  const crumbs = breadcrumbs([
    { name: "Home", path: "/" },
    { name: "Products", path: "/products" },
    ...(cat ? [{ name: cat.name, path: `/products?category=${cat.id}` }] : []),
    { name: product.name, path: `/products/${product.slug}` },
  ]);

  return (
    <div className="mx-auto max-w-7xl px-5 py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={ld(productJsonLd)} />
      <script type="application/ld+json" dangerouslySetInnerHTML={ld(crumbs)} />
      <script type="application/ld+json" dangerouslySetInnerHTML={ld(faqPage(faqs))} />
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

      <section className="mt-16 max-w-3xl">
        <h2 className="text-2xl font-extrabold tracking-tight">Questions about {product.name}</h2>
        <div className="mt-5 divide-y divide-line rounded-2xl border border-line bg-white">
          {faqs.map((f) => (
            <details key={f.q} className="p-5">
              <summary className="cursor-pointer font-semibold text-navy"><h3 className="inline">{f.q}</h3></summary>
              <p className="mt-3 text-sm leading-relaxed text-muted">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {guides.length > 0 && (
        <section className="mt-16">
          <h2 className="text-2xl font-extrabold tracking-tight">Guides that use {product.name}</h2>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2">
            {guides.map((g) => (
              <li key={g.slug}><Link href={`/blog/${g.slug}`} className="font-semibold text-electric hover:underline">{g.title}</Link></li>
            ))}
          </ul>
        </section>
      )}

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

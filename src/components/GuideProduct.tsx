import Link from "next/link";
import { guideFrom, inr } from "@/lib/pricing";
import { abs, breadcrumbs, faqPage, ld, ogImage, SITE_NAME } from "@/lib/seo";
import { mediaUrl } from "@/lib/media";
import type { Category, GuideType, Product, ProductSummary } from "@/lib/types";
import { GuideConfigurator } from "./GuideConfigurator";
import { ProductCard } from "./ProductCard";
import { ProductGallery } from "./ProductGallery";

/** Product page for made-to-order items: questions, then the price and a quote request. */
export function GuideProduct({ product: p, types, category: cat, gst, related }: { product: Product; types: GuideType[]; category?: Category; gst: boolean; related: ProductSummary[] }) {
  const from = guideFrom(types);
  const named = types.map((t) => t.name).filter((n) => n !== "Standard");
  const faqs = [
    { q: `How much do ${p.name} cost?`, a: `${from != null ? `Prices start at ${inr(from)} each${gst ? " before GST" : ""}, depending on what you choose. ` : ""}Answer the questions on this page to see an estimate for your quantity. Shipping${gst ? ", GST" : ""} and any special size or printing are added in your quote, which we send within one working day.` },
    ...(named.length > 1 ? [{ q: `Which types of ${p.name} can I ask for?`, a: `${named.slice(0, 15).join("; ")}${named.length > 15 ? `, and ${named.length - 15} more listed on this page` : ""}. If you need something else, describe it in your request.` }] : []),
    { q: "How do I order?", a: "Answer the questions, check the estimate and send your request. When the quote arrives by email you can accept it, pay and upload your artwork online." },
    { q: "Can you ship outside India?", a: "Yes. Choose your country in the request and the quote will include shipping. Import duties and taxes are paid by the receiver unless the quote says otherwise." },
  ];
  const product = {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${abs(`/products/${p.slug}`)}#product`,
    name: p.name,
    description: p.description,
    sku: p.slug,
    brand: { "@type": "Brand", name: SITE_NAME },
    image: p.images?.length ? p.images.map((k) => abs(mediaUrl(k))) : [ogImage(p.name, SITE_NAME)],
    category: cat?.name,
    url: abs(`/products/${p.slug}`),
  };
  const crumbs = breadcrumbs([{ name: "Home", path: "/" }, { name: "Products", path: "/products" }, ...(cat ? [{ name: cat.name, path: `/products?category=${cat.id}` }] : []), { name: p.name, path: `/products/${p.slug}` }]);
  return (
    <div className="mx-auto max-w-7xl px-5 py-10">
      {[product, crumbs, faqPage(faqs)].map((d, i) => <script key={i} type="application/ld+json" dangerouslySetInnerHTML={ld(d)} />)}
      <nav className="text-sm text-muted">
        <Link href="/products" className="hover:text-electric">Products</Link> <span className="mx-1 text-silver">/</span>
        <Link href={`/products?category=${p.category}`} className="hover:text-electric">{cat?.name}</Link> <span className="mx-1 text-silver">/</span>
        <span className="text-navy">{p.name}</span>
      </nav>

      <div className="mt-6 grid gap-10 lg:grid-cols-[400px_1fr]">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <ProductGallery product={p} />
          <h1 className="mt-7 text-3xl font-extrabold tracking-tight">{p.name}</h1>
          <p className="mt-2 font-medium text-electric">{p.tagline}</p>
          <p className="mt-4 text-sm leading-relaxed text-muted">{p.description}</p>
        </div>
        <GuideConfigurator product={p} types={types} />
      </div>

      <section className="mt-16 max-w-3xl">
        <h2 className="text-2xl font-extrabold tracking-tight">Questions about {p.name}</h2>
        <div className="mt-5 divide-y divide-line rounded-2xl border border-line bg-white">
          {faqs.map((f) => (
            <details key={f.q} className="p-5">
              <summary className="cursor-pointer font-semibold text-navy"><h3 className="inline">{f.q}</h3></summary>
              <p className="mt-3 text-sm leading-relaxed text-muted">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="text-2xl font-extrabold tracking-tight">You might also need</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{related.map((r) => <ProductCard key={r.slug} product={r} />)}</div>
        </section>
      )}
    </div>
  );
}

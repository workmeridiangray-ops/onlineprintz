import type { Metadata } from "next";
import { abs, ld, ORG_ID, pageMeta } from "@/lib/seo";
import Link from "next/link";
import { storeCatalog } from "@/lib/server/store";

export const metadata: Metadata = pageMeta({
  title: "About us",
  description: "Online Printz prints packaging, labels, stationery, marketing print and books for businesses, brands and authors, priced instantly and checked by hand.",
  path: "/about",
});

export default async function AboutPage() {
  const { settings, summaries, categories } = await storeCatalog();
  return (
    <div className="mx-auto max-w-4xl px-5 py-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={ld({ "@context": "https://schema.org", "@type": "AboutPage", url: abs("/about"), name: "About Online Printz", mainEntity: { "@id": ORG_ID } })} />
      <p className="eyebrow">About us</p>
      <h1 className="mt-3 text-4xl font-extrabold tracking-tight md:text-5xl">Printing that&apos;s easy to order and built to look sharp</h1>
      <div className="mt-8 space-y-5 text-lg leading-relaxed text-muted">
        <p>
          {settings.storeName} prints for businesses, brands and authors from {settings.city}, India. We make it simple to order the things a business prints every
          week, such as packaging, labels, business cards and flyers, as well as the projects that need more care, like books, catalogues and premium boxes.
        </p>
        <p>
          {summaries.filter((p) => !p.guide).length} of our {summaries.length} products have their price built in: choose the size, material, finish and quantity, and you see the exact amount before you
          pay, with bulk discounts applied automatically. Every file is checked by a person before it prints, and every order comes with an invoice.
        </p>
        <p>
          For large runs, custom sizes, special finishes or orders from outside India, our team prepares a tailored quote within one working day.
        </p>
      </div>
      <div className="mt-12 grid gap-4 sm:grid-cols-3">
        {[[`${summaries.length}+`, "products to choose from"], [`${categories.length}`, "product ranges"], ["1 working day", "to reply to quote requests"]].map(([a, b]) => (
          <div key={b} className="card p-6">
            <div className="text-2xl font-extrabold">{a}</div>
            <div className="mt-1 text-sm text-muted">{b}</div>
          </div>
        ))}
      </div>
      <div className="mt-12 flex flex-wrap gap-3">
        <Link href="/products" className="btn-primary">Browse products</Link>
        <Link href="/contact" className="btn-ghost">Contact us</Link>
      </div>
    </div>
  );
}

import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Page not found", robots: { index: false, follow: true } };

export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-5 py-24 text-center">
      <p className="eyebrow">404</p>
      <h1 className="mt-3 text-4xl font-extrabold tracking-tight">We couldn&apos;t find that page</h1>
      <p className="mt-4 text-lg text-muted">It may have moved. Search the products or start from one of these pages.</p>
      <form action="/products" className="mx-auto mt-8 flex max-w-md gap-2">
        <input name="q" placeholder="Search products, e.g. paper bags" className="flex-1 rounded-xl border border-line px-4 py-3" aria-label="Search products" />
        <button className="btn-primary">Search</button>
      </form>
      <div className="mt-8 flex flex-wrap justify-center gap-3 text-sm">
        <Link href="/" className="btn-ghost">Home</Link>
        <Link href="/products" className="btn-ghost">All products</Link>
        <Link href="/blog" className="btn-ghost">Guides</Link>
        <Link href="/quote" className="btn-ghost">Get a quote</Link>
      </div>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { POSTS } from "@/lib/blog";

export const metadata: Metadata = {
  title: "Print guides for businesses — packaging, labels, books and more",
  description: "Practical guides on packaging costs, print-ready files, GST invoices, sticker materials, book binding and ordering print from India.",
  alternates: { canonical: "/blog" },
};

const fmt = (d: string) => new Date(`${d}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

export default function BlogIndex() {
  const posts = [...POSTS].sort((a, b) => b.date.localeCompare(a.date));
  return (
    <div className="mx-auto max-w-7xl px-5 py-16">
      <p className="eyebrow">Guides</p>
      <h1 className="mt-3 text-4xl font-extrabold tracking-tight md:text-5xl">Print smarter</h1>
      <p className="mt-4 max-w-2xl text-lg text-muted">Plain-English guides for businesses, brands and authors: what drives the price, how to prepare files, and how to order with confidence.</p>
      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((p) => (
          <Link key={p.slug} href={`/blog/${p.slug}`} className="card group flex flex-col p-6 transition hover:-translate-y-0.5 hover:shadow-lg">
            <span className="text-xs font-semibold uppercase tracking-wide text-electric">{p.category}</span>
            <h2 className="mt-3 text-lg font-bold leading-snug group-hover:text-electric">{p.title}</h2>
            <p className="mt-2 flex-1 text-sm text-muted">{p.description}</p>
            <span className="mt-5 text-xs text-muted">{fmt(p.date)}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}

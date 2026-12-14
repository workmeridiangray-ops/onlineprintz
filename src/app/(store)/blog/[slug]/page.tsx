import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { allPosts, getPost, slugify } from "@/lib/blog";
import { BlogBody } from "@/components/BlogBody";
import { SITE_URL } from "@/lib/server/email";

export function generateStaticParams() {
  return allPosts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.description,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: { type: "article", title: post.title, description: post.description, publishedTime: post.date },
  };
}

const fmt = (d: string) => new Date(`${d}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();
  const others = allPosts().filter((p) => p.slug !== post.slug);
  const sameIndustry = post.industry !== "General" ? others.filter((p) => p.industry === post.industry) : [];
  const sameTopic = others.filter((p) => p.category === post.category && !sameIndustry.includes(p));
  const more = [...sameIndustry, ...sameTopic, ...others].filter((p, i, a) => a.indexOf(p) === i).slice(0, 5);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    mainEntityOfPage: `${SITE_URL}/blog/${post.slug}`,
    publisher: { "@type": "Organization", name: "Online Printz" },
  };
  return (
    <article className="mx-auto max-w-3xl px-5 py-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <nav className="text-sm text-muted">
        <Link href="/blog" className="hover:text-electric">Guides</Link> /{" "}
        {post.industry !== "General" ? (
          <Link href={`/blog?industry=${slugify(post.industry)}`} className="hover:text-electric">{post.industry}</Link>
        ) : (
          <Link href={`/blog?topic=${slugify(post.category)}`} className="hover:text-electric">{post.category}</Link>
        )}
      </nav>
      <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight md:text-5xl">{post.title}</h1>
      <p className="mt-4 text-lg text-muted">{post.description}</p>
      <p className="mt-4 text-sm text-muted">{fmt(post.date)} · {post.market} · For {post.audience.charAt(0).toLowerCase() + post.audience.slice(1)}</p>
      <div className="mt-10 border-t border-line pt-10">
        <BlogBody body={post.body} />
      </div>
      <div className="card mt-14 flex flex-wrap items-center justify-between gap-4 p-7">
        <div>
          <div className="font-bold">Ready to print?</div>
          <div className="text-sm text-muted">See live prices on every product, or get a tailored quote within one working day.</div>
        </div>
        <div className="flex gap-2">
          <Link href="/products" className="btn-ghost">Browse products</Link>
          <Link href="/quote" className="btn-primary">Get a quote</Link>
        </div>
      </div>
      <div className="mt-14">
        <h2 className="text-xl font-bold">Related guides</h2>
        <ul className="mt-4 space-y-3">
          {more.map((p) => (
            <li key={p.slug}><Link href={`/blog/${p.slug}`} className="font-semibold text-electric hover:underline">{p.title}</Link></li>
          ))}
        </ul>
      </div>
    </article>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getHub, hubList, hubProducts, type HubKind } from "@/lib/blog-hubs";
import { slugify } from "@/lib/blog";
import { storeCatalog } from "@/lib/server/store";
import { ProductCard } from "@/components/ProductCard";
import { SITE_URL } from "@/lib/server/email";
import { abs, breadcrumbs, clampDesc, fitTitle, ld, ogImage } from "@/lib/seo";

const KIND_LABEL: Record<HubKind, string> = { industry: "Industries", topic: "Topics", market: "Markets" };

export function hubMetadata(kind: HubKind, slug: string): Metadata {
  const hub = getHub(kind, slug);
  if (!hub) return {};
  const image = ogImage(hub.title, `${hub.posts.length} guides`);
  return {
    title: fitTitle(hub.title),
    description: clampDesc(hub.description),
    alternates: { canonical: `/blog/${kind}/${hub.slug}` },
    openGraph: { type: "website", title: hub.title, description: hub.description, url: `/blog/${kind}/${hub.slug}`, images: [{ url: image, width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image", title: hub.title, description: hub.description, images: [image] },
  };
}

export async function BlogHubPage({ kind, slug }: { kind: HubKind; slug: string }) {
  const hub = getHub(kind, slug);
  if (!hub) notFound();
  const { summaries } = await storeCatalog();
  const products = hubProducts(hub).map((s) => summaries.find((p) => p.slug === s)).filter((p): p is (typeof summaries)[number] => Boolean(p));
  // Group by topic on industry and market hubs, by industry on topic hubs.
  const groupKey = (p: (typeof hub.posts)[number]) => (kind === "topic" ? (p.industry === "General" ? "General guides" : p.industry) : p.category);
  const groups = new Map<string, typeof hub.posts>();
  for (const p of hub.posts) groups.set(groupKey(p), [...(groups.get(groupKey(p)) ?? []), p]);
  const sorted = [...groups.entries()].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]));
  const path = `/blog/${kind}/${hub.slug}`;
  const others = hubList(kind).filter((h) => h.slug !== hub.slug);

  const collection = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${SITE_URL}${path}#page`,
    name: hub.title,
    description: hub.description,
    url: abs(path),
    isPartOf: { "@type": "Blog", "@id": `${SITE_URL}/blog#blog` },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: hub.posts.length,
      itemListElement: hub.posts.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: abs(`/blog/${p.slug}`), name: p.title })),
    },
  };

  return (
    <div className="mx-auto max-w-7xl px-5 py-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={ld(collection)} />
      <script type="application/ld+json" dangerouslySetInnerHTML={ld(breadcrumbs([{ name: "Home", path: "/" }, { name: "Guides", path: "/blog" }, { name: hub.name, path }]))} />
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <Link href="/blog" className="hover:text-electric">Guides</Link> / <span>{KIND_LABEL[kind]}</span>
      </nav>
      <h1 className="mt-4 max-w-4xl text-4xl font-extrabold tracking-tight md:text-5xl">{hub.title}</h1>
      <div className="mt-5 max-w-3xl space-y-3 text-lg leading-relaxed text-muted">
        {hub.intro.split(/\n\s*\n/).map((para, i) => <p key={i}>{para}</p>)}
      </div>
      <p className="mt-6 text-sm text-muted">{hub.posts.length} guides</p>

      {sorted.map(([label, posts]) => (
        <section key={label} className="mt-12">
          <h2 id={slugify(label)} className="scroll-mt-28 text-2xl font-extrabold tracking-tight">{label}</h2>
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((p) => (
              <Link key={p.slug} href={`/blog/${p.slug}`} className="card group flex flex-col p-6 transition hover:-translate-y-0.5 hover:shadow-lg">
                <h3 className="text-lg font-bold leading-snug group-hover:text-electric">{p.title}</h3>
                <p className="mt-2 flex-1 text-sm text-muted">{p.description}</p>
                <span className="mt-4 text-xs text-muted">{p.market}</span>
              </Link>
            ))}
          </div>
        </section>
      ))}

      {products.length > 0 && (
        <section className="mt-16">
          <h2 className="text-2xl font-extrabold tracking-tight">Products these guides recommend</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((p) => <ProductCard key={p.slug} product={p} />)}
          </div>
        </section>
      )}

      <div className="card mt-16 flex flex-wrap items-center justify-between gap-4 p-7">
        <div>
          <div className="font-bold">Need print for this?</div>
          <div className="text-sm text-muted">Order online for delivery in India, or get a quote for business and international orders.</div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/business" className="btn-ghost">For businesses</Link>
          <Link href="/international" className="btn-ghost">International</Link>
          <Link href="/quote" className="btn-primary">Get a quote</Link>
        </div>
      </div>

      <section className="mt-16">
        <h2 className="text-lg font-bold">More {KIND_LABEL[kind].toLowerCase()}</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {others.map((h) => (
            <Link key={h.slug} href={`/blog/${kind}/${h.slug}`} className="rounded-full border border-line bg-white px-3 py-1.5 text-xs font-medium text-muted hover:border-electric">{h.name}</Link>
          ))}
        </div>
      </section>
    </div>
  );
}

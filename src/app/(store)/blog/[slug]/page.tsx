import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { allPosts, getPost, marketHub, postParts, productLinks, slugify } from "@/lib/blog";
import { officialSources } from "@/lib/sources";
import { BlogBody } from "@/components/BlogBody";
import { ProductCard } from "@/components/ProductCard";
import { storeCatalog } from "@/lib/server/store";
import { SITE_URL } from "@/lib/server/email";
import { abs, breadcrumbs, clampDesc, faqPage, fitTitle, ld, LOGO_URL, ogImage, ORG_ID, plain, SITE_NAME } from "@/lib/seo";

export function generateStaticParams() {
  return allPosts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return {};
  const image = ogImage(post.title, post.industry !== "General" ? post.industry : post.category);
  return {
    title: fitTitle(post.title),
    description: clampDesc(post.description),
    alternates: { canonical: `/blog/${post.slug}` },
    authors: [{ name: `${SITE_NAME} guides team`, url: `${SITE_URL}/editorial-policy` }],
    keywords: [post.industry !== "General" ? post.industry : null, post.category, post.market, "printing", "packaging"].filter((x): x is string => Boolean(x)),
    openGraph: {
      type: "article",
      title: post.title,
      description: post.description,
      url: `/blog/${post.slug}`,
      publishedTime: post.date,
      modifiedTime: post.date,
      section: post.category,
      images: [{ url: image, width: 1200, height: 630, alt: post.title }],
    },
    twitter: { card: "summary_large_image", title: post.title, description: post.description, images: [image] },
  };
}

const fmt = (d: string) => new Date(`${d}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();
  const { lead, main, faqs, headings, words, minutes } = postParts(post);
  const sources = officialSources(`${post.title}\n${post.body}`);
  const { summaries } = await storeCatalog();
  const mentioned = productLinks(post).map((s) => summaries.find((p) => p.slug === s)).filter((p): p is (typeof summaries)[number] => Boolean(p)).slice(0, 3);

  const others = allPosts().filter((p) => p.slug !== post.slug);
  const sameIndustry = post.industry !== "General" ? others.filter((p) => p.industry === post.industry) : [];
  const sameTopic = others.filter((p) => p.category === post.category && !sameIndustry.includes(p));
  const more = [...sameIndustry, ...sameTopic, ...others].filter((p, i, a) => a.indexOf(p) === i).slice(0, 6);

  const industryHub = post.industry !== "General" ? { name: post.industry, path: `/blog/industry/${slugify(post.industry)}` } : null;
  const topicHub = { name: post.category, path: `/blog/topic/${slugify(post.category)}` };
  const market = marketHub(post.market);
  const marketHubLink = { name: market === post.category ? `${market} market guides` : `${market} guides`, path: `/blog/market/${slugify(market)}` };
  const crumb = industryHub ?? topicHub;
  const url = `${SITE_URL}/blog/${post.slug}`;

  const article = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    headline: post.title,
    description: post.description,
    image: ogImage(post.title, post.industry !== "General" ? post.industry : post.category),
    datePublished: post.date,
    dateModified: post.date,
    inLanguage: "en",
    wordCount: words,
    articleSection: post.category,
    ...(post.industry !== "General" ? { about: { "@type": "Thing", name: post.industry } } : {}),
    audience: { "@type": "BusinessAudience", audienceType: post.audience },
    ...(post.market !== "International" && post.market !== "India vs Europe" ? { spatialCoverage: { "@type": "Place", name: post.market } } : {}),
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    isPartOf: { "@type": "Blog", "@id": `${SITE_URL}/blog#blog`, name: `${SITE_NAME} guides`, url: `${SITE_URL}/blog` },
    author: { "@type": "Organization", "@id": ORG_ID, name: SITE_NAME, url: `${SITE_URL}/about` },
    publisher: { "@type": "Organization", "@id": ORG_ID, name: SITE_NAME, logo: { "@type": "ImageObject", url: LOGO_URL } },
    speakable: { "@type": "SpeakableSpecification", cssSelector: ["#quick-answer", "h1"] },
    ...(mentioned.length ? { mentions: mentioned.map((p) => ({ "@type": "Product", name: p.name, url: abs(`/products/${p.slug}`) })) } : {}),
    ...(sources.length ? { citation: sources.map((x) => ({ "@type": "CreativeWork", name: x.name, url: x.url })) } : {}),
    potentialAction: { "@type": "ReadAction", target: url },
    sourceOrganization: { "@id": ORG_ID },
    isAccessibleForFree: true,
    copyrightHolder: { "@id": ORG_ID },
    copyrightYear: Number(post.date.slice(0, 4)),
  };
  const crumbs = breadcrumbs([
    { name: "Home", path: "/" },
    { name: "Guides", path: "/blog" },
    crumb,
    { name: post.title, path: `/blog/${post.slug}` },
  ]);

  return (
    <article className="mx-auto max-w-3xl px-5 py-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={ld(article)} />
      <script type="application/ld+json" dangerouslySetInnerHTML={ld(crumbs)} />
      {faqs.length > 0 && <script type="application/ld+json" dangerouslySetInnerHTML={ld(faqPage(faqs.map((f) => ({ q: f.q, a: plain(f.a) }))))} />}

      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <Link href="/blog" className="hover:text-electric">Guides</Link> /{" "}
        <Link href={crumb.path} className="hover:text-electric">{crumb.name}</Link>
      </nav>
      <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight md:text-5xl">{post.title}</h1>
      <p className="mt-4 text-lg text-muted">{post.description}</p>
      <p className="mt-4 text-sm text-muted">
        By the <Link href="/editorial-policy" className="font-medium text-navy hover:text-electric">{SITE_NAME} guides team</Link> · <time dateTime={post.date}>{fmt(post.date)}</time> · {minutes} min read · {post.market}
      </p>

      {lead && (
        <div id="quick-answer" className="mt-8 rounded-2xl border border-electric/25 bg-electric/5 p-6">
          <p className="text-xs font-bold uppercase tracking-wider text-electric">In short</p>
          <div className="mt-2 text-[17px] leading-relaxed text-navy"><BlogBody body={lead} /></div>
        </div>
      )}

      {headings.length >= 3 && (
        <nav aria-label="On this page" className="mt-8 rounded-2xl border border-line p-6">
          <p className="text-sm font-bold">On this page</p>
          <ul className="mt-3 space-y-1.5 text-sm">
            {headings.map((h) => <li key={h.id}><a href={`#${h.id}`} className="text-electric hover:underline">{h.text.replace(/\*\*/g, "")}</a></li>)}
            {faqs.length > 0 && <li><a href="#frequently-asked-questions" className="text-electric hover:underline">Frequently asked questions</a></li>}
          </ul>
        </nav>
      )}

      <div className="mt-10 border-t border-line pt-10">
        <BlogBody body={main} />
      </div>

      {mentioned.length > 0 && (
        <section className="mt-14">
          <h2 className="text-xl font-bold">Products in this guide</h2>
          <div className="mt-5 grid gap-5 sm:grid-cols-3">
            {mentioned.map((p) => <ProductCard key={p.slug} product={p} />)}
          </div>
        </section>
      )}

      {faqs.length > 0 && (
        <section className="mt-14">
          <h2 id="frequently-asked-questions" className="scroll-mt-28 text-2xl font-extrabold tracking-tight">Frequently asked questions</h2>
          <div className="mt-5 divide-y divide-line rounded-2xl border border-line">
            {faqs.map((f) => (
              <details key={f.q} className="group p-5" open>
                <summary className="cursor-pointer list-none font-semibold text-navy"><h3 className="inline">{f.q}</h3></summary>
                <div className="mt-3 text-[16px]"><BlogBody body={f.a} /></div>
              </details>
            ))}
          </div>
        </section>
      )}

      <div className="card mt-14 flex flex-wrap items-center justify-between gap-4 p-7">
        <div>
          <div className="font-bold">Ready to print?</div>
          <div className="text-sm text-muted">See live prices on every product, or get a tailored quote within one working day.</div>
        </div>
        <div className="flex gap-2">
          <Link href="/products" className="btn-ghost">Browse products</Link>
          <Link href={market === "India" ? "/quote" : "/international"} className="btn-primary">Get a quote</Link>
        </div>
      </div>

      {sources.length > 0 && (
        <section className="mt-14">
          <h2 id="official-sources" className="text-xl font-bold">Check the official rules</h2>
          <ul className="mt-4 list-disc space-y-2 pl-6 text-[15px]">
            {sources.map((x) => <li key={x.url}><a href={x.url} target="_blank" rel="noopener" className="font-semibold text-electric hover:underline">{x.name}</a></li>)}
          </ul>
        </section>
      )}

      <aside className="mt-10 rounded-2xl bg-ice/60 p-6 text-sm text-muted">
        <p className="font-semibold text-navy">About this guide</p>
        <p className="mt-2">
          Written by the {SITE_NAME} guides team for {post.audience.charAt(0).toLowerCase() + post.audience.slice(1)}. Rules and requirements change, so
          confirm current labelling, packaging and import rules with the regulator, your customs broker or a compliance advisor. Read{" "}
          <Link href="/editorial-policy" className="text-electric hover:underline">how we write and check our guides</Link>.
        </p>
      </aside>

      <div className="mt-14">
        <h2 className="text-xl font-bold">Related guides</h2>
        <ul className="mt-4 space-y-3">
          {more.map((p) => (
            <li key={p.slug}><Link href={`/blog/${p.slug}`} className="font-semibold text-electric hover:underline">{p.title}</Link></li>
          ))}
        </ul>
        <p className="mt-6 flex flex-wrap gap-2 text-sm">
          {[industryHub, topicHub, marketHubLink].filter((h): h is { name: string; path: string } => Boolean(h)).map((h) => (
            <Link key={h.path} href={h.path} className="rounded-full border border-line px-3 py-1.5 font-medium hover:border-electric">More: {h.name}</Link>
          ))}
        </p>
      </div>
    </article>
  );
}

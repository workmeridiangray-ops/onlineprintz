import type { Metadata } from "next";
import Link from "next/link";
import { allPosts, industries, slugify, topics } from "@/lib/blog";

const PER_PAGE = 24;
type SP = Promise<{ industry?: string; topic?: string; page?: string }>;

export async function generateMetadata({ searchParams }: { searchParams: SP }): Promise<Metadata> {
  const { industry, topic, page } = await searchParams;
  const ind = industries().find((i) => i.slug === industry);
  const top = topics().find((t) => t.slug === topic);
  const label = ind ? `${ind.name} printing guides` : top ? `${top.name} — print guides` : "Print guides for businesses — packaging, labels, India vs Europe";
  const qs = ind ? `?industry=${ind.slug}` : top ? `?topic=${top.slug}` : "";
  return {
    title: page && page !== "1" ? `${label} (page ${page})` : label,
    description: ind
      ? `Printing and packaging guides for ${ind.name.toLowerCase()}: what to print, India and EU labelling rules, costs and sourcing from India.`
      : "Practical guides on printing and packaging for every industry: India vs Europe rules, cost comparisons, materials and ordering print from India.",
    alternates: { canonical: `/blog${qs}` },
  };
}

const fmt = (d: string) => new Date(`${d}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

export default async function BlogIndex({ searchParams }: { searchParams: SP }) {
  const { industry, topic, page } = await searchParams;
  const inds = industries();
  const tops = topics();
  const ind = inds.find((i) => i.slug === industry);
  const top = tops.find((t) => t.slug === topic);
  const filtered = allPosts().filter((p) => (!ind || slugify(p.industry) === ind.slug) && (!top || slugify(p.category) === top.slug));
  const pages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const current = Math.min(pages, Math.max(1, Number(page) || 1));
  const shown = filtered.slice((current - 1) * PER_PAGE, current * PER_PAGE);
  const base = ind ? `/blog?industry=${ind.slug}` : top ? `/blog?topic=${top.slug}` : "/blog";
  const pageHref = (n: number) => (n === 1 ? base : `${base}${base.includes("?") ? "&" : "?"}page=${n}`);
  const chip = (active: boolean) => `shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition ${active ? "border-navy bg-navy text-white" : "border-line bg-white text-muted hover:border-electric"}`;

  return (
    <div className="mx-auto max-w-7xl px-5 py-16">
      <p className="eyebrow">Guides</p>
      <h1 className="mt-3 text-4xl font-extrabold tracking-tight md:text-5xl">{ind ? `${ind.name}: printing guides` : top ? top.name : "Print smarter"}</h1>
      <p className="mt-4 max-w-2xl text-lg text-muted">
        {ind
          ? `What ${ind.name.toLowerCase()} print, the rules in India and Europe, what it costs and how to order.`
          : "Plain-English guides for every industry: what to print, India vs Europe rules, cost comparisons and how to order with confidence."}
      </p>

      {tops.length > 1 && (
        <div className="-mx-5 mt-8 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
          <Link href="/blog" className={chip(!ind && !top)}>All guides</Link>
          {tops.map((t) => <Link key={t.slug} href={`/blog?topic=${t.slug}`} className={chip(top?.slug === t.slug)}>{t.name} ({t.count})</Link>)}
        </div>
      )}
      {inds.length > 0 && (
        <details className="mt-4" open={Boolean(ind)}>
          <summary className="cursor-pointer text-sm font-semibold text-electric">Browse by industry ({inds.length})</summary>
          <div className="mt-3 flex flex-wrap gap-2">
            {inds.map((i) => <Link key={i.slug} href={`/blog?industry=${i.slug}`} className={chip(ind?.slug === i.slug)}>{i.name}</Link>)}
          </div>
        </details>
      )}

      <p className="mt-8 text-sm text-muted">{filtered.length} guides{pages > 1 ? ` · page ${current} of ${pages}` : ""}</p>
      <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((p) => (
          <Link key={p.slug} href={`/blog/${p.slug}`} className="card group flex flex-col p-6 transition hover:-translate-y-0.5 hover:shadow-lg">
            <span className="text-xs font-semibold uppercase tracking-wide text-electric">{p.industry !== "General" ? p.industry : p.category}</span>
            <h2 className="mt-3 text-lg font-bold leading-snug group-hover:text-electric">{p.title}</h2>
            <p className="mt-2 flex-1 text-sm text-muted">{p.description}</p>
            <span className="mt-5 text-xs text-muted">{fmt(p.date)} · {p.market}</span>
          </Link>
        ))}
      </div>

      {pages > 1 && (
        <nav className="mt-12 flex flex-wrap items-center justify-center gap-2" aria-label="Pages">
          {current > 1 && <Link href={pageHref(current - 1)} className="btn-ghost !py-2">← Newer</Link>}
          {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
            <Link key={n} href={pageHref(n)} className={`grid h-9 min-w-9 place-items-center rounded-lg px-2 text-sm font-semibold ${n === current ? "bg-navy text-white" : "text-navy hover:bg-electric/10"}`}>{n}</Link>
          ))}
          {current < pages && <Link href={pageHref(current + 1)} className="btn-ghost !py-2">Older →</Link>}
        </nav>
      )}
    </div>
  );
}

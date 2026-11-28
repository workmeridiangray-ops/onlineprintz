import Link from "next/link";

const LINKS = [
  ["/terms", "Terms & Conditions"],
  ["/privacy", "Privacy Policy"],
  ["/refund-policy", "Cancellation & Refund"],
  ["/shipping-policy", "Shipping Policy"],
] as const;

export function LegalPage({ title, updated, intro, children, current }: { title: string; updated: string; intro?: string; children: React.ReactNode; current: string }) {
  return (
    <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 lg:grid-cols-[220px_1fr]">
      <aside className="lg:sticky lg:top-32 lg:self-start">
        <p className="eyebrow">Policies</p>
        <nav className="mt-4 flex flex-wrap gap-2 lg:flex-col lg:gap-1">
          {LINKS.map(([href, label]) => (
            <Link
              key={href}
              href={href}
              className={`rounded-lg px-3 py-2 text-sm font-medium ${current === href ? "bg-electric/10 text-electric" : "text-muted hover:bg-ice hover:text-navy"}`}
            >
              {label}
            </Link>
          ))}
        </nav>
      </aside>
      <article className="legal min-w-0">
        <h1 className="text-4xl font-extrabold tracking-tight md:text-5xl">{title}</h1>
        <p className="mt-3 text-sm text-muted">Last updated {updated}</p>
        {intro && <p className="mt-6 text-lg leading-relaxed text-muted">{intro}</p>}
        <div className="mt-10 space-y-9 text-[15px] leading-relaxed text-navy/85 [&_h2]:mb-3 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-navy [&_li]:mt-1.5 [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-5 [&_a]:font-semibold [&_a]:text-electric [&_p+p]:mt-3">
          {children}
        </div>
      </article>
    </div>
  );
}

export const POLICY_UPDATED = "28 November 2026";

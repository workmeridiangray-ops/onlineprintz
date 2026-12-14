import type { Metadata } from "next";
import Link from "next/link";
import { storeCatalog } from "@/lib/server/store";
import { ProductCard } from "@/components/ProductCard";
import { IconChat, IconFileCheck, IconReceipt, IconSpark, IconTruck, IconShield } from "@/components/Icons";

export const metadata: Metadata = {
  title: "Printing for businesses — bulk pricing, GST invoices, repeat orders",
  description:
    "Bulk printing and packaging for brands, agencies, restaurants, clinics and publishers. Quantity discounts built into every price, GST tax invoices, reorders in one click and tailored quotes within one working day.",
  alternates: { canonical: "/business" },
};

const perks: [typeof IconSpark, string, string][] = [
  [IconSpark, "Bulk pricing built in", "Every product page shows the price for each quantity break, so you can see exactly where the per-piece cost drops before you order."],
  [IconReceipt, "GST tax invoices", "Add your GSTIN at checkout and get an HSN-coded tax invoice with CGST/SGST or IGST, ready for input credit."],
  [IconChat, "Quotes in one working day", "Custom sizes, special finishes, mixed SKUs or very large runs: send the brief and a print specialist replies within one working day."],
  [IconFileCheck, "Free file check and proofs", "Every file is checked by hand before it prints. For packaging, we share the dieline and a digital proof first."],
  [IconShield, "One account for the team", "Sign in with your work email to see past orders, download invoices and reorder the same job in one click."],
  [IconTruck, "Tracked delivery", "Orders ship with live tracking. Need several delivery addresses or a fixed delivery date? Mention it in your quote request."],
];

export default async function BusinessPage() {
  const { summaries } = await storeCatalog();
  const bulk = summaries.filter((p) => p.category === "b2b-bulk").slice(0, 6);

  return (
    <div>
      <section className="grain relative overflow-hidden bg-navy text-white">
        <div className="pointer-events-none absolute -right-40 -top-48 h-[520px] w-[520px] rounded-full bg-electric/35 blur-[130px]" />
        <div className="relative mx-auto max-w-5xl px-5 py-20 text-center md:py-24">
          <p className="tracking-brand text-[11px] font-semibold text-ocean">FOR BUSINESSES</p>
          <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight md:text-6xl">Your print partner for every run, from 50 pieces to 50,000.</h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-white/70">
            Packaging, labels, stationery and marketing print with transparent bulk pricing, GST invoices and a team that checks every file.
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <Link href="/quote" className="btn-primary !px-7 !py-3.5 !text-base">Request a bulk quote</Link>
            <Link href="/products?category=b2b-bulk" className="inline-flex items-center rounded-xl border border-white/20 px-7 py-3.5 font-semibold text-white transition hover:border-ocean hover:text-ocean">
              See bulk products
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-20">
        <p className="eyebrow">Why teams order here</p>
        <h2 className="mt-3 text-3xl font-extrabold tracking-tight md:text-4xl">Built for repeat business orders</h2>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {perks.map(([Icon, t, d]) => (
            <div key={t} className="card p-6">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-electric/10 text-electric ring-1 ring-electric/15"><Icon /></span>
              <h3 className="mt-4 font-bold">{t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{d}</p>
            </div>
          ))}
        </div>
      </section>

      {bulk.length > 0 && (
        <section className="mx-auto max-w-7xl px-5">
          <div className="mb-6 flex items-baseline justify-between border-b border-line pb-3">
            <h2 className="text-xl font-bold tracking-tight">Bulk pricing products</h2>
            <Link href="/products?category=b2b-bulk" className="text-sm font-semibold text-electric">View all →</Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {bulk.map((p) => <ProductCard key={p.slug} product={p} />)}
          </div>
        </section>
      )}

      <section className="mx-auto max-w-7xl px-5 py-20">
        <div className="grid gap-5 md:grid-cols-3">
          {[
            ["1", "Send the brief", "Product, size, quantity, finish and deadline. Attach your artwork or a reference."],
            ["2", "Get your quote", "A specialist replies within one working day with pricing, a timeline and any file advice."],
            ["3", "Approve and we print", "Approve the proof, pay online, and track the order to your door. Reorder any time from your account."],
          ].map(([n, t, d]) => (
            <div key={n} className="card p-6">
              <span className="brand-gradient grid h-9 w-9 place-items-center rounded-lg text-sm font-bold text-white">{n}</span>
              <h3 className="mt-4 font-bold">{t}</h3>
              <p className="mt-2 text-sm text-muted">{d}</p>
            </div>
          ))}
        </div>
        <div className="card mt-10 flex flex-wrap items-center justify-between gap-4 p-7">
          <div>
            <div className="font-bold">Ordering from outside India?</div>
            <div className="text-sm text-muted">We quote overseas orders with shipping included.</div>
          </div>
          <Link href="/international" className="btn-primary">International orders</Link>
        </div>
      </section>
    </div>
  );
}

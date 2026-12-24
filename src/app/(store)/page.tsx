import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { faqPage, ld, pageMeta } from "@/lib/seo";
import { storeCatalog } from "@/lib/server/store";
import { ProductCard } from "@/components/ProductCard";
import { ProductVisual } from "@/components/ProductVisual";
import { mediaUrl } from "@/lib/media";
import { IconFileCheck, IconReceipt, IconShield, IconTruck } from "@/components/Icons";
import type { ProductSummary } from "@/lib/types";

export const metadata: Metadata = pageMeta({
  title: "Online Printing in India: Stickers, Boxes, Cards | Online Printz",
  description: "Order stickers, labels, packaging, business cards, flyers and books online. See the exact price instantly, get every file checked, and delivery across India.",
  path: "/",
  absoluteTitle: true,
});

const faqs = [
  ["What file formats do you accept?", "Print-ready PDF is best. We also accept AI, CDR, PSD, EPS, TIFF, PNG and JPG at 300 DPI with 3 mm bleed. Every file is checked by our team before printing — if anything needs fixing, we tell you exactly what."],
  ["How is the price calculated?", "You see the exact price as you choose size, paper, finish and quantity. Bigger quantities unlock bulk discounts automatically. Any applicable taxes are shown clearly at checkout before you pay."],
  ["How long does delivery take?", "Each product shows its dispatch time. After dispatch, metro cities usually receive orders in 2–4 days and the rest of India in 4–7 days."],
  ["Will I get an invoice?", "Yes. Every order comes with a downloadable invoice listing each item — available from your order page and email."],
  ["Can I get a quote for a large or custom job?", "Yes — for bulk runs, special sizes, finishes or packaging, send us a quote request and we'll reply within one working day."],
  ["What if something is printed wrong?", "Email us within 7 days of delivery with your order number and photos of the issue. Our team reviews every case and decides the right fix — for example a reprint. Payments are non-refundable; see our Cancellation & Refund Policy."],
];

export default async function Home() {
  const { summaries: products, categories, settings } = await storeCatalog();
  const featured = products.filter((p) => p.featured).slice(0, 6);
  // Category tile: prefer a product that has a real photo, so tiles don't show the placeholder illustration.
  const firstOf = (cat: string) =>
    (products.find((p) => p.category === cat && p.images && p.images.length > 0) ?? products.find((p) => p.category === cat)) as ProductSummary | undefined;
  // Hero: real product photos (fall back to any photographed products if these change).
  const preferred = ["premium-paper-bags", "custom-paper-boxes", "flat-thank-you-cards", "holographic-stickers"];
  const withPhotos = products.filter((p) => p.images && p.images.length > 0);
  const heroShots = [
    ...preferred.map((slug) => withPhotos.find((p) => p.slug === slug)).filter((p): p is ProductSummary => Boolean(p)),
    ...withPhotos.filter((p) => !preferred.includes(p.slug)),
  ].slice(0, 4);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={ld(faqPage(faqs.map(([q, a]) => ({ q, a }))))} />
      {/* Hero */}
      <section className="grain relative overflow-hidden bg-navy text-white">
        <div className="pointer-events-none absolute -right-40 -top-48 h-[560px] w-[560px] rounded-full bg-electric/35 blur-[130px]" />
        <div className="pointer-events-none absolute -bottom-56 left-0 h-[440px] w-[440px] rounded-full bg-ocean/20 blur-[130px]" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 py-20 md:grid-cols-[1.1fr_0.9fr] md:py-28">
          <div>
            <p className="tracking-brand text-[11px] font-semibold text-ocean">PREMIUM PRINTING. MADE EASY.</p>
            <h1 className="mt-6 text-[2.6rem] font-extrabold leading-[1.04] tracking-tight md:text-[4.2rem]">
              Print that makes your brand look <span className="text-gradient">sharp.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/70">
              Stickers, labels, packaging, business cards and more — {products.length} products. See the exact price instantly on most of them, or get a quote for made-to-order items, delivered anywhere in India.
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <Link href="/products" className="btn-primary !px-7 !py-3.5 !text-base">Start an order</Link>
              <Link href="/quote" className="inline-flex items-center rounded-xl border border-white/20 px-7 py-3.5 font-semibold text-white transition hover:border-ocean hover:text-ocean">
                Get a bulk quote
              </Link>
            </div>
            <dl className="mt-14 grid max-w-lg grid-cols-3 gap-6 border-t border-white/10 pt-8">
              {[["Instant", "transparent pricing"], ["Hand-checked", "every file"], ["Pan-India", "tracked delivery"]].map(([a, b]) => (
                <div key={a}>
                  <dt className="text-lg font-bold">{a}</dt>
                  <dd className="text-[13px] text-white/55">{b}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="relative mx-auto grid w-full max-w-[500px] grid-cols-2 gap-4">
            <div className="pointer-events-none absolute -inset-6 rounded-[44px] bg-gradient-to-br from-white/12 to-white/0 ring-1 ring-white/10" />
            {heroShots.map((p, i) => (
              <Link
                key={p.slug}
                href={`/products/${p.slug}`}
                className={`group relative overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-white/10 ${i % 2 === 1 ? "translate-y-8" : ""}`}
              >
                <div className="aspect-[4/5] overflow-hidden">
                  <ProductVisual product={p} sizes="250px" priority={i < 2} className="transition duration-500 group-hover:scale-105" />
                </div>
                <span className="absolute inset-x-2 bottom-2 rounded-lg bg-navy/80 px-2.5 py-1.5 text-[12px] font-semibold text-white backdrop-blur">{p.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Trust strip */}
      <section className="relative z-10 mx-auto -mt-10 max-w-7xl px-5">
        <div className="card grid divide-y divide-line/70 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
          {[
            [IconFileCheck, "Free file check", "A specialist reviews every file before it prints"],
            settings.gstRegistered ? [IconReceipt, "GST invoice", "HSN-coded tax invoice for input credit"] : [IconReceipt, "Invoice included", "Downloadable invoice with every order"],
            [IconShield, "Secure payments", "UPI, cards & netbanking via Razorpay"],
            [IconTruck, "Tracked delivery", `Free above ₹${settings.freeShippingAbove.toLocaleString("en-IN")}, pan-India`],
          ].map(([Icon, t, d]) => {
            const I = Icon as typeof IconShield;
            return (
              <div key={t as string} className="flex items-start gap-4 p-6">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-electric/8 text-electric ring-1 ring-electric/15"><I /></span>
                <div>
                  <div className="text-sm font-bold">{t as string}</div>
                  <div className="mt-0.5 text-[13px] leading-snug text-muted">{d as string}</div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-5 pt-24">
        <div className="flex items-end justify-between gap-6">
          <div>
            <p className="eyebrow">Shop by category</p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight md:text-4xl">Everything your business prints</h2>
          </div>
          <Link href="/products" className="hidden text-sm font-semibold text-electric sm:block">View all products →</Link>
        </div>
        <div className="mt-10 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-6">
          {categories.map((c) => {
            const p = firstOf(c.id);
            return (
              <Link key={c.id} href={`/products?category=${c.id}`} className="group flex flex-col items-center text-center">
                <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-electric/[0.07] ring-1 ring-electric/10 transition group-hover:bg-electric/[0.12] group-hover:ring-electric/25">
                  <div className="absolute inset-[14%] overflow-hidden rounded-xl">
                    {c.image ? (
                      <Image src={mediaUrl(c.image)} alt={c.name} width={400} height={400} sizes="200px" className="h-full w-full rounded-xl object-cover transition duration-500 group-hover:scale-[1.05]" />
                    ) : p ? (
                      <ProductVisual product={p} sizes="200px" className="rounded-xl transition duration-500 group-hover:scale-[1.05]" />
                    ) : null}
                  </div>
                </div>
                <div className="mt-3 text-[13.5px] font-semibold tracking-tight text-navy group-hover:text-electric">{c.name}</div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Bestsellers */}
      {featured.length > 0 && (
        <section className="mx-auto max-w-7xl px-5 pt-24">
          <p className="eyebrow">Bestsellers</p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight md:text-4xl">Most ordered by businesses</h2>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((p) => <ProductCard key={p.slug} product={p} />)}
          </div>
        </section>
      )}

      {/* B2B band */}
      <section className="mx-auto max-w-7xl px-5 pt-24">
        <div className="grain relative overflow-hidden rounded-3xl bg-navy px-8 py-14 text-white md:px-14">
          <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-electric/40 blur-[100px]" />
          <div className="relative grid items-center gap-10 md:grid-cols-[1.3fr_1fr]">
            <div>
              <p className="tracking-brand text-[11px] font-semibold text-ocean">FOR TEAMS & BRANDS</p>
              <h2 className="mt-4 text-3xl font-extrabold tracking-tight md:text-4xl">Large runs, custom sizes, special finishes.</h2>
              <p className="mt-4 max-w-lg text-white/70">
                Packaging for a product launch, 10,000 flyers, foil-stamped cards or a catalogue — send us the brief and get a tailored quote within one working day.
              </p>
            </div>
            <div className="flex flex-col gap-3 md:items-end">
              <Link href="/quote" className="btn-primary !px-8 !py-4 !text-base">Request a quote</Link>
              <span className="text-sm text-white/55">Replies within 1 working day</span>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="mx-auto max-w-7xl px-5 pt-24">
        <p className="eyebrow text-center">How it works</p>
        <h2 className="mt-3 text-center text-3xl font-extrabold tracking-tight md:text-4xl">From idea to doorstep in three steps</h2>
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {[
            ["01", "Configure & see your price", "Pick size, paper, finish and quantity. The price updates live, with bulk discounts applied automatically."],
            ["02", "Upload artwork & pay", "Upload your print-ready file and pay securely by UPI, card or netbanking."],
            ["03", "We check, print & ship", "A specialist checks your file, we print it, and you get live tracking to your door."],
          ].map(([n, t, d]) => (
            <div key={n} className="card p-8">
              <div className="brand-gradient grid h-12 w-12 place-items-center rounded-xl text-sm font-bold text-white shadow-[0_10px_24px_-10px_rgba(8,127,245,0.7)]">{n}</div>
              <h3 className="mt-6 text-lg font-bold">{t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="mx-auto max-w-3xl px-5 pt-24">
        <p className="eyebrow text-center">FAQ</p>
        <h2 className="mt-3 text-center text-3xl font-extrabold tracking-tight md:text-4xl">Questions, answered</h2>
        <div className="card mt-10 divide-y divide-line/70">
          {faqs.map(([q, a]) => (
            <details key={q} className="group p-6">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 font-semibold">
                {q}
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-line text-electric transition group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-muted">{a}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}

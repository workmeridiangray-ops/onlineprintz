import Image from "next/image";
import Link from "next/link";
import { CATEGORIES, PRODUCTS } from "@/lib/catalog";
import { ProductCard } from "@/components/ProductCard";
import { ProductArt } from "@/components/ProductArt";

const categoryArt: Record<string, (typeof PRODUCTS)[number]["art"]> = {
  "business-cards": "card",
  "stickers-labels": "sticker",
  marketing: "flyer",
  stationery: "letter",
  books: "book",
  packaging: "box",
  signage: "banner",
};

const faqs = [
  ["What file formats do you accept?", "Print-ready PDF is best. We also accept AI, CDR, PSD, PNG and JPG at 300 DPI with 3 mm bleed. Our team checks every file before printing and contacts you if anything needs fixing."],
  ["How is the price calculated?", "You see the exact price as you choose size, paper, finish and quantity. Bigger quantities unlock bulk discounts automatically. Prices exclude GST, which is added at checkout and shown on your invoice."],
  ["How long does delivery take?", "Each product shows its dispatch time. After dispatch, metro cities usually receive orders in 2–4 days and the rest of India in 4–7 days via our courier partners."],
  ["Will I get a GST invoice?", "Yes. Every order gets a GST invoice with HSN codes. Add your GSTIN at checkout to claim input tax credit."],
  ["What if something is printed wrong?", "If there's a printing or finishing defect on our side, we reprint or refund. Report it within 7 days of delivery with a photo."],
];

export default function Home() {
  const featured = PRODUCTS.filter((p) => p.featured);
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-navy text-white">
        <div className="pointer-events-none absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full bg-electric/30 blur-[120px]" />
        <div className="pointer-events-none absolute -bottom-52 left-10 h-[420px] w-[420px] rounded-full bg-ocean/20 blur-[120px]" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 md:grid-cols-[1.1fr_0.9fr] md:py-28">
          <div>
            <p className="tracking-brand text-[11px] font-semibold text-ocean">PREMIUM PRINTING. MADE EASY.</p>
            <h1 className="mt-5 text-4xl font-extrabold leading-[1.05] tracking-tight md:text-6xl">
              Print that makes your brand look <span className="text-gradient">sharp.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg text-white/70">
              Business cards, stickers, packaging, books and banners. Pick your options, see your exact price instantly, and get it delivered anywhere in India.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/products" className="btn-primary !px-7 !py-3.5 !text-base">Start an order</Link>
              <Link href="/products/standard-business-cards" className="inline-flex items-center rounded-xl border border-white/20 px-7 py-3.5 font-semibold text-white transition hover:border-ocean hover:text-ocean">
                Business cards from ₹189
              </Link>
            </div>
            <dl className="mt-12 grid max-w-lg grid-cols-3 gap-6 border-t border-white/10 pt-8">
              {[["Instant", "pricing"], ["GST", "invoice"], ["Pan-India", "delivery"]].map(([a, b]) => (
                <div key={a}>
                  <dt className="text-xl font-bold">{a}</dt>
                  <dd className="text-sm text-white/60">{b}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="relative mx-auto aspect-square w-full max-w-[460px]">
            <div className="absolute inset-6 rounded-[40px] bg-gradient-to-br from-white/10 to-white/0 ring-1 ring-white/10" />
            <Image src="/brand/app-icon.png" alt="Online Printz" width={270} height={262} className="absolute left-1/2 top-1/2 w-[58%] -translate-x-1/2 -translate-y-1/2 drop-shadow-[0_30px_60px_rgba(8,127,245,0.45)]" priority />
            <div className="absolute -left-2 top-8 w-40 rotate-[-8deg] rounded-2xl bg-white p-2 shadow-2xl">
              <ProductArt art="card" slug="hero-card" />
            </div>
            <div className="absolute -right-2 bottom-6 w-40 rotate-[6deg] rounded-2xl bg-white p-2 shadow-2xl">
              <ProductArt art="box" slug="hero-box" />
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-5 pt-20">
        <div className="flex items-end justify-between">
          <div>
            <p className="tracking-brand text-[11px] font-semibold text-electric">SHOP BY CATEGORY</p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight">Everything your business prints</h2>
          </div>
          <Link href="/products" className="hidden text-sm font-semibold text-electric sm:block">View all →</Link>
        </div>
        <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-7">
          {CATEGORIES.map((c) => (
            <Link key={c.id} href={`/products?category=${c.id}`} className="card group p-3 text-center transition hover:border-electric/50">
              <div className="aspect-square rounded-xl bg-ice">
                <ProductArt art={categoryArt[c.id]} slug={`cat-${c.id}`} />
              </div>
              <div className="mt-3 text-sm font-semibold group-hover:text-electric">{c.name}</div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured */}
      <section className="mx-auto max-w-7xl px-5 pt-20">
        <p className="tracking-brand text-[11px] font-semibold text-electric">BESTSELLERS</p>
        <h2 className="mt-2 text-3xl font-extrabold tracking-tight">Most ordered this month</h2>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((p) => (
            <ProductCard key={p.slug} product={p} />
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="mx-auto max-w-7xl px-5 pt-24">
        <div className="card grid gap-10 overflow-hidden p-8 md:grid-cols-3 md:p-12">
          {[
            ["01", "Configure & see your price", "Pick size, paper, finish and quantity. The price updates live, with bulk discounts applied automatically."],
            ["02", "Upload artwork & pay", "Upload your print-ready file and pay securely by UPI, card or netbanking through Razorpay."],
            ["03", "We print & ship", "Our team checks your file, prints it, and ships it with live tracking to your door."],
          ].map(([n, t, d]) => (
            <div key={n}>
              <div className="brand-gradient grid h-12 w-12 place-items-center rounded-xl text-sm font-bold text-white">{n}</div>
              <h3 className="mt-5 text-lg font-bold">{t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="mx-auto max-w-3xl px-5 pt-24">
        <h2 className="text-center text-3xl font-extrabold tracking-tight">Questions, answered</h2>
        <div className="mt-8 divide-y divide-line rounded-2xl border border-line bg-white">
          {faqs.map(([q, a]) => (
            <details key={q} className="group p-5">
              <summary className="flex cursor-pointer list-none items-center justify-between font-semibold">
                {q}
                <span className="text-electric transition group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-muted">{a}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}

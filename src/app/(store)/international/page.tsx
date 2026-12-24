import type { Metadata } from "next";
import { breadcrumbs, faqPage, ld, pageMeta } from "@/lib/seo";
import Link from "next/link";
import { EnquiryForm } from "@/components/EnquiryForm";
import { IconChat, IconFileCheck, IconTruck } from "@/components/Icons";

export const metadata: Metadata = pageMeta({
  title: "Printing from India, shipped worldwide",
  description: "Order custom packaging, labels, stickers and books from India for delivery to the US, UK, UAE, Canada, Australia and more. Quotes include shipping.",
  path: "/international",
});

const faqs = [
  { q: "Can I order printing from India if I live abroad?", a: "Yes. Send us a quote request with your product, size, quantity and country. We reply within one working day with one price that covers printing and shipping, and you accept it online." },
  { q: "Which currency can I pay in?", a: "Quotes can be prepared in US dollars, euros, British pounds, UAE dirhams, Australian, Canadian, Singapore and New Zealand dollars, Saudi and Qatari riyals, Malaysian ringgit, South African rand or Indian rupees. You can pay by bank transfer, or online where that currency is available." },
  { q: "Who pays customs duty and import tax?", a: "The receiver pays the duties and import taxes set by their own customs office, unless your quote says otherwise." },
  { q: "Will I see a proof before you print?", a: "Yes. A person checks every file, and nothing is printed until your artwork is approved." },
  { q: "How are international orders shipped?", a: "Small orders go by international courier. Large runs can be handed to your freight forwarder in India." },
];

export default function InternationalPage() {
  return (
    <>
    <script type="application/ld+json" dangerouslySetInnerHTML={ld(faqPage(faqs))} />
    <script type="application/ld+json" dangerouslySetInnerHTML={ld(breadcrumbs([{ name: "Home", path: "/" }, { name: "International orders", path: "/international" }]))} />
    <div className="mx-auto grid max-w-6xl gap-12 px-5 py-16 lg:grid-cols-[0.9fr_1.1fr]">
      <div>
        <p className="eyebrow">International orders</p>
        <h1 className="mt-3 text-4xl font-extrabold tracking-tight md:text-5xl">Print in India, delivered to your country</h1>
        <p className="mt-4 text-lg leading-relaxed text-muted">
          Brands, publishers and agencies abroad order packaging, labels, books and marketing print from us. Online checkout is for Indian addresses for now, so
          overseas orders start with a quote: tell us what you need and where it goes, and we&apos;ll reply within one working day with the price, shipping and timeline. You can accept the quote online, then upload artwork and track the order from your own page.
        </p>
        <ul className="mt-10 space-y-6">
          {[
            [IconChat, "Quote with shipping included", "We price the print run and the courier or freight to your door, so you see the full price before you pay. Quotes can be in your own currency."],
            [IconFileCheck, "Proof before printing", "Every file is checked by hand, and you approve a digital proof before anything prints."],
            [IconTruck, "Courier or your forwarder", "Small orders go by international courier. Large runs can be handed to your freight forwarder in India."],
          ].map(([I, t, d]) => {
            const Icon = I as typeof IconChat;
            return (
              <li key={t as string} className="flex gap-4">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-electric/10 text-electric ring-1 ring-electric/15"><Icon /></span>
                <div><div className="font-bold">{t as string}</div><div className="text-sm text-muted">{d as string}</div></div>
              </li>
            );
          })}
        </ul>
        <p className="mt-10 text-sm text-muted">
          Customs duties and import taxes in your country are set by your local customs office and are paid by the receiver unless we agree otherwise in your quote.
          Browse the <Link href="/products" className="font-semibold text-electric">full catalogue</Link> to pick products and sizes, then mention them in your request.
        </p>
      </div>
      <EnquiryForm type="quote" defaultCountry="United States" />
    </div>
    <section className="mx-auto max-w-3xl px-5 pb-20">
      <h2 className="text-2xl font-extrabold tracking-tight">International orders, answered</h2>
      <div className="mt-5 divide-y divide-line rounded-2xl border border-line bg-white">
        {faqs.map((f) => (
          <details key={f.q} className="p-5">
            <summary className="cursor-pointer font-semibold text-navy"><h3 className="inline">{f.q}</h3></summary>
            <p className="mt-3 text-sm leading-relaxed text-muted">{f.a}</p>
          </details>
        ))}
      </div>
    </section>
    </>
  );
}

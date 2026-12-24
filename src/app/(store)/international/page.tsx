import type { Metadata } from "next";
import Link from "next/link";
import { EnquiryForm } from "@/components/EnquiryForm";
import { IconChat, IconFileCheck, IconTruck } from "@/components/Icons";

export const metadata: Metadata = {
  title: "International printing orders from India — packaging, labels, books",
  description:
    "Order custom packaging, labels, stickers, books and business print from India for delivery to the US, UK, UAE, Canada, Australia and more. Send your brief and get a quote with shipping included.",
  alternates: { canonical: "/international" },
};

export default function InternationalPage() {
  return (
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
  );
}

import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { EnquiryForm } from "@/components/EnquiryForm";
import { IconChat, IconFileCheck, IconSpark } from "@/components/Icons";

export const metadata: Metadata = pageMeta({
  title: "Bulk and custom printing quotes",
  description: "Get a price for large print runs, special sizes, premium finishes and custom packaging. Send your brief and a print specialist replies within one working day.",
  path: "/quote",
});

export default function QuotePage() {
  return (
    <div className="mx-auto grid max-w-6xl gap-12 px-5 py-16 lg:grid-cols-[0.9fr_1.1fr]">
      <div>
        <p className="eyebrow">Bulk & custom</p>
        <h1 className="mt-3 text-4xl font-extrabold tracking-tight md:text-5xl">Get a tailored quote</h1>
        <p className="mt-4 text-lg leading-relaxed text-muted">For large runs, special sizes, premium finishes and custom packaging. Tell us what you have in mind and a print specialist will reply within one working day.</p>
        <ul className="mt-10 space-y-6">
          {[
            [IconSpark, "Premium finishes", "Foil stamping, spot UV, embossing, die-cuts, soft-touch lamination."],
            [IconFileCheck, "Pre-press support", "We check and prepare your files, and send a digital proof before printing."],
            [IconChat, "One point of contact", "A specialist handles your job from quote to delivery."],
          ].map(([I, t, d]) => {
            const Icon = I as typeof IconSpark;
            return (
              <li key={t as string} className="flex gap-4">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-electric/10 text-electric ring-1 ring-electric/15"><Icon /></span>
                <div><div className="font-bold">{t as string}</div><div className="text-sm text-muted">{d as string}</div></div>
              </li>
            );
          })}
        </ul>
      </div>
      <EnquiryForm type="quote" />
    </div>
  );
}

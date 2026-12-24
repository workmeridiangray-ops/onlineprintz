import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { VendorForm } from "@/components/VendorForm";
import { IconShield, IconSpark, IconTruck } from "@/components/Icons";

export const metadata: Metadata = pageMeta({
  title: "Become a print vendor",
  description: "Printers, manufacturers and packaging makers: apply to list your products on Online Printz and reach businesses across India.",
  path: "/vendors",
});

export default function VendorsPage() {
  return (
    <div className="mx-auto grid max-w-6xl gap-12 px-5 py-16 lg:grid-cols-[0.9fr_1.1fr]">
      <div className="min-w-0">
        <p className="eyebrow">Partner with us</p>
        <h1 className="mt-3 text-4xl font-extrabold tracking-tight md:text-5xl">Become a vendor</h1>
        <p className="mt-4 text-lg leading-relaxed text-muted">
          Are you a printer, manufacturer or packaging maker? If you make any of the products we sell — or something you think belongs on our website — tell
          us about your business. We review every application and reach out when there&apos;s a fit.
        </p>
        <ul className="mt-10 space-y-6">
          {[
            [IconSpark, "Get steady orders", "We bring in the customers, handle artwork checks and payments — you focus on production."],
            [IconTruck, "Reach all of India", "Orders come from businesses across the country, shipped through our courier network."],
            [IconShield, "Fair, transparent terms", "Clear specs, agreed rates and on-time payouts for every job you fulfil."],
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
        <div className="card mt-10 p-5 text-sm text-muted">
          <div className="font-bold text-navy">What we look for</div>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>Consistent print and finishing quality</li>
            <li>Reliable turnaround times</li>
            <li>Competitive rates for bulk and repeat work</li>
            <li>GST registration (preferred)</li>
            <li>A catalogue and price list, so we can review your rates</li>
          </ul>
        </div>
      </div>
      <VendorForm />
    </div>
  );
}

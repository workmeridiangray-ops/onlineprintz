import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import { storeCatalog } from "@/lib/server/store";

export const metadata: Metadata = pageMeta({
  title: "How we write and check our guides",
  description: "How Online Printz writes its printing and packaging guides, where the regulatory facts come from, what we never state as fact, and how to report a correction.",
  path: "/editorial-policy",
});

export default async function EditorialPolicyPage() {
  const { settings } = await storeCatalog();
  return (
    <div className="mx-auto max-w-3xl px-5 py-16">
      <p className="eyebrow">Editorial policy</p>
      <h1 className="mt-3 text-4xl font-extrabold tracking-tight">How we write and check our guides</h1>
      <div className="prose-sm mt-8 space-y-6 text-[17px] leading-relaxed text-navy/80">
        <p>
          Our guides help businesses plan print and packaging in India and Europe: what to print, how labelling and packaging rules compare, what drives cost and
          how to order print from India. They are written by the {settings.storeName} guides team for buyers, not for search engines, and every guide opens with a
          short, direct answer.
        </p>
        <h2 className="text-2xl font-extrabold text-navy">Where the facts come from</h2>
        <p>
          Rules we mention, such as India&apos;s FSSAI labelling regulations and Legal Metrology rules, the Plastic Waste Management Rules, and EU regulations on food
          information, cosmetics, product safety and packaging, are limited to points checked against the official texts and regulator publications on the date
          shown on each guide. We describe them at a general level and always ask readers to confirm current requirements with the regulator, their customs broker
          or a compliance advisor, because rules change and every product is different.
        </p>
        <h2 className="text-2xl font-extrabold text-navy">What we never state as fact</h2>
        <ul className="list-disc space-y-2 pl-6">
          <li>Prices, tax rates, VAT rates or import duty rates. Live prices are on each product page, and duties depend on your product and country.</li>
          <li>Statistics, market sizes, survey results, customer names or testimonials.</li>
          <li>Legal advice. We print what your approved artwork shows and can leave space for the panels your product needs.</li>
        </ul>
        <p>Where a guide uses numbers to show how costs work, the example is labelled &quot;Illustrative example, not a quote&quot;.</p>
        <h2 className="text-2xl font-extrabold text-navy">How guides are produced</h2>
        <p>
          Some guides are drafted with the help of AI writing tools. Every guide follows our written style guide and fact sheet, and is checked for the rules above,
          for working links and for repetition across guides before it is published.
        </p>
        <h2 className="text-2xl font-extrabold text-navy">Corrections</h2>
        <p>
          If you spot something out of date or wrong, email <a href={`mailto:${settings.email}`} className="font-semibold text-electric">{settings.email}</a> with the
          guide&apos;s link and we will review it.
        </p>
      </div>
      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="/blog" className="btn-primary">Browse the guides</Link>
        <Link href="/about" className="btn-ghost">About us</Link>
      </div>
    </div>
  );
}

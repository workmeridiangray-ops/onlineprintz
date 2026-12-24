import type { Metadata } from "next";
import { abs, ld, ORG_ID, pageMeta } from "@/lib/seo";
import { EnquiryForm } from "@/components/EnquiryForm";
import { storeCatalog } from "@/lib/server/store";

export const metadata: Metadata = pageMeta({
  title: "Contact us",
  description: "Email, call or message Online Printz about an order, artwork files or pricing. Replies the same working day, Monday to Saturday, 10 am to 7 pm.",
  path: "/contact",
});

export default async function ContactPage() {
  const { settings } = await storeCatalog();
  return (
    <div className="mx-auto grid max-w-6xl gap-12 px-5 py-16 lg:grid-cols-[0.8fr_1.2fr]">
      <div>
        <script type="application/ld+json" dangerouslySetInnerHTML={ld({ "@context": "https://schema.org", "@type": "ContactPage", url: abs("/contact"), name: "Contact Online Printz", mainEntity: { "@id": ORG_ID } })} />
        <p className="eyebrow">Contact</p>
        <h1 className="mt-3 text-4xl font-extrabold tracking-tight md:text-5xl">We&apos;re here to help</h1>
        <p className="mt-4 text-lg text-muted">Questions about an order, files or pricing — write to us and we&apos;ll get back the same working day.</p>
        <dl className="card mt-10 divide-y divide-line/70 text-sm">
          <div className="flex justify-between p-5"><dt className="text-muted">Email</dt><dd className="font-semibold"><a href={`mailto:${settings.email}`}>{settings.email}</a></dd></div>
          {settings.phone && <div className="flex justify-between p-5"><dt className="text-muted">Phone</dt><dd className="font-semibold"><a href={`tel:${settings.phone}`}>{settings.phone}</a></dd></div>}
          <div className="flex justify-between p-5"><dt className="text-muted">Studio</dt><dd className="font-semibold">{settings.city}, India</dd></div>
          <div className="flex justify-between p-5"><dt className="text-muted">Hours</dt><dd className="font-semibold">Mon–Sat, 10am–7pm</dd></div>
        </dl>
      </div>
      <EnquiryForm type="contact" />
    </div>
  );
}

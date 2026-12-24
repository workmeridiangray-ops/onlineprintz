import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { LegalPage, POLICY_UPDATED } from "@/components/LegalPage";
import { storeCatalog } from "@/lib/server/store";

export const metadata: Metadata = pageMeta({
  title: "Cancellation and refund policy",
  description: "When you can cancel an Online Printz order, what happens if something is printed wrong, and how to report a problem within 7 days of delivery.",
  path: "/refund-policy",
});

export default async function RefundPolicyPage() {
  const { settings: s } = await storeCatalog();
  return (
    <LegalPage
      current="/refund-policy"
      title="Cancellation & Refund Policy"
      updated={POLICY_UPDATED}
      intro="Everything we make is printed to your order — your artwork, your size, your quantity. That's why we don't offer refunds. But if something goes wrong, we want to hear about it and make it right."
    >
      <section>
        <h2>1. No refunds</h2>
        <p>
          All payments for orders placed on {s.storeName} are final and non-refundable. Custom-printed products cannot be resold, so we are unable to accept
          returns or offer refunds for change of mind, ordering the wrong item, size, quantity or option, or mistakes in the artwork you supplied (spelling,
          wording, layout, colours or low-resolution images).
        </p>
      </section>

      <section>
        <h2>2. If there&apos;s an issue with your order</h2>
        <p>If your order arrives damaged, defective, incomplete, or not as you ordered, please email us — we review every case individually.</p>
        <ul>
          <li>Write to <a href={`mailto:${s.email}`}>{s.email}</a> within <b>7 days of delivery</b>.</li>
          <li>Include your order number, a short description of the problem, and clear photos of the products and the packaging.</li>
          <li>Please keep the products and packaging until we have reviewed your request.</li>
        </ul>
        <p>
          Our team will review your request and decide what to do. Depending on the case, this may be a reprint or replacement of the affected items, a
          credit against a future order, or another resolution we consider fair. The decision of {s.storeName} on the resolution is final.
        </p>
      </section>

      <section>
        <h2>3. What isn&apos;t treated as a defect</h2>
        <ul>
          <li>Slight differences between on-screen colours and printed colours, or between print runs.</li>
          <li>Minor trimming, cutting or folding variation (typically up to 1–2 mm).</li>
          <li>Errors present in the file you uploaded or approved.</li>
          <li>Small over- or under-runs that are normal in commercial printing.</li>
        </ul>
      </section>

      <section>
        <h2>4. Cancelling an order</h2>
        <p>
          Once an order is paid, it moves into file check and production quickly. If you need to cancel or change an order, email us right away with your
          order number. We will try to help if printing has not started, but we cannot guarantee a cancellation, and any cancellation is at our discretion.
          Orders already in printing, dispatched or delivered cannot be cancelled.
        </p>
      </section>

      <section>
        <h2>5. Orders we cancel</h2>
        <p>
          In rare cases we may have to cancel an order ourselves — for example if we cannot produce it, the artwork can&apos;t be printed and isn&apos;t
          corrected, or the content breaches our Terms. If we cancel an order, we return the amount paid to your original payment method; this usually takes
          5–7 working days to reflect, depending on your bank.
        </p>
      </section>

      <section>
        <h2>6. Contact</h2>
        <p>
          For anything about an order, write to <a href={`mailto:${s.email}`}>{s.email}</a>
          {s.phone ? <> or call {s.phone}</> : null}, Monday to Saturday, 10am–7pm. This policy does not affect any rights you have under applicable law
          that cannot be excluded.
        </p>
      </section>
    </LegalPage>
  );
}

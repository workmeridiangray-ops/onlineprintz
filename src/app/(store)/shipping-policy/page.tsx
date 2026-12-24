import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import { LegalPage, POLICY_UPDATED } from "@/components/LegalPage";
import { storeCatalog } from "@/lib/server/store";
import { inr } from "@/lib/pricing";

export const metadata: Metadata = pageMeta({
  title: "Shipping policy",
  description: "Dispatch times, delivery times, shipping charges and tracking for Online Printz orders delivered across India.",
  path: "/shipping-policy",
});

export default async function ShippingPolicyPage() {
  const { settings: s } = await storeCatalog();
  return (
    <LegalPage
      current="/shipping-policy"
      title="Shipping Policy"
      updated={POLICY_UPDATED}
      intro={`We print in ${s.city} and ship across India through Shiprocket and its courier partners.`}
    >
      <section>
        <h2>1. Where we ship</h2>
        <p>
          We deliver to serviceable pincodes across India. You can check your pincode at checkout. If a location isn&apos;t serviceable by our courier
          partners, we&apos;ll let you know before dispatch.
        </p>
      </section>

      <section>
        <h2>2. Production and dispatch time</h2>
        <p>
          Every product page shows an estimated dispatch time. It is counted in working days (Monday to Saturday, excluding public holidays) from the moment
          your artwork is approved after our file check — not from the time of payment. If your file needs changes, the clock starts once a print-ready file
          is approved.
        </p>
      </section>

      <section>
        <h2>3. Delivery time</h2>
        <p>
          After dispatch, metro cities usually receive orders in 2–4 working days, and the rest of India in 4–7 working days. Remote areas can take longer.
          These are courier estimates, not guarantees — delays can happen due to weather, festivals, strikes or courier operations.
        </p>
      </section>

      <section>
        <h2>4. Shipping charges</h2>
        <p>
          Shipping is calculated at checkout before you pay.
          {s.freeShippingAbove > 0 ? <> Orders above {inr(s.freeShippingAbove)} ship free; </> : " "}
          {s.flatShipping > 0 ? <>other orders are charged a flat {inr(s.flatShipping)}.</> : <>the exact charge is shown at checkout.</>} Bulk or heavy
          orders may be quoted separately.
        </p>
      </section>

      <section>
        <h2>5. Tracking</h2>
        <p>
          Once your order ships, we email you the courier name and tracking number. You can also follow your order any time on our{" "}
          <Link href="/track">Track your order</Link> page.
        </p>
      </section>

      <section>
        <h2>6. Address and delivery attempts</h2>
        <p>
          Please make sure your address, pincode and phone number are correct — we can&apos;t be responsible for delays or non-delivery caused by incorrect
          details. If a shipment is returned to us after failed delivery attempts, re-shipping charges will apply.
        </p>
      </section>

      <section>
        <h2>7. Damaged or missing shipments</h2>
        <p>
          If your package arrives damaged or items are missing, take photos of the package and contents and email us at{" "}
          <a href={`mailto:${s.email}`}>{s.email}</a> within 7 days of delivery. See our <Link href="/refund-policy">Cancellation &amp; Refund Policy</Link>{" "}
          for how we handle these cases.
        </p>
      </section>

      <section>
        <h2>8. International orders</h2>
        <p>Online checkout is for delivery addresses in India. We also print for customers abroad: send your requirements through our <a href="/international">international order form</a> and we&apos;ll quote the print and shipping cost to your country. Import duties and taxes in the destination country are paid by the receiver unless agreed otherwise in the quote.</p>
      </section>
    </LegalPage>
  );
}

import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import { LegalPage, POLICY_UPDATED } from "@/components/LegalPage";
import { storeCatalog } from "@/lib/server/store";

export const metadata: Metadata = pageMeta({
  title: "Terms and conditions",
  description: "The terms for ordering from Online Printz: prices, payment, artwork responsibility, proofs, production and delivery.",
  path: "/terms",
});

export default async function TermsPage() {
  const { settings: s } = await storeCatalog();
  return (
    <LegalPage
      current="/terms"
      title="Terms & Conditions"
      updated={POLICY_UPDATED}
      intro={`These terms govern your use of the ${s.storeName} website and every order you place with us. By browsing the site or placing an order, you agree to them.`}
    >
      <section id="about">
        <h2>1. About us</h2>
        <p>
          {s.storeName} is a printing business based in {s.city}, India, offering business stationery, marketing material, packaging, labels, books and
          related custom-printed products through this website. You can reach us at <a href={`mailto:${s.email}`}>{s.email}</a>
          {s.phone ? <> or {s.phone}</> : null}.
        </p>
      </section>

      <section>
        <h2>2. Eligibility and accounts</h2>
        <p>
          You must be at least 18 years old, or ordering with the consent of a parent or guardian, and able to enter into a binding contract under Indian law.
          You are responsible for the accuracy of the details you give us — name, contact details, delivery address and GSTIN — and for keeping access to your
          email and account secure.
        </p>
      </section>

      <section>
        <h2>3. Prices and payment</h2>
        <ul>
          <li>Prices are shown in Indian Rupees and are calculated live from the size, material, finish, quantity and other options you choose.</li>
          <li>Applicable taxes and shipping charges are shown separately at checkout before you pay.</li>
          <li>Payments are processed securely by Razorpay (UPI, cards, netbanking and wallets). We never see or store your full card details.</li>
          <li>An order is confirmed only once payment is successfully received. If a price is displayed incorrectly because of an obvious technical error, we may cancel the order and return any amount paid.</li>
          <li>Coupons and offers are subject to their stated conditions, cannot be exchanged for cash and may be withdrawn at any time.</li>
        </ul>
      </section>

      <section>
        <h2>4. Your artwork and content</h2>
        <ul>
          <li>You are solely responsible for the files, text, images, logos and other content you upload or send us, including spelling, grammar, layout, colours, dimensions and accuracy of information.</li>
          <li>You confirm that you own, or have permission to use, every element of your artwork, and that printing it does not infringe anyone&apos;s copyright, trademark or other rights.</li>
          <li>We may refuse or cancel any order whose content we consider unlawful, defamatory, obscene, hateful, infringing or otherwise inappropriate. Any amount paid for an order we refuse on these grounds is returned.</li>
          <li>You grant us a limited permission to store, reproduce and adapt your files only as needed to produce and deliver your order.</li>
        </ul>
      </section>

      <section>
        <h2>5. File check and printing</h2>
        <p>
          Every file is checked by our team before printing. A file check looks for technical issues — resolution, bleed, colour mode, missing fonts, safe
          margins. It is not a proofread: we do not check spelling, wording or design choices. If we find a technical problem we will contact you before
          printing.
        </p>
        <p>
          Printed colours can vary slightly from what you see on screen, and between different papers, finishes and print runs. Small variations in colour,
          trimming and cutting (typically up to 1–2 mm) are a normal part of commercial printing and are not treated as defects.
        </p>
      </section>

      <section>
        <h2>6. Production, dispatch and delivery</h2>
        <p>
          Each product page shows its estimated dispatch time, counted in working days from when your file is approved. Delivery is handled by our courier
          partners and timelines are estimates, not guarantees. See our <Link href="/shipping-policy">Shipping Policy</Link> for details.
        </p>
      </section>

      <section>
        <h2>7. Cancellations, issues and refunds</h2>
        <p>
          Because every order is printed to your specification, payments are non-refundable. If there is an issue with your order, email us and our team
          will review it and decide the resolution. Full details are in our <Link href="/refund-policy">Cancellation &amp; Refund Policy</Link>.
        </p>
      </section>

      <section>
        <h2>8. Intellectual property</h2>
        <p>
          The website, its design, text, product photography, logos and software belong to {s.storeName} or its licensors and may not be copied or reused
          without written permission. Your artwork remains yours.
        </p>
      </section>

      <section>
        <h2>9. Acceptable use</h2>
        <p>
          You agree not to misuse the website — for example by attempting to gain unauthorised access, interfering with its operation, scraping it in bulk,
          uploading malicious files, or placing fraudulent orders.
        </p>
      </section>

      <section>
        <h2>10. Limitation of liability</h2>
        <p>
          To the fullest extent permitted by law, our total liability for any claim relating to an order is limited to the amount you paid for that order. We
          are not liable for indirect or consequential losses such as lost profits, missed events or deadlines, or the cost of distributing printed material.
          Nothing in these terms limits any rights you have under applicable consumer protection law that cannot be excluded.
        </p>
      </section>

      <section>
        <h2>11. Events outside our control</h2>
        <p>
          We are not responsible for delays or failures caused by events beyond our reasonable control, including natural disasters, strikes, power or
          internet outages, supplier shortages, courier disruptions or government action.
        </p>
      </section>

      <section>
        <h2>12. Changes to these terms</h2>
        <p>We may update these terms from time to time. The version published on this page when you place an order applies to that order.</p>
      </section>

      <section>
        <h2>13. Governing law and disputes</h2>
        <p>
          These terms are governed by the laws of India. Any dispute will be subject to the exclusive jurisdiction of the courts at Kolkata, West Bengal. We
          encourage you to contact us first — most issues are resolved quickly by email.
        </p>
      </section>

      <section>
        <h2>14. Grievances and contact</h2>
        <p>
          For any complaint or grievance, write to our Grievance Officer at <a href={`mailto:${s.email}`}>{s.email}</a> with your order number. We
          acknowledge complaints within 48 hours and aim to resolve them within one month of receipt.
        </p>
      </section>
    </LegalPage>
  );
}

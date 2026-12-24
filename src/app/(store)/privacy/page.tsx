import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { LegalPage, POLICY_UPDATED } from "@/components/LegalPage";
import { storeCatalog } from "@/lib/server/store";

export const metadata: Metadata = pageMeta({
  title: "Privacy policy",
  description: "What personal details and artwork Online Printz collects, why we need them, who we share them with and how to ask for them to be deleted.",
  path: "/privacy",
});

export default async function PrivacyPage() {
  const { settings: s } = await storeCatalog();
  return (
    <LegalPage
      current="/privacy"
      title="Privacy Policy"
      updated={POLICY_UPDATED}
      intro={`This policy explains what personal information ${s.storeName} collects, why we collect it, who we share it with and the choices you have. We collect only what we need to take, print and deliver your orders.`}
    >
      <section>
        <h2>1. Information we collect</h2>
        <ul>
          <li><b>Contact and order details</b> — your name, email address, mobile number, company name, GSTIN (if you give one) and billing and delivery address.</li>
          <li><b>Your files</b> — artwork, designs, logos and reference files you upload for an order, quote or enquiry.</li>
          <li><b>Order history</b> — the products, options and quantities you order, order status, invoices and messages exchanged with our team.</li>
          <li><b>Payment information</b> — payments are handled by Razorpay. We receive a payment reference and status, but never your full card number, CVV, UPI PIN or netbanking password.</li>
          <li><b>Reviews and forms</b> — reviews, quote requests, contact messages and vendor applications you submit.</li>
          <li><b>Technical information</b> — basic data such as IP address and browser type, used to keep the site secure and prevent abuse.</li>
        </ul>
      </section>

      <section>
        <h2>2. How we use it</h2>
        <ul>
          <li>To price, process, print and deliver your orders, and to send order confirmations, invoices, file-check updates and shipping notifications.</li>
          <li>To reply to quote requests, enquiries and vendor applications.</li>
          <li>To issue GST-compliant invoices and meet our tax, accounting and legal obligations.</li>
          <li>To send a reminder if you start checkout but don&apos;t complete it — this happens only after you have entered your email at checkout, and at most once per cart.</li>
          <li>To prevent fraud, misuse and security incidents.</li>
          <li>To improve our products and website.</li>
        </ul>
        <p>We do not sell your personal information, and we do not use your artwork for anything other than producing your order.</p>
      </section>

      <section>
        <h2>3. Who we share it with</h2>
        <p>We share information only with service providers who help us run the business, and only what each needs:</p>
        <ul>
          <li><b>Razorpay</b> — to process payments.</li>
          <li><b>Shiprocket and its courier partners</b> — your name, phone number and delivery address, to ship your order.</li>
          <li><b>Email delivery providers</b> — your email address, to send order and account emails.</li>
          <li><b>Hosting and storage providers</b> — which store the website, order records and your uploaded files on our behalf.</li>
          <li><b>WhatsApp (Meta)</b> — only if you choose to order or chat with us over WhatsApp.</li>
        </ul>
        <p>We may also disclose information where required by law, by a court or government authority, or to protect our rights and prevent fraud.</p>
      </section>

      <section>
        <h2>4. Cookies and browser storage</h2>
        <p>
          We use only essential cookies — to keep you signed in to your account and to secure our admin area. Your cart is saved in your own browser&apos;s
          local storage so it survives a page refresh. We do not use advertising or third-party tracking cookies.
        </p>
      </section>

      <section>
        <h2>5. How long we keep it</h2>
        <ul>
          <li>Order and invoice records are kept for as long as required under Indian tax and accounting law (generally up to 8 years).</li>
          <li>Artwork files are kept for active orders and then archived after the order is completed, so repeat orders can be reprinted. You can ask us to delete your files at any time.</li>
          <li>Enquiries and abandoned-cart details are kept only as long as useful for following up, then deleted.</li>
        </ul>
      </section>

      <section>
        <h2>6. Security</h2>
        <p>
          The site is served over HTTPS, payments are handled by a PCI-DSS compliant payment gateway, and access to order data is restricted to our team. No
          system is completely secure, but we take reasonable measures to protect your information.
        </p>
      </section>

      <section>
        <h2>7. Your rights</h2>
        <p>
          You can ask to access, correct or delete the personal information we hold about you, or withdraw consent for optional communications, by emailing{" "}
          <a href={`mailto:${s.email}`}>{s.email}</a>. Some records — such as invoices — must be kept by law even after a deletion request.
        </p>
      </section>

      <section>
        <h2>8. Children</h2>
        <p>Our services are meant for adults and businesses. We do not knowingly collect information from children under 18.</p>
      </section>

      <section>
        <h2>9. Changes</h2>
        <p>We may update this policy as our services change. The latest version is always published on this page with its date.</p>
      </section>

      <section>
        <h2>10. Contact and grievances</h2>
        <p>
          Questions or complaints about privacy can be sent to our Grievance Officer at <a href={`mailto:${s.email}`}>{s.email}</a>. We acknowledge
          complaints within 48 hours and aim to resolve them within one month.
        </p>
      </section>
    </LegalPage>
  );
}

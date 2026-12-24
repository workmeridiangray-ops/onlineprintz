import type { Metadata } from "next";
import "@fontsource-variable/plus-jakarta-sans";
import "./globals.css";
import { CartProvider } from "@/lib/cart";
import { SITE_URL } from "@/lib/server/email";
import { storeCatalog } from "@/lib/server/store";
import { LOGO_URL, ORG_ID, SOCIAL_LINKS, WEBSITE_ID } from "@/lib/seo";

const SITE_NAME = "Online Printz";
const SITE_DESCRIPTION =
  "Business cards, stickers, flyers, packaging, books and banners — configure, see your price instantly, and get it delivered across India.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME} — Premium Printing. Made Easy.`, template: `%s · ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  // No canonical here: child pages would inherit it and tell search engines they are the home page.
  alternates: { types: { "application/rss+xml": `${SITE_URL}/blog/rss.xml` } },
  robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  applicationName: SITE_NAME,
  formatDetection: { telephone: false, email: false, address: false },
  // Paste the codes from Google Search Console and Bing Webmaster Tools into these env vars.
  verification: {
    ...(process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : {}),
    ...(process.env.BING_SITE_VERIFICATION ? { other: { "msvalidate.01": process.env.BING_SITE_VERIFICATION } } : {}),
  },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: `${SITE_NAME} — Premium Printing. Made Easy.`,
    description: SITE_DESCRIPTION,
    locale: "en_IN",
    images: [{ url: `/og?title=${encodeURIComponent("Premium printing. Made easy.")}&kicker=Online%20Printz`, width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} — Premium Printing. Made Easy.`,
    description: SITE_DESCRIPTION,
  },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { settings } = await storeCatalog();
  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "OnlineStore",
    "@id": ORG_ID,
    name: SITE_NAME,
    url: SITE_URL,
    logo: { "@type": "ImageObject", url: LOGO_URL },
    ...(SOCIAL_LINKS.length ? { sameAs: SOCIAL_LINKS } : {}),
    knowsAbout: ["Printing", "Packaging", "Labels and stickers", "Business cards", "Book printing", "Packaging and labelling rules in India and the EU"],
    contactPoint: { "@type": "ContactPoint", contactType: "customer service", email: settings.email || "support@onlineprintz.com", ...(settings.phone ? { telephone: settings.phone } : {}), availableLanguage: ["en"] },
    email: settings.email || "support@onlineprintz.com",
    ...(settings.phone ? { telephone: settings.phone } : {}),
    description: SITE_DESCRIPTION,
    areaServed: [{ "@type": "Country", name: "India" }, { "@type": "Place", name: "Worldwide (by quote)" }],
    ...(settings.city
      ? {
          address: {
            "@type": "PostalAddress",
            addressLocality: settings.city,
            addressRegion: settings.storeState,
            addressCountry: "IN",
          },
        }
      : {}),
  };
  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    name: SITE_NAME,
    publisher: { "@id": ORG_ID },
    inLanguage: "en",
    url: SITE_URL,
    potentialAction: {
      "@type": "SearchAction",
      target: `${SITE_URL}/products?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
  return (
    <html lang="en">
      <body className="min-h-screen">
        {/* eslint-disable-next-line @next/next/no-sync-scripts */}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd).replace(/</g, "\\u003c") }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }} />
        <CartProvider>
          {children}
        </CartProvider>
      </body>
    </html>
  );
}

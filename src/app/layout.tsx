import type { Metadata } from "next";
import "@fontsource-variable/plus-jakarta-sans";
import "./globals.css";
import { CartProvider } from "@/lib/cart";
import { SITE_URL } from "@/lib/server/email";
import { storeCatalog } from "@/lib/server/store";

const SITE_NAME = "Online Printz";
const SITE_DESCRIPTION =
  "Business cards, stickers, flyers, packaging, books and banners — configure, see your price instantly, and get it delivered across India.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME} — Premium Printing. Made Easy.`, template: `%s · ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  alternates: { canonical: "/" },
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: `${SITE_NAME} — Premium Printing. Made Easy.`,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    locale: "en_IN",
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
    "@type": "Organization",
    name: SITE_NAME,
    url: SITE_URL,
    email: settings.email || "support@onlineprintz.com",
    ...(settings.phone ? { telephone: settings.phone } : {}),
    description: SITE_DESCRIPTION,
    areaServed: "IN",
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
    name: SITE_NAME,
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
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }} />
        <CartProvider>
          {children}
        </CartProvider>
      </body>
    </html>
  );
}

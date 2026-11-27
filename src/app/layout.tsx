import type { Metadata } from "next";
import "@fontsource-variable/plus-jakarta-sans";
import "./globals.css";
import { CartProvider } from "@/lib/cart";

export const metadata: Metadata = {
  title: { default: "Online Printz — Premium Printing. Made Easy.", template: "%s · Online Printz" },
  description:
    "Business cards, stickers, flyers, packaging, books and banners — configure, see your price instantly, and get it delivered across India.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen">
        <CartProvider>
          {children}
        </CartProvider>
      </body>
    </html>
  );
}

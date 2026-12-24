import type { Metadata } from "next";

export const metadata: Metadata = { title: "Your cart", description: "Review your print order, quantities and prices before checkout.", robots: { index: false, follow: true } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}

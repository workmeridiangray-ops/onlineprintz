import type { Metadata } from "next";

export const metadata: Metadata = { title: "Track your order", description: "Check the status of your Online Printz order, upload artwork and download your invoice." };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}

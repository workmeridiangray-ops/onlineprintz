import type { Metadata } from "next";
import { BlogHubPage, hubMetadata } from "@/components/BlogHubPage";
import { hubList } from "@/lib/blog-hubs";

export const dynamicParams = false;
export function generateStaticParams() {
  return hubList("market").map((h) => ({ slug: h.slug }));
}
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  return hubMetadata("market", (await params).slug);
}
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  return <BlogHubPage kind="market" slug={(await params).slug} />;
}

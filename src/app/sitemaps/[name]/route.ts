import { SITEMAPS, sitemapEntries, urlsetXml, xmlHeaders, type SitemapName } from "@/lib/sitemaps";

export const dynamic = "force-dynamic";
export async function GET(_req: Request, { params }: { params: Promise<{ name: string }> }) {
  const name = (await params).name.replace(/\.xml$/, "") as SitemapName;
  if (!SITEMAPS.includes(name)) return new Response("Not found", { status: 404 });
  return new Response(urlsetXml(await sitemapEntries(name)), { headers: xmlHeaders });
}

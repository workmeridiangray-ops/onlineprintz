import { indexXml, xmlHeaders } from "@/lib/sitemaps";

// Built per request: a sitemap frozen at build time would miss products added in admin.
export const dynamic = "force-dynamic";
export async function GET() {
  return new Response(await indexXml(), { headers: xmlHeaders });
}

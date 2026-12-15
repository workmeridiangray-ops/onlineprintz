import { indexXml, xmlHeaders } from "@/lib/sitemaps";

export const revalidate = 3600;
export function GET() {
  return new Response(indexXml(), { headers: xmlHeaders });
}

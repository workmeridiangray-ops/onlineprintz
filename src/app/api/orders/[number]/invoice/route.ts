import { NextResponse } from "next/server";
import { getOrder, tokenMatches } from "@/lib/server/orders";
import { isAdmin } from "@/lib/server/admin-auth";
import { renderInvoice } from "@/lib/server/invoice";

export async function GET(req: Request, { params }: { params: Promise<{ number: string }> }) {
  const { number } = await params;
  const o = await getOrder(number);
  const t = new URL(req.url).searchParams.get("t");
  if (!o || !(tokenMatches(o, t) || (await isAdmin()))) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (!o.invoiceNumber) return NextResponse.json({ error: "Invoice is issued once payment is received" }, { status: 409 });
  const bytes = await renderInvoice(o);
  return new NextResponse(Buffer.from(bytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="Invoice-${o.invoiceNumber.replace(/\//g, "-")}.pdf"`,
      "Cache-Control": "private, no-store",
    },
  });
}

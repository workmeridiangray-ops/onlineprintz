import { NextResponse } from "next/server";
import { getOrder, tokenMatches } from "@/lib/server/orders";
import { can } from "@/lib/server/admin-auth";
import { renderInvoice } from "@/lib/server/invoice";

export async function GET(req: Request, { params }: { params: Promise<{ number: string }> }) {
  const { number } = await params;
  const o = await getOrder(number);
  const q = new URL(req.url).searchParams;
  const t = q.get("t");
  if (!o || !(tokenMatches(o, t) || (await can("orders")))) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (!o.invoiceNumber) return NextResponse.json({ error: "Invoice is issued once payment is received" }, { status: 409 });
  const credit = q.get("credit");
  const cn = credit ? o.creditNotes.find((c) => c.id === Number(credit)) : undefined;
  if (credit && !cn) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const bytes = await renderInvoice(o, cn);
  return new NextResponse(Buffer.from(bytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${cn ? "Credit-note" : "Invoice"}-${(cn?.number ?? o.invoiceNumber).replace(/\//g, "-")}.pdf"`,
      "Cache-Control": "private, no-store",
    },
  });
}

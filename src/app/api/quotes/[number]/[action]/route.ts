import { NextResponse } from "next/server";
import { acceptQuote, getQuote, markQuotePaidByLink, quoteTokenOk } from "@/lib/server/quotes";
import { verifyLinkSignature } from "@/lib/server/razorpay";
import { getOrder } from "@/lib/server/orders";
import { SITE_URL } from "@/lib/server/email";

type Ctx = { params: Promise<{ number: string; action: string }> };
const bad = (error: string, status = 400) => NextResponse.json({ error }, { status });

/** Customer accepts a quote from its private link. */
export async function POST(req: Request, { params }: Ctx) {
  const { number, action } = await params;
  const b = await req.json().catch(() => ({}));
  const q = await getQuote(number);
  if (action !== "accept" || !q || !quoteTokenOk(q, String(b.token ?? ""))) return bad("Quote not found", 404);
  try {
    return NextResponse.json({ ok: true, ...(await acceptQuote(number, b.address ?? {}, b.method === "bank" ? "bank" : "online")) });
  } catch (e) {
    return bad(e instanceof Error ? e.message : "Something went wrong");
  }
}

/** Razorpay sends the customer back here after paying. The webhook settles it too, whichever is first. */
export async function GET(req: Request, { params }: Ctx) {
  const { number, action } = await params;
  const p = new URL(req.url).searchParams;
  const q = await getQuote(number);
  if (action !== "return" || !q || !quoteTokenOk(q, p.get("t"))) return bad("Quote not found", 404);
  const link = { linkId: p.get("razorpay_payment_link_id") ?? "", referenceId: p.get("razorpay_payment_link_reference_id") ?? "", status: p.get("razorpay_payment_link_status") ?? "", paymentId: p.get("razorpay_payment_id") ?? "", signature: p.get("razorpay_signature") ?? "" };
  if (link.status === "paid" && link.linkId === q.paymentLinkId && verifyLinkSignature(link)) {
    const n = await markQuotePaidByLink(link.linkId, link.paymentId).catch((e) => (console.error("quote settle failed", number, e), null));
    const o = n ? await getOrder(n) : null;
    if (o) return NextResponse.redirect(`${SITE_URL}/track/${o.number}?t=${o.accessToken}`);
  }
  return NextResponse.redirect(`${SITE_URL}/quotes/${number}?t=${q.accessToken}`);
}

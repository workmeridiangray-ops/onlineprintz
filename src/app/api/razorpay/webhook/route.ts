import { NextResponse } from "next/server";
import { verifyWebhookSignature } from "@/lib/server/razorpay";
import { markPaid } from "@/lib/server/orders";

// Razorpay Dashboard → Webhooks → https://<your-domain>/api/razorpay/webhook
// Events: payment.captured, order.paid. Set RAZORPAY_WEBHOOK_SECRET.
// Backstop for customers who pay but close the tab before the browser confirms.
export async function POST(req: Request) {
  const raw = await req.text();
  const sig = req.headers.get("x-razorpay-signature") ?? "";
  if (!verifyWebhookSignature(raw, sig)) return NextResponse.json({ error: "bad signature" }, { status: 400 });

  const event = JSON.parse(raw);
  const payment = event.payload?.payment?.entity;
  if ((event.event === "payment.captured" || event.event === "order.paid") && payment?.order_id) {
    await markPaid({ razorpayOrderId: payment.order_id }, payment.id ?? null);
  }
  // WhatsApp-bot orders are paid via a Payment Link rather than the Checkout.js
  // flow above — reference_id on the link is our order number.
  if (event.event === "payment_link.paid") {
    const link = event.payload?.payment_link?.entity;
    const paymentId = event.payload?.payment?.entity?.id ?? null;
    if (link?.reference_id) await markPaid({ number: link.reference_id }, paymentId);
  }
  return NextResponse.json({ ok: true });
}

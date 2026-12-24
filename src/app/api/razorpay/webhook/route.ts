import { NextResponse } from "next/server";
import { verifyWebhookSignature } from "@/lib/server/razorpay";
import { markQuotePaidByLink } from "@/lib/server/quotes";
import { markPaid } from "@/lib/server/orders";

// Razorpay Dashboard → Webhooks → https://<your-domain>/api/razorpay/webhook
// Events: payment.captured, order.paid, payment_link.paid. Set RAZORPAY_WEBHOOK_SECRET.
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
    const quoteOrder = link?.id ? await markQuotePaidByLink(link.id, paymentId) : null;
    if (link?.reference_id && !quoteOrder) {
      const order = await markPaid({ number: link.reference_id }, paymentId);
      // Payment Links are only used by the WhatsApp bot (browser checkout uses
      // Razorpay Orders + Checkout.js instead) — tell the bot so it can confirm
      // over WhatsApp, since this site has no way to reach WhatsApp's API itself.
      if (order && process.env.WHATSAPP_BOT_ORDER_PAID_URL) {
        fetch(process.env.WHATSAPP_BOT_ORDER_PAID_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json", ...(process.env.WHATSAPP_BOT_WEBHOOK_SECRET ? { "x-webhook-secret": process.env.WHATSAPP_BOT_WEBHOOK_SECRET } : {}) },
          body: JSON.stringify({ phone: order.phone, orderNumber: order.number }),
        }).catch((e) => console.error("whatsapp bot notify failed", e));
      }
    }
  }
  return NextResponse.json({ ok: true });
}

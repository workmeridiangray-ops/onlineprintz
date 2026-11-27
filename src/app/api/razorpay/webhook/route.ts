import { NextResponse } from "next/server";
import { verifyWebhookSignature } from "@/lib/server/razorpay";

// Configure in Razorpay Dashboard → Webhooks → https://<your-domain>/api/razorpay/webhook
// Events: payment.captured, payment.failed, refund.processed. Set RAZORPAY_WEBHOOK_SECRET.
export async function POST(req: Request) {
  const raw = await req.text();
  const sig = req.headers.get("x-razorpay-signature") ?? "";
  if (!verifyWebhookSignature(raw, sig)) return NextResponse.json({ error: "bad signature" }, { status: 400 });

  const event = JSON.parse(raw);
  // TODO (Phase 2): update order status in the database by event.payload.payment.entity.order_id
  console.log("razorpay webhook", event.event, event.payload?.payment?.entity?.order_id);
  return NextResponse.json({ ok: true });
}

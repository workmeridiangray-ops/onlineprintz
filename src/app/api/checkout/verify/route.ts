import { NextResponse } from "next/server";
import { razorpayEnabled, verifyPaymentSignature } from "@/lib/server/razorpay";
import { getOrder, markPaid } from "@/lib/server/orders";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const number = String(body?.receipt ?? "");
  const order = await getOrder(number);
  if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });

  if (razorpayEnabled) {
    const { razorpay_order_id: rzOrderId, razorpay_payment_id: paymentId, razorpay_signature: signature } = body ?? {};
    // The order and its amount were fixed on the server at creation; only the signature needs checking.
    if (!rzOrderId || rzOrderId !== order.razorpayOrderId || !paymentId || !signature || !verifyPaymentSignature(rzOrderId, paymentId, signature))
      return NextResponse.json({ error: "Payment could not be verified" }, { status: 400 });
    await markPaid({ number }, paymentId);
  } else {
    if (process.env.NODE_ENV === "production" && process.env.ALLOW_DEMO_CHECKOUT !== "1")
      return NextResponse.json({ error: "Payments are not configured" }, { status: 503 });
    await markPaid({ number }, null);
  }

  return NextResponse.json({ ok: true, receipt: number, token: order.accessToken, demo: !razorpayEnabled });
}

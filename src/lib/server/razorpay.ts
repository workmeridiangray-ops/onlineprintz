import "server-only";
import crypto from "crypto";
import Razorpay from "razorpay";

const keyId = process.env.RAZORPAY_KEY_ID;
const keySecret = process.env.RAZORPAY_KEY_SECRET;

export const razorpayEnabled = Boolean(keyId && keySecret);
export const razorpayKeyId = keyId ?? "";

let client: Razorpay | null = null;
export function rzp() {
  if (!razorpayEnabled) throw new Error("Razorpay keys are not configured");
  client ??= new Razorpay({ key_id: keyId!, key_secret: keySecret! });
  return client;
}

// Used by the WhatsApp ordering bot: the customer never reaches our checkout page,
// so instead of a Razorpay Order + client-side Checkout.js signature flow, we hand
// them a hosted Payment Link (its own URL, works inside WhatsApp) and the webhook
// below marks the order paid when Razorpay reports it as paid.
export async function createPaymentLink(input: { amountPaise: number; description: string; phone: string; referenceId: string }) {
  const link = await rzp().paymentLink.create({
    amount: input.amountPaise,
    currency: "INR",
    description: input.description,
    customer: { contact: input.phone },
    notify: { sms: true, whatsapp: false }, // the bot sends the link itself over WhatsApp
    reference_id: input.referenceId,
  });
  return link as { id: string; short_url: string };
}

/** Full refund of a captured payment, for the admin's "Refund" action on an order. */
export async function refundPayment(paymentId: string, amountPaise?: number) {
  return rzp().payments.refund(paymentId, amountPaise ? { amount: amountPaise } : {});
}

/** Checkout signature = HMAC_SHA256(order_id + "|" + payment_id, key_secret). */
export function verifyPaymentSignature(orderId: string, paymentId: string, signature: string) {
  const expected = crypto.createHmac("sha256", keySecret!).update(`${orderId}|${paymentId}`).digest("hex");
  return safeEqual(expected, signature);
}

/** Webhook signature = HMAC_SHA256(raw body, webhook secret). */
export function verifyWebhookSignature(rawBody: string, signature: string) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret) return false;
  const expected = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
  return safeEqual(expected, signature);
}

function safeEqual(a: string, b: string) {
  const A = Buffer.from(a);
  const B = Buffer.from(b ?? "");
  return A.length === B.length && crypto.timingSafeEqual(A, B);
}

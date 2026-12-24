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

/** Hosted payment page for an accepted quote, in the quote's own currency. Non-INR needs international payments enabled on the Razorpay account. */
export async function createQuoteLink(input: { amountMinor: number; currency: string; description: string; name: string; email: string; phone: string; referenceId: string; callbackUrl: string; expireBy: Date }) {
  const link = await rzp().paymentLink.create({
    amount: input.amountMinor,
    currency: input.currency,
    description: input.description,
    customer: { name: input.name, email: input.email, contact: input.phone },
    notify: { sms: false, email: false }, // the customer is already on the quote page
    reference_id: input.referenceId,
    callback_url: input.callbackUrl,
    callback_method: "get",
    // Razorpay rejects expiry less than 15 minutes away.
    expire_by: Math.max(Math.floor(input.expireBy.getTime() / 1000), Math.floor(Date.now() / 1000) + 20 * 60),
  });
  return link as { id: string; short_url: string };
}

export const cancelPaymentLink = (id: string) => rzp().paymentLink.cancel(id);

/** Signature Razorpay appends when it sends the customer back from a Payment Link. */
export function verifyLinkSignature(p: { linkId: string; referenceId: string; status: string; paymentId: string; signature: string }) {
  if (!keySecret) return false;
  const expected = crypto.createHmac("sha256", keySecret).update(`${p.linkId}|${p.referenceId}|${p.status}|${p.paymentId}`).digest("hex");
  return safeEqual(expected, p.signature);
}

/** Refund of a captured payment (minor units of the payment's own currency; omit for a full refund). */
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

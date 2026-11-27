import { NextResponse } from "next/server";
import { priceOrder } from "@/lib/order";
import { sanitizeCart, validateCustomer, type Customer } from "@/lib/checkout-schema";
import { razorpayEnabled, razorpayKeyId, rzp } from "@/lib/server/razorpay";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const cart = sanitizeCart(body?.cart);
  const customer = body?.customer as Customer;
  if (!cart) return NextResponse.json({ error: "Your cart is empty" }, { status: 400 });
  const err = validateCustomer(customer ?? {});
  if (err) return NextResponse.json({ error: err }, { status: 400 });

  // Price is always recomputed on the server from the catalog.
  const totals = priceOrder(cart, customer.state);
  if (!totals.valid) return NextResponse.json({ error: totals.lines.find((l) => l.error)?.error ?? "Cart has an invalid item" }, { status: 400 });

  const receipt = `OPZ-${Date.now().toString(36).toUpperCase()}`;
  const amountPaise = Math.round(totals.total * 100);

  if (!razorpayEnabled) {
    return NextResponse.json({ mode: "demo", receipt, amount: amountPaise, totals });
  }

  const order = await rzp().orders.create({
    amount: amountPaise,
    currency: "INR",
    receipt,
    notes: { customer: customer.name.slice(0, 200), phone: customer.phone, pincode: customer.pincode, items: String(cart.length) },
  });

  return NextResponse.json({ mode: "razorpay", keyId: razorpayKeyId, orderId: order.id, receipt, amount: amountPaise, totals });
}

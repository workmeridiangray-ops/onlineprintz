import { NextResponse } from "next/server";
import crypto from "crypto";
import { priceOrder } from "@/lib/order";
import { sanitizeCart, validateCustomer, type Customer } from "@/lib/checkout-schema";
import { razorpayEnabled, razorpayKeyId, rzp } from "@/lib/server/razorpay";
import { createOrder, customerUsedCoupon } from "@/lib/server/orders";
import { markCartConverted } from "@/lib/server/abandoned-carts";
import { findUsableCoupon, loadCatalog, toPublic } from "@/lib/server/store";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const cart = sanitizeCart(body?.cart);
  const customer = body?.customer as Customer;
  if (!cart) return NextResponse.json({ error: "Your cart is empty" }, { status: 400 });
  const err = validateCustomer(customer ?? {});
  if (err) return NextResponse.json({ error: err }, { status: 400 });

  // Price is always recomputed on the server from the catalog and the coupon is re-checked.
  const catalog = await loadCatalog();
  let coupon = null;
  if (body?.coupon) {
    const r = await findUsableCoupon(String(body.coupon));
    if ("error" in r) return NextResponse.json({ error: `Coupon: ${r.error}. Remove it to continue.` }, { status: 400 });
    if (r.coupon.perCustomerOnce && (await customerUsedCoupon(customer.email, r.coupon.code)))
      return NextResponse.json({ error: `You've already used ${r.coupon.code}. Remove it to continue.` }, { status: 400 });
    coupon = r.coupon;
  }
  const totals = priceOrder(cart, customer.state, { products: catalog.products, settings: toPublic(catalog.settings), coupon });
  if (coupon && totals.couponError) return NextResponse.json({ error: totals.couponError }, { status: 400 });
  if (!totals.valid) return NextResponse.json({ error: totals.lines.find((l) => l.error)?.error ?? "Cart has an invalid item" }, { status: 400 });

  const number = `OPZ-${crypto.randomBytes(3).toString("hex").toUpperCase()}${Date.now().toString(36).slice(-3).toUpperCase()}`;
  const amountPaise = Math.round(totals.total * 100);

  let razorpayOrderId: string | undefined;
  if (razorpayEnabled) {
    const rz = await rzp().orders.create({ amount: amountPaise, currency: "INR", receipt: number, notes: { order: number, phone: customer.phone } });
    razorpayOrderId = rz.id;
  }

  // Saved before payment so the webhook can mark it paid even if the customer closes the tab.
  await createOrder({ number, cart, customer, totals, products: catalog.products, razorpayOrderId });
  await markCartConverted(customer.email).catch(() => {});

  return NextResponse.json({
    mode: razorpayEnabled ? "razorpay" : "demo",
    keyId: razorpayEnabled ? razorpayKeyId : undefined,
    orderId: razorpayOrderId,
    receipt: number,
    amount: amountPaise,
    totals,
  });
}


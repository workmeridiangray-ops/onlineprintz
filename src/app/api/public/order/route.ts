import { NextResponse } from "next/server";
import crypto from "crypto";
import { priceOrder } from "@/lib/order";
import { sanitizeCart, validateCustomer, type Customer } from "@/lib/checkout-schema";
import { razorpayEnabled, createPaymentLink } from "@/lib/server/razorpay";
import { createOrder } from "@/lib/server/orders";
import { markCartConverted } from "@/lib/server/abandoned-carts";
import { loadCatalog, toPublic } from "@/lib/server/store";

// Used by the WhatsApp ordering bot (a separate service — see /areas/whatsapp bot
// docs) to place a real order without the customer ever visiting the storefront.
// Same validation/pricing path as the browser checkout (POST /api/checkout/create-order),
// just returns a Razorpay Payment Link instead of an Order+key for Checkout.js,
// since the bot has no browser to run that JS in.
export async function POST(req: Request) {
  // Placing an order here texts a payment link to the phone number given, so lock it to the bot when a key is set.
  const key = process.env.PUBLIC_ORDER_KEY;
  if (key && req.headers.get("x-api-key") !== key) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json().catch(() => null);
  const cart = sanitizeCart(body?.cart);
  const customer = body?.customer as Customer;
  if (!cart) return NextResponse.json({ error: "Cart is empty or invalid" }, { status: 400 });
  const err = validateCustomer(customer ?? {});
  if (err) return NextResponse.json({ error: err }, { status: 400 });

  const catalog = await loadCatalog();
  const totals = priceOrder(cart, customer.state, { products: catalog.products, settings: toPublic(catalog.settings), coupon: null });
  if (!totals.valid) return NextResponse.json({ error: totals.lines.find((l) => l.error)?.error ?? "Cart has an invalid item" }, { status: 400 });

  const number = `OPZ-${crypto.randomBytes(3).toString("hex").toUpperCase()}${Date.now().toString(36).slice(-3).toUpperCase()}`;
  const amountPaise = Math.round(totals.total * 100);

  const order = await createOrder({ number, cart, customer, totals, products: catalog.products });
  await markCartConverted(customer.email).catch(() => {});

  if (!razorpayEnabled) {
    return NextResponse.json({ orderNumber: order.number, amount: amountPaise, totals, paymentLink: null, demo: true });
  }

  const link = await createPaymentLink({
    amountPaise,
    description: `Online Printz order ${number}`,
    phone: customer.phone,
    referenceId: number,
  });

  return NextResponse.json({ orderNumber: order.number, amount: amountPaise, totals, paymentLink: link.short_url });
}

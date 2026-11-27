import { NextResponse } from "next/server";
import { priceOrder } from "@/lib/order";
import { sanitizeCart, stateName, validateCustomer, type Customer } from "@/lib/checkout-schema";
import { razorpayEnabled, rzp, verifyPaymentSignature } from "@/lib/server/razorpay";
import { createShipment } from "@/lib/server/shiprocket";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const cart = sanitizeCart(body?.cart);
  const customer = body?.customer as Customer;
  if (!cart || validateCustomer(customer ?? {})) return NextResponse.json({ error: "Invalid order" }, { status: 400 });
  const totals = priceOrder(cart, customer.state);
  const receipt = String(body?.receipt ?? "");

  if (razorpayEnabled) {
    const { razorpay_order_id: orderId, razorpay_payment_id: paymentId, razorpay_signature: signature } = body ?? {};
    if (!orderId || !paymentId || !signature || !verifyPaymentSignature(orderId, paymentId, signature))
      return NextResponse.json({ error: "Payment could not be verified" }, { status: 400 });
    // The cart sent now must price to exactly what was charged.
    const order = await rzp().orders.fetch(orderId);
    if (Number(order.amount) !== Math.round(totals.total * 100))
      return NextResponse.json({ error: "Order amount mismatch — contact support with your payment ID" }, { status: 409 });
  }

  // TODO (Phase 2): persist order + customer + artwork to the database before creating the shipment.
  let shipment: unknown = null;
  try {
    shipment = await createShipment({
      orderId: receipt,
      date: new Date().toISOString().slice(0, 16).replace("T", " "),
      customer: { ...customer, state: stateName(customer.state) },
      items: totals.lines.map((l) => ({ name: l.name, sku: l.slug, units: l.quantity, sellingPrice: Math.round((l.subtotal / l.quantity) * 100) / 100, hsn: l.hsn })),
      subTotal: totals.subtotal,
      weightKg: totals.weightKg,
    });
  } catch (e) {
    // Payment is already captured — never fail the customer here; the team can create the shipment manually.
    console.error("Shiprocket order creation failed", receipt, e);
  }

  return NextResponse.json({ ok: true, receipt, demo: !razorpayEnabled, shipmentCreated: Boolean(shipment && !(shipment as { demo?: boolean }).demo) });
}

import { NextResponse } from "next/server";
import { priceOrder } from "@/lib/order";
import { describeSelection } from "@/lib/catalog";
import { sanitizeCart } from "@/lib/checkout-schema";
import { findUsableCoupon, loadCatalog, toPublic } from "@/lib/server/store";
import { INDIAN_STATES } from "@/lib/gst";

// Prices a cart on the server (the browser never holds rate tables). Same function checkout uses.
export async function POST(req: Request) {
  const b = await req.json().catch(() => null);
  const cart = Array.isArray(b?.cart) && b.cart.length === 0 ? [] : sanitizeCart(b?.cart);
  if (!cart) return NextResponse.json({ error: "Invalid cart" }, { status: 400 });
  const cat = await loadCatalog();
  const settings = toPublic(cat.settings);
  const state = INDIAN_STATES.some((s) => s.code === b?.state) ? b.state : settings.storeState;
  let coupon = null;
  let couponError: string | null = null;
  if (b?.coupon) {
    const r = await findUsableCoupon(String(b.coupon));
    if ("error" in r) couponError = r.error;
    else coupon = r.coupon;
  }
  const totals = priceOrder(cart, state, { products: cat.products, settings, coupon });
  return NextResponse.json({
    totals: { ...totals, couponError: couponError ?? totals.couponError },
    summaries: Object.fromEntries(cart.map((l) => [l.id, describeSelection(l, cat.products)])),
  });
}

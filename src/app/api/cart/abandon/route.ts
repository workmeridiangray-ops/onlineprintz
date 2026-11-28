import { NextResponse } from "next/server";
import { priceOrder } from "@/lib/order";
import { sanitizeCart } from "@/lib/checkout-schema";
import { loadCatalog, toPublic } from "@/lib/server/store";
import { trackAbandonedCart } from "@/lib/server/abandoned-carts";

// Called (debounced) from the checkout page whenever the customer has a valid
// email and a priced cart but hasn't paid yet. Deliberately quiet on bad input
// — this is a background signal, not a form the customer is filling in.
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const email = String(body?.email ?? "").trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ ok: true });
  const cart = sanitizeCart(body?.cart);
  if (!cart) return NextResponse.json({ ok: true });

  const cat = await loadCatalog();
  const totals = priceOrder(cart, body?.state, { products: cat.products, settings: toPublic(cat.settings), coupon: null });
  if (!totals.valid) return NextResponse.json({ ok: true });

  await trackAbandonedCart({ email, name: body?.name, phone: body?.phone, cart, total: totals.total });
  return NextResponse.json({ ok: true });
}

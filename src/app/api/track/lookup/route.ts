import { NextResponse } from "next/server";
import { findOrderForCustomer } from "@/lib/server/orders";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const number = String(body?.number ?? "");
  const email = String(body?.email ?? "");
  if (!number || !email) return NextResponse.json({ error: "Enter your order number and email" }, { status: 400 });
  const o = await findOrderForCustomer(number, email);
  // Same message whether the order or the email is wrong, so order numbers can't be probed.
  if (!o) return NextResponse.json({ error: "We couldn't find an order with those details" }, { status: 404 });
  return NextResponse.json({ url: `/track/${o.number}?t=${o.accessToken}` });
}

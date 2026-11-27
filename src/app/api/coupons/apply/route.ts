import { NextResponse } from "next/server";
import { findUsableCoupon } from "@/lib/server/store";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const r = await findUsableCoupon(String(body?.code ?? ""));
  if ("error" in r) return NextResponse.json({ error: r.error }, { status: 400 });
  return NextResponse.json({ coupon: r.coupon });
}

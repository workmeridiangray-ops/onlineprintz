import { NextResponse } from "next/server";
import { checkServiceability } from "@/lib/server/shiprocket";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const pincode = url.searchParams.get("pincode") ?? "";
  const weight = Math.min(50, Math.max(0.1, Number(url.searchParams.get("weight") ?? 0.5) || 0.5));
  if (!/^[1-9]\d{5}$/.test(pincode)) return NextResponse.json({ error: "Enter a valid 6-digit pincode" }, { status: 400 });
  try {
    return NextResponse.json(await checkServiceability(pincode, weight));
  } catch (e) {
    console.error("serviceability", e);
    return NextResponse.json({ error: "Couldn't check delivery right now" }, { status: 502 });
  }
}

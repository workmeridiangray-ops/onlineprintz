import { NextResponse } from "next/server";
import { MAX_BYTES, checkLocalSignature, r2Enabled, writeLocal } from "@/lib/server/storage";

// Dev-only stand-in for R2: accepts a signed PUT and writes to ./data/uploads.
export async function PUT(req: Request) {
  if (r2Enabled) return NextResponse.json({ error: "Not used when R2 is configured" }, { status: 404 });
  const u = new URL(req.url);
  const key = u.searchParams.get("key") ?? "";
  const exp = Number(u.searchParams.get("exp"));
  const sig = u.searchParams.get("sig") ?? "";
  if (!(key.startsWith("artwork/") || key.startsWith("media/")) || !checkLocalSignature(key, exp, sig)) return NextResponse.json({ error: "Upload link expired" }, { status: 403 });
  const body = await req.arrayBuffer();
  if (body.byteLength > MAX_BYTES) return NextResponse.json({ error: "File too large" }, { status: 413 });
  await writeLocal(key, body);
  return NextResponse.json({ ok: true });
}

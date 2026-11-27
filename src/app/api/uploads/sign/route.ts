import { NextResponse } from "next/server";
import { newKey, r2Enabled, uploadUrl, validateFile } from "@/lib/server/storage";

// Step 1 of an artwork upload: the browser asks for a one-time URL, then PUTs the file straight to storage.
// Large print files never pass through our server (avoids Vercel's 4.5 MB request limit).
export async function POST(req: Request) {
  // Local disk storage only works on a server with a persistent disk (dev, or a VPS with ALLOW_LOCAL_UPLOADS=1).
  if (!r2Enabled && process.env.NODE_ENV === "production" && process.env.ALLOW_LOCAL_UPLOADS !== "1")
    return NextResponse.json({ error: "File uploads aren't configured yet — you can send your file after ordering." }, { status: 503 });
  const body = await req.json().catch(() => null);
  const name = String(body?.name ?? "").slice(0, 200);
  const size = Number(body?.size ?? 0);
  const type = String(body?.type || "application/octet-stream").slice(0, 100);
  const err = validateFile(name, size);
  if (err) return NextResponse.json({ error: err }, { status: 400 });
  const key = newKey(name);
  return NextResponse.json({ key, url: await uploadUrl(key, type), contentType: type });
}

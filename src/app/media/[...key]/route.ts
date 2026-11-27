import { NextResponse } from "next/server";
import { readObject } from "@/lib/server/storage";

// Serves PUBLIC product/category images only (keys under media/). Customer artwork is never served here.
// In production, point NEXT_PUBLIC_MEDIA_BASE at the R2 bucket's public domain to skip this route entirely.
const TYPES: Record<string, string> = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", avif: "image/avif", gif: "image/gif" };

export async function GET(_req: Request, { params }: { params: Promise<{ key: string[] }> }) {
  const key = (await params).key.join("/");
  if (!key.startsWith("media/") || key.includes("..")) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const ext = key.split(".").pop()!.toLowerCase();
  const body = await readObject(key);
  if (!body) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return new NextResponse(Buffer.from(body), { headers: { "Content-Type": TYPES[ext] ?? "application/octet-stream", "Cache-Control": "public, max-age=31536000, immutable" } });
}

export const dynamic = "force-dynamic";

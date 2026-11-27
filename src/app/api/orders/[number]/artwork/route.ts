import { NextResponse } from "next/server";
import { getOrder, setItemFile, tokenMatches } from "@/lib/server/orders";
import { fileExists } from "@/lib/server/storage";

// Customer uploads (or replaces a rejected) file after ordering, from the tracking page.
export async function POST(req: Request, { params }: { params: Promise<{ number: string }> }) {
  const { number } = await params;
  const body = await req.json().catch(() => null);
  const o = await getOrder(number);
  if (!o || !tokenMatches(o, body?.t)) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (!["paid", "file_check", "pending_payment"].includes(o.status))
    return NextResponse.json({ error: "Files can't be changed once printing has started. Contact support." }, { status: 409 });
  const item = o.items.find((i) => i.id === Number(body?.itemId));
  if (!item) return NextResponse.json({ error: "Item not found" }, { status: 404 });
  if (item.fileStatus === "approved") return NextResponse.json({ error: "This file is already approved" }, { status: 409 });
  const key = String(body?.key ?? "");
  if (!/^artwork\/[\w\-./]+$/.test(key) || key.includes("..") || !(await fileExists(key)))
    return NextResponse.json({ error: "Upload not found — please try again" }, { status: 400 });
  await setItemFile(number, item.id, { fileKey: key, fileName: String(body?.name ?? "artwork").slice(0, 200), fileStatus: "uploaded", fileNote: null }, "customer");
  return NextResponse.json({ ok: true });
}

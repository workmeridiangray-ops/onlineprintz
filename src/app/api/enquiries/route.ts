import { NextResponse } from "next/server";
import { createEnquiry } from "@/lib/server/admin-data";
import { fileExists } from "@/lib/server/storage";
import { notifyTeam } from "@/lib/server/email";

// Public: bulk/custom quote requests, contact messages and vendor applications.
const hits = new Map<string, number[]>();
function rateLimited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 5;
}

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
  if (rateLimited(ip)) return NextResponse.json({ error: "Too many requests — please try again in a few minutes" }, { status: 429 });
  const b = await req.json().catch(() => null);
  if (b?.website) return NextResponse.json({ ok: true }); // honeypot: bots fill hidden fields
  const type = b?.type === "contact" ? "contact" : b?.type === "vendor" ? "vendor" : "quote";
  const name = String(b?.name ?? "").trim();
  const email = String(b?.email ?? "").trim().toLowerCase();
  const phone = String(b?.phone ?? "").trim();
  let message = String(b?.message ?? "").trim();
  if (type === "vendor") {
    if (String(b?.company ?? "").trim().length < 2) return NextResponse.json({ error: "Enter your business name" }, { status: 400 });
    if (String(b?.product ?? "").trim().length < 2) return NextResponse.json({ error: "Tell us what products you make or supply" }, { status: 400 });
  }
  if (name.length < 2) return NextResponse.json({ error: "Enter your name" }, { status: 400 });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ error: "Enter a valid email" }, { status: 400 });
  if (!/^[6-9]\d{9}$/.test(phone.replace(/\D/g, "").slice(-10))) return NextResponse.json({ error: "Enter a valid 10-digit mobile number" }, { status: 400 });
  if (message.length < 10) return NextResponse.json({ error: type === "vendor" ? "Tell us a little more about your business" : "Tell us a little more about what you need" }, { status: 400 });
  if (type === "vendor") {
    // Vendor-only fields are folded into the message so they show in the existing enquiry inbox.
    const extra = [
      ["Business type", b?.businessType],
      ["Location", b?.location],
      ["GSTIN", b?.gstin],
      ["Website / catalogue", b?.website_url],
    ]
      .map(([k, v]) => [k, String(v ?? "").trim().slice(0, 200)])
      .filter(([, v]) => v)
      .map(([k, v]) => `${k}: ${v}`)
      .join("\n");
    if (extra) message = `${extra}\n\n${message}`;
  }
  let fileKey: string | null = null;
  if (b?.fileKey && /^artwork\/[\w\-./]+$/.test(b.fileKey) && !b.fileKey.includes("..") && (await fileExists(b.fileKey))) fileKey = b.fileKey;

  const row = await createEnquiry({
    type,
    name: name.slice(0, 100),
    email,
    phone: phone.slice(0, 20),
    company: String(b?.company ?? "").trim().slice(0, 100) || null,
    product: String(b?.product ?? "").trim().slice(0, 100) || null,
    quantity: String(b?.quantity ?? "").trim().slice(0, 40) || null,
    message: message.slice(0, 4000),
    fileKey,
    fileName: fileKey ? String(b?.fileName ?? "attachment").slice(0, 200) : null,
  });
  await notifyTeam(`New ${type === "quote" ? "quote request" : type === "vendor" ? "vendor application" : "message"} from ${row.name}`, `<p><b>${row.name}</b> (${row.email}, ${row.phone})${row.company ? ` — ${row.company}` : ""}</p><p>${row.product ?? ""} ${row.quantity ? `× ${row.quantity}` : ""}</p><p style="white-space:pre-wrap">${row.message.replace(/</g, "&lt;")}</p>`).catch((e) => console.error(e));
  return NextResponse.json({ ok: true, id: row.id });
}

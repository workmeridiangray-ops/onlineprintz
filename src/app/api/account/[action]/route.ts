import { NextResponse } from "next/server";
import { customerEmail, requestCode, signOutCustomer, verifyCode } from "@/lib/server/customer-auth";
import { getOrder, ordersForEmail } from "@/lib/server/orders";
import { loadCatalog } from "@/lib/server/store";
import { addMessage, getEnquiry } from "@/lib/server/admin-data";
import { notifyTeam } from "@/lib/server/email";

const bad = (error: string, status = 400) => NextResponse.json({ error }, { status });

export async function POST(req: Request, { params }: { params: Promise<{ action: string }> }) {
  const { action } = await params;
  const b = await req.json().catch(() => ({}));
  try {
    switch (action) {
      case "request": {
        const email = String(b.email ?? "");
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return bad("Enter a valid email");
        const devCode = await requestCode(email);
        return NextResponse.json({ ok: true, devCode });
      }
      case "verify":
        await verifyCode(String(b.email ?? ""), String(b.code ?? ""));
        return NextResponse.json({ ok: true });
      case "logout":
        await signOutCustomer();
        return NextResponse.json({ ok: true });
      case "reorder": {
        const email = await customerEmail();
        if (!email) return bad("Sign in first", 401);
        const o = await getOrder(String(b.number ?? ""));
        if (!o || o.email !== email) return bad("Order not found", 404);
        const { products } = await loadCatalog();
        const lines = o.items
          .filter((i) => products.some((p) => p.slug === i.slug && p.active !== false))
          .map((i) => ({
            slug: i.slug,
            options: JSON.parse(i.optionsJson),
            quantity: i.quantity,
            pages: i.pages ?? undefined,
            colorPages: i.colorPages ?? undefined,
            // Reuse the approved file unless it has already moved to the Drive archive.
            fileKey: i.fileStatus === "approved" && !i.archivedAt ? i.fileKey ?? undefined : undefined,
            artworkName: i.fileStatus === "approved" && !i.archivedAt ? i.fileName ?? undefined : undefined,
            note: i.note ?? undefined,
          }));
        if (!lines.length) return bad("These products are no longer available");
        return NextResponse.json({ lines, skipped: o.items.length - lines.length });
      }
      case "ticket-reply": {
        const email = await customerEmail();
        if (!email) return bad("Sign in first", 401);
        const id = Number(b.id);
        const e = await getEnquiry(id);
        if (!e || e.email !== email) return bad("Not found", 404);
        await addMessage(id, "customer", String(b.message ?? ""));
        await notifyTeam(`Reply on enquiry #${id} from ${email}`, `<p>${String(b.message ?? "").replace(/</g, "&lt;")}</p>`).catch((err) => console.error("notifyTeam failed", err));
        return NextResponse.json({ ok: true });
      }
    }
  } catch (e) {
    return bad(e instanceof Error ? e.message : "Failed");
  }
  return bad("Unknown", 404);
}

export async function GET(_req: Request, { params }: { params: Promise<{ action: string }> }) {
  const { action } = await params;
  if (action !== "me") return bad("Unknown", 404);
  const email = await customerEmail();
  if (!email) return NextResponse.json({ email: null, profile: null });
  const [last] = await ordersForEmail(email);
  return NextResponse.json({
    email,
    profile: last
      ? { name: last.name, email, phone: last.phone, company: last.company ?? "", gstin: last.gstin ?? "", address: last.address, city: last.city, state: last.state, pincode: last.pincode }
      : { email },
  });
}

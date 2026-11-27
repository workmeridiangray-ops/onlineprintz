import fs from "fs";
import { NextResponse } from "next/server";
import { checkPassword, endSession, isAdmin, startSession } from "@/lib/server/admin-auth";
import { addNote, getOrder, setItemFile, setShipment, setStatus } from "@/lib/server/orders";
import { ORDER_STATUSES, type OrderStatus } from "@/lib/server/schema";
import { downloadUrl, localPath } from "@/lib/server/storage";
import { assignAwb, createShipment, shiprocketEnabled } from "@/lib/server/shiprocket";
import { stateName } from "@/lib/checkout-schema";

// All admin actions in one router: /api/admin/login, /logout, /orders/:number/{file,status,shipment,note}, /files/:number/:itemId
const bad = (error: string, status = 400) => NextResponse.json({ error }, { status });

export async function POST(req: Request, { params }: { params: Promise<{ action: string[] }> }) {
  const parts = (await params).action;
  const body = await req.json().catch(() => ({}));

  if (parts[0] === "login") {
    if (!checkPassword(String(body.password ?? ""))) return bad("Wrong password", 401);
    await startSession();
    return NextResponse.json({ ok: true });
  }
  if (!(await isAdmin())) return bad("Not signed in", 401);
  if (parts[0] === "logout") {
    await endSession();
    return NextResponse.json({ ok: true });
  }

  if (parts[0] !== "orders" || parts.length !== 3) return bad("Unknown action", 404);
  const [, number, action] = parts;
  const o = await getOrder(number);
  if (!o) return bad("Order not found", 404);

  try {
    switch (action) {
      case "file": {
        const itemId = Number(body.itemId);
        if (body.decision === "approve") await setItemFile(number, itemId, { fileStatus: "approved", fileNote: null }, "admin");
        else if (body.decision === "reject") {
          const note = String(body.note ?? "").trim();
          if (!note) return bad("Tell the customer what to fix");
          await setItemFile(number, itemId, { fileStatus: "rejected", fileNote: note.slice(0, 500) }, "admin");
        } else return bad("Unknown decision");
        return NextResponse.json({ ok: true });
      }
      case "status": {
        const status = String(body.status) as OrderStatus;
        if (!ORDER_STATUSES.includes(status) || status === "pending_payment") return bad("Invalid status");
        if (status === "printing" && o.items.some((i) => i.fileStatus !== "approved")) return bad("Approve every file before printing");
        if (status === "dispatched" && !o.awb) return bad("Add the AWB / tracking number before marking dispatched");
        await setStatus(number, status, "admin", body.note ? String(body.note).slice(0, 300) : undefined);
        return NextResponse.json({ ok: true });
      }
      case "shipment": {
        if (body.mode === "shiprocket") {
          if (!shiprocketEnabled) return bad("Shiprocket isn't connected yet — add the AWB manually");
          const created = (await createShipment({
            orderId: o.number,
            date: new Date().toISOString().slice(0, 16).replace("T", " "),
            customer: { name: o.name, email: o.email, phone: o.phone, address: o.address, city: o.city, state: stateName(o.state), pincode: o.pincode },
            items: o.items.map((i) => ({ name: i.name, sku: i.slug, units: i.quantity, sellingPrice: Math.round((i.subtotal / i.quantity) * 100) / 100, hsn: i.hsn })),
            subTotal: o.subtotal,
            weightKg: o.weightKg,
          })) as { order_id?: number; shipment_id?: number };
          await setShipment(number, { shiprocketOrderId: created.order_id ? String(created.order_id) : null });
          if (created.shipment_id) {
            const awb = await assignAwb(created.shipment_id);
            await setShipment(number, awb);
          }
          return NextResponse.json({ ok: true });
        }
        const awb = String(body.awb ?? "").trim();
        if (!awb) return bad("Enter the AWB number");
        await setShipment(number, {
          awb: awb.slice(0, 60),
          courier: String(body.courier ?? "").trim().slice(0, 60) || null,
          trackingUrl: String(body.trackingUrl ?? "").trim().slice(0, 300) || null,
        });
        return NextResponse.json({ ok: true });
      }
      case "note": {
        const msg = String(body.message ?? "").trim();
        if (!msg) return bad("Empty note");
        await addNote(number, msg.slice(0, 1000));
        return NextResponse.json({ ok: true });
      }
    }
  } catch (e) {
    return bad(e instanceof Error ? e.message : "Action failed", 500);
  }
  return bad("Unknown action", 404);
}

export async function GET(_req: Request, { params }: { params: Promise<{ action: string[] }> }) {
  const parts = (await params).action;
  if (!(await isAdmin())) return bad("Not signed in", 401);
  if (parts[0] === "files" && parts.length === 3) {
    const o = await getOrder(parts[1]);
    const item = o?.items.find((i) => i.id === Number(parts[2]));
    if (!item?.fileKey) return bad("File not found", 404);
    const name = item.fileName || item.fileKey.split("/").pop()!;
    const url = await downloadUrl(item.fileKey, name);
    if (url) return NextResponse.redirect(url);
    const p = localPath(item.fileKey);
    if (!fs.existsSync(p)) return bad("File missing from storage", 404);
    return new NextResponse(fs.readFileSync(p), { headers: { "Content-Disposition": `attachment; filename="${name.replace(/"/g, "")}"`, "Content-Type": "application/octet-stream" } });
  }
  return bad("Unknown", 404);
}

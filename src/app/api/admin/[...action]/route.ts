import fs from "fs";
import { NextResponse } from "next/server";
import { can, currentStaff, endSession, saveStaff, signIn } from "@/lib/server/admin-auth";
import { addNote, createOrder, customerUsedCoupon, getOrder, markPaid, refundOrder, setItemFile, setShipment, setStatus } from "@/lib/server/orders";
import { priceOrder } from "@/lib/order";
import { sanitizeCart, validateCustomer, type Customer } from "@/lib/checkout-schema";
import { razorpayEnabled, refundPayment } from "@/lib/server/razorpay";
import { cancelQuote, markQuotePaidByBank, saveQuote, sendQuote, type QuoteInput } from "@/lib/server/quotes";
import type { Perm } from "@/lib/roles";
import { ORDER_STATUSES, type OrderStatus } from "@/lib/server/schema";
import { downloadUrl, localPath, newKey, uploadUrl, validateImage } from "@/lib/server/storage";
import { applyRateSheet, findUsableCoupon, loadCatalog, readRateSheet, saveCategories, saveProduct, saveSettings, toPublic, DEFAULT_SETTINGS, type BusinessSettings } from "@/lib/server/store";
import { adjustPrices } from "@/lib/adjust-prices";
import { validateProduct } from "@/lib/server/validate-product";
import { addMessage, getEnquiry, saveCoupon, setCouponActive, updateEnquiry } from "@/lib/server/admin-data";
import { remindCartNow } from "@/lib/server/abandoned-carts";
import { deleteReview, setReviewApproved } from "@/lib/server/reviews";
import { sendPlain } from "@/lib/server/email";
import { creditNoteCsv, gstReportCsv } from "@/lib/server/reports";
import { runArchive } from "@/lib/server/archive";
import { disconnect as disconnectDrive, driveStatus } from "@/lib/server/drive";
import { GST_STATE_CODES, INDIAN_STATES } from "@/lib/gst";
import type { Category, Product } from "@/lib/types";
import { assignAwb, createShipment, generateLabel, shiprocketEnabled } from "@/lib/server/shiprocket";
import { stateName } from "@/lib/checkout-schema";

// All admin actions in one router: /api/admin/login, /logout, /orders/:number/{file,status,shipment,note}, /files/:number/:itemId
const bad = (error: string, status = 400) => NextResponse.json({ error }, { status });

/** Permission each action needs. Anything not listed is refused. */
const NEEDS: [prefix: string, perm: Perm][] = [
  ["media/", "catalog"], ["products/", "catalog"], ["materials/", "catalog"], ["categories/", "catalog"],
  ["settings/", "settings"], ["archive/", "settings"], ["drive/", "settings"], ["staff/", "staff"],
  ["coupons/", "customers"], ["abandoned-carts/", "customers"], ["reviews/", "customers"],
  ["enquiries/", "enquiries"], ["quotes/", "enquiries"], ["enquiry-file/", "enquiries"],
  ["orders/create-manual", "create_orders"], ["orders/", "orders"], ["files/", "orders"], ["reports/", "reports"],
];
async function denied(path: string) {
  if (!(await currentStaff())) return bad("Not signed in", 401);
  const perm = /^orders\/[^/]+\/refund$/.test(path) || path === "quotes/bank-paid" ? "refunds" : NEEDS.find(([p]) => path.startsWith(p))?.[1];
  return perm && (await can(perm)) ? null : bad("Your login doesn't have access to this. Ask the owner.", 403);
}

export async function POST(req: Request, { params }: { params: Promise<{ action: string[] }> }) {
  const parts = (await params).action;
  const body = await req.json().catch(() => ({}));

  if (parts[0] === "login") {
    try {
      await signIn(String(body.email ?? ""), String(body.password ?? ""), req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local");
    } catch (e) {
      return bad(e instanceof Error ? e.message : "Sign-in failed", 401);
    }
    return NextResponse.json({ ok: true });
  }
  if (parts[0] === "logout") {
    await endSession();
    return NextResponse.json({ ok: true });
  }

  const no = await denied(parts.join("/"));
  if (no) return no;

  try {
    switch (parts.join("/")) {
      case "staff/save":
        await saveStaff(body);
        return NextResponse.json({ ok: true });
      case "quotes/save":
        return NextResponse.json({ ok: true, number: await saveQuote(body.quote as QuoteInput) });
      case "quotes/send":
        await sendQuote(String(body.number));
        return NextResponse.json({ ok: true });
      case "quotes/cancel":
        await cancelQuote(String(body.number));
        return NextResponse.json({ ok: true });
      case "quotes/bank-paid":
        return NextResponse.json({ ok: true, order: await markQuotePaidByBank(String(body.number), String(body.reference ?? "")) });
      case "media/sign": {
        const name = String(body.name ?? "");
        const err = validateImage(name, Number(body.size));
        if (err) return bad(err);
        const key = newKey(name, "media");
        const type = String(body.type || "image/jpeg");
        return NextResponse.json({ key, url: await uploadUrl(key, type), contentType: type });
      }
      case "products/save": {
        const prod = body.product as Product;
        const cat = await loadCatalog();
        const err = validateProduct(prod, cat.categories);
        if (err) return bad(err);
        const exists = cat.products.some((x) => x.slug === prod.slug);
        if (body.isNew && exists) return bad("A product with this URL already exists");
        if (!body.isNew && !exists) return bad("Product not found", 404);
        // Only media keys we issued may be attached as images.
        const okKey = (k: unknown) => typeof k === "string" && /^media\/[\w\-./]+$/.test(k) && !k.includes("..");
        prod.images = (prod.images ?? []).filter(okKey).slice(0, 12);
        for (const g of prod.options) {
          if (g.display && !["dropdown", "tiles", "swatches"].includes(g.display)) delete g.display;
          for (const c of g.choices) if (c.image && !okKey(c.image)) delete c.image;
        }
        await saveProduct(prod, { isNew: !!body.isNew });
        return NextResponse.json({ ok: true });
      }
      case "products/publish": {
        const slugs = new Set(Array.isArray(body.slugs) ? body.slugs.map(String) : []);
        const cat = await loadCatalog();
        const targets = cat.products.filter((p) => slugs.has(p.slug) && p.active === false);
        if (!targets.length) return bad("Pick at least one draft");
        for (const p of targets) {
          const err = validateProduct(p, cat.categories);
          if (err) return bad(`${p.name}: ${err}`);
        }
        for (const p of targets) await saveProduct({ ...p, active: true }, { isNew: false });
        return NextResponse.json({ ok: true, count: targets.length });
      }
      case "products/apply-sheet": {
        const sheet = readRateSheet();
        if (!sheet) return bad("No rate sheet file found in this deployment");
        return NextResponse.json({ ok: true, ...(await applyRateSheet(sheet)) });
      }
      case "products/adjust-all": {
        const pct = Number(body.pct);
        if (!Number.isFinite(pct) || pct === 0 || pct <= -90 || pct > 300) return bad("Enter a percentage between -90 and 300");
        const cat = await loadCatalog();
        const targets = cat.products.filter((p) => !body.category || p.category === body.category);
        for (const p of targets) await saveProduct(adjustPrices(p, pct), { isNew: false });
        return NextResponse.json({ ok: true, count: targets.length });
      }
      case "materials/photo": {
        // One photo for a material name → every swatch choice with that exact label, across all products.
        const label = String(body.label ?? "").trim();
        const key = body.key === null ? null : String(body.key ?? "");
        if (!label) return bad("Missing material name");
        if (key !== null && (!/^media\/[\w\-./]+$/.test(key) || key.includes(".."))) return bad("Bad image");
        const { optionDisplay } = await import("@/lib/catalog");
        const cat = await loadCatalog();
        let count = 0;
        for (const p of cat.products) {
          let changed = false;
          for (const g of p.options)
            if (optionDisplay(g) === "swatches")
              for (const c of g.choices)
                if (c.label.trim().toLowerCase() === label.toLowerCase()) {
                  if (key) c.image = key;
                  else delete c.image;
                  changed = true;
                }
          if (changed) {
            await saveProduct(p, { isNew: false });
            count++;
          }
        }
        return NextResponse.json({ ok: true, products: count });
      }
      case "categories/save": {
        const list = (body.categories as Category[]) ?? [];
        if (!list.length || list.some((c) => !/^[a-z0-9-]+$/.test(c.id) || !c.name?.trim())) return bad("Each category needs a name");
        await saveCategories(list.map((c) => ({ id: c.id, name: c.name.trim().slice(0, 60), blurb: String(c.blurb ?? "").slice(0, 140), image: c.image })));
        return NextResponse.json({ ok: true });
      }
      case "settings/save": {
        const s = { ...DEFAULT_SETTINGS, ...(body.settings as BusinessSettings) };
        s.gstin = String(s.gstin ?? "").toUpperCase().trim();
        if (s.gstin) {
          if (!/^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(s.gstin)) return bad("GSTIN format looks wrong (15 characters, e.g. 19ABCDE1234F1Z5)");
          const st = GST_STATE_CODES[s.gstin.slice(0, 2)];
          if (st && st !== s.state) return bad(`This GSTIN is registered in ${INDIAN_STATES.find((x) => x.code === st)?.name}. Set the business state to match.`);
        }
        if (!INDIAN_STATES.some((x) => x.code === s.state)) return bad("Choose the business state");
        if (!s.legalName?.trim() || !s.storeName?.trim()) return bad("Business name is required");
        s.freeShippingAbove = Math.max(0, Number(s.freeShippingAbove) || 0);
        s.flatShipping = Math.max(0, Number(s.flatShipping) || 0);
        s.archiveAfterDays = Math.min(365, Math.max(1, Math.round(Number(s.archiveAfterDays) || 30)));
        s.invoicePrefix = String(s.invoicePrefix || "OPZ").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 4) || "OPZ";
        s.lutNumber = String(s.lutNumber ?? "").trim().toUpperCase().slice(0, 40);
        s.bankDetails = String(s.bankDetails ?? "").trim().slice(0, 1000);
        await saveSettings(s);
        return NextResponse.json({ ok: true });
      }
      case "archive/run": {
        if (!(await driveStatus()).connected) return bad("Connect Google Drive first");
        return NextResponse.json(await runArchive({ limit: 25 }));
      }
      case "drive/disconnect":
        await disconnectDrive();
        return NextResponse.json({ ok: true });
      case "coupons/save":
        await saveCoupon(body.coupon, !!body.isNew);
        return NextResponse.json({ ok: true });
      case "coupons/toggle":
        await setCouponActive(String(body.code), !!body.active);
        return NextResponse.json({ ok: true });
      case "abandoned-carts/remind":
        await remindCartNow(String(body.email ?? ""));
        return NextResponse.json({ ok: true });
      case "reviews/approve":
        await setReviewApproved(Number(body.id), Boolean(body.approved));
        return NextResponse.json({ ok: true });
      case "reviews/delete":
        await deleteReview(Number(body.id));
        return NextResponse.json({ ok: true });
      case "orders/create-manual": {
        // Staff-placed order (phone/walk-in). Reuses the public cart pricing pipeline
        // so totals, GST and stock rules are identical to the storefront, but is created
        // by an admin and can be marked paid immediately for cash/UPI collected offline.
        const cart = sanitizeCart(body?.cart);
        const customer = body?.customer as Customer;
        if (!cart) return bad("Cart is empty");
        const err = validateCustomer(customer ?? {});
        if (err) return bad(err);

        const catalog = await loadCatalog();
        let coupon = null;
        if (body?.coupon) {
          const r = await findUsableCoupon(String(body.coupon));
          if ("error" in r) return bad(`Coupon: ${r.error}`);
          if (r.coupon.perCustomerOnce && (await customerUsedCoupon(customer.email, r.coupon.code)))
            return bad(`${r.coupon.code} has already been used by this customer`);
          coupon = r.coupon;
        }
        const totals = priceOrder(cart, customer.state, { products: catalog.products, settings: toPublic(catalog.settings), coupon });
        if (coupon && totals.couponError) return bad(totals.couponError);
        if (!totals.valid) return bad(totals.lines.find((l) => l.error)?.error ?? "Cart has an invalid item");

        const number = `OPZ-${Math.random().toString(36).slice(2, 7).toUpperCase()}${Date.now().toString(36).slice(-3).toUpperCase()}`;
        await createOrder({ number, cart, customer, totals, products: catalog.products });
        if (body?.markPaid) await markPaid({ number }, null);
        return NextResponse.json({ ok: true, number });
      }
      case "enquiries/update":
        await updateEnquiry(Number(body.id), { status: body.status, notes: body.notes });
        return NextResponse.json({ ok: true });
      case "enquiries/reply": {
        const id = Number(body.id);
        const e = await getEnquiry(id);
        if (!e) return bad("Enquiry not found", 404);
        await addMessage(id, "admin", String(body.message ?? ""));
        const html = `<div style="font-family:Arial,sans-serif;color:#071B3A;max-width:520px;margin:auto;padding:24px">
          <p style="color:#5B6B82;margin:0 0 10px">Re: your message to Online Printz</p>
          <p style="white-space:pre-wrap">${String(body.message ?? "").replace(/</g, "&lt;")}</p>
          <p style="margin-top:20px;font-size:13px;color:#5B6B82">Reply to this email and we'll see it.</p>
        </div>`;
        await sendPlain(e.email, "Reply from Online Printz", html).catch((err) => console.error("enquiry reply email failed", err));
        return NextResponse.json({ ok: true });
      }
    }
  } catch (e) {
    return bad(e instanceof Error ? e.message : "Action failed", 400);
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
        if (!ORDER_STATUSES.includes(status) || ["pending_payment", "refunded"].includes(status)) return bad("Invalid status");
        if (o.status === "refunded" || o.status === "pending_payment") return bad("This order can't change status");
        if (status === "printing" && o.items.some((i) => i.fileStatus !== "approved")) return bad("Approve every file before printing");
        if (status === "dispatched" && !o.awb) return bad("Add the AWB / tracking number before marking dispatched");
        await setStatus(number, status, "admin", body.note ? String(body.note).slice(0, 300) : undefined);
        return NextResponse.json({ ok: true });
      }
      case "shipment": {
        if (body.mode === "shiprocket") {
          if (o.country !== "India") return bad("Shiprocket booking here covers Indian addresses only. Book the export courier separately and add its tracking number.");
          if (!shiprocketEnabled) return bad("Shiprocket isn't connected yet — add the AWB manually");
          const created = (await createShipment({
            orderId: o.number,
            date: new Date().toISOString().slice(0, 16).replace("T", " "),
            customer: { name: o.name, email: o.email, phone: o.phone, address: o.address, city: o.city, state: stateName(o.state), pincode: o.pincode },
            items: o.items.map((i) => ({ name: i.name, sku: i.slug, units: i.quantity, sellingPrice: Math.round((i.subtotal / i.quantity) * 100) / 100, hsn: i.hsn })),
            subTotal: o.subtotal,
            weightKg: o.weightKg,
          })) as { order_id?: number; shipment_id?: number };
          await setShipment(number, { shiprocketOrderId: created.order_id ? String(created.order_id) : null, shiprocketShipmentId: created.shipment_id ? String(created.shipment_id) : null });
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
      case "label": {
        if (!o.shiprocketShipmentId) return bad("No Shiprocket shipment on this order yet — book it with Shiprocket first");
        const url = await generateLabel(o.shiprocketShipmentId);
        return NextResponse.json({ ok: true, url });
      }
      case "refund": {
        const outside = Boolean(body.outside); // money already returned another way; only record it
        if (!outside && !o.razorpayPaymentId) return bad("This order wasn't paid through Razorpay. Return the money yourself, then tick the box to record it.");
        if (!outside && !razorpayEnabled) return bad("Razorpay isn't connected, so no refund was made");
        await refundOrder(
          number,
          Number(body.amount),
          String(body.note ?? "").trim().slice(0, 300),
          outside
            ? null
            : async (row, inr, everything) => {
                // Overseas payments are refunded in the currency the customer paid in.
                const minor = Math.round((row.foreignTotal ? (row.foreignTotal * inr) / row.total : inr) * 100);
                try {
                  const r = await refundPayment(row.razorpayPaymentId!, everything ? undefined : minor);
                  return r.id;
                } catch (e) {
                  const d = (e as { error?: { description?: string } })?.error?.description ?? (e instanceof Error ? e.message : "unknown error");
                  throw new Error(`Razorpay refund failed: ${d}. Nothing was changed.`);
                }
              },
        );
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
  const no = await denied(parts.join("/"));
  if (no) return no;
  if (parts[0] === "reports" && (parts[1] === "gst.csv" || parts[1] === "credit-notes.csv")) {
    const month = new URL(_req.url).searchParams.get("month") ?? new Date().toISOString().slice(0, 7);
    if (!/^\d{4}-\d{2}$/.test(month)) return bad("Bad month");
    const credit = parts[1] === "credit-notes.csv";
    const csv = credit ? await creditNoteCsv(month) : await gstReportCsv(month);
    return new NextResponse(csv, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${credit ? "credit-notes" : "gst-register"}-${month}.csv"` } });
  }
  if (parts[0] === "enquiry-file" && parts[1]) {
    const { getEnquiry } = await import("@/lib/server/admin-data");
    const e = await getEnquiry(Number(parts[1]));
    // /enquiry-file/:id → main attachment; /enquiry-file/:id/:n → extra attachment n
    let key = e?.fileKey ?? null;
    let name = e?.fileName || "attachment";
    if (parts[2] !== undefined) {
      const extra = (e?.extraFiles ? (JSON.parse(e.extraFiles) as { key: string; name: string }[]) : [])[Number(parts[2])];
      key = extra?.key ?? null;
      name = extra?.name || "attachment";
    }
    if (!key) return bad("File not found", 404);
    const url = await downloadUrl(key, name);
    if (url) return NextResponse.redirect(url);
    const p = localPath(key);
    if (!fs.existsSync(p)) return bad("File missing", 404);
    return new NextResponse(fs.readFileSync(p), { headers: { "Content-Disposition": `attachment; filename="${name.replace(/"/g, "")}"` } });
  }
  if (parts[0] === "files" && parts.length === 3) {
    const o = await getOrder(parts[1]);
    const item = o?.items.find((i) => i.id === Number(parts[2]));
    if (item?.archivedAt && item.driveLink) return NextResponse.redirect(item.driveLink);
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

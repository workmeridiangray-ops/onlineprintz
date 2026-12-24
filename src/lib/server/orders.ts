import "server-only";
import crypto from "crypto";
import { and, desc, eq, inArray, like, or, sql } from "drizzle-orm";
import { db, nextCounter, ready } from "./db";
import { coupons, creditNotes, customers, orderEvents, orderItems, orders, type FileStatus, type OrderStatus, STATUS_LABEL } from "./schema";
import { getSettings } from "./store";
import type { Product } from "@/lib/types";
import type { Customer } from "@/lib/checkout-schema";
import type { CartLine, OrderTotals } from "@/lib/order";
import { describeSelection } from "@/lib/catalog";
import { sendOrderEmail, SITE_URL, type OrderMessage } from "./email";
import { sendOrderWhatsApp } from "./whatsapp";
import { currentStaff } from "./admin-auth";

export type OrderRow = typeof orders.$inferSelect;
export type ItemRow = typeof orderItems.$inferSelect;
export type EventRow = typeof orderEvents.$inferSelect;
export type CreditNoteRow = typeof creditNotes.$inferSelect;
export type FullOrder = OrderRow & { items: ItemRow[]; events: EventRow[]; creditNotes: CreditNoteRow[] };

const now = () => new Date();

export async function logEvent(orderId: number, type: string, message: string, actor: "customer" | "admin" | "system") {
  // Staff actions are logged under the person's own name.
  const who = actor === "admin" ? ((await currentStaff().catch(() => null))?.name ?? "admin") : actor;
  await db.insert(orderEvents).values({ orderId, type, message, actor: who, createdAt: now() });
}

/** Email + WhatsApp (if opted in). A failed message never blocks the order; it is logged for staff instead. */
async function tell(kind: OrderMessage, o: FullOrder, extra?: Record<string, string>) {
  const results = await Promise.allSettled([sendOrderEmail(kind, o, extra), sendOrderWhatsApp(kind, o, extra)]);
  for (const [i, r] of results.entries())
    if (r.status === "rejected") {
      const channel = i ? "WhatsApp update" : "Email";
      console.error(`${channel} failed`, o.number, r.reason);
      await logEvent(o.id, "note", `${channel} (${kind.replace("_", " ")}) didn't reach the customer`, "system");
    }
}

export async function createOrder(input: {
  number: string;
  cart: CartLine[];
  customer: Customer;
  totals: OrderTotals;
  products: Product[];
  razorpayOrderId?: string;
}) {
  await ready();
  const c = input.customer;
  const email = c.email.trim().toLowerCase();
  await db
    .insert(customers)
    .values({ email, name: c.name, phone: c.phone, company: c.company || null, gstin: c.gstin?.toUpperCase() || null, createdAt: now() })
    .onConflictDoUpdate({ target: customers.email, set: { name: c.name, phone: c.phone, company: c.company || null, gstin: c.gstin?.toUpperCase() || null } });
  const [cust] = await db.select().from(customers).where(eq(customers.email, email));

  const [order] = await db
    .insert(orders)
    .values({
      number: input.number,
      accessToken: crypto.randomBytes(18).toString("base64url"),
      customerId: cust.id,
      status: "pending_payment",
      name: c.name,
      email,
      phone: c.phone,
      company: c.company || null,
      gstin: c.gstin?.toUpperCase() || null,
      address: c.address,
      city: c.city,
      state: c.state,
      pincode: c.pincode,
      subtotal: input.totals.subtotal,
      shipping: input.totals.shipping,
      taxJson: JSON.stringify(input.totals.taxes),
      taxTotal: input.totals.taxTotal,
      total: input.totals.total,
      weightKg: input.totals.weightKg,
      couponCode: input.totals.couponCode,
      discount: input.totals.discount,
      whatsappOptIn: Boolean(c.whatsapp),
      razorpayOrderId: input.razorpayOrderId ?? null,
      createdAt: now(),
    })
    .returning();

  await db.insert(orderItems).values(
    input.totals.lines.map((l) => {
      const src = input.cart.find((x) => x.id === l.id);
      return {
        orderId: order.id,
        slug: l.slug,
        name: l.name,
        optionsJson: JSON.stringify(l.options),
        summary: describeSelection(l, input.products),
        quantity: l.quantity,
        pages: l.pages ?? null,
        colorPages: l.colorPages ?? null,
        unitPrice: l.unitPrice,
        subtotal: l.subtotal,
        hsn: l.hsn,
        gstRate: l.gstRate,
        fileKey: src?.fileKey ?? null,
        fileName: src?.artworkName ?? null,
        fileStatus: (src?.fileKey ? "uploaded" : "missing") as FileStatus,
        note: src?.note ?? null,
      };
    }),
  );
  await logEvent(order.id, "status", "Order created, awaiting payment", "system");
  return order;
}

function financialYear(d: Date) {
  const y = d.getMonth() >= 3 ? d.getFullYear() : d.getFullYear() - 1; // Indian FY starts 1 April
  return `${y}-${String((y + 1) % 100).padStart(2, "0")}`;
}

/** GST caps invoice and credit note numbers at 16 characters, so the year is short (26-27) and the prefix at most 4. */
const docNumber = (prefix: string, fy: string, seq: number) => `${prefix.slice(0, 4)}/${fy.slice(2)}/${String(seq).padStart(5, "0")}`;

/** Idempotent: safe to call from both the checkout verify step and the Razorpay webhook. */
export async function markPaid(where: { number?: string; razorpayOrderId?: string }, paymentId: string | null, how?: string) {
  await ready();
  const cond = where.number ? eq(orders.number, where.number) : eq(orders.razorpayOrderId, where.razorpayOrderId!);
  const [o] = await db.select().from(orders).where(cond);
  if (!o) return null;
  if (o.status !== "pending_payment") return o; // already processed

  const fy = financialYear(now());
  const seq = await nextCounter(`invoice-${fy}`);
  const prefix = (await getSettings()).invoicePrefix || "OPZ";
  const invoiceNumber = docNumber(prefix, fy, seq);
  const [updated] = await db
    .update(orders)
    .set({ status: "file_check", paidAt: now(), razorpayPaymentId: paymentId, invoiceNumber })
    .where(and(eq(orders.id, o.id), eq(orders.status, "pending_payment")))
    .returning();
  if (!updated) return o; // lost a race with the webhook — the other call did the work

  if (o.couponCode) await db.update(coupons).set({ usedCount: sql`${coupons.usedCount} + 1` }).where(eq(coupons.code, o.couponCode));
  await logEvent(o.id, "payment", paymentId ? `Payment received (${paymentId})` : how ? `Payment received (${how})` : "Payment received (demo mode)", "system");
  await logEvent(o.id, "status", "Moved to file check", "system");
  const full = await getOrder(o.number);
  if (full) await tell("confirmed", full);
  return updated;
}

export async function getOrder(number: string): Promise<FullOrder | null> {
  await ready();
  const [o] = await db.select().from(orders).where(eq(orders.number, number));
  if (!o) return null;
  const items = await db.select().from(orderItems).where(eq(orderItems.orderId, o.id)).orderBy(orderItems.id);
  const events = await db.select().from(orderEvents).where(eq(orderEvents.orderId, o.id)).orderBy(desc(orderEvents.id));
  const notes = await db.select().from(creditNotes).where(eq(creditNotes.orderId, o.id)).orderBy(creditNotes.id);
  return { ...o, items, events, creditNotes: notes };
}

/** Constant-time token check for customer links. */
export function tokenMatches(order: OrderRow, token: string | null | undefined) {
  if (!token) return false;
  const a = Buffer.from(order.accessToken);
  const b = Buffer.from(token);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export async function findOrderForCustomer(number: string, email: string) {
  await ready();
  const [o] = await db
    .select()
    .from(orders)
    .where(and(eq(orders.number, number.trim().toUpperCase()), eq(orders.email, email.trim().toLowerCase())));
  return o ?? null;
}

export async function listOrders(opts: { status?: string; q?: string; limit?: number }) {
  await ready();
  const conds = [];
  if (opts.status === "needs_action") conds.push(inArray(orders.status, ["paid", "file_check"]));
  else if (opts.status && opts.status !== "all") conds.push(eq(orders.status, opts.status as OrderStatus));
  else conds.push(sql`${orders.status} != 'pending_payment'`);
  if (opts.q) {
    const q = `%${opts.q.trim()}%`;
    conds.push(or(like(orders.number, q), like(orders.name, q), like(orders.email, q), like(orders.phone, q))!);
  }
  const rows = await db.select().from(orders).where(and(...conds)).orderBy(desc(orders.id)).limit(opts.limit ?? 100);
  const ids = rows.map((r) => r.id);
  const items = ids.length ? await db.select().from(orderItems).where(inArray(orderItems.orderId, ids)) : [];
  return rows.map((r) => ({ ...r, items: items.filter((i) => i.orderId === r.id) }));
}

// ── Customers (one row per buyer, aggregated from their orders) ──────────────
export async function listCustomers(opts: { q?: string; limit?: number } = {}) {
  await ready();
  const conds = [];
  if (opts.q) {
    const q = `%${opts.q.trim()}%`;
    conds.push(or(like(customers.name, q), like(customers.email, q), like(customers.phone, q), like(customers.company, q))!);
  }
  const rows = await db.select().from(customers).where(conds.length ? and(...conds) : undefined).orderBy(desc(customers.id)).limit(opts.limit ?? 200);
  if (rows.length === 0) return [];
  const emails = rows.map((r) => r.email);
  const agg = await db
    .select({
      email: orders.email,
      orderCount: sql<number>`count(*)`,
      paidCount: sql<number>`sum(case when ${orders.status} != 'pending_payment' then 1 else 0 end)`,
      totalSpend: sql<number>`coalesce(sum(case when ${orders.status} != 'pending_payment' then ${orders.total} - ${orders.refundedAmount} else 0 end),0)`,
      lastOrderAt: sql<number>`max(${orders.createdAt})`,
    })
    .from(orders)
    .where(inArray(orders.email, emails))
    .groupBy(orders.email);
  const byEmail = Object.fromEntries(agg.map((a) => [a.email, a]));
  return rows
    .map((c) => ({ ...c, stats: byEmail[c.email] ?? { orderCount: 0, paidCount: 0, totalSpend: 0, lastOrderAt: null } }))
    .sort((a, b) => (b.stats.lastOrderAt ?? 0) - (a.stats.lastOrderAt ?? 0));
}

// ── Artwork tracker — every line item across open orders that still needs a
// file resolved (never uploaded, or uploaded but rejected at file check) ─────
export async function listArtworkIssues() {
  await ready();
  const rows = await db
    .select({ item: orderItems, order: orders })
    .from(orderItems)
    .innerJoin(orders, eq(orderItems.orderId, orders.id))
    .where(and(inArray(orderItems.fileStatus, ["missing", "rejected"]), sql`${orders.status} NOT IN ('pending_payment','cancelled','refunded','delivered')`))
    .orderBy(desc(orders.id));
  return rows;
}

// ── Production sheet — a printable worklist of everything currently approved
// and in production, grouped by product so the press can batch similar jobs ──
export async function productionSheet() {
  await ready();
  const rows = await db
    .select({ item: orderItems, order: orders })
    .from(orderItems)
    .innerJoin(orders, eq(orderItems.orderId, orders.id))
    .where(and(inArray(orders.status, ["file_check", "printing"]), eq(orderItems.fileStatus, "approved")))
    .orderBy(orderItems.slug, desc(orders.id));
  const groups = new Map<string, { slug: string; name: string; rows: typeof rows }>();
  for (const r of rows) {
    const g = groups.get(r.item.slug) ?? { slug: r.item.slug, name: r.item.name, rows: [] };
    g.rows.push(r);
    groups.set(r.item.slug, g);
  }
  return [...groups.values()];
}

// ── Refunds — full or partial. Each one issues a GST credit note; the original invoice stays on the books. ──
const cents = (n: number) => Math.round(n * 100) / 100;

/**
 * `pay` moves the money (Razorpay) and returns the refund id; pass null when it was already refunded elsewhere.
 * The amount is reserved first, so two clicks can never refund more than the order total.
 */
export async function refundOrder(number: string, amountRaw: number, reason: string, pay: ((o: OrderRow, amountInr: number, everything: boolean) => Promise<string | null>) | null) {
  const o = await getOrder(number);
  if (!o) throw new Error("Order not found");
  if (o.status === "pending_payment" || !o.paidAt) throw new Error("Order was never paid, so there's nothing to refund");
  const amount = cents(amountRaw);
  const left = cents(o.total - o.refundedAmount);
  if (!(amount > 0)) throw new Error("Enter the amount to refund");
  if (amount > left) throw new Error(`Only ₹${left.toFixed(2)} is left to refund on this order`);

  const [held] = await db
    .update(orders)
    .set({ refundedAmount: cents(o.refundedAmount + amount) })
    .where(and(eq(orders.id, o.id), eq(orders.refundedAmount, o.refundedAmount)))
    .returning();
  if (!held) throw new Error("Another refund was just made on this order. Refresh and check before trying again.");
  let refundId: string | null = null;
  try {
    if (pay) refundId = await pay(o, amount, o.refundedAmount === 0 && amount === left);
  } catch (e) {
    await db.update(orders).set({ refundedAmount: sql`round(${orders.refundedAmount} - ${amount}, 2)` }).where(eq(orders.id, o.id));
    throw e;
  }

  const share = amount / o.total;
  const taxes = (JSON.parse(o.taxJson) as { label: string; amount: number }[]).map((t) => ({ label: t.label, amount: cents(t.amount * share) }));
  const fy = financialYear(now());
  const prefix = (await getSettings()).invoicePrefix || "OPZ";
  const [note] = await db
    .insert(creditNotes)
    .values({
      orderId: o.id,
      number: docNumber(`C${prefix.slice(0, 3)}`, fy, await nextCounter(`credit-${fy}`)),
      taxable: cents(amount - taxes.reduce((s, t) => s + t.amount, 0)),
      taxJson: JSON.stringify(taxes),
      total: amount,
      reason: reason || null,
      refundId,
      createdAt: now(),
    })
    .returning();

  const all = amount === left;
  if (all) await db.update(orders).set({ status: "refunded", closedAt: o.closedAt ?? now() }).where(eq(orders.id, o.id));
  await logEvent(o.id, "refund", `${all ? "Refunded" : "Part refund"} ₹${amount.toFixed(2)}${refundId ? " via Razorpay" : ""}, credit note ${note.number}`, "admin");
  if (reason) await logEvent(o.id, "note", `Refund reason: ${reason}`, "admin");
  const full = (await getOrder(number))!;
  await tell("refunded", full, { amount: `₹${amount.toFixed(2)}`, creditNoteUrl: `${SITE_URL}/api/orders/${o.number}/invoice?t=${o.accessToken}&credit=${note.id}` });
  return full;
}

export async function dashboardStats() {
  await ready();
  const r = await db
    .select({ status: orders.status, n: sql<number>`count(*)`, sum: sql<number>`coalesce(sum(${orders.total} - ${orders.refundedAmount}),0)` })
    .from(orders)
    .groupBy(orders.status);
  const by = Object.fromEntries(r.map((x) => [x.status, x]));
  const paidStatuses: OrderStatus[] = ["paid", "file_check", "printing", "dispatched", "delivered"];
  return {
    needsAction: (by.paid?.n ?? 0) + (by.file_check?.n ?? 0),
    printing: by.printing?.n ?? 0,
    dispatched: by.dispatched?.n ?? 0,
    revenue: paidStatuses.reduce((s, k) => s + Number(by[k]?.sum ?? 0), 0),
    orders: paidStatuses.reduce((s, k) => s + Number(by[k]?.n ?? 0), 0),
  };
}

export async function setStatus(number: string, status: OrderStatus, actor: "admin" | "system", note?: string) {
  const o = await getOrder(number);
  if (!o) throw new Error("Order not found");
  if (o.status === status) return o;
  const closing = ["delivered", "cancelled", "refunded"].includes(status);
  await db.update(orders).set({ status, closedAt: closing ? new Date() : null }).where(eq(orders.id, o.id));
  await logEvent(o.id, "status", `${STATUS_LABEL[o.status]} → ${STATUS_LABEL[status]}${note ? ` — ${note}` : ""}`, actor);
  const full = (await getOrder(number))!;
  if (["printing", "dispatched", "delivered", "cancelled"].includes(status))
    await tell(status as "printing" | "dispatched" | "delivered" | "cancelled", full);
  return full;
}

export async function setItemFile(number: string, itemId: number, patch: { fileKey?: string; fileName?: string; fileStatus: FileStatus; fileNote?: string | null }, actor: "customer" | "admin") {
  const o = await getOrder(number);
  const item = o?.items.find((i) => i.id === itemId);
  if (!o || !item) throw new Error("Item not found");
  await db.update(orderItems).set(patch).where(eq(orderItems.id, itemId));
  const msg =
    patch.fileStatus === "uploaded"
      ? `Artwork uploaded for ${item.name}: ${patch.fileName}`
      : patch.fileStatus === "approved"
        ? `Artwork approved for ${item.name}`
        : `Artwork rejected for ${item.name}${patch.fileNote ? ` — ${patch.fileNote}` : ""}`;
  await logEvent(o.id, "file", msg, actor);
  const full = (await getOrder(number))!;
  if (patch.fileStatus === "rejected") await tell("file_rejected", full, { item: item.name, note: patch.fileNote ?? "" });
  return full;
}

export async function setShipment(number: string, patch: { shiprocketOrderId?: string | null; shiprocketShipmentId?: string | null; awb?: string | null; courier?: string | null; trackingUrl?: string | null }) {
  const o = await getOrder(number);
  if (!o) throw new Error("Order not found");
  await db.update(orders).set(patch).where(eq(orders.id, o.id));
  await logEvent(o.id, "shipment", `Shipment updated${patch.awb ? ` — AWB ${patch.awb}` : ""}${patch.courier ? ` via ${patch.courier}` : ""}`, "admin");
  return (await getOrder(number))!;
}

/** Has this email already used the coupon on a paid order? (for one-per-customer codes) */
export async function customerUsedCoupon(email: string, code: string) {
  await ready();
  const r = await db
    .select({ id: orders.id })
    .from(orders)
    .where(and(eq(orders.email, email.trim().toLowerCase()), eq(orders.couponCode, code), sql`${orders.status} NOT IN ('pending_payment','cancelled')`))
    .limit(1);
  return r.length > 0;
}

export async function ordersForEmail(email: string) {
  await ready();
  const rows = await db
    .select()
    .from(orders)
    .where(and(eq(orders.email, email.trim().toLowerCase()), sql`${orders.status} != 'pending_payment'`))
    .orderBy(desc(orders.id))
    .limit(50);
  const ids = rows.map((r) => r.id);
  const items = ids.length ? await db.select().from(orderItems).where(inArray(orderItems.orderId, ids)) : [];
  return rows.map((r) => ({ ...r, items: items.filter((i) => i.orderId === r.id) }));
}

export async function addNote(number: string, message: string) {
  const o = await getOrder(number);
  if (!o) throw new Error("Order not found");
  await logEvent(o.id, "note", message, "admin");
}

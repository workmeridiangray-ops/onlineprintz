import "server-only";
import { and, asc, desc, eq } from "drizzle-orm";
import { db, ready } from "./db";
import { coupons, enquiries, enquiryMessages, ENQUIRY_STATUSES } from "./schema";

// ── Coupons ─────────────────────────────────────────────────────────
type CouponInput = {
  code: string;
  type: "percent" | "flat";
  value: number;
  minSubtotal?: number;
  maxDiscount?: number | null;
  description?: string;
  startsAt?: string | null; // yyyy-mm-dd
  endsAt?: string | null;
  usageLimit?: number | null;
  perCustomerOnce?: boolean;
  active?: boolean;
};

export async function saveCoupon(c: CouponInput, isNew: boolean) {
  await ready();
  const code = String(c.code ?? "").trim().toUpperCase();
  if (!/^[A-Z0-9_-]{3,24}$/.test(code)) throw new Error("Code must be 3–24 letters/numbers");
  if (c.type !== "percent" && c.type !== "flat") throw new Error("Choose percent or flat");
  const value = Number(c.value);
  if (!(value > 0) || (c.type === "percent" && value > 90)) throw new Error(c.type === "percent" ? "Percent must be between 1 and 90" : "Amount must be more than 0");
  const day = (s?: string | null, end = false) => (s ? new Date(`${s}T${end ? "23:59:59" : "00:00:00"}+05:30`) : null);
  const row = {
    type: c.type,
    value,
    minSubtotal: Math.max(0, Number(c.minSubtotal) || 0),
    maxDiscount: c.maxDiscount ? Math.max(0, Number(c.maxDiscount)) : null,
    description: c.description?.trim().slice(0, 140) || null,
    startsAt: day(c.startsAt),
    endsAt: day(c.endsAt, true),
    usageLimit: c.usageLimit ? Math.max(1, Math.floor(Number(c.usageLimit))) : null,
    perCustomerOnce: !!c.perCustomerOnce,
    active: c.active !== false,
  };
  if (row.startsAt && row.endsAt && row.endsAt < row.startsAt) throw new Error("End date is before start date");
  if (isNew) {
    const [exists] = await db.select({ code: coupons.code }).from(coupons).where(eq(coupons.code, code));
    if (exists) throw new Error("That code already exists");
    await db.insert(coupons).values({ code, ...row, usedCount: 0, createdAt: new Date() });
  } else {
    await db.update(coupons).set(row).where(eq(coupons.code, code));
  }
}

export async function setCouponActive(code: string, active: boolean) {
  await ready();
  await db.update(coupons).set({ active }).where(eq(coupons.code, code));
}

// ── Enquiries ───────────────────────────────────────────────────────
export type EnquiryRow = typeof enquiries.$inferSelect;

export async function createEnquiry(e: Omit<EnquiryRow, "id" | "status" | "notes" | "createdAt" | "extraFiles"> & { extraFiles?: string | null }) {
  await ready();
  const [row] = await db.insert(enquiries).values({ ...e, email: e.email.trim().toLowerCase(), status: "new", notes: null, createdAt: new Date() }).returning();
  return row;
}

export async function listEnquiries(status?: string, type?: string) {
  await ready();
  const conds = [];
  if (status && status !== "all") conds.push(eq(enquiries.status, status as EnquiryRow["status"]));
  if (type && type !== "all") conds.push(eq(enquiries.type, type as EnquiryRow["type"]));
  const rows = await db.select().from(enquiries).where(conds.length ? and(...conds) : undefined).orderBy(desc(enquiries.id));
  return rows.slice(0, 200);
}

export async function listEnquiriesForEmail(email: string) {
  await ready();
  return db.select().from(enquiries).where(eq(enquiries.email, email.trim().toLowerCase())).orderBy(desc(enquiries.id));
}

export async function getEnquiry(id: number) {
  await ready();
  const [r] = await db.select().from(enquiries).where(eq(enquiries.id, id));
  return r ?? null;
}

export async function updateEnquiry(id: number, patch: { status?: string; notes?: string }) {
  await ready();
  const set: Partial<EnquiryRow> = {};
  if (patch.status) {
    if (!ENQUIRY_STATUSES.includes(patch.status as EnquiryRow["status"])) throw new Error("Bad status");
    set.status = patch.status as EnquiryRow["status"];
  }
  if (patch.notes !== undefined) set.notes = String(patch.notes).slice(0, 2000);
  await db.update(enquiries).set(set).where(eq(enquiries.id, id));
}

// ── Support ticket thread on an enquiry ──────────────────────────────
export async function listMessages(enquiryId: number) {
  await ready();
  return db.select().from(enquiryMessages).where(eq(enquiryMessages.enquiryId, enquiryId)).orderBy(asc(enquiryMessages.id));
}

export async function addMessage(enquiryId: number, sender: "admin" | "customer", message: string) {
  await ready();
  const text = String(message).trim().slice(0, 4000);
  if (!text) throw new Error("Message can't be empty");
  await db.insert(enquiryMessages).values({ enquiryId, sender, message: text, createdAt: new Date() });
}

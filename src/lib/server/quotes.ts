import "server-only";
import crypto from "crypto";
import { and, desc, eq, inArray } from "drizzle-orm";
import { db, ready } from "./db";
import { customers, enquiries, orderItems, orders, quotes, type QuoteStatus } from "./schema";
import { getSettings } from "./store";
import { getOrder, logEvent, markPaid } from "./orders";
import { cancelPaymentLink, createQuoteLink, razorpayEnabled } from "./razorpay";
import { notifyTeam, sendPlain, SITE_URL } from "./email";
import { GST_STATE_CODES, INDIAN_STATES } from "@/lib/gst";
import { OVERSEAS } from "@/lib/checkout-schema";
import { CURRENCIES, fmtMoney, isExport, quoteTotals, r2, type QuoteAddress, type QuoteItem } from "@/lib/quote";

export type QuoteRow = typeof quotes.$inferSelect;
export type FullQuote = QuoteRow & { items: QuoteItem[]; address: QuoteAddress | null };

const full = (q: QuoteRow): FullQuote => ({ ...q, items: JSON.parse(q.itemsJson), address: q.addressJson ? JSON.parse(q.addressJson) : null });
const esc = (v: unknown) => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
export const quoteUrl = (q: Pick<QuoteRow, "number" | "accessToken">) => `${SITE_URL}/quotes/${q.number}?t=${q.accessToken}`;
export const isExpired = (q: Pick<QuoteRow, "status" | "validUntil">) => ["draft", "sent", "accepted"].includes(q.status) && q.validUntil.getTime() < Date.now();

export async function listQuotes(status?: string) {
  await ready();
  const rows = await db.select().from(quotes).where(status && status !== "all" ? eq(quotes.status, status as QuoteStatus) : undefined).orderBy(desc(quotes.id)).limit(200);
  return rows.map(full);
}

export async function getQuote(number: string): Promise<FullQuote | null> {
  await ready();
  const [q] = await db.select().from(quotes).where(eq(quotes.number, number));
  return q ? full(q) : null;
}

export function quoteTokenOk(q: QuoteRow, token: string | null | undefined) {
  const a = Buffer.from(q.accessToken);
  const b = Buffer.from(token ?? "");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export async function totalsFor(q: Pick<FullQuote, "items" | "shipping" | "country" | "address">) {
  const s = await getSettings();
  return quoteTotals(q.items, q.shipping, { country: q.country, buyerState: q.address?.state, storeState: s.state, gstRegistered: Boolean(s.gstin) });
}

export type QuoteInput = {
  number?: string;
  enquiryId?: number | null;
  name: string;
  email: string;
  phone: string;
  company?: string;
  country: string;
  currency: string;
  fxRate: number;
  items: QuoteItem[];
  shipping: number;
  weightKg: number;
  notes?: string;
  validUntil: string; // yyyy-mm-dd
};

export async function saveQuote(i: QuoteInput) {
  await ready();
  const str = (v: unknown, n: number) => String(v ?? "").trim().slice(0, n);
  const name = str(i.name, 100);
  const email = str(i.email, 200).toLowerCase();
  const phone = str(i.phone, 24);
  const country = str(i.country, 60) || "India";
  const currency = str(i.currency, 3).toUpperCase();
  if (name.length < 2) throw new Error("Enter the customer's name");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Enter a valid email");
  if (phone.replace(/\D/g, "").length < 7) throw new Error("Enter a phone number");
  if (!(CURRENCIES as readonly string[]).includes(currency)) throw new Error("Choose a currency");
  if (!isExport(country) && currency !== "INR") throw new Error("Quotes for Indian customers must be in INR");
  const fxRate = currency === "INR" ? 1 : Number(i.fxRate);
  if (!(fxRate > 0) || fxRate > 1000) throw new Error(`Enter the rupee value of 1 ${currency}`);
  if (!Array.isArray(i.items) || !i.items.length || i.items.length > 30) throw new Error("Add at least one item");
  const items = i.items.map((x, n) => {
    const it = { name: str(x.name, 120), details: str(x.details, 400), quantity: Math.floor(Number(x.quantity)), amount: r2(Number(x.amount)), hsn: str(x.hsn, 10), gstRate: Number(x.gstRate) };
    if (!it.name) throw new Error(`Item ${n + 1}: enter a name`);
    if (!(it.quantity > 0)) throw new Error(`Item ${n + 1}: enter a quantity`);
    if (!(it.amount > 0)) throw new Error(`Item ${n + 1}: enter an amount`);
    if (!/^\d{4,8}$/.test(it.hsn)) throw new Error(`Item ${n + 1}: enter the HSN code (4-8 digits)`);
    if (![0, 5, 12, 18, 28, 40].includes(it.gstRate)) throw new Error(`Item ${n + 1}: choose a GST rate`);
    return it;
  });
  const shipping = r2(Number(i.shipping) || 0);
  if (shipping < 0) throw new Error("Shipping can't be negative");
  const weightKg = Number(i.weightKg);
  if (!(weightKg > 0)) throw new Error("Enter the packed weight in kg");
  const validUntil = new Date(`${i.validUntil}T23:59:59+05:30`);
  if (!(validUntil.getTime() > Date.now())) throw new Error("The valid-until date must be in the future");
  const row = { name, email, phone, company: str(i.company, 120) || null, country, currency, fxRate, itemsJson: JSON.stringify(items), shipping, weightKg, notes: str(i.notes, 2000) || null, validUntil };

  if (!i.number) {
    const number = `Q-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
    await db.insert(quotes).values({ number, accessToken: crypto.randomBytes(18).toString("base64url"), enquiryId: Number(i.enquiryId) || null, status: "draft", ...row, createdAt: new Date() });
    return number;
  }
  const q = await getQuote(i.number);
  if (!q) throw new Error("Quote not found");
  if (["paid", "cancelled"].includes(q.status)) throw new Error(`A ${q.status} quote can't be edited`);
  await dropLink(q);
  // New terms need a fresh acceptance. The address only carries over if the country is the same.
  const [ok] = await db
    .update(quotes)
    .set({ ...row, status: q.status === "draft" ? "draft" : "sent", acceptedAt: null, ...(q.country === country ? {} : { addressJson: null }) })
    .where(and(eq(quotes.id, q.id), inArray(quotes.status, ["draft", "sent", "accepted"])))
    .returning();
  if (!ok) throw new Error("This quote was just paid, so it can't be changed");
  return q.number;
}

/** An old payment link must die before the price can change; if it can't be cancelled it may already be paid. */
async function dropLink(q: QuoteRow) {
  if (!q.paymentLinkId) return;
  if (!razorpayEnabled) throw new Error("This quote has an open payment link, but Razorpay isn't connected to cancel it");
  try {
    await cancelPaymentLink(q.paymentLinkId);
  } catch (e) {
    const d = (e as { error?: { description?: string } })?.error?.description ?? (e instanceof Error ? e.message : "");
    // Already dead is fine; anything else (paid, network) must stop the change.
    if (!/cancelled|expired/i.test(d) || /paid/i.test(d)) throw new Error(`Couldn't cancel the open payment link${d ? ` (${d})` : ""}. The customer may be paying right now.`);
  }
  await db.update(quotes).set({ paymentLinkId: null, paymentLinkUrl: null }).where(eq(quotes.id, q.id));
}

export async function sendQuote(number: string) {
  const q = await getQuote(number);
  if (!q) throw new Error("Quote not found");
  if (!["draft", "sent", "accepted"].includes(q.status)) throw new Error(`This quote is ${q.status}`);
  if (isExpired(q)) throw new Error("This quote has expired. Set a new valid-until date first.");
  const s = await getSettings();
  if (isExport(q.country) && s.gstin && !s.lutNumber)
    throw new Error("Add your LUT number in Settings before sending overseas quotes. Without a LUT, exports must be charged IGST; check with your CA.");
  const t = await totalsFor(q);
  const rows = q.items
    .map((i) => `<tr><td style="padding:8px 0;border-bottom:1px solid #E3E9F1"><b>${esc(i.name)}</b> × ${i.quantity.toLocaleString("en-IN")}<br><span style="color:#5B6B82;font-size:12px">${esc(i.details)}</span></td><td align="right" style="padding:8px 0;border-bottom:1px solid #E3E9F1">${fmtMoney(i.amount, q.currency)}</td></tr>`)
    .join("");
  const until = q.validUntil.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" });
  await sendPlain(
    q.email,
    `Your quote ${q.number} from Online Printz`,
    `<div style="font-family:Arial,sans-serif;color:#071B3A;max-width:560px;margin:auto;padding:24px">
      <h2 style="margin:0 0 12px">Hi ${esc(q.name.split(" ")[0])}, your quote is ready</h2>
      <table width="100%" style="font-size:14px">${rows}
        <tr><td style="padding-top:8px;color:#5B6B82">Shipping</td><td align="right" style="padding-top:8px">${t.shipping ? fmtMoney(t.shipping, q.currency) : "Included"}</td></tr>
        ${t.taxTotal ? `<tr><td style="color:#5B6B82">GST</td><td align="right">${fmtMoney(t.taxTotal, q.currency)}</td></tr>` : ""}
        <tr><td style="padding-top:10px"><b>Total</b></td><td align="right" style="padding-top:10px"><b>${fmtMoney(t.total, q.currency)}</b></td></tr></table>
      ${q.notes ? `<p style="white-space:pre-wrap">${esc(q.notes)}</p>` : ""}
      <p style="margin:22px 0"><a href="${quoteUrl(q)}" style="background:#087FF5;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:bold">Review and accept</a></p>
      <p style="font-size:13px;color:#5B6B82">Valid until ${until}. Reply to this email with any questions or changes.</p>
    </div>`,
  );
  if (q.status === "draft") await db.update(quotes).set({ status: "sent", sentAt: new Date() }).where(and(eq(quotes.id, q.id), eq(quotes.status, "draft")));
  if (q.enquiryId) await db.update(enquiries).set({ status: "quoted" }).where(and(eq(enquiries.id, q.enquiryId), eq(enquiries.status, "new")));
}

export async function cancelQuote(number: string) {
  const q = await getQuote(number);
  if (!q) throw new Error("Quote not found");
  if (q.status === "paid") throw new Error("This quote is already paid. Cancel or refund the order instead.");
  await dropLink(q);
  await db.update(quotes).set({ status: "cancelled" }).where(and(eq(quotes.id, q.id), inArray(quotes.status, ["draft", "sent", "accepted"])));
}

function checkAddress(raw: Partial<QuoteAddress>, country: string): QuoteAddress {
  const s = (v: unknown, n: number) => String(v ?? "").trim().slice(0, n);
  const a: QuoteAddress = {
    name: s(raw.name, 100), phone: s(raw.phone, 24), company: s(raw.company, 120), gstin: s(raw.gstin, 15).toUpperCase(),
    address: s(raw.address, 400), city: s(raw.city, 80), state: s(raw.state, 80), pincode: s(raw.pincode, 16), whatsapp: Boolean(raw.whatsapp),
  };
  if (a.name.length < 2) throw new Error("Enter the recipient's name");
  if (a.phone.replace(/\D/g, "").length < 7) throw new Error("Enter a phone number for the courier");
  if (a.address.length < 8) throw new Error("Enter the full delivery address");
  if (!a.city) throw new Error("Enter the city");
  if (!isExport(country)) {
    if (!/^[6-9]\d{9}$/.test(a.phone.replace(/\D/g, "").slice(-10))) throw new Error("Enter a valid 10-digit mobile number");
    if (!INDIAN_STATES.some((x) => x.code === a.state)) throw new Error("Choose your state");
    if (!/^[1-9]\d{5}$/.test(a.pincode)) throw new Error("Enter a valid 6-digit pincode");
    if (a.gstin && (!/^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(a.gstin) || !GST_STATE_CODES[a.gstin.slice(0, 2)])) throw new Error("GSTIN format looks wrong");
  }
  return a;
}

/** Customer accepts: saves the delivery address and returns where to pay. */
export async function acceptQuote(number: string, raw: Partial<QuoteAddress>, method: "online" | "bank") {
  const q = await getQuote(number);
  if (!q || !["sent", "accepted"].includes(q.status)) throw new Error("This quote is no longer open");
  if (isExpired(q)) throw new Error("This quote has expired. Reply to our email and we'll refresh it.");
  const address = checkAddress(raw, q.country);
  const first = q.status === "sent";
  const [ok] = await db
    .update(quotes)
    .set({ status: "accepted", acceptedAt: q.acceptedAt ?? new Date(), addressJson: JSON.stringify(address) })
    .where(and(eq(quotes.id, q.id), inArray(quotes.status, ["sent", "accepted"])))
    .returning();
  if (!ok) throw new Error("This quote is no longer open");
  const t = await totalsFor({ ...q, address });
  if (first)
    await notifyTeam(`Quote ${q.number} accepted by ${q.name}`, `<p>${esc(q.name)} (${esc(q.country)}) accepted ${q.number} for <b>${fmtMoney(t.total, q.currency)}</b>, paying ${method === "bank" ? "by bank transfer" : "online"}.</p><p><a href="${SITE_URL}/admin/quotes/${q.number}">Open the quote</a></p>`).catch((e) => console.error(e));
  if (method === "bank") return { url: null };

  if (!razorpayEnabled) throw new Error("Online payment isn't available yet. Choose bank transfer instead.");
  if (q.paymentLinkUrl) return { url: q.paymentLinkUrl };
  let link: { id: string; short_url: string };
  try {
    link = await createQuoteLink({
      amountMinor: Math.round(t.total * 100),
      currency: q.currency,
      description: `Online Printz quote ${q.number}`,
      name: address.name,
      email: q.email,
      phone: address.phone,
      referenceId: `${q.number}-${Date.now().toString(36)}`,
      callbackUrl: `${SITE_URL}/api/quotes/${q.number}/return?t=${q.accessToken}`,
      expireBy: q.validUntil,
    });
  } catch (e) {
    console.error("quote payment link failed", q.number, e);
    throw new Error(q.currency === "INR" ? "Couldn't open online payment. Please try again, or choose bank transfer." : `Online payment in ${q.currency} isn't available right now. Please choose bank transfer.`);
  }
  await db.update(quotes).set({ paymentLinkId: link.id, paymentLinkUrl: link.short_url }).where(eq(quotes.id, q.id));
  return { url: link.short_url };
}

export async function markQuotePaidByLink(linkId: string, paymentId: string | null) {
  await ready();
  const [q] = await db.select().from(quotes).where(eq(quotes.paymentLinkId, linkId));
  return q ? settle(full(q), paymentId, "online") : null;
}

/** Staff confirm that a bank transfer arrived. */
export async function markQuotePaidByBank(number: string, reference: string) {
  const q = await getQuote(number);
  if (!q) throw new Error("Quote not found");
  if (q.status !== "accepted" || !q.address) throw new Error("The customer has to accept the quote and give a delivery address first");
  if (!reference.trim()) throw new Error("Enter the bank reference (UTR / SWIFT)");
  await dropLink(q); // so it can't also be paid online
  return settle(q, null, `bank transfer, ref ${reference.trim().slice(0, 80)}`);
}

/** Paid quote -> real order, exactly once. Order amounts are INR; the quoted currency is kept alongside. */
async function settle(q: FullQuote, paymentId: string | null, how: string): Promise<string | null> {
  if (!q.address) throw new Error("Quote has no delivery address");
  const [claimed] = await db.update(quotes).set({ status: "paid", paidAt: new Date() }).where(and(eq(quotes.id, q.id), eq(quotes.status, "accepted"))).returning();
  if (!claimed) return (await getQuote(q.number))?.orderNumber ?? null; // webhook and browser return both land here
  const number = `OPZ-${crypto.randomBytes(3).toString("hex").toUpperCase()}${Date.now().toString(36).slice(-3).toUpperCase()}`;
  let orderId: number | null = null;
  try {
    const a = q.address;
    const s = await getSettings();
    const t = await totalsFor(q);
    const overseas = isExport(q.country);
    const inr = (n: number) => r2(n * q.fxRate);
    const lines = q.items.map((i) => ({ ...i, inr: inr(i.amount) }));
    const subtotal = r2(lines.reduce((x, l) => x + l.inr, 0));
    const shipping = inr(t.shipping);
    const contact = { name: q.name, phone: q.phone, company: q.company ?? (a.company || null), gstin: a.gstin || null };
    await db.insert(customers).values({ email: q.email, ...contact, createdAt: new Date() }).onConflictDoUpdate({ target: customers.email, set: contact });
    const [cust] = await db.select().from(customers).where(eq(customers.email, q.email));
    const [o] = await db
      .insert(orders)
      .values({
        number,
        accessToken: crypto.randomBytes(18).toString("base64url"),
        customerId: cust.id,
        status: "pending_payment",
        name: a.name,
        email: q.email,
        phone: a.phone,
        company: a.company || q.company,
        gstin: a.gstin || null,
        address: a.address,
        city: overseas && a.state ? `${a.city}, ${a.state}` : a.city,
        state: overseas ? OVERSEAS : a.state,
        pincode: a.pincode,
        country: q.country,
        currency: q.currency,
        fxRate: q.fxRate,
        foreignTotal: q.currency === "INR" ? null : t.total,
        lutNumber: overseas && s.gstin ? s.lutNumber || null : null,
        quoteNumber: q.number,
        whatsappOptIn: Boolean(a.whatsapp),
        subtotal,
        shipping,
        taxJson: JSON.stringify(t.taxes),
        taxTotal: t.taxTotal,
        total: r2(subtotal + shipping + t.taxTotal),
        weightKg: q.weightKg,
        createdAt: new Date(),
      })
      .returning();
    orderId = o.id;
    await db.insert(orderItems).values(
      lines.map((l) => ({
        orderId: o.id, slug: "custom-quote", name: l.name, optionsJson: "{}", summary: l.details || "Custom job", quantity: l.quantity,
        unitPrice: l.inr / l.quantity, subtotal: l.inr, hsn: l.hsn, gstRate: overseas ? 0 : l.gstRate, fileStatus: "missing" as const,
      })),
    );
    await logEvent(o.id, "status", `Order created from quote ${q.number}`, "system");
    await db.update(quotes).set({ orderNumber: number }).where(eq(quotes.id, q.id));
  } catch (e) {
    // Undo, so the next webhook retry or staff attempt can settle it cleanly.
    if (orderId) {
      await db.delete(orderItems).where(eq(orderItems.orderId, orderId));
      await db.delete(orders).where(eq(orders.id, orderId));
    }
    await db.update(quotes).set({ status: "accepted", paidAt: null, orderNumber: null }).where(eq(quotes.id, q.id));
    throw e;
  }
  await markPaid({ number }, paymentId, how);
  if (q.enquiryId) await db.update(enquiries).set({ status: "won" }).where(eq(enquiries.id, q.enquiryId));
  return (await getOrder(number))?.number ?? number;
}

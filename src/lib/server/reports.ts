import "server-only";
import { and, asc, eq, gte, inArray, isNotNull, lt, sql } from "drizzle-orm";
import { db, ready } from "./db";
import { creditNotes, orderItems, orders } from "./schema";
import { stateName } from "@/lib/checkout-schema";
import { loadCatalog } from "./store";

// Every issued invoice counts in its own month, whatever happened to the order later. Refunds are
// separate credit notes in the month they were made, so a filed month never changes afterwards.

/** Month boundaries in IST, as Dates. */
function monthRange(month: string) {
  const [y, m] = month.split("-").map(Number);
  const start = new Date(`${month}-01T00:00:00+05:30`);
  const next = m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, "0")}`;
  return { start, end: new Date(`${next}-01T00:00:00+05:30`) };
}

async function paidOrdersIn(month: string) {
  await ready();
  const { start, end } = monthRange(month);
  return db
    .select()
    .from(orders)
    .where(and(gte(orders.paidAt, start), lt(orders.paidAt, end), isNotNull(orders.invoiceNumber)))
    .orderBy(asc(orders.paidAt));
}

async function creditNotesIn(month: string) {
  await ready();
  const { start, end } = monthRange(month);
  return db.select({ cn: creditNotes, order: orders }).from(creditNotes).innerJoin(orders, eq(creditNotes.orderId, orders.id)).where(and(gte(creditNotes.createdAt, start), lt(creditNotes.createdAt, end))).orderBy(asc(creditNotes.id));
}

export async function monthReport(month: string) {
  const rows = await paidOrdersIn(month);
  const credits = await creditNotesIn(month);
  const sum = (f: (o: (typeof rows)[number]) => number) => Math.round(rows.reduce((s, o) => s + f(o), 0) * 100) / 100;
  const tax = (prefix: string) => sum((o) => (JSON.parse(o.taxJson) as { label: string; amount: number }[]).filter((t) => t.label.startsWith(prefix)).reduce((s, t) => s + t.amount, 0));
  const ids = rows.map((r) => r.id);
  const top = ids.length
    ? await db
        .select({ name: orderItems.name, qty: sql<number>`sum(${orderItems.quantity})`, revenue: sql<number>`sum(${orderItems.subtotal})`, lines: sql<number>`count(*)` })
        .from(orderItems)
        .where(inArray(orderItems.orderId, ids))
        .groupBy(orderItems.name)
        .orderBy(sql`sum(${orderItems.subtotal}) desc`)
        .limit(10)
    : [];
  const byState = new Map<string, { orders: number; total: number }>();
  for (const o of rows) {
    const s = byState.get(o.state) ?? { orders: 0, total: 0 };
    s.orders++;
    s.total += o.total;
    byState.set(o.state, s);
  }
  // Daily series for the chart
  const days = new Map<string, number>();
  for (const o of rows) {
    const d = new Date(o.paidAt!.getTime() + 5.5 * 3600e3).toISOString().slice(0, 10);
    days.set(d, (days.get(d) ?? 0) + o.total);
  }
  return {
    orders: rows.length,
    gross: sum((o) => o.total),
    taxable: sum((o) => o.subtotal - o.discount + o.shipping),
    discount: sum((o) => o.discount),
    shipping: sum((o) => o.shipping),
    cgst: tax("CGST"),
    sgst: tax("SGST"),
    igst: tax("IGST"),
    aov: rows.length ? Math.round(sum((o) => o.total) / rows.length) : 0,
    refunds: Math.round(credits.reduce((s, c) => s + c.cn.total, 0) * 100) / 100,
    refundTax: Math.round(credits.reduce((s, c) => s + (c.cn.total - c.cn.taxable), 0) * 100) / 100,
    refundCount: credits.length,
    exports: rows.filter((o) => o.country !== "India").length,
    b2b: rows.filter((o) => o.gstin).length,
    top,
    byState: [...byState].map(([code, v]) => ({ state: stateName(code), ...v })).sort((a, b) => b.total - a.total),
    daily: [...days].sort().map(([date, total]) => ({ date, total: Math.round(total) })),
  };
}

/**
 * Margin Report — revenue vs. what the order actually cost you to produce.
 * Cost comes from each product's "Cost per unit" field in the product editor
 * (admin-entered; never fabricated). A product with no cost set shows as
 * "cost not set" rather than being silently assumed to have zero cost.
 */
export async function marginReport(month: string) {
  const rows = await paidOrdersIn(month);
  const ids = rows.map((r) => r.id);
  const items = ids.length
    ? await db
        .select({ slug: orderItems.slug, name: orderItems.name, qty: sql<number>`sum(${orderItems.quantity})`, revenue: sql<number>`sum(${orderItems.subtotal})`, lines: sql<number>`count(*)` })
        .from(orderItems)
        .where(inArray(orderItems.orderId, ids))
        .groupBy(orderItems.slug, orderItems.name)
        .orderBy(sql`sum(${orderItems.subtotal}) desc`)
    : [];
  const { products } = await loadCatalog();
  const costOf = new Map(products.map((p) => [p.slug, p.costPerUnit]));

  const byProduct = items.map((i) => {
    const cost = costOf.get(i.slug);
    const hasCost = cost !== undefined && cost !== null;
    const totalCost = hasCost ? Math.round(cost! * i.qty * 100) / 100 : null;
    const margin = hasCost ? Math.round((i.revenue - totalCost!) * 100) / 100 : null;
    return {
      slug: i.slug,
      name: i.name,
      qty: i.qty,
      revenue: Math.round(i.revenue * 100) / 100,
      costPerUnit: hasCost ? cost! : null,
      totalCost,
      margin,
      marginPct: margin !== null && i.revenue > 0 ? Math.round((margin / i.revenue) * 1000) / 10 : null,
    };
  });

  const known = byProduct.filter((p) => p.margin !== null);
  const revenue = Math.round(byProduct.reduce((s, p) => s + p.revenue, 0) * 100) / 100;
  const knownRevenue = Math.round(known.reduce((s, p) => s + p.revenue, 0) * 100) / 100;
  const totalCost = Math.round(known.reduce((s, p) => s + (p.totalCost ?? 0), 0) * 100) / 100;
  const totalMargin = Math.round(known.reduce((s, p) => s + (p.margin ?? 0), 0) * 100) / 100;

  return {
    revenue,
    totalCost,
    totalMargin,
    marginPct: knownRevenue > 0 ? Math.round((totalMargin / knownRevenue) * 1000) / 10 : null,
    coveragePct: revenue > 0 ? Math.round((knownRevenue / revenue) * 100) : 0,
    products: byProduct,
  };
}

const csvCell = (v: unknown) => {
  const s = v === null || v === undefined ? "" : String(v);
  // Customer-typed text must not run as a spreadsheet formula.
  if (typeof v === "string" && /^[=+@-]/.test(s)) return `"'${s.replace(/"/g, '""')}"`;
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

/** Invoice-wise GST register — the format accountants import into Tally / GSTR-1 tools. */
export async function gstReportCsv(month: string) {
  const rows = await paidOrdersIn(month);
  const head = ["Invoice No", "Invoice Date", "Order No", "Customer", "Buyer GSTIN", "Type", "Place of Supply", "Taxable Value", "CGST", "SGST", "IGST", "Invoice Total", "Discount", "Coupon", "Payment ID", "Country", "Currency", "Foreign Value", "Exchange Rate"];
  const lines = rows.map((o) => {
    const taxes = JSON.parse(o.taxJson) as { label: string; amount: number }[];
    const t = (p: string) => taxes.filter((x) => x.label.startsWith(p)).reduce((s, x) => s + x.amount, 0).toFixed(2);
    const d = new Date(o.paidAt!.getTime() + 5.5 * 3600e3).toISOString().slice(0, 10);
    return [
      o.invoiceNumber, d, o.number, o.company || o.name, o.gstin ?? "", o.country !== "India" ? "EXPORT" : o.gstin ? "B2B" : "B2C", o.country !== "India" ? "96-Other Country" : `${o.state}-${stateName(o.state)}`,
      (o.subtotal - o.discount + o.shipping).toFixed(2), t("CGST"), t("SGST"), t("IGST"), o.total.toFixed(2), o.discount.toFixed(2), o.couponCode ?? "", o.razorpayPaymentId ?? "",
      o.country, o.currency, o.foreignTotal?.toFixed(2) ?? "", o.foreignTotal ? o.fxRate : "",
    ].map(csvCell).join(",");
  });
  return "﻿" + [head.join(","), ...lines].join("\n");
}

/** Credit notes issued in the month (GSTR-1 tables 9B / 7 need these alongside the invoices). */
export async function creditNoteCsv(month: string) {
  const rows = await creditNotesIn(month);
  const head = ["Credit Note No", "Credit Note Date", "Against Invoice", "Order No", "Customer", "Buyer GSTIN", "Type", "Taxable Value", "CGST", "SGST", "IGST", "Total", "Reason", "Refund ID"];
  const lines = rows.map(({ cn, order: o }) => {
    const taxes = JSON.parse(cn.taxJson) as { label: string; amount: number }[];
    const t = (p: string) => taxes.filter((x) => x.label.startsWith(p)).reduce((s, x) => s + x.amount, 0).toFixed(2);
    return [
      cn.number, new Date(cn.createdAt.getTime() + 5.5 * 3600e3).toISOString().slice(0, 10), o.invoiceNumber, o.number, o.company || o.name, o.gstin ?? "",
      o.country !== "India" ? "EXPORT" : o.gstin ? "B2B" : "B2C", cn.taxable.toFixed(2), t("CGST"), t("SGST"), t("IGST"), cn.total.toFixed(2), cn.reason ?? "", cn.refundId ?? "",
    ].map(csvCell).join(",");
  });
  return "\uFEFF" + [head.join(","), ...lines].join("\n");
}

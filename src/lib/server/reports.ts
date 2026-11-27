import "server-only";
import { and, asc, gte, inArray, lt, sql } from "drizzle-orm";
import { db, ready } from "./db";
import { orderItems, orders } from "./schema";
import { stateName } from "@/lib/checkout-schema";

const PAID = ["file_check", "paid", "printing", "dispatched", "delivered"] as const;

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
    .where(and(gte(orders.paidAt, start), lt(orders.paidAt, end), inArray(orders.status, [...PAID])))
    .orderBy(asc(orders.paidAt));
}

export async function monthReport(month: string) {
  const rows = await paidOrdersIn(month);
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
    b2b: rows.filter((o) => o.gstin).length,
    top,
    byState: [...byState].map(([code, v]) => ({ state: stateName(code), ...v })).sort((a, b) => b.total - a.total),
    daily: [...days].sort().map(([date, total]) => ({ date, total: Math.round(total) })),
  };
}

const csvCell = (v: unknown) => {
  const s = v === null || v === undefined ? "" : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

/** Invoice-wise GST register — the format accountants import into Tally / GSTR-1 tools. */
export async function gstReportCsv(month: string) {
  const rows = await paidOrdersIn(month);
  const head = ["Invoice No", "Invoice Date", "Order No", "Customer", "Buyer GSTIN", "Type", "Place of Supply", "Taxable Value", "CGST", "SGST", "IGST", "Invoice Total", "Discount", "Coupon", "Payment ID"];
  const lines = rows.map((o) => {
    const taxes = JSON.parse(o.taxJson) as { label: string; amount: number }[];
    const t = (p: string) => taxes.filter((x) => x.label.startsWith(p)).reduce((s, x) => s + x.amount, 0).toFixed(2);
    const d = new Date(o.paidAt!.getTime() + 5.5 * 3600e3).toISOString().slice(0, 10);
    return [
      o.invoiceNumber, d, o.number, o.company || o.name, o.gstin ?? "", o.gstin ? "B2B" : "B2C", `${o.state}-${stateName(o.state)}`,
      (o.subtotal - o.discount + o.shipping).toFixed(2), t("CGST"), t("SGST"), t("IGST"), o.total.toFixed(2), o.discount.toFixed(2), o.couponCode ?? "", o.razorpayPaymentId ?? "",
    ].map(csvCell).join(",");
  });
  return "﻿" + [head.join(","), ...lines].join("\n");
}

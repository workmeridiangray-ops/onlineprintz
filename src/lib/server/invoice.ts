import "server-only";
import fs from "fs";
import path from "path";
import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import type { CreditNoteRow, FullOrder } from "./orders";
import { OVERSEAS, stateName } from "@/lib/checkout-schema";

import { getSettings } from "./store";

const NAVY = rgb(7 / 255, 27 / 255, 58 / 255);
const BLUE = rgb(8 / 255, 127 / 255, 245 / 255);
const MUTED = rgb(91 / 255, 107 / 255, 130 / 255);
const LINE = rgb(227 / 255, 233 / 255, 241 / 255);

// Standard fonts are WinAnsi-only: write "Rs." instead of the rupee sign.
const money = (n: number) => "Rs. " + n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const clean = (s: string) => s.replace(/[^\x20-\x7E]/g, (c) => (c === "₹" ? "Rs." : c === "×" ? "x" : c === "·" ? "-" : c === "–" || c === "—" ? "-" : ""));

function wrap(text: string, font: PDFFont, size: number, width: number) {
  const words = clean(text).split(/\s+/);
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    const t = cur ? `${cur} ${w}` : w;
    if (font.widthOfTextAtSize(t, size) > width && cur) {
      lines.push(cur);
      cur = w;
    } else cur = t;
  }
  if (cur) lines.push(cur);
  return lines;
}

/** The tax invoice, or a credit note against it when `cn` is given. */
export async function renderInvoice(o: FullOrder, cn?: CreditNoteRow) {
  const overseas = o.state === OVERSEAS;
  // Seller details come from admin Settings so the invoice matches the GST registration exactly.
  const st = await getSettings();
  const SELLER = {
    name: st.legalName,
    address: [st.address, st.city, `${stateName(st.state)}${st.pincode ? " - " + st.pincode : ""}`].filter(Boolean).join(", "),
    gstin: st.gstin || "",
    email: [st.email, st.phone].filter(Boolean).join(" - "),
    state: st.state,
  };
  const pdf = await PDFDocument.create();
  pdf.setTitle(cn ? `Credit Note ${cn.number}` : `Tax Invoice ${o.invoiceNumber}`);
  const page: PDFPage = pdf.addPage([595.28, 841.89]); // A4
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const W = 595.28;
  const M = 40;
  const taxInvoice = taxesOf(o).length > 0 || Boolean(overseas && o.lutNumber);
  const text = (s: string, x: number, y: number, size = 9, f = font, color = NAVY) => page.drawText(clean(s), { x, y, size, font: f, color });
  const right = (s: string, xr: number, y: number, size = 9, f = font, color = NAVY) => text(s, xr - f.widthOfTextAtSize(clean(s), size), y, size, f, color);

  // Header band
  page.drawRectangle({ x: 0, y: 841.89 - 90, width: W, height: 90, color: NAVY });
  const markPath = path.join(process.cwd(), "public", "brand", "mark.png");
  if (fs.existsSync(markPath)) {
    const img = await pdf.embedPng(fs.readFileSync(markPath));
    page.drawImage(img, { x: M, y: 841.89 - 68, width: 46, height: 40 });
  }
  text("Online Printz", M + 56, 841.89 - 46, 18, bold, rgb(1, 1, 1));
  text("PREMIUM PRINTING. MADE EASY.", M + 56, 841.89 - 61, 7, font, rgb(0.75, 0.82, 0.92));
  right(cn ? "CREDIT NOTE" : taxInvoice ? "TAX INVOICE" : "INVOICE", W - M, 841.89 - 46, 16, bold, rgb(1, 1, 1));
  right(`Original for recipient`, W - M, 841.89 - 61, 8, font, rgb(0.75, 0.82, 0.92));

  let y = 841.89 - 120;
  // Seller / invoice meta
  text("SOLD BY", M, y, 7, bold, MUTED);
  text(cn ? "CREDIT NOTE DETAILS" : "INVOICE DETAILS", 340, y, 7, bold, MUTED);
  y -= 14;
  text(SELLER.name, M, y, 10, bold);
  const paid = o.paidAt ?? o.createdAt;
  const date = (d: Date) => d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });
  const meta = [
    ...(cn ? [["Credit note no.", cn.number], ["Credit note date", date(cn.createdAt)], ["Against invoice", o.invoiceNumber ?? "-"]] : [["Invoice no.", o.invoiceNumber ?? "-"]]),
    ["Invoice date", date(paid)],
    ["Order no.", o.number],
    ["Place of supply", overseas ? o.country : `${stateName(o.state)} (${o.state})`],
    ...(cn ? (cn.refundId ? [["Refund", `Razorpay ${cn.refundId}`]] : []) : [["Payment", o.razorpayPaymentId ? `Razorpay ${o.razorpayPaymentId}` : "Prepaid"]]),
    ...(o.foreignTotal && !cn ? [["Invoice value", `${o.currency} ${o.foreignTotal.toFixed(2)}`], ["Exchange rate", `1 ${o.currency} = Rs. ${o.fxRate}`]] : []),
  ];
  let my = y;
  for (const [k, v] of meta) {
    text(k, 340, my, 8.5, font, MUTED);
    right(v, W - M, my, 8.5, bold);
    my -= 13;
  }
  let sy = y - 13;
  for (const l of wrap(SELLER.address, font, 8.5, 260)) {
    text(l, M, sy, 8.5);
    sy -= 11;
  }
  text(SELLER.gstin ? `GSTIN: ${SELLER.gstin}` : "Not registered under GST", M, sy, 8.5, bold);
  sy -= 11;
  text(SELLER.email, M, sy, 8.5, font, MUTED);
  y = Math.min(sy, my) - 22;

  // Buyer
  page.drawLine({ start: { x: M, y: y + 10 }, end: { x: W - M, y: y + 10 }, thickness: 0.8, color: LINE });
  text("BILL TO / SHIP TO", M, y - 4, 7, bold, MUTED);
  y -= 18;
  text(o.company ? `${o.company} (${o.name})` : o.name, M, y, 10, bold);
  y -= 12;
  for (const l of wrap(`${o.address}, ${o.city}, ${overseas ? `${o.pincode}, ${o.country}` : `${stateName(o.state)} - ${o.pincode}`}`, font, 8.5, 360)) {
    text(l, M, y, 8.5);
    y -= 11;
  }
  text(`${o.phone} - ${o.email}`, M, y, 8.5, font, MUTED);
  y -= 11;
  if (o.gstin) {
    text(`Buyer GSTIN: ${o.gstin}`, M, y, 8.5, bold);
    y -= 11;
  }
  y -= 14;

  // Items table
  const cols = { n: M, desc: M + 22, hsn: 318, qty: 368, rate: 430, amt: W - M };
  page.drawRectangle({ x: M, y: y - 6, width: W - 2 * M, height: 20, color: rgb(0.96, 0.97, 0.99) });
  text("#", cols.n + 4, y, 8, bold, MUTED);
  text("Description", cols.desc, y, 8, bold, MUTED);
  text("HSN", cols.hsn, y, 8, bold, MUTED);
  right("Qty", cols.qty + 28, y, 8, bold, MUTED);
  right("Rate", cols.rate + 40, y, 8, bold, MUTED);
  right(taxInvoice ? "Taxable value" : "Amount", cols.amt, y, 8, bold, MUTED);
  y -= 22;
  if (cn) {
    text("1", cols.n + 4, y, 8.5);
    text(`Refund against invoice ${o.invoiceNumber ?? o.number}`, cols.desc, y, 8.5, bold);
    text([...new Set(o.items.map((i) => i.hsn))].slice(0, 1).join(""), cols.hsn, y, 8.5);
    right(money(cn.taxable), cols.amt, y, 8.5);
    y -= 11;
    for (const l of wrap(o.items.map((i) => `${i.name} x ${i.quantity}`).join(", "), font, 7.5, cols.hsn - cols.desc - 10)) {
      text(l, cols.desc, y, 7.5, font, MUTED);
      y -= 9.5;
    }
    y -= 14;
  } else o.items.forEach((it, idx) => {
    text(String(idx + 1), cols.n + 4, y, 8.5);
    text(it.name, cols.desc, y, 8.5, bold);
    text(it.hsn, cols.hsn, y, 8.5);
    right(it.quantity.toLocaleString("en-IN"), cols.qty + 28, y, 8.5);
    right(money(it.unitPrice), cols.rate + 40, y, 8.5);
    right(money(it.subtotal), cols.amt, y, 8.5);
    let dy = y - 11;
    // Fixed per-line charges (setup & proofing) make qty x rate differ from the taxable value — say so.
    const fixed = Math.round((it.subtotal - it.unitPrice * it.quantity) * 100) / 100;
    const note = fixed >= 1 ? ` - incl. setup & proofing ${money(fixed)}` : "";
    for (const l of wrap(`${it.summary}${taxInvoice ? ` - GST ${it.gstRate}%` : ""}${note}`, font, 7.5, cols.hsn - cols.desc - 10)) {
      text(l, cols.desc, dy, 7.5, font, MUTED);
      dy -= 9.5;
    }
    y = dy - 14;
    page.drawLine({ start: { x: M, y: y + 10 }, end: { x: W - M, y: y + 10 }, thickness: 0.5, color: LINE });
  });
  if (o.shipping && !cn) {
    text(String(o.items.length + 1), cols.n + 4, y - 4, 8.5);
    text("Shipping & handling", cols.desc, y - 4, 8.5, bold);
    text("996812", cols.hsn, y - 4, 8.5);
    right(money(o.shipping), cols.amt, y - 4, 8.5);
    y -= 22;
  }

  // Totals
  y -= 6;
  const taxes: { label: string; amount: number }[] = JSON.parse(cn ? cn.taxJson : o.taxJson);
  const rows: [string, string, boolean][] = [
    ...(o.discount && !cn ? ([["Item total", money(o.subtotal), false], [`Discount${o.couponCode ? ` (${o.couponCode})` : ""}`, `- ${money(o.discount)}`, false]] as [string, string, boolean][]) : []),
    [taxInvoice ? "Taxable value" : "Subtotal", money(cn ? cn.taxable : o.subtotal - o.discount + o.shipping), false],
    ...taxes.map((t) => [t.label, money(t.amount), false] as [string, string, boolean]),
    [cn ? "Total credited" : taxInvoice && !overseas ? "Total (incl. GST)" : "Total", money(cn ? cn.total : o.total), true],
  ];
  for (const [k, v, strong] of rows) {
    if (strong) {
      y -= 8;
      page.drawRectangle({ x: 330, y: y - 7, width: W - M - 330, height: 22, color: NAVY });
      text(k, 340, y, 10, bold, rgb(1, 1, 1));
      right(v, W - M - 10, y, 10, bold, rgb(1, 1, 1));
    } else {
      text(k, 340, y, 9, font, MUTED);
      right(v, W - M - 10, y, 9);
    }
    y -= strong ? 26 : 15;
  }
  if (overseas && o.lutNumber) {
    for (const [k, l] of wrap("SUPPLY MEANT FOR EXPORT UNDER BOND OR LETTER OF UNDERTAKING WITHOUT PAYMENT OF INTEGRATED TAX", bold, 7.5, 270).entries()) text(l, M, y + 40 - k * 10, 7.5, bold);
    text(`LUT ARN: ${o.lutNumber}`, M, y + 12, 8, font, MUTED);
  } else if (taxInvoice) {
    text(`Tax type: ${o.state === SELLER.state ? "Intra-state (CGST + SGST)" : "Inter-state (IGST)"}`, M, y + 40, 8, font, MUTED);
    text(`Reverse charge: No`, M, y + 28, 8, font, MUTED);
  } else text("No GST charged — supplier not registered under GST.", M, y + 40, 8, font, MUTED);

  // Footer
  page.drawLine({ start: { x: M, y: 90 }, end: { x: W - M, y: 90 }, thickness: 0.8, color: LINE });
  text("This is a computer-generated invoice and does not require a signature.", M, 74, 7.5, font, MUTED);
  text(`For ${SELLER.name}`, W - M - bold.widthOfTextAtSize(clean(`For ${SELLER.name}`), 8.5), 74, 8.5, bold);
  text("Thank you for printing with Online Printz.", M, 60, 8, bold, BLUE);

  return pdf.save();
}

function taxesOf(o: FullOrder): { label: string; amount: number }[] {
  try {
    return JSON.parse(o.taxJson);
  } catch {
    return [];
  }
}

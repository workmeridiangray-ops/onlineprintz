import "server-only";
import type { FullOrder } from "./orders";

// Brevo transactional email — https://developers.brevo.com/reference/sendtransacemail
// Without BREVO_API_KEY, emails are logged to the console instead of sent (demo mode).
const API_KEY = process.env.BREVO_API_KEY;
const FROM_EMAIL = process.env.MAIL_FROM_EMAIL || "orders@onlineprintz.com";
const FROM_NAME = process.env.MAIL_FROM_NAME || "Online Printz";
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

export type OrderMessage = "confirmed" | "file_rejected" | "printing" | "dispatched" | "delivered" | "cancelled" | "refunded";
type Kind = OrderMessage;

const inr = (n: number) => "₹" + n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function layout(title: string, body: string, o: FullOrder) {
  const track = `${SITE_URL}/track/${o.number}?t=${o.accessToken}`;
  return `<!doctype html><html><body style="margin:0;background:#F5F8FC;font-family:Arial,Helvetica,sans-serif;color:#071B3A">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#F5F8FC;padding:24px 0"><tr><td align="center">
<table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;background:#fff;border-radius:14px;overflow:hidden;border:1px solid #E3E9F1">
<tr><td style="background:#071B3A;padding:22px 28px"><img src="${SITE_URL}/brand/mark.png" height="28" alt="" style="vertical-align:middle"> <span style="color:#fff;font-size:18px;font-weight:bold;vertical-align:middle;margin-left:8px">Online Printz</span></td></tr>
<tr><td style="padding:28px"><h1 style="margin:0 0 12px;font-size:22px">${title}</h1>${body}
<p style="margin:24px 0 0"><a href="${track}" style="background:#087FF5;color:#fff;text-decoration:none;padding:12px 22px;border-radius:10px;font-weight:bold;display:inline-block">Track order ${o.number}</a></p>
</td></tr>
<tr><td style="padding:16px 28px;background:#F5F8FC;font-size:12px;color:#5B6B82">Premium Printing. Made Easy. · Reply to this email for help.</td></tr>
</table></td></tr></table></body></html>`;
}

function itemsTable(o: FullOrder) {
  const rows = o.items
    .map((i) => `<tr><td style="padding:8px 0;border-bottom:1px solid #E3E9F1"><b>${i.name}</b> × ${i.quantity}<br><span style="color:#5B6B82;font-size:12px">${i.summary}</span></td><td align="right" style="padding:8px 0;border-bottom:1px solid #E3E9F1">${inr(i.subtotal)}</td></tr>`)
    .join("");
  return `<table width="100%" style="font-size:14px;margin-top:12px">${rows}<tr><td style="padding-top:10px"><b>Total paid</b></td><td align="right" style="padding-top:10px"><b>${o.foreignTotal ? `${o.currency} ${o.foreignTotal.toFixed(2)} (${inr(o.total)})` : inr(o.total)}</b></td></tr></table>`;
}

function build(kind: Kind, o: FullOrder, extra?: Record<string, string>) {
  const first = o.name.split(" ")[0];
  const missing = o.items.filter((i) => i.fileStatus === "missing").length;
  switch (kind) {
    case "confirmed":
      return {
        subject: `Order ${o.number} confirmed — Online Printz`,
        html: layout(
          `Thanks, ${first}! Your order is confirmed.`,
          `<p>We've received your payment. Our team will check your artwork before printing.${missing ? ` <b>${missing} item(s) still need artwork</b> — upload from your tracking page.` : ""}</p>${itemsTable(o)}
           <p style="font-size:13px;color:#5B6B82">Invoice ${o.invoiceNumber}: <a href="${SITE_URL}/api/orders/${o.number}/invoice?t=${o.accessToken}">download PDF</a></p>`,
          o,
        ),
      };
    case "file_rejected":
      return {
        subject: `Action needed: new artwork for ${o.number}`,
        html: layout(
          "We need a new file from you",
          `<p>Our team couldn't approve the artwork for <b>${extra?.item}</b>.</p><p style="background:#FFF7E6;padding:12px;border-radius:8px">${extra?.note || "Please re-upload a print-ready file."}</p><p>Upload a corrected file from your tracking page and we'll check it again right away.</p>`,
          o,
        ),
      };
    case "printing":
      return { subject: `${o.number} is being printed`, html: layout("Your order is on the press", "<p>Your artwork is approved and printing has started. We'll email you the tracking link as soon as it ships.</p>", o) };
    case "dispatched":
      return {
        subject: `${o.number} has shipped`,
        html: layout(
          "Your order is on its way",
          `<p>Shipped${o.courier ? ` via <b>${o.courier}</b>` : ""}${o.awb ? `, AWB <b>${o.awb}</b>` : ""}.</p>${o.trackingUrl ? `<p><a href="${o.trackingUrl}">Track with the courier</a></p>` : ""}`,
          o,
        ),
      };
    case "delivered":
      return { subject: `${o.number} delivered`, html: layout("Delivered!", "<p>Your order has been delivered. If anything isn't right with the print, reply within 7 days with a photo and we'll make it right.</p>", o) };
    case "refunded":
      return {
        subject: `Refund for ${o.number}`,
        html: layout("Your refund is on its way", `<p>We've refunded <b>${extra?.amount}</b> for order ${o.number}. It usually reaches your account in 5–7 working days, depending on your bank.</p>${extra?.creditNoteUrl ? `<p style="font-size:13px;color:#5B6B82">Credit note: <a href="${extra.creditNoteUrl}">download PDF</a></p>` : ""}`, o),
      };
    case "cancelled":
      return { subject: `${o.number} cancelled`, html: layout("Your order was cancelled", "<p>If you've been charged, the refund is processed to your original payment method within 5–7 working days.</p>", o) };
  }
}

export async function sendOrderEmail(kind: Kind, o: FullOrder, extra?: Record<string, string>) {
  const { subject, html } = build(kind, o, extra);
  if (!API_KEY) {
    console.log(`[email:demo] to=${o.email} subject="${subject}"`);
    return { demo: true };
  }
  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "api-key": API_KEY, "Content-Type": "application/json", accept: "application/json" },
    body: JSON.stringify({ sender: { email: FROM_EMAIL, name: FROM_NAME }, to: [{ email: o.email, name: o.name }], subject, htmlContent: html }),
  });
  if (!res.ok) throw new Error(`Brevo ${res.status}: ${await res.text()}`);
  return res.json();
}

/** Plain notification to the team inbox (new quote requests, contact messages). */
export async function notifyTeam(subject: string, html: string) {
  const to = process.env.TEAM_NOTIFY_EMAIL || process.env.MAIL_FROM_EMAIL;
  if (!API_KEY || !to) {
    console.log(`[email:demo] to=team subject="${subject}"`);
    return { demo: true };
  }
  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "api-key": API_KEY, "Content-Type": "application/json", accept: "application/json" },
    body: JSON.stringify({ sender: { email: FROM_EMAIL, name: FROM_NAME }, to: [{ email: to }], subject, htmlContent: html }),
  });
  if (!res.ok) throw new Error(`Brevo ${res.status}`);
  return res.json();
}

/** A plain one-off email to an arbitrary address — used for support-ticket replies in both directions. */
export async function sendPlain(to: string, subject: string, html: string) {
  if (!API_KEY) {
    console.log(`[email:demo] to=${to} subject="${subject}"`);
    return { demo: true };
  }
  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "api-key": API_KEY, "Content-Type": "application/json", accept: "application/json" },
    body: JSON.stringify({ sender: { email: FROM_EMAIL, name: FROM_NAME }, to: [{ email: to }], subject, htmlContent: html }),
  });
  if (!res.ok) throw new Error(`Brevo ${res.status}: ${await res.text()}`);
  return res.json();
}

/** One-time sign-in code for customer accounts. */
export async function sendLoginCode(email: string, code: string) {
  const subject = `${code} is your Online Printz sign-in code`;
  if (!API_KEY) {
    console.log(`[email:demo] to=${email} subject="${subject}"`);
    return { demo: true };
  }
  const html = `<div style="font-family:Arial,sans-serif;color:#071B3A;max-width:480px;margin:auto;padding:24px"><h2 style="margin:0 0 8px">Your sign-in code</h2><p style="font-size:32px;letter-spacing:8px;font-weight:bold;margin:16px 0;color:#087FF5">${code}</p><p style="color:#5B6B82">Valid for 10 minutes. If you didn't request this, you can ignore this email.</p></div>`;
  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "api-key": API_KEY, "Content-Type": "application/json", accept: "application/json" },
    body: JSON.stringify({ sender: { email: FROM_EMAIL, name: FROM_NAME }, to: [{ email }], subject, htmlContent: html }),
  });
  if (!res.ok) throw new Error(`Brevo ${res.status}`);
  return res.json();
}

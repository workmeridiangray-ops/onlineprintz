import "server-only";
import type { FullOrder } from "./orders";
import type { OrderMessage } from "./email";

// WhatsApp Cloud API order updates, sent only to customers who opted in at checkout.
// Business-initiated messages must use templates approved in Meta Business Manager:
// the exact wording to submit is in docs/whatsapp-templates.md.
const TOKEN = process.env.WHATSAPP_TOKEN;
const PHONE_ID = process.env.WHATSAPP_PHONE_NUMBER_ID;
const LANG = process.env.WHATSAPP_TEMPLATE_LANG || "en";
const API = process.env.WHATSAPP_API_BASE || "https://graph.facebook.com/v23.0";
export const whatsappEnabled = Boolean(TOKEN && PHONE_ID);

/** Template variables can't be empty or contain line breaks. */
const v = (s: string | null | undefined) => (s ?? "").replace(/\s+/g, " ").trim().slice(0, 300) || "-";

function template(kind: OrderMessage, o: FullOrder, extra?: Record<string, string>): [name: string, vars: string[]] {
  const first = o.name.split(" ")[0];
  switch (kind) {
    case "confirmed": return ["opz_order_confirmed", [first, o.number]];
    case "file_rejected": return ["opz_artwork_needed", [first, o.number, extra?.item ?? "", extra?.note ?? ""]];
    case "printing": return ["opz_order_printing", [first, o.number]];
    case "dispatched": return ["opz_order_dispatched", [first, o.number, o.courier || "our courier partner", o.awb ?? ""]];
    case "delivered": return ["opz_order_delivered", [first, o.number]];
    case "cancelled": return ["opz_order_cancelled", [first, o.number]];
    case "refunded": return ["opz_order_refunded", [first, o.number, extra?.amount ?? ""]];
  }
}

export async function sendOrderWhatsApp(kind: OrderMessage, o: FullOrder, extra?: Record<string, string>) {
  if (!o.whatsappOptIn || !whatsappEnabled) return;
  const digits = o.phone.replace(/\D/g, "").replace(/^0+/, "");
  const to = o.country === "India" ? `91${digits.slice(-10)}` : digits;
  const [name, vars] = template(kind, o, extra);
  const res = await fetch(`${API}/${PHONE_ID}/messages`, {
    method: "POST",
    headers: { Authorization: `Bearer ${TOKEN}`, "Content-Type": "application/json" },
    signal: AbortSignal.timeout(10_000),
    body: JSON.stringify({
      messaging_product: "whatsapp",
      to,
      type: "template",
      template: {
        name,
        language: { code: LANG },
        components: [
          { type: "body", parameters: vars.map((t) => ({ type: "text", text: v(t) })) },
          // "Track order" button: https://onlineprintz.com/track/{{1}}
          { type: "button", sub_type: "url", index: "0", parameters: [{ type: "text", text: `${o.number}?t=${o.accessToken}` }] },
        ],
      },
    }),
  });
  if (!res.ok) throw new Error(`WhatsApp ${res.status}: ${(await res.text()).slice(0, 300)}`);
}

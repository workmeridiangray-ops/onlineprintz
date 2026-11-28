import "server-only";

// Shiprocket API v2 — https://apidocs.shiprocket.in
const BASE = "https://apiv2.shiprocket.in/v1/external";
const email = process.env.SHIPROCKET_EMAIL;
const password = process.env.SHIPROCKET_PASSWORD;
export const PICKUP_PINCODE = process.env.SHIPROCKET_PICKUP_PINCODE ?? "";
const PICKUP_LOCATION = process.env.SHIPROCKET_PICKUP_LOCATION ?? "Primary";

export const shiprocketEnabled = Boolean(email && password && PICKUP_PINCODE);

// Tokens are valid ~10 days; refresh every 9 to be safe.
let cached: { token: string; at: number } | null = null;
async function token() {
  if (cached && Date.now() - cached.at < 9 * 864e5) return cached.token;
  const res = await fetch(`${BASE}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) throw new Error(`Shiprocket auth failed (${res.status})`);
  const data = await res.json();
  cached = { token: data.token, at: Date.now() };
  return data.token as string;
}

async function call(path: string, init?: RequestInit) {
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${await token()}`, ...(init?.headers ?? {}) },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.message ?? `Shiprocket error ${res.status}`);
  return data;
}

export type Serviceability = { available: boolean; etdDays?: number; courier?: string; rate?: number; demo?: boolean };

export async function checkServiceability(pincode: string, weightKg: number): Promise<Serviceability> {
  if (!shiprocketEnabled) {
    // Demo mode: any valid Indian pincode is serviceable; rough ETA by region.
    const metro = ["11", "40", "41", "56", "60", "70", "50", "38"].includes(pincode.slice(0, 2));
    return { available: true, etdDays: metro ? 3 : 6, courier: "Standard courier", demo: true };
  }
  const q = new URLSearchParams({ pickup_postcode: PICKUP_PINCODE, delivery_postcode: pincode, weight: String(weightKg), cod: "0" });
  const data = await call(`/courier/serviceability/?${q}`);
  const couriers: { courier_name: string; rate: number; estimated_delivery_days: string }[] = data?.data?.available_courier_companies ?? [];
  if (!couriers.length) return { available: false };
  const best = couriers.reduce((a, b) => (b.rate < a.rate ? b : a));
  return { available: true, courier: best.courier_name, rate: best.rate, etdDays: parseInt(best.estimated_delivery_days, 10) || undefined };
}

export type ShipmentInput = {
  orderId: string;
  date: string;
  customer: { name: string; email: string; phone: string; address: string; city: string; state: string; pincode: string };
  items: { name: string; sku: string; units: number; sellingPrice: number; hsn: string }[];
  subTotal: number;
  weightKg: number;
};

/** Creates the order in Shiprocket so the team can assign a courier and print the label. */
export async function createShipment(input: ShipmentInput) {
  if (!shiprocketEnabled) return { demo: true };
  const [first, ...rest] = input.customer.name.trim().split(/\s+/);
  return call("/orders/create/adhoc", {
    method: "POST",
    body: JSON.stringify({
      order_id: input.orderId,
      order_date: input.date,
      pickup_location: PICKUP_LOCATION,
      billing_customer_name: first,
      billing_last_name: rest.join(" "),
      billing_address: input.customer.address,
      billing_city: input.customer.city,
      billing_pincode: input.customer.pincode,
      billing_state: input.customer.state,
      billing_country: "India",
      billing_email: input.customer.email,
      billing_phone: input.customer.phone,
      shipping_is_billing: true,
      order_items: input.items.map((i) => ({ name: i.name, sku: i.sku, units: i.units, selling_price: i.sellingPrice, hsn: i.hsn })),
      payment_method: "Prepaid",
      sub_total: input.subTotal,
      length: 30,
      breadth: 22,
      height: 5,
      weight: input.weightKg,
    }),
  });
}

/** Asks Shiprocket to generate the shipping label PDF for an AWB-assigned shipment, returning its URL. */
export async function generateLabel(shipmentId: string | number) {
  const data = await call("/courier/generate/label", { method: "POST", body: JSON.stringify({ shipment_id: [Number(shipmentId)] }) });
  const url = data?.label_url;
  if (!url) throw new Error(data?.message ?? "Label generation failed — assign a courier/AWB first");
  return String(url);
}

/** Ask Shiprocket to pick the recommended courier and issue an AWB for a created shipment. */
export async function assignAwb(shipmentId: string | number) {
  const data = await call("/courier/assign/awb", { method: "POST", body: JSON.stringify({ shipment_id: shipmentId }) });
  const r = data?.response?.data;
  if (!r?.awb_code) throw new Error(data?.message ?? "Courier assignment failed — assign it in the Shiprocket panel");
  return { awb: String(r.awb_code), courier: String(r.courier_name ?? ""), trackingUrl: `https://shiprocket.co/tracking/${r.awb_code}` };
}

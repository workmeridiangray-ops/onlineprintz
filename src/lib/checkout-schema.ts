import { INDIAN_STATES } from "./gst";
import type { CartLine } from "./order";

export type Customer = {
  name: string;
  email: string;
  phone: string;
  company?: string;
  gstin?: string;
  address: string;
  city: string;
  state: string; // state code, e.g. "MH"
  pincode: string;
  /** Customer ticked "send me updates on WhatsApp". */
  whatsapp?: boolean;
};

/** State code stored on orders delivered outside India. */
export const OVERSEAS = "EX";

export function validateCustomer(c: Partial<Customer>): string | null {
  if (!c.name || c.name.trim().length < 2) return "Enter your full name";
  if (!c.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email)) return "Enter a valid email";
  if (!c.phone || !/^[6-9]\d{9}$/.test(c.phone.replace(/\D/g, "").slice(-10))) return "Enter a valid 10-digit mobile number";
  if (!c.address || c.address.trim().length < 8) return "Enter your full delivery address";
  if (!c.city) return "Enter your city";
  if (!c.state || !INDIAN_STATES.some((s) => s.code === c.state)) return "Choose your state";
  if (!c.pincode || !/^[1-9]\d{5}$/.test(c.pincode)) return "Enter a valid 6-digit pincode";
  if (c.gstin && !/^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(c.gstin.toUpperCase())) return "GSTIN format looks wrong";
  return null;
}

export function sanitizeCart(raw: unknown): CartLine[] | null {
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > 50) return null;
  return raw.map((l) => ({
    id: String(l?.id ?? ""),
    slug: String(l?.slug ?? ""),
    options: Object.fromEntries(Object.entries(l?.options ?? {}).map(([k, v]) => [String(k), String(v)])),
    quantity: Number(l?.quantity),
    pages: l?.pages === undefined ? undefined : Number(l.pages),
    colorPages: l?.colorPages === undefined ? undefined : Number(l.colorPages),
    artworkName: l?.artworkName ? String(l.artworkName).slice(0, 200) : undefined,
    note: l?.note ? String(l.note).trim().slice(0, 300) || undefined : undefined,
    fileKey: typeof l?.fileKey === "string" && /^artwork\/[\w\-./]+$/.test(l.fileKey) && !l.fileKey.includes("..") ? l.fileKey : undefined,
  }));
}

export const stateName = (code: string) => code === OVERSEAS ? "Outside India" : INDIAN_STATES.find((s) => s.code === code)?.name ?? code;

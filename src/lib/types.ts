// Core catalog + pricing types.
// One pricing model per product, all rules in one place (no parallel pricing tables).

export type Choice = {
  id: string;
  label: string;
  /** Optional note shown under the choice (e.g. dimensions). */
  hint?: string;
};

export type OptionGroup = {
  id: string; // e.g. "size", "paper", "sides", "finish"
  label: string;
  choices: Choice[];
};

/** Quantity tier: units >= minQty get this multiplier on the unit price. */
export type QtyTier = { minQty: number; multiplier: number };

/**
 * UNIT model — business cards, stickers, flyers, boxes, banners.
 * unitPrice = base[size][paper] + sum(addons for the picked choices)
 * then multiplied by the qty-tier multiplier, plus a flat setup fee per order line.
 */
export type UnitPricing = {
  model: "unit";
  /** base[sizeId][paperId] = rupees per unit. */
  base: Record<string, Record<string, number>>;
  /** addons[groupId][choiceId] = rupees added per unit. */
  addons?: Record<string, Record<string, number>>;
  qtyTiers: QtyTier[];
  setupFee?: number;
};

/** Page-count tier for book printing (rate per page). */
export type PageTier = { minPages: number; maxPages: number; rate: number };

/**
 * BOOK model — booklets, perfect binding, thesis.
 * perCopy = pages * (bwRate[size][tier] + (color ? colorAddon[size] : 0)) + binding[bindingId]
 * then multiplied by the copy-tier multiplier.
 */
export type BookPricing = {
  model: "book";
  /** bwRates[sizeId] = page tiers for B&W. */
  bwRates: Record<string, PageTier[]>;
  /** Colour is an ADD-ON over the B&W base rate, per page. */
  colorAddon: Record<string, number>;
  /** Paper surcharge per page. */
  paperAddon?: Record<string, number>;
  /** binding[sizeId][bindingId] = rupees per copy (cover, lamination, binding). */
  binding: Record<string, Record<string, number>>;
  copyTiers: QtyTier[];
  minPages: number;
  maxPages: number;
  /** Page count must be a multiple of this (4 for stapled booklets). */
  pageMultiple?: number;
};

export type Product = {
  slug: string;
  name: string;
  category: string;
  tagline: string;
  description: string;
  /** HSN code printed on the GST invoice. */
  hsn: string;
  /** GST rate in percent. */
  gstRate: number;
  moq: number;
  /** Quantity presets shown as quick picks. */
  qtyPresets: number[];
  dispatchDays: string;
  options: OptionGroup[];
  pricing: UnitPricing | BookPricing;
  /** Approx shipping weight per unit in grams (for Shiprocket). */
  weightPerUnitG: number;
  /** Visual style key for the generated product art. */
  art: "card" | "sticker" | "flyer" | "book" | "box" | "banner" | "letter" | "calendar";
  featured?: boolean;
  /** Hidden from the store when false. */
  active?: boolean;
  /** Storage keys of product photos, first = main image. */
  images?: string[];
};

export type Category = { id: string; name: string; blurb: string; image?: string };

/** Business settings the storefront needs (safe to send to the browser). */
export type PublicSettings = {
  storeName: string;
  storeState: string;
  email: string;
  phone: string;
  city: string;
  freeShippingAbove: number;
  flatShipping: number;
};

export type Coupon = {
  code: string;
  type: "percent" | "flat";
  value: number;
  minSubtotal: number;
  maxDiscount: number | null;
  description?: string;
  perCustomerOnce?: boolean;
};

export type Selection = {
  slug: string;
  options: Record<string, string>; // groupId -> choiceId
  quantity: number; // units, or copies for books
  pages?: number; // books only
};

export type Quote = {
  ok: true;
  unitPrice: number; // per unit / per copy, after tier
  subtotal: number; // ex-GST
  tierLabel: string;
  breakdown: { label: string; amount: number }[];
} | { ok: false; error: string };

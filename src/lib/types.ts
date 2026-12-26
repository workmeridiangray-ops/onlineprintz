import type { ExtraArt } from "./art-extra";
// Core catalog + pricing types.
// One pricing model per product, all rules in one place (no parallel pricing tables).

export type Choice = {
  id: string;
  label: string;
  /** Optional note shown under the choice (e.g. dimensions). */
  hint?: string;
  /** Optional photo (media key), shown on swatch tiles — e.g. a close-up of the material. */
  image?: string;
};

export type OptionDisplay = "dropdown" | "tiles" | "swatches";

export type OptionGroup = {
  id: string; // e.g. "size", "paper", "sides", "finish"
  label: string;
  choices: Choice[];
  /** How customers pick: dropdown, text tiles, or picture swatches. Defaults by group (see optionDisplay). */
  display?: OptionDisplay;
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
  /** Customer enters total pages plus how many of them are colour (instead of an all-B&W / all-colour choice). */
  mixedColor?: boolean;
  /** bindingTiers[sizeId][bindingId] = per-copy binding price by copy count (overrides `binding`). */
  bindingTiers?: Record<string, Record<string, PriceTier[]>>;
  /** lamination[sizeId][choiceId of the "lamination" group] = per-copy cover price by copy count. */
  lamination?: Record<string, Record<string, PriceTier[]>>;
};

/** A flat price that applies from minQty copies upwards (highest matching tier wins). */
export type PriceTier = { minQty: number; price: number };

/**
 * GRID model — exact prices from a rate sheet.
 * totals[sizeId][comboKey][i] = total price (ex-GST) for breaks[i] units; null = not offered.
 * comboKey = the chosen choice ids of every non-size option group, in option order, joined by "|" ("_" if none).
 * Between breaks: unit rate of the break below × quantity, never more than the total of any larger break.
 */
export type GridPricing = {
  model: "grid";
  breaks: number[];
  totals: Record<string, Record<string, (number | null)[]>>;
  /** Prices were sampled at these quantities only — customers can't enter other quantities. */
  fixedQty?: boolean;
  setupFee?: number;
};

/**
 * GUIDE model — made-to-order products sold by quote. Each type carries a price per piece so buyers can
 * compare, but it can't be added to the cart: size, HSN, GST and weight are settled in the quote.
 */
export type GuideType = {
  name: string;
  /** Rupees per piece before GST; null = price on request. */
  price: number | null;
  /** True when the price is for runs of 100 to 1,000 pieces, false for small quantities. */
  bulk?: boolean;
};
export type GuidePricing = { model: "guide"; types: GuideType[] };

export type Product = {
  slug: string;
  name: string;
  category: string;
  /** Finer-grained grouping within the category (e.g. "Health & Beauty", "Stickers by Shape"). */
  subcategory?: string;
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
  pricing: UnitPricing | BookPricing | GridPricing | GuidePricing;
  /** Pre-selected choice per option group (defaults to the first choice). */
  defaults?: Record<string, string>;
  /** Shows a free-text box on the product (e.g. foil colour, T-shirt size split). */
  notePrompt?: string;
  /** Rate-sheet product id this came from (for re-imports). */
  source?: string;
  /** Approx shipping weight per unit in grams (for Shiprocket). */
  weightPerUnitG: number;
  /** What this unit costs you to produce (material + ink + labor), in rupees — not shown to customers. Used to compute the Margin Report. */
  costPerUnit?: number;
  /** Visual style key for the generated product art. */
  art: "card" | "sticker" | "flyer" | "book" | "box" | "banner" | "letter" | "calendar" | ExtraArt;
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
  /** GST is only charged once a GSTIN is set in admin Settings. */
  gstRegistered: boolean;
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
  pages?: number; // books only — total inner pages
  colorPages?: number; // books with mixedColor — how many of `pages` are colour
  note?: string; // customer instructions (when the product asks for them)
};

export type Quote = {
  ok: true;
  unitPrice: number; // per unit / per copy, after tier
  subtotal: number; // ex-GST
  tierLabel: string;
  breakdown: { label: string; amount: number }[];
} | { ok: false; error: string };

/** Lightweight product info for listings and the browser (no rate tables). */
export type ProductSummary = Pick<Product, "slug" | "name" | "category" | "subcategory" | "tagline" | "art" | "images" | "featured" | "moq"> & {
  fromPrice: number | null;
  fromQty: number;
  unitWord: string;
  /** Sold by quote; fromPrice is a per-piece price, not an order total. */
  guide?: boolean;
};

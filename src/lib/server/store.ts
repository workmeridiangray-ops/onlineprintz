import "server-only";
import { asc, eq, sql } from "drizzle-orm";
import { db, ready } from "./db";
import { categories, coupons, products, settings } from "./schema";
import { SEED_CATEGORIES, SEED_PRODUCTS } from "@/lib/catalog";
import { DEFAULT_STORE_STATE } from "@/lib/gst";
import type { Category, Coupon, Product, PublicSettings } from "@/lib/types";

// ── Business settings ───────────────────────────────────────────────
export type BusinessSettings = {
  storeName: string;
  legalName: string;
  address: string;
  city: string;
  state: string; // state code, must match GSTIN
  pincode: string;
  gstin: string;
  email: string;
  phone: string;
  freeShippingAbove: number;
  flatShipping: number;
  invoicePrefix: string;
};

export const DEFAULT_SETTINGS: BusinessSettings = {
  storeName: "Online Printz",
  legalName: "Online Printz",
  address: "",
  city: "Kolkata",
  state: DEFAULT_STORE_STATE,
  pincode: "",
  gstin: "",
  email: "support@onlineprintz.in",
  phone: "",
  freeShippingAbove: 999,
  flatShipping: 79,
  invoicePrefix: "OPZ",
};

export async function getSettings(): Promise<BusinessSettings> {
  await ready();
  const [row] = await db.select().from(settings).where(eq(settings.key, "business"));
  return { ...DEFAULT_SETTINGS, ...(row ? JSON.parse(row.value) : {}) };
}

export async function saveSettings(s: BusinessSettings) {
  await ready();
  const value = JSON.stringify(s);
  await db.insert(settings).values({ key: "business", value }).onConflictDoUpdate({ target: settings.key, set: { value } });
  invalidateCatalog();
}

export const toPublic = (s: BusinessSettings): PublicSettings => ({
  storeName: s.storeName,
  storeState: s.state,
  email: s.email,
  phone: s.phone,
  city: s.city,
  freeShippingAbove: s.freeShippingAbove,
  flatShipping: s.flatShipping,
});

// ── Catalog (products + categories) ─────────────────────────────────
type CatalogData = { products: Product[]; categories: Category[]; settings: BusinessSettings };
const g = globalThis as unknown as { __opCatalog?: { at: number; data: CatalogData } };
const TTL = 30_000; // other server instances pick up admin edits within 30 s

export function invalidateCatalog() {
  g.__opCatalog = undefined;
}

async function seedIfEmpty() {
  const existing = await db.select({ slug: products.slug }).from(products).limit(1);
  if (existing.length) return;
  const now = new Date();
  await db.insert(categories).values(SEED_CATEGORIES.map((c, i) => ({ id: c.id, name: c.name, blurb: c.blurb, image: c.image ?? null, sortOrder: i }))).onConflictDoNothing();
  await db
    .insert(products)
    .values(SEED_PRODUCTS.map((p, i) => ({ slug: p.slug, category: p.category, data: JSON.stringify({ ...p, active: true }), active: true, sortOrder: i, updatedAt: now })))
    .onConflictDoNothing();
}

/** Full catalog incl. inactive products (admin). */
export async function loadCatalog(): Promise<CatalogData> {
  if (g.__opCatalog && Date.now() - g.__opCatalog.at < TTL) return g.__opCatalog.data;
  await ready();
  await seedIfEmpty();
  const [prows, crows, s] = await Promise.all([
    db.select().from(products).orderBy(asc(products.sortOrder), asc(products.slug)),
    db.select().from(categories).orderBy(asc(categories.sortOrder)),
    getSettings(),
  ]);
  const data: CatalogData = {
    products: prows.map((r) => ({ ...(JSON.parse(r.data) as Product), slug: r.slug, category: r.category, active: r.active })),
    categories: crows.map((c) => ({ id: c.id, name: c.name, blurb: c.blurb, image: c.image ?? undefined })),
    settings: s,
  };
  g.__opCatalog = { at: Date.now(), data };
  return data;
}

/** What the storefront sees: active products only, public settings only. */
export async function storeCatalog() {
  const c = await loadCatalog();
  const products = c.products.filter((p) => p.active !== false);
  return { products, categories: c.categories.filter((cat) => products.some((p) => p.category === cat.id)), settings: toPublic(c.settings) };
}

export async function saveProduct(p: Product, opts: { isNew: boolean }) {
  await ready();
  const now = new Date();
  if (opts.isNew) {
    const [{ n }] = await db.select({ n: sql<number>`coalesce(max(${products.sortOrder}), 0)` }).from(products);
    await db.insert(products).values({ slug: p.slug, category: p.category, data: JSON.stringify(p), active: p.active !== false, sortOrder: n + 1, updatedAt: now });
  } else {
    await db.update(products).set({ category: p.category, data: JSON.stringify(p), active: p.active !== false, updatedAt: now }).where(eq(products.slug, p.slug));
  }
  invalidateCatalog();
}

export async function saveCategories(list: Category[]) {
  await ready();
  for (const [i, c] of list.entries())
    await db
      .insert(categories)
      .values({ id: c.id, name: c.name, blurb: c.blurb, image: c.image ?? null, sortOrder: i })
      .onConflictDoUpdate({ target: categories.id, set: { name: c.name, blurb: c.blurb, image: c.image ?? null, sortOrder: i } });
  invalidateCatalog();
}

// ── Coupons ─────────────────────────────────────────────────────────
export type CouponRow = typeof coupons.$inferSelect;

/** Returns the coupon if it can be used right now, or an error message for the customer. */
export async function findUsableCoupon(code: string): Promise<{ coupon: Coupon } | { error: string }> {
  await ready();
  const c = code.trim().toUpperCase();
  if (!c) return { error: "Enter a code" };
  const [row] = await db.select().from(coupons).where(eq(coupons.code, c));
  const now = Date.now();
  if (!row || !row.active) return { error: "This code isn't valid" };
  if (row.startsAt && row.startsAt.getTime() > now) return { error: "This code isn't active yet" };
  if (row.endsAt && row.endsAt.getTime() < now) return { error: "This code has expired" };
  if (row.usageLimit !== null && row.usedCount >= row.usageLimit) return { error: "This code has been fully redeemed" };
  return {
    coupon: { code: row.code, type: row.type, value: row.value, minSubtotal: row.minSubtotal, maxDiscount: row.maxDiscount, description: row.description ?? undefined, perCustomerOnce: row.perCustomerOnce },
  };
}

export async function listCoupons() {
  await ready();
  return db.select().from(coupons).orderBy(asc(coupons.code));
}

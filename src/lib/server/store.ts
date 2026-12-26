import "server-only";
import fs from "fs";
import path from "path";
import zlib from "zlib";
import { asc, desc, eq, sql } from "drizzle-orm";
import { db, ready } from "./db";
import { categories, coupons, products, settings } from "./schema";
import { SEED_CATEGORIES, SEED_PRODUCTS, defaultSelection } from "@/lib/catalog";
import { PRODUCT_DESCRIPTIONS } from "./seed/descriptions";
import { POD_BOOKS } from "./seed/pod-books";
import { MISSING_GRID_PRODUCTS } from "./seed/missing-grid-products";
import { SEED_IMAGES } from "./seed/images-map";
import { smoothGrid } from "@/lib/grid-smooth";
import { CATEGORY_ASSIGNMENTS, NEW_TOP_CATEGORIES } from "./seed/category-taxonomy";
import { putObject, newKey } from "./storage";
import { guideFrom, quote } from "@/lib/pricing";
import { QUOTE_CATEGORIES, quoteProducts, MISREAD_TYPES } from "./seed/quote-products";
import quotePriceFixes from "./seed/quote-price-fixes.json";
import { pageQuestions, QUOTE_PAGES, type QuotePage } from "./seed/quote-split";
import { DEFAULT_STORE_STATE } from "@/lib/gst";
import type { Category, Coupon, Product, ProductSummary, PublicSettings } from "@/lib/types";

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
  /** Letter of Undertaking (ARN) — needed to export without charging IGST once GST-registered. */
  lutNumber: string;
  /** Shown to quote customers who pay by bank transfer. */
  bankDetails: string;
  /** Days after an order is delivered/cancelled before its artwork moves to Google Drive. */
  archiveAfterDays: number;
};

export const DEFAULT_SETTINGS: BusinessSettings = {
  storeName: "Online Printz",
  legalName: "Online Printz",
  address: "",
  city: "Kolkata",
  state: DEFAULT_STORE_STATE,
  pincode: "",
  gstin: "",
  email: "support@onlineprintz.com",
  phone: "",
  freeShippingAbove: 999,
  flatShipping: 79,
  invoicePrefix: "OPZ",
  lutNumber: "",
  bankDetails: "",
  archiveAfterDays: 30,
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
  gstRegistered: Boolean(s.gstin),
  email: s.email,
  phone: s.phone,
  city: s.city,
  freeShippingAbove: s.freeShippingAbove,
  flatShipping: s.flatShipping,
});

// ── Catalog (products + categories) ─────────────────────────────────
type CatalogData = { products: Product[]; categories: Category[]; settings: BusinessSettings; summaries: ProductSummary[]; /** slug -> yyyy-mm-dd of the last edit, for sitemaps */ updated: Record<string, string> };
const g = globalThis as unknown as { __opCatalog?: { at: number; data: CatalogData } };
const TTL = 30_000; // other server instances pick up admin edits within 30 s

export function invalidateCatalog() {
  g.__opCatalog = undefined;
}

/** Services that aren't in the rate sheet (books, documents, plans) — still on starter prices. */
const SERVICE_SLUGS = ["perfect-binding-books", "saddle-stitch-booklets", "document-printing", "thesis-binding", "plan-printing"];

export type RateSheet = { categories: Category[]; products: Product[]; markup: number };
export function readRateSheet(file = path.join(process.cwd(), "src/lib/server/seed/rate-sheet.json.gz")): RateSheet | null {
  if (!fs.existsSync(file)) return null;
  return JSON.parse(zlib.gunzipSync(fs.readFileSync(file)).toString());
}

async function seedIfEmpty() {
  const existing = await db.select({ slug: products.slug }).from(products).limit(1);
  if (existing.length) return;
  const sheet = readRateSheet();
  const services = SEED_PRODUCTS.filter((p) => SERVICE_SLUGS.includes(p.slug));
  const cats = [...(sheet?.categories ?? SEED_CATEGORIES), ...SEED_CATEGORIES.filter((c) => c.id === "books" || c.id === "documents")];
  const prods = sheet ? [...sheet.products, ...services] : SEED_PRODUCTS;
  // Feature a hand-picked set of bestsellers on the home page.
  const featured = new Set(["standard-business-cards", "custom-shape-stickers", "product-labels", "custom-paper-boxes", "premium-paper-bags", "flat-thank-you-cards", "perfect-binding-books", "thesis-binding"]);
  const now = new Date();
  await db.insert(categories).values(cats.map((c, i) => ({ id: c.id, name: c.name, blurb: c.blurb, image: c.image ?? null, sortOrder: i }))).onConflictDoNothing();
  for (let i = 0; i < prods.length; i += 20) {
    await db
      .insert(products)
      .values(prods.slice(i, i + 20).map((p, j) => {
        const data = { ...p, description: PRODUCT_DESCRIPTIONS[p.slug] ?? p.description, active: p.active !== false, featured: p.featured || featured.has(p.slug) };
        return { slug: p.slug, category: p.category, data: JSON.stringify(data), active: data.active, sortOrder: i + j, updatedAt: now };
      }))
      .onConflictDoNothing();
  }
}

/** Adds products introduced after launch, once each (never re-added if an admin deletes them). */
async function addNewProductsOnce() {
  for (const p of [POD_BOOKS]) {
    const KEY = `migration:product:${p.slug}`;
    const [done] = await db.select().from(settings).where(eq(settings.key, KEY));
    if (done) continue;
    const [near] = await db.select({ n: products.sortOrder }).from(products).where(eq(products.slug, "perfect-binding-books"));
    const data = { ...p, description: PRODUCT_DESCRIPTIONS[p.slug] ?? p.description };
    await db
      .insert(products)
      .values({ slug: p.slug, category: p.category, data: JSON.stringify(data), active: true, sortOrder: near?.n ?? 0, updatedAt: new Date() })
      .onConflictDoNothing();
    await db.insert(settings).values({ key: KEY, value: JSON.stringify({ at: new Date().toISOString() }) }).onConflictDoNothing();
  }
  for (const p of MISSING_GRID_PRODUCTS) {
    const KEY = `migration:product:${p.slug}`;
    const [done] = await db.select().from(settings).where(eq(settings.key, KEY));
    if (done) continue;
    const [[max]] = [await db.select({ n: products.sortOrder }).from(products).orderBy(desc(products.sortOrder)).limit(1)];
    const data = { ...p, description: PRODUCT_DESCRIPTIONS[p.slug] ?? p.description };
    await db
      .insert(products)
      .values({ slug: p.slug, category: p.category, data: JSON.stringify(data), active: true, sortOrder: (max?.n ?? 0) + 1, updatedAt: new Date() })
      .onConflictDoNothing();
    await db.insert(settings).values({ key: KEY, value: JSON.stringify({ at: new Date().toISOString() }) }).onConflictDoNothing();
  }
}

/**
 * One-time upgrade: replaces the original generic seed descriptions with the hand-written
 * per-product ones. Products whose description was edited in admin are left untouched.
 */
async function applyDescriptionsOnce() {
  const KEY = "migration:descriptions-v1";
  const [done] = await db.select().from(settings).where(eq(settings.key, KEY));
  if (done) return;
  const sheet = readRateSheet();
  const original = new Map<string, string>();
  for (const p of [...(sheet?.products ?? []), ...SEED_PRODUCTS]) {
    original.set(p.slug, p.description);
    if (p.source) original.set(`src:${p.source}`, p.description);
  }
  const rows = await db.select().from(products);
  const now = new Date();
  for (const r of rows) {
    const cur = JSON.parse(r.data) as Product;
    const next = PRODUCT_DESCRIPTIONS[r.slug];
    if (!next || cur.description === next) continue;
    const seedDesc = original.get(r.slug) ?? (cur.source ? original.get(`src:${cur.source}`) : undefined);
    if (cur.description && cur.description !== seedDesc) continue; // edited by admin — keep
    await db.update(products).set({ data: JSON.stringify({ ...cur, description: next }), updatedAt: now }).where(eq(products.slug, r.slug));
  }
  await db.insert(settings).values({ key: KEY, value: JSON.stringify({ at: now.toISOString() }) }).onConflictDoNothing();
}

/**
 * One-time: attaches the bundled seed photo galleries (seed/images/*.jpg) to the matching
 * products — every image whose descriptive filename matched the product, not just one, so the
 * storefront gallery shows multiple shots where the source set has them. Only touches products
 * with 0 or 1 photo already (the single photo a prior run of this migration would have set); a
 * product with 2+ photos has real, admin-curated photos and is left alone.
 */
async function applyImagesOnce() {
  const KEY = "migration:images-v10";
  const [done] = await db.select().from(settings).where(eq(settings.key, KEY));
  if (done) return;
  const now = new Date();
  const cache = new Map<string, string>(); // source filename -> media key already uploaded this run
  for (const [slug, files] of Object.entries(SEED_IMAGES)) {
    const [row] = await db.select().from(products).where(eq(products.slug, slug));
    if (!row) continue;
    const cur = JSON.parse(row.data) as Product;
    if ((cur.images?.length ?? 0) > 1) continue; // already has a real multi-photo set — don't touch
    const keys: string[] = [];
    for (const file of files) {
      let key = cache.get(file);
      if (!key) {
        const filePath = path.join(process.cwd(), "src/lib/server/seed/images", file);
        if (!fs.existsSync(filePath)) continue;
        const bytes = await fs.promises.readFile(filePath);
        key = newKey(file, "media");
        await putObject(key, bytes, "image/jpeg");
        cache.set(file, key);
      }
      keys.push(key);
    }
    if (!keys.length) continue;
    await db.update(products).set({ data: JSON.stringify({ ...cur, images: keys }), updatedAt: now }).where(eq(products.slug, slug));
  }
  await db.insert(settings).values({ key: KEY, value: JSON.stringify({ at: now.toISOString() }) }).onConflictDoNothing();
}

/**
 * One-time: reconciles category + subcategory against the Kraftix source sheet (the original
 * 197-product catalog). Only touches products with an assignment in CATEGORY_ASSIGNMENTS —
 * products added from elsewhere (onlineprintingz merge, POD books, services) are left alone.
 * Also makes sure the new top-level categories exist in the categories table.
 */
async function applyCategoryTaxonomyOnce() {
  const KEY = "migration:categories-v1";
  const [done] = await db.select().from(settings).where(eq(settings.key, KEY));
  if (done) return;
  const now = new Date();
  await db
    .insert(categories)
    .values(NEW_TOP_CATEGORIES.map((c, i) => ({ id: c.id, name: c.name, blurb: c.blurb, image: null, sortOrder: 100 + i })))
    .onConflictDoNothing();
  const rows = await db.select().from(products);
  for (const r of rows) {
    const a = CATEGORY_ASSIGNMENTS[r.slug];
    if (!a) continue;
    const cur = JSON.parse(r.data) as Product;
    await db
      .update(products)
      .set({ category: a.category, data: JSON.stringify({ ...cur, category: a.category, subcategory: a.subcategory }), updatedAt: now })
      .where(eq(products.slug, r.slug));
  }
  await db.insert(settings).values({ key: KEY, value: JSON.stringify({ at: now.toISOString() }) }).onConflictDoNothing();
}

/**
 * One-time: removes "custom-cosmeticbox", an accidental duplicate of the pre-existing
 * "custom-cosmetic-boxes" (same product, added twice when the 16 missing-from-rate-sheet
 * products were built). Safe to drop outright — it was never admin-edited and carries no
 * photos; order_items snapshot their own product data, so past orders are unaffected.
 */
async function dedupeCosmeticBoxOnce() {
  const KEY = "migration:dedupe-custom-cosmeticbox-v1";
  const [done] = await db.select().from(settings).where(eq(settings.key, KEY));
  if (done) return;
  await db.delete(products).where(eq(products.slug, "custom-cosmeticbox"));
  await db.insert(settings).values({ key: KEY, value: JSON.stringify({ at: new Date().toISOString() }) }).onConflictDoNothing();
}

/** One-time: made-to-order products and types from the Dec 2026 market comparison, sold by quote. */
async function addQuoteProductsOnce() {
  const KEY = "migration:quote-products-v1";
  const [done] = await db.select().from(settings).where(eq(settings.key, KEY));
  if (done) return;
  const now = new Date();
  await db.insert(categories).values(QUOTE_CATEGORIES.map((c, i) => ({ id: c.id, name: c.name, blurb: c.blurb, image: null, sortOrder: 120 + i }))).onConflictDoNothing();
  const list = quoteProducts();
  for (let i = 0; i < list.length; i += 20)
    await db
      .insert(products)
      .values(list.slice(i, i + 20).map((p, j) => ({ slug: p.slug, category: p.category, data: JSON.stringify(p), active: p.active !== false, sortOrder: 5000 + i + j, updatedAt: now })))
      .onConflictDoNothing();
  await db.insert(settings).values({ key: KEY, value: JSON.stringify({ at: now.toISOString(), count: list.length }) }).onConflictDoNothing();
}

/**
 * One-time: gives every "On request" type a price on stores that already have these products, and drops the few
 * unpriced types that were misread from the source sheet. Prices or types edited in admin are left alone.
 */
async function priceOnRequestTypesOnce() {
  const KEY = "migration:quote-products-prices-v2";
  const [done] = await db.select().from(settings).where(eq(settings.key, KEY));
  if (done) return;
  const now = new Date();
  for (const seed of quoteProducts()) {
    const [row] = await db.select().from(products).where(eq(products.slug, seed.slug));
    if (!row || seed.pricing.model !== "guide") continue;
    const cur = JSON.parse(row.data) as Product;
    if (cur.pricing.model !== "guide" || !cur.pricing.types.some((t) => t.price == null)) continue;
    const prices = new Map(seed.pricing.types.map((t) => [t.name, t.price]));
    const types = cur.pricing.types.filter((t) => t.price != null || prices.has(t.name)).map((t) => (t.price == null ? { ...t, price: prices.get(t.name)! } : t));
    const tagline = /^\d+ types · made to order$/.test(cur.tagline) ? `${types.length} types · made to order` : cur.tagline;
    await db.update(products).set({ data: JSON.stringify({ ...cur, tagline, pricing: { model: "guide", types } }), updatedAt: now }).where(eq(products.slug, seed.slug));
  }
  await db.insert(settings).values({ key: KEY, value: JSON.stringify({ at: now.toISOString() }) }).onConflictDoNothing();
}

/** One-time: takes the made-to-order products off the storefront, as drafts the owner publishes from admin. */
async function draftQuoteProductsOnce() {
  const KEY = "migration:quote-products-draft-v1";
  const [done] = await db.select().from(settings).where(eq(settings.key, KEY));
  if (done) return;
  const now = new Date();
  for (const { slug } of quoteProducts()) {
    const [row] = await db.select().from(products).where(eq(products.slug, slug));
    if (!row?.active) continue;
    await db.update(products).set({ active: false, data: JSON.stringify({ ...(JSON.parse(row.data) as Product), active: false }), updatedAt: now }).where(eq(products.slug, slug));
  }
  await db.insert(settings).values({ key: KEY, value: JSON.stringify({ at: now.toISOString() }) }).onConflictDoNothing();
}

/**
 * One-time: gives made-to-order products the questions customers answer before they see a price, and drops types
 * whose features were misread from the source sheet. Questions already written in admin are kept.
 */
async function addQuoteQuestionsOnce() {
  const KEY = "migration:quote-questions-v2";
  const [done] = await db.select().from(settings).where(eq(settings.key, KEY));
  if (done) return;
  const now = new Date();
  for (const seed of quoteProducts()) {
    const [row] = await db.select().from(products).where(eq(products.slug, seed.slug));
    if (!row || seed.pricing.model !== "guide") continue;
    const cur = JSON.parse(row.data) as Product;
    // Answers typed in admin get ids like "c0-…"; leave those products as they are.
    if (cur.pricing.model !== "guide" || cur.options.some((g) => g.id !== `ask-${g.label.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}` || g.choices.some((c) => /^c\d+-/.test(c.id)))) continue;
    const dropped = new Set(MISREAD_TYPES[seed.slug] ?? []);
    const types = cur.pricing.types.filter((t) => !dropped.has(t.name));
    if (!types.length) continue;
    const tagline = /^\d+ types · made to order$/.test(cur.tagline) ? seed.tagline : cur.tagline;
    await db.update(products).set({ data: JSON.stringify({ ...cur, tagline, options: seed.options, qtyPresets: seed.qtyPresets, notePrompt: seed.notePrompt, pricing: { model: "guide", types } }), updatedAt: now }).where(eq(products.slug, seed.slug));
  }
  await db.insert(settings).values({ key: KEY, value: JSON.stringify({ at: now.toISOString() }) }).onConflictDoNothing();
}

type PriceFix = { s: string; t: string; was?: number; price?: number; bulk?: boolean; name?: string; drop?: boolean };

/**
 * One-time (Dec 2026 price audit): replaces draft prices that mixed one-piece and bulk rates in the source sheet, and
 * drops types that belonged to other products. A price already changed in admin no longer matches `was`, so it is kept.
 */
async function fixQuotePricesOnce() {
  const KEY = "migration:quote-price-audit-v1";
  const [done] = await db.select().from(settings).where(eq(settings.key, KEY));
  if (done) return;
  const now = new Date();
  const bySlug = new Map<string, PriceFix[]>();
  for (const f of quotePriceFixes as PriceFix[]) bySlug.set(f.s, [...(bySlug.get(f.s) ?? []), f]);
  for (const [slug, fixes] of bySlug) {
    const [row] = await db.select().from(products).where(eq(products.slug, slug));
    if (!row) continue;
    const cur = JSON.parse(row.data) as Product;
    if (cur.pricing.model !== "guide") continue;
    const by = new Map(fixes.map((f) => [f.t, f]));
    const types = cur.pricing.types.flatMap((t) => {
      const f = by.get(t.name);
      if (!f) return [t];
      if (f.drop) return [];
      const priced = f.price != null && t.price === f.was ? { ...t, price: f.price, bulk: f.bulk ?? t.bulk } : t;
      return [f.name ? { ...priced, name: f.name } : priced];
    });
    if (!types.length) continue;
    const tagline = /^\d+ types · made to order$/.test(cur.tagline) ? `${types.length} types · made to order` : cur.tagline;
    await db.update(products).set({ data: JSON.stringify({ ...cur, tagline, pricing: { model: "guide", types } }), updatedAt: now }).where(eq(products.slug, slug));
  }
  await db.insert(settings).values({ key: KEY, value: JSON.stringify({ at: now.toISOString() }) }).onConflictDoNothing();
}

/** Sizes the source sheet priced below a smaller size of the same product: [product, bigger size, smaller size]. */
const SIZE_FLOORS: [string, string, string][] = [
  ["candle-box", "3_3_3_inch", "2_5_2_5_2_5_inch"],
  ["retro-reflective-stickers", "6in_x_2in", "3in_x_3in"],
  ["tuck-top-box", "4_5_x_2_5_x_2_inches", "4_4_x_2_7_x_1_1_inches"],
  ["corrugated-mailer-box-not-printed", "12in_x_8_65in_x_2_75in", "7in_x_7in_x_3_5in"],
];

/** Paper cartons and boxes (HSN 4819 10 / 4819 20) and T-shirts up to ₹2,500 a piece (6109). Owner to confirm with a CA. */
const GST_5 = new Set(["custom-agarbatti-incense-stick-box", "custom-cosmetic-boxes", "candle-box", "custom-collapsible-rigid-box", "corrugated-mailer-box-not-printed", "paper-box-monocarton-bulk", "custom-paper-boxes", "box-with-handle", "kraft-paper-product-box", "full-print-corrugated-mailer-box", "custom-medicine-and-pharma-box", "custom-perfume-attar-boxes", "popcorn-box", "corrugated-mailer-box-single-color", "soap-boxes", "tuck-top-box", "round-neck-t-shirt-not-printed"]);

/**
 * One-time (Dec 2026 price audit): ordering more never costs less in total, a bigger size never undercuts a smaller
 * one, and paper cartons and T-shirts carry 5% GST (rates from 22 Sept 2025). A GST rate changed in admin is kept.
 */
async function fixGridAuditOnce() {
  const KEY = "migration:grid-price-audit-v1";
  const [done] = await db.select().from(settings).where(eq(settings.key, KEY));
  if (done) return;
  const now = new Date();
  for (const row of await db.select().from(products)) {
    const cur = JSON.parse(row.data) as Product;
    let changed = false;
    if (cur.pricing.model === "grid") {
      const totals = structuredClone(cur.pricing.totals);
      for (const [slug, big, small] of SIZE_FLOORS)
        if (slug === row.slug && totals[big] && totals[small])
          for (const [k, prices] of Object.entries(totals[big]))
            prices.forEach((v, i) => {
              const floor = totals[small][k]?.[i];
              if (v != null && floor != null && v < floor) { prices[i] = floor; changed = true; }
            });
      for (const bySize of Object.values(totals))
        for (const prices of Object.values(bySize))
          for (let i = prices.length - 2; i >= 0; i--) {
            const a = prices[i], b = prices[i + 1];
            if (a != null && b != null && a > b) { prices[i] = b; changed = true; }
          }
      if (changed) cur.pricing = { ...cur.pricing, totals };
    }
    if (GST_5.has(row.slug) && cur.gstRate === 18) { cur.gstRate = 5; changed = true; }
    if (changed) await db.update(products).set({ data: JSON.stringify(cur), updatedAt: now }).where(eq(products.slug, row.slug));
  }
  await db.insert(settings).values({ key: KEY, value: JSON.stringify({ at: now.toISOString() }) }).onConflictDoNothing();
}

/**
 * One-time: turns each grouped draft into one page per product. Prices and questions edited in admin carry over, and
 * types added in admin go to the group's general page. Groups already published or given photos are left as they are.
 */
async function splitQuoteProductsOnce() {
  const KEY = "migration:quote-pages-v1";
  const [done] = await db.select().from(settings).where(eq(settings.key, KEY));
  if (done) return;
  const now = new Date();
  const groups = new Map<string, QuotePage[]>();
  for (const p of QUOTE_PAGES) groups.set(p.from, [...(groups.get(p.from) ?? []), p]);
  for (const [from, pages] of groups) {
    const [row] = await db.select().from(products).where(eq(products.slug, from));
    if (!row || row.active) continue;
    const cur = JSON.parse(row.data) as Product;
    if (cur.pricing.model !== "guide" || cur.images?.length) continue;
    const listed = new Set(pages.flatMap((p) => p.types));
    const all = cur.pricing.types;
    let reused = false;
    for (const [i, page] of pages.entries()) {
      const last = i === pages.length - 1;
      const types = all.filter((t) => page.types.includes(t.name) || (last && !listed.has(t.name)));
      const at = (n: string) => (page.types.includes(n) ? page.types.indexOf(n) : page.types.length);
      types.sort((a, b) => at(a.name) - at(b.name)); // the plainest type is the starting choice
      if (!types.length) continue;
      const data: Product = {
        ...cur,
        slug: page.slug,
        name: page.name,
        description: page.description,
        art: page.art,
        tagline: types.length > 1 ? `${types.length} types · made to order` : "Made to order",
        options: pageQuestions(cur.options, page.ask),
        pricing: { model: "guide", types },
      };
      const values = { slug: page.slug, category: row.category, active: false, sortOrder: row.sortOrder, data: JSON.stringify(data), updatedAt: now };
      if (page.slug === from) {
        await db.update(products).set(values).where(eq(products.slug, from));
        reused = true;
      } else await db.insert(products).values(values).onConflictDoNothing();
    }
    if (!reused) await db.delete(products).where(eq(products.slug, from));
  }
  await db.insert(settings).values({ key: KEY, value: JSON.stringify({ at: now.toISOString() }) }).onConflictDoNothing();
}

/** One-time: bigger quantities never cost more per piece than smaller ones (owner-approved Dec 2026). */
async function smoothGridPricesOnce() {
  const KEY = "migration:monotonic-unit-price-v1";
  const [done] = await db.select().from(settings).where(eq(settings.key, KEY));
  if (done) return;
  const now = new Date();
  let products_ = 0, prices = 0;
  for (const row of await db.select().from(products)) {
    const cur = JSON.parse(row.data) as Product;
    if (cur.pricing.model !== "grid") continue;
    const { pricing, changed } = smoothGrid(cur.pricing);
    if (!changed) continue;
    await db.update(products).set({ data: JSON.stringify({ ...cur, pricing }), updatedAt: now }).where(eq(products.slug, row.slug));
    products_++;
    prices += changed;
  }
  await db.insert(settings).values({ key: KEY, value: JSON.stringify({ at: now.toISOString(), products: products_, prices }) }).onConflictDoNothing();
}

/**
 * Applies a rate sheet to an existing catalog: updates options + prices of products imported before
 * (matched by source id) and adds new ones hidden for review. Names, photos and descriptions edited in admin are kept.
 */
export async function applyRateSheet(sheet: RateSheet) {
  await ready();
  const rows = await db.select().from(products);
  const bySource = new Map(rows.map((r) => [(JSON.parse(r.data) as Product).source, r]));
  let updated = 0, added = 0;
  const now = new Date();
  for (const c of sheet.categories) await db.insert(categories).values({ id: c.id, name: c.name, blurb: c.blurb, sortOrder: 100 }).onConflictDoNothing();
  for (const p of sheet.products) {
    const ex = p.source ? bySource.get(p.source) : undefined;
    if (ex) {
      const cur = JSON.parse(ex.data) as Product;
      const pricing = p.pricing.model === "grid" ? smoothGrid(p.pricing).pricing : p.pricing;
      const merged: Product = { ...cur, options: p.options, defaults: p.defaults, pricing, qtyPresets: p.qtyPresets, moq: p.moq, notePrompt: p.notePrompt };
      await db.update(products).set({ data: JSON.stringify(merged), updatedAt: now }).where(eq(products.slug, ex.slug));
      updated++;
    } else {
      let slug = p.slug;
      while (rows.some((r) => r.slug === slug)) slug += "-2";
      await db.insert(products).values({ slug, category: p.category, data: JSON.stringify({ ...p, slug, active: false }), active: false, sortOrder: 9000 + added, updatedAt: now });
      added++;
    }
  }
  invalidateCatalog();
  return { updated, added };
}

export { adjustPrices } from "@/lib/adjust-prices";

function summarize(p: Product): ProductSummary {
  if (p.pricing.model === "guide")
    return { slug: p.slug, name: p.name, category: p.category, subcategory: p.subcategory, tagline: p.tagline, art: p.art, images: p.images, featured: p.featured, moq: p.moq, fromPrice: guideFrom(p.pricing.types), fromQty: 1, unitWord: "pc", guide: true };
  const sel = defaultSelection(p);
  const q = quote(p, sel);
  return {
    slug: p.slug,
    name: p.name,
    category: p.category,
    subcategory: p.subcategory,
    tagline: p.tagline,
    art: p.art,
    images: p.images,
    featured: p.featured,
    moq: p.moq,
    fromPrice: q.ok ? q.subtotal : null,
    fromQty: sel.quantity,
    unitWord: p.pricing.model === "book" ? (sel.quantity === 1 ? "copy" : "copies") : "pcs",
  };
}

/** Full catalog incl. inactive products (admin). */
export async function loadCatalog(): Promise<CatalogData> {
  if (g.__opCatalog && Date.now() - g.__opCatalog.at < TTL) return g.__opCatalog.data;
  await ready();
  await seedIfEmpty();
  await applyDescriptionsOnce();
  await addNewProductsOnce();
  await applyImagesOnce();
  await applyCategoryTaxonomyOnce();
  await dedupeCosmeticBoxOnce();
  await smoothGridPricesOnce();
  await addQuoteProductsOnce();
  await priceOnRequestTypesOnce();
  await draftQuoteProductsOnce();
  await addQuoteQuestionsOnce();
  await fixQuotePricesOnce();
  await fixGridAuditOnce();
  await splitQuoteProductsOnce();
  const [prows, crows, s] = await Promise.all([
    db.select().from(products).orderBy(asc(products.sortOrder), asc(products.slug)),
    db.select().from(categories).orderBy(asc(categories.sortOrder)),
    getSettings(),
  ]);
  const all = prows.map((r) => ({ ...(JSON.parse(r.data) as Product), slug: r.slug, category: r.category, active: r.active }));
  const data: CatalogData = {
    products: all,
    categories: crows.map((c) => ({ id: c.id, name: c.name, blurb: c.blurb, image: c.image ?? undefined })),
    settings: s,
    summaries: all.map(summarize),
    updated: Object.fromEntries(prows.map((r) => [r.slug, r.updatedAt.toISOString().slice(0, 10)])),
  };
  g.__opCatalog = { at: Date.now(), data };
  return data;
}

/** What the storefront sees: active products only, public settings only. `summaries` is what goes to the browser. */
export async function storeCatalog() {
  const c = await loadCatalog();
  const products = c.products.filter((p) => p.active !== false);
  const live = new Set(products.map((p) => p.slug));
  return {
    products,
    summaries: c.summaries.filter((s) => live.has(s.slug)),
    categories: c.categories.filter((cat) => products.some((p) => p.category === cat.id)),
    settings: toPublic(c.settings),
    updated: c.updated,
  };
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

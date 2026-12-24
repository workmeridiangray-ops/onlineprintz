import { sqliteTable, text, integer, real, index } from "drizzle-orm/sqlite-core";

export const ORDER_STATUSES = [
  "pending_payment",
  "paid",
  "file_check",
  "printing",
  "dispatched",
  "delivered",
  "cancelled",
  "refunded",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const STATUS_LABEL: Record<OrderStatus, string> = {
  pending_payment: "Awaiting payment",
  paid: "Paid",
  file_check: "File check",
  printing: "Printing",
  dispatched: "Dispatched",
  delivered: "Delivered",
  cancelled: "Cancelled",
  refunded: "Refunded",
};

export const FILE_STATUSES = ["missing", "uploaded", "approved", "rejected"] as const;
export type FileStatus = (typeof FILE_STATUSES)[number];

export const customers = sqliteTable("customers", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  company: text("company"),
  gstin: text("gstin"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});

export const orders = sqliteTable(
  "orders",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    number: text("number").notNull().unique(), // OPZ-xxxx, shown to customer
    accessToken: text("access_token").notNull(), // lets the customer view tracking + invoice without an account
    customerId: integer("customer_id").notNull(),
    status: text("status").$type<OrderStatus>().notNull(),
    // Snapshot of customer + address at order time (invoice must not change if the customer edits later).
    name: text("name").notNull(),
    email: text("email").notNull(),
    phone: text("phone").notNull(),
    company: text("company"),
    gstin: text("gstin"),
    address: text("address").notNull(),
    city: text("city").notNull(),
    state: text("state").notNull(),
    pincode: text("pincode").notNull(),
    subtotal: real("subtotal").notNull(),
    shipping: real("shipping").notNull(),
    taxJson: text("tax_json").notNull(), // [{label, amount}]
    taxTotal: real("tax_total").notNull(),
    total: real("total").notNull(),
    weightKg: real("weight_kg").notNull(),
    couponCode: text("coupon_code"),
    discount: real("discount").notNull().default(0),
    /** Overseas orders (created from a paid quote): amounts above are INR, converted at fxRate. */
    country: text("country").notNull().default("India"),
    currency: text("currency").notNull().default("INR"),
    fxRate: real("fx_rate").notNull().default(1),
    foreignTotal: real("foreign_total"),
    lutNumber: text("lut_number"),
    quoteNumber: text("quote_number"),
    refundedAmount: real("refunded_amount").notNull().default(0), // INR
    whatsappOptIn: integer("whatsapp_opt_in", { mode: "boolean" }).notNull().default(false),
    razorpayOrderId: text("razorpay_order_id"),
    razorpayPaymentId: text("razorpay_payment_id"),
    invoiceNumber: text("invoice_number"),
    shiprocketOrderId: text("shiprocket_order_id"),
    shiprocketShipmentId: text("shiprocket_shipment_id"),
    awb: text("awb"),
    courier: text("courier"),
    trackingUrl: text("tracking_url"),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
    paidAt: integer("paid_at", { mode: "timestamp" }),
    /** When the order reached delivered / cancelled / refunded — starts the 30-day file archive clock. */
    closedAt: integer("closed_at", { mode: "timestamp" }),
  },
  (t) => [index("orders_status_idx").on(t.status), index("orders_rzp_idx").on(t.razorpayOrderId)],
);

export const orderItems = sqliteTable("order_items", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  orderId: integer("order_id").notNull(),
  slug: text("slug").notNull(),
  name: text("name").notNull(),
  optionsJson: text("options_json").notNull(),
  summary: text("summary").notNull(),
  quantity: integer("quantity").notNull(),
  pages: integer("pages"),
  colorPages: integer("color_pages"),
  unitPrice: real("unit_price").notNull(),
  subtotal: real("subtotal").notNull(),
  hsn: text("hsn").notNull(),
  gstRate: real("gst_rate").notNull(),
  fileKey: text("file_key"),
  fileName: text("file_name"),
  fileStatus: text("file_status").$type<FileStatus>().notNull(),
  fileNote: text("file_note"),
  note: text("note"), // customer instructions for this line
  archivedAt: integer("archived_at", { mode: "timestamp" }),
  driveFileId: text("drive_file_id"),
  driveLink: text("drive_link"),
});

export const orderEvents = sqliteTable("order_events", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  orderId: integer("order_id").notNull(),
  type: text("type").notNull(), // status | file | note | payment | shipment
  message: text("message").notNull(),
  actor: text("actor").notNull(), // customer | admin | system
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});

/** One per refund. A refunded sale keeps its invoice; the credit note is what reduces GST. Amounts in INR. */
export const creditNotes = sqliteTable("credit_notes", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  orderId: integer("order_id").notNull(),
  number: text("number").notNull().unique(),
  taxable: real("taxable").notNull(),
  taxJson: text("tax_json").notNull(),
  total: real("total").notNull(),
  reason: text("reason"),
  refundId: text("refund_id"), // Razorpay refund id, null when refunded outside Razorpay
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});

export const staff = sqliteTable("staff", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  role: text("role").notNull(),
  passwordHash: text("password_hash").notNull(),
  /** Bumped on password / role / access changes: signs that person out everywhere. */
  sessionVersion: integer("session_version").notNull().default(1),
  active: integer("active", { mode: "boolean" }).notNull().default(true),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  lastLoginAt: integer("last_login_at", { mode: "timestamp" }),
});

export const QUOTE_STATUSES = ["draft", "sent", "accepted", "paid", "cancelled"] as const;
export type QuoteStatus = (typeof QUOTE_STATUSES)[number];
export const quotes = sqliteTable("quotes", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  number: text("number").notNull().unique(),
  accessToken: text("access_token").notNull(),
  enquiryId: integer("enquiry_id"),
  status: text("status").$type<QuoteStatus>().notNull(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  company: text("company"),
  country: text("country").notNull(),
  currency: text("currency").notNull(),
  fxRate: real("fx_rate").notNull(), // INR per 1 unit of currency
  itemsJson: text("items_json").notNull(),
  shipping: real("shipping").notNull(),
  weightKg: real("weight_kg").notNull(),
  notes: text("notes"), // shown to the customer
  validUntil: integer("valid_until", { mode: "timestamp" }).notNull(),
  addressJson: text("address_json"), // filled in by the customer on acceptance
  paymentLinkId: text("payment_link_id"),
  paymentLinkUrl: text("payment_link_url"),
  orderNumber: text("order_number"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  sentAt: integer("sent_at", { mode: "timestamp" }),
  acceptedAt: integer("accepted_at", { mode: "timestamp" }),
  paidAt: integer("paid_at", { mode: "timestamp" }),
});

export const settings = sqliteTable("settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(), // JSON
});

export const categories = sqliteTable("categories", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  blurb: text("blurb").notNull(),
  image: text("image"),
  sortOrder: integer("sort_order").notNull(),
});

export const products = sqliteTable("products", {
  slug: text("slug").primaryKey(),
  category: text("category").notNull(),
  data: text("data").notNull(), // full Product JSON (options, pricing, images…)
  active: integer("active", { mode: "boolean" }).notNull(),
  sortOrder: integer("sort_order").notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
});

export const coupons = sqliteTable("coupons", {
  code: text("code").primaryKey(),
  type: text("type").$type<"percent" | "flat">().notNull(),
  value: real("value").notNull(),
  minSubtotal: real("min_subtotal").notNull().default(0),
  maxDiscount: real("max_discount"),
  description: text("description"),
  startsAt: integer("starts_at", { mode: "timestamp" }),
  endsAt: integer("ends_at", { mode: "timestamp" }),
  usageLimit: integer("usage_limit"),
  usedCount: integer("used_count").notNull().default(0),
  perCustomerOnce: integer("per_customer_once", { mode: "boolean" }).notNull().default(false),
  active: integer("active", { mode: "boolean" }).notNull(),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});

export const ENQUIRY_STATUSES = ["new", "quoted", "won", "closed"] as const;
export const enquiries = sqliteTable("enquiries", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  type: text("type").$type<"quote" | "contact" | "vendor">().notNull(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  company: text("company"),
  product: text("product"),
  quantity: text("quantity"),
  message: text("message").notNull(),
  fileKey: text("file_key"),
  fileName: text("file_name"),
  /** Additional attachments (e.g. vendor price list, photos): JSON [{ key, name, label }]. */
  extraFiles: text("extra_files"),
  status: text("status").$type<(typeof ENQUIRY_STATUSES)[number]>().notNull(),
  notes: text("notes"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});

export const loginCodes = sqliteTable("login_codes", {
  email: text("email").primaryKey(),
  codeHash: text("code_hash").notNull(),
  expiresAt: integer("expires_at", { mode: "timestamp" }).notNull(),
  attempts: integer("attempts").notNull().default(0),
});

export const counters = sqliteTable("counters", {
  name: text("name").primaryKey(),
  value: integer("value").notNull(),
});

// Plain SQL kept in step with the tables above; run once per process (CREATE IF NOT EXISTS is idempotent).
export const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS customers (id INTEGER PRIMARY KEY AUTOINCREMENT, email TEXT NOT NULL UNIQUE, name TEXT NOT NULL, phone TEXT NOT NULL, company TEXT, gstin TEXT, created_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS orders (id INTEGER PRIMARY KEY AUTOINCREMENT, number TEXT NOT NULL UNIQUE, access_token TEXT NOT NULL, customer_id INTEGER NOT NULL, status TEXT NOT NULL, name TEXT NOT NULL, email TEXT NOT NULL, phone TEXT NOT NULL, company TEXT, gstin TEXT, address TEXT NOT NULL, city TEXT NOT NULL, state TEXT NOT NULL, pincode TEXT NOT NULL, subtotal REAL NOT NULL, shipping REAL NOT NULL, tax_json TEXT NOT NULL, tax_total REAL NOT NULL, total REAL NOT NULL, weight_kg REAL NOT NULL, coupon_code TEXT, discount REAL NOT NULL DEFAULT 0, razorpay_order_id TEXT, razorpay_payment_id TEXT, invoice_number TEXT, shiprocket_order_id TEXT, awb TEXT, courier TEXT, tracking_url TEXT, created_at INTEGER NOT NULL, paid_at INTEGER, closed_at INTEGER);
CREATE INDEX IF NOT EXISTS orders_status_idx ON orders(status);
CREATE INDEX IF NOT EXISTS orders_rzp_idx ON orders(razorpay_order_id);
CREATE TABLE IF NOT EXISTS order_items (id INTEGER PRIMARY KEY AUTOINCREMENT, order_id INTEGER NOT NULL, slug TEXT NOT NULL, name TEXT NOT NULL, options_json TEXT NOT NULL, summary TEXT NOT NULL, quantity INTEGER NOT NULL, pages INTEGER, unit_price REAL NOT NULL, subtotal REAL NOT NULL, hsn TEXT NOT NULL, gst_rate REAL NOT NULL, file_key TEXT, file_name TEXT, file_status TEXT NOT NULL, file_note TEXT, note TEXT, archived_at INTEGER, drive_file_id TEXT, drive_link TEXT);
CREATE INDEX IF NOT EXISTS order_items_order_idx ON order_items(order_id);
CREATE TABLE IF NOT EXISTS order_events (id INTEGER PRIMARY KEY AUTOINCREMENT, order_id INTEGER NOT NULL, type TEXT NOT NULL, message TEXT NOT NULL, actor TEXT NOT NULL, created_at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS order_events_order_idx ON order_events(order_id);
CREATE TABLE IF NOT EXISTS counters (name TEXT PRIMARY KEY, value INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS categories (id TEXT PRIMARY KEY, name TEXT NOT NULL, blurb TEXT NOT NULL, image TEXT, sort_order INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS products (slug TEXT PRIMARY KEY, category TEXT NOT NULL, data TEXT NOT NULL, active INTEGER NOT NULL, sort_order INTEGER NOT NULL, updated_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS coupons (code TEXT PRIMARY KEY, type TEXT NOT NULL, value REAL NOT NULL, min_subtotal REAL NOT NULL DEFAULT 0, max_discount REAL, description TEXT, starts_at INTEGER, ends_at INTEGER, usage_limit INTEGER, used_count INTEGER NOT NULL DEFAULT 0, per_customer_once INTEGER NOT NULL DEFAULT 0, active INTEGER NOT NULL, created_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS enquiries (id INTEGER PRIMARY KEY AUTOINCREMENT, type TEXT NOT NULL, name TEXT NOT NULL, email TEXT NOT NULL, phone TEXT NOT NULL, company TEXT, product TEXT, quantity TEXT, message TEXT NOT NULL, file_key TEXT, file_name TEXT, status TEXT NOT NULL, notes TEXT, created_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS login_codes (email TEXT PRIMARY KEY, code_hash TEXT NOT NULL, expires_at INTEGER NOT NULL, attempts INTEGER NOT NULL DEFAULT 0);
`;

/** Column additions for databases created by an earlier version. Each is tried once; "duplicate column" is ignored. */
// Support ticket thread on an enquiry: the original message plus admin/customer replies.
export const enquiryMessages = sqliteTable("enquiry_messages", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  enquiryId: integer("enquiry_id").notNull(),
  sender: text("sender").$type<"admin" | "customer">().notNull(),
  message: text("message").notNull(),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});

// One row per email with a non-empty, unpaid cart — upserted every time the
// checkout page sees a valid email + priced cart (see POST /api/cart/abandon),
// so lastSeenAt always reflects the customer's latest cart. The recovery cron
// (see /api/cron/abandoned-carts) reminds once per cart, and converted is set
// the moment that email places a real order.
export const abandonedCarts = sqliteTable("abandoned_carts", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  email: text("email").notNull().unique(),
  name: text("name"),
  phone: text("phone"),
  cartJson: text("cart_json").notNull(), // CartLine[] snapshot
  total: real("total").notNull(),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  lastSeenAt: integer("last_seen_at", { mode: "timestamp" }).notNull(),
  remindedAt: integer("reminded_at", { mode: "timestamp" }),
  convertedAt: integer("converted_at", { mode: "timestamp" }),
});

// Product reviews — closes the "Reviews" gap from the WooCommerce admin menu audit.
// Anyone can submit (orderNumber is optional, used only to show a "Verified buyer" badge);
// nothing shows on the storefront until an admin approves it.
export const productReviews = sqliteTable("product_reviews", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  slug: text("slug").notNull(),
  orderNumber: text("order_number"),
  name: text("name").notNull(),
  rating: integer("rating").notNull(), // 1-5
  comment: text("comment").notNull(),
  approved: integer("approved", { mode: "boolean" }).notNull().default(false),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});

export const MIGRATIONS = [
  "ALTER TABLE orders ADD COLUMN coupon_code TEXT",
  "ALTER TABLE orders ADD COLUMN discount REAL NOT NULL DEFAULT 0",
  "ALTER TABLE order_items ADD COLUMN note TEXT",
  "ALTER TABLE order_items ADD COLUMN archived_at INTEGER",
  "ALTER TABLE order_items ADD COLUMN drive_file_id TEXT",
  "ALTER TABLE order_items ADD COLUMN drive_link TEXT",
  "ALTER TABLE orders ADD COLUMN closed_at INTEGER",
  `CREATE TABLE IF NOT EXISTS enquiry_messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    enquiry_id INTEGER NOT NULL,
    sender TEXT NOT NULL,
    message TEXT NOT NULL,
    created_at INTEGER NOT NULL
  )`,
  "CREATE INDEX IF NOT EXISTS enquiry_messages_enquiry_id_idx ON enquiry_messages (enquiry_id)",
  `CREATE TABLE IF NOT EXISTS abandoned_carts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL UNIQUE,
    name TEXT,
    phone TEXT,
    cart_json TEXT NOT NULL,
    total REAL NOT NULL,
    created_at INTEGER NOT NULL,
    last_seen_at INTEGER NOT NULL,
    reminded_at INTEGER,
    converted_at INTEGER
  )`,
  "CREATE INDEX IF NOT EXISTS abandoned_carts_last_seen_idx ON abandoned_carts (last_seen_at)",
  "ALTER TABLE orders ADD COLUMN shiprocket_shipment_id TEXT",
  `CREATE TABLE IF NOT EXISTS product_reviews (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT NOT NULL,
    order_number TEXT,
    name TEXT NOT NULL,
    rating INTEGER NOT NULL,
    comment TEXT NOT NULL,
    approved INTEGER NOT NULL DEFAULT 0,
    created_at INTEGER NOT NULL
  )`,
  "CREATE INDEX IF NOT EXISTS product_reviews_slug_idx ON product_reviews (slug)",
  "ALTER TABLE enquiries ADD COLUMN extra_files TEXT",
  "ALTER TABLE order_items ADD COLUMN color_pages INTEGER",
  "ALTER TABLE orders ADD COLUMN country TEXT NOT NULL DEFAULT 'India'",
  "ALTER TABLE orders ADD COLUMN currency TEXT NOT NULL DEFAULT 'INR'",
  "ALTER TABLE orders ADD COLUMN fx_rate REAL NOT NULL DEFAULT 1",
  "ALTER TABLE orders ADD COLUMN foreign_total REAL",
  "ALTER TABLE orders ADD COLUMN lut_number TEXT",
  "ALTER TABLE orders ADD COLUMN quote_number TEXT",
  "ALTER TABLE orders ADD COLUMN refunded_amount REAL NOT NULL DEFAULT 0",
  "ALTER TABLE orders ADD COLUMN whatsapp_opt_in INTEGER NOT NULL DEFAULT 0",
  `CREATE TABLE IF NOT EXISTS credit_notes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL,
    number TEXT NOT NULL UNIQUE,
    taxable REAL NOT NULL,
    tax_json TEXT NOT NULL,
    total REAL NOT NULL,
    reason TEXT,
    refund_id TEXT,
    created_at INTEGER NOT NULL
  )`,
  "CREATE INDEX IF NOT EXISTS credit_notes_order_idx ON credit_notes (order_id)",
  `CREATE TABLE IF NOT EXISTS staff (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    role TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    session_version INTEGER NOT NULL DEFAULT 1,
    active INTEGER NOT NULL DEFAULT 1,
    created_at INTEGER NOT NULL,
    last_login_at INTEGER
  )`,
  `CREATE TABLE IF NOT EXISTS quotes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    number TEXT NOT NULL UNIQUE,
    access_token TEXT NOT NULL,
    enquiry_id INTEGER,
    status TEXT NOT NULL,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    company TEXT,
    country TEXT NOT NULL,
    currency TEXT NOT NULL,
    fx_rate REAL NOT NULL,
    items_json TEXT NOT NULL,
    shipping REAL NOT NULL,
    weight_kg REAL NOT NULL,
    notes TEXT,
    valid_until INTEGER NOT NULL,
    address_json TEXT,
    payment_link_id TEXT,
    payment_link_url TEXT,
    order_number TEXT,
    created_at INTEGER NOT NULL,
    sent_at INTEGER,
    accepted_at INTEGER,
    paid_at INTEGER
  )`,
  "CREATE INDEX IF NOT EXISTS quotes_link_idx ON quotes (payment_link_id)",
];

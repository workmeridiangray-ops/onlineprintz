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
    razorpayOrderId: text("razorpay_order_id"),
    razorpayPaymentId: text("razorpay_payment_id"),
    invoiceNumber: text("invoice_number"),
    shiprocketOrderId: text("shiprocket_order_id"),
    awb: text("awb"),
    courier: text("courier"),
    trackingUrl: text("tracking_url"),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
    paidAt: integer("paid_at", { mode: "timestamp" }),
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
  unitPrice: real("unit_price").notNull(),
  subtotal: real("subtotal").notNull(),
  hsn: text("hsn").notNull(),
  gstRate: real("gst_rate").notNull(),
  fileKey: text("file_key"),
  fileName: text("file_name"),
  fileStatus: text("file_status").$type<FileStatus>().notNull(),
  fileNote: text("file_note"),
});

export const orderEvents = sqliteTable("order_events", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  orderId: integer("order_id").notNull(),
  type: text("type").notNull(), // status | file | note | payment | shipment
  message: text("message").notNull(),
  actor: text("actor").notNull(), // customer | admin | system
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});

export const counters = sqliteTable("counters", {
  name: text("name").primaryKey(),
  value: integer("value").notNull(),
});

// Plain SQL kept in step with the tables above; run once per process (CREATE IF NOT EXISTS is idempotent).
export const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS customers (id INTEGER PRIMARY KEY AUTOINCREMENT, email TEXT NOT NULL UNIQUE, name TEXT NOT NULL, phone TEXT NOT NULL, company TEXT, gstin TEXT, created_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS orders (id INTEGER PRIMARY KEY AUTOINCREMENT, number TEXT NOT NULL UNIQUE, access_token TEXT NOT NULL, customer_id INTEGER NOT NULL, status TEXT NOT NULL, name TEXT NOT NULL, email TEXT NOT NULL, phone TEXT NOT NULL, company TEXT, gstin TEXT, address TEXT NOT NULL, city TEXT NOT NULL, state TEXT NOT NULL, pincode TEXT NOT NULL, subtotal REAL NOT NULL, shipping REAL NOT NULL, tax_json TEXT NOT NULL, tax_total REAL NOT NULL, total REAL NOT NULL, weight_kg REAL NOT NULL, razorpay_order_id TEXT, razorpay_payment_id TEXT, invoice_number TEXT, shiprocket_order_id TEXT, awb TEXT, courier TEXT, tracking_url TEXT, created_at INTEGER NOT NULL, paid_at INTEGER);
CREATE INDEX IF NOT EXISTS orders_status_idx ON orders(status);
CREATE INDEX IF NOT EXISTS orders_rzp_idx ON orders(razorpay_order_id);
CREATE TABLE IF NOT EXISTS order_items (id INTEGER PRIMARY KEY AUTOINCREMENT, order_id INTEGER NOT NULL, slug TEXT NOT NULL, name TEXT NOT NULL, options_json TEXT NOT NULL, summary TEXT NOT NULL, quantity INTEGER NOT NULL, pages INTEGER, unit_price REAL NOT NULL, subtotal REAL NOT NULL, hsn TEXT NOT NULL, gst_rate REAL NOT NULL, file_key TEXT, file_name TEXT, file_status TEXT NOT NULL, file_note TEXT);
CREATE INDEX IF NOT EXISTS order_items_order_idx ON order_items(order_id);
CREATE TABLE IF NOT EXISTS order_events (id INTEGER PRIMARY KEY AUTOINCREMENT, order_id INTEGER NOT NULL, type TEXT NOT NULL, message TEXT NOT NULL, actor TEXT NOT NULL, created_at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS order_events_order_idx ON order_events(order_id);
CREATE TABLE IF NOT EXISTS counters (name TEXT PRIMARY KEY, value INTEGER NOT NULL);
`;

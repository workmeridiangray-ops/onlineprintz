# Online Printz — Storefront (Phase 1)

Premium Printing. Made Easy. — Next.js 15 storefront with a built-in print pricing engine, GST, Razorpay and Shiprocket.

## Run locally

```bash
npm install
cp .env.example .env.local   # fill in keys (all optional for a demo)
npm run dev                  # http://localhost:3000
```

With no keys set, the site runs in **demo mode**: checkout completes without charging, and pincode checks return an estimate.

## What's built

| Area | Where |
| --- | --- |
| Pricing engine (size × paper × sides × finish × qty tiers, MOQ, book page-tier pricing with colour as add-on) | `src/lib/pricing.ts` |
| Catalog — 12 products across 7 categories, all rates in one file | `src/lib/catalog.ts` |
| GST: CGST+SGST inside the store's state, IGST outside; per-product HSN + rate | `src/lib/gst.ts`, `src/lib/order.ts` |
| Pages: home, product list, product configurator, cart, checkout, order success | `src/app/` |
| Razorpay: server-side order creation, signature verification, amount re-check, webhook | `src/app/api/checkout/*`, `src/app/api/razorpay/webhook` |
| Shiprocket: pincode serviceability at checkout, auto-create shipment after payment | `src/lib/server/shiprocket.ts` |

Prices are always recomputed on the server — the browser's price is display-only.

## Before going live

1. **Replace placeholder rates** in `src/lib/catalog.ts` with the real rate sheet.
2. **Confirm HSN codes and GST rates** per product with the CA.
3. Set `NEXT_PUBLIC_STORE_STATE` to the state in the business GSTIN.
4. Add Razorpay keys (test first), set the webhook to `/api/razorpay/webhook`.
5. Add a Shiprocket API user + pickup pincode.

## Phase 2 — order operations (built)

| Area | Where |
| --- | --- |
| Database: customers, orders, items, activity log, gap-free GST invoice counter | `src/lib/server/schema.ts`, `db.ts`, `orders.ts` |
| Orders saved before payment; marked paid by checkout **and** Razorpay webhook (idempotent) | `src/app/api/checkout/*`, `api/razorpay/webhook` |
| Artwork upload straight to Cloudflare R2 (up to 200 MB, progress bar), at configure time or after ordering | `src/lib/server/storage.ts`, `src/lib/upload-client.ts` |
| Customer tracking page: status, upload/replace files, see rejection reasons, download invoice | `/track`, `/track/[number]?t=…` |
| Admin: `/admin` — orders by stage, search, file download, approve/reject with reason, print → AWB → dispatch → delivered, internal notes, cancel | `src/app/admin`, `src/app/api/admin` |
| GST tax invoice PDF (invoice no. `OPZ/2026-27/00001`, HSN, CGST/SGST or IGST, buyer GSTIN) | `src/lib/server/invoice.ts` |
| Emails via Brevo: confirmed (with invoice), file rejected, printing, shipped, delivered, cancelled | `src/lib/server/email.ts` |
| Shiprocket: one-click booking + AWB assignment from the admin order page | `src/lib/server/shiprocket.ts` |

**Guards:** files must all be approved before "Send to print"; AWB required before "Dispatched"; files lock once printing starts; demo checkout and local uploads are refused in production unless explicitly allowed.

### Setup for production
1. **Turso** (database): `turso db create onlineprintz` → set `DATABASE_URL` + `DATABASE_AUTH_TOKEN`. Tables are created automatically on first request.
2. **R2** (artwork): create bucket, an API token with Object Read & Write, and a CORS rule allowing `PUT` from your domain:
   `[{"AllowedOrigins":["https://onlineprintz.com"],"AllowedMethods":["PUT"],"AllowedHeaders":["Content-Type"],"MaxAgeSeconds":3600}]`
3. **Seller details** for the invoice (`SELLER_*`), **admin password + session secret**.
4. Razorpay keys + webhook (`payment.captured`, `order.paid`), Shiprocket API user, Brevo API key with a verified sender.

## Phase 3 — back office (built)

| Area | Where |
| --- | --- |
| **Products & pricing editor** — options, size × paper rate table, per-unit add-ons, page-band rates, colour/paper/binding add-ons, bulk-discount tiers, MOQ, HSN/GST, live price preview, validation that blocks bad prices | `/admin/products` |
| Product photos (upload, reorder, main image) + categories (rename, reorder, add) | `/admin/products` |
| Catalog lives in the database (seeded from `src/lib/catalog.ts` on first run) | `src/lib/server/store.ts` |
| **Settings**: legal name, address, GSTIN (checked against the state), shipping fees, invoice prefix, integration status | `/admin/settings` |
| **Coupons**: % or ₹ off, minimum order, cap, dates, usage limit, once per customer; GST charged on the discounted value | `/admin/coupons` |
| **Bulk quote + contact forms** with file attachment, spam protection, team email alert; admin inbox with status, notes, WhatsApp link | `/quote`, `/contact`, `/admin/enquiries` |
| **Customer accounts**: email-code sign-in (no password), order history, invoices, one-click reorder, checkout prefill | `/account` |
| **Reports**: monthly sales, GST collected (CGST/SGST/IGST), daily chart, top products, sales by state, **GST register CSV** for the accountant / Tally | `/admin/reports` |
| New products matching onlineprintingz: Document Printing, Thesis & Project Binding, A0–A2 Plan Printing | catalog |

## Phase 4 — rate sheet, archive, brand (built)

### Rate sheet (181 live products)
- `scripts/convert_rate_sheet.py <sheet.xlsx> [--markup -5]` turns the price workbook (README / Products / Prices sheets) into
  `src/lib/server/seed/rate-sheet.json.gz`. 197 sheet products → 181 after merging 16 identical-price duplicates.
- Exact pricing model `grid`: size × option combination × quantity break, ex-GST. Verified: all 250,157 prices quote exactly.
  Between breaks: the rate of the break below × quantity, never more than any larger break's total
  (fixes 47 sheet points where a bigger quantity was cheaper — customers always get the lower price).
- Products whose prices were only *sampled* (foam boards, signs, T-shirt…) accept the listed quantities only.
- "Any choice, same price" options (e.g. foil colour) become an *Instructions* box on the product; notes reach the admin order page.
- Admin: grid price editor per size/option, *adjust all prices by %* (one product, a category, or everything),
  *Re-apply rate sheet* after deploying a new converted sheet (keeps admin-edited names, photos, descriptions).
- Cart pricing now runs on the server (`/api/cart/price`) — rate tables never ship to the browser.

### Order file archive → Google Drive (default 30 days, set in Settings)
Daily cron (`vercel.json`) moves artwork of orders delivered/cancelled 30+ days ago from R2 to
*Google Drive › Online Printz — Order Files › YYYY-MM › order number*, confirms the upload, then deletes it from R2.
Admin links switch to the Drive copy. Setup: create the OAuth client (see `.env.example`), set `CRON_SECRET`,
then **Admin › Settings › Connect Google Drive**. Uses your own Google account (works with Google One storage).

### Brand
Official logo, favicon and mark (`public/brand/`), domain onlineprintz.com.

## Next
- Real product photos (upload from the product editor)
- WhatsApp order updates (reuse the existing bot)
- Staff logins with roles; refunds from admin via Razorpay
- Blog / SEO pages, sitemap

## Deploy (₹0 to start)

Push to GitHub → import in Vercel → add the env vars. Free tier covers launch traffic.

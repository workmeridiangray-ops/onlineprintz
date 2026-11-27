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

## Phase 2 (next)

- Database for orders/customers (Cloudflare D1) + artwork upload to R2
- Admin dashboard: orders, file approval, pricing editor, reports
- GST PDF invoice + order emails (Brevo)
- Customer accounts and reorder
- Nightly archive of fulfilled order files to Google Drive

## Deploy (₹0 to start)

Push to GitHub → import in Vercel → add the env vars. Free tier covers launch traffic.

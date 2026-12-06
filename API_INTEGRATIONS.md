# NEIYALI · API Integrations Reference

## 1. Shopify Storefront GraphQL API
- **Client:** `lib/shopify/client.ts` (`@inContext(country: $country)` localization-aware)
- **Catalog & Search Routes:** `GET /api/catalog`, `GET /api/search`, `GET /api/localization`
- **Cart Routes:** `GET/POST/PATCH/DELETE /api/cart` backed by HTTP-only `neiyali_cart_id` cookie
- **Customer Auth Routes:** `POST /api/auth/login`, `POST /api/auth/register`, `GET/DELETE /api/auth/session` backed by `neiyali_customer_token` cookie
- **Checkout Preparation:** `POST /api/checkout` attaches buyer identity/notes and returns official `checkoutUrl` (returns HTTP `503` if Shopify is unconfigured)

## 2. Shopify Webhooks (Fail-Closed HMAC SHA-256)
- **Route:** `POST /api/webhooks/shopify`
- Rejects requests with `503` when `SHOPIFY_WEBHOOK_SECRET` is unset, or `401` on timing-safe `crypto.timingSafeEqual` HMAC mismatch.
- Triggers `revalidateTag("products")` / `revalidateTag("collections")` on catalog mutations.

## 3. Razorpay Direct INR Payments
- **Server Helper:** `lib/payments/razorpay.ts`
- **Create Order:** `POST /api/payments/razorpay/order` derives authoritative amount directly from Shopify cart (never accepts client price overrides; returns `503` if keys missing)
- **Verify Signature:** `POST /api/payments/razorpay/verify` checks `order_id|payment_id` against HMAC SHA-256

## 4. Logistics & Client Inquiries
- **Shipping Check:** `POST /api/shipping/check` calls Shiprocket courier serviceability if configured, otherwise validates 6-digit Indian PIN format cleanly.
- **Inquiries & Newsletter:** `POST /api/inquiries` validates input, enforces IP rate limiting (`lib/security/rate-limit.ts`), and dispatches via Resend if `RESEND_API_KEY` + `INQUIRY_RECIPIENT_EMAIL` are set (returns `503` when unconfigured).

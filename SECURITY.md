# NEIYALI · Security Architecture

1. **Secret Isolation:** Server secrets (`SHOPIFY_ADMIN_ACCESS_TOKEN`, `SHOPIFY_WEBHOOK_SECRET`, `RAZORPAY_KEY_SECRET`, `RESEND_API_KEY`, `SHIPROCKET_PASSWORD`) never use `NEXT_PUBLIC_` prefixes and execute solely inside Next.js API Route Handlers.
2. **Fail-Closed Webhooks:** `/api/webhooks/shopify` strictly rejects requests when `SHOPIFY_WEBHOOK_SECRET` is unset (`HTTP 503`) or signature mismatches (`HTTP 401`) using constant-time comparison (`crypto.timingSafeEqual`).
3. **Server-Authoritative Pricing & Payment Verification:** `/api/payments/razorpay/order` computes totals exclusively from server Shopify Cart records; never trusts client prices or simulates payment success.
4. **Session Cookie Hygiene:** Cart and customer auth tokens store inside `httpOnly`, `SameSite=Lax`, `Secure` (in production) cookies.
5. **Input Validation & Sanitization:** All incoming payloads validate via `lib/security/validate.ts`; merchant HTML policies pass through `sanitizePolicyHtml()` before rendering.
6. **Abuse Protection & HTTP Security Headers:** Public endpoints enforce sliding-window rate limiting (`lib/security/rate-limit.ts`), and `next.config.mjs` attaches `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, and `Permissions-Policy`.

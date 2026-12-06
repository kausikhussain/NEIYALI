# NEIYALI · Production Deployment Guide (Vercel)

## 1. Connect GitHub Repository to Vercel

1. Sign in to [Vercel Dashboard](https://vercel.com) and select **Add New Project**.
2. Import `kausikhussain/noolam-saree-showcase` (branch `main`).
3. Keep Root Directory cleanly pointed to the Next.js workspace and Framework Preset = **Next.js**.

## 2. Configure Environment Variables

Add keys per `.env.example` under **Project Settings → Environment Variables** (`Production`, `Preview`):

| Variable | Visibility | Purpose |
| :--- | :---: | :--- |
| `NEXT_PUBLIC_SITE_URL` | Public | Canonical domain (e.g. `https://neiyali.com`) |
| `NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN` | Public | `<store>.myshopify.com` |
| `NEXT_PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN` | Public | Storefront API token |
| `SHOPIFY_ADMIN_ACCESS_TOKEN` | Server-only | Optional Admin sync |
| `SHOPIFY_WEBHOOK_SECRET` | Server-only | Mandatory for `/api/webhooks/shopify` HMAC check |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` | Public | Razorpay Key ID (UPI/INR Gateway) |
| `RAZORPAY_KEY_SECRET` | Server-only | Razorpay signature verification |
| `RAZORPAY_WEBHOOK_SECRET` | Server-only | Razorpay webhook HMAC |
| `SHIPROCKET_EMAIL` / `SHIPROCKET_PASSWORD` | Server-only | Optional domestic PIN courier serviceability |
| `RESEND_API_KEY` / `INQUIRY_RECIPIENT_EMAIL` | Server-only | Newsletter & Contact/Concierge email dispatch |
| `NEXT_PUBLIC_LEGAL_ENTITY_NAME` / `NEXT_PUBLIC_GSTIN` / etc. | Public CMS | Owner legal identity, GSTIN, concierge contact |

## 3. Domain & SSL Configuration

1. Configure Registrar A/CNAME DNS records per Vercel Domains panel after completing legal domain & trademark checks (`OWNER_ACTIONS.md`).
2. Confirm `/api/health` returns `true` for active integrations once variables propagate.
3. Verify `/api/webhooks/shopify` webhook endpoint URL (`https://<domain>/api/webhooks/shopify`) inside Shopify Admin Notifications.

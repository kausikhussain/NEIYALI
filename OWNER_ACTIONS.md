# NEIYALI · Owner Actions & External Dependencies Checklist

Every credential or business decision required to move NEIYALI from staging into live commercial operations is tracked below. **Never commit secrets to Git.** Configure them inside `.env.local` or Vercel Environment Variables.

---

## Required From Store Owner (Launch Blockers)

| ID | Requirement | Target Variable / Location | Purpose |
| :---: | :--- | :--- | :--- |
| **OA-01** | **Shopify Store Domain & Storefront Token** | `NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN`, `NEXT_PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN` | Publishes real sarees, variants, inventory, `@inContext` pricing, cart mutations, and hosted checkout URLs. |
| **OA-02** | **Shopify Webhook Secret & Admin Scopes** | `SHOPIFY_WEBHOOK_SECRET`, `SHOPIFY_ADMIN_ACCESS_TOKEN` | Enables fail-closed HMAC SHA-256 verification and Next.js cache revalidation on inventory/product updates. |
| **OA-03** | **Real Product Catalog & Garment Photography** | Shopify Admin → Products | Upload genuine multi-angle photography (`body`, `border`, `pallu`, `drape`), SKU prices in INR, and verified metafields (`custom.fabric_composition`, `custom.zari_type`, `custom.silk_mark_number`, `custom.verified_origin`). |
| **OA-04** | **Payment Gateway Boarding (India + International)** | Shopify Admin Payments &/or `NEXT_PUBLIC_RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `SHOPIFY_ADMIN_ACCESS_TOKEN` | Enables live UPI, RuPay, domestic NetBanking, international Visa/Mastercard/Amex settlement, and automatic Shopify Admin order sync for Razorpay captures. |
| **OA-05** | **Formal Intellectual Property & Domain Registration** | Legal IP Counsel + Registrar (`neiyali.com` / `neiyali.in`) | File formal Class 24 / Class 25 / Class 35 IP India trademark search and acquire production domain before marketing spend. |
| **OA-06** | **Verified Legal Entity, GSTIN, Address & Grievance Officer** | `NEXT_PUBLIC_LEGAL_ENTITY_NAME`, `NEXT_PUBLIC_GSTIN`, `NEXT_PUBLIC_ATELIER_ADDRESS`, `NEXT_PUBLIC_GRIEVANCE_OFFICER`, `NEXT_PUBLIC_CONCIERGE_EMAIL`, `NEXT_PUBLIC_CONCIERGE_PHONE`, `NEXT_PUBLIC_WHATSAPP_NUMBER` | Populates statutory Indian Consumer Protection (E-Commerce) Rules disclosures in Footer, Invoice Schema, and Contact page. |
| **OA-07** | **Shipping Carrier & Rate Zones** | Shopify Shipping Settings & optional `SHIPROCKET_EMAIL`, `SHIPROCKET_PASSWORD`, `SHIPROCKET_PICKUP_PINCODE` | Configures live domestic PIN serviceability, COD thresholds, and international DHL/FedEx shipping zones. |
| **OA-08** | **Transactional Email & Newsletter (Resend)** | `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `RESEND_AUDIENCE_ID`, `INQUIRY_RECIPIENT_EMAIL` | Activates newsletter subscribe/unsubscribe (with duplicate handling), contact form delivery, and virtual viewing inquiry emails via `/api/inquiries`. |

---

## Pre-Launch Sign-Off Checklist

- [ ] Verify `.env.local` / Vercel Production Environment variables for OA-01 through OA-08.
- [ ] Configure live Shopify Policies in Shopify Admin (Shipping, Refund, Privacy, Terms) so dynamic policy pages pull merchant-approved text.
- [ ] Execute one end-to-end ₹10 test transaction across Shopify Hosted Checkout / Razorpay Test Mode and inspect webhook delivery logs (`HTTP 200`).
- [ ] Run `npm run typecheck`, `npm test`, `npm run check-images`, `npm run build`, `node tests/integration-live.mjs`, and `node tests/audit-html.mjs` cleanly prior to production promotion.
- [ ] Perform visual & interactive browser QA (1440px desktop & 390px mobile viewports, WebGL 3D cloth rendering, search modal, cart drawer, checkout flow) in a live browser (`chrome://inspect/#remote-debugging` or manual device pass).

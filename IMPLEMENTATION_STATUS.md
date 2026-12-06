# NEIYALI · Implementation Status & Requirements Traceability

**Last Audited:** December 6, 2026

| Capability | Primary Files | Live Backend When Configured | Staging Behavior (Missing Keys) |
| :--- | :--- | :--- | :--- |
| Brand Identity (`NEIYALI`) | `docs/BRAND_IDENTITY.md`, `lib/config/brand-cms.ts`, `app/icon.svg`, `app/manifest.ts` | Active | Active |
| Editorial Campaign Visuals | `public/images/campaign/*.jpg`, `components/Hero.tsx`, `components/EditorialStory.tsx`, `components/CollectionsShowcase.tsx` | Active | Active |
| Three.js Cloth Physics & Fallbacks | `lib/silk/*`, `components/three/*`, `components/Weave.tsx`, `components/TheRack.tsx` | Active with capability detection & 2D fallback | Active |
| Catalog, Filtering, Sorting & Search | `lib/catalog/service.ts`, `app/shop/page.tsx`, `app/collections/*`, `app/api/catalog`, `app/api/search`, `components/SearchModal.tsx` | Queries Shopify Storefront API | Renders transparent Specimen Archive |
| Product Detail Pages | `app/product/[handle]/page.tsx`, `components/ProductDetailView.tsx` | Live variants, images, & verified metafields | Renders specimen study + honest pending notes |
| Cart Synchronization | `components/store.tsx`, `components/CartDrawer.tsx`, `/api/cart` | HTTP-only cookie Shopify Cart CRUD | Browser-persisted local bag |
| Localization & Currency | `lib/currency.ts`, `/api/localization`, `components/CurrencySelector.tsx` | Shopify Markets `@inContext` currencies | Defaults strictly to INR (`₹`) with zero fake FX rates |
| Checkout & Payments | `components/FullCheckoutView.tsx`, `/api/checkout`, `lib/payments/razorpay.ts`, `lib/shopify/admin.ts`, `/api/payments/razorpay/*` | Shopify Hosted Checkout + Razorpay SDK + server payment verify + Shopify Admin order sync | Disables simulated purchase; returns HTTP `503` notice |
| Customer Accounts | `components/AccountView.tsx`, `/api/auth/{login,register,recover,profile,addresses,session}` | Shopify Customer Auth, recovery, profile, address book & fulfillment tracking | Displays login/setup state + local wishlist |
| Webhooks & Cache Sync | `app/api/webhooks/{shopify,razorpay}/route.ts` | Timing-safe HMAC SHA-256 + idempotency + `revalidateTag` | Fails closed (`HTTP 503`) |
| Shipping, Newsletter & Inquiries | `/api/shipping/check`, `/api/inquiries`, `components/ContactForm.tsx`, `components/PhilosophySection.tsx` | Shiprocket API + Resend Audiences (subscribe/duplicate/unsubscribe) & Email + honeypot | Indian PIN format validation / `503` unconfigured notice |
| SEO & Accessibility | `app/sitemap.ts`, `app/robots.ts`, `lib/seo/schema.ts`, `app/globals.css` | JSON-LD + Skip Link + ARIA + Contrast | Active |

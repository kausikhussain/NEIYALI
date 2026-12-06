# NEIYALI · An Art Woven Through Generations.

> **NEIYALI** is a headless luxury Indian silk storefront engineered with **Next.js 15 (App Router)**, **React 19**, **Shopify Storefront GraphQL API**, **Razorpay server-side verification**, and a **Three.js** anisotropic cloth draping studio.

---

## Core Architecture & Features

- **Brand Identity (`NEIYALI`)**: Restraint-first burgundy-wine (`#541B23`), warm ivory (`#FBF8F3`), champagne gold (`#C8A97E`), and muted antique brass (`#9F8156`) system backed by `Playfair Display`, `Cormorant Garamond`, and `Inter`.
- **Three.js Silk Experience with Fallbacks (`lib/silk/*`, `components/three/*`)**:
  - Verlet cloth physics (`Cloth`, `Garment`) paired with `MeshPhysicalMaterial` (`anisotropy`, `iridescence`, `sheen`, `PCFSoftShadowMap` shadows).
  - Automatic capability detection (`lib/silk/webgl.ts`) gracefully falls back to interactive 2D vector views on WebGL loss, constrained GPUs, or `prefers-reduced-motion: reduce`.
- **Headless Shopify Storefront (`lib/shopify/*`, `/api/cart`, `/api/catalog`, `/api/auth/*`)**:
  - Live product & collection queries with Shopify Markets `@inContext` localization (INR primary; zero hardcoded FX rates).
  - Server-managed cart CRUD persisted in `httpOnly` cookie (`neiyali_cart_id`).
  - Customer Account login, registration, and order history via Shopify Customer Access Tokens.
  - Real multi-criteria catalog filters, sorting, pagination (`/shop`, `/collections/[handle]`), instant search modal (`/api/search`), and Product Detail Pages (`/product/[handle]`).
- **Checkout & Payment Gateways (`components/FullCheckoutView.tsx`, `/api/checkout`, `lib/payments/razorpay.ts`)**:
  - Routes live checkouts to Shopify Hosted Checkout (`checkoutUrl`) or server-verified Razorpay INR orders (UPI, RuPay, Cards, NetBanking, International Cards).
  - Strictly fails closed (`HTTP 503`) with clear setup notices when provider credentials are missing—never fakes payment confirmation.
- **Compliance & Authenticity**:
  - Strict separation of AI campaign imagery (`public/images/campaign/`) from Shopify product photography.
  - Zero fabricated material certifications, Silk Mark IDs, origin stories, customer counts, or reviews; all owner business fields route cleanly through `lib/config/brand-cms.ts`.

---

## Quick Start (Windows PowerShell)

```powershell
# 1. Inspect / copy environment template
Copy-Item .env.example .env.local

# 2. Verify TypeScript, unit/security tests, and Next.js production build
.\scripts\check.ps1

# 3. Start local storefront
.\scripts\start.ps1
```

Open **[http://localhost:3000](http://localhost:3000)**.

---

## Documentation Suite

- **[docs/BRAND_IDENTITY.md](docs/BRAND_IDENTITY.md)** — Naming evaluation table, trademark search notes & disclaimer, visual guidelines
- **[docs/ASSET_MANIFEST.md](docs/ASSET_MANIFEST.md)** — Campaign editorial asset manifest & Product Authenticity separation
- **[OWNER_ACTIONS.md](OWNER_ACTIONS.md)** — Required owner credentials, Shopify/Razorpay setup, and legal checklist
- **[PROJECT_AUDIT.md](PROJECT_AUDIT.md)** — Technical audit & remediations
- **[IMPLEMENTATION_STATUS.md](IMPLEMENTATION_STATUS.md)** — Subsystem readiness matrix
- **[DEPLOYMENT.md](DEPLOYMENT.md)** — Vercel staging & production deployment steps
- **[API_INTEGRATIONS.md](API_INTEGRATIONS.md)** — Storefront GraphQL, Razorpay, Shiprocket, Resend & HMAC webhooks
- **[SECURITY.md](SECURITY.md)** — Secret isolation, fail-closed webhooks, rate limiting & input validation

---

## Preserved Visual Archive Screenshots

Original pre-redesign visual capture frames are retained under `screenshots/` and `public/screenshots/` (`01-hero.png` through `10-bridal.png`).

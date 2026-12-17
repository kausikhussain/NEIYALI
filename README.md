<div align="center">

  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./docs/assets/hero-dark.png" />
    <source media="(prefers-color-scheme: light)" srcset="./docs/assets/hero-light.png" />
    <img src="./docs/assets/hero-dark.png" alt="NEIYALI — An Art Woven Through Generations. Headless Indian Silk Storefront & 3D Cloth Studio" width="100%" />
  </picture>

  <br /><br />

  <a href="#-architecture-security--api-surface">
    <img src="https://img.shields.io/badge/Next.js-15.5.29-110508?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js 15.5.29" />
  </a>
  &nbsp;
  <a href="#-architecture-security--api-surface">
    <img src="https://img.shields.io/badge/React-19.1.0-149ECA?style=for-the-badge&logo=react&logoColor=white" alt="React 19.1.0" />
  </a>
  &nbsp;
  <a href="#-interactive-3d-silk-atelier">
    <img src="https://img.shields.io/badge/Three.js-0.170.0-541B23?style=for-the-badge&logo=threedotjs&logoColor=C8A97E" alt="Three.js 0.170.0" />
  </a>
  &nbsp;
  <a href="#-headless-catalog-pdp-cart--checkout-suite">
    <img src="https://img.shields.io/badge/Shopify-Storefront%20API-95BF47?style=for-the-badge&logo=shopify&logoColor=white" alt="Shopify Storefront API" />
  </a>
  &nbsp;
  <a href="#-headless-catalog-pdp-cart--checkout-suite">
    <img src="https://img.shields.io/badge/Razorpay-INR%20Verified-072654?style=for-the-badge&logo=razorpay&logoColor=3395FF" alt="Razorpay INR Verified" />
  </a>
  &nbsp;
  <a href="#-setup-verification--documentation-suite">
    <img src="https://img.shields.io/badge/TypeScript-5.7.2-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript 5.7.2" />
  </a>

  <br /><br />

  **[Overview](#-overview)** &nbsp;·&nbsp;
  **[3D Silk Atelier](#-interactive-3d-silk-atelier)** &nbsp;·&nbsp;
  **[Commerce Suite](#-headless-catalog-pdp-cart--checkout-suite)** &nbsp;·&nbsp;
  **[Editorial & Mobile](#-editorial-storytelling-policies--responsive-shell)** &nbsp;·&nbsp;
  **[Architecture & APIs](#-architecture-security--api-surface)** &nbsp;·&nbsp;
  **[Setup & Tests](#-setup-verification--documentation-suite)**

</div>

---

## ✨ Overview

**NEIYALI** (*"An Art Woven Through Generations"*) is a headless luxury Indian silk storefront engineered with **Next.js 15 (App Router)**, **React 19**, **Three.js** Verlet cloth physics, **Shopify Storefront GraphQL + Markets**, and server-verified **Razorpay** checkout. Built around a restrained palette of heirloom burgundy wine (`#541B23`), warm ivory (`#FBF8F3`), champagne gold (`#C8A97E`), and antique brass (`#9F8156`), the storefront spans `37` routes including an interactive 3D draping rail, braided chromatics simulator, full product detail pages, patron account portal, multi-step checkout, editorial journal, and statutory policy suite.

> [!NOTE]
> **Honest Staging & Product Authenticity:** Campaign editorial visuals live strictly under [`public/images/campaign/`](public/images/campaign) and are never misrepresented as physical SKU photography. When Shopify or Razorpay credentials are absent in `.env.local`, the catalog transparently renders the staging **Specimen Archive** in INR (`₹`) without fake FX conversion, and payment/webhook routes fail closed (`HTTP 503`) instead of simulating orders ([`brand-cms.ts`](lib/config/brand-cms.ts)).

---

## 🧵 Core Engineering Capabilities

<table width="100%">
  <tr>
    <td width="50%" valign="top">
      <h3>🪡 Verlet 3D Cloth &amp; Procedural Zari</h3>
      <p>
        <a href="lib/silk/cloth.ts"><code>Cloth</code></a> simulates structural, shear, and bend constraints over pinned silk pleats while <a href="lib/silk/texture.ts"><code>silkTextures()</code></a> paints synchronized sRGB albedo, ORM roughness/metalness, and bump canvases driving <code>MeshPhysicalMaterial</code> warp anisotropy and iridescence.
      </p>
    </td>
    <td width="50%" valign="top">
      <h3>🛒 Headless Shopify Storefront &amp; Auth</h3>
      <p>
        Queries live products, collections, and Shopify Markets <code>@inContext</code> currencies via <a href="lib/catalog/service.ts"><code>service.ts</code></a>, synchronizes bags in <code>httpOnly</code> cookies (<code>neiyali_cart_id</code>), and supports patron sign-in, addresses, and orders under <a href="app/account/page.tsx"><code>/account</code></a>.
      </p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>💳 Server-Verified Razorpay &amp; Checkout</h3>
      <p>
        <a href="components/FullCheckoutView.tsx"><code>FullCheckoutView.tsx</code></a> supports Shopify Hosted Checkout or Razorpay INR orders whose totals are computed server-side from the Shopify Cart and verified via <code>crypto.timingSafeEqual</code> HMAC SHA-256 signatures before syncing Admin orders.
      </p>
    </td>
    <td width="50%" valign="top">
      <h3>🛡️ Fail-Closed Security &amp; Fallbacks</h3>
      <p>
        Enforces sliding-window rate limiting (<a href="lib/security/rate-limit.ts"><code>rate-limit.ts</code></a>), HTML sanitization (<a href="lib/security/validate.ts"><code>validate.ts</code></a>), fail-closed webhooks, HSTS security headers, and capability-tiered 2D/reduced-motion fallbacks (<a href="lib/silk/webgl.ts"><code>webgl.ts</code></a>).
      </p>
    </td>
  </tr>
</table>

---

## 🪡 Interactive 3D Silk Atelier

<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./docs/assets/showcase-silk3d-dark.png" />
    <source media="(prefers-color-scheme: light)" srcset="./docs/assets/showcase-silk3d-light.png" />
    <img src="./docs/assets/showcase-silk3d-dark.png" alt="NEIYALI 3D Silk Atelier — Verlet Cloth Rack, Drape Detail Inspector, Braided Shot-Silk Ribbons, and Gopuram Arch Collections" width="100%" />
  </picture>
</div>

<br />

- **Interactive 3D Silk Rail ([`SilkRack3D.tsx`](components/three/SilkRack3D.tsx), [`TheRack.tsx`](components/TheRack.tsx))**: Suspends `10` procedural silk, half-saree, and blouse specimens across `7` filter tabs (`All Specimens`, `Silk Sarees`, `Half Sarees`, `Full-Sleeve Blouses`, `Half-Sleeve Blouses`, `Checked Weaves`, `Zari & Brocade`) on a brushed brass rail with `PCFSoftShadowMap` ground shadow casting.
- **Drape Inspector & Tailoring ([`SilkDetail3D.tsx`](components/three/SilkDetail3D.tsx))**: Clicking any draped piece opens a close-up 3D stage with cursor impulse response (`Cloth.impulse()`), `Front / Back` flip, `Unstitched` or tailored bust size (`36–42`) selection, keyboard navigation (`Escape`, `ArrowLeft`/`ArrowRight`), and a one-click **Static 2D View** toggle.
- **Braided Shot-Silk Chromatics ([`Weave.tsx`](components/Weave.tsx))**: Renders three real-time braided Three.js ribbons driven by scroll progression, letting visitors pair any three heirloom tones from six silk palettes (`repaintSilk()`).
- **Capability Tiering & Reveal Curtain ([`webgl.ts`](lib/silk/webgl.ts), [`Intro.tsx`](components/Intro.tsx))**: Probes WebGL support and hardware concurrency (`high` / `balanced` / `fallback`), pauses offscreen canvases via `IntersectionObserver`, recovers cleanly from `webglcontextlost`, and bypasses the 3D curtain under `prefers-reduced-motion: reduce`.

---

## 🛒 Headless Catalog, PDP, Cart & Checkout Suite

<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./docs/assets/showcase-commerce-dark.png" />
    <source media="(prefers-color-scheme: light)" srcset="./docs/assets/showcase-commerce-light.png" />
    <img src="./docs/assets/showcase-commerce-dark.png" alt="NEIYALI Commerce Suite — Featured Archive, Multi-Facet Shop Catalog, Product Detail Page, Cart Drawer, Full Checkout, and Patron Account Portal" width="100%" />
  </picture>
</div>

<br />

- **Multi-Facet Shop & Collections ([`/shop`](app/shop/page.tsx), [`/collections`](app/collections/page.tsx), [`ShopCatalog.tsx`](components/ShopCatalog.tsx))**: Real-time filtering by collection handle, fabric/cut, weave structure, colour family, occasion, and in-stock status, paired with `featured` / `newest` / price sort orders, pagination (`8` per page), and instant modal search ([`SearchModal.tsx`](components/SearchModal.tsx)).
- **Dedicated Product Detail Pages ([`/product/[handle]`](app/product/[handle]/page.tsx), [`ProductDetailView.tsx`](components/ProductDetailView.tsx))**: Supports Shopify variant selection, blouse preference capture (`Unstitched` vs. tailored bust sizing notes attached as line-item attributes), specification/verification/shipping/care tabs, and wishlist bookmarking.
- **Shopping Bag, PIN Check & Checkout ([`CartDrawer.tsx`](components/CartDrawer.tsx), [`/checkout`](app/checkout/page.tsx), [`/account`](app/account/page.tsx))**: Features multi-currency selector (`/api/localization`), 6-digit Indian PIN code validation + optional Shiprocket serviceability check (`/api/shipping/check`), discount code input, and a full two-step checkout view (`Shipping Coordinates` -> `Payment Handoff`).

---

## 📖 Editorial Storytelling, Policies & Responsive Shell

<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./docs/assets/showcase-editorial-dark.png" />
    <source media="(prefers-color-scheme: light)" srcset="./docs/assets/showcase-editorial-light.png" />
    <img src="./docs/assets/showcase-editorial-dark.png" alt="NEIYALI Editorial Spread, Philosophy Footer, Statutory Policy Suite, and 390x844 Mobile Storefront" width="100%" />
  </picture>
</div>

<br />

- **Dedicated Editorial & Conservation Routes**: Includes [`/about`](app/about/page.tsx), [`/craftsmanship`](app/craftsmanship/page.tsx), [`/care`](app/care/page.tsx), [`/faq`](app/faq/page.tsx), [`/contact`](app/contact/page.tsx), and static SSG Textile Journal essays under [`/journal/[slug]`](app/journal/[slug]/page.tsx) (*Grammar of the Korvai Border*, *Evaluating Silk Weight, Twist & Fall*, *Conserving Woven Silks Across Decades*).
- **Statutory Policy Suite**: Complete routes for [`/policies/authenticity`](app/policies/authenticity/page.tsx), [`/policies/privacy`](app/policies/privacy/page.tsx), [`/policies/returns`](app/policies/returns/page.tsx), [`/policies/shipping`](app/policies/shipping/page.tsx), [`/policies/terms`](app/policies/terms/page.tsx), and [`/policies/contact`](app/policies/contact/page.tsx), sanitizing Shopify merchant HTML via `sanitizePolicyHtml()`.
- **Responsive Mobile Shell**: Accessible floating pill navbar, full mobile navigation drawer, and slide-over virtual concierge modal ([`VideoConciergeModal.tsx`](components/VideoConciergeModal.tsx)) designed for clean rendering on `390×844` viewports.

---

## 🧱 Architecture, Security & API Surface

<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./docs/assets/architecture-dark.png" />
    <source media="(prefers-color-scheme: light)" srcset="./docs/assets/architecture-light.png" />
    <img src="./docs/assets/architecture-dark.png" alt="NEIYALI Three-Layer Headless Architecture — Three.js Silk Engine, Shopify Storefront & Auth, and Fail-Closed Razorpay & Webhook Security" width="100%" />
  </picture>
</div>

<details>
<summary><b>Inspect Complete API Route Surface (17 Endpoints)</b></summary>

<br />

| Endpoint | Purpose &amp; Security Controls | Source |
| :--- | :--- | :--- |
| `/api/catalog` | Server catalog fetch with Markets `@inContext` country &amp; filter params | [`route.ts`](app/api/catalog/route.ts) |
| `/api/search` | Rate-limited catalog &amp; Storefront query endpoint | [`route.ts`](app/api/search/route.ts) |
| `/api/cart` | Shopify Cart create/add/update/remove/discount backed by `httpOnly` cookie | [`route.ts`](app/api/cart/route.ts) |
| `/api/localization` | Currency &amp; market lookup (`INR` default, zero hardcoded FX) | [`route.ts`](app/api/localization/route.ts) |
| `/api/auth/login`, `register`, `recover`, `session`, `profile`, `addresses` | Shopify Customer Access Token authentication, recovery &amp; address management | [`app/api/auth/`](app/api/auth) |
| `/api/checkout` | Routes to Shopify `checkoutUrl` or returns `503` unconfigured status | [`route.ts`](app/api/checkout/route.ts) |
| `/api/payments/razorpay/order`, `verify` | Server-computed cart total order creation &amp; HMAC SHA-256 verification | [`app/api/payments/razorpay/`](app/api/payments/razorpay) |
| `/api/webhooks/shopify`, `razorpay` | Fail-closed (`503` if secret unset) constant-time HMAC &amp; cache revalidation | [`app/api/webhooks/`](app/api/webhooks) |
| `/api/shipping/check` | Validates 6-digit Indian PIN codes &amp; queries Shiprocket when configured | [`route.ts`](app/api/shipping/check/route.ts) |
| `/api/inquiries` | Honeypot-protected concierge inquiries &amp; Resend Audience newsletter dispatch | [`route.ts`](app/api/inquiries/route.ts) |
| `/api/health` | Runtime configuration &amp; integration readiness probe | [`route.ts`](app/api/health/route.ts) |

</details>

<details>
<summary><b>Inspect Brand Typography, Color Tokens &amp; Project Directory Structure</b></summary>

<br />

| Token / Typeface | Value (`app/layout.tsx`, `lib/config/brand-cms.ts`) | Role |
| :--- | :--- | :--- |
| **`Playfair Display`** | `400–700` Normal &amp; Italic | Primary editorial headlines &amp; collection titles |
| **`Cormorant Garamond`** | `400–600` Normal &amp; Italic | Architectural italic accents &amp; pull-quotes |
| **`Inter`** | `100–900` (`tabular-nums`) | Clean UI controls, specification sheets &amp; `₹` pricing |
| **`wine` / `wineDark` / `wineDeep`** | `#541B23` / `#341016` / `#1E0A0D` | Heirloom burgundy primary, navigation pill &amp; footer surfaces |
| **`ivory` / `ivorySoft` / `beige`** | `#FBF8F3` / `#F3EDE2` / `#E7DEC9` | Warm museum canvas &amp; secondary parchment borders |
| **`gold` / `brass` / `charcoal`** | `#C8A97E` / `#9F8156` / `#1A1816` | Champagne gold zari highlights, antique brass trims &amp; ink |

```text
NEIYALI/
├── app/
│   ├── api/                        # 17 server route handlers (auth, cart, checkout, razorpay, webhooks)
│   ├── about/, care/, contact/, craftsmanship/, faq/, journal/[slug]/
│   ├── account/, checkout/, collections/[handle]/, product/[handle]/, shop/
│   ├── policies/                   # authenticity, contact, privacy, returns, shipping, terms
│   ├── globals.css                 # Full luxury design system & responsive storefront styles
│   ├── icon.svg / manifest.ts      # Burgundy & champagne gold crest favicon + PWA manifest
│   ├── layout.tsx                  # Google fonts, OG/Twitter metadata & Organization JSON-LD
│   └── robots.ts / sitemap.ts      # Crawler & dynamic XML sitemap routes
├── components/
│   ├── three/                      # Curtain3D.tsx, SilkRack3D.tsx, SilkDetail3D.tsx
│   ├── Hero.tsx, EditorialStory.tsx, CollectionsShowcase.tsx, TheRack.tsx, Weave.tsx
│   ├── ShopCatalog.tsx, ProductDetailView.tsx, CartDrawer.tsx, FullCheckoutView.tsx
│   └── AccountView.tsx, StoreShell.tsx, store.tsx, Navbar.tsx, Footer.tsx
├── lib/
│   ├── silk/                       # cloth.ts (Verlet), garment.ts, texture.ts, stage.ts, webgl.ts
│   ├── shopify/                    # client.ts, admin.ts, market.ts, queries.ts, mutations.ts
│   ├── payments/razorpay.ts        # Order creation & timing-safe HMAC verification
│   ├── security/                   # validate.ts & rate-limit.ts
│   ├── catalog/, config/, shipping/, seo/, currency.ts, data.ts
├── public/
│   ├── images/campaign/            # Curated AI editorial campaign assets (never mixed with SKU photos)
│   └── screenshots/                # Preserved legacy NOOLAM archive captures
├── scripts/                        # check.ps1, start.ps1, setup.ps1, run-tests.mjs, images.mjs
├── tests/                          # catalog.test.ts, security.test.ts, audit-html.mjs, integration-live.mjs
└── docs/
    ├── assets/                     # Dual-theme dark & light README showcase visuals
    ├── BRAND_IDENTITY.md           # 14-candidate naming study & legal trademark disclaimer
    └── ASSET_MANIFEST.md           # Editorial campaign vs. Shopify product asset governance
```

</details>

---

## 🚀 Setup, Verification & Documentation Suite

### Tech Stack

| Layer | Versions (`package.json`) |
| :--- | :--- |
| **Framework &amp; UI** | `next 15.5.29` (App Router) · `react 19.1.0` · `react-dom 19.1.0` · `typescript 5.7.2` (`strict`) |
| **3D &amp; Motion** | `three 0.170.0` (Verlet Cloth + `MeshPhysicalMaterial`) · `lenis 1.3.26` |
| **Integrations** | Shopify Storefront &amp; Admin APIs (`2025-10`) · Razorpay · Shiprocket · Resend |

### Quick Start & Verification

```powershell
# 1. Clone and install dependencies
git clone https://github.com/kausikhussain/NEIYALI.git
cd NEIYALI
npm ci

# 2. Copy environment template (optional: add Shopify / Razorpay / Resend keys)
Copy-Item .env.example .env.local

# 3. Verify TypeScript, unit/security tests, and production build
npm run typecheck
npm test
npm run build

# 4. Or run the repository automation script (Windows PowerShell)
.\scripts\check.ps1
.\scripts\start.ps1
```

> [!TIP]
> **Verified in This Session:** `npm run typecheck` exited with `0` errors, `npm test` (`node scripts/run-tests.mjs`) passed **`14 / 14`** tests across [`tests/catalog.test.ts`](tests/catalog.test.ts) and [`tests/security.test.ts`](tests/security.test.ts), and `npm run build` compiled all `37` routes cleanly.

<details>
<summary><b>Documentation Suite Index</b></summary>

<br />

| Document | Scope |
| :--- | :--- |
| [`docs/BRAND_IDENTITY.md`](docs/BRAND_IDENTITY.md) | 14-candidate naming evaluation, trademark search disclaimer &amp; color/type architecture |
| [`docs/ASSET_MANIFEST.md`](docs/ASSET_MANIFEST.md) | Campaign imagery manifest &amp; strict SKU authenticity separation |
| [`ARCHITECTURE.md`](ARCHITECTURE.md) | Routing, 3D silk modules &amp; API gateway overview |
| [`PROJECT_AUDIT.md`](PROJECT_AUDIT.md) | Forensic audit &amp; remediation summary |
| [`IMPLEMENTATION_STATUS.md`](IMPLEMENTATION_STATUS.md) | Subsystem readiness matrix (live configured vs. staging behavior) |
| [`API_INTEGRATIONS.md`](API_INTEGRATIONS.md) | Storefront GraphQL, Razorpay, Shiprocket, Resend &amp; webhook guides |
| [`SECURITY.md`](SECURITY.md) | Secret isolation, fail-closed HMAC verification &amp; rate limiting |
| [`OWNER_ACTIONS.md`](OWNER_ACTIONS.md) | Required owner secrets, legal filings &amp; launch checklist |
| [`LOCAL_SETUP.md`](LOCAL_SETUP.md) &amp; [`DEPLOYMENT.md`](DEPLOYMENT.md) | Local development &amp; Vercel production deployment checklists |

</details>

---

## 📜 Identity & Authenticity Notice

> [!IMPORTANT]
> **Pre-Launch Showcase & Trademark Disclaimer:** Business entity details, GSTIN, physical showroom address, Silk Mark licensing, and origin statements remain intentionally unpopulated until verified owner records are configured in `.env.local` / CMS (`lib/config/brand-cms.ts`). See [`docs/BRAND_IDENTITY.md`](docs/BRAND_IDENTITY.md) and [`OWNER_ACTIONS.md`](OWNER_ACTIONS.md) prior to commercial launch. Preserved pre-redesign archive frames remain under `screenshots/` and `public/screenshots/`.

<div align="center">

**NEIYALI** · *An Art Woven Through Generations.*

</div>

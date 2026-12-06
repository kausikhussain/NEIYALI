# NEIYALI · Project Audit & Technical Architecture Assessment

**Audit Date:** December 6, 2026  
**Repository:** `kausikhussain/noolam-saree-showcase` (`main`)

---

## 1. Repository Audit Summary (Post-Transformation to NEIYALI)

### Preserved & Enhanced Architecture
- **Framework:** Next.js 15.5.29 App Router + React 19 + TypeScript 5.7 strict mode.
- **3D Engine (`lib/silk/*`, `components/three/*`):** Retained the custom Verlet cloth physics engine (`Cloth`, `Garment`, `Stage`) and upgraded `MeshPhysicalMaterial` to utilize fabric `anisotropy`, `iridescence` (two-tone shot-silk response), soft `PCFSoftShadowMap` shadows, device capability detection (`lib/silk/webgl.ts`), and accessible 2D/SVG fallbacks for `prefers-reduced-motion`, mobile devices, or WebGL context failure.

### Remediated Critical Deficits from Prior Revision
1. **Identity Conflict Resolved:** Preliminary search identified `sutrea.com` as an active Jaipur apparel label. Conducted a 14-candidate naming exercise and rebranded consistently to **NEIYALI** (*"An Art Woven Through Generations"*).
2. **Removed Fabricated Business Claims:** Eliminated placeholder Kanchipuram street addresses, synthetic phone numbers (`+91 98400 12345`), unverified Silk Mark serials (`SM-IN-2026-01`), fake patron profiles (`Sangeetha Sundaram`), fake order history (`#STR-884210`), and fake courier AWBs. All owner-owned details now source cleanly through `lib/config/brand-cms.ts`.
3. **Removed Fake Order Confirmations & Hardcoded FX Rates:** Replaced client `setTimeout` simulated orders and hardcoded `USD/GBP/AED` exchange multipliers with genuine server-backed Shopify Cart/Checkout integration, Shopify Markets `@inContext` localization, and server-signed Razorpay API routes (`lib/payments/razorpay.ts`) that fail closed with HTTP `503` when credentials are unconfigured.
4. **Product Authenticity Enforced:** Editorial AI campaign photography resides strictly under `public/images/campaign/` for brand storytelling (`Hero`, `EditorialStory`, `CollectionsShowcase`, `CraftSection`, `Journal`), while physical SKU views read solely from Shopify Admin CDN or render transparent specimen diagrams.
5. **Fixed Responsive Navigation:** Added a keyboard/ARIA-accessible mobile navigation drawer inside `components/Navbar.tsx` where mobile viewports previously hid all page links.
6. **Hardened Webhook Security:** Updated `app/api/webhooks/shopify/route.ts` to reject unconfigured secrets with HTTP `503` rather than bypassing HMAC verification.

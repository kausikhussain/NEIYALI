# NEIYALI · Requirements Traceability Matrix

| Requirement | Implementation File(s) | Verification Status |
| :--- | :--- | :--- |
| New Non-Conflicting Brand (`NEIYALI`) | `docs/BRAND_IDENTITY.md`, `lib/config/brand-cms.ts`, `app/icon.svg`, `app/manifest.ts` | Search/DNS/RDAP check + `tests/audit-html.mjs` zero-leak check |
| Hero & Editorial Storytelling | `components/Hero.tsx`, `components/EditorialStory.tsx`, `public/images/campaign/*` | `npm run check-images` + `tests/audit-html.mjs` (visual layout QA pending Chrome DevTools) |
| Three.js Cloth Physics & Fallbacks | `lib/silk/*`, `components/three/*`, `components/TheRack.tsx`, `components/Weave.tsx` | `tsc --noEmit` + `npm run build` (live GPU WebGL FPS/resize QA pending Chrome DevTools) |
| Complete Shop, Filter, Sort & Pagination | `app/shop/page.tsx`, `components/ShopCatalog.tsx`, `lib/catalog/service.ts` | `tests/catalog.test.ts` + `tests/integration-live.mjs` + `tests/audit-html.mjs` |
| Collection & Product Detail Routes | `app/collections/**`, `app/product/[handle]/page.tsx`, `components/ProductDetailView.tsx` | `npm run build` + `tests/integration-live.mjs` + `tests/audit-html.mjs` |
| Server Cart & Shopify Markets Localization | `components/store.tsx`, `app/api/cart/route.ts`, `app/api/localization/route.ts` | `tsc --noEmit`, `tests/catalog.test.ts`, `tests/integration-live.mjs` |
| Honest Checkout & Razorpay HMAC Verify | `components/FullCheckoutView.tsx`, `app/api/checkout/route.ts`, `lib/payments/razorpay.ts`, `lib/shopify/admin.ts`, `app/api/payments/razorpay/*` | `tests/security.test.ts` + `tests/integration-live.mjs` + `tests/audit-html.mjs` |
| Customer Auth, Recovery & Inquiries Security | `app/api/auth/*`, `app/api/inquiries/route.ts`, `lib/security/*`, `app/api/webhooks/*` | `tests/security.test.ts` + `tests/integration-live.mjs` |
| Zero Fabricated Credentials / Claims | `lib/config/brand-cms.ts`, `lib/data.ts`, `app/policies/*`, `app/about/page.tsx` | `tests/catalog.test.ts` + `tests/audit-html.mjs` |

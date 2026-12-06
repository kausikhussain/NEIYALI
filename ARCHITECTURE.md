# NEIYALI · Technical Architecture Overview

- **Presentation & Routing:** Next.js 15 App Router with Server Components fetching Shopify Storefront API data via `lib/catalog/service.ts` and delegating client state cleanly to `StoreShell` (`components/store.tsx`).
- **3D Silk Engine (`lib/silk/*`):**
  - `webgl.ts`: WebGL2/WebGL probe + `prefers-reduced-motion` + CPU/mobile capability classification (`high` / `balanced` / `fallback`).
  - `cloth.ts`: Verlet particle integration with structural, shear, bend constraints, pinned suspension, and velocity impulse response.
  - `texture.ts`: Synchronized procedural Canvas color, ORM (roughness/metalness), bump, and silhouette alpha maps feeding `MeshPhysicalMaterial` with warp anisotropy and shot-silk iridescence.
  - `stage.ts`: `RoomEnvironment` PMREM lighting, optional soft shadow maps (`PCFSoftShadowMap`), offscreen `IntersectionObserver` pausing, hidden-tab pausing, and `webglcontextlost` recovery.
- **Commerce & Gateway Endpoints (`app/api/*`):** `/api/catalog`, `/api/search`, `/api/cart`, `/api/localization`, `/api/auth/*`, `/api/checkout`, `/api/payments/razorpay/*`, `/api/shipping/check`, `/api/inquiries`, `/api/webhooks/shopify`, `/api/health`.

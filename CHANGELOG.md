# Changelog · NEIYALI

## 2.0.0 — Transformation to NEIYALI Luxury Silk House
- Replaced all prior identity references (`SUTRÉA` / `NOOLAM`) with original researched identity **NEIYALI** (*"An Art Woven Through Generations"*).
- Generated 8 high-craft editorial campaign assets strictly separated from product SKU imagery (`public/images/campaign/`).
- Upgraded Three.js cloth shaders with fabric `anisotropy`, shot-silk `iridescence`, `PCFSoftShadowMap` shadows, responsive camera sway, device capability scaling, and accessible 2D fallbacks (`lib/silk/webgl.ts`).
- Replaced hardcoded FX conversion multipliers, fake checkout confirmations, and synthetic patron/certification data with genuine Shopify Storefront GraphQL + Shopify Markets `@inContext` + server-verified Razorpay API routes + CMS-driven owner config.
- Added responsive mobile drawer navigation, instant global search modal (`/api/search`), Textile Journal (`/journal`, `/journal/[slug]`), `/collections` index, multi-facet `/shop` filtering, fail-closed webhook HMAC verification, input sanitization, rate limiting, and `node --test` test suite.

# NEIYALI · Local Developer Setup Guide (Windows)

```powershell
# 1. Verify environment template
Copy-Item .env.example .env.local

# 2. Install packages (if not already installed)
npm install

# 3. Verify types, unit/security tests, and Next.js build
.\scripts\check.ps1

# 4. Run development server at http://localhost:3000
npm run dev
```

When Shopify API credentials (`NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN` and `NEXT_PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN`) are left blank, NEIYALI runs in clean Specimen Preview Mode with interactive 3D silk physics, local wishlist/bag state, and disabled checkout simulation.

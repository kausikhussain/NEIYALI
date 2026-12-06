import assert from "node:assert/strict";

const BASE = process.env.TEST_BASE_URL || "http://localhost:3000";

async function checkRoute(path, expectedStatus = 200) {
  const res = await fetch(`${BASE}${path}`);
  assert.equal(
    res.status,
    expectedStatus,
    `Expected HTTP ${expectedStatus} for GET ${path}, got ${res.status}`
  );
  return res;
}

async function run() {
  console.log(`\nRunning Live Integration Tests against ${BASE} ...`);

  // 1. Catalog API & resolve real product handle
  const catRes = await checkRoute("/api/catalog?sort=price-asc", 200);
  const catJson = await catRes.json();
  assert.equal(catJson.source, "specimen");
  assert.ok(catJson.items.length > 0);
  const firstHandle = catJson.items[0].handle;

  // 2. All customer-facing SSR/SSG pages
  const pages = [
    "/",
    "/shop",
    "/collections",
    "/collections/bridal-collection",
    `/product/${firstHandle}`,
    "/craftsmanship",
    "/journal",
    "/journal/grammar-of-the-korvai-border",
    "/about",
    "/care",
    "/faq",
    "/account",
    "/checkout",
    "/contact",
    "/policies/authenticity",
    "/policies/shipping",
    "/policies/returns",
    "/policies/privacy",
    "/policies/terms",
    "/policies/contact",
    "/robots.txt",
    "/sitemap.xml",
    "/manifest.webmanifest",
    "/icon.svg",
  ];
  for (const p of pages) {
    const r = await checkRoute(p, 200);
    if (p === "/") {
      const html = await r.text();
      assert.ok(html.includes("NEIYALI"), "Homepage must brand NEIYALI");
      assert.ok(!html.includes("NOOLAM"), "Homepage must not expose NOOLAM");
      assert.ok(!html.includes("SUTRÉA"), "Homepage must not expose SUTRÉA");
    }
  }
  console.log(`  ✓ Verified ${pages.length} frontend & metadata routes return HTTP 200`);

  // 3. Campaign images load cleanly
  const campaignImgs = [
    "/images/campaign/hero-editorial.jpg",
    "/images/campaign/art-of-silk.jpg",
    "/images/campaign/poetry-of-the-loom.jpg",
    "/images/campaign/craftsmanship-loom.jpg",
    "/images/campaign/collections-bridal.jpg",
    "/images/campaign/collections-kanchipuram.jpg",
    "/images/campaign/collections-zari.jpg",
    "/images/campaign/collections-festive.jpg",
  ];
  for (const img of campaignImgs) {
    const r = await checkRoute(img, 200);
    const ct = r.headers.get("content-type") || "";
    assert.ok(ct.startsWith("image/"), `Expected image content-type for ${img}, got ${ct}`);
  }
  console.log(`  ✓ Verified all ${campaignImgs.length} editorial campaign assets serve HTTP 200`);

  // 4. API endpoints & fail-closed security contracts
  const health = await (await checkRoute("/api/health", 200)).json();
  assert.equal(health.brand, "NEIYALI");
  assert.equal(health.integrations.shopifyStorefront, false);

  const searchJson = await (await checkRoute("/api/search?q=ivory", 200)).json();
  assert.ok(searchJson.results.length >= 1);

  const locJson = await (await checkRoute("/api/localization", 200)).json();
  assert.equal(locJson.countries[0].currencyCode, "INR");

  // Shipping PIN validation
  const pinValidRes = await fetch(`${BASE}/api/shipping/check`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ pincode: "600001" }),
  });
  assert.equal(pinValidRes.status, 200);
  const pinBadRes = await fetch(`${BASE}/api/shipping/check`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ pincode: "12" }),
  });
  assert.equal(pinBadRes.status, 400);

  // Fail-closed checkout, payments, inquiries & webhooks when keys unconfigured
  const chkRes = await fetch(`${BASE}/api/checkout`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "Test Patron",
      email: "patron@neiyali.com",
      phone: "+91 90000 00000",
    }),
  });
  assert.equal(chkRes.status, 503, "Checkout must return 503 instead of simulating order confirmation");

  const rzpRes = await fetch(`${BASE}/api/payments/razorpay/order`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({}),
  });
  assert.equal(rzpRes.status, 503, "Razorpay order must fail closed with 503 when unconfigured");

  const whRes = await fetch(`${BASE}/api/webhooks/shopify`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id: 123 }),
  });
  assert.equal(whRes.status, 503, "Shopify webhook must fail closed when secret missing");

  const inqBad = await fetch(`${BASE}/api/inquiries`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ type: "newsletter", email: "invalid-email" }),
  });
  assert.equal(inqBad.status, 400);

  const inqUnconf = await fetch(`${BASE}/api/inquiries`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ type: "newsletter", email: "valid@example.com" }),
  });
  assert.equal(inqUnconf.status, 503);

  const inqSpam = await fetch(`${BASE}/api/inquiries`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      type: "newsletter",
      email: "valid@example.com",
      websiteHp: "https://spam.example",
    }),
  });
  assert.equal(inqSpam.status, 400, "Honeypot spam field must reject submission");

  const inqUnsub = await fetch(`${BASE}/api/inquiries`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ type: "newsletter_unsubscribe", email: "valid@example.com" }),
  });
  assert.equal(inqUnsub.status, 503);

  const crossOrigin = await fetch(`${BASE}/api/inquiries`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Origin: "https://evil.example",
    },
    body: JSON.stringify({ type: "newsletter", email: "valid@example.com" }),
  });
  assert.equal(crossOrigin.status, 403, "Cross-origin state mutation must be rejected");

  const rzpWh = await fetch(`${BASE}/api/webhooks/razorpay`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ event: "payment.captured" }),
  });
  assert.equal(rzpWh.status, 503, "Razorpay webhook must fail closed when secret missing");

  const recoverRes = await fetch(`${BASE}/api/auth/recover`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "patron@example.com" }),
  });
  assert.equal(recoverRes.status, 503, "Password recovery fails closed when Shopify Storefront absent");

  const profileRes = await fetch(`${BASE}/api/auth/profile`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ firstName: "Patron" }),
  });
  assert.equal(profileRes.status, 503);

  const cartCheck = await checkRoute("/api/cart", 200);
  assert.ok(
    (cartCheck.headers.get("cache-control") || "").includes("no-store"),
    "/api/cart must return Cache-Control: no-store"
  );

  console.log("  ✓ Verified all API contracts & fail-closed security responses\nALL INTEGRATION CHECKS PASSED.");
}

run().catch((err) => {
  console.error("Integration test failed:", err);
  process.exit(1);
});

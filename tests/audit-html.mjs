import assert from "node:assert/strict";

const BASE = process.env.TEST_BASE_URL || "http://localhost:3000";

async function runAudit() {
  console.log(`\nRunning Static HTML, SEO, Accessibility & Link Audit against ${BASE} ...`);

  const catRes = await fetch(`${BASE}/api/catalog?sort=price-asc`);
  assert.equal(catRes.status, 200);
  const catJson = await catRes.json();
  const handles = catJson.items.slice(0, 3).map((item) => item.handle);

  const routes = [
    "/",
    "/shop",
    "/collections",
    "/collections/bridal-collection",
    ...handles.map((h) => `/product/${h}`),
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
  ];

  const internalLinks = new Set();
  let jsonLdBlocksVerified = 0;
  let imgsChecked = 0;

  for (const route of routes) {
    const res = await fetch(`${BASE}${route}`);
    assert.equal(res.status, 200, `Route ${route} returned ${res.status}`);
    const html = await res.text();

    assert.ok(!html.includes("Application error:"), `${route} shows Application error`);
    assert.ok(!html.includes("NOOLAM"), `${route} leaks NOOLAM`);
    assert.ok(!html.includes("SUTRÉA"), `${route} leaks SUTRÉA`);
    assert.ok(!/sutrea\.com/i.test(html), `${route} leaks sutrea.com`);

    assert.ok(/<title>[^<]*NEIYALI[^<]*<\/title>/i.test(html), `${route} missing NEIYALI <title>`);
    assert.ok(/<meta name="description" content="[^"]+"/i.test(html), `${route} missing meta description`);
    assert.ok(/<link rel="canonical" href="[^"]+"/i.test(html), `${route} missing canonical link`);

    const h1Count = (html.match(/<h1[\s>]/gi) || []).length;
    assert.equal(h1Count, 1, `${route} expected exactly 1 <h1>, found ${h1Count}`);

    assert.ok(html.includes('class="skip-link"'), `${route} missing .skip-link`);
    assert.ok(/<main[\s>]/i.test(html), `${route} missing <main> landmark`);

    // Check JSON-LD blocks parse as valid JSON
    const ldMatches = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)];
    assert.ok(ldMatches.length >= 1, `${route} missing JSON-LD`);
    for (const m of ldMatches) {
      JSON.parse(m[1]);
      jsonLdBlocksVerified += 1;
    }

    // Check all <img> tags have alt attribute
    const imgTags = [...html.matchAll(/<img\b[^>]*>/gi)];
    for (const tagMatch of imgTags) {
      assert.ok(/\balt="[^"]*"/i.test(tagMatch[0]), `${route} has <img> without alt attribute: ${tagMatch[0]}`);
      imgsChecked += 1;
    }

    // Collect internal href links for broken-link check
    const hrefMatches = [...html.matchAll(/href="(\/[^"#?]*)(?:[?#][^"]*)?"/gi)];
    for (const hm of hrefMatches) {
      const target = hm[1];
      if (target && !target.startsWith("/_next/") && !target.startsWith("/api/")) {
        internalLinks.add(target);
      }
    }
  }

  // Verify every unique internal href returns HTTP 200
  for (const href of internalLinks) {
    const res = await fetch(`${BASE}${href}`);
    assert.equal(res.status, 200, `Internal link ${href} returned HTTP ${res.status}`);
  }

  console.log(`  ✓ Audited ${routes.length} HTML routes (1 <h1>, title, description, canonical, skip-link, <main>)`);
  console.log(`  ✓ Verified ${jsonLdBlocksVerified} JSON-LD structured data blocks parse cleanly`);
  console.log(`  ✓ Verified ${imgsChecked} <img> tags carry valid alt attributes`);
  console.log(`  ✓ Verified ${internalLinks.size} unique internal links resolve to HTTP 200\n`);
}

runAudit().catch((err) => {
  console.error("HTML/SEO Audit failed:", err);
  process.exit(1);
});

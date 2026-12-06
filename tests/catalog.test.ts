import test from "node:test";
import assert from "node:assert/strict";
import { formatINR, formatMoney } from "../lib/currency";
import {
  curatedCollections,
  getFallbackCatalogProducts,
} from "../lib/data";
import { filterAndSortProducts } from "../lib/catalog/filter";
import { validateDomesticPincodeFormat } from "../lib/shipping/pincode";

test("formatINR formats Indian numbering system cleanly", () => {
  assert.equal(formatINR(125000), "₹1,25,000");
  assert.equal(formatINR(28500), "₹28,500");
});

test("formatMoney respects explicit currency codes without hardcoded FX conversion", () => {
  assert.equal(formatMoney("25000", "INR"), "₹25,000");
  assert.equal(formatMoney(1200, "USD"), "$1,200.00");
});

test("Fallback specimens omit unverified certifications and do not misrepresent product images", () => {
  const products = getFallbackCatalogProducts();
  assert.ok(products.length > 0);
  for (const p of products) {
    assert.equal(p.isSpecimen, true);
    assert.equal(p.images.length, 0);
    assert.equal(p.silkMarkNumber, null);
    assert.equal(p.verifiedOrigin, null);
  }
});

test("filterAndSortProducts handles collection filtering, search, and price sorting", () => {
  const products = getFallbackCatalogProducts();

  const bridal = filterAndSortProducts(products, {
    collection: "bridal-collection",
    sort: "price-asc",
  });
  assert.ok(bridal.length >= 2);
  for (let i = 1; i < bridal.length; i++) {
    assert.ok(bridal[i].price >= bridal[i - 1].price);
  }

  const ivoryMatches = filterAndSortProducts(products, { q: "ivory" });
  assert.ok(ivoryMatches.length >= 1);
  assert.ok(ivoryMatches.some((p) => p.name.toLowerCase().includes("ivory")));

  const checkMatches = filterAndSortProducts(products, {
    colour: "Forest Emerald",
  });
  assert.ok(checkMatches.length >= 1);
});

test("Every curated collection handle is well-formed", () => {
  for (const col of curatedCollections) {
    assert.match(col.handle, /^[a-z0-9-]+$/);
    assert.ok(col.title.length > 0);
  }
});

test("validateDomesticPincodeFormat validates 6-digit Indian PIN codes accurately", () => {
  const valid = validateDomesticPincodeFormat("600001");
  assert.equal(valid.valid, true);
  assert.equal(valid.pincode, "600001");
  assert.equal(valid.carrierChecked, false);

  const invalid = validateDomesticPincodeFormat("123");
  assert.equal(invalid.valid, false);
});

test("filterAndSortProducts enforces inStockOnly and descending sort cleanly", () => {
  const products = getFallbackCatalogProducts();
  const sample = products.map((p, idx) =>
    idx === 0 ? { ...p, availableForSale: false } : p
  );
  const inStock = filterAndSortProducts(sample, {
    inStockOnly: true,
    sort: "price-desc",
  });
  assert.equal(inStock.length, products.length - 1);
  assert.ok(!inStock.some((p) => p.availableForSale === false));
  for (let i = 1; i < inStock.length; i++) {
    assert.ok(inStock[i].price <= inStock[i - 1].price);
  }
});

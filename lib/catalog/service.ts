import {
  CatalogProduct,
  CollectionMeta,
  curatedCollections,
  getFallbackCatalogProducts,
} from "@/lib/data";
import {
  fetchShopifyCollectionByHandle,
  fetchShopifyCollections,
  fetchShopifyProductByHandle,
  fetchShopifyProducts,
  isShopifyConfigured,
} from "@/lib/shopify/client";
import type { ShopifyProduct } from "@/types/shopify";

export { filterAndSortProducts, type CatalogFilterParams } from "./filter";

function metafieldVal(p: ShopifyProduct, key: string): string | null {
  const found = p.metafields?.find((m) => m && m.key === key);
  return found?.value?.trim() ? found.value.trim() : null;
}

function normalizeShopifyProduct(p: ShopifyProduct): CatalogProduct {
  const firstVariant = p.variants.edges[0]?.node;
  const price = parseFloat(p.priceRange.minVariantPrice.amount || firstVariant?.price.amount || "0");
  const currencyCode = p.priceRange.minVariantPrice.currencyCode || "INR";

  const images =
    p.images.edges.length > 0
      ? p.images.edges.map((e) => ({
          url: e.node.url,
          altText: e.node.altText || p.title,
        }))
      : p.featuredImage
        ? [{ url: p.featuredImage.url, altText: p.featuredImage.altText || p.title }]
        : [];

  return {
    id: p.id,
    variantId: firstVariant?.id,
    handle: p.handle,
    name: p.title,
    price,
    currencyCode,
    category: p.productType || "Saree",
    colors: ["#541B23", "#2D1A1A", "#C8A97E"],
    pattern: "plain",
    weave: metafieldVal(p, "weave_technique") || "See Product Specifications",
    occasion: metafieldVal(p, "occasion") || "Occasion Wear",
    colourFamily: metafieldVal(p, "colour_family") || "Archival Shade",
    description: p.description || "Verified listing from Shopify storefront catalog.",
    fabric: metafieldVal(p, "fabric_composition") || "Specified in Shopify Product Record",
    zari: metafieldVal(p, "zari_type") || "Specified per SKU",
    blouseInfo: metafieldVal(p, "blouse_piece_included") || "See product notes",
    measurements: metafieldVal(p, "measurements") || "Verified per SKU",
    careInstructions: metafieldVal(p, "care_instructions") || "Professional dry clean recommended.",
    availableForSale: p.availableForSale,
    quantityAvailable: firstVariant?.quantityAvailable ?? null,
    images,
    collections: p.tags,
    tags: p.tags,
    isSpecimen: false,
    verifiedOrigin: metafieldVal(p, "verified_origin"),
    silkMarkNumber: metafieldVal(p, "silk_mark_number"),
    variants: p.variants.edges.map(({ node }) => ({
      id: node.id,
      title: node.title,
      price: parseFloat(node.price.amount || "0"),
      currencyCode: node.price.currencyCode || currencyCode,
      availableForSale: node.availableForSale,
      quantityAvailable: node.quantityAvailable ?? null,
    })),
  };
}

export async function getCatalogProducts(country = "IN"): Promise<{
  products: CatalogProduct[];
  source: "shopify" | "specimen";
}> {
  if (isShopifyConfigured) {
    const live = await fetchShopifyProducts({ first: 60, country });
    if (live.length > 0) {
      return { products: live.map(normalizeShopifyProduct), source: "shopify" };
    }
  }
  return { products: getFallbackCatalogProducts(), source: "specimen" };
}

export async function getCatalogProductByHandle(
  handle: string,
  country = "IN"
): Promise<{ product: CatalogProduct | null; source: "shopify" | "specimen" }> {
  if (isShopifyConfigured) {
    const live = await fetchShopifyProductByHandle(handle, country);
    if (live) {
      return { product: normalizeShopifyProduct(live), source: "shopify" };
    }
  }
  const fallback = getFallbackCatalogProducts().find((p) => p.handle === handle) || null;
  return { product: fallback, source: "specimen" };
}

export async function getCatalogCollections(country = "IN"): Promise<{
  collections: (CollectionMeta & { productCount: number })[];
  source: "shopify" | "specimen";
}> {
  if (isShopifyConfigured) {
    const liveCols = await fetchShopifyCollections(20, country);
    if (liveCols.length > 0) {
      const populated = liveCols
        .filter((c) => c.products.edges.length > 0)
        .map((c) => ({
          handle: c.handle,
          title: c.title,
          tagline: c.description || c.title,
          description: c.description || "",
          heroColor: "#541B23",
          bannerImage: c.image?.url || "/images/campaign/hero-editorial.jpg",
          productCount: c.products.edges.length,
        }));
      if (populated.length > 0) {
        return { collections: populated, source: "shopify" };
      }
    }
  }

  const all = getFallbackCatalogProducts();
  const nonEmpty = curatedCollections
    .map((c) => {
      const count =
        c.handle === "all-sarees"
          ? all.length
          : all.filter((p) => p.collections.includes(c.handle)).length;
      return { ...c, productCount: count };
    })
    .filter((c) => c.productCount > 0);

  return { collections: nonEmpty, source: "specimen" };
}

export async function getCatalogCollectionWithProducts(
  handle: string,
  country = "IN"
): Promise<{
  collection: CollectionMeta | null;
  products: CatalogProduct[];
  source: "shopify" | "specimen";
}> {
  if (isShopifyConfigured) {
    const liveCol = await fetchShopifyCollectionByHandle(handle, 40, country);
    if (liveCol && liveCol.products.edges.length > 0) {
      return {
        collection: {
          handle: liveCol.handle,
          title: liveCol.title,
          tagline: liveCol.description || liveCol.title,
          description: liveCol.description || "",
          heroColor: "#541B23",
          bannerImage: liveCol.image?.url || "/images/campaign/hero-editorial.jpg",
        },
        products: liveCol.products.edges.map((e) => normalizeShopifyProduct(e.node)),
        source: "shopify",
      };
    }
  }

  const meta = curatedCollections.find((c) => c.handle === handle) || null;
  if (!meta) return { collection: null, products: [], source: "specimen" };

  const all = getFallbackCatalogProducts();
  const filtered =
    handle === "all-sarees"
      ? all
      : all.filter((p) => p.collections.includes(handle));

  if (filtered.length === 0) return { collection: null, products: [], source: "specimen" };
  return { collection: meta, products: filtered, source: "specimen" };
}

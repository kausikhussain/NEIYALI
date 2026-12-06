import type { CatalogProduct } from "../data";

export interface CatalogFilterParams {
  q?: string;
  collection?: string;
  fabric?: string;
  weave?: string;
  colour?: string;
  occasion?: string;
  inStockOnly?: boolean;
  minPrice?: number;
  maxPrice?: number;
  sort?: "featured" | "newest" | "price-asc" | "price-desc";
}

export function filterAndSortProducts(
  products: CatalogProduct[],
  params: CatalogFilterParams
): CatalogProduct[] {
  const q = params.q?.trim().toLowerCase() || "";
  const list = products.filter((item) => {
    if (
      params.collection &&
      params.collection !== "all" &&
      params.collection !== "all-sarees" &&
      !item.collections.includes(params.collection)
    ) {
      return false;
    }
    if (
      params.fabric &&
      params.fabric !== "all" &&
      item.category !== params.fabric &&
      item.fabric !== params.fabric
    ) {
      return false;
    }
    if (params.weave && params.weave !== "all" && item.weave !== params.weave) {
      return false;
    }
    if (params.colour && params.colour !== "all" && item.colourFamily !== params.colour) {
      return false;
    }
    if (params.occasion && params.occasion !== "all" && item.occasion !== params.occasion) {
      return false;
    }
    if (params.inStockOnly && !item.availableForSale) {
      return false;
    }
    if (typeof params.minPrice === "number" && item.price < params.minPrice) {
      return false;
    }
    if (typeof params.maxPrice === "number" && item.price > params.maxPrice) {
      return false;
    }
    if (q) {
      const hay =
        `${item.name} ${item.category} ${item.weave} ${item.colourFamily} ${item.occasion} ${item.tags.join(" ")}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  if (params.sort === "price-asc") {
    return [...list].sort((a, b) => a.price - b.price);
  }
  if (params.sort === "price-desc") {
    return [...list].sort((a, b) => b.price - a.price);
  }
  if (params.sort === "newest") {
    return [...list].reverse();
  }
  return list;
}

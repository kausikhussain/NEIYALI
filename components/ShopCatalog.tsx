"use client";
import { useMemo, useState } from "react";
import type { CatalogProduct, CollectionMeta } from "@/lib/data";
import { filterAndSortProducts } from "@/lib/catalog/service";
import ProductCard from "./ProductCard";
import { Sliders, Sparkles } from "./Icons";

const PAGE_SIZE = 8;

export default function ShopCatalog({
  initialProducts,
  collections,
  source,
  initialCollection = "all",
  hideCollectionPills = false,
}: {
  initialProducts: CatalogProduct[];
  collections: (CollectionMeta & { productCount: number })[];
  source: "shopify" | "specimen";
  initialCollection?: string;
  hideCollectionPills?: boolean;
}) {
  const [selectedCollection, setSelectedCollection] = useState(initialCollection);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedWeave, setSelectedWeave] = useState("all");
  const [selectedColour, setSelectedColour] = useState("all");
  const [selectedOccasion, setSelectedOccasion] = useState("all");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"featured" | "newest" | "price-asc" | "price-desc">("featured");
  const [page, setPage] = useState(1);

  const filterOptions = useMemo(() => {
    const categories = Array.from(new Set(initialProducts.map((p) => p.category)));
    const weaves = Array.from(new Set(initialProducts.map((p) => p.weave)));
    const colours = Array.from(new Set(initialProducts.map((p) => p.colourFamily)));
    const occasions = Array.from(new Set(initialProducts.map((p) => p.occasion)));
    return { categories, weaves, colours, occasions };
  }, [initialProducts]);

  const filtered = useMemo(() => {
    return filterAndSortProducts(initialProducts, {
      q: searchQuery,
      collection: selectedCollection,
      fabric: selectedCategory,
      weave: selectedWeave,
      colour: selectedColour,
      occasion: selectedOccasion,
      inStockOnly,
      sort: sortBy,
    });
  }, [
    initialProducts,
    searchQuery,
    selectedCollection,
    selectedCategory,
    selectedWeave,
    selectedColour,
    selectedOccasion,
    inStockOnly,
    sortBy,
  ]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const resetFilters = () => {
    setSelectedCollection(initialCollection);
    setSelectedCategory("all");
    setSelectedWeave("all");
    setSelectedColour("all");
    setSelectedOccasion("all");
    setInStockOnly(false);
    setSearchQuery("");
    setSortBy("featured");
    setPage(1);
  };

  return (
    <div className="catalog-wrapper">
      {source === "specimen" && (
        <div className="catalog-notice-banner" role="note">
          <strong>Staging Specimen Archive:</strong> Displaying representative silhouettes and INR reference pricing. Connect your Shopify Admin Storefront token in <code>.env.local</code> to publish real inventory photographs and verified material labels.
        </div>
      )}

      {/* Collection Pills */}
      {!hideCollectionPills && collections.length > 0 && (
        <div className="catalog-chips" role="group" aria-label="Filter by collection">
          <button
            type="button"
            onClick={() => {
              setSelectedCollection("all");
              setPage(1);
            }}
            className={`chip ${selectedCollection === "all" ? "on" : ""}`}
          >
            <span>All Pieces</span>
            <i>{initialProducts.length}</i>
          </button>
          {collections
            .filter((c) => c.handle !== "all-sarees")
            .map((c) => (
              <button
                key={c.handle}
                type="button"
                onClick={() => {
                  setSelectedCollection(c.handle);
                  setPage(1);
                }}
                className={`chip ${selectedCollection === c.handle ? "on" : ""}`}
              >
                <span>{c.title}</span>
                <i>{c.productCount}</i>
              </button>
            ))}
        </div>
      )}

      {/* Search, Multi-Criteria Filters & Sort Bar */}
      <div className="catalog-controls">
        <div className="catalog-search-sort">
          <input
            type="search"
            aria-label="Search catalog"
            placeholder="Search by weave, colourway, or title…"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPage(1);
            }}
            className="catalog-search-input"
          />

          <select
            aria-label="Sort products"
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value as typeof sortBy);
              setPage(1);
            }}
            className="catalog-sort-select"
          >
            <option value="featured">Sort: Featured</option>
            <option value="newest">Sort: Newest</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>

        <div className="catalog-facets" aria-label="Product attribute filters">
          <span className="facets-label">
            <Sliders size={14} /> Filters:
          </span>

          <select
            aria-label="Filter by garment or fabric category"
            value={selectedCategory}
            onChange={(e) => {
              setSelectedCategory(e.target.value);
              setPage(1);
            }}
          >
            <option value="all">All Fabrics &amp; Cuts</option>
            {filterOptions.categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by weave"
            value={selectedWeave}
            onChange={(e) => {
              setSelectedWeave(e.target.value);
              setPage(1);
            }}
          >
            <option value="all">All Weaves</option>
            {filterOptions.weaves.map((w) => (
              <option key={w} value={w}>
                {w}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by colour"
            value={selectedColour}
            onChange={(e) => {
              setSelectedColour(e.target.value);
              setPage(1);
            }}
          >
            <option value="all">All Colours</option>
            {filterOptions.colours.map((cl) => (
              <option key={cl} value={cl}>
                {cl}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by occasion"
            value={selectedOccasion}
            onChange={(e) => {
              setSelectedOccasion(e.target.value);
              setPage(1);
            }}
          >
            <option value="all">All Occasions</option>
            {filterOptions.occasions.map((oc) => (
              <option key={oc} value={oc}>
                {oc}
              </option>
            ))}
          </select>

          <label className="facet-checkbox">
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => {
                setInStockOnly(e.target.checked);
                setPage(1);
              }}
            />
            <span>In stock only</span>
          </label>
        </div>
      </div>

      {/* Product Grid */}
      <div className="catalog-grid">
        {pagedItems.map((item) => (
          <ProductCard key={item.handle} item={item} />
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="catalog-empty">
          <Sparkles size={30} />
          <h3>No weaves matched those exact criteria</h3>
          <p>Clear or broaden your selected attribute filters to view more pieces.</p>
          <button type="button" onClick={resetFilters} className="btn btn-white btn-sm">
            Reset All Filters
          </button>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <nav className="catalog-pagination" aria-label="Catalog pagination">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="page-btn"
          >
            ← Previous
          </button>
          <span className="page-indicator">
            Page {safePage} of {totalPages} ({filtered.length} pieces)
          </span>
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="page-btn"
          >
            Next →
          </button>
        </nav>
      )}
    </div>
  );
}

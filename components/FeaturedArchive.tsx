"use client";
import Link from "next/link";
import type { CatalogProduct } from "@/lib/data";
import ProductCard from "./ProductCard";
import { ArrowUR } from "./Icons";

export default function FeaturedArchive({
  products,
  source,
}: {
  products: CatalogProduct[];
  source: "shopify" | "specimen";
}) {
  const featured = products.slice(0, 4);

  return (
    <section id="featured" className="section featured-archive" aria-labelledby="featured-heading">
      <div className="section-head split" data-reveal>
        <div>
          <span className="eyebrow">Featured Selection</span>
          <h2 id="featured-heading">
            The Curated <span className="maroon">Archive.</span>
          </h2>
        </div>
        <p className="head-note">
          {source === "shopify"
            ? "Live catalogue selections synchronized directly from Shopify Admin."
            : "Staging archive specimens shown in INR. Real SKU images and certified origin records sync automatically upon Shopify connection."}
        </p>
      </div>

      <div className="catalog-grid">
        {featured.map((item) => (
          <ProductCard key={item.handle} item={item} />
        ))}
      </div>

      <div className="featured-actions">
        <Link href="/shop" className="btn btn-maroon btn-lg">
          <span>View All Pieces ({products.length})</span>
          <span className="btn-dot">
            <ArrowUR size={15} />
          </span>
        </Link>
      </div>
    </section>
  );
}

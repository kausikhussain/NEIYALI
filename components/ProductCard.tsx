"use client";
import Link from "next/link";
import { CatalogProduct } from "@/lib/data";
import { useBag } from "./store";
import { Bag, Heart } from "./Icons";
import Art from "./Art";

/**
 * Shared luxury product card for /shop, /collections/[handle], Featured section, and Related items.
 * Enforces Product Authenticity Rule: real Shopify photographs render only when actual SKU images exist;
 * unconfigured local specimens display procedural woven palette swatches clearly marked as Specimen.
 */
export default function ProductCard({ item }: { item: CatalogProduct }) {
  const { add, formatPrice, liked, toggleLike, openCart } = useBag();
  const isLiked = liked.has(item.handle);
  const primaryImage = item.images[0];

  const handleQuickAdd = async () => {
    await add(item.name, item.price, 1, {
      id: item.handle,
      handle: item.handle,
      variantId: item.variantId,
      type: item.category,
      color: item.colors[0],
      image: primaryImage?.url,
      isSpecimen: item.isSpecimen,
      availableForSale: item.availableForSale,
      maxQuantity: item.quantityAvailable ?? null,
      currencyCode: item.currencyCode,
    });
    openCart();
  };

  return (
    <article className="catalog-card">
      <Link
        href={`/product/${item.handle}`}
        className="catalog-card-visual"
        aria-label={`View ${item.name}`}
      >
        {primaryImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={primaryImage.url}
            alt={primaryImage.altText}
            className="catalog-card-photo"
          />
        ) : (
          <div className="catalog-card-specimen-art" style={{ background: item.colors[0] }}>
            <Art
              spec={{
                kind: item.category.includes("Blouse")
                  ? "blouse-half"
                  : item.category.includes("Half")
                    ? "halfsaree"
                    : "saree",
                colors: item.colors,
                pattern: item.pattern,
              }}
            />
          </div>
        )}

        <span className="catalog-card-badge">
          {item.isSpecimen ? "Archive Specimen" : item.category}
        </span>

        {!item.availableForSale && (
          <span className="catalog-soldout-badge">Sold Out</span>
        )}

        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleLike(item.handle);
          }}
          className={`catalog-card-heart ${isLiked ? "liked" : ""}`}
          aria-label={isLiked ? `Remove ${item.name} from wishlist` : `Save ${item.name} to wishlist`}
          aria-pressed={isLiked}
        >
          <Heart size={16} filled={isLiked} />
        </button>

        <div className="catalog-card-pattern">{item.weave}</div>
      </Link>

      <div className="catalog-card-details">
        <span className="catalog-card-cat">
          {item.category} · {item.colourFamily}
        </span>
        <Link href={`/product/${item.handle}`}>
          <h3 className="catalog-card-title">{item.name}</h3>
        </Link>
        <div className="catalog-card-price-row">
          <span className="catalog-card-price">
            {formatPrice(item.price, item.currencyCode)}
          </span>
          <button
            type="button"
            disabled={!item.availableForSale}
            onClick={handleQuickAdd}
            className="catalog-card-buy-btn"
            aria-label={`Add ${item.name} to shopping bag`}
          >
            <Bag size={14} />
            <span>{item.availableForSale ? "Add to Bag" : "Unavailable"}</span>
          </button>
        </div>
      </div>
    </article>
  );
}

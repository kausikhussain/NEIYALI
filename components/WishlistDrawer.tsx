"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useBag } from "./store";
import { Close, Trash, ArrowR, Bag, Heart } from "./Icons";
import { getFallbackCatalogProducts, type CatalogProduct } from "@/lib/data";

export default function WishlistDrawer() {
  const {
    liked,
    toggleLike,
    add,
    isWishlistOpen,
    closeWishlist,
    openCart,
    formatPrice,
    countryCode,
  } = useBag();

  const [catalog, setCatalog] = useState<CatalogProduct[]>(() => getFallbackCatalogProducts());

  useEffect(() => {
    if (!isWishlistOpen) return;
    fetch(`/api/catalog?limit=50&country=${encodeURIComponent(countryCode)}`)
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data.items) && data.items.length > 0) {
          setCatalog(data.items);
        }
      })
      .catch(() => {});
  }, [isWishlistOpen, countryCode]);

  if (!isWishlistOpen) return null;

  const likedEntries = Array.from(liked).map((handle) => {
    const match = catalog.find((p) => p.handle === handle);
    return (
      match || {
        handle,
        name: handle.replace(/-/g, " "),
        price: 0,
        currencyCode: "INR",
        category: "Saved Item",
        colors: ["#541B23", "#2D1A1A", "#C8A97E"] as [string, string, string],
        variantId: undefined,
        availableForSale: false,
        quantityAvailable: null,
        images: [],
        isSpecimen: false,
      }
    );
  });

  return (
    <div
      className="drawer-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Saved Wishlist"
      onClick={closeWishlist}
    >
      <div className="drawer-container" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <div className="drawer-title-group">
            <h3 className="drawer-title">SAVED HEIRLOOMS</h3>
            <span className="drawer-count">
              {liked.size} {liked.size === 1 ? "piece" : "pieces"}
            </span>
          </div>
          <button
            type="button"
            className="drawer-close"
            onClick={closeWishlist}
            aria-label="Close wishlist"
          >
            <Close size={20} />
          </button>
        </div>

        {likedEntries.length === 0 ? (
          <div className="drawer-empty">
            <Heart size={36} className="maroon" />
            <h4>Your wishlist is empty</h4>
            <p>Select the heart icon on any silk garment or specimen to save it here.</p>
            <Link href="/shop" onClick={closeWishlist} className="btn btn-maroon">
              <span>Explore Shop</span>
              <span className="btn-dot">
                <ArrowR size={15} />
              </span>
            </Link>
          </div>
        ) : (
          <div className="drawer-body">
            <div className="drawer-items">
              {likedEntries.map((item) => (
                <div key={item.handle} className="cart-card">
                  <div
                    className="cart-card-swatch"
                    style={{ background: item.colors[0] }}
                  >
                    {item.images[0] ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={item.images[0].url} alt={item.name} className="cart-card-photo" />
                    ) : (
                      <span className="swatch-symbol" aria-hidden="true">❖</span>
                    )}
                  </div>
                  <div className="cart-card-info">
                    <span className="cart-card-type">{item.category}</span>
                    <Link href={`/product/${item.handle}`} onClick={closeWishlist}>
                      <h4 className="cart-card-name">{item.name}</h4>
                    </Link>
                    {item.price > 0 && (
                      <div className="cart-card-price">
                        {formatPrice(item.price, item.currencyCode)}
                      </div>
                    )}
                  </div>
                  <div className="cart-card-actions">
                    {item.price > 0 && item.availableForSale && (
                      <button
                        type="button"
                        onClick={async () => {
                          const res = await add(item.name, item.price, 1, {
                            id: item.handle,
                            handle: item.handle,
                            variantId: item.variantId,
                            color: item.colors[0],
                            type: item.category,
                            image: item.images[0]?.url,
                            isSpecimen: item.isSpecimen,
                            availableForSale: item.availableForSale,
                            maxQuantity: item.quantityAvailable ?? null,
                            currencyCode: item.currencyCode,
                          });
                          if (res.ok) {
                            toggleLike(item.handle);
                            closeWishlist();
                            openCart();
                          }
                        }}
                        className="btn btn-maroon btn-sm"
                      >
                        <Bag size={14} />
                        <span>Add</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => toggleLike(item.handle)}
                      className="cart-remove-btn"
                      aria-label={`Remove ${item.name} from wishlist`}
                    >
                      <Trash size={15} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

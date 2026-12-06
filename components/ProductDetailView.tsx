"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { CatalogProduct } from "@/lib/data";
import { useBag } from "@/components/store";
import { Bag, Heart, Shield, Sparkles, Truck, ArrowR } from "@/components/Icons";
import Art from "@/components/Art";
import ProductCard from "@/components/ProductCard";

export default function ProductDetailView({
  product,
  related = [],
}: {
  product: CatalogProduct;
  related?: CatalogProduct[];
}) {
  const { add, formatPrice, liked, toggleLike, openCart } = useBag();
  const router = useRouter();
  const isLiked = liked.has(product.handle);

  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [selectedBlouse, setSelectedBlouse] = useState<"unstitched" | "tailored">("unstitched");
  const [selectedSize, setSelectedSize] = useState("38");
  const [activeTab, setActiveTab] = useState<"specs" | "verification" | "shipping" | "care">("specs");
  const [added, setAdded] = useState(false);
  const addedTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (addedTimer.current) clearTimeout(addedTimer.current);
    };
  }, []);

  const activeVariant = product.variants[selectedVariantIdx] || product.variants[0];
  const displayPrice = activeVariant?.price ?? product.price;
  const displayCurrency = activeVariant?.currencyCode ?? product.currencyCode;
  const maxStock = activeVariant?.quantityAvailable ?? product.quantityAvailable ?? null;
  const inStock =
    (activeVariant ? activeVariant.availableForSale : product.availableForSale) &&
    (maxStock === null || maxStock > 0);
  const activeImg = product.images[selectedImageIdx];

  const handleAddToBag = async (redirectCheckout = false) => {
    if (!inStock) return;
    const res = await add(product.name, displayPrice, quantity, {
      id: product.handle,
      handle: product.handle,
      variantId: activeVariant?.id,
      type: product.category,
      color: product.colors[0],
      image: product.images[0]?.url,
      isSpecimen: product.isSpecimen,
      availableForSale: inStock,
      maxQuantity: maxStock,
      currencyCode: displayCurrency,
      size:
        selectedBlouse === "tailored"
          ? `Tailoring Note: Bust ${selectedSize}"`
          : "Unstitched",
    });
    if (!res.ok) return;

    setAdded(true);
    if (addedTimer.current) clearTimeout(addedTimer.current);
    addedTimer.current = setTimeout(() => setAdded(false), 1800);
    if (redirectCheckout) {
      router.push("/checkout");
    } else {
      openCart();
    }
  };

  return (
    <div className="pdp-container">
      {/* Breadcrumbs */}
      <nav className="pdp-breadcrumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span aria-hidden="true">/</span>
        <Link href="/shop">Shop</Link>
        <span aria-hidden="true">/</span>
        <span className="current">{product.name}</span>
      </nav>

      <div className="pdp-layout">
        {/* Left: Real SKU Gallery OR Transparent Specimen Diagram */}
        <div className="pdp-visual-column">
          <div className="pdp-hero-swatch" style={{ background: product.colors[0] }}>
            {activeImg ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={activeImg.url}
                alt={activeImg.altText}
                className="pdp-real-photo"
              />
            ) : (
              <div className="pdp-specimen-art-wrap">
                <Art
                  spec={{
                    kind: product.category.includes("Blouse")
                      ? "blouse-half"
                      : product.category.includes("Half")
                        ? "halfsaree"
                        : "saree",
                    colors: product.colors,
                    pattern: product.pattern,
                  }}
                />
                <span className="pdp-specimen-label">
                  Staging Specimen Study · Upload SKU photographs via Shopify Admin
                </span>
              </div>
            )}
          </div>

          {product.images.length > 1 && (
            <div className="pdp-thumbs" role="list" aria-label="Product gallery views">
              {product.images.map((img, i) => (
                <button
                  key={img.url}
                  type="button"
                  role="listitem"
                  onClick={() => setSelectedImageIdx(i)}
                  className={`pdp-thumb-btn ${selectedImageIdx === i ? "active" : ""}`}
                  aria-label={`View angle ${i + 1}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img.url} alt={img.altText} />
                </button>
              ))}
            </div>
          )}

          <div className="pdp-swatch-palette">
            <span className="palette-label">Tonal Palette: {product.colourFamily}</span>
            <div className="palette-dots">
              <div className="palette-dot" style={{ background: product.colors[0] }} title="Body Colour" />
              <div className="palette-dot" style={{ background: product.colors[1] }} title="Border Accent" />
              <div className="palette-dot" style={{ background: product.colors[2] }} title="Zari Trim" />
            </div>
          </div>

          <div className="pdp-assurance-card">
            <div className="assurance-item">
              <Shield size={18} className="gold" />
              <div>
                <strong>Verified Product Records</strong>
                <span>
                  {product.silkMarkNumber
                    ? `Certification Reference: ${product.silkMarkNumber}`
                    : "Material certifications publish exclusively when verified on the Shopify SKU."}
                </span>
              </div>
            </div>
            <div className="assurance-item">
              <Truck size={18} className="gold" />
              <div>
                <strong>Domestic &amp; Global Shipping</strong>
                <span>Exact shipping fees, duties, and delivery estimates calculate at checkout.</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Product Specifications, Variant & Checkout Actions */}
        <div className="pdp-info-column">
          <span className="eyebrow">
            {product.isSpecimen ? "ARCHIVE SPECIMEN · PREVIEW" : `NEIYALI · ${product.category.toUpperCase()}`}
          </span>
          <h1 className="pdp-title">{product.name}</h1>

          <div className="pdp-price-row">
            <span className="pdp-price">{formatPrice(displayPrice, displayCurrency)}</span>
            <span className="pdp-tax-note">
              {!inStock
                ? "Currently Out of Stock"
                : typeof maxStock === "number" && maxStock <= 5
                  ? `Only ${maxStock} left in atelier · Taxes & shipping confirmed at checkout`
                  : "Available to bag · Taxes & shipping confirmed at checkout"}
            </span>
          </div>

          <p className="pdp-description">{product.description}</p>

          {/* Shopify Variants if multiple */}
          {product.variants.length > 1 && (
            <div className="pdp-customization-section">
              <h4 className="custom-heading">Select Edition / Variant</h4>
              <div className="size-pill-row">
                {product.variants.map((v, idx) => (
                  <button
                    key={v.id}
                    type="button"
                    disabled={!v.availableForSale}
                    onClick={() => {
                      setSelectedVariantIdx(idx);
                      setQuantity(1);
                    }}
                    className={`variant-pill ${selectedVariantIdx === idx ? "on" : ""}`}
                  >
                    {v.title}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Blouse / Tailoring Preferences */}
          <div className="pdp-customization-section">
            <h4 className="custom-heading">Blouse Preference</h4>
            <div className="tailor-options">
              <label
                className={`tailor-option-card ${selectedBlouse === "unstitched" ? "selected" : ""}`}
              >
                <input
                  type="radio"
                  name="blouse"
                  checked={selectedBlouse === "unstitched"}
                  onChange={() => setSelectedBlouse("unstitched")}
                />
                <div>
                  <strong>Standard / Unstitched Blouse</strong>
                  <span>{product.blouseInfo}</span>
                </div>
              </label>

              <label
                className={`tailor-option-card ${selectedBlouse === "tailored" ? "selected" : ""}`}
              >
                <input
                  type="radio"
                  name="blouse"
                  checked={selectedBlouse === "tailored"}
                  onChange={() => setSelectedBlouse("tailored")}
                />
                <div>
                  <strong>Include Bust Size Note for Concierge Follow-Up</strong>
                  <span>Attaches sizing preference as an order line-item attribute</span>
                </div>
              </label>
            </div>

            {selectedBlouse === "tailored" && (
              <div className="size-selector-panel">
                <span className="size-label">Reference Size:</span>
                <div className="size-pill-row">
                  {["34", "36", "38", "40", "42"].map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setSelectedSize(sz)}
                      className={`size-pill ${selectedSize === sz ? "on" : ""}`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Quantity & Primary Actions */}
          <div className="pdp-actions-row">
            <div className="qty-control" aria-label="Select quantity">
              <button
                type="button"
                className="qty-btn"
                disabled={!inStock || quantity <= 1}
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
              >
                -
              </button>
              <span className="qty-val">{quantity}</span>
              <button
                type="button"
                className="qty-btn"
                disabled={!inStock || (typeof maxStock === "number" && quantity >= maxStock) || quantity >= 20}
                onClick={() =>
                  setQuantity((q) =>
                    typeof maxStock === "number" ? Math.min(maxStock, q + 1) : Math.min(20, q + 1)
                  )
                }
                aria-label="Increase quantity"
              >
                +
              </button>
            </div>
            <button
              type="button"
              disabled={!inStock}
              onClick={() => handleAddToBag(false)}
              className="btn btn-maroon btn-lg pdp-buy-btn"
            >
              <Bag size={18} />
              <span>
                {!inStock
                  ? "Out of Stock"
                  : added
                    ? "Added to Bag ✓"
                    : "Add to Bag"}
              </span>
              <span className="btn-dot">
                <ArrowR size={15} />
              </span>
            </button>

            <button
              type="button"
              disabled={!inStock}
              onClick={() => handleAddToBag(true)}
              className="btn btn-white btn-lg"
            >
              Buy Now
            </button>

            <button
              type="button"
              onClick={() => toggleLike(product.handle)}
              className={`pdp-heart-btn ${isLiked ? "liked" : ""}`}
              aria-label={isLiked ? "Remove from wishlist" : "Save to wishlist"}
              aria-pressed={isLiked}
            >
              <Heart size={20} filled={isLiked} />
            </button>
          </div>

          <Link href="/policies/contact" className="pdp-concierge-link">
            <Sparkles size={16} />
            <span>Request Detailed Loom &amp; Material Inquiry →</span>
          </Link>

          {/* Specification Tabs */}
          <div className="pdp-tabs">
            <div className="pdp-tab-headers" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "specs"}
                className={`tab-btn ${activeTab === "specs" ? "active" : ""}`}
                onClick={() => setActiveTab("specs")}
              >
                Specifications
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "verification"}
                className={`tab-btn ${activeTab === "verification" ? "active" : ""}`}
                onClick={() => setActiveTab("verification")}
              >
                Material Verification
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "shipping"}
                className={`tab-btn ${activeTab === "shipping" ? "active" : ""}`}
                onClick={() => setActiveTab("shipping")}
              >
                Shipping &amp; Returns
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "care"}
                className={`tab-btn ${activeTab === "care" ? "active" : ""}`}
                onClick={() => setActiveTab("care")}
              >
                Care
              </button>
            </div>

            <div className="pdp-tab-content">
              {activeTab === "specs" && (
                <div className="tab-pane">
                  <div className="spec-row">
                    <span>Weave / Silhouette:</span>
                    <strong>{product.weave}</strong>
                  </div>
                  <div className="spec-row">
                    <span>Material Composition:</span>
                    <strong>{product.fabric}</strong>
                  </div>
                  <div className="spec-row">
                    <span>Border &amp; Zari:</span>
                    <strong>{product.zari}</strong>
                  </div>
                  <div className="spec-row">
                    <span>Blouse Details:</span>
                    <strong>{product.blouseInfo}</strong>
                  </div>
                  <div className="spec-row">
                    <span>Measurements:</span>
                    <strong>{product.measurements}</strong>
                  </div>
                  <div className="spec-row">
                    <span>Verified Origin:</span>
                    <strong>
                      {product.verifiedOrigin || "Published upon SKU verification"}
                    </strong>
                  </div>
                </div>
              )}

              {activeTab === "verification" && (
                <div className="tab-pane">
                  <p>
                    NEIYALI strictly distinguishes verified credentials from catalog specimen notes. Certification numbers (such as Silk Mark or GI tags) display only when authenticated in Shopify Admin product metafields.
                  </p>
                  <p>
                    {product.silkMarkNumber
                      ? `Registered Silk Mark ID: ${product.silkMarkNumber}`
                      : "Current status: Pending seller-supplied certification records."}
                  </p>
                </div>
              )}

              {activeTab === "shipping" && (
                <div className="tab-pane">
                  <p>
                    Domestic Indian orders and international destinations are routed via carrier services configured at checkout. Exact transit windows, courier options, and regional taxes/duties calculate transparently prior to payment.
                  </p>
                  <p>
                    See full <Link href="/policies/shipping" className="inline-link">Shipping Policy</Link> and{" "}
                    <Link href="/policies/returns" className="inline-link">Return Policy</Link>.
                  </p>
                </div>
              )}

              {activeTab === "care" && (
                <div className="tab-pane">
                  <p>{product.careInstructions}</p>
                  <p>
                    Visit the <Link href="/care" className="inline-link">Silk Conservation Guide</Link> for long-term storage practices.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="pdp-related" aria-labelledby="related-heading">
          <span className="eyebrow">Continue Exploring</span>
          <h2 id="related-heading">Related Silhouettes</h2>
          <div className="catalog-grid">
            {related.map((rel) => (
              <ProductCard key={rel.handle} item={rel} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

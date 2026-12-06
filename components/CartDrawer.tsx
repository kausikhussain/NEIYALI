"use client";
import { useState } from "react";
import Link from "next/link";
import { useBag } from "./store";
import { Close, Trash, ArrowR, Shield, Truck } from "./Icons";
import CurrencySelector from "./CurrencySelector";

export default function CartDrawer() {
  const {
    items,
    count,
    subtotal,
    taxAmount,
    total,
    promoCode,
    promoError,
    shopifyConfigured,
    isBusy,
    applyPromo,
    removePromo,
    updateQty,
    removeItem,
    formatPrice,
    currencyCode,
    isCartOpen,
    closeCart,
  } = useBag();

  const [inputCode, setInputCode] = useState("");
  const [pincode, setPincode] = useState("");
  const [pinResult, setPinResult] = useState<{ msg: string; ok: boolean } | null>(null);
  const [pinBusy, setPinBusy] = useState(false);

  if (!isCartOpen) return null;

  const handleApplyPromo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputCode.trim()) return;
    const ok = await applyPromo(inputCode);
    if (ok) setInputCode("");
  };

  const handleCheckPincode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pincode.trim()) return;
    setPinBusy(true);
    try {
      const res = await fetch("/api/shipping/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pincode }),
      });
      const data = await res.json();
      setPinResult({
        ok: Boolean(data.valid),
        msg: data.message || "Unable to verify postal code.",
      });
    } catch {
      setPinResult({ ok: false, msg: "Shipping check failed. Try again shortly." });
    } finally {
      setPinBusy(false);
    }
  };

  return (
    <div
      className="drawer-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
      onClick={closeCart}
    >
      <div className="drawer-container" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <div className="drawer-title-group">
            <h3 className="drawer-title">SHOPPING BAG</h3>
            <span className="drawer-count">
              {count} {count === 1 ? "piece" : "pieces"}
            </span>
          </div>
          <div className="drawer-header-actions">
            <CurrencySelector />
            <button
              type="button"
              className="drawer-close"
              onClick={closeCart}
              aria-label="Close shopping bag"
            >
              <Close size={20} />
            </button>
          </div>
        </div>

        <div className="drawer-banner">
          <span>
            {shopifyConfigured
              ? "Connected to Shopify Storefront Cart · Real-time pricing & checkout"
              : "Staging Preview Mode · Checkout activates upon Shopify configuration"}
          </span>
        </div>

        {items.length === 0 ? (
          <div className="drawer-empty">
            <h4>Your shopping bag is empty</h4>
            <p>Explore the NEIYALI archive and add woven sarees or separates to review here.</p>
            <Link href="/shop" onClick={closeCart} className="btn btn-maroon">
              <span>Explore Shop</span>
              <span className="btn-dot">
                <ArrowR size={15} />
              </span>
            </Link>
          </div>
        ) : (
          <div className="drawer-body">
            <div className="drawer-items">
              {items.map((item) => (
                <div key={item.id} className="cart-card">
                  <div
                    className="cart-card-swatch"
                    style={{ background: item.color || "#541B23" }}
                  >
                    {item.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={item.image} alt={item.name} className="cart-card-photo" />
                    ) : (
                      <span className="swatch-symbol" aria-hidden="true">❖</span>
                    )}
                  </div>
                  <div className="cart-card-info">
                    <span className="cart-card-type">{item.type || "SILK ARCHIVE"}</span>
                    <h4 className="cart-card-name">{item.name}</h4>
                    {item.size && <span className="cart-card-size">{item.size}</span>}
                    {typeof item.maxQuantity === "number" && item.qty >= item.maxQuantity && (
                      <span className="cart-card-size">Max available ({item.maxQuantity}) reached</span>
                    )}
                    <div className="cart-card-price">
                      {formatPrice(item.price * item.qty, item.currencyCode)}
                    </div>
                  </div>
                  <div className="cart-card-actions">
                    <div className="qty-control">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => updateQty(item.id, -1)}
                        className="qty-btn"
                        aria-label={`Decrease quantity of ${item.name}`}
                      >
                        -
                      </button>
                      <span className="qty-val">{item.qty}</span>
                      <button
                        type="button"
                        disabled={
                          isBusy ||
                          (typeof item.maxQuantity === "number" && item.qty >= item.maxQuantity)
                        }
                        onClick={() => updateQty(item.id, 1)}
                        className="qty-btn"
                        aria-label={`Increase quantity of ${item.name}`}
                      >
                        +
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      className="cart-remove-btn"
                      aria-label={`Remove ${item.name}`}
                    >
                      <Trash size={15} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Indian Pincode Checker */}
            <div className="drawer-pincode">
              <div className="pincode-header">
                <Truck size={15} />
                <span>Check Indian PIN Code Delivery</span>
              </div>
              <form onSubmit={handleCheckPincode} className="pincode-form">
                <input
                  type="text"
                  maxLength={6}
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))}
                  placeholder="Enter 6-digit PIN"
                  aria-label="6-digit Indian PIN code"
                  className="pincode-input"
                />
                <button type="submit" disabled={pinBusy} className="pincode-submit">
                  {pinBusy ? "..." : "Check"}
                </button>
              </form>
              {pinResult && (
                <p className={`pincode-result ${pinResult.ok ? "" : "err"}`}>
                  {pinResult.msg}
                </p>
              )}
            </div>

            {/* Discount Codes (Shopify-verified only) */}
            <div className="drawer-promo">
              {promoCode ? (
                <div className="promo-applied">
                  <div className="promo-badge">
                    <span>
                      Discount <strong>{promoCode}</strong> applied via Shopify
                    </span>
                    <button
                      type="button"
                      onClick={() => removePromo()}
                      className="promo-remove"
                      aria-label="Remove discount code"
                    >
                      ×
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleApplyPromo} className="promo-form">
                  <input
                    type="text"
                    value={inputCode}
                    onChange={(e) => setInputCode(e.target.value)}
                    placeholder="Shopify Discount Code"
                    aria-label="Shopify discount code"
                    className="promo-input"
                  />
                  <button type="submit" className="promo-submit">
                    Apply
                  </button>
                </form>
              )}
              {promoError && <p className="promo-error">{promoError}</p>}
            </div>

            {/* Summary */}
            <div className="drawer-summary">
              <div className="summary-row">
                <span>Subtotal ({currencyCode})</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <div className="summary-row">
                <span>Shipping</span>
                <span>Calculated at checkout</span>
              </div>
              <div className="summary-row">
                <span>Taxes</span>
                <span>{taxAmount !== null ? formatPrice(taxAmount) : "Calculated at checkout"}</span>
              </div>
              <div className="summary-total-row">
                <span>Estimated Total</span>
                <span className="summary-total-val">{formatPrice(total)}</span>
              </div>
            </div>

            <div className="drawer-footer">
              <Link
                href="/checkout"
                onClick={closeCart}
                className="btn btn-maroon btn-lg checkout-btn"
              >
                <span>Proceed to Checkout</span>
                <span className="btn-dot">
                  <ArrowR size={16} />
                </span>
              </Link>
              <div className="drawer-trust-badges">
                <span className="trust-item">
                  <Shield size={14} /> HTTPS Encrypted Session
                </span>
                <span className="trust-item">Shopify Checkout Handoff</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

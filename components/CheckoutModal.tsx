"use client";
import Link from "next/link";
import { useBag } from "./store";
import { Close, ArrowR, Shield } from "./Icons";

/**
 * Lightweight Quick-Checkout Gateway Modal redirecting cleanly to the full /checkout view
 * or directly to Shopify checkoutUrl when already initialized. No simulated payment placement.
 */
export default function CheckoutModal() {
  const { isCheckoutOpen, closeCheckout, items, total, formatPrice, checkoutUrl, shopifyConfigured } =
    useBag();

  if (!isCheckoutOpen) return null;

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Proceed to Checkout"
      onClick={closeCheckout}
    >
      <div className="modal-container checkout-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title-group">
            <span className="eyebrow">NEIYALI · CHECKOUT</span>
            <h3 className="modal-title">Review Bag &amp; Continue</h3>
          </div>
          <button
            type="button"
            className="modal-close"
            onClick={closeCheckout}
            aria-label="Close modal"
          >
            <Close size={20} />
          </button>
        </div>

        <div className="modal-form">
          <div className="checkout-review-summary">
            <div className="review-row">
              <span>Items Selected:</span>
              <span>{items.length}</span>
            </div>
            <div className="review-row">
              <span>Commerce Engine:</span>
              <span>
                {shopifyConfigured ? "Shopify Headless Live" : "Staging Specimen Mode"}
              </span>
            </div>
            <div className="review-row total">
              <span>Estimated Subtotal:</span>
              <span className="gold-text">{formatPrice(total)}</span>
            </div>
          </div>

          <p style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "13.5px", color: "var(--muted)", lineHeight: 1.6 }}>
            <Shield size={15} />
            <span>Complete your shipping details and payment provider selection on our dedicated checkout page.</span>
          </p>

          <div className="modal-actions">
            <button type="button" onClick={closeCheckout} className="btn-cancel">
              Back to Store
            </button>
            {checkoutUrl ? (
              <a href={checkoutUrl} className="btn btn-maroon btn-lg">
                <span>Shopify Checkout</span>
                <span className="btn-dot">
                  <ArrowR size={16} />
                </span>
              </a>
            ) : (
              <Link href="/checkout" onClick={closeCheckout} className="btn btn-maroon btn-lg">
                <span>Open Full Checkout</span>
                <span className="btn-dot">
                  <ArrowR size={16} />
                </span>
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

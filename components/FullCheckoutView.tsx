"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useBag } from "@/components/store";
import { AlertCircle, ArrowR, Check, Shield, Truck } from "@/components/Icons";

interface RazorpayWindow extends Window {
  Razorpay?: new (options: Record<string, unknown>) => {
    on: (event: string, cb: (res: { error?: { description?: string } }) => void) => void;
    open: () => void;
  };
}

function loadRazorpayCheckoutScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === "undefined") {
      resolve(false);
      return;
    }
    const w = window as RazorpayWindow;
    if (w.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(Boolean((window as RazorpayWindow).Razorpay));
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function FullCheckoutView() {
  const {
    items,
    subtotal,
    taxAmount,
    total,
    shopifyConfigured,
    razorpayConfigured,
    countryCode,
    currencyCode,
    promoCode,
    promoError,
    applyPromo,
    removePromo,
    clearBag,
    formatPrice,
    triggerToast,
  } = useBag();

  const [step, setStep] = useState<"details" | "payment">("details");
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    address: "",
    city: "",
    state: "",
    postalCode: "",
    country: countryCode || "IN",
    giftPackaging: true,
    note: "",
  });
  const [paymentMode, setPaymentMode] = useState<"shopify" | "razorpay">("shopify");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [inquirySubmitted, setInquirySubmitted] = useState(false);
  const [discountInput, setDiscountInput] = useState("");
  const [verifiedOrder, setVerifiedOrder] = useState<{
    shopifyOrderName?: string;
    shopifyOrderNumber?: number;
    paymentId: string;
    email: string;
  } | null>(null);

  useEffect(() => {
    setFormData((prev) => ({ ...prev, country: countryCode || "IN" }));
  }, [countryCode]);

  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    if (sp.get("cancelled") === "1" || sp.get("checkout") === "cancelled") {
      setErrorMsg("Your previous checkout session was cancelled. No charge was completed.");
    } else if (sp.get("failed") === "1") {
      setErrorMsg("The payment provider reported a failed transaction. You may safely retry.");
    }
  }, []);

  if (verifiedOrder) {
    return (
      <div className="full-checkout-container">
        <header className="checkout-page-header">
          <span className="eyebrow">NEIYALI · VERIFIED ORDER CONFIRMATION</span>
          <h1>Order Confirmed</h1>
        </header>
        <div className="confirmed-dispatch-card" role="status">
          <strong>
            Shopify Order{" "}
            {verifiedOrder.shopifyOrderName || `#${verifiedOrder.shopifyOrderNumber}`} Verified
          </strong>
          <span>Razorpay Payment ID: {verifiedOrder.paymentId}</span>
          <span>A confirmation receipt has been dispatched to {verifiedOrder.email}.</span>
          <div className="checkout-btn-row" style={{ marginTop: "14px" }}>
            <Link href="/account" className="btn btn-maroon btn-sm">
              View Account &amp; Order History
            </Link>
            <Link href="/shop" className="btn btn-white btn-sm">
              Continue Exploring
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="checkout-empty-state">
        <h1>Your Bag is Empty</h1>
        <p>Select textiles from the catalog before proceeding to checkout.</p>
        <Link href="/shop" className="btn btn-maroon btn-lg">
          <span>Browse Catalog</span>
          <span className="btn-dot">
            <ArrowR size={15} />
          </span>
        </Link>
      </div>
    );
  }

  const handleContinue = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (
      !formData.name.trim() ||
      !formData.email.trim() ||
      !formData.phone.trim() ||
      !formData.address.trim() ||
      !formData.city.trim() ||
      !formData.postalCode.trim()
    ) {
      setErrorMsg("Please fill out all required patron and delivery address fields.");
      return;
    }
    setStep("payment");
  };

  const handleShopifyHostedCheckout = async () => {
    setBusy(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          address: formData.address,
          city: formData.city,
          state: formData.state,
          postalCode: formData.postalCode,
          countryCode: formData.country,
          giftPackaging: formData.giftPackaging,
          note: formData.note,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.checkoutUrl) {
        setErrorMsg(data.message || data.error || "Unable to launch checkout.");
        return;
      }
      window.location.href = data.checkoutUrl;
    } catch {
      setErrorMsg("Network error connecting to checkout server.");
    } finally {
      setBusy(false);
    }
  };

  const handleRazorpayCheckout = async () => {
    if (currencyCode !== "INR") {
      setErrorMsg(
        "Razorpay Direct Gateway accepts INR carts only. Select Shopify Hosted Checkout for international currencies."
      );
      return;
    }

    setBusy(true);
    setErrorMsg(null);

    try {
      const idemKey = `ney_${formData.email}_${Math.round(total * 100)}`;
      const orderRes = await fetch("/api/payments/razorpay/order", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Idempotency-Key": idemKey,
        },
        body: JSON.stringify({
          customerName: formData.name,
          email: formData.email,
        }),
      });
      const orderData = await orderRes.json();
      if (!orderRes.ok || !orderData.order?.id || !orderData.keyId) {
        setErrorMsg(orderData.message || orderData.error || "Unable to create Razorpay order.");
        setBusy(false);
        return;
      }

      const loaded = await loadRazorpayCheckoutScript();
      const RazorpayCtor = (window as RazorpayWindow).Razorpay;
      if (!loaded || !RazorpayCtor) {
        setErrorMsg("Could not load Razorpay Checkout SDK cleanly. Please retry or use Shopify Checkout.");
        setBusy(false);
        return;
      }

      const rzp = new RazorpayCtor({
        key: orderData.keyId,
        amount: orderData.order.amount,
        currency: orderData.order.currency,
        name: "NEIYALI Silk Atelier",
        description: `NEIYALI Order (${items.length} ${items.length === 1 ? "item" : "items"})`,
        order_id: orderData.order.id,
        prefill: {
          name: formData.name,
          email: formData.email,
          contact: formData.phone,
        },
        theme: { color: "#541B23" },
        modal: {
          ondismiss: () => {
            setBusy(false);
            setErrorMsg("Payment window dismissed before completion. No funds were captured.");
          },
        },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          try {
            const verifyRes = await fetch("/api/payments/razorpay/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                ...response,
                shipping: formData,
              }),
            });
            const verifyData = await verifyRes.json();
            if (!verifyRes.ok || !verifyData.verified || !verifyData.orderSynced) {
              setErrorMsg(
                verifyData.error || "Payment verification or Shopify order sync failed. No order confirmed."
              );
              setBusy(false);
              return;
            }
            clearBag();
            setVerifiedOrder({
              shopifyOrderName: verifyData.shopifyOrderName,
              shopifyOrderNumber: verifyData.shopifyOrderNumber,
              paymentId: verifyData.paymentId,
              email: formData.email,
            });
            triggerToast("Payment verified and order created.");
          } catch {
            setErrorMsg("Network error while verifying payment signature with server.");
          } finally {
            setBusy(false);
          }
        },
      });

      rzp.on("payment.failed", (evt) => {
        setBusy(false);
        setErrorMsg(evt?.error?.description || "Payment was declined by your bank or UPI app.");
      });

      rzp.open();
    } catch {
      setErrorMsg("Unable to initiate Razorpay payment flow.");
      setBusy(false);
    }
  };

  const handleConciergeInquiry = async () => {
    setBusy(true);
    setErrorMsg(null);
    try {
      const itemsSummary = items
        .map((i) => `${i.name} (${i.qty}x ${formatPrice(i.price, i.currencyCode)})`)
        .join("; ");
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "order_inquiry",
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          subject: "Order / Stock Inquiry from Checkout",
          itemsSummary,
          message: `Delivery Address: ${formData.address}, ${formData.city}, ${formData.state} ${formData.postalCode} (${formData.country}). Notes: ${formData.note}`,
        }),
      });
      const data = await res.json();
      if (res.ok && data.delivered) {
        setInquirySubmitted(true);
        triggerToast("Inquiry delivered to atelier desk.");
      } else {
        setErrorMsg(
          data.message ||
            "Automated inquiry email delivery is not configured yet in this environment. No payment or reservation has been processed."
        );
      }
    } catch {
      setErrorMsg("Unable to submit inquiry.");
    } finally {
      setBusy(false);
    }
  };

  const handleApplyDiscount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!discountInput.trim()) return;
    const ok = await applyPromo(discountInput);
    if (ok) setDiscountInput("");
  };

  const readyToPay =
    paymentMode === "shopify" ? shopifyConfigured : shopifyConfigured && razorpayConfigured;

  return (
    <div className="full-checkout-container">
      <header className="checkout-page-header">
        <span className="eyebrow">NEIYALI · SECURE CHECKOUT</span>
        <h1>Checkout &amp; Payment</h1>
      </header>

      {!shopifyConfigured && (
        <div className="checkout-staging-alert" role="alert">
          <AlertCircle size={20} />
          <div>
            <strong>Payment Provider &amp; Shopify Storefront Not Configured</strong>
            <p>
              This storefront is running in local/staging mode without live Shopify Admin or Razorpay credentials in <code>.env.local</code>. Simulated purchases are intentionally disabled—no payment will be charged and no order number will be faked.
            </p>
          </div>
        </div>
      )}

      <div className="checkout-progress-bar">
        <div className={`checkout-step-pill ${step === "details" ? "active" : "done"}`}>
          <span className="step-num">1</span>
          <span>Shipping Coordinates</span>
        </div>
        <div className="checkout-step-divider" />
        <div className={`checkout-step-pill ${step === "payment" ? "active" : ""}`}>
          <span className="step-num">2</span>
          <span>Payment Handoff</span>
        </div>
      </div>

      <div className="full-checkout-grid">
        <div className="checkout-form-column">
          {step === "details" ? (
            <form onSubmit={handleContinue} className="checkout-main-form">
              <h3 className="form-section-title">1. Patron &amp; Delivery Coordinates</h3>

              {errorMsg && (
                <div className="checkout-error-box" role="alert">
                  {errorMsg}
                </div>
              )}

              <div className="form-row-2">
                <div className="form-field">
                  <label htmlFor="chk-name">Full Name *</label>
                  <input
                    id="chk-name"
                    required
                    type="text"
                    placeholder="Full recipient name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="chk-phone">Phone / WhatsApp *</label>
                  <input
                    id="chk-phone"
                    required
                    type="tel"
                    placeholder="+91 ..."
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-field">
                <label htmlFor="chk-email">Email Address *</label>
                <input
                  id="chk-email"
                  required
                  type="email"
                  placeholder="patron@example.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>

              <div className="form-field">
                <label htmlFor="chk-addr">Street Address *</label>
                <textarea
                  id="chk-addr"
                  required
                  rows={3}
                  placeholder="House / Flat no., Street, Locality"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                />
              </div>

              <div className="form-row-3">
                <div className="form-field">
                  <label htmlFor="chk-city">City *</label>
                  <input
                    id="chk-city"
                    required
                    type="text"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="chk-state">State / Region</label>
                  <input
                    id="chk-state"
                    type="text"
                    value={formData.state}
                    onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="chk-pin">PIN / Postal Code *</label>
                  <input
                    id="chk-pin"
                    required
                    type="text"
                    maxLength={12}
                    value={formData.postalCode}
                    onChange={(e) => setFormData({ ...formData, postalCode: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-field">
                <label htmlFor="chk-note">Tailoring or Gift Note (Optional)</label>
                <input
                  id="chk-note"
                  type="text"
                  placeholder="Optional sizing note or message"
                  value={formData.note}
                  onChange={(e) => setFormData({ ...formData, note: e.target.value })}
                />
              </div>

              <div className="packaging-preference">
                <label className="checkbox-row">
                  <input
                    type="checkbox"
                    checked={formData.giftPackaging}
                    onChange={(e) =>
                      setFormData({ ...formData, giftPackaging: e.target.checked })
                    }
                  />
                  <span>Request breathable unbleached muslin wrap presentation</span>
                </label>
              </div>

              <div className="checkout-btn-row">
                <button type="submit" className="btn btn-maroon btn-lg">
                  <span>Continue to Payment Review</span>
                  <span className="btn-dot">
                    <ArrowR size={16} />
                  </span>
                </button>
              </div>
            </form>
          ) : (
            <div className="checkout-main-form">
              <h3 className="form-section-title">2. Verified Payment Provider Handoff</h3>

              {errorMsg && (
                <div className="checkout-error-box" role="alert">
                  {errorMsg}
                </div>
              )}

              <div className="payment-cards-stack">
                <label
                  className={`payment-method-tile ${paymentMode === "shopify" ? "selected" : ""}`}
                >
                  <input
                    type="radio"
                    name="paymode"
                    checked={paymentMode === "shopify"}
                    onChange={() => {
                      setPaymentMode("shopify");
                      setErrorMsg(null);
                    }}
                  />
                  <div className="tile-content">
                    <div className="tile-header">
                      <strong>Shopify Hosted Checkout (India &amp; International)</strong>
                      <span className="popular-badge">PCI-DSS LEVEL 1</span>
                    </div>
                    <p>
                      Supports UPI, RuPay, domestic NetBanking, and International Visa / Mastercard / Amex configured in Shopify Admin. Raw card data never touches this server.
                    </p>
                  </div>
                </label>

                <label
                  className={`payment-method-tile ${paymentMode === "razorpay" ? "selected" : ""}`}
                >
                  <input
                    type="radio"
                    name="paymode"
                    checked={paymentMode === "razorpay"}
                    onChange={() => {
                      setPaymentMode("razorpay");
                      setErrorMsg(null);
                    }}
                  />
                  <div className="tile-content">
                    <div className="tile-header">
                      <strong>Razorpay Direct Gateway (INR Domestic)</strong>
                    </div>
                    <p>
                      Server-signed Razorpay Order + HMAC SHA-256 + Shopify Admin Order Sync when Razorpay &amp; Shopify Admin API tokens are enabled.
                    </p>
                  </div>
                </label>
              </div>

              {readyToPay ? (
                <div className="checkout-btn-row">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => setStep("details")}
                    className="btn btn-white"
                  >
                    ← Edit Address
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={
                      paymentMode === "shopify"
                        ? handleShopifyHostedCheckout
                        : handleRazorpayCheckout
                    }
                    className="btn btn-maroon btn-lg"
                  >
                    <span>
                      {busy
                        ? "Preparing Encrypted Session…"
                        : paymentMode === "shopify"
                          ? `Proceed to Shopify Checkout · ${formatPrice(total)}`
                          : `Pay via Razorpay · ${formatPrice(total)}`}
                    </span>
                    <span className="btn-dot">
                      <Check size={16} />
                    </span>
                  </button>
                </div>
              ) : inquirySubmitted ? (
                <div className="confirmed-dispatch-card" role="status">
                  <strong>Order Inquiry Transmitted</strong>
                  <span>
                    The atelier desk has received your cart selection for {formData.email}. Payment links are sent only after live Shopify / payment configuration.
                  </span>
                </div>
              ) : (
                <div className="checkout-config-fallback">
                  <h4>Setup Required Before Live Card / UPI Capture</h4>
                  <p>
                    {paymentMode === "razorpay" && shopifyConfigured && !razorpayConfigured
                      ? "Direct Razorpay checkout is pending merchant payment and Shopify Admin API credentials on the server. Switch to Shopify Hosted Checkout above or finish configuration."
                      : "Shopify Storefront credentials await store configuration in server environment settings (see OWNER_ACTIONS.md) to activate live checkout URLs."}
                  </p>
                  <div className="checkout-btn-row">
                    <button
                      type="button"
                      onClick={() => setStep("details")}
                      className="btn btn-white"
                    >
                      ← Back
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={handleConciergeInquiry}
                      className="btn btn-maroon"
                    >
                      {busy ? "Submitting…" : "Send Inquiry Instead of Paying"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Order Ledger Summary + Discount Input */}
        <aside className="checkout-summary-column" aria-label="Order summary">
          <div className="summary-box">
            <h3>Order Summary ({items.length} {items.length === 1 ? "line" : "lines"})</h3>
            <div className="summary-items-list">
              {items.map((item) => (
                <div key={item.id} className="summary-item-row">
                  <div
                    className="item-swatch-thumb"
                    style={{ background: item.color || "#541B23" }}
                  >
                    <span>❖</span>
                  </div>
                  <div className="item-meta">
                    <strong>{item.name}</strong>
                    <span>
                      Qty: {item.qty} {item.size ? `· ${item.size}` : ""}
                    </span>
                  </div>
                  <span className="item-price">
                    {formatPrice(item.price * item.qty, item.currencyCode)}
                  </span>
                </div>
              ))}
            </div>

            <div className="drawer-promo" style={{ padding: "8px 0 0" }}>
              {promoCode ? (
                <div className="promo-applied">
                  <div className="promo-badge">
                    <span>
                      Discount <strong>{promoCode}</strong> applied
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
                <form onSubmit={handleApplyDiscount} className="promo-form">
                  <input
                    type="text"
                    value={discountInput}
                    onChange={(e) => setDiscountInput(e.target.value)}
                    placeholder="Shopify Discount Code"
                    aria-label="Discount code"
                    className="promo-input"
                  />
                  <button type="submit" className="promo-submit">
                    Apply
                  </button>
                </form>
              )}
              {promoError && <p className="promo-error">{promoError}</p>}
            </div>

            <div className="summary-lines">
              <div className="summary-line">
                <span>Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <div className="summary-line">
                <span>Shipping</span>
                <span>Calculated at Shopify Checkout</span>
              </div>
              <div className="summary-line">
                <span>Taxes &amp; Duties</span>
                <span>{taxAmount !== null ? formatPrice(taxAmount) : "Calculated at checkout"}</span>
              </div>
              <div className="summary-total-line">
                <span>Estimated Total</span>
                <strong>{formatPrice(total)}</strong>
              </div>
            </div>

            <div className="summary-trust-footer">
              <div className="trust-badge-row">
                <Shield size={16} />
                <span>Zero raw card storage on this server</span>
              </div>
              <div className="trust-badge-row">
                <Truck size={16} />
                <span>Domestic &amp; international options priced transparently</span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useBag } from "@/components/store";
import { formatMoney } from "@/lib/currency";
import type { ShopifyCustomerProfile } from "@/types/shopify";
import { ArrowR, Heart, Shield, Sparkles, Trash, User } from "@/components/Icons";

export default function AccountView() {
  const { liked, triggerToast } = useBag();
  const [loading, setLoading] = useState(true);
  const [configured, setConfigured] = useState(false);
  const [customer, setCustomer] = useState<ShopifyCustomerProfile | null>(null);
  const [authMode, setAuthMode] = useState<"login" | "register" | "recover">("login");
  const [activePanel, setActivePanel] = useState<"orders" | "addresses" | "profile">("orders");

  // Guest auth fields
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Authenticated profile fields
  const [profFirst, setProfFirst] = useState("");
  const [profLast, setProfLast] = useState("");
  const [profPhone, setProfPhone] = useState("");
  const [profMarketing, setProfMarketing] = useState(false);

  // New address form fields
  const [showAddAddress, setShowAddAddress] = useState(false);
  const [newAddr, setNewAddr] = useState({
    firstName: "",
    lastName: "",
    address1: "",
    city: "",
    province: "",
    zip: "",
    country: "India",
    phone: "",
    makeDefault: true,
  });

  const loadSession = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/auth/session");
      const data = await res.json();
      setConfigured(Boolean(data.configured));
      if (data.authenticated && data.customer) {
        setCustomer(data.customer);
        setProfFirst(data.customer.firstName || "");
        setProfLast(data.customer.lastName || "");
        setProfPhone(data.customer.phone || "");
        setProfMarketing(Boolean(data.customer.acceptsMarketing));
      } else {
        setCustomer(null);
      }
    } catch {
      setCustomer(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSession();
  }, []);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);
    setInfoMsg(null);

    try {
      if (authMode === "recover") {
        const res = await fetch("/api/auth/recover", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        });
        const data = await res.json();
        if (!res.ok) {
          setErrorMsg(data.error || "Unable to request password recovery.");
          return;
        }
        setInfoMsg(data.message);
        return;
      }

      const endpoint = authMode === "login" ? "/api/auth/login" : "/api/auth/register";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, firstName, lastName }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Authentication failed.");
        return;
      }
      triggerToast(authMode === "login" ? "Signed in to NEIYALI." : "Patron account created.");
      await loadSession();
    } catch {
      setErrorMsg("Unable to contact authentication server.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignOut = async () => {
    await fetch("/api/auth/session", { method: "DELETE" });
    setCustomer(null);
    triggerToast("Signed out.");
  };

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);
    setInfoMsg(null);
    try {
      const res = await fetch("/api/auth/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: profFirst,
          lastName: profLast,
          phone: profPhone,
          acceptsMarketing: profMarketing,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Profile update failed.");
        return;
      }
      setInfoMsg("Patron details updated in Shopify.");
      await loadSession();
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/auth/addresses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newAddr),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Failed to save address.");
        return;
      }
      setShowAddAddress(false);
      setNewAddr({
        firstName: "",
        lastName: "",
        address1: "",
        city: "",
        province: "",
        zip: "",
        country: "India",
        phone: "",
        makeDefault: false,
      });
      triggerToast("Address added.");
      await loadSession();
    } finally {
      setSubmitting(false);
    }
  };

  const handleSetDefaultAddress = async (id: string) => {
    const res = await fetch("/api/auth/addresses", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, setDefaultOnly: true }),
    });
    if (res.ok) {
      triggerToast("Default shipping address updated.");
      await loadSession();
    }
  };

  const handleDeleteAddress = async (id: string) => {
    const res = await fetch(`/api/auth/addresses?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      triggerToast("Address removed.");
      await loadSession();
    }
  };

  const addresses = customer?.addresses?.edges?.map((e) => e.node) || [];

  return (
    <div className="account-container">
      <div className="account-hero-card">
        <div className="account-avatar">
          <User size={28} />
        </div>
        <div className="account-hero-info">
          <div className="patron-tier-badge">
            <Sparkles size={13} />
            <span>NEIYALI PATRON PORTAL</span>
          </div>
          <h1 className="account-name">
            {customer
              ? `${customer.firstName || ""} ${customer.lastName || ""}`.trim() || customer.email
              : "Account & Saved Heirlooms"}
          </h1>
          <p className="account-meta">
            {customer
              ? `${customer.email}${customer.phone ? ` · ${customer.phone}` : ""}`
              : "Manage verified Shopify orders, delivery coordinates, password reset, and saved wishlist items."}
          </p>
        </div>
        {customer && (
          <button type="button" onClick={handleSignOut} className="btn btn-white btn-sm">
            Sign Out
          </button>
        )}
      </div>

      {loading ? (
        <p className="search-status">Verifying session…</p>
      ) : customer ? (
        <div className="account-authenticated-grid">
          <section className="orders-panel">
            <div className="auth-mode-tabs" style={{ marginBottom: "18px" }}>
              <button
                type="button"
                className={`account-tab-btn ${activePanel === "orders" ? "active" : ""}`}
                onClick={() => setActivePanel("orders")}
              >
                Orders ({customer.orders.edges.length})
              </button>
              <button
                type="button"
                className={`account-tab-btn ${activePanel === "addresses" ? "active" : ""}`}
                onClick={() => setActivePanel("addresses")}
              >
                Addresses ({addresses.length})
              </button>
              <button
                type="button"
                className={`account-tab-btn ${activePanel === "profile" ? "active" : ""}`}
                onClick={() => setActivePanel("profile")}
              >
                Profile Settings
              </button>
            </div>

            {errorMsg && <div className="checkout-error-box">{errorMsg}</div>}
            {infoMsg && <div className="confirmed-dispatch-card">{infoMsg}</div>}

            {activePanel === "orders" && (
              <>
                {customer.orders.edges.length === 0 ? (
                  <div className="account-empty-state">
                    <p>You have not placed any Shopify orders under this account yet.</p>
                    <Link href="/shop" className="btn btn-maroon btn-sm">
                      <span>Browse Collection</span>
                    </Link>
                  </div>
                ) : (
                  customer.orders.edges.map(({ node: ord }) => (
                    <div key={ord.id} className="order-history-card">
                      <div className="order-history-header">
                        <div>
                          <span className="order-ref">
                            Order <strong>#{ord.orderNumber}</strong>
                          </span>
                          <span className="order-date">
                            {new Date(ord.processedAt).toLocaleDateString("en-IN", {
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                            })}
                          </span>
                        </div>
                        <span className="order-status-badge">{ord.fulfillmentStatus}</span>
                      </div>

                      <div className="order-history-body">
                        <ul>
                          {ord.lineItems.edges.map(({ node: li }, idx) => (
                            <li key={idx}>
                              {li.quantity} × {li.title}
                              {li.variant?.title && li.variant.title !== "Default Title"
                                ? ` (${li.variant.title})`
                                : ""}
                            </li>
                          ))}
                        </ul>

                        {ord.shippingAddress && (
                          <p className="account-meta" style={{ marginTop: "8px" }}>
                            Ship to: {ord.shippingAddress.address1}, {ord.shippingAddress.city},{" "}
                            {ord.shippingAddress.province} {ord.shippingAddress.zip},{" "}
                            {ord.shippingAddress.country}
                          </p>
                        )}

                        {ord.successfulFulfillments &&
                          ord.successfulFulfillments.some((f) => (f.trackingInfo?.length || 0) > 0) && (
                            <div style={{ marginTop: "8px", fontSize: "13px" }}>
                              {ord.successfulFulfillments.map((f, fIdx) =>
                                f.trackingInfo?.map((t, tIdx) => (
                                  <div key={`${fIdx}-${tIdx}`}>
                                    <span>
                                      {f.trackingCompany || "Carrier"} Tracking:{" "}
                                      <strong>{t.number}</strong>
                                    </span>{" "}
                                    {t.url && (
                                      <a
                                        href={t.url}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-link"
                                      >
                                        Track Shipment →
                                      </a>
                                    )}
                                  </div>
                                ))
                              )}
                            </div>
                          )}

                        <div className="order-price-line">
                          <span>Status: {ord.financialStatus}</span>
                          <strong>
                            {formatMoney(ord.totalPrice.amount, ord.totalPrice.currencyCode)}
                          </strong>
                        </div>
                      </div>

                      {ord.statusUrl && (
                        <div className="order-history-footer">
                          <a
                            href={ord.statusUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="order-track-link"
                          >
                            View Official Shopify Order Status →
                          </a>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </>
            )}

            {activePanel === "addresses" && (
              <div className="checkout-main-form">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <h3>Saved Shipping Coordinates</h3>
                  <button
                    type="button"
                    onClick={() => setShowAddAddress((v) => !v)}
                    className="btn btn-white btn-sm"
                  >
                    {showAddAddress ? "Cancel" : "+ Add New Address"}
                  </button>
                </div>

                {showAddAddress && (
                  <form onSubmit={handleAddAddress} className="account-auth-form">
                    <div className="form-row-2">
                      <div className="form-field">
                        <label htmlFor="na-fn">First Name</label>
                        <input
                          id="na-fn"
                          type="text"
                          value={newAddr.firstName}
                          onChange={(e) => setNewAddr({ ...newAddr, firstName: e.target.value })}
                        />
                      </div>
                      <div className="form-field">
                        <label htmlFor="na-ln">Last Name</label>
                        <input
                          id="na-ln"
                          type="text"
                          value={newAddr.lastName}
                          onChange={(e) => setNewAddr({ ...newAddr, lastName: e.target.value })}
                        />
                      </div>
                    </div>
                    <div className="form-field">
                      <label htmlFor="na-addr1">Street Address *</label>
                      <input
                        id="na-addr1"
                        type="text"
                        required
                        value={newAddr.address1}
                        onChange={(e) => setNewAddr({ ...newAddr, address1: e.target.value })}
                      />
                    </div>
                    <div className="form-row-3">
                      <div className="form-field">
                        <label htmlFor="na-city">City *</label>
                        <input
                          id="na-city"
                          type="text"
                          required
                          value={newAddr.city}
                          onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })}
                        />
                      </div>
                      <div className="form-field">
                        <label htmlFor="na-prov">State / Province</label>
                        <input
                          id="na-prov"
                          type="text"
                          value={newAddr.province}
                          onChange={(e) => setNewAddr({ ...newAddr, province: e.target.value })}
                        />
                      </div>
                      <div className="form-field">
                        <label htmlFor="na-zip">PIN / ZIP *</label>
                        <input
                          id="na-zip"
                          type="text"
                          required
                          value={newAddr.zip}
                          onChange={(e) => setNewAddr({ ...newAddr, zip: e.target.value })}
                        />
                      </div>
                    </div>
                    <div className="form-row-2">
                      <div className="form-field">
                        <label htmlFor="na-country">Country *</label>
                        <input
                          id="na-country"
                          type="text"
                          required
                          value={newAddr.country}
                          onChange={(e) => setNewAddr({ ...newAddr, country: e.target.value })}
                        />
                      </div>
                      <div className="form-field">
                        <label htmlFor="na-phone">Phone</label>
                        <input
                          id="na-phone"
                          type="tel"
                          value={newAddr.phone}
                          onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })}
                        />
                      </div>
                    </div>
                    <label className="checkbox-row">
                      <input
                        type="checkbox"
                        checked={newAddr.makeDefault}
                        onChange={(e) => setNewAddr({ ...newAddr, makeDefault: e.target.checked })}
                      />
                      <span>Set as default shipping address</span>
                    </label>
                    <button type="submit" disabled={submitting} className="btn btn-maroon btn-sm">
                      Save Address
                    </button>
                  </form>
                )}

                {addresses.length === 0 ? (
                  <p className="account-meta">No addresses saved under this Shopify account yet.</p>
                ) : (
                  addresses.map((addr) => {
                    const isDef = customer.defaultAddress?.id === addr.id;
                    return (
                      <div key={addr.id} className={`address-card ${isDef ? "default" : ""}`}>
                        {isDef && <span className="address-type-badge">Default Shipping Address</span>}
                        <p>
                          {(addr.firstName || addr.lastName) && (
                            <>
                              <strong>
                                {addr.firstName} {addr.lastName}
                              </strong>
                              <br />
                            </>
                          )}
                          {addr.address1}
                          <br />
                          {addr.city}, {addr.province} {addr.zip}
                          <br />
                          {addr.country}
                        </p>
                        <div style={{ display: "flex", gap: "10px", marginTop: "10px" }}>
                          {!isDef && (
                            <button
                              type="button"
                              onClick={() => handleSetDefaultAddress(addr.id)}
                              className="btn btn-white btn-sm"
                            >
                              Make Default
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleDeleteAddress(addr.id)}
                            className="cart-remove-btn"
                            aria-label="Delete saved address"
                          >
                            <Trash size={14} />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}

            {activePanel === "profile" && (
              <form onSubmit={handleProfileSave} className="checkout-main-form">
                <h3>Edit Patron Profile</h3>
                <div className="form-row-2">
                  <div className="form-field">
                    <label htmlFor="pf-fn">First Name</label>
                    <input
                      id="pf-fn"
                      type="text"
                      value={profFirst}
                      onChange={(e) => setProfFirst(e.target.value)}
                    />
                  </div>
                  <div className="form-field">
                    <label htmlFor="pf-ln">Last Name</label>
                    <input
                      id="pf-ln"
                      type="text"
                      value={profLast}
                      onChange={(e) => setProfLast(e.target.value)}
                    />
                  </div>
                </div>
                <div className="form-field">
                  <label htmlFor="pf-ph">Telephone</label>
                  <input
                    id="pf-ph"
                    type="tel"
                    placeholder="+91 ..."
                    value={profPhone}
                    onChange={(e) => setProfPhone(e.target.value)}
                  />
                </div>
                <label className="checkbox-row">
                  <input
                    type="checkbox"
                    checked={profMarketing}
                    onChange={(e) => setProfMarketing(e.target.checked)}
                  />
                  <span>Receive editorial collection correspondence via email</span>
                </label>
                <button type="submit" disabled={submitting} className="btn btn-maroon btn-sm">
                  {submitting ? "Updating…" : "Update Shopify Profile"}
                </button>
              </form>
            )}
          </section>

          <div className="summary-box">
            <div className="wishlist-summary-head">
              <Heart size={18} />
              <h3>Saved Wishlist ({liked.size})</h3>
            </div>
            {liked.size === 0 ? (
              <p className="account-meta">
                Pieces you heart while browsing are saved in your browser.
              </p>
            ) : (
              <ul className="saved-handles-list">
                {Array.from(liked).map((handle) => (
                  <li key={handle}>
                    <Link href={`/product/${handle}`}>{handle.replace(/-/g, " ")}</Link>
                  </li>
                ))}
              </ul>
            )}
            <Link href="/shop" className="btn btn-white btn-sm">
              Explore Catalog →
            </Link>
          </div>
        </div>
      ) : (
        <div className="account-guest-grid">
          <div className="checkout-main-form">
            <div className="auth-mode-tabs">
              <button
                type="button"
                className={`account-tab-btn ${authMode === "login" ? "active" : ""}`}
                onClick={() => {
                  setAuthMode("login");
                  setErrorMsg(null);
                  setInfoMsg(null);
                }}
              >
                Patron Sign In
              </button>
              <button
                type="button"
                className={`account-tab-btn ${authMode === "register" ? "active" : ""}`}
                onClick={() => {
                  setAuthMode("register");
                  setErrorMsg(null);
                  setInfoMsg(null);
                }}
              >
                Create Account
              </button>
              <button
                type="button"
                className={`account-tab-btn ${authMode === "recover" ? "active" : ""}`}
                onClick={() => {
                  setAuthMode("recover");
                  setErrorMsg(null);
                  setInfoMsg(null);
                }}
              >
                Reset Password
              </button>
            </div>

            {!configured && (
              <div className="checkout-staging-alert" role="note">
                <Shield size={18} />
                <div>
                  <strong>Shopify Customer Authentication Awaits Store Setup</strong>
                  <p>
                    Sign-in connects directly to Shopify Customer Accounts once{" "}
                    <code>NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN</code> and{" "}
                    <code>NEXT_PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN</code> are set.
                  </p>
                </div>
              </div>
            )}

            {errorMsg && (
              <div className="checkout-error-box" role="alert">
                {errorMsg}
              </div>
            )}
            {infoMsg && (
              <div className="confirmed-dispatch-card" role="status">
                <span>{infoMsg}</span>
              </div>
            )}

            <form onSubmit={handleAuthSubmit} className="account-auth-form">
              {authMode === "register" && (
                <div className="form-row-2">
                  <div className="form-field">
                    <label htmlFor="acc-fn">First Name</label>
                    <input
                      id="acc-fn"
                      type="text"
                      required
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                    />
                  </div>
                  <div className="form-field">
                    <label htmlFor="acc-ln">Last Name</label>
                    <input
                      id="acc-ln"
                      type="text"
                      required
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                    />
                  </div>
                </div>
              )}

              <div className="form-field">
                <label htmlFor="acc-email">Email Address</label>
                <input
                  id="acc-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="patron@example.com"
                />
              </div>

              {authMode !== "recover" && (
                <div className="form-field">
                  <label htmlFor="acc-pass">Password</label>
                  <input
                    id="acc-pass"
                    type="password"
                    required
                    minLength={authMode === "register" ? 8 : 5}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={submitting || !configured}
                className="btn btn-maroon btn-lg"
              >
                <span>
                  {submitting
                    ? "Processing…"
                    : authMode === "login"
                      ? "Sign In"
                      : authMode === "register"
                        ? "Create Patron Account"
                        : "Send Reset Link"}
                </span>
                <span className="btn-dot">
                  <ArrowR size={15} />
                </span>
              </button>
            </form>
          </div>

          <div className="summary-box">
            <div className="wishlist-summary-head">
              <Heart size={18} />
              <h3>Browser Saved Wishlist ({liked.size})</h3>
            </div>
            {liked.size === 0 ? (
              <p className="account-meta">
                Pieces you heart while browsing are saved locally in this browser.
              </p>
            ) : (
              <ul className="saved-handles-list">
                {Array.from(liked).map((handle) => (
                  <li key={handle}>
                    <Link href={`/product/${handle}`}>{handle.replace(/-/g, " ")}</Link>
                  </li>
                ))}
              </ul>
            )}
            <Link href="/shop" className="btn btn-white btn-sm">
              Explore Catalog →
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

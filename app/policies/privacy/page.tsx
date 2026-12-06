import type { Metadata } from "next";
import Link from "next/link";
import StoreShell from "@/components/StoreShell";
import { fetchShopifyPolicies } from "@/lib/shopify/client";
import { getBrandConfig } from "@/lib/config/brand-cms";
import { sanitizePolicyHtml } from "@/lib/security/validate";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How NEIYALI handles customer session cookies, cart persistence, and personal information.",
  alternates: { canonical: "/policies/privacy" },
};

export const dynamic = "force-dynamic";

export default async function PrivacyPolicyPage() {
  const [shop, brand] = await Promise.all([
    fetchShopifyPolicies(),
    Promise.resolve(getBrandConfig()),
  ]);
  const livePolicy = shop?.privacyPolicy?.body;

  return (
    <StoreShell>
      <main className="policy-page section">
        <span className="eyebrow">DATA PRIVACY</span>
        <h1>{shop?.privacyPolicy?.title || "Privacy Policy"}</h1>
        <p className="policy-date">
          {livePolicy ? "Synchronized from Shopify Store Admin" : "NEIYALI Privacy Notice"}
        </p>

        {livePolicy ? (
          <div
            className="policy-content"
            dangerouslySetInnerHTML={{ __html: sanitizePolicyHtml(livePolicy) }}
          />
        ) : (
          <div className="policy-content">
            <section>
              <h2>1. Information Collected</h2>
              <p>
                NEIYALI processes only the contact, shipping, and inquiry information you explicitly provide when creating a patron account, initiating Shopify checkout, or submitting a client inquiry.
              </p>
            </section>
            <section>
              <h2>2. Payment Data Isolation</h2>
              <p>
                Raw debit/credit card numbers, CVVs, and UPI credentials are NEVER collected or stored on NEIYALI application servers. Payment execution occurs exclusively on PCI-DSS compliant hosted endpoints (Shopify Checkout / Razorpay).
              </p>
            </section>
            <section>
              <h2>3. Cookies &amp; Local Preferences</h2>
              <p>
                HTTP-only cookies (`neiyali_cart_id`, `neiyali_customer_token`) maintain authenticated sessions and cart continuity. Browser storage preserves saved wishlists strictly on your device unless synced.
              </p>
            </section>
            <section>
              <h2>4. Privacy Contact</h2>
              <p>
                {brand.conciergeEmail
                  ? `Direct privacy inquiries to: ${brand.conciergeEmail}`
                  : "Privacy contact address publishes automatically once configured in CMS settings."}
              </p>
            </section>
          </div>
        )}

        <Link href="/shop" className="btn btn-maroon" style={{ marginTop: "32px" }}>
          <span>← Return to Shop</span>
        </Link>
      </main>
    </StoreShell>
  );
}

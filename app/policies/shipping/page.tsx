import type { Metadata } from "next";
import Link from "next/link";
import StoreShell from "@/components/StoreShell";
import { fetchShopifyPolicies } from "@/lib/shopify/client";
import { sanitizePolicyHtml } from "@/lib/security/validate";

export const metadata: Metadata = {
  title: "Shipping Policy",
  description: "Domestic Indian and international shipping calculation, dispatch workflow, and customs disclosures.",
  alternates: { canonical: "/policies/shipping" },
};

export const dynamic = "force-dynamic";

export default async function ShippingPolicyPage() {
  const shop = await fetchShopifyPolicies();
  const livePolicy = shop?.shippingPolicy?.body;

  return (
    <StoreShell>
      <main className="policy-page section">
        <span className="eyebrow">FULFILMENT &amp; LOGISTICS</span>
        <h1>{shop?.shippingPolicy?.title || "Shipping Policy"}</h1>
        <p className="policy-date">
          {livePolicy ? "Synchronized from Shopify Store Admin" : "NEIYALI Policy Framework"}
        </p>

        {livePolicy ? (
          <div
            className="policy-content"
            dangerouslySetInnerHTML={{ __html: sanitizePolicyHtml(livePolicy) }}
          />
        ) : (
          <div className="policy-content">
            <section>
              <h2>1. Domestic Indian Fulfilment</h2>
              <p>
                Applicable courier options (e.g., Shiprocket / Delhivery / partner carriers configured in Shopify Admin), insurance coverage, and final delivery rates are displayed transparently during checkout after entering your Indian delivery PIN code.
              </p>
            </section>
            <section>
              <h2>2. International Dispatch</h2>
              <p>
                When international markets are enabled in Shopify Markets, international courier charges calculate accurately per destination weight and country. Destination customs duties or import VAT, where levied by local authorities, remain the buyer’s responsibility unless stated otherwise at checkout.
              </p>
            </section>
            <section>
              <h2>3. Dispatch &amp; Tailoring Lead Times</h2>
              <p>
                Owner-configured handling times apply per SKU. Orders carrying optional custom blouse sizing notes may require additional tailoring days communicated upon confirmation.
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

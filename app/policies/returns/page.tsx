import type { Metadata } from "next";
import Link from "next/link";
import StoreShell from "@/components/StoreShell";
import { fetchShopifyPolicies } from "@/lib/shopify/client";
import { sanitizePolicyHtml } from "@/lib/security/validate";

export const metadata: Metadata = {
  title: "Return & Refund Policy",
  description: "NEIYALI return eligibility, condition checks, and refund procedures synchronized with Shopify.",
  alternates: { canonical: "/policies/returns" },
};

export const dynamic = "force-dynamic";

export default async function ReturnsPolicyPage() {
  const shop = await fetchShopifyPolicies();
  const livePolicy = shop?.refundPolicy?.body;

  return (
    <StoreShell>
      <main className="policy-page section">
        <span className="eyebrow">PATRON POLICY</span>
        <h1>{shop?.refundPolicy?.title || "Return & Refund Policy"}</h1>
        <p className="policy-date">
          {livePolicy ? "Synchronized from Shopify Store Admin" : "NEIYALI Standard Return Framework"}
        </p>

        {livePolicy ? (
          <div
            className="policy-content"
            dangerouslySetInnerHTML={{ __html: sanitizePolicyHtml(livePolicy) }}
          />
        ) : (
          <div className="policy-content">
            <section>
              <h2>1. Return Window &amp; Eligibility</h2>
              <p>
                Authorized return and exchange windows are governed by the active merchant policy configured in Shopify Admin prior to checkout completion.
              </p>
            </section>
            <section>
              <h2>2. Condition Requirements</h2>
              <ul>
                <li>Garments must remain unworn, unwashed, unaltered, and free of stains or fragrance.</li>
                <li>All original seals, weaver tags, and attached unstitched blouse segments must remain intact.</li>
                <li>Custom-stitched garments or altered blouse pieces are exempt from general returns unless damaged or incorrect upon arrival.</li>
              </ul>
            </section>
            <section>
              <h2>3. Inspection &amp; Refund Method</h2>
              <p>
                Upon receipt and workshop inspection, approved refunds process back to the original payment method through the originating gateway (Shopify Payments / Razorpay).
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

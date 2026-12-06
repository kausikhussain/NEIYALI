import type { Metadata } from "next";
import Link from "next/link";
import StoreShell from "@/components/StoreShell";
import { fetchShopifyPolicies } from "@/lib/shopify/client";
import { sanitizePolicyHtml } from "@/lib/security/validate";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "Governing commercial terms of access, pricing accuracy, and orders on NEIYALI.",
  alternates: { canonical: "/policies/terms" },
};

export const dynamic = "force-dynamic";

export default async function TermsPage() {
  const shop = await fetchShopifyPolicies();
  const livePolicy = shop?.termsOfService?.body;

  return (
    <StoreShell>
      <main className="policy-page section">
        <span className="eyebrow">COMMERCIAL TERMS</span>
        <h1>{shop?.termsOfService?.title || "Terms & Conditions"}</h1>
        <p className="policy-date">
          {livePolicy ? "Synchronized from Shopify Store Admin" : "NEIYALI Storefront Terms"}
        </p>

        {livePolicy ? (
          <div
            className="policy-content"
            dangerouslySetInnerHTML={{ __html: sanitizePolicyHtml(livePolicy) }}
          />
        ) : (
          <div className="policy-content">
            <section>
              <h2>1. Commerce Authority</h2>
              <p>
                Binding availability, verified INR pricing, applicable taxes, and promotional discounts are governed exclusively by live merchant state inside Shopify Admin at the moment checkout executes.
              </p>
            </section>
            <section>
              <h2>2. Colour Representation &amp; Handloom Characteristics</h2>
              <p>
                Screen calibration across displays varies slightly; minor weave irregularities or yarn slubs inherent to authentic woven textiles do not constitute defects.
              </p>
            </section>
            <section>
              <h2>3. Staging Mode Disclosure</h2>
              <p>
                When Shopify Storefront or payment gateway API credentials are omitted in non-production environments, simulated order placement is strictly disabled.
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

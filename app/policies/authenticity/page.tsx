import type { Metadata } from "next";
import Link from "next/link";
import StoreShell from "@/components/StoreShell";
import { getBrandConfig } from "@/lib/config/brand-cms";

export const metadata: Metadata = {
  title: "Material Verification Standards",
  description:
    "How NEIYALI documents fiber composition, zari classification, and verified origin disclosures per SKU.",
  alternates: { canonical: "/policies/authenticity" },
};

export default function AuthenticityPolicyPage() {
  const brand = getBrandConfig();

  return (
    <StoreShell>
      <main className="policy-page section">
        <span className="eyebrow">TRANSPARENCY STANDARD</span>
        <h1>Material Verification Standards</h1>
        <p className="policy-date">NEIYALI Catalog Compliance</p>

        <div className="policy-content">
          <section>
            <h2>1. SKU-Level Material Verification</h2>
            <p>
              Material claims—such as pure natural mulberry silk percentage, silver-core vs. tested zari metallurgical composition, and regional handloom origin—are published individually on each product record only once verified against supplier documentation in Shopify Admin.
            </p>
          </section>

          <section>
            <h2>2. Silk Mark Registration Field (Owner CMS)</h2>
            <p>
              {brand.silkMarkLicenseNumber
                ? `Active Merchant Silk Mark Registration Reference: ${brand.silkMarkLicenseNumber}`
                : "Pending owner configuration: Set NEXT_PUBLIC_SILK_MARK_LICENSE in environment settings once authorized registration credentials are on file."}
            </p>
          </section>

          <section>
            <h2>3. Product Representation Policy</h2>
            <p>
              Campaign and editorial imagery across NEIYALI presents overall aesthetic mood and drapery. Individual purchasable product listings use real studio photography corresponding to the physical garment, or explicitly labeled archival swatches during catalog setup.
            </p>
          </section>
        </div>

        <Link href="/shop" className="btn btn-maroon" style={{ marginTop: "32px" }}>
          <span>Explore Shop</span>
        </Link>
      </main>
    </StoreShell>
  );
}

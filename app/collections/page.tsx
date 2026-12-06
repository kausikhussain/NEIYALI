import type { Metadata } from "next";
import Link from "next/link";
import StoreShell from "@/components/StoreShell";
import { getCatalogCollections } from "@/lib/catalog/service";
import { getRequestMarketCountry } from "@/lib/shopify/market";
import { ArrowUR } from "@/components/Icons";

export const metadata: Metadata = {
  title: "Collections",
  description:
    "Explore curated NEIYALI editions: Bridal, Signature, Festive Radiance, Everyday Elegance, and Premium Silk.",
  alternates: { canonical: "/collections" },
};

export const dynamic = "force-dynamic";

export default async function CollectionsIndexPage() {
  const country = await getRequestMarketCountry();
  const { collections } = await getCatalogCollections(country);

  return (
    <StoreShell>
      <main className="collections-index-page section">
        <header className="shop-header">
          <span className="eyebrow">CURATED EDITS</span>
          <h1>Our Collections</h1>
          <p className="shop-subtitle">
            Each collection reflects only populated silhouettes active in our catalog repository. Campaign imagery is editorial styling; individual SKUs present verified garment specs.
          </p>
        </header>

        <div className="collections-index-grid">
          {collections.map((col) => (
            <Link
              key={col.handle}
              href={`/collections/${col.handle}`}
              className="collection-index-card"
            >
              <div className="collection-index-media">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={col.bannerImage} alt={`${col.title} campaign`} loading="lazy" />
              </div>
              <div className="collection-index-body">
                <span className="eyebrow">{col.productCount} PIECES</span>
                <h2>{col.title}</h2>
                <p>{col.description}</p>
                <span className="inline-cta">
                  Explore Edition <ArrowUR size={14} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </main>
    </StoreShell>
  );
}

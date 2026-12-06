import type { Metadata } from "next";
import StoreShell from "@/components/StoreShell";
import ShopCatalog from "@/components/ShopCatalog";
import { getCatalogCollections, getCatalogProducts } from "@/lib/catalog/service";
import { getRequestMarketCountry } from "@/lib/shopify/market";

export const metadata: Metadata = {
  title: "Shop All Sarees & Silks",
  description:
    "Explore the NEIYALI catalog by collection, weave technique, colourway, occasion, and price.",
  alternates: { canonical: "/shop" },
};

export const dynamic = "force-dynamic";

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ collection?: string }>;
}) {
  const sp = await searchParams;
  const country = await getRequestMarketCountry();
  const [{ products, source }, { collections }] = await Promise.all([
    getCatalogProducts(country),
    getCatalogCollections(country),
  ]);

  return (
    <StoreShell>
      <main className="shop-page section">
        <header className="shop-header">
          <span className="eyebrow">THE ARCHIVE</span>
          <h1>Sarees &amp; Woven Silks</h1>
          <p className="shop-subtitle">
            Browse by weave structure, occasion, colour family, and verified availability.
          </p>
        </header>

        <ShopCatalog
          initialProducts={products}
          collections={collections}
          source={source}
          initialCollection={sp.collection || "all"}
        />
      </main>
    </StoreShell>
  );
}

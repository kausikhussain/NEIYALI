import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import StoreShell from "@/components/StoreShell";
import ShopCatalog from "@/components/ShopCatalog";
import {
  getCatalogCollections,
  getCatalogCollectionWithProducts,
} from "@/lib/catalog/service";
import { getRequestMarketCountry } from "@/lib/shopify/market";
import { generateBreadcrumbSchema } from "@/lib/seo/schema";
import { ArrowR } from "@/components/Icons";

type Props = {
  params: Promise<{ handle: string }>;
};

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { handle } = await params;
  const { collection } = await getCatalogCollectionWithProducts(handle, "IN");

  if (!collection) {
    return { title: "Collection Not Found" };
  }

  return {
    title: collection.title,
    description: collection.description,
    alternates: { canonical: `/collections/${collection.handle}` },
  };
}

export default async function CollectionStoryPage({ params }: Props) {
  const { handle } = await params;
  const country = await getRequestMarketCountry();
  const [{ collection, products, source }, { collections }] = await Promise.all([
    getCatalogCollectionWithProducts(handle, country),
    getCatalogCollections(country),
  ]);

  if (!collection) {
    notFound();
  }

  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Collections", path: "/collections" },
    { name: collection.title, path: `/collections/${collection.handle}` },
  ]);

  return (
    <StoreShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <main className="collection-page section">
        <header
          className="collection-hero-banner"
          style={{ background: collection.heroColor }}
        >
          <span className="eyebrow double">NEIYALI COLLECTION EDIT</span>
          <h1 className="collection-title">{collection.title}</h1>
          <p className="collection-tagline">“{collection.tagline}”</p>
          <p className="collection-desc">{collection.description}</p>
        </header>

        <section className="collection-catalog-section">
          <div className="collection-section-header">
            <span className="eyebrow">IN THIS EDIT ({products.length})</span>
            <h2>Curated Garments &amp; Specimens</h2>
          </div>
          <ShopCatalog
            initialProducts={products}
            collections={collections}
            source={source}
            hideCollectionPills
          />
        </section>

        <div className="collection-footer-cta">
          <h3>Explore the Full Catalog or Request Assistance</h3>
          <p>Reach the client desk for weave questions or private virtual styling.</p>
          <Link href="/policies/contact" className="btn btn-maroon btn-lg">
            <span>Contact Client Desk</span>
            <span className="btn-dot">
              <ArrowR size={15} />
            </span>
          </Link>
        </div>
      </main>
    </StoreShell>
  );
}

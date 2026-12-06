import type { Metadata } from "next";
import { notFound } from "next/navigation";
import StoreShell from "@/components/StoreShell";
import ProductDetailView from "@/components/ProductDetailView";
import { getCatalogProductByHandle, getCatalogProducts } from "@/lib/catalog/service";
import { getRequestMarketCountry } from "@/lib/shopify/market";
import { generateBreadcrumbSchema, generateProductSchema } from "@/lib/seo/schema";

type Props = {
  params: Promise<{ handle: string }>;
};

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { handle } = await params;
  const { product } = await getCatalogProductByHandle(handle, "IN");

  if (!product) {
    return { title: "Piece Not Found" };
  }

  return {
    title: product.name,
    description: product.description,
    alternates: { canonical: `/product/${product.handle}` },
    openGraph: {
      title: `${product.name} · NEIYALI`,
      description: product.description,
      ...(product.images[0] ? { images: [{ url: product.images[0].url }] } : {}),
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const { handle } = await params;
  const country = await getRequestMarketCountry();
  const [{ product }, { products: allProducts }] = await Promise.all([
    getCatalogProductByHandle(handle, country),
    getCatalogProducts(country),
  ]);

  if (!product) {
    notFound();
  }

  const related = allProducts
    .filter((p) => p.handle !== product.handle)
    .slice(0, 4);

  const productSchema = generateProductSchema({
    title: product.name,
    handle: product.handle,
    description: product.description,
    sku: `NEY-${product.handle.toUpperCase()}`,
    price: product.price,
    currencyCode: product.currencyCode,
    imageUrl: product.images[0]?.url,
    inStock: product.availableForSale,
    verifiedOrigin: product.verifiedOrigin,
  });

  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Shop", path: "/shop" },
    { name: product.name, path: `/product/${product.handle}` },
  ]);

  return (
    <StoreShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <main className="section pdp-main">
        <ProductDetailView product={product} related={related} />
      </main>
    </StoreShell>
  );
}

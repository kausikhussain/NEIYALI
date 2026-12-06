import { getBrandConfig } from "@/lib/config/brand-cms";

/**
 * Structured Data (JSON-LD) generators for Search Engines
 * Zero unverified material or location assertions: uses CMS config & verified product data only.
 */

export function generateOrganizationSchema() {
  const brand = getBrandConfig();

  const schema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: brand.brandName,
    url: brand.siteUrl,
    logo: `${brand.siteUrl}/icon.svg`,
    description:
      "Luxury Indian silk house pairing sculptural handloom silhouettes and interactive 3D fabric draping with curated commerce.",
  };

  if (brand.legalEntityName) {
    schema.legalName = brand.legalEntityName;
  }

  if (brand.atelierAddress) {
    schema.address = {
      "@type": "PostalAddress",
      streetAddress: brand.atelierAddress,
      addressCountry: "IN",
    };
  }

  if (brand.conciergePhone || brand.conciergeEmail) {
    schema.contactPoint = {
      "@type": "ContactPoint",
      ...(brand.conciergePhone ? { telephone: brand.conciergePhone } : {}),
      ...(brand.conciergeEmail ? { email: brand.conciergeEmail } : {}),
      contactType: "customer service",
    };
  }

  return schema;
}

export function generateProductSchema(product: {
  title: string;
  handle: string;
  description: string;
  sku: string;
  price: number;
  currencyCode?: string;
  imageUrl?: string;
  inStock?: boolean;
  verifiedOrigin?: string | null;
}) {
  const brand = getBrandConfig();

  const schema: Record<string, unknown> = {
    "@context": "https://schema.org/",
    "@type": "Product",
    name: product.title,
    description: product.description,
    sku: product.sku,
    brand: {
      "@type": "Brand",
      name: brand.brandName,
    },
    ...(product.imageUrl
      ? {
          image: [
            product.imageUrl.startsWith("http")
              ? product.imageUrl
              : `${brand.siteUrl}${product.imageUrl}`,
          ],
        }
      : {}),
    ...(product.verifiedOrigin
      ? {
          countryOfOrigin: {
            "@type": "Country",
            name: product.verifiedOrigin,
          },
        }
      : {}),
    offers: {
      "@type": "Offer",
      url: `${brand.siteUrl}/product/${product.handle}`,
      priceCurrency: product.currencyCode || "INR",
      price: product.price,
      itemCondition: "https://schema.org/NewCondition",
      availability:
        product.inStock !== false
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      seller: {
        "@type": "Organization",
        name: brand.brandName,
      },
    },
  };

  return schema;
}

export function generateBreadcrumbSchema(
  items: { name: string; path: string }[]
) {
  const brand = getBrandConfig();
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: `${brand.siteUrl}${item.path}`,
    })),
  };
}

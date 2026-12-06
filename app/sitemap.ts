import { MetadataRoute } from "next";
import { getBrandConfig, JOURNAL_ARTICLES } from "@/lib/config/brand-cms";
import { getCatalogCollections, getCatalogProducts } from "@/lib/catalog/service";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { siteUrl } = getBrandConfig();
  const [{ products }, { collections }] = await Promise.all([
    getCatalogProducts("IN"),
    getCatalogCollections("IN"),
  ]);

  const staticRoutes = [
    "",
    "/shop",
    "/collections",
    "/craftsmanship",
    "/journal",
    "/about",
    "/care",
    "/faq",
    "/contact",
    "/policies/authenticity",
    "/policies/shipping",
    "/policies/returns",
    "/policies/privacy",
    "/policies/terms",
    "/policies/contact",
  ].map((path) => ({
    url: `${siteUrl}${path}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: path === "" ? 1.0 : path === "/shop" ? 0.9 : 0.7,
  }));

  const collectionRoutes = collections.map((c) => ({
    url: `${siteUrl}/collections/${c.handle}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.85,
  }));

  const productRoutes = products.map((p) => ({
    url: `${siteUrl}/product/${p.handle}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  const journalRoutes = JOURNAL_ARTICLES.map((a) => ({
    url: `${siteUrl}/journal/${a.slug}`,
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
    priority: 0.65,
  }));

  return [...staticRoutes, ...collectionRoutes, ...productRoutes, ...journalRoutes];
}

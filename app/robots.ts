import { MetadataRoute } from "next";
import { getBrandConfig } from "@/lib/config/brand-cms";

export default function robots(): MetadataRoute.Robots {
  const { siteUrl } = getBrandConfig();

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/checkout/", "/account/"],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}

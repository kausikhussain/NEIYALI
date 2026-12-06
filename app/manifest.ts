import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "NEIYALI · An Art Woven Through Generations",
    short_name: "NEIYALI",
    description:
      "Luxury Indian silk house uniting editorial heritage storytelling, interactive 3D silk physics, and headless Shopify commerce.",
    start_url: "/",
    display: "standalone",
    background_color: "#FBF8F3",
    theme_color: "#541B23",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}

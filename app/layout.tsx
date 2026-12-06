import type { Metadata } from "next";
import { Inter, Playfair_Display, Cormorant_Garamond } from "next/font/google";
import "./globals.css";
import { generateOrganizationSchema } from "@/lib/seo/schema";
import { getBrandConfig } from "@/lib/config/brand-cms";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-display",
  display: "swap",
});
const serif = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

const brand = getBrandConfig();

export const metadata: Metadata = {
  title: {
    default: "NEIYALI · An Art Woven Through Generations",
    template: "%s · NEIYALI",
  },
  description:
    "Luxury Indian silk house uniting architectural saree silhouettes, tactile 3D drape physics, and Shopify-powered commerce.",
  metadataBase: new URL(brand.siteUrl),
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "NEIYALI · An Art Woven Through Generations",
    description:
      "Architectural Indian silk collections and real-time 3D cloth studio.",
    url: brand.siteUrl,
    siteName: "NEIYALI",
    images: [
      {
        url: "/images/campaign/hero-editorial.jpg",
        width: 1920,
        height: 1080,
        alt: "NEIYALI Editorial Silk Campaign",
      },
    ],
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "NEIYALI · An Art Woven Through Generations",
    description: "Luxury Indian silk house and interactive 3D textile archive.",
    images: ["/images/campaign/hero-editorial.jpg"],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const orgSchema = generateOrganizationSchema();

  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable} ${serif.variable}`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgSchema) }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}

import type { ShopifyProduct, ShopifyCollection, ShopifyCart } from "../types/shopify";

export type Pattern = "plain" | "check" | "brocade" | "stripe" | "butta";
export type Colors = [string, string, string]; // body, accent, metallic border accent

export const inr = (n: number, dec = false) =>
  "₹" +
  n.toLocaleString("en-IN", {
    minimumFractionDigits: dec ? 2 : 0,
    maximumFractionDigits: dec ? 2 : 0,
  });

/* ---------------- Announcement Strips ---------------- */
export const ticker: [string, string][] = [
  ["NEIYALI", "An Art Woven Through Generations"],
  ["PURE CRAFT ARCHIVE", "Explore classic weaves and sculptural draping in real-time 3D"],
  ["TRANSPARENT COMMERCE", "Verified materials, pricing, and international shipping at checkout"],
  ["CONCIERGE", "Private virtual styling assistance available by appointment"],
];

/* ---------------- Editorial Mood & Collection Links ---------------- */
export const moods: {
  label: string;
  handle: string;
  image: string;
  colors: Colors;
  bg: [string, string];
  pattern: Pattern;
}[] = [
  {
    label: "Bridal Archive",
    handle: "bridal-collection",
    image: "/images/campaign/collections-bridal.jpg",
    colors: ["#541B23", "#2D1A1A", "#C8A97E"],
    bg: ["#e9d9c4", "#c9a98a"],
    pattern: "brocade",
  },
  {
    label: "Kanjivaram Traditions",
    handle: "signature-collection",
    image: "/images/campaign/collections-kanchipuram.jpg",
    colors: ["#1f5a3a", "#541B23", "#C8A97E"],
    bg: ["#7d8a6a", "#4f5c45"],
    pattern: "plain",
  },
  {
    label: "Zari Signatures",
    handle: "premium-silk-collection",
    image: "/images/campaign/collections-zari.jpg",
    colors: ["#4b1d4a", "#9F8156", "#C8A97E"],
    bg: ["#3d2a2a", "#1e1414"],
    pattern: "brocade",
  },
  {
    label: "Festive Radiance",
    handle: "festive-collection",
    image: "/images/campaign/collections-festive.jpg",
    colors: ["#FBF8F3", "#7A2E3B", "#C8A97E"],
    bg: ["#c9b99a", "#8a785f"],
    pattern: "butta",
  },
];

/* ---------------- Staging Specimen Archive (Replaced automatically when Shopify Admin is configured) ---------------- */
export type RackCat = "silk" | "half" | "full" | "halfsleeve";
export type RackItem = {
  name: string;
  price: number;
  cat: RackCat;
  tags: ("check" | "zari")[];
  colors: Colors;
  pattern: Pattern;
  weave: string;
  fabric: string;
  occasion: "Bridal" | "Festive" | "Signature" | "Everyday Elegance";
  collections: string[];
};

export const rackFilters: { id: string; label: string; test: (r: RackItem) => boolean }[] = [
  { id: "all", label: "All Specimens", test: () => true },
  { id: "silk", label: "Silk Sarees", test: (r) => r.cat === "silk" },
  { id: "half", label: "Half Sarees", test: (r) => r.cat === "half" },
  { id: "full", label: "Full-Sleeve Blouses", test: (r) => r.cat === "full" },
  { id: "halfsleeve", label: "Half-Sleeve Blouses", test: (r) => r.cat === "halfsleeve" },
  { id: "check", label: "Checked Weaves", test: (r) => r.tags.includes("check") },
  { id: "zari", label: "Zari & Brocade", test: (r) => r.tags.includes("zari") },
];

export const rack: RackItem[] = [
  {
    name: "Neiyali Wine & Brass Temple Specimen",
    price: 28500,
    cat: "silk",
    tags: ["zari"],
    colors: ["#541B23", "#2D1A1A", "#C8A97E"],
    pattern: "plain",
    weave: "Korvai Temple Border",
    fabric: "Silk (Pending SKU Lab Spec)",
    occasion: "Bridal",
    collections: ["bridal-collection", "signature-collection", "premium-silk-collection"],
  },
  {
    name: "Neiyali Indigo & Brass Stripe Specimen",
    price: 26800,
    cat: "silk",
    tags: ["zari"],
    colors: ["#1e356d", "#C8A97E", "#d9b672"],
    pattern: "stripe",
    weave: "Vertical Warp Stripe",
    fabric: "Silk (Pending SKU Lab Spec)",
    occasion: "Festive",
    collections: ["festive-collection", "signature-collection"],
  },
  {
    name: "Neiyali Warm Ivory Butta Specimen",
    price: 24900,
    cat: "silk",
    tags: ["zari"],
    colors: ["#EFE7D8", "#9F8156", "#C8A97E"],
    pattern: "butta",
    weave: "Scattered Butta",
    fabric: "Silk (Pending SKU Lab Spec)",
    occasion: "Everyday Elegance",
    collections: ["everyday-elegance", "festive-collection", "new-arrivals"],
  },
  {
    name: "Neiyali Deep Emerald & Bronze Check Specimen",
    price: 19900,
    cat: "silk",
    tags: ["check"],
    colors: ["#1f5a3a", "#9F8156", "#C8A97E"],
    pattern: "check",
    weave: "Kattam Check Weave",
    fabric: "Silk (Pending SKU Lab Spec)",
    occasion: "Everyday Elegance",
    collections: ["everyday-elegance", "best-sellers"],
  },
  {
    name: "Neiyali Plum & Antique Zari Brocade Specimen",
    price: 34500,
    cat: "silk",
    tags: ["zari"],
    colors: ["#4b1d4a", "#341016", "#C8A97E"],
    pattern: "brocade",
    weave: "All-Over Brocade",
    fabric: "Silk (Pending SKU Lab Spec)",
    occasion: "Bridal",
    collections: ["bridal-collection", "premium-silk-collection", "best-sellers"],
  },
  {
    name: "Neiyali Antique Ochre Temple Brocade Specimen",
    price: 32000,
    cat: "silk",
    tags: ["zari"],
    colors: ["#9F8156", "#541B23", "#DFC69C"],
    pattern: "brocade",
    weave: "Geometric Brocade",
    fabric: "Silk (Pending SKU Lab Spec)",
    occasion: "Signature",
    collections: ["signature-collection", "premium-silk-collection", "festive-collection"],
  },
  {
    name: "Neiyali Rosewood Check Specimen",
    price: 21500,
    cat: "silk",
    tags: ["check"],
    colors: ["#8e354a", "#C8A97E", "#d9b672"],
    pattern: "check",
    weave: "Fine Madras Check",
    fabric: "Silk (Pending SKU Lab Spec)",
    occasion: "Everyday Elegance",
    collections: ["everyday-elegance", "new-arrivals"],
  },
  {
    name: "Neiyali Ochre & Forest Half Saree Specimen",
    price: 15800,
    cat: "half",
    tags: [],
    colors: ["#C8A97E", "#1f5a3a", "#9F8156"],
    pattern: "plain",
    weave: "Plain Drape & Zari Trim",
    fabric: "Silk (Pending SKU Lab Spec)",
    occasion: "Festive",
    collections: ["festive-collection", "new-arrivals"],
  },
  {
    name: "Neiyali Burgundy Full-Sleeve Blouse Specimen",
    price: 5400,
    cat: "full",
    tags: [],
    colors: ["#541B23", "#C8A97E", "#9F8156"],
    pattern: "plain",
    weave: "Plain Woven Body",
    fabric: "Silk (Pending SKU Lab Spec)",
    occasion: "Signature",
    collections: ["signature-collection", "best-sellers"],
  },
  {
    name: "Neiyali Ivory Tissue Half-Sleeve Blouse Specimen",
    price: 4600,
    cat: "halfsleeve",
    tags: ["zari"],
    colors: ["#F3EDE2", "#9F8156", "#C8A97E"],
    pattern: "butta",
    weave: "Subtle Butta Trim",
    fabric: "Silk (Pending SKU Lab Spec)",
    occasion: "Everyday Elegance",
    collections: ["everyday-elegance"],
  },
];

/* ---------------- Interactive Weave Trio Study ---------------- */
export const weaveSilks: { name: string; base: string; zari: string; price: number }[] = [
  { name: "Burgundy Wine", base: "#541B23", zari: "#C8A97E", price: 28500 },
  { name: "Indigo Warp", base: "#1e356d", zari: "#C8A97E", price: 26800 },
  { name: "Warm Ivory", base: "#EFE7D8", zari: "#9F8156", price: 24900 },
  { name: "Forest Emerald", base: "#1f5a3a", zari: "#C8A97E", price: 25400 },
  { name: "Antique Brass", base: "#9F8156", zari: "#FBF8F3", price: 32000 },
  { name: "Deep Plum", base: "#4b1d4a", zari: "#C8A97E", price: 34500 },
];

export type CatalogProduct = {
  id: string;
  variantId?: string;
  handle: string;
  name: string;
  price: number;
  currencyCode: string;
  category: string;
  colors: Colors;
  pattern: Pattern;
  weave: string;
  occasion: string;
  colourFamily: string;
  description: string;
  fabric: string;
  zari: string;
  blouseInfo: string;
  measurements: string;
  careInstructions: string;
  availableForSale: boolean;
  quantityAvailable?: number | null;
  images: { url: string; altText: string }[];
  collections: string[];
  tags: string[];
  isSpecimen: boolean;
  verifiedOrigin: string | null;
  silkMarkNumber: string | null;
  variants: {
    id: string;
    title: string;
    price: number;
    currencyCode: string;
    availableForSale: boolean;
    quantityAvailable?: number | null;
  }[];
};

function inferColourFamily(name: string): string {
  const lower = name.toLowerCase();
  if (lower.includes("wine") || lower.includes("burgundy") || lower.includes("rose") || lower.includes("red"))
    return "Wine & Crimson";
  if (lower.includes("ivory") || lower.includes("cream") || lower.includes("beige")) return "Ivory & Stone";
  if (lower.includes("emerald") || lower.includes("green")) return "Forest Emerald";
  if (lower.includes("indigo") || lower.includes("blue")) return "Indigo & Cobalt";
  if (lower.includes("plum") || lower.includes("violet")) return "Plum & Mulberry";
  if (lower.includes("ochre") || lower.includes("brass") || lower.includes("gold")) return "Champagne & Brass";
  return "House Neutrals";
}

export function getFallbackCatalogProducts(): CatalogProduct[] {
  return rack.map((item, idx) => {
    const handle = item.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    return {
      id: `specimen-${idx + 1}`,
      variantId: `specimen-var-${idx + 1}`,
      handle,
      name: item.name,
      price: item.price,
      currencyCode: "INR",
      category:
        item.cat === "silk"
          ? "Silk Saree"
          : item.cat === "half"
            ? "Half Saree"
            : "Tailored Blouse",
      colors: item.colors,
      pattern: item.pattern,
      weave: item.weave,
      occasion: item.occasion,
      colourFamily: inferColourFamily(item.name),
      description:
        "Staging specimen preview representing NEIYALI colourway, border geometry, and interactive 3D drape physics. Connect Shopify Admin to replace specimens with photographed inventory, verified material labels, and live pricing.",
      fabric: item.fabric,
      zari: item.tags.includes("zari")
        ? "Zari border composition (Pending SKU Verification)"
        : "Tonal contrast selvedge",
      blouseInfo:
        item.cat === "silk"
          ? "Running unstitched blouse segment status to be verified per live Shopify SKU"
          : "Standalone blouse piece",
      measurements: "Standard saree proportions verified upon Shopify product publish",
      careInstructions:
        "Professional dry clean recommended. Store folded inside breathable unbleached muslin wrap away from direct moisture.",
      availableForSale: true,
      quantityAvailable: null,
      images: [], // Product authenticity rule: zero AI-generated lookalike photos substituted as physical SKUs
      collections: item.collections,
      tags: [...item.tags, item.weave, item.occasion],
      isSpecimen: true,
      verifiedOrigin: null,
      silkMarkNumber: null,
      variants: [
        {
          id: `specimen-var-${idx + 1}`,
          title: "Unstitched Specimen",
          price: item.price,
          currencyCode: "INR",
          availableForSale: true,
          quantityAvailable: null,
        },
      ],
    };
  });
}

export const curatedCollections = [
  {
    handle: "all-sarees",
    title: "All Sarees",
    tagline: "The complete NEIYALI weave study and garment archive.",
    description:
      "Every saree and complementary weave in the active catalog, organized by drape silhouette, weave technique, and palette.",
    heroColor: "#341016",
    bannerImage: "/images/campaign/hero-editorial.jpg",
  },
  {
    handle: "bridal-collection",
    title: "Wedding & Bridal Collection",
    tagline: "Sculptural ceremonial drapes in deep burgundy, plum, and antique brass.",
    description:
      "Created for milestone ceremonies where structure, rich light response, and lasting heirloom conservation take precedence.",
    heroColor: "#541B23",
    bannerImage: "/images/campaign/collections-bridal.jpg",
  },
  {
    handle: "signature-collection",
    title: "Signature Collection",
    tagline: "House silhouettes anchored in restraint and architectural border balance.",
    description:
      "Defining compositions of the NEIYALI atelier—paired hues, geometric checks, and fine temple-border proportions.",
    heroColor: "#2B3D32",
    bannerImage: "/images/campaign/collections-kanchipuram.jpg",
  },
  {
    handle: "festive-collection",
    title: "Festive Collection",
    tagline: "Luminous contrast borders crafted for evening gatherings and celebration.",
    description:
      "Fluid silks balancing warm ivory, indigo, and antique metallic trim for effortless drape across seasons.",
    heroColor: "#5E3E22",
    bannerImage: "/images/campaign/collections-festive.jpg",
  },
  {
    handle: "everyday-elegance",
    title: "Everyday Elegance",
    tagline: "Quieter checks, delicate buttas, and understated lightness.",
    description:
      "Refined silhouettes designed for daytime poise, gallery afternoons, and intimate cultural occasions.",
    heroColor: "#46403B",
    bannerImage: "/images/campaign/poetry-of-the-loom.jpg",
  },
  {
    handle: "premium-silk-collection",
    title: "Premium Silk Collection",
    tagline: "Intensive brocade weaves and heavy pallu architectural drapes.",
    description:
      "Dedicated to complex multi-shuttle motifs and fine zari density inspected across every fold.",
    heroColor: "#3B1E38",
    bannerImage: "/images/campaign/collections-zari.jpg",
  },
  {
    handle: "new-arrivals",
    title: "New Arrivals",
    tagline: "Recent additions released to the NEIYALI catalog.",
    description: "Newly catalogued textiles prepared for dispatch.",
    heroColor: "#4A2A2D",
    bannerImage: "/images/campaign/art-of-silk.jpg",
  },
  {
    handle: "best-sellers",
    title: "Best Sellers",
    tagline: "House favourites requested most frequently by patrons.",
    description: "Enduring colourways and checks in continuous demand.",
    heroColor: "#3A2D28",
    bannerImage: "/images/campaign/craftsmanship-loom.jpg",
  },
];

export type CollectionMeta = (typeof curatedCollections)[number];

export function getCollectionMeta(handle: string): CollectionMeta | undefined {
  return curatedCollections.find((c) => c.handle === handle);
}

// Legacy helper exports preserved to prevent broken imports during incremental page upgrades
export function getAllProducts(): CatalogProduct[] {
  return getFallbackCatalogProducts();
}

export function getProductByHandle(handle: string): CatalogProduct | undefined {
  return getFallbackCatalogProducts().find((p) => p.handle === handle);
}

export function getCollectionByHandle(handle: string) {
  return curatedCollections.find((c) => c.handle === handle);
}

export type LookItem = {
  type: string;
  name: string;
  price: number;
  kind: "saree" | "blouse" | "choker" | "jhumka" | "ottiyanam" | "bangles";
  color: string;
};

export type Look = { name: string; colors: Colors; pattern: Pattern; items: LookItem[] };
export const looks: Look[] = [];
export const silkCards: {
  title: string;
  bg: string;
  ink: string;
  price: number;
  colors: Colors;
  pattern: Pattern;
}[] = [];
export const collectionsData = curatedCollections;
export type { ShopifyProduct, ShopifyCollection, ShopifyCart };

/**
 * NEIYALI Editorial CMS & Verified Business Configuration
 * ----------------------------------------------------------------------------
 * Zero Fabricated Claims Policy:
 * Legal entity names, GSTIN, physical showroom addresses, telephone numbers,
 * Silk Mark licenses, and origin guarantees are NEVER hardcoded or invented.
 * Populate these fields via environment variables or connect Shopify Metaobjects.
 */

export interface VerifiedBusinessDetails {
  brandName: string;
  tagline: string;
  siteUrl: string;
  legalEntityName: string | null;
  gstin: string | null;
  atelierAddress: string | null;
  conciergeEmail: string | null;
  conciergePhone: string | null;
  whatsappNumber: string | null;
  grievanceOfficerName: string | null;
  silkMarkLicenseNumber: string | null;
  verifiedOriginStatement: string | null;
  socialHandles: {
    instagram: string;
  };
}

export interface EditorialSection {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  body: string;
  image: string;
  imageAlt: string;
  ctaLabel: string;
  ctaHref: string;
}

export interface JournalArticle {
  slug: string;
  category: string;
  readTime: string;
  title: string;
  excerpt: string;
  coverImage: string;
  coverAlt: string;
  sections: { heading: string; paragraphs: string[] }[];
}

function envOrNull(val: string | undefined): string | null {
  const trimmed = val?.trim();
  return trimmed && trimmed.length > 0 ? trimmed : null;
}

export function getBrandConfig(): VerifiedBusinessDetails {
  return {
    brandName: "NEIYALI",
    tagline: "An Art Woven Through Generations.",
    siteUrl: process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://neiyali.com",
    legalEntityName: envOrNull(process.env.NEXT_PUBLIC_LEGAL_ENTITY_NAME),
    gstin: envOrNull(process.env.NEXT_PUBLIC_GSTIN),
    atelierAddress: envOrNull(process.env.NEXT_PUBLIC_ATELIER_ADDRESS),
    conciergeEmail: envOrNull(process.env.NEXT_PUBLIC_CONCIERGE_EMAIL),
    conciergePhone: envOrNull(process.env.NEXT_PUBLIC_CONCIERGE_PHONE),
    whatsappNumber: envOrNull(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER),
    grievanceOfficerName: envOrNull(process.env.NEXT_PUBLIC_GRIEVANCE_OFFICER),
    silkMarkLicenseNumber: envOrNull(process.env.NEXT_PUBLIC_SILK_MARK_LICENSE),
    verifiedOriginStatement: envOrNull(process.env.NEXT_PUBLIC_VERIFIED_ORIGIN_STATEMENT),
    socialHandles: {
      instagram: "@neiyali.atelier",
    },
  };
}

export const BRAND_COLORS = {
  wine: "#541B23",
  wineDark: "#341016",
  wineDeep: "#1E0A0D",
  ivory: "#FBF8F3",
  ivorySoft: "#F3EDE2",
  gold: "#C8A97E",
  brass: "#9F8156",
  charcoal: "#1A1816",
  muted: "#6E655D",
  beige: "#E7DEC9",
} as const;

export const EDITORIAL_STORIES: EditorialSection[] = [
  {
    id: "art-of-silk",
    eyebrow: "The Art of Silk",
    title: "Lustre held in architecture.",
    subtitle: "Natural silk resists haste; its weight is a dialogue between warp tension and shadow.",
    body: "Designed around the quiet geometry of classic Indian drapery, NEIYALI silhouettes foreground structural border proportion, tonal depth, and tactile movement rather than ornamentation for its own sake.",
    image: "/images/campaign/art-of-silk.jpg",
    imageAlt: "NEIYALI campaign study showing deep wine silk folds and champagne zari weave",
    ctaLabel: "Read Our Craft Philosophy",
    ctaHref: "/craftsmanship",
  },
  {
    id: "poetry-of-the-loom",
    eyebrow: "The Poetry of the Loom",
    title: "Composed in shade, ivory, and brass.",
    subtitle: "Six yards conceived not for a single evening, but as an heirloom archive.",
    body: "From muted sandstone hues to deep burgundy wine, our colour direction takes its cues from temple colonnades at dusk and heirloom textiles meant to soften gracefully over decades.",
    image: "/images/campaign/poetry-of-the-loom.jpg",
    imageAlt: "NEIYALI architectural silk study draped across rosewood and travertine stone",
    ctaLabel: "Explore All Sarees",
    ctaHref: "/shop",
  },
];

export const JOURNAL_ARTICLES: JournalArticle[] = [
  {
    slug: "grammar-of-the-korvai-border",
    category: "Weave Architecture",
    readTime: "4 min read",
    title: "The Grammar of the Korvai Border",
    excerpt: "Understanding how three-shuttle interlocking joins body and contrasting border without seams or adhesive.",
    coverImage: "/images/campaign/craftsmanship-loom.jpg",
    coverAlt: "Handloom warp threads and wooden shuttle study in warm amber light",
    sections: [
      {
        heading: "Structural Interlocking by Design",
        paragraphs: [
          "Across classical South Indian silk weaving, the term Korvai denotes 'union' or 'in sync'. Rather than printing a contrast strip onto a finished length of cloth, the contrasting warp of the border is physically joined loop by loop to the body weft on a pit loom.",
          "Historically practiced with two weavers coordinating shuttle throws from opposite sides of the loom, the technique gives the temple border its crisp geometric sawtooth edge (gopuram motifs) and characteristic structural firmness when pleated at the waist.",
        ],
      },
      {
        heading: "What Distributes Drape and Longevity",
        paragraphs: [
          "Because the interlock distributes tension evenly along the selvedge, a well-executed Korvai border resists puckering along the hem. Material composition, ply count, and metallic zari content differ by individual garment and must always be inspected per SKU specification.",
        ],
      },
    ],
  },
  {
    slug: "evaluating-silk-weight-and-drape",
    category: "Connoisseur Notes",
    readTime: "3 min read",
    title: "Evaluating Silk Weight, Twist & Fall",
    excerpt: "Why thread twist and reed spacing shape how a saree responds to movement, light, and climate.",
    coverImage: "/images/campaign/art-of-silk.jpg",
    coverAlt: "Close macro study of silk warp and zari weft reflecting soft directional light",
    sections: [
      {
        heading: "Anisotropy & Light",
        paragraphs: [
          "Unbleached and degummed silk filaments carry a triangular cross-section that refracts incoming light differently lengthwise than across the weft. When folded in deep pleats, this optical property creates dual highlights — deep shadowed creases beside bright specular crests.",
          "In NEIYALI's digital atelier, our real-time WebGL fabric engine models this anisotropic specular response alongside warp-aligned bump mapping so you can examine how folds interact with gallery light before ordering.",
        ],
      },
    ],
  },
  {
    slug: "long-term-heirloom-storage",
    category: "Conservation",
    readTime: "4 min read",
    title: "Conserving Woven Silks Across Decades",
    excerpt: "Climate, breathable unbleached muslin, and quarterly crease rotation for lasting textile preservation.",
    coverImage: "/images/campaign/poetry-of-the-loom.jpg",
    coverAlt: "Ivory silk folded beside raw spun silk in warm diffused studio light",
    sections: [
      {
        heading: "Breathability Over Plastic",
        paragraphs: [
          "Natural protein fibers react poorly to sealed plastic bags, which trap ambient humidity and can accelerate discoloration. Pure unbleached mulmul or soft cotton wraps remain the archival standard for humid climates.",
          "Refolding sarees along altered axes every four to six months prevents chronic stress along metallic weft borders and preserves clean fall lines.",
        ],
      },
    ],
  },
];

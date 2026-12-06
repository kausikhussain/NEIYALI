import type { Metadata } from "next";
import Link from "next/link";
import StoreShell from "@/components/StoreShell";
import { ArrowR } from "@/components/Icons";

export const metadata: Metadata = {
  title: "Craftsmanship",
  description:
    "Explore the foundational techniques of Indian silk weaving: warp preparation, Korvai interlocking, zari borders, and finishing discipline.",
  alternates: { canonical: "/craftsmanship" },
};

export default function CraftsmanshipPage() {
  const principles = [
    {
      num: "01",
      title: "Warp Tension & Preparation",
      desc: "Structured drape begins long before the shuttle moves. Aligning thousands of fine warp filaments establishes crisp pleating behavior along the waist and clean fall across the shoulders.",
    },
    {
      num: "02",
      title: "Korvai & Petni Joinery",
      desc: "In classical contrast-border weaving, separate weft threads for border and pallu are interlocked mechanically with the body weft—avoiding bonded seams or printed borders.",
    },
    {
      num: "03",
      title: "Metallic Zari Proportion",
      desc: "Whether crafted with pure precious-metal plated silver cores or tested metallic threads, exact metal alloy and silk composition vary by edition and are specified per individual SKU.",
    },
    {
      num: "04",
      title: "Material Verification Protocol",
      desc: "Certification badges (such as Silk Mark or GI origin records) appear strictly on products whose individual lot credentials have been entered and verified by the merchant in Shopify Admin.",
    },
  ];

  return (
    <StoreShell>
      <main className="craft-page section">
        <header className="craft-header">
          <span className="eyebrow">WEAVE ARCHITECTURE</span>
          <h1>Craftsmanship &amp; Form</h1>
          <p className="craft-lead">
            A reference guide to the weaving techniques, border geometry, and verification discipline behind NEIYALI textile curation.
          </p>
        </header>

        <div className="craft-banner-media">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/campaign/craftsmanship-loom.jpg"
            alt="Traditional wooden loom warp study in amber light"
          />
        </div>

        <div className="craft-steps">
          {principles.map((st) => (
            <div key={st.num} className="craft-step-card">
              <span className="craft-step-num">{st.num}</span>
              <div className="craft-step-body">
                <h3>{st.title}</h3>
                <p>{st.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="craft-callout">
          <h3>Examine Textures in Our Journal</h3>
          <p>
            Read deeper notes on optical sheen, Korvai selvedge construction, and climate-conscious silk conservation.
          </p>
          <div className="faq-cta-group">
            <Link href="/journal" className="btn btn-maroon btn-lg">
              <span>Read Textile Journal</span>
              <span className="btn-dot">
                <ArrowR size={15} />
              </span>
            </Link>
            <Link href="/shop" className="btn btn-white btn-lg">
              <span>Explore Shop</span>
            </Link>
          </div>
        </div>
      </main>
    </StoreShell>
  );
}

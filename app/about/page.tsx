import type { Metadata } from "next";
import Link from "next/link";
import StoreShell from "@/components/StoreShell";
import { ArrowR } from "@/components/Icons";
import { getBrandConfig } from "@/lib/config/brand-cms";

export const metadata: Metadata = {
  title: "Our Story",
  description:
    "Discover the design philosophy of NEIYALI—founded on architectural drape, textile restraint, and transparent craft provenance.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  const brand = getBrandConfig();

  return (
    <StoreShell>
      <main className="story-page section">
        <header className="story-header">
          <span className="eyebrow">OUR STORY</span>
          <h1>An Art Woven Through Generations.</h1>
          <p className="story-lead">
            NEIYALI is conceived as a modern Indian silk house shaped by classical textile discipline—foregrounding proportion, luminous shade depth, and enduring material honesty.
          </p>
        </header>

        <div className="story-grid">
          <div className="story-card">
            <h3>Architectural Restraint</h3>
            <p>
              Instead of transient seasonal trends, NEIYALI curates palettes grounded in heritage burgundy, warm ivory, muted antique brass, and deep forest tones designed to age with quiet poise.
            </p>
          </div>

          <div className="story-card">
            <h3>Tactile Exploration</h3>
            <p>
              Our digital showroom pairs real-time 3D Verlet cloth draping and anisotropic silk shaders with verified Shopify commerce so patrons can examine movement and border structure prior to acquisition.
            </p>
          </div>

          <div className="story-card">
            <h3>Radical Material Transparency</h3>
            <p>
              NEIYALI never displays unverified origin tags, Silk Mark claims, or generic fabric certificates. All material specs and certification numbers publish strictly when verified in our product registry.
            </p>
          </div>
        </div>

        <section className="story-quote-banner">
          <blockquote>
            “Elegance in cloth does not shout through decoration; it holds light effortlessly across six yards of balanced drape.”
          </blockquote>
          <cite>— NEIYALI Design Studio</cite>
        </section>

        {brand.legalEntityName && (
          <p className="cms-legal-note">
            Registered Business Entity: {brand.legalEntityName}
            {brand.gstin ? ` · GSTIN ${brand.gstin}` : ""}
          </p>
        )}

        <div className="story-cta-row">
          <Link href="/shop" className="btn btn-maroon btn-lg">
            <span>Browse the Shop</span>
            <span className="btn-dot">
              <ArrowR size={15} />
            </span>
          </Link>
          <Link href="/craftsmanship" className="btn btn-white btn-lg">
            <span>Craftsmanship</span>
          </Link>
        </div>
      </main>
    </StoreShell>
  );
}

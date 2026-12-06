import type { Metadata } from "next";
import Link from "next/link";
import StoreShell from "@/components/StoreShell";
import { ArrowR } from "@/components/Icons";

export const metadata: Metadata = {
  title: "Silk Care Guide",
  description:
    "Best-practice preservation guidelines for woven silk garments and metallic zari borders.",
  alternates: { canonical: "/care" },
};

export default function CarePage() {
  const rituals = [
    {
      title: "Breathable Cotton Covers",
      desc: "Wrap folded silks individually in unbleached soft cotton or muslin bags instead of sealed plastic pouches, allowing ambient moisture to equalize naturally.",
    },
    {
      title: "Periodic Crease Rotation",
      desc: "Refold sarees along alternate crease lines every four to six months to relieve localized fiber and metallic thread fatigue.",
    },
    {
      title: "Dedicated Dry Cleaning",
      desc: "Use specialized textile dry-cleaning services for pure protein fibers and metallic zari rather than machine agitation or enzyme detergents.",
    },
    {
      title: "Fragrance & Cosmetics Precaution",
      desc: "Allow perfumes and sprays to settle completely before draping so alcohols and propellants do not tarnish zari finishes.",
    },
    {
      title: "Pressing Under Press Cloth",
      desc: "Press gently on low silk heat with an intermediate layer of fine cotton cloth to protect woven surface relief.",
    },
    {
      title: "Cool, Indirect Storage",
      desc: "Keep folded garments away from direct harsh sunlight and damp exterior walls to retain deep burgundy, indigo, and ivory colour saturation.",
    },
  ];

  return (
    <StoreShell>
      <main className="care-page section">
        <header className="care-header">
          <span className="eyebrow">TEXTILE CONSERVATION</span>
          <h1>Silk Care Rituals</h1>
          <p className="care-lead">
            Measured wardrobe habits designed to preserve weave stability, colour depth, and metallic border finish across decades.
          </p>
        </header>

        <div className="care-grid">
          {rituals.map((r, i) => (
            <div key={r.title} className="care-card">
              <span className="care-card-number">0{i + 1}</span>
              <h3>{r.title}</h3>
              <p>{r.desc}</p>
            </div>
          ))}
        </div>

        <div className="care-footer-card">
          <h3>Questions About Garment Care?</h3>
          <p>Reach out to the NEIYALI client desk for guidance on a specific weave or border finish.</p>
          <Link href="/policies/contact" className="btn btn-maroon">
            <span>Contact Client Desk</span>
            <span className="btn-dot">
              <ArrowR size={15} />
            </span>
          </Link>
        </div>
      </main>
    </StoreShell>
  );
}

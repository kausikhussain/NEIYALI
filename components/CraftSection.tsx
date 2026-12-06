import Link from "next/link";
import { ArrowUR } from "./Icons";

export default function CraftSection() {
  return (
    <section className="section craft-showcase" aria-labelledby="craft-showcase-heading">
      <div className="craft-showcase-card" data-reveal>
        <div className="craft-showcase-media">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/campaign/craftsmanship-loom.jpg"
            alt="Wooden handloom warp study with flying shuttle and champagne gold spools"
            loading="lazy"
          />
        </div>
        <div className="craft-showcase-content">
          <span className="eyebrow">Discipline &amp; Structure</span>
          <h2 id="craft-showcase-heading">Stories of Indian Craftsmanship.</h2>
          <p>
            Classical silk drapery relies on proportion, loom tension, and disciplined geometry. Explore how traditional weaving mechanics—from stretched warps and interlocked selvedges to metallic thread finishes—shape longevity and fall.
          </p>
          <div className="craft-showcase-links">
            <Link href="/craftsmanship" className="btn btn-maroon">
              <span>Inspect the Process</span>
              <span className="btn-dot">
                <ArrowUR size={14} />
              </span>
            </Link>
            <Link href="/journal" className="btn btn-white">
              <span>Read the Textile Journal</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

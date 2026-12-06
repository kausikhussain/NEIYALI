import Link from "next/link";
import { moods } from "@/lib/data";

/* Architectural gopuram / temple-arch clip path in objectBoundingBox units */
const ARCH =
  "M0 1 V0.37 C0 0.29 0.07 0.25 0.13 0.21 C0.2 0.17 0.15 0.11 0.27 0.08 C0.39 0.05 0.46 0.04 0.5 0 C0.54 0.04 0.61 0.05 0.73 0.08 C0.85 0.11 0.8 0.17 0.87 0.21 C0.93 0.25 1 0.29 1 0.37 V1 Z";

export default function CollectionsShowcase() {
  return (
    <section id="collections" className="section moods" aria-labelledby="collections-heading">
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
        <clipPath id="gopuram" clipPathUnits="objectBoundingBox">
          <path d={ARCH} />
        </clipPath>
      </svg>

      <div className="section-head split" data-reveal>
        <div>
          <span className="eyebrow">Shop by Collection</span>
          <h2 id="collections-heading">
            The Signature <span className="grad-text">Edits.</span>
          </h2>
        </div>
        <p className="head-note">
          Four editorial silhouettes framed by proportion and colour restraint. Campaign visuals shown represent collection mood styling.
        </p>
      </div>

      <div className="moods-grid" data-reveal>
        {moods.map((m) => (
          <Link href={`/collections/${m.handle}`} className="mood mood-lg" key={m.label}>
            <div className="mood-frame mood-frame-lg">
              <svg className="finial" viewBox="0 0 20 30" aria-hidden="true">
                <path
                  d="M10 0 L12 6 L10 8 L8 6Z M7 9h6l-1 4H8z M5 14h10l-2 6H7z M9 20h2v10H9z"
                  fill="#9F8156"
                />
              </svg>
              <div className="arch-gold">
                <div className="arch-ivory">
                  <div className="arch-img">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={m.image}
                      alt={`${m.label} editorial campaign`}
                      className="arch-photo"
                      loading="lazy"
                    />
                  </div>
                </div>
              </div>
            </div>
            <span className="mood-label">{m.label}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

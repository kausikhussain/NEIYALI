import type { Metadata } from "next";
import Link from "next/link";
import StoreShell from "@/components/StoreShell";
import { JOURNAL_ARTICLES } from "@/lib/config/brand-cms";
import { ArrowUR } from "@/components/Icons";

export const metadata: Metadata = {
  title: "Textile Journal",
  description:
    "Notes on South Indian silk architecture, Korvai border mechanics, anisotropic sheen, and heirloom textile care.",
  alternates: { canonical: "/journal" },
};

export default function JournalPage() {
  return (
    <StoreShell>
      <main className="journal-page section">
        <header className="shop-header">
          <span className="eyebrow">EDITORIAL ESSAYS</span>
          <h1>Textile Journal</h1>
          <p className="shop-subtitle">
            Notes on weave geometry, silk optics, and conservation from the NEIYALI studio.
          </p>
        </header>

        <div className="journal-grid">
          {JOURNAL_ARTICLES.map((art) => (
            <Link key={art.slug} href={`/journal/${art.slug}`} className="journal-card">
              <div className="journal-card-media">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={art.coverImage} alt={art.coverAlt} loading="lazy" />
              </div>
              <div className="journal-card-body">
                <span className="eyebrow">
                  {art.category} · {art.readTime}
                </span>
                <h2>{art.title}</h2>
                <p>{art.excerpt}</p>
                <span className="inline-cta">
                  Read Essay <ArrowUR size={14} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </main>
    </StoreShell>
  );
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import StoreShell from "@/components/StoreShell";
import { JOURNAL_ARTICLES } from "@/lib/config/brand-cms";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return JOURNAL_ARTICLES.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = JOURNAL_ARTICLES.find((a) => a.slug === slug);
  if (!article) return { title: "Essay Not Found" };

  return {
    title: article.title,
    description: article.excerpt,
    alternates: { canonical: `/journal/${article.slug}` },
  };
}

export default async function JournalArticlePage({ params }: Props) {
  const { slug } = await params;
  const article = JOURNAL_ARTICLES.find((a) => a.slug === slug);
  if (!article) notFound();

  return (
    <StoreShell>
      <main className="policy-page section">
        <Link href="/journal" className="inline-link" style={{ display: "inline-block", marginBottom: "18px" }}>
          ← Back to Textile Journal
        </Link>
        <span className="eyebrow">
          {article.category} · {article.readTime}
        </span>
        <h1>{article.title}</h1>
        <p className="policy-date">{article.excerpt}</p>

        <div className="craft-banner-media" style={{ marginBottom: "36px" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={article.coverImage} alt={article.coverAlt} />
        </div>

        <div className="policy-content">
          {article.sections.map((sec) => (
            <section key={sec.heading}>
              <h2>{sec.heading}</h2>
              {sec.paragraphs.map((p, idx) => (
                <p key={idx} style={{ marginBottom: "14px" }}>
                  {p}
                </p>
              ))}
            </section>
          ))}
        </div>
      </main>
    </StoreShell>
  );
}

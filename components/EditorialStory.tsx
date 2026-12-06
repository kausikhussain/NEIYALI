import Link from "next/link";
import { EDITORIAL_STORIES } from "@/lib/config/brand-cms";
import { ArrowUR } from "./Icons";

export default function EditorialStory() {
  return (
    <section className="section editorial-stories" aria-label="Editorial Storytelling">
      {EDITORIAL_STORIES.map((story, idx) => (
        <article
          key={story.id}
          id={story.id}
          className={`editorial-spread ${idx % 2 === 1 ? "reverse" : ""}`}
          data-reveal
        >
          <div className="editorial-media">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={story.image} alt={story.imageAlt} loading="lazy" />
          </div>
          <div className="editorial-copy">
            <span className="eyebrow">{story.eyebrow}</span>
            <h2>{story.title}</h2>
            <p className="editorial-subtitle">{story.subtitle}</p>
            <p className="editorial-body">{story.body}</p>
            <Link href={story.ctaHref} className="btn btn-maroon">
              <span>{story.ctaLabel}</span>
              <span className="btn-dot">
                <ArrowUR size={14} />
              </span>
            </Link>
          </div>
        </article>
      ))}
    </section>
  );
}

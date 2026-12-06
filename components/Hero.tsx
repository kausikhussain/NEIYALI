"use client";
import Link from "next/link";
import { ArrowUR } from "./Icons";

export default function Hero() {
  return (
    <section id="home" className="hero">
      {/* Direct img ensures instant LCP without waiting for JavaScript or WebGL hydration */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/campaign/hero-editorial.jpg"
        alt="NEIYALI editorial silk campaign in heritage colonnade light"
        className="hero-bg-img"
        fetchPriority="high"
      />
      <div className="hero-shade" aria-hidden="true" />
      <div className="hero-content">
        <span className="hero-badge">
          <i aria-hidden="true" /> NEIYALI · INDIAN SILK ATELIER
        </span>
        <h1>An Art Woven Through Generations.</h1>
        <p>
          Architectural Indian silks composed around restraint, luminous drape, and quiet zari proportion—experienced online through tactile 3D cloth physics and curated commerce.
        </p>
        <div className="hero-ctas">
          <Link href="/collections" className="btn btn-maroon btn-lg">
            <span>Explore Collections</span>
            <span className="btn-dot">
              <ArrowUR size={14} />
            </span>
          </Link>
          <a href="#rack" className="btn btn-white btn-lg">
            <span>Enter 3D Silk Studio</span>
            <span className="btn-dot maroon">
              <ArrowUR size={14} />
            </span>
          </a>
        </div>
      </div>
      <span className="hero-caption">Editorial Campaign Study · Archive Preview</span>
    </section>
  );
}

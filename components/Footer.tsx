"use client";
import Link from "next/link";
import { NeiyaliCrest } from "./Icons";
import CurrencySelector from "./CurrencySelector";
import { getBrandConfig } from "@/lib/config/brand-cms";

export default function Footer() {
  const brand = getBrandConfig();

  return (
    <footer id="footer" className="footer">
      <div className="footer-top" data-reveal>
        <h2>
          An Art Woven
          <br />
          Through <em>Generations.</em>
        </h2>
        <div className="footer-mark">
          <NeiyaliCrest size={42} />
          <span>NEIYALI</span>
        </div>
      </div>

      <div className="footer-grid" data-reveal>
        <div>
          <h5>Collections</h5>
          <Link href="/shop">Shop All Sarees</Link>
          <Link href="/collections/bridal-collection">Wedding &amp; Bridal</Link>
          <Link href="/collections/signature-collection">Signature Collection</Link>
          <Link href="/collections/festive-collection">Festive Collection</Link>
          <Link href="/collections/everyday-elegance">Everyday Elegance</Link>
          <Link href="/collections/premium-silk-collection">Premium Silk Collection</Link>
        </div>

        <div>
          <h5>The House</h5>
          <Link href="/about">Our Story</Link>
          <Link href="/craftsmanship">Craftsmanship</Link>
          <Link href="/journal">Textile Journal</Link>
          <Link href="/care">Silk Care Guide</Link>
          <Link href="/faq">Frequently Asked</Link>
        </div>

        <div>
          <h5>Client Care &amp; Legal</h5>
          <Link href="/policies/shipping">Shipping Policy</Link>
          <Link href="/policies/returns">Return &amp; Refund Policy</Link>
          <Link href="/policies/authenticity">Material Verification Standards</Link>
          <Link href="/policies/privacy">Privacy Policy</Link>
          <Link href="/policies/terms">Terms &amp; Conditions</Link>
          <Link href="/policies/contact">Contact &amp; Inquiries</Link>
        </div>

        <div>
          <h5>Business &amp; Region</h5>
          {brand.legalEntityName ? (
            <p>{brand.legalEntityName}</p>
          ) : (
            <p>Business entity &amp; GSTIN configured in CMS upon launch.</p>
          )}
          {brand.gstin && <p>GSTIN: {brand.gstin}</p>}
          {brand.atelierAddress && <p>{brand.atelierAddress}</p>}
          {brand.conciergeEmail && (
            <p>
              Email:{" "}
              <a href={`mailto:${brand.conciergeEmail}`} className="inline-link">
                {brand.conciergeEmail}
              </a>
            </p>
          )}
          {brand.conciergePhone && (
            <p>
              Phone:{" "}
              <a href={`tel:${brand.conciergePhone.replace(/\s+/g, "")}`} className="inline-link">
                {brand.conciergePhone}
              </a>
            </p>
          )}
          <div style={{ marginTop: "14px" }}>
            <CurrencySelector />
          </div>
        </div>
      </div>

      <div className="footer-base">
        <span>© {new Date().getFullYear()} NEIYALI · An Art Woven Through Generations.</span>
        <span>NEIYALI Atelier · Secure Encrypted Commerce</span>
      </div>
    </footer>
  );
}

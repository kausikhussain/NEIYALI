import type { Metadata } from "next";
import Link from "next/link";
import StoreShell from "@/components/StoreShell";
import { ArrowR } from "@/components/Icons";

export const metadata: Metadata = {
  title: "Frequently Asked Questions",
  description:
    "Clear answers regarding catalog synchronization, material verification, domestic/international checkout, and returns.",
  alternates: { canonical: "/faq" },
};

export default function FAQPage() {
  const faqs = [
    {
      q: "How are material specifications and certifications verified?",
      a: "NEIYALI displays Silk Mark, pure mulberry silk composition, handloom provenance, or GI tags strictly when the individual SKU carries verified merchant metafields in Shopify Admin. Staging specimen items explicitly display 'Pending SKU Verification'.",
    },
    {
      q: "Why does the product catalog clearly separate campaign photography from product views?",
      a: "Campaign portraits illustrate mood, draping proportion, and colour stories. Actual purchasable SKUs present photography uploaded specifically for that item in Shopify Admin or interactive 3D/swatch previews during pre-launch setup.",
    },
    {
      q: "What payment methods are supported for India and international customers?",
      a: "Checkout routes through Shopify Hosted Checkout (or server-signed Razorpay integration for INR). Depending on merchant configuration in Shopify Admin, patrons can settle orders using Indian UPI, RuPay, NetBanking, and international credit/debit cards.",
    },
    {
      q: "How are international currencies and taxes handled?",
      a: "Primary base pricing is stored in INR. International localized currencies activate automatically via Shopify Markets (@inContext) without hardcoded conversion rates. Applicable taxes, duties, and shipping rates calculate transparently at checkout.",
    },
    {
      q: "Can blouse sizing notes be attached to my order?",
      a: "Yes. On the product detail page, you can select standard unstitched preference or attach a reference bust measurement note directly to your line item prior to adding to bag.",
    },
  ];

  return (
    <StoreShell>
      <main className="faq-page section">
        <header className="faq-header">
          <span className="eyebrow">CLIENT ASSISTANCE</span>
          <h1>Frequently Asked Questions</h1>
          <p className="faq-lead">
            Straightforward details about commerce architecture, material verification, shipping, and policy standards.
          </p>
        </header>

        <div className="faq-list">
          {faqs.map((faq) => (
            <div key={faq.q} className="faq-item">
              <h3 className="faq-question">
                <span className="faq-q-badge">Q</span>
                <span>{faq.q}</span>
              </h3>
              <p className="faq-answer">{faq.a}</p>
            </div>
          ))}
        </div>

        <div className="faq-contact-card">
          <h3>Need Further Clarification?</h3>
          <p>Submit an inquiry through our client desk or inspect our full policy documents.</p>
          <div className="faq-cta-group">
            <Link href="/policies/contact" className="btn btn-maroon">
              <span>Contact Inquiry Desk</span>
              <span className="btn-dot">
                <ArrowR size={15} />
              </span>
            </Link>
            <Link href="/shop" className="btn btn-white">
              <span>View Shop</span>
            </Link>
          </div>
        </div>
      </main>
    </StoreShell>
  );
}

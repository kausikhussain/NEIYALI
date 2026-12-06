import type { Metadata } from "next";
import StoreShell from "@/components/StoreShell";
import ContactForm from "@/components/ContactForm";
import { getBrandConfig } from "@/lib/config/brand-cms";

export const metadata: Metadata = {
  title: "Contact & Inquiries",
  description:
    "Connect with the NEIYALI client desk for weave inquiries, orders, or virtual appointments.",
  alternates: { canonical: "/policies/contact" },
};

export default function ContactPage() {
  const brand = getBrandConfig();

  return (
    <StoreShell>
      <main className="policy-page section">
        <span className="eyebrow">CLIENT CONCIERGE</span>
        <h1>Contact &amp; Client Desk</h1>
        <p className="policy-date">
          Submit general inquiries, collection questions, or order assistance requests below.
        </p>

        <div className="contact-layout">
          <ContactForm />

          <aside className="contact-cms-card">
            <span className="eyebrow">OWNER CMS DETAILS</span>
            <h3>Verified Business Information</h3>
            <ul>
              <li>
                <strong>Legal Entity:</strong>{" "}
                {brand.legalEntityName || "Pending owner configuration (NEXT_PUBLIC_LEGAL_ENTITY_NAME)"}
              </li>
              <li>
                <strong>GSTIN:</strong>{" "}
                {brand.gstin || "Pending owner configuration (NEXT_PUBLIC_GSTIN)"}
              </li>
              <li>
                <strong>Atelier Address:</strong>{" "}
                {brand.atelierAddress || "Pending owner configuration (NEXT_PUBLIC_ATELIER_ADDRESS)"}
              </li>
              <li>
                <strong>Email Desk:</strong>{" "}
                {brand.conciergeEmail ? (
                  <a href={`mailto:${brand.conciergeEmail}`} className="inline-link">
                    {brand.conciergeEmail}
                  </a>
                ) : (
                  "Pending owner configuration (NEXT_PUBLIC_CONCIERGE_EMAIL)"
                )}
              </li>
              <li>
                <strong>Concierge Phone:</strong>{" "}
                {brand.conciergePhone ? (
                  <a href={`tel:${brand.conciergePhone.replace(/\s+/g, "")}`} className="inline-link">
                    {brand.conciergePhone}
                  </a>
                ) : (
                  "Pending owner configuration (NEXT_PUBLIC_CONCIERGE_PHONE)"
                )}
              </li>
              <li>
                <strong>Grievance Officer:</strong>{" "}
                {brand.grievanceOfficerName || "Pending owner configuration (NEXT_PUBLIC_GRIEVANCE_OFFICER)"}
              </li>
            </ul>
          </aside>
        </div>
      </main>
    </StoreShell>
  );
}

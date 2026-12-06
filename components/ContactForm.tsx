"use client";
import { useState } from "react";
import { ArrowR } from "./Icons";

export default function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [websiteHp, setWebsiteHp] = useState("");
  const [status, setStatus] = useState<{ kind: "idle" | "busy" | "ok" | "err"; msg?: string }>({
    kind: "idle",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus({ kind: "busy" });

    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "contact",
          name,
          email,
          phone,
          subject,
          message,
          websiteHp,
        }),
      });
      const data = await res.json();
      if (res.ok && data.delivered) {
        setStatus({
          kind: "ok",
          msg: "Your message has been sent cleanly to the NEIYALI client desk.",
        });
        setName("");
        setEmail("");
        setPhone("");
        setSubject("");
        setMessage("");
      } else {
        setStatus({
          kind: "err",
          msg:
            data.message ||
            "Transactional email service is not configured yet in this environment.",
        });
      }
    } catch {
      setStatus({
        kind: "err",
        msg: "Network error submitting message. Please retry later.",
      });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="checkout-main-form contact-form-card">
      <h2 className="form-section-title">Direct Client Desk Inquiry</h2>
      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hp-field"
        value={websiteHp}
        onChange={(e) => setWebsiteHp(e.target.value)}
      />

      {status.msg && (
        <div
          className={status.kind === "ok" ? "confirmed-dispatch-card" : "checkout-staging-alert"}
          role="status"
        >
          <span>{status.msg}</span>
        </div>
      )}

      <div className="form-row-2">
        <div className="form-field">
          <label htmlFor="cf-name">Full Name *</label>
          <input
            id="cf-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div className="form-field">
          <label htmlFor="cf-email">Email Address *</label>
          <input
            id="cf-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
      </div>

      <div className="form-row-2">
        <div className="form-field">
          <label htmlFor="cf-phone">Phone (Optional)</label>
          <input
            id="cf-phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </div>
        <div className="form-field">
          <label htmlFor="cf-subject">Subject</label>
          <input
            id="cf-subject"
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
          />
        </div>
      </div>

      <div className="form-field">
        <label htmlFor="cf-message">Inquiry Details *</label>
        <textarea
          id="cf-message"
          rows={4}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
      </div>

      <div>
        <button type="submit" disabled={status.kind === "busy"} className="btn btn-maroon btn-lg">
          <span>{status.kind === "busy" ? "Sending..." : "Submit Inquiry"}</span>
          <span className="btn-dot">
            <ArrowR size={15} />
          </span>
        </button>
      </div>
    </form>
  );
}

"use client";
import { useState } from "react";
import Link from "next/link";

export default function PhilosophySection() {
  const [email, setEmail] = useState("");
  const [websiteHp, setWebsiteHp] = useState("");
  const [unsubscribeMode, setUnsubscribeMode] = useState(false);
  const [status, setStatus] = useState<{ kind: "idle" | "busy" | "ok" | "notice"; msg?: string }>({
    kind: "idle",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus({ kind: "busy" });

    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: unsubscribeMode ? "newsletter_unsubscribe" : "newsletter",
          email,
          websiteHp,
        }),
      });
      const data = await res.json();
      if (res.ok && data.delivered) {
        setStatus({
          kind: "ok",
          msg:
            data.message ||
            "Thank you. Your address has been registered with NEIYALI Atelier correspondence.",
        });
        setEmail("");
      } else {
        setStatus({
          kind: "notice",
          msg:
            data.message ||
            data.error ||
            "Newsletter email provider is not yet configured in this environment. No subscription was saved.",
        });
      }
    } catch {
      setStatus({
        kind: "notice",
        msg: "Unable to connect to the subscription service right now.",
      });
    }
  };

  return (
    <section className="section philosophy-section" aria-labelledby="philosophy-heading">
      <div className="philosophy-grid" data-reveal>
        <div className="philosophy-quote">
          <span className="eyebrow">House Philosophy</span>
          <blockquote id="philosophy-heading">
            “True luxury resides in honesty of construction, quiet clarity of material, and silhouettes designed to belong across generations.”
          </blockquote>
          <p>
            Discover care practices, transparent policies, and weave notes—or receive occasional correspondence when new editions enter the archive.
          </p>
          <div className="philosophy-links">
            <Link href="/about">Our Story →</Link>
            <Link href="/care">Silk Conservation Guide →</Link>
          </div>
        </div>

        <form className="newsletter-card" onSubmit={handleSubmit}>
          <span className="eyebrow">Correspondence</span>
          <h3>Letters from NEIYALI</h3>
          <p>
            {unsubscribeMode
              ? "Enter your subscribed email below to opt out of future NEIYALI mailings."
              : "Seasonal collection notes, textile essays, and private exhibition invitations."}
          </p>
          {/* Honeypot spam protection field */}
          <input
            type="text"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="hp-field"
            value={websiteHp}
            onChange={(e) => setWebsiteHp(e.target.value)}
          />
          <div className="newsletter-input-group">
            <label htmlFor="newsletter-email" className="sr-only">
              Email Address
            </label>
            <input
              id="newsletter-email"
              type="email"
              required
              placeholder="patron@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <button
              type="submit"
              disabled={status.kind === "busy"}
              className="btn btn-maroon"
            >
              {status.kind === "busy"
                ? "Processing..."
                : unsubscribeMode
                  ? "Unsubscribe"
                  : "Subscribe"}
            </button>
          </div>
          <div style={{ marginTop: "10px", fontSize: "12.5px" }}>
            <button
              type="button"
              onClick={() => {
                setUnsubscribeMode((v) => !v);
                setStatus({ kind: "idle" });
              }}
              className="inline-link"
            >
              {unsubscribeMode ? "← Back to subscribe" : "Need to unsubscribe?"}
            </button>
          </div>
          {status.msg && (
            <p
              className={`newsletter-feedback ${status.kind === "ok" ? "ok" : "notice"}`}
              role="status"
            >
              {status.msg}
            </p>
          )}
        </form>
      </div>
    </section>
  );
}

"use client";
import { useState } from "react";
import { useBag } from "./store";
import { Close, Video, MessageCircle, ArrowR } from "./Icons";
import { getBrandConfig } from "@/lib/config/brand-cms";

export default function VideoConciergeModal() {
  const { isConciergeOpen, closeConcierge } = useBag();
  const brand = getBrandConfig();

  const [date, setDate] = useState("");
  const [time, setTime] = useState("11:00 AM – 12:00 PM IST");
  const [collection, setCollection] = useState("Bridal Archive");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [websiteHp, setWebsiteHp] = useState("");
  const [status, setStatus] = useState<{ kind: "idle" | "busy" | "ok" | "notice"; msg?: string }>({
    kind: "idle",
  });

  if (!isConciergeOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus({ kind: "busy" });
    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "consultation",
          name,
          email,
          phone,
          preferredDate: date || "Flexible",
          preferredSlot: time,
          subject: `Virtual Styling Request: ${collection}`,
          message: `Collection focus: ${collection}`,
          websiteHp,
        }),
      });
      const data = await res.json();
      if (res.ok && data.delivered) {
        setStatus({
          kind: "ok",
          msg: "Your consultation inquiry has been transmitted to our atelier desk.",
        });
      } else {
        setStatus({
          kind: "notice",
          msg:
            data.message ||
            "Email delivery service is not configured yet in this environment. Appointment confirmation could not be emailed.",
        });
      }
    } catch {
      setStatus({
        kind: "notice",
        msg: "Unable to send inquiry right now. Please try again later.",
      });
    }
  };

  const whatsappClean = brand.whatsappNumber?.replace(/\D/g, "") || "";
  const whatsappUrl = whatsappClean
    ? `https://wa.me/${whatsappClean}?text=${encodeURIComponent(
        `Hello NEIYALI Concierge, I would like to request a virtual viewing focusing on ${collection}.`
      )}`
    : null;

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Private Styling Concierge"
      onClick={closeConcierge}
    >
      <div className="modal-container concierge-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title-group">
            <span className="eyebrow">NEIYALI · PRIVATE CONCIERGE</span>
            <h3 className="modal-title">Request a Virtual Silk Viewing</h3>
          </div>
          <button
            type="button"
            className="modal-close"
            onClick={closeConcierge}
            aria-label="Close modal"
          >
            <Close size={20} />
          </button>
        </div>

        {status.kind === "ok" ? (
          <div className="order-confirmed-view">
            <div className="confirmed-icon-wrap">
              <Video size={34} className="gold-text" />
            </div>
            <span className="eyebrow center">INQUIRY SENT</span>
            <h2>Request Received</h2>
            <p className="order-note">{status.msg}</p>
            <button type="button" onClick={closeConcierge} className="btn btn-white">
              Close
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="modal-form">
            <input
              type="text"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              className="hp-field"
              value={websiteHp}
              onChange={(e) => setWebsiteHp(e.target.value)}
            />
            <p className="concierge-intro-text">
              Request a guided virtual drape review to inspect colour accuracy, border proportions, and pallu finish prior to ordering.
            </p>

            {status.kind === "notice" && (
              <div className="checkout-staging-alert" role="status">
                <span>{status.msg}</span>
              </div>
            )}

            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="vc-name">Full Name *</label>
                <input
                  id="vc-name"
                  required
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label htmlFor="vc-email">Email Address *</label>
                <input
                  id="vc-email"
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="vc-phone">Phone / WhatsApp *</label>
                <input
                  id="vc-phone"
                  required
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label htmlFor="vc-col">Collection Focus</label>
                <select
                  id="vc-col"
                  value={collection}
                  onChange={(e) => setCollection(e.target.value)}
                >
                  <option value="Bridal Archive">Wedding &amp; Bridal Collection</option>
                  <option value="Signature Collection">Signature Collection</option>
                  <option value="Festive Collection">Festive Collection</option>
                  <option value="Premium Silk Collection">Premium Silk Collection</option>
                </select>
              </div>
            </div>

            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="vc-date">Preferred Date</label>
                <input
                  id="vc-date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label htmlFor="vc-time">Preferred Window</label>
                <select id="vc-time" value={time} onChange={(e) => setTime(e.target.value)}>
                  <option value="11:00 AM – 12:00 PM IST">11:00 AM – 12:00 PM IST</option>
                  <option value="03:00 PM – 04:00 PM IST">03:00 PM – 04:00 PM IST</option>
                  <option value="06:00 PM – 07:00 PM IST">06:00 PM – 07:00 PM IST</option>
                </select>
              </div>
            </div>

            <div className="modal-actions">
              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-white btn-sm"
                >
                  <MessageCircle size={15} />
                  <span>Open WhatsApp</span>
                </a>
              )}
              <button
                type="submit"
                disabled={status.kind === "busy"}
                className="btn btn-maroon btn-lg"
              >
                <span>{status.kind === "busy" ? "Submitting..." : "Send Viewing Request"}</span>
                <span className="btn-dot">
                  <ArrowR size={15} />
                </span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

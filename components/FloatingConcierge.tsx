"use client";
import { useBag } from "./store";
import { Video } from "./Icons";

export default function FloatingConcierge() {
  const { openConcierge } = useBag();

  return (
    <button
      type="button"
      onClick={openConcierge}
      className="floating-concierge"
      aria-label="Request Virtual Styling Concierge"
    >
      <Video size={16} />
      <span className="concierge-text">Virtual Concierge</span>
    </button>
  );
}

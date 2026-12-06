"use client";
import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { NeiyaliCrest } from "./Icons";

const Curtain3D = dynamic(() => import("./three/Curtain3D"), { ssr: false });

/* Restraint-first wine-and-gold silk reveal; immediately bypasses when user prefers reduced motion
   so initial page paint and navigation are instantaneous without blocking scroll. */
export default function Intro() {
  const [phase, setPhase] = useState<"closed" | "opening" | "fading" | "gone">("closed");
  const [webgl, setWebgl] = useState(true);
  const [checkedMotion, setCheckedMotion] = useState(false);

  useEffect(() => {
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    if (reduce) {
      setPhase("gone");
      setCheckedMotion(true);
      return;
    }
    setCheckedMotion(true);
    const t1 = setTimeout(() => setPhase((p) => (p === "closed" ? "opening" : p)), 900);
    const t2 = setTimeout(() => setPhase("gone"), 3200);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  useEffect(() => {
    if (phase === "fading") {
      const t = setTimeout(() => setPhase("gone"), 420);
      return () => clearTimeout(t);
    }
    if (phase === "opening" && !webgl) {
      const t = setTimeout(() => setPhase("gone"), 900);
      return () => clearTimeout(t);
    }
  }, [phase, webgl]);

  if (!checkedMotion || phase === "gone") return null;

  return (
    <div
      className={`intro ${phase} ${webgl ? "is3d" : ""}`}
      aria-hidden="true"
      onClick={() => setPhase("fading")}
      title="Click to enter showroom"
    >
      {webgl ? (
        <Curtain3D openAt={900} onDone={() => setPhase("fading")} onFail={() => setWebgl(false)} />
      ) : (
        <>
          <div className="curtain-half l" />
          <div className="curtain-half r" />
        </>
      )}
      <div className="intro-logo">
        <NeiyaliCrest size={48} />
        <span>NEIYALI</span>
        <small>AN ART WOVEN THROUGH GENERATIONS</small>
      </div>
    </div>
  );
}

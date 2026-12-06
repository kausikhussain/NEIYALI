"use client";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { createStage } from "@/lib/silk/stage";
import { repaintSilk, silkMaterial, silkTextures, type SilkSpec, type SilkTextures } from "@/lib/silk/texture";
import { probeWebGLCapabilities } from "@/lib/silk/webgl";
import { weaveSilks, inr } from "@/lib/data";

const ribbonSpec = (i: number): SilkSpec => ({
  base: weaveSilks[i].base,
  accent: weaveSilks[i].zari,
  zari: weaveSilks[i].zari,
  pattern: "butta",
  shape: "ribbon",
});

export default function Weave() {
  const host = useRef<HTMLDivElement>(null);
  const section = useRef<HTMLElement>(null);
  const [picked, setPicked] = useState<number[]>([0, 2, 4]);
  const [fallback, setFallback] = useState(false);
  const textures = useRef<SilkTextures[]>([]);
  const pickedRef = useRef(picked);

  useEffect(() => {
    const cap = probeWebGLCapabilities();
    if (cap.tier === "fallback") {
      setFallback(true);
      return;
    }

    const el = host.current;
    if (!el) return;

    const SEG = cap.tier === "high" ? 240 : 140;
    const LEN = 18;
    const texW = cap.tier === "high" ? 1024 : 512;

    let stage: ReturnType<typeof createStage>;
    try {
      stage = createStage(el, {
        fov: 32,
        cam: [0, 0, 10],
        exposure: 1.08,
        maxPixelRatio: cap.tier === "high" ? 1.5 : 1.0,
        onContextLost: () => setFallback(true),
      });
    } catch {
      setFallback(true);
      return;
    }

    const { scene } = stage;
    const ribbons: { geo: THREE.BufferGeometry; pos: Float32Array }[] = [];
    textures.current = [];

    for (let r = 0; r < 3; r++) {
      const spec = ribbonSpec(pickedRef.current[r]);
      const tex = silkTextures(spec, texW, 128);
      [tex.map, tex.orm, tex.bump].forEach((t) => {
        t.wrapS = THREE.RepeatWrapping;
        t.repeat.set(4, 1);
      });
      textures.current.push(tex);
      const pos = new Float32Array((SEG + 1) * 2 * 3);
      const uv = new Float32Array((SEG + 1) * 2 * 2);
      const idx: number[] = [];
      for (let s = 0; s <= SEG; s++) {
        uv.set([s / SEG, 0, s / SEG, 1], s * 4);
        if (s < SEG) {
          const a = s * 2;
          idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
        }
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
      geo.setIndex(idx);
      const mat = silkMaterial(tex, spec);
      scene.add(new THREE.Mesh(geo, mat));
      ribbons.push({ geo, pos });
    }

    let braid = 0;
    const t0 = performance.now() / 1000;
    stage.start((_dt, now) => {
      const t = now - t0;
      const rect = section.current?.getBoundingClientRect();
      const p = rect
        ? Math.min(1, Math.max(0, (window.innerHeight - rect.top) / (rect.height + window.innerHeight * 0.3)))
        : 0.5;
      const target = Math.min(1, Math.max(0, (p - 0.3) / 0.35));
      braid += (target - braid) * 0.06;
      const b = braid * braid * (3 - 2 * braid);

      ribbons.forEach(({ geo, pos }, r) => {
        for (let s = 0; s <= SEG; s++) {
          const u = s / SEG;
          const x = (u - 0.5) * LEN;
          const fy = Math.sin(u * 5 + t * 0.65 + r * 1.7) * 0.52 + (r - 1) * 0.9;
          const fz = Math.cos(u * 3.4 + t * 0.48 + r) * 0.55;
          const fa = Math.sin(u * 4.2 + t * 0.8 + r * 2.1) * 1.0;

          const ph = u * Math.PI * 2 * 3.0 - t * 0.8 + (r * Math.PI * 2) / 3;
          const by = Math.sin(ph) * 0.48;
          const bz = Math.cos(ph) * 0.6;
          const ba = ph + Math.PI * 0.35;

          const cy = fy + (by - fy) * b;
          const cz = fz + (bz - fz) * b;
          const ang = fa + (ba - fa) * b;
          const hw = (0.48 + (0.32 - 0.48) * b) * (0.85 + 0.15 * Math.sin(u * 9 + r));
          const dy = Math.cos(ang) * hw;
          const dz = Math.sin(ang) * hw;
          pos.set([x, cy + dy, cz + dz, x, cy - dy, cz - dz], s * 6);
        }
        geo.attributes.position.needsUpdate = true;
        geo.computeVertexNormals();
      });
    });

    return () => {
      ribbons.forEach(({ geo }) => geo.dispose());
      textures.current.forEach((t) => t.dispose());
      stage.dispose();
    };
  }, []);

  useEffect(() => {
    pickedRef.current = picked;
    textures.current.forEach((t, i) => repaintSilk(t, ribbonSpec(picked[i])));
  }, [picked]);

  const pick = (i: number) =>
    setPicked((p) => {
      if (p.includes(i)) return p;
      return [...p.slice(1), i];
    });

  const total = picked.reduce((s, i) => s + weaveSilks[i].price, 0);
  const name = picked.map((i) => weaveSilks[i].name).join(" · ");

  return (
    <section id="weave" ref={section} className="section weave">
      <div className="weave-top">
        <span className="eyebrow">A Study in Chromatics &amp; Texture</span>
        <span className="weave-kicker">Interactive 3D silk drape simulator · Explore harmonic pairings</span>
      </div>
      <h2 className="weave-title" data-reveal>
        Three tones, <span className="grad-text">one harmonic weave.</span>
      </h2>

      {fallback ? (
        <div className="weave-fallback" aria-label={`Silk harmony palette: ${name}`}>
          <svg viewBox="0 0 1200 280" preserveAspectRatio="none" className="weave-fallback-svg">
            {picked.map((idx, row) => {
              const s = weaveSilks[idx];
              const y = 60 + row * 72;
              return (
                <g key={s.name}>
                  <path
                    d={`M 0 ${y} Q 300 ${y - 42}, 600 ${y} T 1200 ${y}`}
                    stroke={s.base}
                    strokeWidth="44"
                    fill="none"
                    strokeLinecap="round"
                  />
                  <path
                    d={`M 0 ${y} Q 300 ${y - 42}, 600 ${y} T 1200 ${y}`}
                    stroke={s.zari}
                    strokeWidth="4"
                    strokeDasharray="8 6"
                    fill="none"
                    opacity="0.75"
                  />
                </g>
              );
            })}
          </svg>
        </div>
      ) : (
        <div ref={host} className="weave-canvas" />
      )}

      <div className="weave-bottom">
        <ul className="weave-list">
          {picked.map((i) => (
            <li key={weaveSilks[i].name}>
              <i style={{ background: weaveSilks[i].base }} />
              <span>{weaveSilks[i].name}</span>
              <span className="weave-spec-price">{inr(weaveSilks[i].price)}</span>
            </li>
          ))}
        </ul>

        <div className="weave-pick">
          <small>Select tones to explore warp-and-weft interplay</small>
          <div className="swatches" role="group" aria-label="Silk palette swatches">
            {weaveSilks.map((s, i) => (
              <button
                key={s.name}
                type="button"
                className={`swatch ${picked.includes(i) ? "on" : ""}`}
                style={{ background: `radial-gradient(circle at 35% 30%, ${s.zari} 0 12%, ${s.base} 13%)` }}
                onClick={() => pick(i)}
                aria-label={`Select ${s.name}`}
                aria-pressed={picked.includes(i)}
                title={s.name}
              />
            ))}
          </div>
          <span className="weave-name">{name}</span>
        </div>

        <div className="weave-price">
          <span className="gold-chip">Tonal Study</span>
          <small className="weave-price-note">Indicative studio combination: {inr(total)}</small>
          <a href="/shop" className="btn btn-maroon">
            Browse Matching Archive
          </a>
        </div>
      </div>
    </section>
  );
}

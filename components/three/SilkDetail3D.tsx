"use client";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import type { RackItem } from "@/lib/data";
import { createStage } from "@/lib/silk/stage";
import { clearHangerCache, Garment, kindOf } from "@/lib/silk/garment";
import { probeWebGLCapabilities } from "@/lib/silk/webgl";
import Art from "@/components/Art";

/* One garment lifted off the rail: anisotropic silk physics + front/back spin + accessible 2D fallback. */
export default function SilkDetail3D({
  item,
  side,
  force2D = false,
}: {
  item: RackItem;
  side: "front" | "back";
  force2D?: boolean;
}) {
  const host = useRef<HTMLDivElement>(null);
  const sideRef = useRef(side);
  sideRef.current = side;
  const kind = kindOf(item);
  const [fallback, setFallback] = useState(force2D);

  useEffect(() => {
    setFallback(force2D);
  }, [force2D]);

  useEffect(() => {
    if (fallback) return;
    const cap = probeWebGLCapabilities();
    if (cap.tier === "fallback") {
      setFallback(true);
      return;
    }

    const el = host.current;
    if (!el) return;

    const tall = kind === "saree" || kind === "halfsaree";
    const camY = tall ? -0.78 : -0.42;
    const camZ = tall ? 4.1 : 2.75;

    let stage: ReturnType<typeof createStage>;
    try {
      stage = createStage(el, {
        fov: 28,
        cam: [0, camY, camZ],
        look: [0, camY, 0],
        shadows: cap.tier === "high",
        maxPixelRatio: cap.tier === "high" ? 1.65 : 1.15,
        onContextLost: () => setFallback(true),
      });
    } catch {
      setFallback(true);
      return;
    }

    const meshRes: [number, number] = cap.tier === "high" ? [24, 36] : [14, 22];
    const texRes: [number, number] = cap.tier === "high" ? [512, 768] : [384, 576];
    const g = new Garment(kind, item.colors, item.pattern, meshRes, texRes, cap.tier === "high");
    g.turbulence = 0.42;
    stage.scene.add(g.group);

    let rot = 0;
    let drag = 0;
    let dragging = false;
    let lx = NaN;
    let ly = NaN;
    let born = 0;
    let camTargetX = 0;
    let camTargetY = 0;

    const ray = new THREE.Raycaster();
    const ndc = new THREE.Vector2();

    const down = (e: PointerEvent) => {
      dragging = true;
      lx = e.clientX;
      el.setPointerCapture(e.pointerId);
    };

    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const nx = ((e.clientX - r.left) / Math.max(1, r.width)) * 2 - 1;
      const ny = -((e.clientY - r.top) / Math.max(1, r.height)) * 2 + 1;
      camTargetX = nx * 0.14;
      camTargetY = ny * 0.08;

      if (Number.isNaN(lx)) {
        lx = e.clientX;
        ly = e.clientY;
        return;
      }
      if (dragging) {
        drag += (e.clientX - lx) * 0.012;
      } else {
        ndc.set(nx, ny);
        ray.setFromCamera(ndc, stage.camera);
        const hit = ray.intersectObject(g.mesh, false)[0];
        if (hit) g.poke(hit.point, (e.clientX - lx) * 0.4, -(e.clientY - ly) * 0.4, 0.01);
      }
      lx = e.clientX;
      ly = e.clientY;
    };

    const up = () => {
      dragging = false;
    };

    const leave = () => {
      dragging = false;
      camTargetX = 0;
      camTargetY = 0;
    };

    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("pointerleave", leave);

    stage.start((dt, t) => {
      born = Math.max(0, Math.min(1, born + dt * 1.6));
      const e = 1 - Math.pow(1 - born, 3);
      g.group.position.y = (1 - e) * -0.5;
      g.group.scale.setScalar(0.68 + 0.32 * e);

      if (!dragging) drag *= 1 - Math.min(1, dt * 2.5);
      const target = (sideRef.current === "back" ? Math.PI : 0) + drag;
      const prev = rot;
      rot += (target - rot) * (1 - Math.exp(-dt * 6));
      g.group.rotation.y = rot;

      stage.steerCamera(camTargetX, camTargetY, dt);
      g.wind.set(0, 0, -((rot - prev) / Math.max(dt, 1e-3)) * 0.75);
      g.update(dt, t);
    });

    return () => {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.removeEventListener("pointerleave", leave);
      g.dispose();
      stage.dispose();
      clearHangerCache();
    };
  }, [item, fallback]);

  if (fallback) {
    return (
      <div className="detail3d-fallback" role="img" aria-label={`${item.name} — ${side} drape study`}>
        <Art
          spec={{
            kind,
            colors: item.colors,
            pattern: item.pattern,
            back: side === "back",
          }}
        />
      </div>
    );
  }

  return <div ref={host} className="detail3d" />;
}

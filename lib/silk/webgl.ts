export type WebGLTier = "high" | "balanced" | "fallback";

export interface WebGLCapability {
  supported: boolean;
  reducedMotion: boolean;
  isMobile: boolean;
  tier: WebGLTier;
}

/**
 * Probes WebGL availability, user reduced-motion preferences, and device capability
 * so 3D silk experiences automatically scale down or fall back cleanly.
 */
export function probeWebGLCapabilities(): WebGLCapability {
  if (typeof window === "undefined") {
    return { supported: false, reducedMotion: false, isMobile: false, tier: "fallback" };
  }

  const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
  const isMobile = window.innerWidth < 768 || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

  if (reducedMotion) {
    return { supported: true, reducedMotion: true, isMobile, tier: "fallback" };
  }

  let supported = false;
  try {
    const testCanvas = document.createElement("canvas");
    const gl =
      testCanvas.getContext("webgl2", { failIfMajorPerformanceCaveat: true }) ||
      testCanvas.getContext("webgl", { failIfMajorPerformanceCaveat: true });
    supported = Boolean(gl);
    const lose = gl?.getExtension("WEBGL_lose_context");
    lose?.loseContext();
  } catch {
    supported = false;
  }

  if (!supported) {
    return { supported: false, reducedMotion: false, isMobile, tier: "fallback" };
  }

  const cores = navigator.hardwareConcurrency || 4;
  const tier: WebGLTier = isMobile || cores <= 4 ? "balanced" : "high";

  return { supported: true, reducedMotion: false, isMobile, tier };
}

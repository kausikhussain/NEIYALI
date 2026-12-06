import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export interface StageOptions {
  fov?: number;
  cam?: [number, number, number];
  look?: [number, number, number];
  exposure?: number;
  shadows?: boolean;
  maxPixelRatio?: number;
  onContextLost?: () => void;
}

/* Shared WebGL stage: warm atelier studio reflections (anisotropic silk sheen + metallic zari),
   soft shadow mapping, offscreen/hidden-tab loop throttling, and resilient context-loss handling. */
export function createStage(host: HTMLElement, opts: StageOptions = {}) {
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: "high-performance",
  });

  const capDpr = opts.maxPixelRatio ?? 1.65;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, capDpr));
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = opts.exposure ?? 1.06;

  if (opts.shadows) {
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  }

  renderer.domElement.style.display = "block";
  renderer.domElement.style.width = "100%";
  renderer.domElement.style.height = "100%";
  host.appendChild(renderer.domElement);

  const handleContextLost = (e: Event) => {
    e.preventDefault();
    opts.onContextLost?.();
  };
  renderer.domElement.addEventListener("webglcontextlost", handleContextLost, false);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envRT.texture;

  const baseCam = opts.cam ?? [0, 0, 6];
  const baseLook = opts.look ?? [0, 0, 0];
  const camera = new THREE.PerspectiveCamera(opts.fov ?? 30, 1, 0.05, 100);
  camera.position.set(...baseCam);
  camera.lookAt(...baseLook);

  // Warm key, antique brass rim, soft cool fill, and warm studio hemisphere bounce
  const key = new THREE.DirectionalLight(0xfff1dc, 1.55);
  key.position.set(2.4, 4.2, 4.8);
  if (opts.shadows) {
    key.castShadow = true;
    key.shadow.mapSize.set(512, 512);
    key.shadow.camera.near = 0.5;
    key.shadow.camera.far = 16;
    key.shadow.camera.left = -3.5;
    key.shadow.camera.right = 3.5;
    key.shadow.camera.top = 3;
    key.shadow.camera.bottom = -3;
    key.shadow.bias = -0.0005;
  }

  const rim = new THREE.DirectionalLight(0xdfbe84, 0.95);
  rim.position.set(-4.2, 2.2, -3.2);

  const fill = new THREE.DirectionalLight(0xfaf6ee, 0.65);
  fill.position.set(-3.2, 1.0, 2.8);

  const hemi = new THREE.HemisphereLight(0xfbf8f3, 0x3b2322, 0.35);
  scene.add(key, rim, fill, hemi);

  let w = 1;
  let h = 1;
  const resize = () => {
    w = Math.max(1, host.clientWidth);
    h = Math.max(1, host.clientHeight);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(host);

  let visible = true;
  let tabVisible = typeof document !== "undefined" ? document.visibilityState !== "hidden" : true;

  const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { rootMargin: "140px" });
  io.observe(host);

  const onVisibility = () => {
    tabVisible = document.visibilityState !== "hidden";
    last = performance.now();
  };
  document.addEventListener("visibilitychange", onVisibility);

  let raf = 0;
  let last = performance.now();
  const start = (frame: (dt: number, t: number) => void) => {
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const now = performance.now();
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
      last = now;
      if (!visible || !tabVisible) return;
      frame(dt, now / 1000);
      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(tick);
  };

  /* Responsive subtle pointer camera sway for organic gallery parallax */
  const steerCamera = (targetOffsetX: number, targetOffsetY: number, dt: number) => {
    const ease = 1 - Math.exp(-dt * 4);
    camera.position.x += (baseCam[0] + targetOffsetX - camera.position.x) * ease;
    camera.position.y += (baseCam[1] + targetOffsetY - camera.position.y) * ease;
    camera.lookAt(baseLook[0], baseLook[1], baseLook[2]);
  };

  /* World-space size of the view at depth z=0 */
  const viewSize = () => {
    const d = camera.position.z;
    const vh = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * d;
    return { vw: vh * camera.aspect, vh };
  };

  const dispose = () => {
    cancelAnimationFrame(raf);
    ro.disconnect();
    io.disconnect();
    document.removeEventListener("visibilitychange", onVisibility);
    renderer.domElement.removeEventListener("webglcontextlost", handleContextLost);
    scene.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.geometry) m.geometry.dispose();
      const mat = m.material as THREE.Material | THREE.Material[] | undefined;
      if (mat) (Array.isArray(mat) ? mat : [mat]).forEach((x) => x.dispose());
    });
    envRT.dispose();
    pmrem.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  };

  return {
    renderer,
    scene,
    camera,
    start,
    steerCamera,
    viewSize,
    dispose,
    size: () => ({ w, h }),
  };
}
export type Stage = ReturnType<typeof createStage>;

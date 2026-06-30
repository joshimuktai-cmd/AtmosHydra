/**
 * MapScene3D — three.js 3D view of the live map's curated assets (MAP-ONLY).
 * Lazy-loaded so three.js ships only on the first 3D toggle. Mirrors the catalog
 * scene aesthetic (dark ground, grid, PMREM env, 3-point lights) and draws each
 * CURATED_LAYOUT asset as its procedural model (catalog3dModels). Drag to orbit,
 * scroll to zoom; idle animation only (rotor spin, radar sweep, EO pan).
 */
import React from "react";
import * as THREE from "three";
import { makeModel, makeEnv } from "./catalog3dModels";
import { CURATED_LAYOUT } from "./EdgeAtmosLayers";
import { NATO } from "./MapGlyphs";

/* tiny orbit controller (ported from the catalog; no OrbitControls dep) */
function OrbitLite(camera: THREE.Camera, dom: HTMLElement, tgt: THREE.Vector3) {
  const target = tgt.clone();
  const off = camera.position.clone().sub(target);
  let radius = off.length() || 12;
  let theta = Math.atan2(off.x, off.z);
  let phi = Math.acos(Math.min(1, Math.max(-1, off.y / radius)));
  const minD = 5, maxD = 24;
  let dragging = false, px = 0, py = 0;
  const d = { theta, phi, radius };
  const down = (e: PointerEvent) => { dragging = true; px = e.clientX; py = e.clientY; };
  const move = (e: PointerEvent) => {
    if (!dragging) return;
    theta -= (e.clientX - px) * 0.01; phi -= (e.clientY - py) * 0.01;
    phi = Math.max(0.18, Math.min(Math.PI / 2 - 0.04, phi)); px = e.clientX; py = e.clientY;
  };
  const up = () => { dragging = false; };
  const wheel = (e: WheelEvent) => { e.preventDefault(); radius *= 1 + Math.sign(e.deltaY) * 0.08; radius = Math.max(minD, Math.min(maxD, radius)); };
  dom.addEventListener("pointerdown", down); window.addEventListener("pointermove", move);
  window.addEventListener("pointerup", up); dom.addEventListener("wheel", wheel, { passive: false });
  return {
    update() {
      d.theta += (theta - d.theta) * 0.15; d.phi += (phi - d.phi) * 0.15; d.radius += (radius - d.radius) * 0.15;
      const s = Math.sin(d.phi);
      camera.position.set(target.x + d.radius * s * Math.sin(d.theta), target.y + d.radius * Math.cos(d.phi), target.z + d.radius * s * Math.cos(d.theta));
      camera.lookAt(target);
    },
    dispose() {
      dom.removeEventListener("pointerdown", down); window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up); dom.removeEventListener("wheel", wheel);
    },
  };
}

const HALF = 5.0;     // layout spread (screen %% → world)
const TARGET = 1.5;   // uniform model size (largest dimension), drones a touch smaller
const DAIS = 3.9;     // platform radius
const colorFor = (e: { kind: string; aff: string }) =>
  e.kind === "sitrep" ? "#06B6D4" : e.aff === "foe" ? NATO.hostile : NATO.friend;

export default function MapScene3D() {
  const wrapRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);

  React.useEffect(() => {
    const wrap = wrapRef.current!, canvas = canvasRef.current!;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    const env = makeEnv(renderer); scene.environment = env;

    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.set(7.6, 7.4, 10.6);

    // lights (ported from makeStage)
    scene.add(new THREE.HemisphereLight(0xcfe0e6, 0x141a1f, 0.55));
    const key = new THREE.DirectionalLight(0xffffff, 1.5); key.position.set(6, 11, 5); scene.add(key);
    const fill = new THREE.DirectionalLight(0xbfe6ff, 0.5); fill.position.set(-4, 4, 6); scene.add(fill);
    const rim = new THREE.DirectionalLight(0x6fe6d6, 0.5); rim.position.set(-7, 5, -7); scene.add(rim);

    // ground + grid + dais
    const ground = new THREE.Mesh(new THREE.CircleGeometry(9, 64), new THREE.MeshStandardMaterial({ color: new THREE.Color("#11181f"), metalness: 0.05, roughness: 0.95 }));
    ground.rotation.x = -Math.PI / 2; ground.position.y = -0.004; scene.add(ground);
    const dais = new THREE.Mesh(new THREE.CylinderGeometry(DAIS, DAIS + 0.15, 0.12, 64), new THREE.MeshStandardMaterial({ color: new THREE.Color("#0c1218"), metalness: 0.45, roughness: 0.65 }));
    dais.position.y = -0.06; scene.add(dais);
    const daisRim = new THREE.Mesh(new THREE.TorusGeometry(DAIS, 0.016, 10, 96), new THREE.MeshStandardMaterial({ color: new THREE.Color("#46e0c8"), emissive: new THREE.Color("#46e0c8"), emissiveIntensity: 0.5, roughness: 0.4 }));
    daisRim.position.y = 0.006; daisRim.rotation.x = -Math.PI / 2; scene.add(daisRim);
    const grid = new THREE.GridHelper(2 * DAIS, 16, 0x3a4a50, 0x223038);
    (grid.material as THREE.Material).transparent = true; (grid.material as THREE.Material).opacity = 0.22; grid.position.y = 0.008; scene.add(grid);

    // assets — uniform size (normalise by bounding box), centred layout, drones hover
    const updates: ((t: number, dt: number) => void)[] = [];
    const pts = CURATED_LAYOUT.map((e) => ({ x: ((e.xPct - 50) / 50) * HALF, z: ((e.yPct - 50) / 50) * HALF }));
    const cx = pts.reduce((s, p) => s + p.x, 0) / pts.length;
    const cz = pts.reduce((s, p) => s + p.z, 0) / pts.length;
    const bb = new THREE.Box3(); const sz = new THREE.Vector3();
    CURATED_LAYOUT.forEach((e, i) => {
      const m = makeModel(e.kind, colorFor(e));
      const air = e.kind.startsWith("uas");
      bb.setFromObject(m.root); bb.getSize(sz);
      const dim = Math.max(sz.x, sz.y, sz.z, 0.1);
      m.root.scale.setScalar((air ? TARGET * 0.74 : TARGET) / dim);
      bb.setFromObject(m.root);
      m.root.position.set(pts[i].x - cx, -bb.min.y + (air ? 0.95 : 0), pts[i].z - cz);
      scene.add(m.root);
      if (m.update) updates.push(m.update);
    });

    const controls = OrbitLite(camera, canvas, new THREE.Vector3(0, 0.8, 0));

    const resize = () => {
      const w = wrap.clientWidth || 1, h = wrap.clientHeight || 1;
      renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize); ro.observe(wrap);

    let raf = 0, last = performance.now(), t = 0;
    const loop = () => {
      const now = performance.now(); const dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt;
      for (const u of updates) u(t, dt);
      controls.update();
      renderer.render(scene, camera);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); controls.dispose();
      scene.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
        const mat = mesh.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((mm) => mm.dispose()); else if (mat) mat.dispose();
      });
      env.dispose(); renderer.dispose();
    };
  }, []);

  return (
    <div ref={wrapRef} style={{ position: "absolute", inset: 0, background: "radial-gradient(120% 90% at 50% 0%, #0e1820, #070b0f)" }}>
      <canvas ref={canvasRef} style={{ display: "block", width: "100%", height: "100%", cursor: "grab", touchAction: "none" }} />
    </div>
  );
}

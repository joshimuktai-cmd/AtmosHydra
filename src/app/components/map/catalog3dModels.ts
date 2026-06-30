/**
 * catalog3dModels — MAP-ONLY port of the EDGE C-UAS catalog's procedural 3D
 * models (Three.js). Used by MapScene3D to draw the live-map assets in 3D.
 * Faithfully ported from cuas-catalog_Claude.html (DEFS[].build + helpers).
 *
 * Lazy-loaded (only imported by MapScene3D) so three.js ships on first 3D toggle.
 * One affiliation `color` drives the whole model (the catalog recolours every
 * body/accent to the affiliation at runtime; here it is baked in).
 */
import * as THREE from "three";

const CUAS = "#46e0c8";
const cm = (c: string) => new THREE.Color(c);

/* ---------- materials (ported) ---------- */
const matM = (c: string) => new THREE.MeshStandardMaterial({ color: cm(c), metalness: 0.92, roughness: 0.34, envMapIntensity: 1.1 });
const matB = (c: string) => new THREE.MeshStandardMaterial({ color: cm(c), metalness: 0.35, roughness: 0.5, envMapIntensity: 0.95 });
const matMat = (c: string) => new THREE.MeshStandardMaterial({ color: cm(c), metalness: 0.05, roughness: 0.88, envMapIntensity: 0.5 });
const matGlass = (c: string) => new THREE.MeshStandardMaterial({ color: cm(c), metalness: 0.2, roughness: 0.12, emissive: cm(c), emissiveIntensity: 0.3, envMapIntensity: 1.3 });
const matEmiss = (c: string, i = 0.9) => new THREE.MeshStandardMaterial({ color: cm(c), emissive: cm(c), emissiveIntensity: i, metalness: 0.2, roughness: 0.5 });
const matK = (c?: string) => new THREE.MeshStandardMaterial({ color: cm(c || "#0d1217"), metalness: 0.55, roughness: 0.44, envMapIntensity: 0.4 });
const emat = (c: string, op = 0.16) => new THREE.MeshBasicMaterial({ color: cm(c), transparent: true, opacity: op, side: THREE.DoubleSide, depthWrite: false });
/** affiliation body (lit metal) + its dark shade. */
const affMain = (c: string) => new THREE.MeshStandardMaterial({ color: cm(c), emissive: cm(c), emissiveIntensity: 0.06, metalness: 0.55, roughness: 0.4, envMapIntensity: 0.95 });
const affDark = (c: string) => new THREE.MeshStandardMaterial({ color: cm(c).multiplyScalar(0.12), metalness: 0.2, roughness: 0.85, envMapIntensity: 0.6 });

/* ---------- geometry helpers (ported) ---------- */
type V3 = [number, number, number];
const box = (w: number, h: number, d: number, m: THREE.Material) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
const cyl = (rt: number, rb: number, h: number, s: number, m: THREE.Material) => new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, s || 24), m);
const cone = (r: number, h: number, s: number, m: THREE.Material) => new THREE.Mesh(new THREE.ConeGeometry(r, h, s || 24), m);
const sph = (r: number, m: THREE.Material, s?: number) => new THREE.Mesh(new THREE.SphereGeometry(r, s || 24, Math.max(8, ((s || 24) * 0.7) | 0)), m);
function torus(r: number, t: number, c: string) {
  return new THREE.Mesh(new THREE.TorusGeometry(r, t, 10, 48), new THREE.MeshStandardMaterial({ color: cm(c), emissive: cm(c), emissiveIntensity: 0.6, roughness: 0.4, metalness: 0.3 }));
}
function tube(pts: V3[], r: number, m: THREE.Material) {
  const cv = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p[0], p[1], p[2])));
  return new THREE.Mesh(new THREE.TubeGeometry(cv, Math.max(10, pts.length * 8), r, 7, false), m);
}
function rrShape(w: number, h: number, r: number) {
  const s = new THREE.Shape(); const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s;
}
function rbox(w: number, h: number, d: number, m: THREE.Material, r?: number) {
  r = r == null ? Math.min(w, h, d) * 0.24 : r; r = Math.min(r, Math.min(w, h) / 2 - 1e-3);
  const bev = Math.min(r * 0.7, d * 0.45, w * 0.45, h * 0.45), depth = Math.max(1e-3, d - 2 * bev);
  const g = new THREE.ExtrudeGeometry(rrShape(w, h, r), { depth, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 2, curveSegments: 5, steps: 1 });
  g.center(); g.computeVertexNormals(); return new THREE.Mesh(g, m);
}
function fovCone(h: number, r: number, color: string) {
  const g = new THREE.ConeGeometry(r, h, 28, 1, true); g.translate(0, -h / 2, 0);
  const m = new THREE.Mesh(g, emat(color, 0.13)); m.rotation.x = Math.PI / 2;
  const wrap = new THREE.Group(); wrap.add(m);
  const edge = new THREE.Mesh(new THREE.RingGeometry(r * 0.96, r, 28), emat(color, 0.22)); edge.position.z = h; wrap.add(edge);
  return wrap;
}
function sweepSector(r: number, ang: number, color: string) {
  const g = new THREE.CircleGeometry(r, 32, -ang / 2, ang);
  const m = new THREE.Mesh(g, emat(color, 0.18)); m.rotation.x = -Math.PI / 2; m.position.y = 0.02; return m;
}

/* ---------- environment map (ported) ---------- */
export function makeEnv(renderer: THREE.WebGLRenderer): THREE.Texture {
  const c = document.createElement("canvas"); c.width = 256; c.height = 128; const g = c.getContext("2d")!;
  const grad = g.createLinearGradient(0, 0, 0, 128);
  grad.addColorStop(0, "#46535b"); grad.addColorStop(0.5, "#1b242b"); grad.addColorStop(1, "#0a0e12");
  g.fillStyle = grad; g.fillRect(0, 0, 256, 128);
  let rg = g.createRadialGradient(190, 28, 2, 190, 28, 72); rg.addColorStop(0, "rgba(255,255,255,0.95)"); rg.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = rg; g.fillRect(0, 0, 256, 128);
  rg = g.createRadialGradient(58, 40, 2, 58, 40, 52); rg.addColorStop(0, "rgba(110,230,214,0.5)"); rg.addColorStop(1, "rgba(110,230,214,0)");
  g.fillStyle = rg; g.fillRect(0, 0, 256, 128);
  const tex = new THREE.CanvasTexture(c); tex.mapping = THREE.EquirectangularReflectionMapping;
  const pm = new THREE.PMREMGenerator(renderer); const rt = pm.fromEquirectangular(tex); tex.dispose(); pm.dispose(); return rt.texture;
}

/* ---------- UAS multirotor (ported miniDrone; props spin) ---------- */
function miniDrone(color: string) {
  const g = new THREE.Group();
  const body = box(0.2, 0.06, 0.26, matB(color)); g.add(body);
  const skirt = box(0.23, 0.03, 0.28, matMat("#0e1318")); skirt.position.y = -0.022; g.add(skirt);
  const shell = box(0.14, 0.05, 0.17, matMat("#10151a")); shell.position.y = 0.045; g.add(shell);
  const canopy = sph(0.06, matGlass("#12222c"), 16); canopy.scale.set(1, 0.5, 1.25); canopy.position.set(0, 0.06, 0.02); g.add(canopy);
  const cam = sph(0.035, matM("#15191e"), 14); cam.position.set(0, -0.05, 0.09); g.add(cam);
  const camLens = cyl(0.02, 0.02, 0.015, 12, matGlass("#04060a")); camLens.rotation.x = Math.PI / 2; camLens.position.set(0, -0.05, 0.114); g.add(camLens);
  const props: THREE.Group[] = [];
  ([[0.14, 0.14], [0.14, -0.14], [-0.14, 0.14], [-0.14, -0.14]] as [number, number][]).forEach(([x, z], i) => {
    const arm = box(0.2, 0.018, 0.026, matM("#23272b")); arm.position.set(x * 0.55, 0, z * 0.55); arm.rotation.y = Math.atan2(z, x); g.add(arm);
    const mo = cyl(0.026, 0.03, 0.045, 14, matM("#1c2228")); mo.position.set(x, 0.03, z); g.add(mo);
    const hub = cyl(0.012, 0.012, 0.02, 10, matM("#2a3138")); hub.position.set(x, 0.058, z); g.add(hub);
    const prop = new THREE.Group(); prop.position.set(x, 0.055, z); g.add(prop); props.push(prop);
    for (let b = 0; b < 2; b++) { const bl = box(0.16, 0.004, 0.022, matMat("#16191d")); bl.rotation.y = b * Math.PI / 2; prop.add(bl); }
    const ro = cyl(0.085, 0.085, 0.003, 20, emat("#cfe0e6", 0.16)); ro.position.set(x, 0.058, z); g.add(ro);
    const nav = sph(0.012, matEmiss(i < 2 ? "#39d98a" : "#ff4d4f", 1.1), 8); nav.position.set(x * 1.05, 0, z * 1.05); g.add(nav);
  });
  [-0.08, 0.08].forEach((x) => {
    const sk = cyl(0.007, 0.007, 0.2, 8, matM("#1c2127")); sk.rotation.x = Math.PI / 2; sk.position.set(x, -0.08, 0); g.add(sk);
    const ft = box(0.018, 0.01, 0.22, matM("#0c1014")); ft.position.set(x, -0.115, 0); g.add(ft);
  });
  const update = (_t: number, dt: number) => { props.forEach((p) => (p.rotation.y += dt * 26)); };
  return { root: g, update };
}

/* ---------- C-UAS effectors (ported buildBody + status ring) ---------- */
function cuasModel(color: string, kind: "hand" | "veh" | "fixed") {
  const root = new THREE.Group();
  const aM = affMain(color), aD = affDark(color), cell = matEmiss(color, 0.45);
  if (kind === "hand") {
    const g = new THREE.Group(); g.position.set(0, 0.55, 0); root.add(g);
    g.add(rbox(0.5, 0.13, 0.13, aD, 0.05));
    const rail = box(0.42, 0.03, 0.04, matM("#1a1f24")); rail.position.y = 0.08; g.add(rail);
    const grip = box(0.1, 0.24, 0.12, matMat("#0c1014")); grip.position.set(-0.08, -0.17, 0); grip.rotation.z = 0.18; g.add(grip);
    const stock = box(0.26, 0.12, 0.1, matMat("#0c1014")); stock.position.set(-0.32, 0, 0); g.add(stock);
    const emit = rbox(0.3, 0.34, 0.22, aM, 0.05); emit.position.set(0.36, 0.04, 0); g.add(emit);
    const arr = box(0.03, 0.26, 0.16, matMat("#0c1116")); arr.position.set(0.515, 0.04, 0); g.add(arr);
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const c2 = box(0.02, 0.07, 0.045, cell); c2.position.set(0.535, 0.04 + i * 0.09, j * 0.06); g.add(c2); }
    for (let i = -2; i <= 2; i++) { const fin = box(0.012, 0.36, 0.2, aD); fin.position.set(0.3 + i * 0.03, 0.04, 0); g.add(fin); }
  } else if (kind === "veh") {
    const r = root;
    const chassis = rbox(1.36, 0.16, 0.52, aD, 0.05); chassis.position.y = 0.4; r.add(chassis);
    const belt = rbox(1.3, 0.03, 0.5, aM, 0.012); belt.position.y = 0.46; r.add(belt);
    const cab = rbox(0.44, 0.3, 0.52, aD, 0.05); cab.position.set(0.5, 0.6, 0); r.add(cab);
    const ws = box(0.03, 0.16, 0.44, matGlass("#0a161d")); ws.position.set(0.72, 0.64, 0); r.add(ws);
    ([[0.46, 0.3], [0.46, -0.3], [-0.42, 0.3], [-0.42, -0.3]] as [number, number][]).forEach(([x, z]) => {
      const tire = cyl(0.17, 0.17, 0.13, 16, matMat("#0a0c0e")); tire.rotation.x = Math.PI / 2; tire.position.set(x, 0.22, z); r.add(tire);
      const hub = cyl(0.08, 0.08, 0.14, 12, matM("#2a3138")); hub.rotation.x = Math.PI / 2; hub.position.set(x, 0.22, z); r.add(hub);
    });
    const tt = cyl(0.3, 0.32, 0.16, 22, aD); tt.position.set(-0.26, 0.62, 0); r.add(tt);
    const mast = cyl(0.08, 0.1, 0.36, 16, aD); mast.position.set(-0.26, 0.84, 0); r.add(mast);
    const head = new THREE.Group(); head.position.set(-0.26, 1.18, 0); r.add(head);
    head.add(rbox(0.44, 0.42, 0.44, aM, 0.05));
    const arr = box(0.09, 0.66, 0.66, matMat("#0a0e12")); arr.position.set(0.3, 0.04, 0); arr.rotation.z = -0.15; head.add(arr);
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const c2 = box(0.025, 0.17, 0.17, cell); c2.position.set(0.35, 0.04 + i * 0.19, j * 0.19); c2.rotation.z = -0.15; head.add(c2); }
    const eo = sph(0.11, matK("#0c1014"), 16); eo.position.set(0, -0.26, 0.24); head.add(eo);
    const eoLens = cyl(0.055, 0.055, 0.03, 12, matGlass("#0a0a0a")); eoLens.rotation.x = Math.PI / 2; eoLens.position.set(0, -0.26, 0.31); head.add(eoLens);
  } else {
    const r = root;
    const base = cyl(0.36, 0.4, 0.12, 28, matK("#0e1318")); base.position.y = 0.06; r.add(base);
    const baseRim = torus(0.37, 0.02, color); baseRim.position.y = 0.12; baseRim.rotation.x = -Math.PI / 2; r.add(baseRim);
    const ped = cyl(0.2, 0.26, 0.3, 20, aD); ped.position.y = 0.27; r.add(ped);
    const mast = cyl(0.07, 0.09, 0.9, 16, aD); mast.position.y = 0.85; r.add(mast);
    const head = new THREE.Group(); head.position.y = 1.3; r.add(head);
    head.add(rbox(0.34, 0.3, 0.3, aM, 0.05));
    const arr = box(0.06, 0.46, 0.46, matMat("#0a0e12")); arr.position.set(0.22, 0.02, 0); arr.rotation.z = -0.14; head.add(arr);
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const c2 = box(0.02, 0.12, 0.12, cell); c2.position.set(0.26, 0.02 + i * 0.14, j * 0.14); c2.rotation.z = -0.14; head.add(c2); }
    const eo = sph(0.1, matK("#0c1014"), 16); eo.position.set(0.04, -0.2, 0.18); head.add(eo);
    const eoLens = cyl(0.05, 0.05, 0.03, 14, matGlass("#0a0a0a")); eoLens.rotation.x = Math.PI / 2; eoLens.position.set(0.04, -0.2, 0.25); head.add(eoLens);
    const warn = sph(0.022, matEmiss("#ff4d4f", 0.9), 10); warn.position.y = 1.6; r.add(warn);
  }
  const sring = torus(0.42, 0.035, color); sring.position.y = 0.02; sring.rotation.x = -Math.PI / 2; root.add(sring);
  const range = fovCone(2.0, 0.8, color); range.position.y = kind === "fixed" ? 1.3 : 0.6; range.rotation.x = -Math.PI / 2 + 0.3; root.add(range);
  const update = (t: number, _dt: number) => { (sring.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.3 + 0.2 * Math.sin(t * 3); };
  return { root, update };
}

/* ---------- Sensors (ported) ---------- */
function radarModel(color: string) {
  const r = new THREE.Group();
  const aM = affMain(color), aD = affDark(color), cell = matEmiss(color, 0.5);
  const base = cyl(0.3, 0.36, 0.12, 28, aD); base.position.y = 0.06; r.add(base);
  const post = cyl(0.08, 0.1, 0.5, 16, aD); post.position.y = 0.37; r.add(post);
  const sring = torus(0.36, 0.028, color); sring.position.y = 0.13; sring.rotation.x = -Math.PI / 2; r.add(sring);
  const spin = new THREE.Group(); spin.position.y = 0.74; r.add(spin);
  spin.add(rbox(0.18, 0.18, 0.2, aD, 0.04));
  const arrG = new THREE.Group(); arrG.position.y = 0.18; arrG.rotation.x = -0.18; spin.add(arrG);
  arrG.add(box(0.1, 0.62, 0.84, aM));
  const face = box(0.03, 0.56, 0.78, matMat("#0a0e12")); face.position.x = 0.06; arrG.add(face);
  for (let i = -2; i <= 2; i++) for (let j = -3; j <= 3; j++) { const c2 = box(0.012, 0.07, 0.07, cell); c2.position.set(0.08, i * 0.11, j * 0.11); arrG.add(c2); }
  ([[0.31], [-0.31]] as number[][]).forEach(([y]) => { const fr = box(0.12, 0.045, 0.86, aM); fr.position.set(0, y, 0); arrG.add(fr); });
  ([[0.41], [-0.41]] as number[][]).forEach(([z]) => { const fr = box(0.12, 0.64, 0.045, aM); fr.position.set(0, 0, z); arrG.add(fr); });
  const cw = box(0.16, 0.1, 0.16, matMat("#0a0e12")); cw.position.set(-0.16, 0.04, 0); spin.add(cw);
  const sweep = sweepSector(1.8, Math.PI / 4, color); r.add(sweep);
  const update = (t: number, _dt: number) => { spin.rotation.y += 0.05; sweep.rotation.y = t * 1.3; };
  return { root: r, update };
}
function eoModel(color: string) {
  const r = new THREE.Group();
  const aM = affMain(color), aD = affDark(color);
  const base = cyl(0.28, 0.34, 0.12, 24, aD); base.position.y = 0.06; r.add(base);
  const post = cyl(0.07, 0.09, 0.46, 14, aD); post.position.y = 0.33; r.add(post);
  const sring = torus(0.34, 0.026, color); sring.position.y = 0.13; sring.rotation.x = -Math.PI / 2; r.add(sring);
  const panBase = cyl(0.16, 0.18, 0.1, 18, aD); panBase.position.y = 0.6; r.add(panBase);
  const pan = new THREE.Group(); pan.position.y = 0.68; r.add(pan);
  [-0.18, 0.18].forEach((x) => { const arm = rbox(0.06, 0.26, 0.1, aM, 0.025); arm.position.set(x, 0.04, 0); pan.add(arm); });
  const yokeTop = rbox(0.42, 0.06, 0.1, aM, 0.025); yokeTop.position.y = 0.18; pan.add(yokeTop);
  const tilt = new THREE.Group(); tilt.position.y = 0.02; pan.add(tilt);
  tilt.add(sph(0.15, aD, 20));
  const sun = cyl(0.13, 0.16, 0.08, 18, aM); sun.rotation.x = Math.PI / 2; sun.position.z = 0.14; tilt.add(sun);
  const lens = cyl(0.1, 0.1, 0.04, 18, matGlass("#0a0a0a")); lens.rotation.x = Math.PI / 2; lens.position.z = 0.18; tilt.add(lens);
  const lens2 = cyl(0.05, 0.05, 0.05, 14, matGlass(color)); lens2.rotation.x = Math.PI / 2; lens2.position.z = 0.2; tilt.add(lens2);
  const hood = cyl(0.135, 0.15, 0.06, 18, matMat("#0a0e12")); hood.rotation.x = Math.PI / 2; hood.position.z = 0.18; tilt.add(hood);
  const fov = fovCone(1.7, 0.55, color); fov.position.z = 0.2; tilt.add(fov);
  const update = (t: number, _dt: number) => { pan.rotation.y = Math.sin(t * 0.6) * 0.4; tilt.rotation.x = Math.sin(t * 0.5) * 0.12 + 0.1; };
  return { root: r, update };
}

/* ---------- SITREP (ported: phone on a grip + FOV cone) ---------- */
function sitrepModel(color: string) {
  const r = new THREE.Group();
  const grip = cyl(0.05, 0.06, 0.5, 12, matM("#39424a")); grip.position.y = 0.25; r.add(grip);
  const knuckle = sph(0.06, matM("#2f363d"), 14); knuckle.position.y = 0.5; r.add(knuckle);
  const phone = box(0.26, 0.46, 0.035, matMat("#0c1014")); phone.position.set(0, 0.62, 0); phone.rotation.set(-0.2, 0, 0); r.add(phone);
  const scr = box(0.2, 0.38, 0.01, matGlass(color)); scr.position.set(0, 0.625, 0.022); scr.rotation.set(-0.2, 0, 0); (scr.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.4; r.add(scr);
  const cam = sph(0.018, matGlass("#0a0a0a"), 10); cam.position.set(-0.07, 0.78, -0.03); r.add(cam);
  const cone = fovCone(2.0, 0.85, color); cone.position.set(0, 0.66, 0.1); cone.rotation.set(-0.16, 0, 0); r.add(cone);
  (cone.children[0] as THREE.Mesh).material = emat(color, 0.09);
  const update = (t: number, _dt: number) => { ((cone.children[0] as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = 0.07 + 0.03 * Math.sin(t * 2); };
  return { root: r, update };
}

export type ModelHandle = { root: THREE.Group; update?: (t: number, dt: number) => void };

export function makeModel(kind: string, color: string): ModelHandle {
  switch (kind) {
    case "uas-multi":
    case "uas-fixed": return miniDrone(color);
    case "cuas-hand": return cuasModel(color, "hand");
    case "cuas-veh": return cuasModel(color, "veh");
    case "cuas-fixed": return cuasModel(color, "fixed");
    case "sensor-radar": return radarModel(color);
    case "sensor-eo":
    case "sensor-rf": return eoModel(color);
    case "sitrep": return sitrepModel(color);
    default: return miniDrone(color);
  }
}

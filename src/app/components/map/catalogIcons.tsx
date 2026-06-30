/**
 * catalogIcons — MAP-ONLY port of the EDGE C-UAS catalog's 2D icon language
 * (gradient-shaded "3D-from-above" glyphs). Used to re-skin the live map markers
 * in EdgeAtmosLayers. Faithfully ported from cuas-catalog_Claude.html.
 *
 * NOT used by /2dicons or /asset-hovers — those keep MapGlyphs / mapLayerCatalog.
 *
 * Each generator returns an SVG string; <CatalogIcon> injects size + renders it.
 * Affiliation is passed in as `color` (the gradients shade from it).
 */
import React from "react";

/* ---------- colour + id helpers (ported) ---------- */
function shade(hex: string, f: number): string {
  hex = ("" + hex).replace("#", "");
  if (hex.length === 3) hex = hex.split("").map((x) => x + x).join("");
  let r = parseInt(hex.slice(0, 2), 16), g = parseInt(hex.slice(2, 4), 16), b = parseInt(hex.slice(4, 6), 16);
  const t = f < 0 ? 0 : 255, p = Math.min(1, Math.abs(f));
  r = Math.round(r + (t - r) * p); g = Math.round(g + (t - g) * p); b = Math.round(b + (t - b) * p);
  return "#" + [r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("");
}
let _gid = 0;
const gid = () => "cig" + _gid++;
const F = (n: number) => n.toFixed(1);

/* ---------- gradients + shaded primitives (ported) ---------- */
const GLOSS2 = "rgba(255,255,255,0.6)";
const gVol = (id: string, base: string) =>
  `<radialGradient id="${id}" cx="40%" cy="31%" r="79%"><stop offset="0%" stop-color="${shade(base, 0.36)}"/><stop offset="50%" stop-color="${base}"/><stop offset="100%" stop-color="${shade(base, -0.24)}"/></radialGradient>`;
const gDark = (id: string) =>
  `<radialGradient id="${id}" cx="40%" cy="31%" r="74%"><stop offset="0%" stop-color="#333d45"/><stop offset="55%" stop-color="#10161b"/><stop offset="100%" stop-color="#070a0d"/></radialGradient>`;
const softGrad = (id: string, col: string) =>
  `<radialGradient id="${id}"><stop offset="0%" stop-color="${col}" stop-opacity="0.5"/><stop offset="55%" stop-color="${col}" stop-opacity="0.16"/><stop offset="100%" stop-color="${col}" stop-opacity="0"/></radialGradient>`;
const iNode = (x: number, y: number, r: number, col: string) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${shade(col, -0.12)}"/><circle cx="${(x - r * 0.26).toFixed(1)}" cy="${(y - r * 0.3).toFixed(1)}" r="${(r * 0.62).toFixed(1)}" fill="${shade(col, 0.28)}"/><circle cx="${(x - r * 0.34).toFixed(1)}" cy="${(y - r * 0.34).toFixed(1)}" r="${Math.max(1, r * 0.2).toFixed(1)}" fill="rgba(255,255,255,0.4)"/>`;
const iDark = (x: number, y: number, r: number) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="#0a0e12"/><circle cx="${(x - r * 0.34).toFixed(1)}" cy="${(y - r * 0.34).toFixed(1)}" r="${Math.max(1.4, r * 0.3).toFixed(1)}" fill="${GLOSS2}"/>`;
const iNodeK = (x: number, y: number, r: number) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="#0c1116"/><circle cx="${(x - r * 0.28).toFixed(1)}" cy="${(y - r * 0.3).toFixed(1)}" r="${(r * 0.58).toFixed(1)}" fill="#2b343d"/><circle cx="${(x - r * 0.34).toFixed(1)}" cy="${(y - r * 0.34).toFixed(1)}" r="${Math.max(1, r * 0.18).toFixed(1)}" fill="rgba(255,255,255,0.42)"/>`;
const iArmK = (x1: number, y1: number, x2: number, y2: number, w?: number) =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#11171d" stroke-width="${w || 7}" stroke-linecap="round"/>`;

/** wrap a glyph in the catalog's soft-shadow frame (unique filter id per call). */
function ibox(glyph: string): string {
  const f = gid();
  return `<svg viewBox="0 0 120 120"><defs><filter id="${f}" x="-40%" y="-40%" width="180%" height="180%"><feDropShadow dx="0" dy="1.5" stdDeviation="1.6" flood-color="#05080b" flood-opacity="0.34"/></filter></defs><g filter="url(#${f})">${glyph}</g></svg>`;
}

/* ---------- canonical multirotor (ported) ---------- */
function droneGlyph(col: string, cx: number, cy: number, sc: number) {
  sc = sc || 1; const bg = gid(), pg = gid(), rg = gid(), mg = gid();
  const a = 22 * sc, rotR = 18 * sc, R = [[cx - a, cy - a], [cx + a, cy - a], [cx - a, cy + a], [cx + a, cy + a]];
  const defs = `<radialGradient id="${bg}" cx="38%" cy="30%" r="80%"><stop offset="0%" stop-color="${shade(col, 0.38)}"/><stop offset="52%" stop-color="${col}"/><stop offset="100%" stop-color="${shade(col, -0.16)}"/></radialGradient>`
    + `<radialGradient id="${pg}"><stop offset="0%" stop-color="${shade(col, 0.34)}" stop-opacity="0.6"/><stop offset="58%" stop-color="${col}" stop-opacity="0.22"/><stop offset="100%" stop-color="${col}" stop-opacity="0"/></radialGradient>`
    + `<linearGradient id="${rg}" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="${shade(col, 0.5)}"/><stop offset="50%" stop-color="${col}"/><stop offset="100%" stop-color="${shade(col, -0.18)}"/></linearGradient>`
    + `<radialGradient id="${mg}" cx="40%" cy="32%" r="72%"><stop offset="0%" stop-color="#3a444d"/><stop offset="55%" stop-color="#161c22"/><stop offset="100%" stop-color="#070a0d"/></radialGradient>`;
  const ducts = R.map(([x, y]) => `<circle cx="${F(x)}" cy="${F(y)}" r="${F(rotR)}" fill="url(#${pg})"/>`
    + `<g opacity="0.5" stroke="${shade(col, 0.34)}" stroke-width="${F(1.3 * sc)}" stroke-linecap="round"><line x1="${F(x - rotR * 0.82)}" y1="${F(y)}" x2="${F(x + rotR * 0.82)}" y2="${F(y)}"/></g>`
    + `<circle cx="${F(x)}" cy="${F(y)}" r="${F(rotR)}" fill="none" stroke="url(#${rg})" stroke-width="${F(2.3 * sc)}"/>`).join("");
  const arms = R.map(([x, y]) => iArmK(cx, cy, x, y, 7 * sc)).join("");
  const motors = R.map(([x, y]) => `<circle cx="${F(x)}" cy="${F(y)}" r="${F(8 * sc)}" fill="url(#${mg})"/><circle cx="${F(x)}" cy="${F(y)}" r="${F(3.8 * sc)}" fill="#0a0e12"/><circle cx="${F(x - 2.2 * sc)}" cy="${F(y - 2.2 * sc)}" r="${F(1.5 * sc)}" fill="rgba(255,255,255,0.5)"/>`).join("");
  const bw = 24 * sc; const body = `<rect x="${F(cx - bw / 2)}" y="${F(cy - bw / 2)}" width="${F(bw)}" height="${F(bw)}" rx="${F(4 * sc)}" fill="url(#${bg})"/>`;
  const cam = `<circle cx="${F(cx)}" cy="${F(cy)}" r="${F(5 * sc)}" fill="#0a0e12"/><circle cx="${F(cx - 1.6 * sc)}" cy="${F(cy - 1.6 * sc)}" r="${F(1.7 * sc)}" fill="rgba(255,255,255,0.5)"/>`;
  return { defs, body: `${ducts}${arms}${motors}${body}${cam}` };
}

/* ---------- per-type icon builders (ported; affiliation = col) ---------- */
const isEng = (s?: string) => s === "Locked" || s === "Engaging";

function uasMulti(col: string) {
  const d = droneGlyph(col, 60, 60, 1.0);
  return ibox(`<defs>${d.defs}</defs>${d.body}`);
}
function uasFixed(col: string, s?: string) {
  const v = gid(), pg = gid(), kg = gid();
  const defs = `<defs>${gVol(v, col)}${softGrad(pg, col)}${gDark(kg)}</defs>`;
  const prop = `<circle cx="60" cy="92" r="13" fill="url(#${pg})"/>`;
  const wing = `<path d="M60 34 L99 76 L60 67 L21 76 Z" fill="url(#${v})"/>`;
  const tail = `<path d="M60 78 L77 90 L60 85 L43 90 Z" fill="url(#${v})"/>`;
  const fus = `<path d="M60 14 L66 36 L66 84 Q66 88 62 88 L58 88 Q54 88 54 84 L54 36 Z" fill="url(#${kg})"/>`;
  const canopy = iDark(60, 34, 4.2);
  const tips = iNode(22, 76, 3.2, col) + iNode(98, 76, 3.2, col);
  const dim = s === "Unidentified" ? ' opacity="0.85"' : "";
  return ibox(`${defs}<g${dim}>${prop}${wing}${tail}${fus}${canopy}${tips}</g>`);
}
function sensorRadar(col: string, s?: string) {
  const v = gid(), kg = gid(), pg = gid();
  const defs = `<defs>${gVol(v, col)}${gDark(kg)}${softGrad(pg, col)}</defs>`;
  const dim = s === "Inactive" ? ' opacity="0.6"' : "";
  const sweep = `<circle cx="60" cy="46" r="36" fill="url(#${pg})"/>`;
  const base = `<rect x="40" y="95" width="40" height="6" rx="1.5" fill="url(#${kg})"/><path d="M48 95 L72 95 L66 84 L54 84 Z" fill="url(#${kg})"/>`;
  const mount = `<rect x="54" y="72" width="12" height="14" rx="1.5" fill="url(#${kg})"/>`;
  const dishRim = `<ellipse cx="60" cy="48" rx="43" ry="23" transform="rotate(-18 60 48)" fill="${shade(col, -0.44)}"/>`;
  const dishFace = `<ellipse cx="60" cy="45" rx="40" ry="20" transform="rotate(-18 60 45)" fill="url(#${v})"/>`;
  const dishInner = `<ellipse cx="61" cy="47" rx="26" ry="12" transform="rotate(-18 61 47)" fill="${shade(col, -0.22)}" opacity="0.5"/>`;
  const horn = iNodeK(57, 43, 4);
  const struts = `<g stroke="#11171d" stroke-width="2.2" stroke-linecap="round"><line x1="33" y1="42" x2="74" y2="20"/><line x1="60" y1="54" x2="74" y2="20"/><line x1="86" y1="46" x2="74" y2="20"/></g>`;
  const feed = iNodeK(74, 20, 5.5);
  const whip = `<line x1="74" y1="16" x2="80" y2="3" stroke="#2a323a" stroke-width="1.8" stroke-linecap="round"/>`;
  return ibox(`${defs}<g${dim}>${sweep}${base}${mount}${dishRim}${dishFace}${dishInner}${horn}${struts}${feed}${whip}</g>`);
}
function sensorRf(col: string, s?: string) {
  const v = gid(), pg = gid(), kg = gid();
  const defs = `<defs>${gVol(v, col)}${softGrad(pg, col)}${gDark(kg)}</defs>`;
  const dim = s === "Inactive" ? ' opacity="0.6"' : "";
  const disc = `<circle cx="60" cy="44" r="27" fill="url(#${pg})"/>`;
  const base = `<circle cx="60" cy="74" r="18" fill="url(#${kg})"/>`;
  const mast = iArmK(60, 74, 60, 42, 4);
  const els = [-11, 0, 11].map((dx) => iNode(60 + dx, 42, 4.5, col)).join("");
  const hub = iDark(60, 74, 4.5);
  return ibox(`${defs}<g${dim}>${disc}${base}${mast}${els}${hub}</g>`);
}
function sensorEo(col: string, s?: string) {
  const v = gid(), kg = gid();
  const defs = `<defs>${gVol(v, col)}${gDark(kg)}</defs>`;
  const dim = s === "Inactive" ? ' opacity="0.6"' : "";
  const barrel = `<circle cx="60" cy="60" r="30" fill="url(#${v})"/>`;
  const ring = `<circle cx="60" cy="60" r="20" fill="url(#${kg})"/>`;
  const lens = iDark(60, 60, 12);
  return ibox(`${defs}<g${dim}>${barrel}${ring}${lens}</g>`);
}
function cuasHand(col: string, s?: string) {
  const eng = isEng(s); const v = gid(), pg = gid(), kg = gid();
  const defs = `<defs>${gVol(v, col)}${softGrad(pg, col)}${gDark(kg)}</defs>`;
  const disc = `<circle cx="92" cy="56" r="${eng ? 20 : 13}" fill="url(#${pg})"/>`;
  const grip = `<rect x="31" y="60" width="12" height="26" rx="2" transform="rotate(16 37 72)" fill="url(#${kg})"/>`;
  const body = `<rect x="28" y="47" width="46" height="18" rx="3" fill="url(#${v})"/>`;
  const emitter = iNodeK(80, 56, 5.5);
  const dot = iDark(38, 56, 3.4);
  return ibox(`${defs}${disc}${grip}${body}${emitter}${dot}`);
}
function cuasVeh(col: string, s?: string) {
  const eng = isEng(s); const v = gid(), pg = gid(), kg = gid();
  const defs = `<defs>${gVol(v, col)}${softGrad(pg, col)}${gDark(kg)}</defs>`;
  const disc = `<circle cx="47" cy="38" r="${eng ? 20 : 13}" fill="url(#${pg})"/>`;
  const wheels = iNodeK(38, 84, 8) + iNodeK(86, 84, 8);
  const chassis = `<rect x="24" y="66" width="78" height="16" rx="2" fill="url(#${v})"/>`;
  const cab = `<rect x="80" y="50" width="22" height="18" rx="2" fill="url(#${v})"/>`;
  const windsh = `<rect x="83" y="53" width="11" height="8" rx="1" fill="#0c1217"/>`;
  const equip = `<rect x="33" y="56" width="26" height="12" rx="2" fill="url(#${kg})"/>`;
  const mast = iArmK(47, 57, 47, 44, 4);
  const dish = iNode(47, 42, 7, col);
  return ibox(`${defs}${disc}${wheels}${chassis}${equip}${cab}${windsh}${mast}${dish}`);
}
function cuasFixed(col: string, s?: string) {
  const eng = isEng(s); const v = gid(), pg = gid();
  const defs = `<defs>${gVol(v, col)}${softGrad(pg, col)}</defs>`;
  const disc = `<circle cx="56" cy="40" r="${eng ? 24 : 16}" fill="url(#${pg})"/>`;
  const base = `<rect x="36" y="74" width="40" height="13" rx="2" fill="url(#${v})"/>`;
  const mast = iArmK(56, 78, 56, 42, 5);
  const head = iNode(56, 40, 8, col);
  const dot = iDark(56, 40, 3.2);
  return ibox(`${defs}${disc}${base}${mast}${head}${dot}`);
}
function gcs(col: string) {
  const v = gid();
  const defs = `<defs>${gVol(v, col)}</defs>`;
  const body = `<rect x="40" y="48" width="40" height="40" rx="2" fill="url(#${v})"/>`;
  const roof = `<path d="M37 52 L60 35 L83 52 Z" fill="${shade(col, 0.22)}"/>`;
  const win = [[48, 58], [64, 58], [48, 72], [64, 72]].map(([x, y]) => `<rect x="${x}" y="${y}" width="8" height="8" rx="1" fill="${shade(col, -0.36)}"/>`).join("");
  const pole = `<rect x="57.5" y="20" width="3" height="20" rx="1.5" fill="${shade(col, -0.08)}"/>`;
  const flag = `<path d="M60.5 21 L74 25.5 L60.5 30 Z" fill="${col}"/>`;
  return ibox(`${defs}${body}${roof}${win}${pole}${flag}`);
}
function vp(col: string) {
  const v = gid();
  const defs = `<defs>${gVol(v, col)}</defs>`;
  const diamond = `<rect x="40" y="40" width="40" height="40" rx="4" transform="rotate(45 60 60)" fill="url(#${v})"/>`;
  const dot = iDark(60, 60, 6.5);
  return ibox(`${defs}${diamond}${dot}`);
}
function sitrep(col: string) {
  const v = gid(), pg = gid(), kg = gid();
  const defs = `<defs>${gVol(v, col)}${softGrad(pg, col)}${gDark(kg)}</defs>`;
  const disc = `<circle cx="60" cy="28" r="17" fill="url(#${pg})"/>`;
  const body = `<rect x="46" y="24" width="28" height="72" rx="5" fill="url(#${kg})"/>`;
  const screen = `<rect x="49" y="32" width="22" height="54" rx="2.5" fill="url(#${v})"/>`;
  const lines = `<rect x="52" y="37" width="16" height="2.2" rx="1.1" fill="${shade(col, -0.42)}" opacity="0.6"/><rect x="52" y="42" width="11" height="2.2" rx="1.1" fill="${shade(col, -0.42)}" opacity="0.5"/>`;
  const pin = `<circle cx="60" cy="64" r="5" fill="${shade(col, -0.46)}"/><circle cx="60" cy="64" r="2" fill="#fff" opacity="0.7"/>`;
  const cam = `<circle cx="60" cy="28.5" r="1.6" fill="#05080b"/>`;
  const homebar = `<rect x="55" y="90" width="10" height="2" rx="1" fill="${shade(col, 0.1)}" opacity="0.7"/>`;
  return ibox(`${defs}${disc}${body}${screen}${lines}${pin}${cam}${homebar}`);
}

export type CatalogKind =
  | "uas-multi" | "uas-fixed"
  | "sensor-radar" | "sensor-rf" | "sensor-eo"
  | "cuas-hand" | "cuas-veh" | "cuas-fixed"
  | "gcs" | "vp" | "sitrep";

function buildSvg(kind: CatalogKind, color: string, state?: string): string {
  switch (kind) {
    case "uas-multi": return uasMulti(color);
    case "uas-fixed": return uasFixed(color, state);
    case "sensor-radar": return sensorRadar(color, state);
    case "sensor-rf": return sensorRf(color, state);
    case "sensor-eo": return sensorEo(color, state);
    case "cuas-hand": return cuasHand(color, state);
    case "cuas-veh": return cuasVeh(color, state);
    case "cuas-fixed": return cuasFixed(color, state);
    case "gcs": return gcs(color);
    case "vp": return vp(color);
    case "sitrep": return sitrep(color);
  }
}

/* Per-kind zoom so every glyph fills the marker box to a consistent visual
   weight (the catalog glyphs occupy very different fractions of the 120 box). */
const FIT: Record<CatalogKind, number> = {
  "uas-multi": 1.06, "uas-fixed": 1.12,
  "sensor-radar": 1.0, "sensor-rf": 1.28, "sensor-eo": 1.16,
  "cuas-hand": 1.12, "cuas-veh": 1.04, "cuas-fixed": 1.26,
  "gcs": 1.4, "vp": 1.16, "sitrep": 1.42,
};

/** Map marker glyph — renders a catalog icon at `size` px, zoomed to fill. */
export function CatalogIcon({ kind, color, size, state }: {
  kind: CatalogKind; color: string; size: number; state?: string;
}) {
  const html = React.useMemo(() => buildSvg(kind, color, state), [kind, color, state]);
  const k = FIT[kind] ?? 1.1;
  const off = (60 - 60 / k).toFixed(2), dim = (120 / k).toFixed(2);
  const sized = html
    .replace('viewBox="0 0 120 120"', `viewBox="${off} ${off} ${dim} ${dim}"`)
    .replace("<svg ", `<svg width="${size}" height="${size}" style="display:block;overflow:visible" `);
  return <span style={{ display: "inline-flex", width: size, height: size, lineHeight: 0 }} dangerouslySetInnerHTML={{ __html: sized }} />;
}

export default CatalogIcon;

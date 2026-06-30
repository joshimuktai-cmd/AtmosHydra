/**
 * mapGlyphVariants — THREE SEPARATE icon vocabularies for the /2dicons Option
 * tabs. Each option draws every asset type in its own visual language, so a
 * radar / camera / drone literally looks different in each set (not the same
 * artwork re-containerised).
 *
 *   • Option 1 · Silhouette   — MapGlyphs: filled illustrative forms (eye,
 *     top-down radar disc, quad). The live-map set.
 *   • Option 2 · Equipment    — outlined LITERAL hardware: CCTV camera, radar
 *     dish on a stand, comms tower, airplane, laptop GCS, binoculars.
 *   • Option 3 · Illustration — detailed, shaded, realistic depictions: a
 *     quadcopter with spinning props, a swept-delta heading arrow, a
 *     parabolic dish radar, an EO/IR gimbal-ball turret, a phased-array
 *     C-UAS jammer with a directed cone, a field camera, a rugged laptop GCS.
 *
 * Colour = affiliation in every set. Catalog-only — the live map always draws
 * Option 1 (MapGlyphs).
 */
import React from "react";

export type SwatchKind =
  | "jurisdiction" | "border" | "airspace" | "coverage"
  | "emsector" | "track" | "flightpath" | "satlink";

export type GlyphSpec =
  | { sym: "uas"; kind: "multirotor" | "fixedwing"; color: string }
  | { sym: "sensor"; kind: "RADAR" | "RF" | "EO/IR"; color: string }
  | { sym: "cuas"; kind: "fixed" | "handheld" | "vehicle"; color: string }
  | { sym: "gcs"; color: string }
  | { sym: "sitrep"; color: string }
  | { sym: "pair"; color: string }
  | { sym: "swatch"; kind: SwatchKind; color: string };

type PicSpec = Exclude<GlyphSpec, { sym: "swatch" } | { sym: "pair" }>;
const fdot = (cx: number, cy: number, r: number, c: string) => <circle cx={cx} cy={cy} r={r} fill={c} stroke="none" />;
const STAR = "M16 8 L17.7 12.65 L22.66 12.84 L18.76 15.9 L20.11 20.66 L16 17.9 L11.89 20.66 L13.24 15.9 L9.34 12.84 L14.3 12.65 Z";

/* =====================================================================
   OPTION 2 — EQUIPMENT (outlined literal hardware).
   ===================================================================== */
function EqBase({ color, size, children }: { color: string; size: number; children: React.ReactNode }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" stroke={color}
      strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">{children}</svg>
  );
}
function eqPic(spec: PicSpec): React.ReactNode {
  const c = spec.color;
  switch (spec.sym) {
    case "uas": // drone (top-down quad) vs literal airplane
      if (spec.kind === "fixedwing")
        return (<g><line x1={16} y1={6.5} x2={16} y2={25.5} /><path d="M6.5 18 L16 13.5 L25.5 18" /><path d="M12 25 L16 22.5 L20 25" /><path d="M16 5.4 L17.6 8 H14.4 Z" fill={c} stroke="none" /></g>);
      return (<g>{([[9, 9], [23, 9], [9, 23], [23, 23]] as [number, number][]).map(([x, y], i) => <line key={i} x1={16} y1={16} x2={x} y2={y} />)}{([[9, 9], [23, 9], [9, 23], [23, 23]] as [number, number][]).map(([x, y], i) => <circle key={`r${i}`} cx={x} cy={y} r={3} />)}<circle cx={16} cy={16} r={2.4} />{fdot(16, 19, 1, c)}<path d="M14 12.6 L16 10.6 L18 12.6" /></g>);
    case "sensor":
      if (spec.kind === "RADAR") // parabolic dish on a stand
        return (<g><path d="M8.6 17.5 A9 9 0 0 1 21.4 6.5" /><line x1={13.4} y1={12.4} x2={16.4} y2={15.2} /><line x1={15.6} y1={14.6} x2={15.6} y2={24} /><line x1={11.4} y1={24} x2={19.8} y2={24} /><path d="M22.4 9 A3.4 3.4 0 0 1 24.6 12.4" /></g>);
      if (spec.kind === "RF") // comms tower
        return (<g><path d="M12.4 24 L16 7.6 L19.6 24 Z" /><line x1={14} y1={18.5} x2={18} y2={18.5} /><line x1={14.8} y1={14} x2={17.2} y2={14} /><line x1={16} y1={7.6} x2={16} y2={5} /><path d="M12.6 8.4 Q10.8 9.6 10.8 11.6 M19.4 8.4 Q21.2 9.6 21.2 11.6" strokeWidth={1.3} /></g>);
      return (<g><path d="M8 13.4 H19 L22 15 V16.4 L19 18 H8 Z" /><circle cx={22.4} cy={15.6} r={1.3} /><path d="M11 13.4 V10.6 H8.6" />{fdot(8.6, 10.6, 1, c)}</g>); // CCTV camera
    case "cuas": { // directional emitter panel + beam
      const mount = spec.kind === "handheld" ? <path d="M11.3 21 V25" />
        : spec.kind === "vehicle" ? <g><path d="M11.3 21 V23.6" /><line x1={8} y1={24} x2={15} y2={24} /><circle cx={9.6} cy={25.4} r={1} /><circle cx={13.4} cy={25.4} r={1} /></g>
        : <g><path d="M11.3 21 V24" /><line x1={8.4} y1={24} x2={14.2} y2={24} /></g>;
      return (<g><rect x={9} y={11} width={4.6} height={10} rx={1} /><path d="M13.6 12.6 L21.4 10.8 M13.6 16 L22.4 16 M13.6 19.4 L21.4 21.2" strokeWidth={1.3} />{mount}</g>);
    }
    case "gcs": // laptop / console
      return (<g><rect x={9} y={9} width={14} height={8.5} rx={1} /><path d="M6.6 20.4 L9 17.5 H23 L25.4 20.4 Z" /><line x1={21} y1={9} x2={21} y2={5} /><path d="M21 4.6 A2.4 2.4 0 0 1 23.4 7" strokeWidth={1.3} />{fdot(21, 4.4, 0.9, c)}</g>);
    case "sitrep": // binoculars (visual report)
      return (<g><rect x={7.6} y={12} width={6.4} height={9} rx={2.4} /><rect x={18} y={12} width={6.4} height={9} rx={2.4} /><line x1={14} y1={15} x2={18} y2={15} /><line x1={9} y1={12} x2={12.6} y2={12} /><line x1={19.4} y1={12} x2={23} y2={12} /></g>);
  }
  return null;
}
function eqSwatch(kind: SwatchKind, c: string) {
  switch (kind) {
    case "jurisdiction": return <g><rect x={9} y={11} width={30} height={26} rx={5} strokeDasharray="6 4" />{[[9, 11, 4, 0], [9, 11, 0, 4], [39, 37, -4, 0], [39, 37, 0, -4]].map(([x, y, dx, dy], i) => <path key={i} d={`M${x} ${y} l${dx} ${dy}`} strokeWidth={1.4} />)}</g>;
    case "border": return <g><path d="M7 34 C18 30 16 16 27 14 C34 12.6 37 22 41 17" />{[[13, 30.5], [22.5, 16.8], [33, 14.5]].map(([x, y], i) => <path key={i} d={`M${x} ${y - 3.4} l0 6.8`} strokeWidth={1.4} />)}</g>;
    case "airspace": return <g>{[16, 24, 32].map((y, i) => <line key={i} x1={11} y1={y} x2={37} y2={y} opacity={1 - i * 0.16} />)}</g>;
    case "coverage": return <g><circle cx={24} cy={24} r={15} strokeDasharray="6 4" />{[0, 90, 180, 270].map((d) => { const a = (d - 90) * Math.PI / 180; return <line key={d} x1={24 + 15 * Math.cos(a)} y1={24 + 15 * Math.sin(a)} x2={24 + 11.5 * Math.cos(a)} y2={24 + 11.5 * Math.sin(a)} strokeWidth={1.4} />; })}{fdot(24, 24, 1.6, c)}</g>;
    case "emsector": return <path d="M24 25 L10 13 A18 18 0 0 1 38 13 Z" />;
    case "track": return <g><path d="M7 35 C16 30 18 19 26 17 C32 15.6 36 22 40 15" strokeDasharray="5 4" />{fdot(7, 35, 2, c)}{fdot(40, 15, 2, c)}</g>;
    case "flightpath": return <g><path d="M8 33 L38.5 16.2" /><path d="M32.5 12.5 L41 16 L34.5 22" fill={c} stroke="none" />{fdot(17.5, 28.6, 1.6, c)}{fdot(27.5, 23.1, 1.6, c)}</g>;
    case "satlink": return <g><path d="M16 10 L32 10 L28.5 18 L19.5 18 Z" /><line x1={24} y1={18} x2={24} y2={36} strokeDasharray="3 3" />{fdot(24, 37, 2, c)}</g>;
  }
}
export function renderEquipment(spec: GlyphSpec, size: number): React.ReactNode {
  if (spec.sym === "swatch") return <svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke={spec.color} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">{eqSwatch(spec.kind, spec.color)}</svg>;
  if (spec.sym === "pair")
    return (<div style={{ display: "flex", alignItems: "center", gap: 6 }}>
      <EqBase color={spec.color} size={size * 0.74}><path d={STAR} />{fdot(16, 15, 1, spec.color)}</EqBase>
      <EqBase color={spec.color} size={size * 0.74}><g>{[[8, 10, 4, 0], [8, 10, 0, 4], [24, 22, -4, 0], [24, 22, 0, -4], [8, 22, 4, 0], [8, 22, 0, -4], [24, 10, -4, 0], [24, 10, 0, 4]].map(([x, y, dx, dy], i) => <path key={i} d={`M${x} ${y} l${dx} ${dy}`} />)}{fdot(16, 16, 1.2, spec.color)}</g></EqBase>
    </div>);
  return <EqBase color={spec.color} size={size}>{eqPic(spec)}</EqBase>;
}

/* =====================================================================
   OPTION 3 — ILLUSTRATION (detailed, shaded, realistic depictions).
   Tonal range derived from the affiliation colour: base + light + dark,
   with dark glass lenses, white speculars and a soft drop shadow.
   ===================================================================== */
function shade(hex: string, amt: number): string {
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  if (amt >= 0) { r += (255 - r) * amt; g += (255 - g) * amt; b += (255 - b) * amt; }
  else { r *= 1 + amt; g *= 1 + amt; b *= 1 + amt; }
  return "#" + ((1 << 24) + (Math.round(r) << 16) + (Math.round(g) << 8) + Math.round(b)).toString(16).slice(1);
}
const GLASS = "#0C1420";   // dark glass (lenses / screens)
const INK = "#0A0E16";     // near-black structure — sharp, mature (matches the 3D bodies)
function IllBase({ size, children, vb = 40 }: { size: number; children: React.ReactNode; vb?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox={`0 0 ${vb} ${vb}`}>
      <g style={{ filter: "drop-shadow(0 1px 1.3px rgba(6,10,16,0.5))" }}>{children}</g>
    </svg>
  );
}
function illPic(spec: PicSpec): React.ReactNode {
  const c = spec.color;
  const HI = shade(c, 0.62), LT = shade(c, 0.24), D = shade(c, -0.32), DKR = shade(c, -0.52);
  switch (spec.sym) {
    case "uas":
      if (spec.kind === "fixedwing") // heading arrow — crisp fold, bright lit edge, heading line
        return (
          <g>
            <path d="M20 4.5 L33 35 L20 27 L7 35 Z" fill={c} />
            <path d="M20 4.5 L33 35 L20 27 Z" fill={INK} opacity={0.5} />
            <path d="M20 4.5 L20 27 L7 35 Z" fill={LT} opacity={0.5} />
            <path d="M20 5.6 L8.6 33.2" fill="none" stroke={HI} strokeWidth={1.1} strokeLinecap="round" opacity={0.9} />
            <line x1={20} y1={10.5} x2={20} y2={24} stroke="#fff" strokeWidth={2.3} strokeLinecap="round" />
          </g>
        );
      return ( // quadcopter — black arms + motor cans, bright caps, gimbal cam
        <g>
          <g stroke={INK} strokeWidth={2.8} strokeLinecap="round">{([[11, 11], [29, 11], [11, 29], [29, 29]] as [number, number][]).map(([x, y], i) => <line key={i} x1={20} y1={20} x2={x} y2={y} />)}</g>
          {([[11, 11], [29, 11], [11, 29], [29, 29]] as [number, number][]).map(([x, y], i) => (
            <g key={`m${i}`}><circle cx={x} cy={y} r={5.4} fill={LT} opacity={0.14} /><circle cx={x} cy={y} r={2.9} fill={INK} /><circle cx={x} cy={y} r={1.7} fill={c} /><circle cx={x - 0.7} cy={y - 0.7} r={0.7} fill={HI} opacity={0.95} /></g>
          ))}
          <rect x={15} y={15} width={10} height={10} rx={1.6} fill={c} />
          <path d="M16.6 15 H23.4 A1.6 1.6 0 0 1 25 16.6 V18 H15 V16.6 A1.6 1.6 0 0 1 16.6 15 Z" fill={LT} opacity={0.5} />
          <path d="M16.8 15.1 H23.2" stroke={HI} strokeWidth={0.9} strokeLinecap="round" opacity={0.75} />
          <rect x={15} y={22.6} width={10} height={2.4} rx={1.2} fill={INK} opacity={0.3} />
          <circle cx={20} cy={25.6} r={2.6} fill={INK} /><circle cx={20} cy={25.6} r={1.5} fill={GLASS} /><circle cx={19.4} cy={25} r={0.5} fill="#fff" opacity={0.85} />
        </g>
      );
    case "sensor":
      if (spec.kind === "RADAR") // parabolic dish — bright rim, deep cavity, black structure
        return (
          <g>
            <path d="M13 33 L27 33 L24.5 28.5 L15.5 28.5 Z" fill={INK} />
            <rect x={17.8} y={20.8} width={4.4} height={8} rx={0.8} fill={DKR} /><rect x={18.2} y={15.5} width={3.6} height={6} fill={INK} />
            <g transform="rotate(-24 19 13.5)">
              <ellipse cx={19} cy={13.5} rx={10} ry={6.6} fill={c} />
              <ellipse cx={19} cy={13} rx={8} ry={5} fill={DKR} />
              <path d="M9.4 11.4 A9.8 5.8 0 0 1 28.6 10.8" fill="none" stroke={HI} strokeWidth={1.3} strokeLinecap="round" opacity={0.85} />
              <line x1={19} y1={13.5} x2={19} y2={6.2} stroke={INK} strokeWidth={1.4} strokeLinecap="round" /><circle cx={19} cy={6} r={1.5} fill={INK} />
            </g>
            <path d="M30.5 8.4 A5.5 5.5 0 0 1 33 14" fill="none" stroke={HI} strokeWidth={1.3} opacity={0.7} /><path d="M33.2 5.6 A8.5 8.5 0 0 1 35.8 14.4" fill="none" stroke={HI} strokeWidth={1.3} opacity={0.4} />
          </g>
        );
      if (spec.kind === "RF") // passive RF — equipment box + black mast + signal waves
        return (
          <g>
            <rect x={13} y={24} width={14} height={9} rx={1.4} fill={c} />
            <path d="M14.4 24 H25.6 A1.4 1.4 0 0 1 27 25.4 V26 H13 V25.4 A1.4 1.4 0 0 1 14.4 24 Z" fill={LT} opacity={0.5} />
            <path d="M14.6 24.1 H25.4" stroke={HI} strokeWidth={0.9} strokeLinecap="round" opacity={0.7} />
            <rect x={13} y={30.2} width={14} height={2.8} rx={1.4} fill={INK} opacity={0.42} />
            <g fill={INK} opacity={0.65}>{[15.5, 18.5, 21.5].map((x, i) => <rect key={i} x={x} y={29} width={1.6} height={2} rx={0.3} />)}</g>
            <rect x={18.9} y={9.5} width={2.2} height={14.5} fill={INK} /><circle cx={20} cy={8.4} r={1.9} fill={c} /><circle cx={19.3} cy={7.8} r={0.6} fill={HI} opacity={0.95} />
            <g fill="none" stroke={HI} strokeWidth={1.2} strokeLinecap="round">
              <path d="M23.2 6.4 A4.4 4.4 0 0 1 25.4 10.8" opacity={0.7} /><path d="M25.6 4 A7 7 0 0 1 28 11.4" opacity={0.4} />
              <path d="M16.8 6.4 A4.4 4.4 0 0 0 14.6 10.8" opacity={0.7} /><path d="M14.4 4 A7 7 0 0 0 12 11.4" opacity={0.4} />
            </g>
          </g>
        );
      return ( // EO/IR gimbal ball — polished sphere, bright crescent, glass lens
        <g>
          <rect x={18.6} y={6} width={2.8} height={3} fill={INK} /><path d="M11 9 H29 L28 11.2 H12 Z" fill={DKR} />
          <path d="M13 11 V14.4 M27 11 V14.4" stroke={INK} strokeWidth={2.2} strokeLinecap="round" />
          <circle cx={20} cy={20.5} r={9.2} fill={c} />
          <path d="M12.4 15.4 A9.2 9.2 0 0 1 26.2 14.1" fill="none" stroke={HI} strokeWidth={1.6} strokeLinecap="round" opacity={0.8} />
          <path d="M12 25 A9.2 9.2 0 0 0 28 25 Z" fill={INK} opacity={0.4} />
          <circle cx={20} cy={21.5} r={5} fill={INK} /><circle cx={20} cy={21.5} r={3.8} fill={GLASS} />
          <path d="M16.9 19 A3.8 3.8 0 0 1 22.8 18.4" fill="none" stroke="#fff" strokeWidth={1.1} opacity={0.7} /><circle cx={18.4} cy={23.2} r={1} fill={HI} opacity={0.85} />
          <circle cx={25.4} cy={16.4} r={1.4} fill={INK} /><circle cx={25.4} cy={16.4} r={0.7} fill={HI} opacity={0.6} />
        </g>
      );
    case "cuas": { // counter-UAS effector — phased-array emitter + jamming cone
      if (spec.kind === "vehicle") // flatbed truck + C-UAS panel
        return (
          <g>
            <circle cx={11} cy={31} r={2.9} fill={INK} /><circle cx={28} cy={31} r={2.9} fill={INK} /><circle cx={11} cy={31} r={1.1} fill={c} /><circle cx={28} cy={31} r={1.1} fill={c} />
            <rect x={5} y={27} width={31} height={2.6} rx={0.8} fill={INK} />
            <path d="M5.5 27 V21.5 H10.5 L12.5 24 V27 Z" fill={c} /><path d="M5.5 21.6 H10.4" stroke={HI} strokeWidth={0.8} strokeLinecap="round" opacity={0.6} /><path d="M6.7 22.6 H9.8 L11 24 H6.7 Z" fill={GLASS} />
            <rect x={13} y={24.6} width={22} height={2.6} fill={c} /><path d="M13 24.7 H35" stroke={HI} strokeWidth={0.8} opacity={0.55} />
            <rect x={20.4} y={19} width={2.6} height={6} fill={INK} />
            <rect x={17} y={12.5} width={9.5} height={7} rx={1.3} fill={c} /><path d="M18.3 12.5 H25.2 A1.3 1.3 0 0 1 26.5 13.8 V14 H17 V13.8 A1.3 1.3 0 0 1 18.3 12.5 Z" fill={LT} opacity={0.5} /><path d="M18.4 12.6 H25.1" stroke={HI} strokeWidth={0.8} strokeLinecap="round" opacity={0.6} />
            <g fill={INK} opacity={0.55}>{[14, 16.4].flatMap((y) => [19, 21.7, 24.4].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r={0.8} />))}</g>
            <g fill="none" stroke={HI} strokeWidth={1.1} strokeLinecap="round"><path d="M27 13.5 A5 5 0 0 1 29.4 18" opacity={0.5} /><path d="M29 11.5 A7.5 7.5 0 0 1 31.4 19" opacity={0.35} /></g>
          </g>
        );
      const mount = spec.kind === "handheld"
        ? <g><path d="M17.5 21 L16 30 L19.6 31 L21 22 Z" fill={INK} /><path d="M7 22.5 L17.5 21 L17.8 23.8 L8.5 25.4 Z" fill={INK} /><rect x={18.4} y={20.4} width={4} height={3} rx={0.6} fill={DKR} /></g>
        : <g><ellipse cx={20} cy={32} rx={6.5} ry={1.6} fill={INK} /><rect x={18.4} y={18} width={3.2} height={14} fill={INK} /></g>;
      return (
        <g>
          {mount}
          <g transform="rotate(-16 19 14)">
            <rect x={11.5} y={7.5} width={15} height={13} rx={1.6} fill={c} />
            <path d="M13.1 7.5 H24.9 A1.6 1.6 0 0 1 26.5 9.1 V9.4 H11.5 V9.1 A1.6 1.6 0 0 1 13.1 7.5 Z" fill={LT} opacity={0.5} />
            <path d="M13.2 7.6 H24.8" stroke={HI} strokeWidth={0.9} strokeLinecap="round" opacity={0.65} />
            <rect x={11.5} y={17.8} width={15} height={2.7} rx={1.4} fill={INK} opacity={0.4} />
            <g fill={INK} opacity={0.5}>{[10.5, 14, 17.5].flatMap((y) => [14, 18, 22].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r={0.9} />))}</g>
          </g>
          <path d="M27.5 11.5 L39 6.5 L39 19 L27.5 16 Z" fill={HI} opacity={0.1} />
          <g fill="none" stroke={HI} strokeWidth={1.2} strokeLinecap="round">
            <path d="M28 10.5 A6 6 0 0 1 31.4 16" opacity={0.5} /><path d="M31 7.5 A9.5 9.5 0 0 1 34.6 17" opacity={0.35} />
          </g>
        </g>
      );
    }
    case "gcs": // ruggedised laptop ground control station
      return (
        <g>
          <rect x={9.5} y={9} width={21} height={14} rx={1.4} fill={INK} /><rect x={11.4} y={10.8} width={17.2} height={10.4} rx={0.8} fill={GLASS} />
          <path d="M12.8 18.5 L16 15.4 L18.6 17.5 L22 13.4 L25.2 16.5" fill="none" stroke={HI} strokeWidth={1.1} strokeLinecap="round" strokeLinejoin="round" opacity={0.9} /><rect x={12.8} y={12.4} width={7} height={1.4} rx={0.5} fill={c} opacity={0.75} />
          <path d="M6.5 30 L10.5 23 H29.5 L33.5 30 Z" fill={c} /><path d="M10.5 23 H29.5 L29.1 24 H10.9 Z" fill={HI} opacity={0.4} />
          <g fill={INK} opacity={0.5}>{[12, 16, 20, 24, 27].map((x, i) => <rect key={i} x={x} y={26} width={2.4} height={1.4} rx={0.3} />)}</g>
          <line x1={28} y1={9} x2={31.5} y2={4} stroke={INK} strokeWidth={1.4} strokeLinecap="round" /><circle cx={31.8} cy={3.6} r={1.1} fill={c} />
        </g>
      );
    case "sitrep": // field camera — sharp body + multi-ring glass lens
      return (
        <g>
          <rect x={15.5} y={9} width={8} height={3.6} rx={0.8} fill={INK} /><rect x={11} y={10.4} width={3.2} height={2.2} rx={0.6} fill={DKR} />
          <rect x={7.5} y={12} width={25} height={16} rx={2.2} fill={c} />
          <path d="M9.7 12 H30.3 A2.2 2.2 0 0 1 32.5 14.2 V15 H7.5 V14.2 A2.2 2.2 0 0 1 9.7 12 Z" fill={LT} opacity={0.45} />
          <path d="M9.9 12.2 H30.1" stroke={HI} strokeWidth={0.9} strokeLinecap="round" opacity={0.6} />
          <rect x={7.5} y={25} width={25} height={3} rx={2} fill={INK} opacity={0.42} />
          <circle cx={20} cy={20.5} r={6.2} fill={INK} /><circle cx={20} cy={20.5} r={4.7} fill={DKR} /><circle cx={20} cy={20.5} r={3.4} fill={GLASS} />
          <path d="M16.5 18 A3.4 3.4 0 0 1 22.6 17.1" fill="none" stroke="#fff" strokeWidth={1.1} opacity={0.7} /><circle cx={17.9} cy={22.6} r={1.1} fill={HI} opacity={0.85} />
          <circle cx={28.5} cy={15.4} r={1.1} fill={c} opacity={0.9} />
        </g>
      );
  }
  return null;
}
function illSwatch(kind: SwatchKind, c: string) {
  const D = shade(c, -0.32);
  const S = { stroke: c, strokeWidth: 2.4, fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  switch (kind) {
    case "jurisdiction": return <g><rect x={9} y={11} width={30} height={26} rx={4} fill={`${c}22`} stroke={c} strokeWidth={2} /><rect x={9} y={11} width={30} height={26} rx={4} fill="none" stroke={D} strokeWidth={0.8} strokeDasharray="2 4" opacity={0.7} /></g>;
    case "border": return <g><path d="M7 34 C18 30 16 16 27 14 C34 12.6 37 22 41 17" {...S} strokeWidth={3} />{[[13, 30.5], [22.5, 16.8], [33, 14.5]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={1.7} fill={c} />)}</g>;
    case "airspace": return <g>{[16, 24, 32].map((y, i) => <g key={i}><line x1={11} y1={y} x2={37} y2={y} {...S} strokeWidth={2.6} opacity={1 - i * 0.16} /></g>)}</g>;
    case "coverage": return <g><circle cx={24} cy={24} r={15} fill={`${c}20`} stroke={c} strokeWidth={2.2} /><circle cx={24} cy={24} r={15} fill="none" stroke={D} strokeWidth={0.8} strokeDasharray="2 4" opacity={0.6} /><circle cx={24} cy={24} r={2.2} fill={c} /></g>;
    case "emsector": return <path d="M24 25 L10 13 A18 18 0 0 1 38 13 Z" fill={`${c}33`} {...S} strokeWidth={2} />;
    case "track": return <g><path d="M7 35 C16 30 18 19 26 17 C32 15.6 36 22 40 15" {...S} />{[[7, 35], [40, 15]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={2.2} fill={c} />)}</g>;
    case "flightpath": return <g><path d="M8 33 L38.5 16.2" {...S} /><path d="M32.5 12.5 L41 16 L34.5 22 Z" fill={c} stroke="none" />{[[17.5, 28.6], [27.5, 23.1]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={1.7} fill={c} />)}</g>;
    case "satlink": return <g><path d="M16 10 L32 10 L28.5 18 L19.5 18 Z" fill={`${c}33`} {...S} strokeWidth={2} /><line x1={24} y1={18} x2={24} y2={36} {...S} strokeDasharray="3 3.5" /><circle cx={24} cy={37} r={2.2} fill={c} /></g>;
  }
}
function illVP(c: string, size: number) { // protected installation — building + radome + flag
  const HI = shade(c, 0.62);
  return (
    <IllBase size={size} color={c}>
      <path d="M16 19 A4 4 0 0 1 24 19 Z" fill={c} /><path d="M16.4 18.4 A3.6 3.6 0 0 1 20 15.4" fill="none" stroke={HI} strokeWidth={1} strokeLinecap="round" opacity={0.75} />
      <rect x={13} y={19} width={14} height={11} rx={0.6} fill={c} /><rect x={22} y={19} width={5} height={11} fill={INK} opacity={0.34} />
      <path d="M13 19.1 H27" stroke={HI} strokeWidth={0.8} strokeLinecap="round" opacity={0.55} />
      <g fill={GLASS}>{[[15.3, 22], [18.6, 22], [21.9, 22], [15.3, 25.6], [18.6, 25.6]].map(([x, y], i) => <rect key={i} x={x} y={y} width={2.2} height={2.6} rx={0.3} />)}</g>
      <line x1={20} y1={15} x2={20} y2={8} stroke={INK} strokeWidth={1.3} strokeLinecap="round" /><path d="M20 8 L25 9.6 L20 11.4 Z" fill={c} />
    </IllBase>
  );
}
function illVA(c: string, size: number) { // cordoned ground area — fenced plot + flag
  const HI = shade(c, 0.62);
  return (
    <IllBase size={size} color={c}>
      <path d="M7 25.5 L20 19.5 L33 25.5 L20 31.5 Z" fill={`${c}33`} stroke={c} strokeWidth={1.8} strokeLinejoin="round" />
      <path d="M7 25.5 L20 19.5 L20 21.6 L7 26.6 Z" fill={HI} opacity={0.16} />
      <g fill={INK}>{[[7, 25.5], [13.5, 22.5], [26.5, 22.5], [33, 25.5], [26.5, 28.5], [20, 31.5], [13.5, 28.5]].map(([x, y], i) => <rect key={i} x={x - 0.85} y={y - 3.4} width={1.7} height={3.6} rx={0.4} />)}</g>
      <line x1={20} y1={26.5} x2={20} y2={21.5} stroke={INK} strokeWidth={1.2} strokeLinecap="round" /><path d="M20 21.5 L24 22.8 L20 24.2 Z" fill={c} />
    </IllBase>
  );
}
export function renderIllustration(spec: GlyphSpec, size: number): React.ReactNode {
  if (spec.sym === "swatch")
    return <svg width={size} height={size} viewBox="0 0 48 48"><g style={{ filter: "drop-shadow(0 0.6px 0.9px rgba(6,10,16,0.4))" }}>{illSwatch(spec.kind, spec.color)}</g></svg>;
  if (spec.sym === "pair")
    return (<div style={{ display: "flex", alignItems: "center", gap: 4 }}>{illVP(spec.color, size * 0.82)}{illVA(spec.color, size * 0.82)}</div>);
  return <IllBase size={size} color={spec.color}>{illPic(spec)}</IllBase>;
}

/** dispatch used by the catalog when a non-default tab is active. */
export function renderVariant(variant: 2 | 3, spec: GlyphSpec, size: number): React.ReactNode {
  return variant === 2 ? renderEquipment(spec, size) : renderIllustration(spec, size);
}

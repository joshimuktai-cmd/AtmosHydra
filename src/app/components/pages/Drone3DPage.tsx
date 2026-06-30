/**
 * Drone3DPage — Photorealistic isometric map markers.
 *
 * Each platform is built as a single large SVG (320×320) with:
 *  · SVG filter-based directional lighting (feSpecularLighting + feDiffuseLighting)
 *  · Material-accurate gradient stacks (carbon fibre, brushed aluminium, painted composite,
 *    anodised aluminium, tempered glass, rubber, matte polymer)
 *  · Multi-plane isometric geometry with ambient-occlusion seams and rim light
 *  · Fine micro-detail: rivets, screws, panel lines, cooling vents, antennas, LED indicators,
 *    sensor lenses with proper layered reflections, hinges, hydraulics, cable harnesses
 *  · Transparent background — drop directly onto any map tile
 */

import React from "react";

const FG = "'Figtree', sans-serif";
const MONO = "'JetBrains Mono', 'SF Mono', monospace";

/* ── Palette ─────────────────────────────────────────────────────── */
const RED_RIM    = "#fef2f2";
const RED_HI     = "#fecaca";
const RED_LIGHT  = "#f87171";
const RED        = "#ef4444";
const RED_MID    = "#dc2626";
const RED_DARK   = "#991b1b";
const RED_DEEP   = "#450a0a";
const RED_ABYSS  = "#1a0202";

const GREEN_RIM   = "#f0fdf4";
const GREEN_HI    = "#bbf7d0";
const GREEN_LIGHT = "#6ee7b7";
const GREEN       = "#10b981";
const GREEN_MID   = "#059669";
const GREEN_DARK  = "#065f46";
const GREEN_DEEP  = "#022c22";
const GREEN_ABYSS = "#011610";

const CHROME_RIM  = "#ffffff";
const CHROME_HI   = "#f1f5f9";
const CHROME      = "#cbd5e1";
const CHROME_MID  = "#64748b";
const CHROME_DK   = "#334155";
const CHROME_DEEP = "#1e293b";
const CHROME_NIGHT = "#0f172a";
const CARBON_HI   = "#2a2a2a";
const CARBON      = "#151515";
const CARBON_DEEP = "#080808";
const RUBBER      = "#18181b";
const RUBBER_HI   = "#27272a";
const GLASS_TINT  = "#1e3a8a";
const GLASS_HI    = "#dbeafe";

const VB = 320;

/* ══════════════════════════════════════════════════════════════════ */
/*  Shared material + lighting defs                                    */
/* ══════════════════════════════════════════════════════════════════ */

function MaterialDefs({ prefix, accent, accentDark, accentDeep, accentHi, accentRim }: {
  prefix: string; accent: string; accentDark: string; accentDeep: string; accentHi: string; accentRim: string;
}) {
  return (
    <defs>
      {/* Realistic specular lighting filter — key light from upper-left */}
      <filter id={`${prefix}-lit`} x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur in="SourceAlpha" stdDeviation="0.8" result="blur" />
        <feSpecularLighting in="blur" surfaceScale="2.5" specularConstant="0.7" specularExponent="18" lightingColor="#ffffff" result="spec">
          <feDistantLight azimuth="225" elevation="55" />
        </feSpecularLighting>
        <feComposite in="spec" in2="SourceAlpha" operator="in" result="specMask" />
        <feComposite in="SourceGraphic" in2="specMask" operator="arithmetic" k1="0" k2="1" k3="0.85" k4="0" />
      </filter>

      {/* Drop shadow */}
      <filter id={`${prefix}-drop`} x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur in="SourceAlpha" stdDeviation="3" />
        <feOffset dx="0" dy="4" result="off" />
        <feComponentTransfer>
          <feFuncA type="linear" slope="0.4" />
        </feComponentTransfer>
        <feMerge>
          <feMergeNode />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>

      {/* Soft blur for motion */}
      <filter id={`${prefix}-motion`}>
        <feGaussianBlur stdDeviation="0.8" />
      </filter>

      {/* Glow for LEDs + beams */}
      <filter id={`${prefix}-bloom`} x="-100%" y="-100%" width="300%" height="300%">
        <feGaussianBlur stdDeviation="2" result="b1" />
        <feGaussianBlur in="SourceGraphic" stdDeviation="0.5" result="b2" />
        <feMerge>
          <feMergeNode in="b1" />
          <feMergeNode in="b2" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>

      {/* ── Painted accent composite (top face / side / underside) ── */}
      <linearGradient id={`${prefix}-paint-top`} x1="0.15" y1="0" x2="0.85" y2="1">
        <stop offset="0%" stopColor={accentRim} />
        <stop offset="8%" stopColor={accentHi} />
        <stop offset="28%" stopColor={accent} />
        <stop offset="58%" stopColor={accent} />
        <stop offset="80%" stopColor={accentDark} />
        <stop offset="100%" stopColor={accentDeep} />
      </linearGradient>
      <linearGradient id={`${prefix}-paint-side`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={accent} />
        <stop offset="40%" stopColor={accentDark} />
        <stop offset="100%" stopColor={accentDeep} />
      </linearGradient>
      <linearGradient id={`${prefix}-paint-under`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={accentDeep} />
        <stop offset="100%" stopColor={accentDark === RED_DARK ? RED_ABYSS : GREEN_ABYSS} />
      </linearGradient>

      {/* ── Brushed aluminium ── */}
      <linearGradient id={`${prefix}-alum`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor={CHROME_MID} />
        <stop offset="8%" stopColor={CHROME} />
        <stop offset="15%" stopColor={CHROME_DK} />
        <stop offset="25%" stopColor={CHROME_HI} />
        <stop offset="35%" stopColor={CHROME_MID} />
        <stop offset="50%" stopColor={CHROME_HI} />
        <stop offset="62%" stopColor={CHROME_MID} />
        <stop offset="75%" stopColor={CHROME} />
        <stop offset="85%" stopColor={CHROME_DK} />
        <stop offset="100%" stopColor={CHROME_MID} />
      </linearGradient>
      <linearGradient id={`${prefix}-alum-v`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={CHROME_HI} />
        <stop offset="40%" stopColor={CHROME_MID} />
        <stop offset="100%" stopColor={CHROME_DEEP} />
      </linearGradient>

      {/* ── Anodised dark metal ── */}
      <linearGradient id={`${prefix}-anod`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={CHROME_DK} />
        <stop offset="40%" stopColor={CHROME_DEEP} />
        <stop offset="100%" stopColor={CHROME_NIGHT} />
      </linearGradient>

      {/* ── Carbon fibre weave pattern ── */}
      <pattern id={`${prefix}-carbon`} x="0" y="0" width="3.6" height="3.6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width="3.6" height="3.6" fill={CARBON_DEEP} />
        <rect width="1.8" height="1.8" fill={CARBON_HI} />
        <rect x="1.8" y="1.8" width="1.8" height="1.8" fill={CARBON_HI} />
        <rect width="1.8" height="1.8" fill={CARBON} opacity="0.5" />
        <rect x="1.8" y="1.8" width="1.8" height="1.8" fill={CARBON} opacity="0.5" />
      </pattern>
      <linearGradient id={`${prefix}-carbon-shade`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#ffffff" stopOpacity="0.15" />
        <stop offset="50%" stopColor="#ffffff" stopOpacity="0" />
        <stop offset="100%" stopColor="#000000" stopOpacity="0.45" />
      </linearGradient>

      {/* ── Tempered glass canopy ── */}
      <radialGradient id={`${prefix}-glass`} cx="0.3" cy="0.15" r="0.9">
        <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
        <stop offset="10%" stopColor={GLASS_HI} stopOpacity="0.9" />
        <stop offset="30%" stopColor="#0c4a6e" stopOpacity="0.85" />
        <stop offset="70%" stopColor="#020617" />
        <stop offset="100%" stopColor="#000" />
      </radialGradient>

      {/* ── Lens (optical grade) ── */}
      <radialGradient id={`${prefix}-lens`} cx="0.35" cy="0.25" r="0.85">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="5%" stopColor="#e0f2fe" />
        <stop offset="18%" stopColor="#1d4ed8" />
        <stop offset="40%" stopColor="#0c0a1a" />
        <stop offset="80%" stopColor="#000" />
        <stop offset="100%" stopColor="#000" />
      </radialGradient>
      <radialGradient id={`${prefix}-lens-coat`} cx="0.5" cy="0.5">
        <stop offset="0%" stopColor={accentRim} stopOpacity="0.1" />
        <stop offset="70%" stopColor={accent} stopOpacity="0.25" />
        <stop offset="100%" stopColor={accent} stopOpacity="0" />
      </radialGradient>

      {/* ── LCD screen ── */}
      <linearGradient id={`${prefix}-lcd`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={GREEN_DEEP} />
        <stop offset="50%" stopColor="#011a12" />
        <stop offset="100%" stopColor="#000" />
      </linearGradient>

      {/* ── Rubber grip ── */}
      <linearGradient id={`${prefix}-rubber`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={RUBBER_HI} />
        <stop offset="60%" stopColor={RUBBER} />
        <stop offset="100%" stopColor="#000" />
      </linearGradient>

      {/* ── Warm accent bloom (LEDs) ── */}
      <radialGradient id={`${prefix}-led-green`} cx="0.5" cy="0.5">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="25%" stopColor="#86efac" />
        <stop offset="60%" stopColor="#22c55e" />
        <stop offset="100%" stopColor="#14532d" />
      </radialGradient>
      <radialGradient id={`${prefix}-led-red`} cx="0.5" cy="0.5">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="25%" stopColor="#fca5a5" />
        <stop offset="60%" stopColor="#ef4444" />
        <stop offset="100%" stopColor="#7f1d1d" />
      </radialGradient>
      <radialGradient id={`${prefix}-led-amber`} cx="0.5" cy="0.5">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="25%" stopColor="#fcd34d" />
        <stop offset="60%" stopColor="#eab308" />
        <stop offset="100%" stopColor="#713f12" />
      </radialGradient>

      {/* ── Prop disc (motion-blurred) ── */}
      <radialGradient id={`${prefix}-prop`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0%" stopColor="#ffffff" stopOpacity="0.85" />
        <stop offset="10%" stopColor={accentRim} stopOpacity="0.6" />
        <stop offset="40%" stopColor={accent} stopOpacity="0.2" />
        <stop offset="100%" stopColor={accent} stopOpacity="0" />
      </radialGradient>
    </defs>
  );
}

/* Soft contact shadow */
function ContactShadow({ cx, cy, rx, ry = 0 }: { cx: number; cy: number; rx: number; ry?: number }) {
  const yr = ry || rx * 0.16;
  return (
    <g>
      <ellipse cx={cx} cy={cy + 4} rx={rx * 1.15} ry={yr * 1.5} fill="rgba(0,0,0,0.25)" filter="blur(8px)" />
      <ellipse cx={cx} cy={cy + 2} rx={rx * 0.85} ry={yr * 1.1} fill="rgba(0,0,0,0.4)" filter="blur(4px)" />
      <ellipse cx={cx} cy={cy} rx={rx * 0.6} ry={yr * 0.8} fill="rgba(0,0,0,0.55)" filter="blur(2px)" />
    </g>
  );
}

/* ══════════════════════════════════════════════════════════════════ */
/*  DRONE 1 — QUADCOPTER (Matrice 300-class)                          */
/* ══════════════════════════════════════════════════════════════════ */

function Quadcopter() {
  return (
    <svg viewBox={`0 0 ${VB} ${VB}`} width="100%" height="100%" style={{ display: "block", overflow: "visible" }}>
      <MaterialDefs prefix="q" accent={RED} accentDark={RED_DARK} accentDeep={RED_DEEP} accentHi={RED_HI} accentRim={RED_RIM} />
      <defs>
        <linearGradient id="q-arm-carbon-top" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3a3a3a" />
          <stop offset="20%" stopColor={CARBON_HI} />
          <stop offset="100%" stopColor={CARBON_DEEP} />
        </linearGradient>
        <linearGradient id="q-motor-can" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={CHROME_HI} />
          <stop offset="20%" stopColor={CHROME} />
          <stop offset="50%" stopColor={CHROME_MID} />
          <stop offset="100%" stopColor={CHROME_DEEP} />
        </linearGradient>
        <radialGradient id="q-motor-cap" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0%" stopColor={CHROME_RIM} />
          <stop offset="40%" stopColor={CHROME} />
          <stop offset="100%" stopColor={CHROME_DEEP} />
        </radialGradient>
        <linearGradient id="q-gps-dome" x1="0.3" y1="0" x2="0.7" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="30%" stopColor="#f8fafc" />
          <stop offset="60%" stopColor="#cbd5e1" />
          <stop offset="100%" stopColor="#475569" />
        </linearGradient>
      </defs>

      <ContactShadow cx={160} cy={280} rx={110} />

      {/* ─── LANDING GEAR (rendered first, behind) ─── */}
      <g filter="url(#q-drop)">
        {/* Rear legs */}
        <g>
          <path d="M 138 200 L 100 258 L 108 262 L 145 205 Z" fill="url(#q-anod)" stroke={CHROME_NIGHT} strokeWidth="0.6" />
          <path d="M 138 200 L 100 258 L 103 260 L 141 203 Z" fill="url(#q-alum-v)" opacity="0.9" />
          <path d="M 182 200 L 220 258 L 212 262 L 175 205 Z" fill="url(#q-anod)" stroke={CHROME_NIGHT} strokeWidth="0.6" />
          <path d="M 182 200 L 220 258 L 217 260 L 179 203 Z" fill="url(#q-alum-v)" opacity="0.9" />
          {/* Skid cross-beam */}
          <rect x="95" y="258" width="130" height="6" rx="2.5" fill="url(#q-alum-v)" stroke={CHROME_NIGHT} strokeWidth="0.6" />
          <rect x="95" y="258" width="130" height="1.5" rx="0.5" fill={CHROME_RIM} opacity="0.7" />
          <rect x="95" y="262" width="130" height="1" rx="0.4" fill="#000" opacity="0.5" />
          {/* End caps */}
          <ellipse cx="95" cy="261" rx="3" ry="3.5" fill={CHROME_DEEP} />
          <ellipse cx="225" cy="261" rx="3" ry="3.5" fill={CHROME_DEEP} />
          {/* Joint bolts */}
          <circle cx="110" cy="258" r="1.5" fill={CHROME_DEEP} stroke={CHROME} strokeWidth="0.3" />
          <circle cx="210" cy="258" r="1.5" fill={CHROME_DEEP} stroke={CHROME} strokeWidth="0.3" />
        </g>
      </g>

      {/* ─── ARMS (4 radiating, carbon fibre) ─── */}
      <g filter="url(#q-drop)">
        {[
          // back-left
          { pts: "160,160 40,95 30,105 150,170", m: { cx: 35, cy: 100 }, side: "L", depth: "back" },
          // back-right
          { pts: "160,160 280,95 290,105 170,170", m: { cx: 285, cy: 100 }, side: "R", depth: "back" },
          // front-left
          { pts: "160,180 42,235 52,247 170,190", m: { cx: 47, cy: 241 }, side: "L", depth: "front" },
          // front-right
          { pts: "160,180 278,235 268,247 150,190", m: { cx: 273, cy: 241 }, side: "R", depth: "front" },
        ].map((a, i) => (
          <g key={i}>
            {/* Arm body — carbon fibre weave */}
            <polygon points={a.pts} fill={`url(#q-carbon)`} stroke={CARBON_DEEP} strokeWidth="0.5" />
            <polygon points={a.pts} fill="url(#q-carbon-shade)" />
            {/* Top bevel */}
            <polygon
              points={a.pts.split(" ").slice(0, 2).join(" ") + " " +
                (parseFloat(a.pts.split(" ")[1].split(",")[0])) + "," + (parseFloat(a.pts.split(" ")[1].split(",")[1]) + 3) + " " +
                (parseFloat(a.pts.split(" ")[0].split(",")[0])) + "," + (parseFloat(a.pts.split(" ")[0].split(",")[1]) + 3)}
              fill="url(#q-arm-carbon-top)"
            />
            {/* Rim highlight */}
            <line
              x1={a.pts.split(" ")[0].split(",")[0]}
              y1={a.pts.split(" ")[0].split(",")[1]}
              x2={a.pts.split(" ")[1].split(",")[0]}
              y2={a.pts.split(" ")[1].split(",")[1]}
              stroke={CHROME_MID}
              strokeWidth="0.8"
              opacity="0.9"
            />
            {/* Brand stripe */}
            <line
              x1={(parseFloat(a.pts.split(" ")[0].split(",")[0]) + parseFloat(a.pts.split(" ")[1].split(",")[0])) / 2}
              y1={(parseFloat(a.pts.split(" ")[0].split(",")[1]) + parseFloat(a.pts.split(" ")[1].split(",")[1])) / 2}
              x2={(parseFloat(a.pts.split(" ")[2].split(",")[0]) + parseFloat(a.pts.split(" ")[3].split(",")[0])) / 2}
              y2={(parseFloat(a.pts.split(" ")[2].split(",")[1]) + parseFloat(a.pts.split(" ")[3].split(",")[1])) / 2}
              stroke={RED}
              strokeWidth="0.8"
              opacity="0.65"
            />
          </g>
        ))}
      </g>

      {/* ─── MOTOR PODS (cylindrical w/ heat fins) ─── */}
      <g filter="url(#q-drop)">
        {[
          { cx: 35, cy: 100 },
          { cx: 285, cy: 100 },
          { cx: 47, cy: 241 },
          { cx: 273, cy: 241 },
        ].map((m, i) => (
          <g key={i}>
            {/* Under shadow */}
            <ellipse cx={m.cx} cy={m.cy + 10} rx={14} ry={3.5} fill="rgba(0,0,0,0.5)" filter="blur(3px)" />
            {/* Motor bell lower half */}
            <ellipse cx={m.cx} cy={m.cy + 7} rx={12} ry={3} fill={CHROME_DEEP} />
            {/* Motor body (cylinder side) */}
            <rect x={m.cx - 12} y={m.cy - 2} width={24} height={9} fill="url(#q-motor-can)" stroke={CHROME_DEEP} strokeWidth="0.5" />
            {/* Vertical heat slots */}
            {[-9, -6, -3, 0, 3, 6, 9].map((dx, j) => (
              <line key={j} x1={m.cx + dx} y1={m.cy} x2={m.cx + dx} y2={m.cy + 5} stroke={CHROME_NIGHT} strokeWidth="0.6" />
            ))}
            {/* Motor top cap (ellipse for perspective) */}
            <ellipse cx={m.cx} cy={m.cy - 2} rx={12} ry={4} fill="url(#q-motor-cap)" stroke={CHROME_DEEP} strokeWidth="0.5" />
            {/* Highlight on top */}
            <ellipse cx={m.cx - 3} cy={m.cy - 3} rx={6} ry={1.5} fill={CHROME_RIM} opacity="0.7" />
            {/* Center hub bolt */}
            <circle cx={m.cx} cy={m.cy - 2} r={3.5} fill={CHROME_DEEP} />
            <circle cx={m.cx} cy={m.cy - 2} r={2} fill={CHROME_MID} />
            <line x1={m.cx - 1.8} y1={m.cy - 2} x2={m.cx + 1.8} y2={m.cy - 2} stroke={CHROME_RIM} strokeWidth="0.4" />
            <line x1={m.cx} y1={m.cy - 3.8} x2={m.cx} y2={m.cy - 0.2} stroke={CHROME_RIM} strokeWidth="0.4" />
            {/* Accent ring around motor */}
            <ellipse cx={m.cx} cy={m.cy - 2} rx={12} ry={4} fill="none" stroke={RED} strokeWidth="0.6" opacity="0.6" />

            {/* ── PROPELLER DISC (motion-blurred) ── */}
            {/* Disc blur */}
            <ellipse cx={m.cx} cy={m.cy - 3} rx={58} ry={8} fill="url(#q-prop)" filter="url(#q-motion)" />
            {/* Rim */}
            <ellipse cx={m.cx} cy={m.cy - 3} rx={58} ry={8} fill="none" stroke={RED_RIM} strokeWidth="0.8" opacity="0.6" />
            {/* Streak band */}
            <ellipse cx={m.cx} cy={m.cy - 3} rx={58} ry={2.5} fill={RED_RIM} opacity="0.5" />
            <ellipse cx={m.cx} cy={m.cy - 3} rx={58} ry={1.2} fill="#ffffff" opacity="0.6" />
            {/* Inner ring */}
            <ellipse cx={m.cx} cy={m.cy - 3} rx={38} ry={7.5} fill="none" stroke={RED_LIGHT} strokeOpacity="0.35" strokeWidth="0.5" />
            {/* Hub with logo dot */}
            <circle cx={m.cx} cy={m.cy - 3} r={4.5} fill={RED_DARK} stroke={RED_DEEP} strokeWidth="0.4" />
            <circle cx={m.cx - 1.2} cy={m.cy - 4.2} r={1.5} fill={RED_LIGHT} />
            <circle cx={m.cx} cy={m.cy - 3} r={4.5} fill="none" stroke={CHROME_RIM} strokeWidth="0.3" opacity="0.7" />

            {/* Status LED on motor base */}
            <circle cx={m.cx + 10} cy={m.cy + 4} r={1.3} fill={`url(#q-led-${i < 2 ? "green" : "red"})`} filter="url(#q-bloom)" />
          </g>
        ))}
      </g>

      {/* ─── CENTRAL BODY (multi-face isometric hex pod) ─── */}
      <g filter="url(#q-drop)">
        {/* Ambient occlusion pool */}
        <ellipse cx="160" cy="232" rx="75" ry="10" fill="rgba(0,0,0,0.55)" filter="blur(8px)" />

        {/* ── Underside ── */}
        <polygon points="160,228 240,198 240,212 160,243 80,212 80,198" fill={RED_ABYSS} />
        <polygon points="160,228 240,198 240,205 160,235 80,205 80,198" fill={RED_DEEP} opacity="0.6" />

        {/* ── Side faces (2) ── */}
        <polygon points="240,170 240,198 160,228 160,195" fill="url(#q-paint-side)" />
        <polygon points="80,170 80,198 160,228 160,195" fill={RED_DEEP} opacity="0.85" />
        {/* Rim highlights on side */}
        <polyline points="240,172 225,178 165,200" fill="none" stroke={RED_LIGHT} strokeWidth="0.7" opacity="0.7" />
        <polyline points="80,172 95,178 155,200" fill="none" stroke={RED_LIGHT} strokeWidth="0.5" opacity="0.4" />
        {/* Cooling vent slats on side */}
        {[0, 1, 2, 3].map((i) => (
          <line key={i} x1={170 + i * 12} y1={207} x2={174 + i * 12} y2={211} stroke={RED_DEEP} strokeWidth="0.6" />
        ))}

        {/* ── Top face ── */}
        <polygon points="160,130 240,170 160,195 80,170" fill="url(#q-paint-top)" stroke={RED_DEEP} strokeWidth="0.6" />
        {/* Top specular passes (3 concentric) */}
        <polygon points="160,135 230,167 160,187 90,167" fill={RED_HI} opacity="0.5" />
        <polygon points="160,140 210,163 160,180 110,163" fill={RED_RIM} opacity="0.7" />
        <polygon points="160,144 190,158 160,172 130,158" fill="#ffffff" opacity="0.65" />
        <ellipse cx="160" cy="158" rx="16" ry="4" fill="#ffffff" opacity="0.9" />

        {/* Panel seams on top */}
        <line x1="120" y1="163" x2="200" y2="163" stroke={RED_DEEP} strokeWidth="0.5" opacity="0.85" />
        <line x1="105" y1="173" x2="215" y2="173" stroke={RED_DEEP} strokeWidth="0.4" opacity="0.65" />
        <line x1="160" y1="130" x2="160" y2="195" stroke={RED_DEEP} strokeWidth="0.35" opacity="0.45" />
        <line x1="130" y1="150" x2="160" y2="165" stroke={RED_DEEP} strokeWidth="0.3" opacity="0.4" />
        <line x1="190" y1="150" x2="160" y2="165" stroke={RED_DEEP} strokeWidth="0.3" opacity="0.4" />

        {/* Hex corner fasteners */}
        {[
          { cx: 160, cy: 133 }, { cx: 237, cy: 170 }, { cx: 237, cy: 193 },
          { cx: 160, cy: 193 }, { cx: 83, cy: 193 }, { cx: 83, cy: 170 },
        ].map((p, idx) => (
          <g key={idx}>
            <circle cx={p.cx} cy={p.cy} r={2.2} fill={RED_ABYSS} />
            <circle cx={p.cx} cy={p.cy} r={1.5} fill={RED_DEEP} />
            <circle cx={p.cx - 0.5} cy={p.cy - 0.5} r={0.6} fill={RED_LIGHT} opacity="0.85" />
          </g>
        ))}

        {/* Body model badge */}
        <rect x="138" y="158" width="44" height="6" rx="1" fill="none" />
        <text x="160" y="164" textAnchor="middle" fontSize="5" fill={RED_DEEP} fontFamily={MONO} fontWeight="bold" opacity="0.7">M-300 · RTK</text>

        {/* Status LED strip */}
        <g>
          <rect x="125" y="180" width="70" height="3.2" rx="1.2" fill={RED_DEEP} />
          <rect x="125" y="180.5" width="70" height="1" fill="#000" opacity="0.5" />
          {[132, 144, 156, 168, 180, 192].map((x, i) => (
            <circle key={i} cx={x} cy={181.5} r={1.2}
              fill={`url(#q-led-${["green", "green", "amber", "red", "red", "green"][i]})`}
              filter="url(#q-bloom)"
            />
          ))}
        </g>
      </g>

      {/* ─── GPS DOME on top ─── */}
      <g filter="url(#q-drop)">
        <ellipse cx="160" cy="130" rx="18" ry="6" fill={RED_DEEP} opacity="0.6" filter="blur(1.5px)" />
        <ellipse cx="160" cy="126" rx="18" ry="7" fill="url(#q-gps-dome)" stroke={CHROME_DEEP} strokeWidth="0.5" />
        <ellipse cx="154" cy="122" rx="9" ry="3" fill="#ffffff" opacity="0.75" />
        <ellipse cx="152" cy="121" rx="4" ry="1.2" fill="#ffffff" opacity="0.95" />
        {/* Ring bolts */}
        {[0, 45, 90, 135, 180].map((ang, i) => {
          const rad = (ang * Math.PI) / 180;
          return (
            <circle
              key={i}
              cx={160 + Math.cos(rad) * 17}
              cy={126 + Math.sin(rad) * 4.5}
              r={0.7}
              fill={CHROME_DEEP}
            />
          );
        })}
        {/* Antenna pin */}
        <line x1="160" y1="119" x2="160" y2="108" stroke={CHROME_NIGHT} strokeWidth="1.2" />
        <circle cx="160" cy="107" r="1.2" fill={CHROME_DEEP} />
      </g>

      {/* ─── 3-AXIS GIMBAL CAMERA (hanging under front) ─── */}
      <g filter="url(#q-drop)">
        {/* Pitch yoke */}
        <rect x="148" y="240" width="24" height="8" rx="1.5" fill="url(#q-alum-v)" stroke={CHROME_DEEP} strokeWidth="0.5" />
        <rect x="148" y="240" width="24" height="2" rx="0.5" fill={CHROME_RIM} opacity="0.6" />
        {/* Pitch axis pivot */}
        <circle cx="160" cy="244" r={2.5} fill={CHROME_NIGHT} stroke={CHROME_MID} strokeWidth="0.4" />
        <circle cx="160" cy="244" r={1} fill={CHROME_RIM} />
        {/* Yaw ring connector */}
        <rect x="156" y="246" width="8" height="4" fill={CHROME_NIGHT} />

        {/* Gimbal housing — spherical */}
        <ellipse cx="160" cy="260" rx="20" ry="15" fill={CHROME_DEEP} />
        <circle cx="160" cy="258" r="18" fill="url(#q-anod)" stroke={CHROME_NIGHT} strokeWidth="0.7" />
        {/* Gimbal specular strip */}
        <path d="M 144 255 A 18 14 0 0 1 176 255" stroke={CHROME_MID} strokeWidth="0.6" fill="none" opacity="0.8" />
        <path d="M 148 252 A 16 11 0 0 1 172 252" stroke={CHROME_HI} strokeWidth="0.5" fill="none" opacity="0.7" />
        {/* Ring divide */}
        <ellipse cx="160" cy="258" rx="18" ry="4" fill="none" stroke={CHROME_NIGHT} strokeWidth="0.5" />
        <ellipse cx="160" cy="258" rx="18" ry="4" fill="none" stroke={CHROME_RIM} strokeWidth="0.3" opacity="0.5" />
        {/* Pan screws */}
        {[0, 120, 240].map((ang, i) => {
          const rad = (ang * Math.PI) / 180;
          return (
            <circle
              key={i}
              cx={160 + Math.cos(rad) * 16}
              cy={258 + Math.sin(rad) * 3.5}
              r={1}
              fill={CHROME_NIGHT}
            />
          );
        })}

        {/* ── LENS BARREL ── */}
        {/* Lens housing */}
        <ellipse cx="160" cy="268" rx="12" ry="10" fill={CHROME_NIGHT} stroke={CHROME_DEEP} strokeWidth="0.6" />
        <ellipse cx="160" cy="268" rx="12" ry="10" fill="url(#q-anod)" />
        {/* Outer lens ring */}
        <ellipse cx="160" cy="268" rx="12" ry="10" fill="none" stroke={CHROME_MID} strokeWidth="0.6" opacity="0.9" />
        <ellipse cx="160" cy="268" rx="10" ry="8.5" fill="none" stroke={CHROME_RIM} strokeWidth="0.3" opacity="0.75" />
        {/* Focus ring texture */}
        {[0, 30, 60, 120, 150].map((ang, i) => {
          const rad = (ang * Math.PI) / 180;
          const x1 = 160 + Math.cos(rad) * 11;
          const y1 = 268 + Math.sin(rad) * 9.2;
          const x2 = 160 + Math.cos(rad) * 9.5;
          const y2 = 268 + Math.sin(rad) * 8;
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={CHROME_DEEP} strokeWidth="0.4" />;
        })}
        {/* Lens glass */}
        <ellipse cx="160" cy="268" rx="7.5" ry="6" fill="url(#q-lens)" />
        {/* Anti-reflection coating tint */}
        <ellipse cx="160" cy="268" rx="7.5" ry="6" fill="url(#q-lens-coat)" />
        {/* Primary specular */}
        <ellipse cx="156" cy="264.5" rx="3.5" ry="2" fill="#ffffff" opacity="0.7" />
        <ellipse cx="154.5" cy="263.5" rx="1.8" ry="1" fill="#ffffff" opacity="0.98" />
        {/* Secondary specular */}
        <ellipse cx="165" cy="271" rx="1.4" ry="0.8" fill="#ffffff" opacity="0.5" />
        {/* Inner aperture hint */}
        <ellipse cx="160" cy="268" rx="3" ry="2.4" fill="none" stroke="#0f172a" strokeWidth="0.3" />
      </g>

      {/* ─── Rear-facing antennas ─── */}
      <g>
        <line x1="125" y1="175" x2="118" y2="138" stroke={CHROME_NIGHT} strokeWidth="1" />
        <circle cx="118" cy="138" r="1.8" fill={CHROME_DEEP} />
        <circle cx="118" cy="135" r="1.2" fill="url(#q-led-green)" filter="url(#q-bloom)" />
        <line x1="195" y1="175" x2="202" y2="138" stroke={CHROME_NIGHT} strokeWidth="1" />
        <circle cx="202" cy="138" r="1.8" fill={CHROME_DEEP} />
        <circle cx="202" cy="135" r="1.2" fill="url(#q-led-red)" filter="url(#q-bloom)" />
      </g>
    </svg>
  );
}

/* ══════════════════════════════════════════════════════════════════ */
/*  DRONE 2 — FIXED-WING UAV (Heron TP / MQ-9 class)                  */
/* ══════════════════════════════════════════════════════════════════ */

function FixedWing() {
  return (
    <svg viewBox={`0 0 ${VB} ${VB}`} width="100%" height="100%" style={{ display: "block", overflow: "visible" }}>
      <MaterialDefs prefix="fw" accent={RED} accentDark={RED_DARK} accentDeep={RED_DEEP} accentHi={RED_HI} accentRim={RED_RIM} />
      <defs>
        <linearGradient id="fw-fuse-tube" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={RED_RIM} />
          <stop offset="8%" stopColor={RED_HI} />
          <stop offset="35%" stopColor={RED_LIGHT} />
          <stop offset="55%" stopColor={RED} />
          <stop offset="80%" stopColor={RED_MID} />
          <stop offset="100%" stopColor={RED_DARK} />
        </linearGradient>
        <linearGradient id="fw-wing-top" x1="0.3" y1="0" x2="0.7" y2="1">
          <stop offset="0%" stopColor={RED_HI} />
          <stop offset="30%" stopColor={RED_LIGHT} />
          <stop offset="65%" stopColor={RED} />
          <stop offset="100%" stopColor={RED_DARK} />
        </linearGradient>
        <linearGradient id="fw-wing-front" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={RED_MID} />
          <stop offset="100%" stopColor={RED_DEEP} />
        </linearGradient>
        <radialGradient id="fw-satcom" cx="0.3" cy="0.2">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="20%" stopColor="#f8fafc" />
          <stop offset="60%" stopColor={CHROME_HI} />
          <stop offset="100%" stopColor={CHROME_MID} />
        </radialGradient>
        <radialGradient id="fw-eo-body" cx="0.3" cy="0.3">
          <stop offset="0%" stopColor={CHROME_HI} />
          <stop offset="40%" stopColor={CHROME} />
          <stop offset="100%" stopColor={CHROME_DEEP} />
        </radialGradient>
      </defs>

      <ContactShadow cx={170} cy={265} rx={140} />

      {/* ─── WINGS (drawn first, under fuselage) ─── */}
      {/* Left wing */}
      <g filter="url(#fw-drop)">
        {/* Under */}
        <polygon points="170,200 15,248 5,262 22,268 170,212" fill="url(#fw-wing-front)" />
        {/* Top */}
        <polygon points="170,195 15,248 10,255 170,206" fill="url(#fw-wing-top)" stroke={RED_DEEP} strokeWidth="0.6" />
        {/* Leading-edge double highlight */}
        <line x1="170" y1="198" x2="18" y2="249" stroke={RED_HI} strokeWidth="1.2" opacity="0.85" />
        <line x1="170" y1="200" x2="22" y2="250" stroke={RED_RIM} strokeWidth="0.6" opacity="0.95" />
        <line x1="170" y1="202" x2="25" y2="251" stroke={RED_LIGHT} strokeWidth="0.4" opacity="0.7" />
        {/* Wing ribs (fasteners) */}
        {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
          <g key={i}>
            <circle cx={42 + i * 16} cy={244 - i * 5.8} r="0.7" fill={RED_DEEP} />
            <circle cx={42 + i * 16} cy={244 - i * 5.8} r="0.3" fill={RED_LIGHT} opacity="0.8" />
          </g>
        ))}
        {/* Control surfaces */}
        <line x1="36" y1="244" x2="160" y2="200" stroke={RED_DEEP} strokeWidth="0.5" opacity="0.75" />
        <line x1="50" y1="252" x2="155" y2="212" stroke={RED_DEEP} strokeWidth="0.4" opacity="0.55" />
        {/* Hinge lines */}
        <line x1="70" y1="237" x2="72" y2="250" stroke={RED_DEEP} strokeWidth="0.5" opacity="0.7" />
        <line x1="110" y1="223" x2="112" y2="236" stroke={RED_DEEP} strokeWidth="0.5" opacity="0.7" />
        {/* Roundel */}
        <circle cx="78" cy="230" r="8.5" fill={RED_DEEP} />
        <circle cx="78" cy="230" r="6" fill="#ffffff" opacity="0.95" />
        <circle cx="78" cy="230" r="3" fill={RED_DEEP} />
        {/* Hardpoint / pylon */}
        <g>
          <rect x="115" y="218" width="3.5" height="13" fill={CHROME_DEEP} />
          <ellipse cx="116.7" cy="231" rx="10" ry="2.5" fill={CHROME_DEEP} />
          <rect x="107" y="229" width="20" height="4" rx="1.5" fill="url(#fw-alum)" />
          <rect x="107" y="229" width="20" height="1.2" fill={CHROME_RIM} opacity="0.6" />
          <circle cx="107" cy="231" r="2.2" fill={CHROME_NIGHT} />
          <circle cx="127" cy="231" r="2.2" fill={CHROME_NIGHT} />
          {/* Hardpoint indicator */}
          <rect x="108" y="230.5" width="1.2" height="2" fill="url(#fw-led-red)" filter="url(#fw-bloom)" />
        </g>
      </g>

      {/* Right wing (mirrored) */}
      <g filter="url(#fw-drop)">
        <polygon points="170,200 325,248 335,262 318,268 170,212" fill="url(#fw-wing-front)" />
        <polygon points="170,195 325,248 330,255 170,206" fill="url(#fw-wing-top)" stroke={RED_DEEP} strokeWidth="0.6" />
        <line x1="170" y1="198" x2="322" y2="249" stroke={RED_HI} strokeWidth="1.2" opacity="0.85" />
        <line x1="170" y1="200" x2="318" y2="250" stroke={RED_RIM} strokeWidth="0.6" opacity="0.95" />
        <line x1="170" y1="202" x2="315" y2="251" stroke={RED_LIGHT} strokeWidth="0.4" opacity="0.7" />
        {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
          <g key={i}>
            <circle cx={298 - i * 16} cy={244 - i * 5.8} r="0.7" fill={RED_DEEP} />
            <circle cx={298 - i * 16} cy={244 - i * 5.8} r="0.3" fill={RED_LIGHT} opacity="0.8" />
          </g>
        ))}
        <line x1="304" y1="244" x2="180" y2="200" stroke={RED_DEEP} strokeWidth="0.5" opacity="0.75" />
        <line x1="290" y1="252" x2="185" y2="212" stroke={RED_DEEP} strokeWidth="0.4" opacity="0.55" />
        <line x1="270" y1="237" x2="268" y2="250" stroke={RED_DEEP} strokeWidth="0.5" opacity="0.7" />
        <line x1="230" y1="223" x2="228" y2="236" stroke={RED_DEEP} strokeWidth="0.5" opacity="0.7" />
        <circle cx="262" cy="230" r="8.5" fill={RED_DEEP} />
        <circle cx="262" cy="230" r="6" fill="#ffffff" opacity="0.95" />
        <circle cx="262" cy="230" r="3" fill={RED_DEEP} />
        <g>
          <rect x="221" y="218" width="3.5" height="13" fill={CHROME_DEEP} />
          <ellipse cx="222.7" cy="231" rx="10" ry="2.5" fill={CHROME_DEEP} />
          <rect x="213" y="229" width="20" height="4" rx="1.5" fill="url(#fw-alum)" />
          <rect x="213" y="229" width="20" height="1.2" fill={CHROME_RIM} opacity="0.6" />
          <circle cx="213" cy="231" r="2.2" fill={CHROME_NIGHT} />
          <circle cx="233" cy="231" r="2.2" fill={CHROME_NIGHT} />
          <rect x="231" y="230.5" width="1.2" height="2" fill="url(#fw-led-green)" filter="url(#fw-bloom)" />
        </g>
      </g>

      {/* ─── FUSELAGE ─── */}
      <g filter="url(#fw-drop)">
        {/* Under shadow */}
        <ellipse cx="175" cy="212" rx="135" ry="14" fill={RED_ABYSS} filter="blur(4px)" opacity="0.5" />
        {/* Underside */}
        <ellipse cx="175" cy="207" rx="132" ry="16" fill="url(#fw-wing-front)" />
        {/* Top body */}
        <ellipse cx="175" cy="200" rx="132" ry="18" fill="url(#fw-fuse-tube)" stroke={RED_DEEP} strokeWidth="0.7" />
        {/* Top specular passes */}
        <ellipse cx="175" cy="190" rx="115" ry="5.5" fill={RED_HI} opacity="0.7" />
        <ellipse cx="175" cy="188.5" rx="92" ry="2.8" fill={RED_RIM} opacity="0.9" />
        <ellipse cx="175" cy="188" rx="60" ry="1.2" fill="#ffffff" opacity="0.95" />
        <ellipse cx="175" cy="188" rx="25" ry="0.6" fill="#ffffff" />
        {/* Panel seams — horizontal */}
        <line x1="62" y1="206" x2="300" y2="206" stroke={RED_DEEP} strokeWidth="0.5" opacity="0.7" />
        <line x1="80" y1="212" x2="285" y2="212" stroke={RED_DEEP} strokeWidth="0.4" opacity="0.5" />
        {/* Panel seams — vertical ribs */}
        {[80, 100, 120, 135, 155, 175, 215, 235, 255, 275].map((x, i) => (
          <line key={i} x1={x} y1={192} x2={x + 1} y2={218} stroke={RED_DEEP} strokeWidth="0.3" opacity="0.5" />
        ))}
        {/* Registration marks */}
        <text x="110" y="206" fontSize="7" fill="#fef2f2" opacity="0.8" fontFamily={MONO} fontWeight="bold">IAF-UAV-17</text>
        <text x="210" y="206" fontSize="5" fill={RED_ABYSS} opacity="0.7" fontFamily={MONO}>23-1873</text>
      </g>

      {/* Nose cone */}
      <g filter="url(#fw-drop)">
        <path d="M 307 197 Q 330 192 340 200 Q 330 208 307 210 Z" fill="url(#fw-wing-front)" stroke={RED_DEEP} strokeWidth="0.6" />
        <path d="M 307 195 Q 325 192 335 198" stroke={RED_LIGHT} strokeWidth="1.2" fill="none" opacity="0.8" />
        <path d="M 307 194 Q 320 191.5 332 196" stroke={RED_RIM} strokeWidth="0.8" fill="none" opacity="0.95" />
        <circle cx="338" cy="200" r="1.5" fill={RED_ABYSS} />
      </g>

      {/* SATCOM DOME */}
      <g filter="url(#fw-drop)">
        {/* Base shadow */}
        <ellipse cx="232" cy="183" rx="28" ry="7" fill={RED_DEEP} opacity="0.55" filter="blur(2px)" />
        {/* Dome body */}
        <ellipse cx="232" cy="178" rx="28" ry="13" fill="url(#fw-satcom)" stroke={CHROME_DEEP} strokeWidth="0.6" />
        {/* Dome specular */}
        <ellipse cx="222" cy="172" rx="17" ry="6" fill="#ffffff" opacity="0.7" />
        <ellipse cx="219" cy="170" rx="9" ry="2.5" fill="#ffffff" opacity="0.95" />
        {/* Equator seam */}
        <path d="M 204 178 Q 232 171 260 178" stroke={CHROME_MID} strokeWidth="0.6" fill="none" opacity="0.6" />
        {/* Panel seams */}
        <line x1="232" y1="166" x2="232" y2="190" stroke={CHROME_MID} strokeWidth="0.4" opacity="0.45" />
        {/* Perimeter bolts */}
        {[0, 30, 60, 90, 120, 150, 180].map((ang, i) => {
          const rad = (ang * Math.PI) / 180;
          return (
            <g key={i}>
              <circle cx={232 + Math.cos(rad) * 27} cy={178 + Math.sin(rad) * 5.5} r="1" fill={CHROME_NIGHT} />
              <circle cx={232 + Math.cos(rad) * 27} cy={178 + Math.sin(rad) * 5.5} r="0.4" fill={CHROME_HI} opacity="0.8" />
            </g>
          );
        })}
      </g>

      {/* Canopy / cockpit glass */}
      <g filter="url(#fw-drop)">
        <path d="M 185 195 Q 218 188 248 196 Q 240 207 192 208 Z" fill="url(#fw-glass)" stroke={CHROME_NIGHT} strokeWidth="0.6" />
        <path d="M 192 193.5 Q 218 189 246 195" stroke="#ffffff" strokeWidth="1" fill="none" opacity="0.9" />
        <path d="M 198 196 Q 218 191.5 240 196" stroke={GLASS_HI} strokeWidth="1.4" fill="none" opacity="0.6" />
        {/* Frame ribs */}
        <line x1="204" y1="193" x2="205" y2="208" stroke={CHROME_NIGHT} strokeWidth="0.5" />
        <line x1="218" y1="190" x2="218" y2="208" stroke={CHROME_NIGHT} strokeWidth="0.5" />
        <line x1="234" y1="193" x2="232" y2="208" stroke={CHROME_NIGHT} strokeWidth="0.5" />
      </g>

      {/* EO/IR Sensor Ball (under nose) */}
      <g filter="url(#fw-drop)">
        {/* Mount */}
        <rect x="290" y="215" width="8" height="7" fill="url(#fw-anod)" stroke={CHROME_NIGHT} strokeWidth="0.5" />
        <rect x="290" y="215" width="8" height="1.8" fill={CHROME_RIM} opacity="0.7" />
        {/* Ball body */}
        <circle cx="294" cy="232" r="13" fill={CHROME_DEEP} />
        <circle cx="294" cy="232" r="13" fill="url(#fw-eo-body)" stroke={CHROME_NIGHT} strokeWidth="0.6" />
        <ellipse cx="288" cy="227" rx="5" ry="2.5" fill="#ffffff" opacity="0.65" />
        {/* Rings */}
        <ellipse cx="294" cy="232" rx="13" ry="4" fill="none" stroke={CHROME_MID} strokeWidth="0.6" opacity="0.75" />
        <circle cx="294" cy="232" r="13" fill="none" stroke={CHROME_NIGHT} strokeWidth="0.5" />
        {/* Main lens */}
        <circle cx="300" cy="235" r="6" fill={CHROME_NIGHT} />
        <circle cx="300" cy="235" r="5.5" fill="url(#fw-lens)" />
        <circle cx="298" cy="233" r="1.8" fill="#ffffff" opacity="0.95" />
        <circle cx="300" cy="235" r="5.5" fill="none" stroke={CHROME_MID} strokeWidth="0.5" />
        <circle cx="300" cy="235" r="4.5" fill="none" stroke={CHROME_DK} strokeWidth="0.3" opacity="0.6" />
        {/* Laser designator */}
        <circle cx="286" cy="237" r="2.2" fill={CHROME_NIGHT} />
        <circle cx="286" cy="237" r="1" fill="url(#fw-led-red)" filter="url(#fw-bloom)" />
        {/* Side sensor port */}
        <rect x="288" y="224" width="3" height="2" fill={CHROME_NIGHT} />
        <rect x="288.5" y="224.3" width="2" height="1" fill={GREEN_LIGHT} opacity="0.8" filter="url(#fw-bloom)" />
      </g>

      {/* V-Tail */}
      <g filter="url(#fw-drop)">
        <polygon points="50,198 22,155 33,153 63,194" fill="url(#fw-wing-front)" stroke={RED_DEEP} strokeWidth="0.5" />
        <polygon points="50,198 22,155 28,154 61,195" fill="url(#fw-wing-top)" opacity="0.85" />
        <line x1="50" y1="196" x2="26" y2="156" stroke={RED_LIGHT} strokeWidth="0.6" opacity="0.8" />
        <polygon points="50,206 22,248 33,250 63,210" fill="url(#fw-wing-front)" stroke={RED_DEEP} strokeWidth="0.5" />
        <polygon points="50,206 22,248 28,249 61,209" fill="url(#fw-wing-top)" opacity="0.85" />
        {/* Tail lights */}
        <circle cx="22" cy="155" r="1.8" fill={CHROME_NIGHT} />
        <circle cx="22" cy="153" r="1" fill="url(#fw-led-amber)" filter="url(#fw-bloom)" />
      </g>

      {/* Pusher Propeller */}
      <g filter="url(#fw-drop)">
        <rect x="50" y="195" width="14" height="10" rx="1.5" fill="url(#fw-anod)" stroke={CHROME_DEEP} strokeWidth="0.4" />
        <rect x="50" y="195" width="14" height="2" fill={CHROME_RIM} opacity="0.6" />
        {/* Motor can */}
        <circle cx="45" cy="200" r="6" fill="url(#fw-motor-can)" />
        {/* Prop disc */}
        <ellipse cx="42" cy="200" rx="4" ry="40" fill={RED_HI} opacity="0.4" filter="url(#fw-motion)" />
        <ellipse cx="42" cy="200" rx="3" ry="40" fill="none" stroke={RED_RIM} strokeWidth="0.8" opacity="0.8" />
        <ellipse cx="42" cy="200" rx="1.2" ry="40" fill="#ffffff" opacity="0.55" />
        <circle cx="42" cy="200" r="4" fill={CHROME_NIGHT} stroke={CHROME_DEEP} strokeWidth="0.4" />
        <circle cx="41" cy="199" r="1.6" fill={CHROME} />
      </g>

      {/* Main landing gear wheel */}
      <g filter="url(#fw-drop)">
        <rect x="205" y="218" width="2.5" height="20" fill={CHROME_NIGHT} />
        <rect x="205" y="218" width="2.5" height="1" fill={CHROME_MID} opacity="0.7" />
        {/* Wheel */}
        <ellipse cx="206" cy="243" rx="7" ry="3.5" fill="#000" />
        <ellipse cx="206" cy="242" rx="6" ry="2.8" fill={RUBBER} stroke="#000" strokeWidth="0.3" />
        <ellipse cx="205" cy="241" rx="3" ry="1.2" fill={RUBBER_HI} opacity="0.7" />
        <circle cx="206" cy="242" r="1.2" fill={CHROME_DEEP} />
      </g>

      {/* Nose antenna whip */}
      <g>
        <line x1="60" y1="192" x2="56" y2="170" stroke={CHROME_NIGHT} strokeWidth="0.8" />
        <circle cx="56" cy="170" r="1" fill="url(#fw-led-red)" filter="url(#fw-bloom)" />
      </g>
    </svg>
  );
}

/* ══════════════════════════════════════════════════════════════════ */
/*  DRONE 3 — VTOL HYBRID (Wingcopter 198 / Vectored)                 */
/* ══════════════════════════════════════════════════════════════════ */

function VTOLHybrid() {
  return (
    <svg viewBox={`0 0 ${VB} ${VB}`} width="100%" height="100%" style={{ display: "block", overflow: "visible" }}>
      <MaterialDefs prefix="v" accent={RED} accentDark={RED_DARK} accentDeep={RED_DEEP} accentHi={RED_HI} accentRim={RED_RIM} />
      <defs>
        <linearGradient id="v-wing-top" x1="0.3" y1="0" x2="0.7" y2="1">
          <stop offset="0%" stopColor={RED_HI} />
          <stop offset="30%" stopColor={RED_LIGHT} />
          <stop offset="70%" stopColor={RED} />
          <stop offset="100%" stopColor={RED_DARK} />
        </linearGradient>
        <linearGradient id="v-wing-front" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={RED_MID} />
          <stop offset="100%" stopColor={RED_DEEP} />
        </linearGradient>
        <linearGradient id="v-fuse" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={RED_RIM} />
          <stop offset="30%" stopColor={RED_LIGHT} />
          <stop offset="70%" stopColor={RED} />
          <stop offset="100%" stopColor={RED_DARK} />
        </linearGradient>
        <linearGradient id="v-boom" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={CHROME_HI} />
          <stop offset="40%" stopColor={CHROME_MID} />
          <stop offset="100%" stopColor={CHROME_DEEP} />
        </linearGradient>
        <radialGradient id="v-nacelle-body" cx="0.3" cy="0.3">
          <stop offset="0%" stopColor={CHROME_RIM} />
          <stop offset="20%" stopColor={CHROME_HI} />
          <stop offset="55%" stopColor={CHROME_MID} />
          <stop offset="100%" stopColor={CHROME_DEEP} />
        </radialGradient>
      </defs>

      <ContactShadow cx={160} cy={275} rx={130} />

      {/* Twin tail booms */}
      {[-52, 52].map((offset, i) => (
        <g key={i} filter="url(#v-drop)">
          {/* Boom shadow */}
          <rect x={160 + offset - 3} y={160} width={6} height={100} fill={CHROME_DEEP} transform={`rotate(${offset < 0 ? -4 : 4} ${160 + offset} 210)`} />
          {/* Boom body */}
          <rect x={160 + offset - 2.5} y={160} width={5} height={98} fill="url(#v-boom)" transform={`rotate(${offset < 0 ? -4 : 4} ${160 + offset} 210)`} />
          {/* Boom top highlight */}
          <rect x={160 + offset - 1.5} y={160} width={1.8} height={98} fill={CHROME_RIM} opacity={0.7} transform={`rotate(${offset < 0 ? -4 : 4} ${160 + offset} 210)`} />
          {/* Fasteners */}
          {[170, 190, 215, 235, 255].map((y, j) => (
            <circle key={j} cx={160 + offset + (j % 2 === 0 ? 0 : 0)} cy={y + (offset < 0 ? -j * 1.5 : j * 1.5)} r="0.9" fill={CHROME_NIGHT} />
          ))}
          {/* Vertical tail fin */}
          <polygon points={`${160 + offset - 2.5},160 ${160 + offset - 18},130 ${160 + offset - 10},127 ${160 + offset + 2},158`} fill="url(#v-wing-front)" stroke={RED_DEEP} strokeWidth="0.5" />
          <polygon points={`${160 + offset - 2.5},160 ${160 + offset - 18},130 ${160 + offset - 15},128 ${160 + offset - 1},158`} fill="url(#v-wing-top)" opacity="0.85" />
          {/* Fin rudder hinge */}
          <line x1={160 + offset - 10} y1={134} x2={160 + offset - 4} y2={158} stroke={RED_DEEP} strokeWidth="0.4" opacity="0.65" />
          {/* Tip nav light */}
          <circle cx={160 + offset - 17} cy={131} r="1.5" fill={CHROME_NIGHT} />
          <circle cx={160 + offset - 17} cy={130} r="0.9" fill={i === 0 ? "url(#v-led-green)" : "url(#v-led-red)"} filter="url(#v-bloom)" />
        </g>
      ))}

      {/* Horizontal stabilizer */}
      <g filter="url(#v-drop)">
        <polygon points="115,156 205,156 211,163 109,163" fill="url(#v-wing-top)" stroke={RED_DEEP} strokeWidth="0.4" />
        <polygon points="115,156 205,156 203,159 117,159" fill={RED_HI} opacity="0.65" />
        <polygon points="115,163 205,163 212,167 108,167" fill="url(#v-wing-front)" />
        <line x1="160" y1="156" x2="160" y2="167" stroke={RED_DEEP} strokeWidth="0.3" opacity="0.5" />
      </g>

      {/* ─── MAIN DELTA WING ─── */}
      <g filter="url(#v-drop)">
        {/* Left */}
        <polygon points="160,185 30,228 18,242 40,248 160,210" fill="url(#v-wing-front)" />
        <polygon points="160,182 30,228 160,200" fill="url(#v-wing-top)" stroke={RED_DEEP} strokeWidth="0.6" />
        <line x1="160" y1="184" x2="34" y2="229" stroke={RED_HI} strokeWidth="1.2" opacity="0.85" />
        <line x1="160" y1="186" x2="40" y2="230" stroke={RED_RIM} strokeWidth="0.5" opacity="0.95" />
        {/* Control surface line */}
        <line x1="42" y1="244" x2="160" y2="200" stroke={RED_DEEP} strokeWidth="0.5" opacity="0.7" />
        {/* Roundel */}
        <circle cx="82" cy="228" r="6.5" fill={RED_DEEP} />
        <circle cx="82" cy="228" r="4.5" fill="#ffffff" opacity="0.95" />
        <circle cx="82" cy="228" r="2.3" fill={RED_DEEP} />
        {/* Fasteners */}
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <circle key={i} cx={52 + i * 14} cy={224 - i * 5} r="0.8" fill={RED_DEEP} />
        ))}
        {/* Hinge */}
        <line x1="65" y1="237" x2="67" y2="247" stroke={RED_DEEP} strokeWidth="0.4" opacity="0.65" />
        <line x1="105" y1="222" x2="107" y2="232" stroke={RED_DEEP} strokeWidth="0.4" opacity="0.65" />

        {/* Right */}
        <polygon points="160,185 290,228 302,242 280,248 160,210" fill="url(#v-wing-front)" />
        <polygon points="160,182 290,228 160,200" fill="url(#v-wing-top)" stroke={RED_DEEP} strokeWidth="0.6" />
        <line x1="160" y1="184" x2="286" y2="229" stroke={RED_HI} strokeWidth="1.2" opacity="0.85" />
        <line x1="160" y1="186" x2="280" y2="230" stroke={RED_RIM} strokeWidth="0.5" opacity="0.95" />
        <line x1="278" y1="244" x2="160" y2="200" stroke={RED_DEEP} strokeWidth="0.5" opacity="0.7" />
        <circle cx="238" cy="228" r="6.5" fill={RED_DEEP} />
        <circle cx="238" cy="228" r="4.5" fill="#ffffff" opacity="0.95" />
        <circle cx="238" cy="228" r="2.3" fill={RED_DEEP} />
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <circle key={i} cx={268 - i * 14} cy={224 - i * 5} r="0.8" fill={RED_DEEP} />
        ))}
        <line x1="255" y1="237" x2="253" y2="247" stroke={RED_DEEP} strokeWidth="0.4" opacity="0.65" />
        <line x1="215" y1="222" x2="213" y2="232" stroke={RED_DEEP} strokeWidth="0.4" opacity="0.65" />
      </g>

      {/* Central fuselage pod */}
      <g filter="url(#v-drop)">
        <ellipse cx="160" cy="212" rx="46" ry="16" fill={RED_ABYSS} filter="blur(2px)" opacity="0.4" />
        <ellipse cx="160" cy="210" rx="44" ry="17" fill="url(#v-wing-front)" />
        <ellipse cx="160" cy="200" rx="44" ry="18" fill="url(#v-fuse)" stroke={RED_DEEP} strokeWidth="0.7" />
        <ellipse cx="160" cy="190" rx="36" ry="5" fill={RED_HI} opacity="0.7" />
        <ellipse cx="160" cy="188.5" rx="24" ry="2" fill={RED_RIM} opacity="0.95" />
        <ellipse cx="160" cy="188" rx="12" ry="0.7" fill="#ffffff" />

        {/* Panel seams */}
        <line x1="120" y1="204" x2="200" y2="204" stroke={RED_DEEP} strokeWidth="0.5" opacity="0.7" />
        <line x1="130" y1="212" x2="190" y2="212" stroke={RED_DEEP} strokeWidth="0.4" opacity="0.5" />
        {/* Nose cone */}
        <ellipse cx="202" cy="202" rx="8" ry="7" fill="url(#v-wing-front)" />
        <ellipse cx="202" cy="200" rx="8" ry="7" fill={RED_DARK} />
        <circle cx="203" cy="198" r="2.2" fill="#ffffff" opacity="0.7" />
        {/* Pitot */}
        <line x1="210" y1="200" x2="222" y2="200" stroke={CHROME_NIGHT} strokeWidth="1.2" />
        <circle cx="222" cy="200" r="1" fill={CHROME_NIGHT} />
      </g>

      {/* Canopy */}
      <g filter="url(#v-drop)">
        <path d="M 175 192 Q 200 186 210 194 Q 202 208 178 208 Z" fill="url(#v-glass)" stroke={CHROME_NIGHT} strokeWidth="0.5" />
        <path d="M 182 191 Q 200 187 207 192" stroke="#ffffff" strokeWidth="1" fill="none" opacity="0.95" />
        <path d="M 188 194 Q 200 189 204 192" stroke={GLASS_HI} strokeWidth="1.2" fill="none" opacity="0.55" />
        <line x1="195" y1="189" x2="195" y2="207" stroke={CHROME_NIGHT} strokeWidth="0.4" />
      </g>

      {/* ─── 4 TILT ROTORS ─── */}
      {[
        { cx: 28, cy: 190 },
        { cx: 292, cy: 190 },
        { cx: 36, cy: 250 },
        { cx: 284, cy: 250 },
      ].map((r, i) => (
        <g key={i} filter="url(#v-drop)">
          {/* Pylon */}
          <rect x={r.cx - 3} y={Math.min(r.cy, 205) + 5} width="6" height={Math.abs(r.cy - 205) + 10} fill="url(#v-boom)" />
          <rect x={r.cx - 2} y={Math.min(r.cy, 205) + 5} width="1.8" height={Math.abs(r.cy - 205) + 10} fill={CHROME_RIM} opacity="0.7" />

          {/* Under shadow */}
          <ellipse cx={r.cx} cy={r.cy + 9} rx="14" ry="4" fill="rgba(0,0,0,0.45)" filter="blur(2.5px)" />
          {/* Nacelle body */}
          <ellipse cx={r.cx} cy={r.cy + 6} rx="14" ry="5" fill={CHROME_DEEP} />
          <ellipse cx={r.cx} cy={r.cy} rx="15" ry="11" fill="url(#v-nacelle-body)" stroke={CHROME_NIGHT} strokeWidth="0.6" />
          <ellipse cx={r.cx - 4} cy={r.cy - 3} rx="7" ry="4" fill="#ffffff" opacity="0.55" />
          {/* Intake ring */}
          <ellipse cx={r.cx} cy={r.cy - 4} rx="10" ry="3" fill={CHROME_NIGHT} />
          <ellipse cx={r.cx} cy={r.cy - 4} rx="10" ry="3" fill="none" stroke={CHROME_RIM} strokeWidth="0.5" opacity="0.85" />
          {/* Tilt-axis pivot */}
          <circle cx={r.cx} cy={r.cy} r="4" fill="none" stroke={CHROME_NIGHT} strokeWidth="0.6" opacity="0.6" />
          {/* Exhaust slits */}
          <line x1={r.cx - 7} y1={r.cy + 4} x2={r.cx + 7} y2={r.cy + 4} stroke={CHROME_NIGHT} strokeWidth="0.6" />
          <line x1={r.cx - 7} y1={r.cy + 6} x2={r.cx + 7} y2={r.cy + 6} stroke={CHROME_NIGHT} strokeWidth="0.6" />

          {/* Prop disc */}
          <ellipse cx={r.cx} cy={r.cy - 2} rx="52" ry="9" fill="url(#v-prop)" filter="url(#v-motion)" />
          <ellipse cx={r.cx} cy={r.cy - 2} rx="52" ry="9" fill="none" stroke={RED_RIM} strokeWidth="0.8" opacity="0.6" />
          <ellipse cx={r.cx} cy={r.cy - 2} rx="52" ry="3" fill={RED_RIM} opacity="0.5" />
          <ellipse cx={r.cx} cy={r.cy - 2} rx="52" ry="1.4" fill="#ffffff" opacity="0.65" />
          <ellipse cx={r.cx} cy={r.cy - 2} rx="34" ry="8.5" fill="none" stroke={RED_LIGHT} strokeOpacity="0.35" strokeWidth="0.4" />
          {/* Spinner cap */}
          <circle cx={r.cx} cy={r.cy - 2} r="4" fill={RED_DEEP} stroke={RED_ABYSS} strokeWidth="0.4" />
          <circle cx={r.cx - 1} cy={r.cy - 3.2} r="1.5" fill={RED_LIGHT} />
          <circle cx={r.cx} cy={r.cy - 2} r="4" fill="none" stroke={CHROME_RIM} strokeWidth="0.3" opacity="0.7" />
        </g>
      ))}

      {/* Belly landing pads */}
      <g>
        <ellipse cx="135" cy="223" rx="8" ry="3" fill={CHROME_NIGHT} />
        <ellipse cx="135" cy="222" rx="6" ry="2" fill={RUBBER} />
        <ellipse cx="185" cy="223" rx="8" ry="3" fill={CHROME_NIGHT} />
        <ellipse cx="185" cy="222" rx="6" ry="2" fill={RUBBER} />
      </g>
    </svg>
  );
}

/* ══════════════════════════════════════════════════════════════════ */
/*  C-UAS 1 — RF JAMMER (DroneGun Tactical / DroneShield)             */
/* ══════════════════════════════════════════════════════════════════ */

function RFJammer() {
  return (
    <svg viewBox={`0 0 ${VB} ${VB}`} width="100%" height="100%" style={{ display: "block", overflow: "visible" }}>
      <MaterialDefs prefix="j" accent={GREEN} accentDark={GREEN_DARK} accentDeep={GREEN_DEEP} accentHi={GREEN_HI} accentRim={GREEN_RIM} />
      <defs>
        <linearGradient id="j-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={GREEN_RIM} />
          <stop offset="15%" stopColor={GREEN_HI} />
          <stop offset="45%" stopColor={GREEN} />
          <stop offset="75%" stopColor={GREEN_MID} />
          <stop offset="100%" stopColor={GREEN_DARK} />
        </linearGradient>
        <linearGradient id="j-body-side" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={GREEN} />
          <stop offset="50%" stopColor={GREEN_MID} />
          <stop offset="100%" stopColor={GREEN_DEEP} />
        </linearGradient>
        <linearGradient id="j-panel" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={GREEN_HI} />
          <stop offset="30%" stopColor={GREEN_LIGHT} />
          <stop offset="65%" stopColor={GREEN} />
          <stop offset="100%" stopColor={GREEN_DARK} />
        </linearGradient>
      </defs>

      <ContactShadow cx={160} cy={278} rx={135} />

      {/* ─── LARGE RF_DIRECTIONAL cone (dominates canvas) ─── */}
      <defs>
        <linearGradient id="j-rfdir-body" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={GREEN} stopOpacity="0.75" />
          <stop offset="100%" stopColor={GREEN} stopOpacity="0.06" />
        </linearGradient>
        <radialGradient id="j-rfdir-cap" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={GREEN} stopOpacity="0.4" />
          <stop offset="100%" stopColor={GREEN} stopOpacity="0.06" />
        </radialGradient>
      </defs>
      <g>
        {/* Apex = emitter at (120, 240). Cone opens to the right, far-face at (400, 240) */}
        <ellipse cx="400" cy="240" rx="16" ry="115" fill="url(#j-rfdir-cap)" stroke={GREEN} strokeWidth="1.5" opacity="0.85" />
        <path d="M 120 240 L 400 125 A 16 115 0 0 1 400 355 Z" fill="url(#j-rfdir-body)" />
        <line x1="120" y1="240" x2="400" y2="125" stroke={GREEN} strokeWidth="1.4" opacity="0.8" />
        <line x1="120" y1="240" x2="400" y2="355" stroke={GREEN} strokeWidth="1.4" opacity="0.8" />
        <line x1="120" y1="240" x2="418" y2="240" stroke={GREEN} strokeWidth="1.6" strokeDasharray="7 4" opacity="0.9" />
        {/* Two intermediate depth rings */}
        <ellipse cx="213" cy="240" rx="9" ry="56" fill="none" stroke={GREEN} strokeWidth="1" strokeDasharray="4 3" opacity="0.6" />
        <ellipse cx="307" cy="240" rx="13" ry="86" fill="none" stroke={GREEN} strokeWidth="0.9" strokeDasharray="3 3" opacity="0.45" />
        {/* Labels */}
        <text x="408" y="120" fontSize="10" fontFamily={FG} fill={GREEN} opacity="0.8" fontWeight="600">2 km</text>
        <text x="180" y="208" fontSize="9" fontFamily={FG} fill={GREEN} opacity="0.65" fontWeight="600">24°</text>
        {/* Emitter hot-spot at apex */}
        <circle cx="120" cy="240" r="7" fill={GREEN} />
        <circle cx="120" cy="240" r="13" fill="none" stroke={GREEN} strokeWidth="1.2" opacity="0.6" />
      </g>

      {/* ─── Compact craft (scaled 0.4, lower-left) ─── */}
      <g transform="translate(-1, 173) scale(0.4)">

      {/* Butt pad */}
      <g filter="url(#j-drop)">
        <rect x="12" y="142" width="16" height="52" rx="3.5" fill="#0a0a0a" stroke="#000" strokeWidth="0.5" />
        <rect x="14" y="144" width="10" height="48" rx="1.5" fill={RUBBER_HI} />
        {[148, 156, 164, 172, 180, 188].map((y, i) => (
          <line key={i} x1="14" y1={y} x2="24" y2={y} stroke="#030712" strokeWidth="0.5" />
        ))}
      </g>

      {/* Stock body */}
      <g filter="url(#j-drop)">
        <polygon points="28,148 100,140 100,196 28,190" fill="url(#j-body-side)" stroke={GREEN_DEEP} strokeWidth="0.7" />
        <polygon points="28,148 100,140 98,143 30,152" fill="url(#j-body)" />
        {/* Cheek riser */}
        <ellipse cx="75" cy="135" rx="28" ry="6" fill={GREEN_DEEP} />
        <ellipse cx="73" cy="131" rx="20" ry="2.5" fill={GREEN} opacity="0.7" />
        {/* Release button */}
        <circle cx="50" cy="165" r="3.5" fill={GREEN_DEEP} />
        <circle cx="50" cy="165" r="2.2" fill={GREEN_MID} />
        <circle cx="49" cy="164" r="1" fill={GREEN_HI} opacity="0.9" />
        {/* Screws */}
        {[40, 90].map((x, i) => (
          <circle key={i} cx={x} cy={184} r="1.3" fill={GREEN_ABYSS} stroke={GREEN_HI} strokeWidth="0.3" />
        ))}
      </g>

      {/* Battery pack */}
      <g filter="url(#j-drop)">
        <rect x="78" y="196" width="72" height="28" rx="2.5" fill={CHROME_DEEP} stroke="#000" strokeWidth="0.6" />
        <rect x="78" y="196" width="72" height="5" fill="url(#j-alum)" />
        <rect x="80" y="197" width="68" height="1.5" fill={CHROME_RIM} opacity="0.6" />
        {/* Label */}
        <rect x="82" y="216" width="45" height="5" fill="#000" opacity="0.5" />
        <text x="84" y="220" fontSize="4" fill={CHROME_HI} fontFamily={MONO} fontWeight="bold">LiPo 25.2V · 8000mAh</text>
        {/* Charge LEDs */}
        {[135, 142, 116, 128, 122].map((x, i) => (
          <circle
            key={i}
            cx={x}
            cy={211}
            r={2}
            fill={`url(#j-led-${i < 3 ? "green" : i < 4 ? "amber" : "red"})`}
            filter="url(#j-bloom)"
          />
        ))}
        {/* Screws */}
        {[85, 145].map((x, i) => (
          <g key={i}>
            <circle cx={x} cy={201} r={1.8} fill={CHROME_NIGHT} stroke={CHROME_HI} strokeWidth="0.3" />
            <line x1={x - 1} y1={201} x2={x + 1} y2={201} stroke={CHROME_HI} strokeWidth="0.3" />
          </g>
        ))}
        {/* Cooling vents */}
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={83 + i * 16} y={223} width={12} height={1.5} fill="#000" opacity="0.7" />
        ))}
      </g>

      {/* ─── MAIN RECEIVER BODY ─── */}
      <g filter="url(#j-drop)">
        {/* Under */}
        <polygon points="100,190 215,190 225,202 110,206" fill={GREEN_ABYSS} />
        {/* Front/lower bevel */}
        <polygon points="100,140 215,140 225,150 110,150" fill="url(#j-body-side)" stroke={GREEN_DEEP} strokeWidth="0.5" />
        {/* Side face */}
        <rect x="110" y="150" width="115" height="40" fill="url(#j-body-side)" stroke={GREEN_DEEP} strokeWidth="0.6" />
        {/* Top */}
        <polygon points="100,140 215,140 215,120 100,120" fill="url(#j-body)" stroke={GREEN_DEEP} strokeWidth="0.6" />
        {/* Top highlights */}
        <polygon points="103,125 212,125 212,132 103,132" fill={GREEN_HI} opacity="0.65" />
        <polygon points="106,126 209,126 209,129 106,129" fill={GREEN_RIM} opacity="0.9" />
        <polygon points="110,127 205,127 205,128.2 110,128.2" fill="#ffffff" opacity="0.95" />
        {/* Edge bevel */}
        <line x1="100" y1="140" x2="215" y2="140" stroke={GREEN_RIM} strokeWidth="0.8" opacity="0.75" />
        <line x1="110" y1="150" x2="225" y2="150" stroke={GREEN_MID} strokeWidth="0.4" opacity="0.6" />

        {/* Rail mounting screws */}
        {[122, 140, 158, 176, 194, 212].map((x, i) => (
          <g key={i}>
            <circle cx={x} cy={146} r={1.6} fill={GREEN_ABYSS} stroke={GREEN_LIGHT} strokeWidth="0.3" />
            <line x1={x - 1} y1={146} x2={x + 1} y2={146} stroke={GREEN_HI} strokeWidth="0.3" />
          </g>
        ))}

        {/* Side panel seams */}
        {[130, 160, 190].map((x, i) => (
          <line key={i} x1={x} y1={150} x2={x + 3} y2={190} stroke={GREEN_DEEP} strokeWidth="0.5" opacity="0.65" />
        ))}

        {/* Mounting bolts */}
        {[118, 138, 158, 178, 198, 218].map((x, i) => (
          <g key={i}>
            <circle cx={x} cy={175} r={1.7} fill={GREEN_ABYSS} />
            <circle cx={x} cy={175} r={1} fill={GREEN_DARK} />
          </g>
        ))}

        {/* Cooling vent slats */}
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <rect key={i} x={125 + i * 12} y={185} width={8} height={2.5} rx={0.5} fill={GREEN_ABYSS} />
        ))}

        {/* Picatinny top rail */}
        <rect x="115" y="117" width="100" height="7" fill="url(#j-anod)" stroke="#000" strokeWidth="0.5" />
        <rect x="115" y="117" width="100" height="1.5" fill={CHROME_HI} opacity="0.6" />
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map((i) => (
          <rect key={i} x={117 + i * 7} y={118} width={1.2} height={5.2} fill="#000" opacity="0.85" />
        ))}

        {/* Digital LCD */}
        <g>
          <rect x="130" y="152" width="58" height="30" rx="2" fill={GREEN_ABYSS} stroke="#000" strokeWidth="0.7" />
          <rect x="132" y="154" width="54" height="26" fill="url(#j-lcd)" />
          <rect x="132" y="154" width="54" height="26" fill={GREEN_LIGHT} opacity="0.1" filter="url(#j-bloom)" />
          {/* Screen reflection */}
          <rect x="133" y="155" width="30" height="1.5" fill="#ffffff" opacity="0.2" />
          {/* Content */}
          <text x="135" y="163" fontSize="6.5" fill={GREEN_LIGHT} fontFamily={MONO} fontWeight="bold">● LOCK</text>
          <text x="135" y="172" fontSize="4.5" fill={GREEN_LIGHT} fontFamily={MONO}>2.4G</text>
          <text x="154" y="172" fontSize="4.5" fill={GREEN_LIGHT} fontFamily={MONO}>5.8G</text>
          <text x="172" y="172" fontSize="4.5" fill={GREEN_LIGHT} fontFamily={MONO}>GNSS</text>
          <text x="135" y="178" fontSize="3.5" fill={GREEN_HI} fontFamily={MONO} opacity="0.8">RSSI -42dB · TGT 01</text>
        </g>

        {/* Model badge */}
        <rect x="193" y="158" width="22" height="7" rx="1" fill={GREEN_ABYSS} />
        <text x="195" y="163" fontSize="3.5" fill={GREEN_RIM} fontFamily={MONO} fontWeight="bold">DG-TAC</text>

        {/* Safety/fire selector */}
        <g>
          <circle cx="205" cy="178" r="4" fill={GREEN_DEEP} stroke={GREEN_ABYSS} strokeWidth="0.5" />
          <rect x="204" y="174" width="2" height="3" fill={GREEN_LIGHT} />
          <text x="199" y="186" fontSize="2.5" fill={GREEN_HI} fontFamily={MONO}>SAFE</text>
        </g>
      </g>

      {/* Pistol grip */}
      <g filter="url(#j-drop)">
        <path d="M 143 193 Q 139 248 152 257 L 170 257 Q 158 245 162 193 Z" fill="url(#j-rubber)" stroke="#000" strokeWidth="0.7" />
        <path d="M 146 200 Q 146 238 155 250" stroke="#2d2d2d" strokeWidth="0.8" fill="none" />
        {/* Stippling */}
        {[210, 218, 226, 234, 242].map((y, i) => (
          <g key={i}>
            <line x1="146" y1={y} x2="158" y2={y + 1} stroke="#3a3a3a" strokeWidth="0.4" />
            <line x1="147" y1={y + 2.5} x2="157" y2={y + 3.5} stroke="#3a3a3a" strokeWidth="0.3" />
            <line x1="148" y1={y + 4.5} x2="156" y2={y + 5.5} stroke="#3a3a3a" strokeWidth="0.3" />
          </g>
        ))}
        <path d="M 161 193 Q 165 230 158 252" stroke="#4a4a4a" strokeWidth="0.5" fill="none" />
        {/* Mag base */}
        <rect x="146" y="256" width="24" height="4" rx="0.8" fill="#1a1a1a" />
        <rect x="147" y="257" width="22" height="1" fill="#3a3a3a" />
      </g>

      {/* Trigger guard + trigger */}
      <g filter="url(#j-drop)">
        <path d="M 121 196 Q 117 222 130 230 L 150 230" stroke={CHROME_NIGHT} strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M 123 200 Q 122 218 132 222" stroke="#000" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      </g>

      {/* ─── DIRECTIONAL YAGI PANEL ANTENNA ─── */}
      <g filter="url(#j-drop)">
        {/* Mount yoke */}
        <rect x="215" y="148" width="9" height="38" fill="url(#j-anod)" stroke="#000" strokeWidth="0.5" />
        <rect x="215" y="148" width="9" height="4" fill={CHROME_HI} opacity="0.7" />
        {/* Support brace */}
        <line x1="219" y1="158" x2="228" y2="142" stroke={CHROME_NIGHT} strokeWidth="1.8" />
        <line x1="219" y1="180" x2="228" y2="196" stroke={CHROME_NIGHT} strokeWidth="1.8" />

        {/* Panel face */}
        <polygon points="225,110 295,124 302,222 232,208" fill="url(#j-panel)" stroke={GREEN_DEEP} strokeWidth="1" />
        {/* Panel rim highlights */}
        <polygon points="225,110 295,124 293,127 227,113" fill={GREEN_RIM} opacity="0.85" />
        <polygon points="225,110 225,208 228,208 228,112" fill={GREEN_HI} opacity="0.6" />
        <polygon points="295,124 295,222 298,222 298,127" fill={GREEN_DARK} opacity="0.5" />

        {/* Yagi elements — 14 horizontal reflector bars */}
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => {
          const y = 118 + i * 8;
          return (
            <g key={i}>
              <line x1="232" y1={y} x2="295" y2={y + 2.5} stroke={GREEN_DEEP} strokeWidth="1" opacity="0.9" />
              <line x1="232" y1={y + 0.5} x2="295" y2={y + 3} stroke={GREEN_HI} strokeWidth="0.4" opacity="0.7" />
            </g>
          );
        })}
        {/* Vertical driven elements */}
        <line x1="245" y1="115" x2="250" y2="216" stroke={GREEN_DEEP} strokeWidth="0.6" opacity="0.75" />
        <line x1="265" y1="118" x2="270" y2="218" stroke={GREEN_DEEP} strokeWidth="0.6" opacity="0.75" />
        <line x1="285" y1="121" x2="290" y2="220" stroke={GREEN_DEEP} strokeWidth="0.6" opacity="0.75" />

        {/* Central dish reflector */}
        <g>
          <ellipse cx="262" cy="170" rx="13" ry="20" fill={GREEN_DEEP} />
          <ellipse cx="263" cy="169" rx="12" ry="18" fill={GREEN_DARK} stroke={GREEN_DEEP} strokeWidth="0.8" />
          {/* Reflector */}
          <ellipse cx="264" cy="168" rx="9" ry="14" fill={GREEN_MID} />
          <ellipse cx="265" cy="166" rx="6" ry="10" fill={GREEN} />
          <ellipse cx="266" cy="164" rx="3" ry="5" fill={GREEN_LIGHT} />
          <ellipse cx="266" cy="163" rx="1.5" ry="2.5" fill="#ffffff" />
          <ellipse cx="267" cy="168" rx="6" ry="10" fill="none" stroke={GREEN_DARK} strokeWidth="0.4" opacity="0.4" />
        </g>

        {/* Feed horn */}
        <g>
          <rect x="300" y="168" width="4" height="10" fill="url(#j-alum)" />
          <rect x="300" y="168" width="4" height="2" fill={CHROME_RIM} opacity="0.8" />
          <rect x="300" y="178" width="4" height="1" fill={CHROME_DEEP} />
          <circle cx="302" cy="181" r="3" fill="#ffffff" filter="url(#j-bloom)" />
          <circle cx="302" cy="181" r="5" fill={GREEN_LIGHT} opacity="0.4" filter="url(#j-bloom)" />
          <circle cx="302" cy="181" r="1.5" fill="#ffffff" />
        </g>

        {/* Corner fasteners */}
        {[{ x: 228, y: 115 }, { x: 293, y: 127 }, { x: 231, y: 204 }, { x: 299, y: 218 }].map((p, i) => (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r={2} fill={GREEN_ABYSS} />
            <circle cx={p.x} cy={p.y} r={1.4} fill={GREEN_DEEP} />
            <circle cx={p.x - 0.5} cy={p.y - 0.5} r={0.6} fill={GREEN_HI} opacity="0.9" />
          </g>
        ))}

        {/* Band selector */}
        <g>
          <rect x="235" y="188" width="14" height="7" rx="1.2" fill={GREEN_ABYSS} />
          <rect x="236" y="189" width="3" height="5" fill={GREEN_LIGHT} />
          <circle cx="244" cy="191.5" r="1" fill={GREEN_HI} />
          <circle cx="247" cy="191.5" r="1" fill={GREEN_DEEP} />
        </g>
      </g>

      {/* ─── OPTICAL SCOPE on top rail ─── */}
      <g filter="url(#j-drop)">
        {/* Main body */}
        <rect x="148" y="100" width="52" height="14" rx="3" fill="url(#j-anod)" stroke="#000" strokeWidth="0.6" />
        <rect x="148" y="100" width="52" height="3" fill={CHROME_MID} opacity="0.7" />
        <rect x="148" y="100" width="52" height="0.8" fill={CHROME_RIM} opacity="0.8" />
        {/* Windage/elevation turret */}
        <rect x="168" y="93" width="6" height="8" rx="1" fill={CHROME_DK} />
        <circle cx="171" cy="94" r="1.5" fill={CHROME_MID} />
        <line x1="170" y1="94" x2="172" y2="94" stroke={CHROME_RIM} strokeWidth="0.4" />
        {/* Objective (front) lens */}
        <ellipse cx="202" cy="107" rx="6" ry="8.5" fill={CHROME_NIGHT} />
        <ellipse cx="204" cy="106" rx="4.5" ry="6.5" fill={GREEN_DEEP} />
        <ellipse cx="204" cy="105" rx="2.5" ry="3.5" fill={GREEN_LIGHT} opacity="0.9" />
        <circle cx="205" cy="104" r="1" fill="#ffffff" opacity="0.98" />
        <ellipse cx="202" cy="107" rx="6" ry="8.5" fill="none" stroke={CHROME_MID} strokeWidth="0.4" />
        {/* Eyepiece */}
        <ellipse cx="147" cy="107" rx="5" ry="7" fill={CHROME_NIGHT} />
        <ellipse cx="148" cy="106" rx="3.2" ry="4.5" fill="#000" />
        {/* Rings */}
        <line x1="162" y1="100" x2="162" y2="114" stroke={CHROME_DK} strokeWidth="0.5" />
        <line x1="184" y1="100" x2="184" y2="114" stroke={CHROME_DK} strokeWidth="0.5" />
        {/* Mount clamps */}
        <rect x="155" y="113" width="6" height="3" fill={CHROME_NIGHT} />
        <rect x="185" y="113" width="6" height="3" fill={CHROME_NIGHT} />
      </g>

      {/* Sling swivels */}
      <g>
        <circle cx="35" cy="170" r="3.5" fill={CHROME_NIGHT} stroke="#000" strokeWidth="0.4" />
        <circle cx="35" cy="170" r="2" fill="none" stroke={CHROME_HI} strokeWidth="0.5" />
        <circle cx="215" cy="145" r="3" fill={CHROME_NIGHT} />
        <circle cx="215" cy="145" r="1.5" fill="none" stroke={CHROME_HI} strokeWidth="0.4" />
      </g>
      </g>
    </svg>
  );
}

/* ══════════════════════════════════════════════════════════════════ */
/*  C-UAS 2 — KINETIC INTERCEPTOR (Anduril Anvil-class)               */
/* ══════════════════════════════════════════════════════════════════ */

function KineticInterceptor() {
  return (
    <svg viewBox={`0 0 ${VB} ${VB}`} width="100%" height="100%" style={{ display: "block", overflow: "visible" }}>
      <MaterialDefs prefix="k" accent={GREEN} accentDark={GREEN_DARK} accentDeep={GREEN_DEEP} accentHi={GREEN_HI} accentRim={GREEN_RIM} />
      <defs>
        <linearGradient id="k-body-top" x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stopColor={GREEN_RIM} />
          <stop offset="15%" stopColor={GREEN_HI} />
          <stop offset="50%" stopColor={GREEN} />
          <stop offset="80%" stopColor={GREEN_DARK} />
          <stop offset="100%" stopColor={GREEN_DEEP} />
        </linearGradient>
        <linearGradient id="k-body-side" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={GREEN} />
          <stop offset="60%" stopColor={GREEN_DARK} />
          <stop offset="100%" stopColor={GREEN_DEEP} />
        </linearGradient>
        <linearGradient id="k-motor-can" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={CHROME_HI} />
          <stop offset="30%" stopColor={CHROME} />
          <stop offset="55%" stopColor={CHROME_MID} />
          <stop offset="100%" stopColor={CHROME_DEEP} />
        </linearGradient>
        <radialGradient id="k-sensor-lens" cx="0.3" cy="0.3">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="10%" stopColor="#22d3ee" />
          <stop offset="35%" stopColor="#0f172a" />
          <stop offset="100%" stopColor="#000" />
        </radialGradient>
      </defs>

      <ContactShadow cx={160} cy={278} rx={115} />

      {/* Landing skids */}
      <g filter="url(#k-drop)">
        <path d="M 130 218 L 108 262 L 113 264 L 136 222 Z" fill="url(#k-anod)" stroke={CHROME_NIGHT} strokeWidth="0.5" />
        <path d="M 190 218 L 212 262 L 207 264 L 184 222 Z" fill="url(#k-anod)" stroke={CHROME_NIGHT} strokeWidth="0.5" />
        <rect x="102" y="261" width="116" height="5" rx="2" fill="url(#k-alum-v)" stroke={CHROME_NIGHT} strokeWidth="0.5" />
        <rect x="102" y="261" width="116" height="1.3" fill={CHROME_RIM} opacity="0.75" />
        <ellipse cx="102" cy="263.5" rx="2.5" ry="3" fill={CHROME_DEEP} />
        <ellipse cx="218" cy="263.5" rx="2.5" ry="3" fill={CHROME_DEEP} />
      </g>

      {/* ─── ARMS (aggressive angular, carbon) ─── */}
      <g filter="url(#k-drop)">
        {[
          { pts: "160,170 52,108 44,118 152,178" },
          { pts: "160,170 268,108 276,118 168,178" },
          { pts: "160,198 54,246 62,258 168,204" },
          { pts: "160,198 266,246 258,258 152,204" },
        ].map((a, i) => (
          <g key={i}>
            <polygon points={a.pts} fill={`url(#k-carbon)`} stroke={CARBON_DEEP} strokeWidth="0.6" />
            <polygon points={a.pts} fill="url(#k-carbon-shade)" />
            <line
              x1={a.pts.split(" ")[0].split(",")[0]}
              y1={a.pts.split(" ")[0].split(",")[1]}
              x2={a.pts.split(" ")[1].split(",")[0]}
              y2={a.pts.split(" ")[1].split(",")[1]}
              stroke={CHROME_MID}
              strokeWidth="0.9"
              opacity="0.85"
            />
            {/* Warning stripe */}
            <line
              x1={(parseFloat(a.pts.split(" ")[0].split(",")[0]) + parseFloat(a.pts.split(" ")[1].split(",")[0])) / 2}
              y1={(parseFloat(a.pts.split(" ")[0].split(",")[1]) + parseFloat(a.pts.split(" ")[1].split(",")[1])) / 2}
              x2={(parseFloat(a.pts.split(" ")[2].split(",")[0]) + parseFloat(a.pts.split(" ")[3].split(",")[0])) / 2}
              y2={(parseFloat(a.pts.split(" ")[2].split(",")[1]) + parseFloat(a.pts.split(" ")[3].split(",")[1])) / 2}
              stroke={GREEN}
              strokeWidth="0.6"
              opacity="0.7"
            />
          </g>
        ))}
      </g>

      {/* Rotors */}
      <g filter="url(#k-drop)">
        {[
          { cx: 48, cy: 113 },
          { cx: 272, cy: 113 },
          { cx: 58, cy: 252 },
          { cx: 262, cy: 252 },
        ].map((m, i) => (
          <g key={i}>
            <ellipse cx={m.cx} cy={m.cy + 10} rx={13} ry={3.5} fill="rgba(0,0,0,0.5)" filter="blur(3px)" />
            <ellipse cx={m.cx} cy={m.cy + 7} rx={11} ry={3} fill={CHROME_DEEP} />
            <rect x={m.cx - 11} y={m.cy - 2} width={22} height={9} fill="url(#k-motor-can)" stroke={CHROME_DEEP} strokeWidth="0.5" />
            {[-8, -4, 0, 4, 8].map((dx, j) => (
              <line key={j} x1={m.cx + dx} y1={m.cy} x2={m.cx + dx} y2={m.cy + 5} stroke={CHROME_NIGHT} strokeWidth="0.6" />
            ))}
            <ellipse cx={m.cx} cy={m.cy - 2} rx={11} ry={3.5} fill="url(#k-motor-cap)" stroke={CHROME_DEEP} strokeWidth="0.5" />
            <ellipse cx={m.cx - 3} cy={m.cy - 3} rx={5} ry={1.3} fill={CHROME_RIM} opacity="0.7" />
            <circle cx={m.cx} cy={m.cy - 2} r={3} fill={CHROME_DEEP} />
            <circle cx={m.cx} cy={m.cy - 2} r={1.8} fill={CHROME_MID} />
            <line x1={m.cx - 1.5} y1={m.cy - 2} x2={m.cx + 1.5} y2={m.cy - 2} stroke={CHROME_RIM} strokeWidth="0.3" />
            <ellipse cx={m.cx} cy={m.cy - 2} rx={11} ry={3.5} fill="none" stroke={GREEN} strokeWidth="0.6" opacity="0.6" />

            {/* Prop disc */}
            <ellipse cx={m.cx} cy={m.cy - 3} rx={52} ry={7} fill="url(#k-prop)" filter="url(#k-motion)" />
            <ellipse cx={m.cx} cy={m.cy - 3} rx={52} ry={7} fill="none" stroke={GREEN_RIM} strokeWidth="0.7" opacity="0.6" />
            <ellipse cx={m.cx} cy={m.cy - 3} rx={52} ry={2.5} fill={GREEN_RIM} opacity="0.55" />
            <ellipse cx={m.cx} cy={m.cy - 3} rx={52} ry={1.2} fill="#ffffff" opacity="0.65" />
            <circle cx={m.cx} cy={m.cy - 3} r={3.8} fill={GREEN_DEEP} stroke={GREEN_ABYSS} strokeWidth="0.4" />
            <circle cx={m.cx - 1} cy={m.cy - 4} r={1.3} fill={GREEN_LIGHT} />

            {/* LED */}
            <circle cx={m.cx + 9} cy={m.cy + 3} r={1.2} fill={`url(#k-led-${i < 2 ? "green" : "red"})`} filter="url(#k-bloom)" />
          </g>
        ))}
      </g>

      {/* ─── HEXAGONAL BODY (stealth/aggressive) ─── */}
      <g filter="url(#k-drop)">
        {/* AO pool */}
        <ellipse cx="160" cy="230" rx="65" ry="9" fill="rgba(0,0,0,0.55)" filter="blur(6px)" />

        {/* Underside */}
        <polygon points="160,228 228,198 228,216 160,245 92,216 92,198" fill={GREEN_ABYSS} />
        <polygon points="160,228 228,198 228,206 160,235 92,206 92,198" fill={GREEN_DEEP} opacity="0.6" />

        {/* Sides */}
        <polygon points="228,165 228,198 160,228 160,192" fill="url(#k-body-side)" />
        <polygon points="92,165 92,198 160,228 160,192" fill={GREEN_DEEP} opacity="0.85" />
        {/* Side highlights */}
        <polyline points="228,168 215,175 165,195" fill="none" stroke={GREEN_LIGHT} strokeWidth="0.7" opacity="0.7" />
        {/* Cooling louvers */}
        {[0, 1, 2, 3].map((i) => (
          <line key={i} x1={172 + i * 12} y1={203} x2={176 + i * 12} y2={209} stroke={GREEN_ABYSS} strokeWidth="0.7" />
        ))}

        {/* Top faceted hex with split facets */}
        <polygon points="160,130 228,165 160,192 92,165" fill="url(#k-body-top)" stroke={GREEN_DEEP} strokeWidth="0.7" />
        <polygon points="160,130 228,165 160,175" fill={GREEN} opacity="0.55" />
        <polygon points="160,130 92,165 160,175" fill={GREEN_MID} opacity="0.75" />
        {/* Specular passes */}
        <polygon points="160,135 218,163 160,184 102,163" fill={GREEN_HI} opacity="0.55" />
        <polygon points="160,140 200,160 160,176 120,160" fill={GREEN_RIM} opacity="0.75" />
        <polygon points="160,143 180,155 160,168 140,155" fill="#ffffff" opacity="0.65" />
        <ellipse cx="160" cy="157" rx="14" ry="3" fill="#ffffff" opacity="0.9" />

        {/* Panel ridges */}
        <line x1="118" y1="162" x2="202" y2="162" stroke={GREEN_DEEP} strokeWidth="0.6" opacity="0.8" />
        <line x1="100" y1="175" x2="220" y2="175" stroke={GREEN_DEEP} strokeWidth="0.5" opacity="0.6" />
        <line x1="160" y1="130" x2="160" y2="192" stroke={GREEN_DEEP} strokeWidth="0.4" opacity="0.5" />
        <line x1="125" y1="155" x2="160" y2="170" stroke={GREEN_DEEP} strokeWidth="0.3" opacity="0.45" />
        <line x1="195" y1="155" x2="160" y2="170" stroke={GREEN_DEEP} strokeWidth="0.3" opacity="0.45" />

        {/* Corner bolts */}
        {[
          { cx: 160, cy: 133 }, { cx: 225, cy: 165 }, { cx: 225, cy: 190 },
          { cx: 160, cy: 190 }, { cx: 95, cy: 190 }, { cx: 95, cy: 165 },
        ].map((p, i) => (
          <g key={i}>
            <circle cx={p.cx} cy={p.cy} r={2.2} fill={GREEN_ABYSS} />
            <circle cx={p.cx} cy={p.cy} r={1.4} fill={GREEN_DEEP} />
            <circle cx={p.cx - 0.5} cy={p.cy - 0.5} r={0.5} fill={GREEN_HI} opacity="0.9" />
          </g>
        ))}

        {/* Warning chevrons */}
        <polygon points="100,180 118,184 115,187 100,184" fill={GREEN_HI} opacity="0.6" />
        <polygon points="100,186 118,190 115,193 100,190" fill={GREEN_HI} opacity="0.5" />
        <polygon points="220,180 202,184 205,187 220,184" fill={GREEN_HI} opacity="0.6" />
        <polygon points="220,186 202,190 205,193 220,190" fill={GREEN_HI} opacity="0.5" />

        <text x="160" y="185" textAnchor="middle" fontSize="5" fill={GREEN_RIM} fontFamily={MONO} fontWeight="bold" opacity="0.7">ANVIL·K4</text>
      </g>

      {/* Top targeting dome */}
      <g filter="url(#k-drop)">
        <ellipse cx="160" cy="130" rx="14" ry="6" fill={CHROME_DEEP} />
        <ellipse cx="160" cy="126" rx="14" ry="7" fill="url(#k-motor-can)" stroke={CHROME_NIGHT} strokeWidth="0.5" />
        <ellipse cx="156" cy="122" rx="8" ry="3" fill="#ffffff" opacity="0.75" />
        <ellipse cx="154" cy="121" rx="4" ry="1.3" fill="#ffffff" opacity="0.95" />
        {/* Main lens */}
        <circle cx="160" cy="124" r={4.5} fill={CHROME_NIGHT} />
        <circle cx="160" cy="124" r={4} fill="url(#k-sensor-lens)" />
        <circle cx="158.5" cy="122.5" r={1.3} fill="#ffffff" opacity="0.95" />
        <circle cx="160" cy="124" r={4} fill="none" stroke={CHROME_MID} strokeWidth="0.4" />
        {/* IR port */}
        <circle cx="170" cy="129" r={1.8} fill={CHROME_DEEP} />
        <circle cx="170" cy="129" r={0.9} fill="url(#k-led-red)" filter="url(#k-bloom)" />
      </g>

      {/* ─── LARGE DEPLOYED NET (fills canvas) ─── */}
      <defs>
        <linearGradient id="k-net-fill" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={GREEN} stopOpacity="0.22" />
          <stop offset="100%" stopColor={GREEN} stopOpacity="0.02" />
        </linearGradient>
      </defs>
      <g>
        {/* Trajectory envelope cone */}
        <path d="M 125 230 L 405 110 L 405 350 Z" fill="url(#k-net-fill)" />
        <line x1="125" y1="230" x2="405" y2="110" stroke={GREEN} strokeWidth="1.4" opacity="0.82" />
        <line x1="125" y1="230" x2="405" y2="350" stroke={GREEN} strokeWidth="1.4" opacity="0.82" />
        <line x1="125" y1="230" x2="418" y2="230" stroke={GREEN} strokeWidth="1.4" strokeDasharray="7 4" opacity="0.85" />

        {/* Vertical weave ribs — 6 at perspective-spaced positions */}
        {[0, 1, 2, 3, 4, 5, 6].map((col) => {
          const t = col / 6;
          const x = 125 + t * 280;
          const spread = t * 120;
          return (
            <g key={col} opacity={0.9 - col * 0.09}>
              <line x1={x} y1={230 - spread} x2={x} y2={230 + spread} stroke={GREEN} strokeWidth="1" opacity="0.65" />
              <circle cx={x} cy={230 - spread} r="1.6" fill={GREEN} />
              <circle cx={x} cy={230 + spread} r="1.6" fill={GREEN} />
              <circle cx={x} cy={230} r="1.2" fill={GREEN} opacity="0.75" />
            </g>
          );
        })}
        {/* Diagonal cross-weaves */}
        {[-0.66, -0.33, 0, 0.33, 0.66].map((offset, i) => (
          <g key={i}>
            <line x1="125" y1="230" x2="405" y2={230 - 120 * (1 + offset)} stroke={GREEN} strokeWidth="0.9" strokeDasharray="4 3" opacity="0.4" />
            <line x1="125" y1="230" x2="405" y2={230 + 120 * (1 + offset)} stroke={GREEN} strokeWidth="0.9" strokeDasharray="4 3" opacity="0.4" />
          </g>
        ))}

        {/* Net corner weights */}
        <circle cx="405" cy="110" r="4" fill={GREEN} />
        <circle cx="405" cy="350" r="4" fill={GREEN} />
        <circle cx="418" cy="230" r="4" fill={GREEN} opacity="0.85" />

        {/* Launcher muzzle source */}
        <circle cx="125" cy="230" r="7" fill={GREEN} />
        <circle cx="125" cy="230" r="13" fill="none" stroke={GREEN} strokeWidth="1.2" opacity="0.6" />
        <text x="275" y="222" fontSize="10" fontFamily={FG} fill={GREEN} opacity="0.75" fontWeight="600">NET · 4m²</text>
      </g>

      {/* ─── Compact craft (scaled 0.35, lower-left) ─── */}
      <g transform="translate(31, 157) scale(0.35)">

      {/* Net launcher tube (front) */}
      <g filter="url(#k-drop)">
        <rect x="210" y="200" width="44" height="20" rx="2" fill="url(#k-alum)" stroke="#000" strokeWidth="0.7" />
        <rect x="210" y="200" width="44" height="4" fill={CHROME_RIM} opacity="0.7" />
        <rect x="210" y="217" width="44" height="3" fill={CHROME_DEEP} opacity="0.85" />
        {/* Ribs */}
        {[222, 232, 242, 250].map((x, i) => (
          <line key={i} x1={x} y1="200" x2={x} y2="220" stroke={CHROME_NIGHT} strokeWidth="0.5" opacity="0.8" />
        ))}
        {/* Aperture */}
        <ellipse cx="254" cy="210" rx="4.5" ry="8" fill="#000" />
        <ellipse cx="255" cy="208.5" rx="3" ry="6" fill="#020617" />
        <ellipse cx="255" cy="207" rx="1.3" ry="3" fill={GREEN_LIGHT} opacity="0.45" />
        {/* Trigger housing */}
        <rect x="214" y="220" width="12" height="7" rx="1.2" fill={CHROME_DK} stroke="#000" strokeWidth="0.4" />
        <circle cx="220" cy="223" r="1.8" fill="url(#k-led-red)" filter="url(#k-bloom)" />
        <circle cx="220" cy="223" r="4" fill="url(#k-led-red)" opacity="0.4" filter="url(#k-bloom)" />
        {/* Label */}
        <text x="216" y="213" fontSize="3.5" fill={CHROME_HI} fontFamily={MONO} opacity="0.8">NET-L1</text>
      </g>

      {/* Antennas */}
      <g>
        <line x1="143" y1="135" x2="135" y2="108" stroke={CHROME_NIGHT} strokeWidth="1" />
        <circle cx="135" cy="108" r="1.8" fill={CHROME_DEEP} />
        <circle cx="135" cy="105" r="1.2" fill="url(#k-led-red)" filter="url(#k-bloom)" />
        <line x1="177" y1="135" x2="185" y2="108" stroke={CHROME_NIGHT} strokeWidth="1" />
        <circle cx="185" cy="108" r="1.8" fill={CHROME_DEEP} />
        <circle cx="185" cy="105" r="1.2" fill="url(#k-led-green)" filter="url(#k-bloom)" />
      </g>
      </g>
    </svg>
  );
}

/* ══════════════════════════════════════════════════════════════════ */
/*  C-UAS 3 — DIRECTED ENERGY (HELIOS / Iron Beam)                    */
/* ══════════════════════════════════════════════════════════════════ */

function DirectedEnergy() {
  return (
    <svg viewBox={`0 0 ${VB} ${VB}`} width="100%" height="100%" style={{ display: "block", overflow: "visible" }}>
      <MaterialDefs prefix="d" accent={GREEN} accentDark={GREEN_DARK} accentDeep={GREEN_DEEP} accentHi={GREEN_HI} accentRim={GREEN_RIM} />
      <defs>
        <linearGradient id="d-base-top" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={GREEN_RIM} />
          <stop offset="30%" stopColor={GREEN_HI} />
          <stop offset="60%" stopColor={GREEN_LIGHT} />
          <stop offset="100%" stopColor={GREEN} />
        </linearGradient>
        <linearGradient id="d-base-side" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={GREEN} />
          <stop offset="50%" stopColor={GREEN_MID} />
          <stop offset="100%" stopColor={GREEN_DARK} />
        </linearGradient>
        <radialGradient id="d-turret" cx="0.35" cy="0.25">
          <stop offset="0%" stopColor={GREEN_RIM} />
          <stop offset="10%" stopColor={GREEN_HI} />
          <stop offset="35%" stopColor={GREEN_LIGHT} />
          <stop offset="60%" stopColor={GREEN} />
          <stop offset="85%" stopColor={GREEN_DARK} />
          <stop offset="100%" stopColor={GREEN_DEEP} />
        </radialGradient>
        <linearGradient id="d-barrel-top" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={GREEN_RIM} />
          <stop offset="15%" stopColor={GREEN_HI} />
          <stop offset="50%" stopColor={GREEN_LIGHT} />
          <stop offset="100%" stopColor={GREEN_MID} />
        </linearGradient>
        <linearGradient id="d-barrel-side" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={GREEN_MID} />
          <stop offset="100%" stopColor={GREEN_DEEP} />
        </linearGradient>
        <linearGradient id="d-beam" x1="0" y1="0.5" x2="1" y2="0.5">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="25%" stopColor={GREEN_RIM} />
          <stop offset="65%" stopColor={GREEN_LIGHT} stopOpacity="0.6" />
          <stop offset="100%" stopColor={GREEN} stopOpacity="0" />
        </linearGradient>
        <radialGradient id="d-mirror" cx="0.3" cy="0.3">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="15%" stopColor={GREEN_RIM} />
          <stop offset="50%" stopColor={GREEN_LIGHT} />
          <stop offset="80%" stopColor={GREEN_MID} />
          <stop offset="100%" stopColor={GREEN_DARK} />
        </radialGradient>
      </defs>

      <ContactShadow cx={160} cy={288} rx={110} />

      {/* ─── LARGE DEW_BEAM (source lower-left, target upper-right) ─── */}
      {/* Source at (128, 250) = scaled muzzle. Target at (385, 35) */}
      <line x1="128" y1="250" x2="385" y2="35" stroke={GREEN} strokeWidth="14" opacity="0.08" />
      <line x1="128" y1="250" x2="385" y2="35" stroke={GREEN} strokeWidth="2.2" />

      {/* Target sphere */}
      <circle cx="385" cy="35" r="13" fill={GREEN} fillOpacity="0.14" stroke={GREEN} strokeWidth="1.8" />
      <circle cx="385" cy="35" r="6" fill={GREEN} opacity="0.9" />
      <circle cx="385" cy="35" r="20" fill="none" stroke={GREEN} strokeWidth="1.2" opacity="0.5" />
      <circle cx="385" cy="35" r="28" fill="none" stroke={GREEN} strokeWidth="0.9" opacity="0.3" strokeDasharray="4 3" />

      {/* LOS label along beam */}
      <text x="250" y="155" textAnchor="middle" fontSize="10" fontFamily={FG} fill={GREEN} opacity="0.72" fontWeight="600" transform="rotate(-40 250 155)">
        LOS · 2,500 m
      </text>

      {/* ─── Compact turret (scaled 0.45, lower-left) ─── */}
      <g transform="translate(17, 190) scale(0.45)">

      {/* ─── TRIPOD LEGS ─── */}
      <g filter="url(#d-drop)">
        {/* Back-left */}
        <polygon points="156,220 75,268 80,272 160,224" fill="url(#d-anod)" />
        <polygon points="156,220 75,268 75,272 82,272" fill={CHROME_HI} opacity="0.65" />
        <polygon points="164,220 245,268 240,272 160,224" fill="url(#d-anod)" />
        <polygon points="164,220 245,268 246,272 241,273" fill={CHROME_MID} opacity="0.5" />
        {/* Front */}
        <polygon points="156,224 152,278 166,278 164,224" fill="url(#d-anod)" />
        <line x1="160" y1="225" x2="160" y2="276" stroke={CHROME_HI} strokeWidth="0.7" opacity="0.75" />
        {/* Feet */}
        <g>
          <ellipse cx="77" cy="272" rx="12" ry="3.5" fill={CHROME_DEEP} />
          <ellipse cx="77" cy="270" rx="8" ry="2" fill={RUBBER} />
          <ellipse cx="77" cy="269.5" rx="5" ry="1" fill={RUBBER_HI} opacity="0.6" />
          <ellipse cx="245" cy="272" rx="12" ry="3.5" fill={CHROME_DEEP} />
          <ellipse cx="245" cy="270" rx="8" ry="2" fill={RUBBER} />
          <ellipse cx="245" cy="269.5" rx="5" ry="1" fill={RUBBER_HI} opacity="0.6" />
          <ellipse cx="160" cy="280" rx="12" ry="3.5" fill={CHROME_DEEP} />
          <ellipse cx="160" cy="278" rx="8" ry="2" fill={RUBBER} />
          <ellipse cx="160" cy="277.5" rx="5" ry="1" fill={RUBBER_HI} opacity="0.6" />
        </g>
        {/* Hydraulic pistons */}
        <g>
          <rect x="115" y="240" width="4" height="8" fill={CHROME_MID} />
          <rect x="115" y="240" width="1.5" height="8" fill={CHROME_RIM} opacity="0.6" />
          <circle cx="117" cy="246" r="2" fill={CHROME_DK} />
          <rect x="199" y="240" width="4" height="8" fill={CHROME_MID} />
          <rect x="199" y="240" width="1.5" height="8" fill={CHROME_RIM} opacity="0.6" />
          <circle cx="201" cy="246" r="2" fill={CHROME_DK} />
        </g>
      </g>

      {/* ─── BASE PEDESTAL CYLINDER ─── */}
      <g filter="url(#d-drop)">
        {/* Bottom rim */}
        <ellipse cx="160" cy="220" rx="52" ry="12" fill={GREEN_ABYSS} />
        {/* Side cylinder */}
        <rect x="108" y="190" width="104" height="30" fill="url(#d-base-side)" />
        {/* Top */}
        <ellipse cx="160" cy="190" rx="52" ry="12" fill="url(#d-base-top)" stroke={GREEN_DEEP} strokeWidth="0.7" />
        {/* Cooling rings */}
        <ellipse cx="160" cy="200" rx="52" ry="12" fill="none" stroke={GREEN_DEEP} strokeWidth="0.6" opacity="0.8" />
        <ellipse cx="160" cy="210" rx="52" ry="12" fill="none" stroke={GREEN_DEEP} strokeWidth="0.6" opacity="0.7" />
        {/* Vertical fin slots */}
        {[0, 20, 40, 60, 90, 120, 140, 160, 180].map((ang, i) => {
          const rad = (ang * Math.PI) / 180;
          return (
            <line
              key={i}
              x1={160 + Math.cos(rad) * 52}
              y1={190 + Math.sin(rad) * 12}
              x2={160 + Math.cos(rad) * 52}
              y2={220 + Math.sin(rad) * 4}
              stroke={GREEN_DEEP}
              strokeWidth="0.4"
              opacity="0.6"
            />
          );
        })}

        {/* Control panel */}
        <g>
          <rect x="125" y="196" width="70" height="16" rx="1.5" fill={GREEN_ABYSS} stroke="#000" strokeWidth="0.6" />
          <rect x="126" y="197" width="68" height="14" fill="#011a12" />
          <rect x="126" y="197" width="68" height="14" fill={GREEN_LIGHT} opacity="0.1" filter="url(#d-bloom)" />
          <rect x="127" y="198" width="30" height="1.5" fill="#ffffff" opacity="0.2" />
          {/* LEDs */}
          <circle cx="132" cy="204" r="1.8" fill="url(#d-led-green)" filter="url(#d-bloom)" />
          <circle cx="142" cy="204" r="1.8" fill="url(#d-led-green)" filter="url(#d-bloom)" />
          <circle cx="152" cy="204" r="1.8" fill="url(#d-led-amber)" filter="url(#d-bloom)" />
          <text x="162" y="207" fontSize="5" fill={GREEN_RIM} fontFamily={MONO} fontWeight="bold">● FIRE</text>
          <rect x="125" y="214" width="70" height="3" fill="#000" opacity="0.6" />
          <text x="127" y="217" fontSize="3" fill={CHROME_HI} fontFamily={MONO}>HELIOS · 50kW · COHERENT</text>
        </g>

        {/* Perimeter rivets */}
        {[0, 30, 60, 90, 120, 150, 180].map((ang, i) => {
          const rad = (ang * Math.PI) / 180;
          return (
            <g key={i}>
              <circle cx={160 + Math.cos(rad) * 50} cy={190 + Math.sin(rad) * 11} r="1.2" fill={GREEN_ABYSS} />
              <circle cx={160 + Math.cos(rad) * 50} cy={190 + Math.sin(rad) * 11} r="0.5" fill={GREEN_HI} opacity="0.8" />
            </g>
          );
        })}

        {/* Cable feedthroughs */}
        <path d="M 115 215 Q 100 230 85 245" stroke={CHROME_NIGHT} strokeWidth="3" fill="none" />
        <path d="M 115 215 Q 100 230 85 245" stroke={CHROME_MID} strokeWidth="1" fill="none" opacity="0.7" />
        <path d="M 205 215 Q 220 232 240 248" stroke={CHROME_NIGHT} strokeWidth="3" fill="none" />
        <path d="M 205 215 Q 220 232 240 248" stroke={CHROME_MID} strokeWidth="1" fill="none" opacity="0.7" />
      </g>

      {/* Azimuth drive ring */}
      <g filter="url(#d-drop)">
        <ellipse cx="160" cy="182" rx="44" ry="10" fill={GREEN_DEEP} />
        <ellipse cx="160" cy="180" rx="44" ry="10" fill={GREEN_DARK} />
        <ellipse cx="160" cy="178" rx="44" ry="5" fill={GREEN_MID} opacity="0.75" />
      </g>

      {/* Elevation yoke */}
      <g filter="url(#d-drop)">
        <rect x="107" y="140" width="12" height="46" fill="url(#d-anod)" stroke="#000" strokeWidth="0.5" />
        <rect x="107" y="140" width="12" height="3" fill={CHROME_RIM} opacity="0.7" />
        <rect x="201" y="140" width="12" height="46" fill="url(#d-anod)" stroke="#000" strokeWidth="0.5" />
        <rect x="201" y="140" width="12" height="3" fill={CHROME_RIM} opacity="0.7" />
        {/* Pivot bolts */}
        <circle cx="113" cy="168" r="3" fill={CHROME_NIGHT} />
        <circle cx="113" cy="168" r="1.8" fill={CHROME_MID} />
        <line x1="111" y1="168" x2="115" y2="168" stroke={CHROME_RIM} strokeWidth="0.4" />
        <circle cx="207" cy="168" r="3" fill={CHROME_NIGHT} />
        <circle cx="207" cy="168" r="1.8" fill={CHROME_MID} />
        <line x1="205" y1="168" x2="209" y2="168" stroke={CHROME_RIM} strokeWidth="0.4" />
      </g>

      {/* ─── TURRET HOUSING ─── */}
      <g filter="url(#d-drop)">
        {/* Lower cylinder */}
        <rect x="115" y="130" width="90" height="28" fill="url(#d-base-side)" stroke={GREEN_DEEP} strokeWidth="0.6" />
        {/* Dome */}
        <path d="M 113 137 Q 160 80 207 137 Z" fill="url(#d-turret)" stroke={GREEN_DEEP} strokeWidth="0.8" />
        {/* Specular passes */}
        <path d="M 125 125 Q 160 85 195 125" stroke={GREEN_RIM} strokeWidth="2.5" fill="none" opacity="0.85" />
        <path d="M 135 112 Q 160 92 185 112" stroke="#ffffff" strokeWidth="1.5" fill="none" opacity="0.95" />
        <path d="M 145 100 Q 160 94 175 100" stroke="#ffffff" strokeWidth="0.8" fill="none" />
        {/* Panel seams */}
        <line x1="160" y1="85" x2="160" y2="137" stroke={GREEN_DEEP} strokeWidth="0.5" opacity="0.6" />
        <path d="M 130 108 Q 160 127 190 108" stroke={GREEN_DEEP} strokeWidth="0.4" fill="none" opacity="0.5" />
        {/* Rivets on dome */}
        {[120, 140, 160, 180, 200].map((x, i) => (
          <g key={i}>
            <circle cx={x} cy={116 - (x === 160 ? 15 : x === 140 || x === 180 ? 10 : 0)} r="1" fill={GREEN_ABYSS} />
            <circle cx={x} cy={116 - (x === 160 ? 15 : x === 140 || x === 180 ? 10 : 0)} r="0.4" fill={GREEN_HI} opacity="0.8" />
          </g>
        ))}

        {/* Side cooling vents */}
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <rect key={i} x={118} y={138 + i * 3.5} width={14} height={1.8} fill={GREEN_DEEP} opacity="0.85" />
        ))}
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <rect key={i} x={188} y={138 + i * 3.5} width={14} height={1.8} fill={GREEN_DEEP} opacity="0.85" />
        ))}

        {/* Front OPTICAL MIRROR assembly */}
        <g>
          <ellipse cx="200" cy="135" rx="13" ry="20" fill={GREEN_ABYSS} stroke={GREEN_DEEP} strokeWidth="0.8" />
          <ellipse cx="202" cy="135" rx="11" ry="18" fill={GREEN_DEEP} stroke={GREEN_DARK} strokeWidth="0.6" />
          <ellipse cx="204" cy="135" rx="9" ry="15" fill="url(#d-mirror)" />
          <ellipse cx="201" cy="129" rx="4" ry="6" fill={GREEN_RIM} opacity="0.9" />
          <ellipse cx="200" cy="128" rx="2" ry="3" fill="#ffffff" opacity="0.95" />
          {/* Rim bolts */}
          {[0, 60, 120, 180, 240, 300].map((ang, i) => {
            const rad = (ang * Math.PI) / 180;
            return (
              <circle
                key={i}
                cx={200 + Math.cos(rad) * 13}
                cy={135 + Math.sin(rad) * 19}
                r="1.3"
                fill={CHROME_NIGHT}
              />
            );
          })}
        </g>

        {/* Turret status panel */}
        <rect x="135" y="142" width="32" height="9" rx="1" fill={GREEN_ABYSS} />
        <rect x="135" y="142" width="32" height="2" fill={GREEN} opacity="0.3" />
        <text x="138" y="149" fontSize="5" fill={GREEN_RIM} fontFamily={MONO} fontWeight="bold">● ARMED</text>
      </g>

      {/* ─── LASER BARREL (rotated, firing upper-right) ─── */}
      <g filter="url(#d-drop)" transform="rotate(-42 195 125)">
        {/* Under shadow */}
        <polygon points="192,127 288,127 292,132 196,132" fill={GREEN_DEEP} />
        {/* Body */}
        <rect x="192" y="113" width="96" height="14" fill="url(#d-barrel-top)" stroke={GREEN_DEEP} strokeWidth="0.6" />
        {/* Top highlight passes */}
        <rect x="194" y="114" width="92" height="3" fill={GREEN_RIM} opacity="0.85" />
        <rect x="196" y="114.5" width="60" height="1.2" fill="#ffffff" opacity="0.95" />
        {/* Cooling fins */}
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
          <g key={i}>
            <rect x={200 + i * 8} y={111} width={2.5} height={18} fill={GREEN_DEEP} opacity="0.8" />
            <rect x={200 + i * 8} y={111} width={2.5} height={1} fill={GREEN_RIM} opacity="0.7" />
            <rect x={200 + i * 8} y={128} width={2.5} height={1} fill="#000" opacity="0.6" />
          </g>
        ))}
        {/* Muzzle aperture */}
        <rect x="286" y="113" width="5" height="14" fill={CHROME_NIGHT} />
        <ellipse cx="291" cy="120" rx="4" ry="7" fill={GREEN_RIM} opacity="0.95" filter="url(#d-bloom)" />
        <ellipse cx="291" cy="120" rx="7" ry="9" fill={GREEN_HI} opacity="0.5" filter="url(#d-bloom)" />
        <ellipse cx="291" cy="120" rx="2" ry="4" fill="#ffffff" />
      </g>

      {/* Support coils beside turret */}
      <g>
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <ellipse key={`l${i}`} cx="100" cy={205 - i * 4} rx="5" ry="2" fill="none" stroke={GREEN_HI} strokeWidth="0.8" />
        ))}
        <line x1="100" y1="205" x2="100" y2="180" stroke={GREEN_MID} strokeWidth="0.6" />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <ellipse key={`r${i}`} cx="220" cy={205 - i * 4} rx="5" ry="2" fill="none" stroke={GREEN_HI} strokeWidth="0.8" />
        ))}
        <line x1="220" y1="205" x2="220" y2="180" stroke={GREEN_MID} strokeWidth="0.6" />
      </g>
      </g>
    </svg>
  );
}

/* ══════════════════════════════════════════════════════════════════ */
/*  C-UAS 4 — RF OMNI DOME NODE (Hemispherical RF denial emplacement) */
/* ══════════════════════════════════════════════════════════════════ */

function DomeJammer() {
  // Dome geometry — RF_OMNI 3D pattern. Proper hemispherical proportions (h ≈ rx).
  const cx = 160, cy = 260, rx = 125, ry = 25, h = 135;
  const apex = cy - h;

  return (
    <svg viewBox={`0 0 ${VB} ${VB}`} width="100%" height="100%" style={{ display: "block", overflow: "visible" }}>
      <MaterialDefs prefix="dj" accent={GREEN} accentDark={GREEN_DARK} accentDeep={GREEN_DEEP} accentHi={GREEN_HI} accentRim={GREEN_RIM} />
      <defs>
        <radialGradient id="dj-dome" cx="50%" cy="95%" r="62%">
          <stop offset="0%" stopColor={GREEN} stopOpacity="0.44" />
          <stop offset="60%" stopColor={GREEN} stopOpacity="0.12" />
          <stop offset="100%" stopColor={GREEN} stopOpacity="0.04" />
        </radialGradient>
        <linearGradient id="dj-mast" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={CHROME_HI} />
          <stop offset="50%" stopColor={CHROME_MID} />
          <stop offset="100%" stopColor={CHROME_DEEP} />
        </linearGradient>
        <radialGradient id="dj-ball" cx="0.35" cy="0.3">
          <stop offset="0%" stopColor={GREEN_RIM} />
          <stop offset="35%" stopColor={GREEN_LIGHT} />
          <stop offset="75%" stopColor={GREEN} />
          <stop offset="100%" stopColor={GREEN_DEEP} />
        </radialGradient>
        <linearGradient id="dj-base" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={GREEN_LIGHT} />
          <stop offset="100%" stopColor={GREEN_DARK} />
        </linearGradient>
      </defs>

      {/* ─── LARGE RF_OMNI DOME (wave dominates canvas) ─── */}
      <g>
        {/* Back half of ground ellipse */}
        <path d={`M ${cx - rx} ${cy} A ${rx} ${ry} 0 0 1 ${cx + rx} ${cy}`}
              fill="none" stroke={GREEN} strokeWidth="1" strokeDasharray="4 3" opacity="0.42" />
        {/* Dome silhouette */}
        <path d={`M ${cx - rx} ${cy} A ${rx} ${h} 0 0 1 ${cx + rx} ${cy}`}
              fill="url(#dj-dome)" stroke={GREEN} strokeWidth="1.8" opacity="0.95" />
        {/* Front half of ground ellipse */}
        <path d={`M ${cx - rx} ${cy} A ${rx} ${ry} 0 0 0 ${cx + rx} ${cy}`}
              fill="none" stroke={GREEN} strokeWidth="1.5" opacity="0.8" />
        {/* Latitude rings (ellipsoid math: k = √(1-f²)) */}
        {[1 / 4, 2 / 4, 3 / 4].map((f, i) => {
          const k = Math.sqrt(1 - f * f);
          return (
            <ellipse key={i} cx={cx} cy={cy - h * f} rx={rx * k} ry={ry * k}
              fill="none" stroke={GREEN} strokeWidth="1"
              strokeDasharray={i === 0 ? "6 3" : i === 1 ? "5 3" : "4 3"}
              opacity={0.55 - i * 0.12} />
          );
        })}
        {/* Centre meridian */}
        <line x1={cx} y1={cy} x2={cx} y2={apex} stroke={GREEN} strokeWidth="1" strokeDasharray="4 3" opacity="0.45" />
        {/* Apex dot */}
        <circle cx={cx} cy={apex} r="5" fill={GREEN} opacity="0.85" />
        <circle cx={cx} cy={apex} r="10" fill="none" stroke={GREEN} strokeWidth="1" opacity="0.55" />
        {/* Range label */}
        <text x={cx + rx - 30} y={cy - 8} fontSize="10" fontFamily={FG} fill={GREEN} opacity="0.8" fontWeight="600">1.5 km</text>
        <text x={cx - 30} y={apex - 18} fontSize="10" fontFamily={FG} fill={GREEN} opacity="0.8" fontWeight="600">360° OMNI</text>
      </g>

      {/* ─── COMPACT DOME NODE EMPLACEMENT (at ground centre) ─── */}
      <g>
        {/* Ground contact shadow */}
        <ellipse cx={cx} cy={cy + 5} rx="32" ry="6" fill="rgba(0,0,0,0.35)" filter="blur(4px)" />
        <ellipse cx={cx} cy={cy + 3} rx="26" ry="4" fill="rgba(0,0,0,0.45)" filter="blur(2px)" />

        {/* Base pedestal plate */}
        <ellipse cx={cx} cy={cy} rx="28" ry="7" fill={GREEN_DEEP} />
        <rect x={cx - 28} y={cy - 10} width="56" height="10" fill="url(#dj-base)" stroke={GREEN_DEEP} strokeWidth="0.5" />
        <ellipse cx={cx} cy={cy - 10} rx="28" ry="7" fill={GREEN_LIGHT} stroke={GREEN_DEEP} strokeWidth="0.5" />
        <ellipse cx={cx - 6} cy={cy - 12} rx="14" ry="2" fill="#ffffff" opacity="0.6" />

        {/* Perimeter rivets on base */}
        {[0, 45, 90, 135, 180].map((ang, i) => {
          const rad = (ang * Math.PI) / 180;
          return <circle key={i} cx={cx + Math.cos(rad) * 27} cy={cy - 10 + Math.sin(rad) * 6.5} r="1" fill={GREEN_DEEP} />;
        })}

        {/* Control strip with LEDs */}
        <rect x={cx - 18} y={cy - 8} width="36" height="5" rx="1" fill={GREEN_ABYSS} />
        <circle cx={cx - 10} cy={cy - 5.5} r="1.2" fill="url(#dj-led-green)" filter="url(#dj-bloom)" />
        <circle cx={cx - 2} cy={cy - 5.5} r="1.2" fill="url(#dj-led-green)" filter="url(#dj-bloom)" />
        <circle cx={cx + 6} cy={cy - 5.5} r="1.2" fill="url(#dj-led-amber)" filter="url(#dj-bloom)" />

        {/* Mast */}
        <rect x={cx - 2.5} y={cy - 34} width="5" height="24" fill="url(#dj-mast)" stroke={CHROME_DEEP} strokeWidth="0.4" />
        <rect x={cx - 1.5} y={cy - 34} width="1.4" height="24" fill={CHROME_RIM} opacity="0.7" />

        {/* Omni antenna ball on top */}
        <circle cx={cx} cy={cy - 40} r="9" fill={GREEN_DEEP} />
        <circle cx={cx} cy={cy - 41} r="9" fill="url(#dj-ball)" stroke={GREEN_DEEP} strokeWidth="0.6" />
        <ellipse cx={cx - 2.5} cy={cy - 43} rx="4" ry="2" fill="#ffffff" opacity="0.75" />
        <ellipse cx={cx - 3} cy={cy - 43.5} rx="1.8" ry="0.7" fill="#ffffff" opacity="0.95" />
        {/* Equator seam */}
        <ellipse cx={cx} cy={cy - 41} rx="9" ry="2.5" fill="none" stroke={GREEN_DEEP} strokeWidth="0.4" opacity="0.5" />
        {/* Pulse LED at ball top */}
        <circle cx={cx} cy={cy - 50} r="1.6" fill="url(#dj-led-green)" filter="url(#dj-bloom)" />

        {/* Support struts (4 tripod feet) */}
        <line x1={cx - 22} y1={cy} x2={cx - 30} y2={cy + 6} stroke={CHROME_DEEP} strokeWidth="1.5" strokeLinecap="round" />
        <line x1={cx + 22} y1={cy} x2={cx + 30} y2={cy + 6} stroke={CHROME_DEEP} strokeWidth="1.5" strokeLinecap="round" />

        {/* Label badge on base side */}
        <rect x={cx - 22} y={cy - 3} width="44" height="3" fill="#000" opacity="0.3" />
        <text x={cx} y={cy - 0.5} textAnchor="middle" fontSize="3" fontFamily={MONO} fill={GREEN_HI} opacity="0.8" fontWeight="bold">DOME NODE · N1</text>
      </g>
    </svg>
  );
}

/* ══════════════════════════════════════════════════════════════════ */
/*  Card + Page                                                        */
/* ══════════════════════════════════════════════════════════════════ */

/* Faux map tile for preview stage */
function MapTile() {
  return (
    <svg width="100%" height="100%" style={{ position: "absolute", inset: 0 }} preserveAspectRatio="xMidYMid slice" viewBox="0 0 400 320">
      <defs>
        <pattern id="map-grid-fine" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(100,116,139,0.18)" strokeWidth="0.5" />
        </pattern>
        <pattern id="map-grid-big" x="0" y="0" width="100" height="100" patternUnits="userSpaceOnUse">
          <path d="M 100 0 L 0 0 0 100" fill="none" stroke="rgba(100,116,139,0.3)" strokeWidth="0.7" />
        </pattern>
      </defs>
      <rect width="400" height="320" fill="#e2e8f0" />
      <rect width="400" height="320" fill="url(#map-grid-fine)" />
      <rect width="400" height="320" fill="url(#map-grid-big)" />
      <path d="M 0 80 Q 100 60 200 90 T 400 70" fill="none" stroke="rgba(120,113,108,0.28)" strokeWidth="0.7" />
      <path d="M 0 140 Q 100 130 200 150 T 400 135" fill="none" stroke="rgba(120,113,108,0.28)" strokeWidth="0.7" />
      <path d="M 0 220 Q 100 200 200 230 T 400 215" fill="none" stroke="rgba(120,113,108,0.28)" strokeWidth="0.7" />
      <path d="M 0 210 Q 120 190 240 205 T 400 195" fill="none" stroke="rgba(250,250,250,0.85)" strokeWidth="2.5" />
      <path d="M 0 210 Q 120 190 240 205 T 400 195" fill="none" stroke="rgba(100,100,100,0.5)" strokeWidth="2.5" strokeDasharray="5 3" />
      <path d="M 40 0 Q 70 100 30 180 T 80 320" fill="none" stroke="rgba(59,130,246,0.35)" strokeWidth="3.5" />
      {[{ x: 50, y: 60 }, { x: 340, y: 50 }, { x: 120, y: 280 }, { x: 290, y: 270 }, { x: 70, y: 140 }, { x: 360, y: 180 }, { x: 200, y: 40 }, { x: 250, y: 110 }].map((p, i) => (
        <g key={i} opacity={0.5}>
          <circle cx={p.x} cy={p.y} r="2" fill="#64748b" />
          <rect x={p.x + 4} y={p.y - 3} width="14" height="1.2" fill="rgba(100,116,139,0.4)" />
        </g>
      ))}
    </svg>
  );
}

function Card({
  id, family, name, summary, specs, accent, children,
}: {
  id: string; family: string; name: string; summary: string;
  specs: { label: string; value: string }[];
  accent: string; children: React.ReactNode;
}) {
  return (
    <div
      style={{
        border: "1px solid var(--border)",
        borderRadius: "var(--radius-card)",
        backgroundColor: "var(--card)",
        overflow: "hidden",
        boxShadow: "var(--elevation-card)",
        display: "flex",
        flexDirection: "column",
        fontFamily: FG,
      }}
    >
      <div style={{ padding: "16px 20px", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "space-between", backgroundColor: "var(--secondary)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 10, height: 10, borderRadius: "50%", backgroundColor: accent, boxShadow: `0 0 10px ${accent}` }} />
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: accent }}>{family}</div>
            <div style={{ fontSize: 16, fontWeight: 700, color: "var(--foreground)", lineHeight: 1.2 }}>{name}</div>
          </div>
        </div>
        <span style={{ fontSize: 12, fontWeight: 700, color: "var(--muted-foreground)", fontFamily: MONO, padding: "4px 8px", border: "1px solid var(--border)", borderRadius: 4, backgroundColor: "var(--card)" }}>{id}</span>
      </div>

      {/* Clean preview stage — no backdrop */}
      <div style={{ height: 360, position: "relative", overflow: "hidden", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "center", backgroundColor: "var(--card)" }}>
        <div style={{ width: 300, height: 300 }}>{children}</div>
      </div>

      <div style={{ padding: "16px 20px", fontSize: 12.5, color: "var(--foreground)", lineHeight: 1.55 }}>{summary}</div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", borderTop: "1px solid var(--border)" }}>
        {specs.map((s, i) => (
          <div
            key={s.label}
            style={{
              padding: "12px 16px",
              borderRight: i % 2 === 0 ? "1px solid var(--border)" : "none",
              borderBottom: i < specs.length - 2 ? "1px solid var(--border)" : "none",
            }}
          >
            <div style={{ fontSize: 8, fontWeight: 700, color: "var(--muted-foreground)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>{s.label}</div>
            <div style={{ fontSize: 12, fontWeight: 700, color: "var(--foreground)" }}>{s.value}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function Drone3DPage() {
  const drones = [
    { id: "DR-01", family: "DRONE", name: "Quadcopter", summary: "Matrice-class rotary platform — four carbon-fibre arms, brushless motor cans, 3-axis gimbal with gyro-stabilised EO/IR lens, top-mounted GPS-RTK dome.", specs: [{ label: "Rotor Config", value: "4 × Coaxial" }, { label: "Ceiling", value: "400 m AGL" }, { label: "Endurance", value: "25 – 45 min" }, { label: "Threat Class", value: "Group 1" }], render: <Quadcopter /> },
    { id: "DR-02", family: "DRONE", name: "Fixed-Wing UAV", summary: "MALE-class surveillance airframe — swept wings with underwing hardpoints, Ku-band SATCOM dome, MTS-B EO/IR turret, V-tail and rear-pusher propeller.", specs: [{ label: "Wingspan", value: "16 – 20 m" }, { label: "Cruise", value: "120 – 160 kn" }, { label: "Endurance", value: "14 – 30 h" }, { label: "Threat Class", value: "Group 3" }], render: <FixedWing /> },
    { id: "DR-03", family: "DRONE", name: "VTOL Hybrid", summary: "Wingcopter-class tilt-rotor with delta main wing, twin aft booms with fins, four tilt-rotor nacelles and composite centre pod with glass canopy.", specs: [{ label: "Rotor Config", value: "4 × Tilt" }, { label: "Cruise", value: "65 – 110 kn" }, { label: "Endurance", value: "2 – 6 h" }, { label: "Threat Class", value: "Group 2" }], render: <VTOLHybrid /> },
  ];
  const counterDrones = [
    { id: "CD-01", family: "COUNTER-DRONE", name: "RF Jammer", summary: "DroneGun-class multi-band directional jammer — 25.2V LiPo pack, LCD lock display, Picatinny rail with optic, grip, trigger assembly, and 12-element Yagi panel antenna.", specs: [{ label: "Effect", value: "RF Denial" }, { label: "Azimuth", value: "24° – 80°" }, { label: "Range", value: "1 – 3 km" }, { label: "Response", value: "Instantaneous" }], render: <RFJammer /> },
    { id: "CD-02", family: "COUNTER-DRONE", name: "Kinetic Interceptor", summary: "Anvil-class autonomous interceptor with faceted stealth body, EO/IR targeting dome, forward net-launcher with aperture, four carbon arms and landing skids.", specs: [{ label: "Effect", value: "Kinetic / Net" }, { label: "Intercept", value: "50 – 65 m/s" }, { label: "Range", value: "3 – 5 km" }, { label: "Response", value: "15 – 45 s" }], render: <KineticInterceptor /> },
    { id: "CD-03", family: "COUNTER-DRONE", name: "Directed Energy", summary: "HELIOS-class 50 kW coherent laser — tripod pedestal with hydraulic feet, azimuth drive, elevation yoke, turret with beryllium mirror and elevated cooling-fin barrel.", specs: [{ label: "Effect", value: "Thermal Kill" }, { label: "Divergence", value: "< 0.5 mrad" }, { label: "Range", value: "1 – 2.5 km" }, { label: "Dwell", value: "2 – 10 s" }], render: <DirectedEnergy /> },
    { id: "CD-04", family: "COUNTER-DRONE", name: "RF Omni Dome Node", summary: "Fixed-site perimeter RF denial emplacement with omnidirectional antenna ball, pedestal base and hemispherical 360° coverage dome. Creates a protective RF-denial bubble.", specs: [{ label: "Effect", value: "Omni RF Denial" }, { label: "Coverage", value: "360° · Dome" }, { label: "Range", value: "1.5 km" }, { label: "Response", value: "Continuous" }], render: <DomeJammer /> },
  ];

  return (
    <div className="flex flex-col h-full" style={{ fontFamily: FG, backgroundColor: "var(--background)" }}>
      <div style={{ padding: "var(--space-6) var(--space-6) var(--space-4)", borderBottom: "1px solid var(--border)" }}>
        <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: "0.14em", color: "var(--muted-foreground)", textTransform: "uppercase" }}>Map Markers</div>
        <h1 style={{ fontSize: "var(--text-2xl)", fontWeight: 700, color: "var(--foreground)", letterSpacing: "-0.02em", margin: "8px 0 4px" }}>Drone & Counter-Drone Map Icons</h1>
        <p style={{ fontSize: "var(--text-sm)", color: "var(--muted-foreground)", margin: 0, maxWidth: 720 }}>Photorealistic isometric markers for map overlay. Transparent background · directional key light + specular · material-accurate gradient stacks · drones (red) · counter-drones (green).</p>
        <div style={{ display: "flex", alignItems: "center", gap: 20, marginTop: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ width: 12, height: 12, borderRadius: "50%", backgroundColor: RED, boxShadow: `0 0 12px ${RED}` }} />
            <span style={{ fontSize: 12, color: "var(--foreground)", fontWeight: 600 }}>Drones · {drones.length}</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ width: 12, height: 12, borderRadius: "50%", backgroundColor: GREEN, boxShadow: `0 0 12px ${GREEN}` }} />
            <span style={{ fontSize: 12, color: "var(--foreground)", fontWeight: 600 }}>Counter-Drones · {counterDrones.length}</span>
          </div>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto" style={{ padding: "var(--space-6)" }}>
        <div style={{ marginBottom: 32 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
            <div style={{ width: 4, height: 22, borderRadius: 2, backgroundColor: RED, boxShadow: `0 0 8px ${RED}` }} />
            <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--foreground)" }}>Drone Markers</span>
            <div style={{ flex: 1, height: 1, backgroundColor: "var(--border)" }} />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))", gap: "var(--space-5)" }}>
            {drones.map((d) => (<Card key={d.id} {...d} accent={RED}>{d.render}</Card>))}
          </div>
        </div>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
            <div style={{ width: 4, height: 22, borderRadius: 2, backgroundColor: GREEN, boxShadow: `0 0 8px ${GREEN}` }} />
            <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--foreground)" }}>Counter-Drone Markers</span>
            <div style={{ flex: 1, height: 1, backgroundColor: "var(--border)" }} />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))", gap: "var(--space-5)" }}>
            {counterDrones.map((d) => (<Card key={d.id} {...d} accent={GREEN}>{d.render}</Card>))}
          </div>
        </div>
      </div>
    </div>
  );
}

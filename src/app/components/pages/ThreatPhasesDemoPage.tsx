/**
 * ThreatPhasesDemoPage — Animated threat lifecycle simulation.
 *
 * Uses the EXACT same map canvas as MapViewPage:
 *   • ArcGIS World Imagery satellite tile grid (4×3)
 *   • Dark 62% overlay for contrast
 *   • Jalandhar jurisdiction pentagon boundary
 *   • DroneMarkerTopDown / CounterDroneMarkerTopDown from map-markers.tsx
 *   • Counter-drone dome wave SVG (cd-radar-sweep / cd-fan-scan)
 *
 * Phases (auto-advancing):
 *   1. Observations   — blue sensor dots blinking
 *   2. Drone Detected — hostile drone appears with fading trace
 *   3. Target Identified — critical asset highlighted
 *   4. Counter-Drone Online — CD asset gray → green
 *   5. RF Neutralization — jamming waves deployed
 *   6. Neutralized — drone flips to Neutralized
 */

import React, { useEffect, useRef, useState, useCallback } from "react";
import { Play, Pause, RotateCcw } from "lucide-react";
import { DroneMarkerTopDown, CounterDroneMarkerTopDown } from "../map-markers";

const FG   = "'Figtree', sans-serif";
const MONO = "'JetBrains Mono', 'Fira Code', monospace";

/* ── Phases ────────────────────────────────────────────────────────── */

type Phase = 0 | 1 | 2 | 3 | 4 | 5 | 6;

interface PhaseStep {
  id: Phase;
  label: string;
  durationMs: number;
}

const PHASES: PhaseStep[] = [
  { id: 0, label: "Standby",                durationMs: 1200 },
  { id: 1, label: "Observations",           durationMs: 2800 },
  { id: 2, label: "Drone Detected",         durationMs: 3200 },
  { id: 3, label: "Target Identified",      durationMs: 2600 },
  { id: 4, label: "Counter-Drone Online",   durationMs: 2400 },
  { id: 5, label: "RF Neutralization",      durationMs: 3200 },
  { id: 6, label: "Threat Neutralized",     durationMs: 3000 },
];

/* ── Scene coordinates (percentages of map canvas) ─────────────────── */

const SCENE = {
  // Blue observation pings — in the north-west sector
  observations: [
    { x: 18, y: 28 },
    { x: 26, y: 38 },
    { x: 14, y: 48 },
    { x: 24, y: 58 },
  ],
  // Hostile drone path (top-down heading: east-ish)
  drone: { startX: 10, startY: 42, endX: 60, endY: 48 },
  // Counter-drone asset position
  cd: { x: 64, y: 30 },
  // Target asset (protected critical infrastructure) position
  target: { x: 78, y: 52 },
};

/* ── Shared chip label (matches MapViewPage renderChip) ────────────── */

function Chip({ text }: { text: string }) {
  return (
    <div
      style={{
        fontSize: 8, fontWeight: 700, fontFamily: FG,
        color: "#fff", backgroundColor: "rgba(0,0,0,0.65)",
        padding: "0px 8px", borderRadius: 4, whiteSpace: "nowrap" as const,
      }}
    >
      {text}
    </div>
  );
}

function CDLabel({ id, engaged }: { id: string; engaged: boolean }) {
  return (
    <div
      style={{
        display: "flex", flexDirection: "column", alignItems: "center", gap: 0,
        backgroundColor: engaged ? "rgba(23,178,106,0.12)" : "rgba(107,114,128,0.18)",
        border: `1px solid ${engaged ? "rgba(23,178,106,0.35)" : "rgba(107,114,128,0.25)"}`,
        borderRadius: 4, padding: "4px 8px",
      }}
    >
      <span style={{ fontSize: 8, fontWeight: 700, fontFamily: FG, color: engaged ? "#17B26A" : "#9CA3AF", lineHeight: "12px" }}>
        {id}
      </span>
    </div>
  );
}

/* ── Target (critical asset) marker ────────────────────────────────── */

function TargetMarker({ highlighted }: { highlighted: boolean }) {
  const color = highlighted ? "#EF4444" : "rgba(255,255,255,0.7)";
  return (
    <div style={{ position: "relative", width: 36, height: 36 }}>
      {/* Pulsing halo when highlighted */}
      {highlighted && (
        <>
          <div
            style={{
              position: "absolute", inset: -8,
              borderRadius: "50%",
              border: `1.5px solid ${color}`,
              opacity: 0.45,
              animation: "tgt-pulse 1.6s ease-out infinite",
              pointerEvents: "none",
            }}
          />
          <div
            style={{
              position: "absolute", inset: -16,
              borderRadius: "50%",
              border: `1.5px solid ${color}`,
              opacity: 0.35,
              animation: "tgt-pulse 1.6s ease-out infinite",
              animationDelay: "0.6s",
              pointerEvents: "none",
            }}
          />
        </>
      )}
      {/* Critical-asset icon — building with crosshair */}
      <svg width="36" height="36" viewBox="0 0 36 36" style={{ position: "relative", zIndex: 1 }}>
        {/* Halo backdrop */}
        <circle cx="18" cy="18" r="15" fill={highlighted ? "rgba(239,68,56,0.18)" : "rgba(255,255,255,0.1)"} />
        {/* Building base */}
        <rect x="10" y="14" width="16" height="12" fill={color} opacity="0.9" />
        <rect x="10" y="14" width="16" height="2" fill="#fff" opacity="0.5" />
        <rect x="12" y="18" width="3" height="3" fill="rgba(0,0,0,0.4)" />
        <rect x="16.5" y="18" width="3" height="3" fill="rgba(0,0,0,0.4)" />
        <rect x="21" y="18" width="3" height="3" fill="rgba(0,0,0,0.4)" />
        <rect x="12" y="22.5" width="3" height="2.5" fill="rgba(0,0,0,0.4)" />
        <rect x="16.5" y="22.5" width="3" height="2.5" fill="rgba(0,0,0,0.4)" />
        <rect x="21" y="22.5" width="3" height="2.5" fill="rgba(0,0,0,0.4)" />
        {/* Crosshair ring */}
        <circle cx="18" cy="10" r="3.2" fill="none" stroke={color} strokeWidth="1.3" />
        <line x1="18" y1="6" x2="18" y2="8" stroke={color} strokeWidth="1.3" />
        <line x1="18" y1="12" x2="18" y2="14" stroke={color} strokeWidth="1.3" />
        <line x1="14" y1="10" x2="16" y2="10" stroke={color} strokeWidth="1.3" />
        <line x1="20" y1="10" x2="22" y2="10" stroke={color} strokeWidth="1.3" />
      </svg>
    </div>
  );
}

/* ── Observation (blue dot, blinking) ──────────────────────────────── */

function ObservationDot({ delay }: { delay: number }) {
  return (
    <div style={{ position: "relative", width: 14, height: 14 }}>
      <div
        style={{
          position: "absolute", inset: -6,
          borderRadius: "50%",
          border: "1.2px solid #3B82F6",
          opacity: 0.5,
          animation: `obs-ping 1.8s ease-out ${delay}ms infinite`,
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          width: 14, height: 14, borderRadius: "50%",
          backgroundColor: "#3B82F6",
          boxShadow: "0 0 10px rgba(59,130,246,0.9)",
          animation: `obs-blink 1.2s ease-in-out ${delay}ms infinite`,
          border: "1.5px solid #93C5FD",
        }}
      />
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════
   Ring HUDs — 4 AAA-game inspired variants, all circumscribe their
   child marker so the ring reads as a status-aura around the unit.
   Switchable live via the header selector.
══════════════════════════════════════════════════════════════════════ */

type RingVariant = "spartan" | "orbital" | "tacnet" | "neon";

const RING_LABELS: Record<RingVariant, string> = {
  spartan: "Spartan",
  orbital: "Orbital",
  tacnet:  "Tacnet",
  neon:    "Neon",
};

/* polar → cartesian — 0° is 12 o'clock, angles grow clockwise */
function polarXY(cx: number, cy: number, r: number, angleDeg: number) {
  const a = (angleDeg - 90) * Math.PI / 180;
  return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
}

/* Build an SVG arc path between two clockwise angles on a circle. */
function arcD(cx: number, cy: number, r: number, a0: number, a1: number) {
  const p0 = polarXY(cx, cy, r, a0);
  const p1 = polarXY(cx, cy, r, a1);
  const large = (a1 - a0) > 180 ? 1 : 0;
  return `M ${p0.x} ${p0.y} A ${r} ${r} 0 ${large} 1 ${p1.x} ${p1.y}`;
}

interface RingCoreProps {
  size: number; stroke: number;
  fraction: number;
  color: string;
  critical?: boolean;
  tipDot?: boolean;
  children: React.ReactNode;
}

const centerStackStyle: React.CSSProperties = {
  position: "absolute", inset: 0,
  display: "flex", alignItems: "center", justifyContent: "center",
  pointerEvents: "none",
};

/* ── Variant 1 · SPARTAN ─────────────────────────────────────────────
   6 segmented arcs with small gaps — Halo-shield feel. Cardinal notches
   point outward. Each segment fills independently so the HP reads like
   discrete "shield pips". */
function SpartanRing({ size, stroke, fraction, color, critical, tipDot, children }: RingCoreProps) {
  const SEG = 6, GAP = 4;
  const thickStroke = stroke * 2;           // spartan reads thicker than other variants
  const cx = size/2, cy = size/2;
  const r  = (size - thickStroke) / 2 - 5;
  const span = 360 / SEG - GAP;

  return (
    <div style={{ position: "relative", width: size, height: size, animation: critical ? "hp-flash 0.6s ease-in-out infinite" : undefined }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{
        position: "absolute", inset: 0, pointerEvents: "none",
        filter: critical ? `drop-shadow(0 0 8px ${color})` : `drop-shadow(0 0 3px rgba(0,0,0,0.7))`,
      }}>
        {/* Outer wispy frame ring */}
        <circle cx={cx} cy={cy} r={r + thickStroke/2 + 4} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="0.6"/>
        {/* Track segments */}
        {Array.from({length: SEG}).map((_, i) => {
          const a0 = i * (360/SEG) + GAP/2;
          return (
            <path key={`t${i}`} d={arcD(cx, cy, r, a0, a0 + span)}
              fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth={thickStroke} strokeLinecap="butt"/>
          );
        })}
        {/* Filled segments */}
        {Array.from({length: SEG}).map((_, i) => {
          const lo = i / SEG;
          if (fraction <= lo) return null;
          const local = Math.min(1, (fraction - lo) * SEG);
          const a0 = i * (360/SEG) + GAP/2;
          return (
            <path key={`f${i}`} d={arcD(cx, cy, r, a0, a0 + span * local)}
              fill="none" stroke={color} strokeWidth={thickStroke} strokeLinecap="butt"
              style={{ filter: `drop-shadow(0 0 3px ${color})` }}/>
          );
        })}
        {/* Cardinal outward notches */}
        {[0, 90, 180, 270].map(a => {
          const pi = polarXY(cx, cy, r + thickStroke/2 + 1.8, a);
          const po = polarXY(cx, cy, r + thickStroke/2 + 4.8, a);
          return <line key={a} x1={pi.x} y1={pi.y} x2={po.x} y2={po.y} stroke={color} strokeWidth="1.4" opacity="0.9"/>;
        })}
        {/* Tip bloom for timer */}
        {tipDot && fraction > 0 && fraction < 1 && (() => {
          const p = polarXY(cx, cy, r, fraction * 360);
          return <>
            <circle cx={p.x} cy={p.y} r="3.2" fill={color} opacity="0.3"/>
            <circle cx={p.x} cy={p.y} r="1.6" fill="#fff"/>
          </>;
        })()}
      </svg>
      <div style={centerStackStyle}>{children}</div>
    </div>
  );
}

/* ── Variant 2 · ORBITAL ─────────────────────────────────────────────
   Thick glowing arc with leading-edge bloom, radial halo backdrop, four
   orbital dots that light up as progress passes them. Destiny-ish.  */
function OrbitalRing({ size, stroke, fraction, color, critical, children }: RingCoreProps) {
  const cx = size/2, cy = size/2;
  const r  = (size - stroke) / 2 - 4;
  const C  = 2 * Math.PI * r;
  const offset = C * (1 - fraction);
  const gid = `orb-${color.replace(/[^a-zA-Z0-9]/g,"")}`;

  return (
    <div style={{ position: "relative", width: size, height: size, animation: critical ? "hp-flash 0.6s ease-in-out infinite" : undefined }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{
        position: "absolute", inset: 0, pointerEvents: "none",
        filter: critical ? `drop-shadow(0 0 7px ${color})` : `drop-shadow(0 0 5px ${color}55)`,
      }}>
        <defs>
          <radialGradient id={gid} cx="50%" cy="50%" r="50%">
            <stop offset="55%" stopColor={color} stopOpacity="0"/>
            <stop offset="88%" stopColor={color} stopOpacity="0.12"/>
            <stop offset="100%" stopColor={color} stopOpacity="0.28"/>
          </radialGradient>
        </defs>
        {/* Radial backdrop */}
        <circle cx={cx} cy={cy} r={r + 2} fill={`url(#${gid})`}/>
        {/* Inner wisp */}
        <circle cx={cx} cy={cy} r={r - 6} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="0.5"/>
        {/* Track */}
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(255,255,255,0.13)" strokeWidth={stroke + 0.4}/>
        {/* Progress arc */}
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth={stroke}
          strokeLinecap="round" strokeDasharray={C} strokeDashoffset={offset}
          style={{
            transform: "rotate(-90deg)", transformOrigin: "50% 50%",
            filter: `drop-shadow(0 0 5px ${color}) drop-shadow(0 0 1px #fff)`,
            transition: "stroke-dashoffset 120ms linear, stroke 300ms",
          }}/>
        {/* Leading tip bloom — shown while in-progress */}
        {fraction > 0 && fraction < 1 && (() => {
          const p = polarXY(cx, cy, r, fraction * 360);
          return <>
            <circle cx={p.x} cy={p.y} r="5" fill={color} opacity="0.3"/>
            <circle cx={p.x} cy={p.y} r="2.6" fill={color}/>
            <circle cx={p.x} cy={p.y} r="1.1" fill="#fff"/>
          </>;
        })()}
        {/* 4 orbital dots at cardinals — light up once progress passes */}
        {[0, 90, 180, 270].map(a => {
          const p = polarXY(cx, cy, r + stroke/2 + 4, a);
          const lit = fraction * 360 >= a || fraction === 1;
          return <circle key={a} cx={p.x} cy={p.y} r="1.9"
            fill={lit ? color : "rgba(255,255,255,0.28)"}
            style={{ filter: lit ? `drop-shadow(0 0 2.5px ${color})` : undefined }}/>;
        })}
      </svg>
      <div style={centerStackStyle}>{children}</div>
    </div>
  );
}

/* ── Variant 3 · TACNET ──────────────────────────────────────────────
   Military HUD — four arc segments with diagonal gaps, corner brackets,
   compass ticks every 30°. Warframe / Helldivers aesthetic. */
function TacnetRing({ size, stroke, fraction, color, critical, tipDot, children }: RingCoreProps) {
  const cx = size/2, cy = size/2;
  const r  = (size - stroke) / 2 - 6;
  const arcs = [
    { a0: -27, a1:  27 },   // N
    { a0:  63, a1: 117 },   // E
    { a0: 153, a1: 207 },   // S
    { a0: 243, a1: 297 },   // W
  ];
  const brackets = [
    [ 3, 3,  6, 0,  0, 6 ],                       // TL
    [ size-3, 3, -6, 0, 0, 6 ],                   // TR
    [ 3, size-3,  6, 0, 0,-6 ],                   // BL
    [ size-3, size-3, -6, 0, 0,-6 ],              // BR
  ] as [number,number,number,number,number,number][];

  return (
    <div style={{ position: "relative", width: size, height: size, animation: critical ? "hp-flash 0.6s ease-in-out infinite" : undefined }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{
        position: "absolute", inset: 0, pointerEvents: "none",
        filter: critical ? `drop-shadow(0 0 5px ${color})` : `drop-shadow(0 0 2px rgba(0,0,0,0.6))`,
      }}>
        {/* Corner brackets */}
        {brackets.map(([x,y,dx1,dy1,dx2,dy2], i) => (
          <g key={i} stroke={color} strokeWidth="1" opacity="0.85" strokeLinecap="round">
            <line x1={x} y1={y} x2={x+dx1} y2={y+dy1}/>
            <line x1={x} y1={y} x2={x+dx2} y2={y+dy2}/>
          </g>
        ))}
        {/* Track arcs */}
        {arcs.map((s, i) => (
          <path key={`t${i}`} d={arcD(cx, cy, r, s.a0, s.a1)}
            fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth={stroke} strokeLinecap="round"/>
        ))}
        {/* Progress arcs — fraction distributed evenly across 4 arcs */}
        {arcs.map((s, i) => {
          const lo = i / 4;
          if (fraction <= lo) return null;
          const local = Math.min(1, (fraction - lo) * 4);
          return (
            <path key={`p${i}`} d={arcD(cx, cy, r, s.a0, s.a0 + (s.a1 - s.a0) * local)}
              fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round"
              style={{ filter: `drop-shadow(0 0 2px ${color})` }}/>
          );
        })}
        {/* Compass ticks every 30° — cardinal ones longer */}
        {Array.from({length: 12}).map((_, i) => {
          const a = i * 30;
          const pi = polarXY(cx, cy, r + stroke/2 + 1.5, a);
          const po = polarXY(cx, cy, r + stroke/2 + (i % 3 === 0 ? 4 : 2.4), a);
          return <line key={i} x1={pi.x} y1={pi.y} x2={po.x} y2={po.y}
            stroke="rgba(255,255,255,0.55)" strokeWidth="0.7" opacity={i % 3 === 0 ? 0.85 : 0.42}/>;
        })}
        {/* Tip dot for timer */}
        {tipDot && fraction > 0 && fraction < 1 && (() => {
          const p = polarXY(cx, cy, r, fraction * 360);
          return <circle cx={p.x} cy={p.y} r="1.7" fill="#fff"/>;
        })()}
      </svg>
      <div style={centerStackStyle}>{children}</div>
    </div>
  );
}

/* ── Variant 4 · NEON ────────────────────────────────────────────────
   Holographic cyberpunk feel — chromatic-aberration ghost strokes, thick
   glowing main arc, inner parallel arc, rotating scan beacon. */
function NeonRing({ size, stroke, fraction, color, critical, children }: RingCoreProps) {
  const cx = size/2, cy = size/2;
  const r  = (size - stroke) / 2 - 3;
  const C  = 2 * Math.PI * r;
  const offset = C * (1 - fraction);
  const rI = r - stroke - 2;
  const CI = 2 * Math.PI * rI;
  const offI = CI * (1 - fraction);

  return (
    <div style={{ position: "relative", width: size, height: size, animation: critical ? "hp-flash 0.6s ease-in-out infinite" : undefined }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{
        position: "absolute", inset: 0, pointerEvents: "none",
        filter: critical ? `drop-shadow(0 0 8px ${color})` : `drop-shadow(0 0 6px ${color}55)`,
      }}>
        {/* Dark track */}
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth={stroke + 0.8}/>
        <circle cx={cx} cy={cy} r={rI} fill="none" stroke="rgba(255,255,255,0.09)" strokeWidth="0.6"/>
        {/* Chromatic ghost arcs (screen blend) */}
        <g style={{ mixBlendMode: "screen" as const }}>
          <circle cx={cx - 0.9} cy={cy} r={r} fill="none" stroke="#ff2a9e" strokeWidth={Math.max(1, stroke - 1)}
            strokeLinecap="round" strokeDasharray={C} strokeDashoffset={offset}
            style={{ transform: "rotate(-90deg)", transformOrigin: "50% 50%", opacity: 0.4 }}/>
          <circle cx={cx + 0.9} cy={cy} r={r} fill="none" stroke="#00e5ff" strokeWidth={Math.max(1, stroke - 1)}
            strokeLinecap="round" strokeDasharray={C} strokeDashoffset={offset}
            style={{ transform: "rotate(-90deg)", transformOrigin: "50% 50%", opacity: 0.4 }}/>
        </g>
        {/* Main progress arc with bloom */}
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth={stroke}
          strokeLinecap="round" strokeDasharray={C} strokeDashoffset={offset}
          style={{
            transform: "rotate(-90deg)", transformOrigin: "50% 50%",
            filter: `drop-shadow(0 0 5px ${color}) drop-shadow(0 0 1.5px #fff)`,
            transition: "stroke-dashoffset 120ms linear, stroke 300ms",
          }}/>
        {/* Inner parallel arc */}
        <circle cx={cx} cy={cy} r={rI} fill="none" stroke={color} strokeWidth="1"
          strokeLinecap="round" strokeDasharray={CI} strokeDashoffset={offI}
          style={{ transform: "rotate(-90deg)", transformOrigin: "50% 50%", opacity: 0.65 }}/>
        {/* Leading bloom */}
        {fraction > 0 && fraction < 1 && (() => {
          const p = polarXY(cx, cy, r, fraction * 360);
          return <>
            <circle cx={p.x} cy={p.y} r="5.2" fill={color} opacity="0.28"/>
            <circle cx={p.x} cy={p.y} r="2.3" fill={color}/>
            <circle cx={p.x} cy={p.y} r="1" fill="#fff"/>
          </>;
        })()}
        {/* Rotating scan beacon */}
        <g style={{ transformOrigin: `${cx}px ${cy}px`, animation: "neon-scan 4s linear infinite" }}>
          <line x1={cx} y1={cy - r - 1} x2={cx} y2={cy - r + 3.5}
            stroke="#fff" strokeWidth="0.9" opacity="0.55"/>
          <circle cx={cx} cy={cy - r} r="1.3" fill="#fff" opacity="0.75"/>
        </g>
      </svg>
      <div style={centerStackStyle}>{children}</div>
    </div>
  );
}

/* Variant dispatcher */
function RingShell(props: RingCoreProps & { variant: RingVariant }) {
  const { variant, ...rest } = props;
  switch (variant) {
    case "spartan": return <SpartanRing {...rest}/>;
    case "orbital": return <OrbitalRing {...rest}/>;
    case "tacnet":  return <TacnetRing  {...rest}/>;
    case "neon":    return <NeonRing    {...rest}/>;
  }
}

/* Drone health ring — colour shifts green → amber → red with HP */
function HealthRing({ hp, variant, size = 56, children }:
  { hp: number; variant: RingVariant; size?: number; children: React.ReactNode }) {
  const pct      = Math.max(0, Math.min(1, hp / 100));
  const color    = pct > 0.6 ? "#22C55E" : pct > 0.3 ? "#F59E0B" : "#EF4444";
  const critical = pct > 0 && pct <= 0.3;
  return (
    <RingShell variant={variant} size={size} stroke={3} fraction={pct}
      color={color} critical={critical}>{children}</RingShell>
  );
}

/* CD engagement-timer ring — one full sweep per 10 s */
function TimerRing({ ms, active, done, variant, size = 60, children }:
  { ms: number; active: boolean; done: boolean; variant: RingVariant; size?: number; children: React.ReactNode }) {
  const CYCLE = 10000;
  const pct   = done ? 1 : (ms % CYCLE) / CYCLE;
  const color = done || active ? "#17B26A" : "rgba(255,255,255,0.9)";
  return (
    <RingShell variant={variant} size={size} stroke={3} fraction={pct}
      color={color} tipDot={active}>{children}</RingShell>
  );
}

/* Compact monospace value pill (HP nn · 3.2 s) — reads next to chip below marker. */
function ValuePill({ value, tone }: { value: string; tone: "hp" | "amber" | "red" | "green" | "mute" }) {
  const col = tone === "green" ? "#22C55E"
            : tone === "amber" ? "#F59E0B"
            : tone === "red"   ? "#EF4444"
            : tone === "hp"    ? "#22C55E"
            : "rgba(255,255,255,0.7)";
  return (
    <span
      style={{
        fontFamily: MONO,
        fontSize: 8, fontWeight: 800, letterSpacing: "0.06em",
        color: col,
        backgroundColor: "rgba(0,0,0,0.72)",
        border: `1px solid ${col}40`,
        padding: "0px 4px", borderRadius: 3,
        whiteSpace: "nowrap" as const,
      }}
    >
      {value}
    </span>
  );
}

/* ── Drone trail — identical style to MapViewPage (white gradient segments) ── */

function DroneTrail({ progress, terminal }: { progress: number; terminal: boolean }) {
  // Build a trail of sampled points from start up to current position.
  const N = 24;
  const count = Math.max(2, Math.floor(N * Math.max(progress, 0.001)) + 1);
  const points: { x: number; y: number }[] = [];
  for (let i = 0; i < count; i++) {
    const f = (i / (N - 1));
    if (f > progress) break;
    points.push({
      x: SCENE.drone.startX + (SCENE.drone.endX - SCENE.drone.startX) * f,
      y: SCENE.drone.startY + (SCENE.drone.endY - SCENE.drone.startY) * f,
    });
  }
  if (points.length < 2) return null;

  // Colour matches MapViewPage: white while live, green when Neutralized
  const trailRGB = terminal ? "34,197,94" : "255,255,255";
  const isTerminal = terminal;
  const baseW = 2.2;
  const n = points.length;
  const first = points[0];
  const last = points[n - 1];

  const segments: React.ReactNode[] = [];
  for (let i = 1; i < n; i++) {
    const p0 = points[i - 1];
    const p1 = points[i];
    const frac = i / (n - 1);
    const opacity = isTerminal ? 0.03 + frac * 0.25 : 0.03 + frac * 0.72;
    const width   = isTerminal ? 0.4 + frac * 1    : 0.4 + frac * (baseW - 0.2);
    segments.push(
      <line
        key={`seg-${i}`}
        x1={`${p0.x}%`} y1={`${p0.y}%`} x2={`${p1.x}%`} y2={`${p1.y}%`}
        stroke={`rgba(${trailRGB},${opacity})`}
        strokeWidth={width}
        strokeLinecap="round"
      />
    );
  }

  return (
    <svg
      className="absolute inset-0 w-full h-full pointer-events-none"
      style={{ zIndex: 6 }}
    >
      {/* Gradient trail (actual traveled path) */}
      {segments}

      {/* Soft glow near trail head */}
      {!isTerminal && n > 4 && (
        <line
          x1={`${points[n - 3].x}%`} y1={`${points[n - 3].y}%`}
          x2={`${last.x}%`}          y2={`${last.y}%`}
          stroke={`rgba(${trailRGB},0.12)`}
          strokeWidth={baseW + 6}
          strokeLinecap="round"
        />
      )}

      {/* Origin marker — faint ring at trail start */}
      <circle cx={`${first.x}%`} cy={`${first.y}%`} r="5" fill="none"
        stroke={`rgba(${trailRGB},${isTerminal ? 0.1 : 0.2})`} strokeWidth="0.8" />
      <circle cx={`${first.x}%`} cy={`${first.y}%`} r="1.5"
        fill={`rgba(${trailRGB},${isTerminal ? 0.08 : 0.2})`} />
    </svg>
  );
}

/* ── Phase derivation ──────────────────────────────────────────────── */

interface Derived {
  showObservations: boolean;
  showDrone: boolean;
  droneProgress: number;       // 0..1 along path
  droneState: "Unknown" | "Detected" | "Confirmed" | "Neutralized";
  targetActive: boolean;       // pulsing
  cdEngaged: boolean;          // green
  cdShowWaves: boolean;        // RF dome waves
  statusLabel: string;
}

function derive(phase: Phase, dronePos: number): Derived {
  const p = phase;
  return {
    // Observations only while sensors are first detecting anomalies.
    // Once the drone is confirmed (phase 2+), the blue dots vanish — they've
    // been promoted into a confirmed threat.
    showObservations: p === 1,
    showDrone: p >= 2,
    droneProgress: dronePos,
    droneState:
      p === 6 ? "Neutralized" :
      p >= 4  ? "Confirmed"   :
      p >= 3  ? "Detected"    :
      "Unknown",
    targetActive: p >= 3 && p < 6,
    cdEngaged: p >= 4 && p < 6,
    cdShowWaves: p === 5,
    statusLabel: PHASES[p].label,
  };
}

/* ── Component ─────────────────────────────────────────────────────── */

export function ThreatPhasesDemoPage() {
  const [phase, setPhase]                 = useState<Phase>(0);
  const [playing, setPlaying]             = useState(true);
  const [droneProgress, setDroneProgress] = useState(0);
  const [droneHealth, setDroneHealth]     = useState(100);
  const [cdElapsedMs, setCdElapsedMs]     = useState(0);
  const [ringVariant, setRingVariant]     = useState<RingVariant>("orbital");
  const healthRef    = useRef(100);
  const cdElapsedRef = useRef(0);

  /* Auto-advance phases */
  useEffect(() => {
    if (!playing) return;
    if (phase >= (PHASES.length - 1) as Phase) return;
    const t = setTimeout(() => setPhase((p) => (Math.min(p + 1, PHASES.length - 1)) as Phase), PHASES[phase].durationMs);
    return () => clearTimeout(t);
  }, [phase, playing]);

  /* Smooth, continuous drone motion — time-based linear interpolation across
     the whole active window (phase 2 → phase 6). This removes the per-phase
     "catch-up" easing that made the drone feel jerky. */
  const rafRef = useRef<number | null>(null);
  const phaseStartRef = useRef<number>(performance.now());
  const accumulatedRef = useRef<number>(0);   // ms of active motion already consumed
  const baseProgressRef = useRef<number>(0);  // progress snapshot at last phase change

  // Cumulative movement plan (ms → target progress)
  const PROGRESS_KEYS: { at: number; value: number }[] = [
    { at: 0,     value: 0.00 },  // phase 2 start
    { at: 3200,  value: 0.35 },  // end phase 2
    { at: 5800,  value: 0.55 },  // end phase 3
    { at: 8200,  value: 0.75 },  // end phase 4
    { at: 11400, value: 0.94 },  // end phase 5 (just shy of target — will be neutralized)
    { at: 14400, value: 0.94 },  // phase 6 — stops in place after neutralize
  ];

  const ACTIVE_START_PHASE = 2;

  // Reset active-motion clock when entering/leaving active window or restarting
  useEffect(() => {
    if (phase < ACTIVE_START_PHASE) {
      accumulatedRef.current  = 0;
      baseProgressRef.current = 0;
      setDroneProgress(0);
    }
    // CD engagement timer: accumulate through phases 4–5, freeze at phase 6, reset below 4
    if (phase < 4) {
      cdElapsedRef.current = 0;
      setCdElapsedMs(0);
    }
    // Drone health: full while undamaged (< phase 5), drains in phase 5, zero at phase 6
    if (phase < 5) {
      healthRef.current = 100;
      setDroneHealth(100);
    } else if (phase === 6) {
      healthRef.current = 0;
      setDroneHealth(0);
    }
    phaseStartRef.current = performance.now();
  }, [phase]);

  useEffect(() => {
    let last = performance.now();
    const step = (now: number) => {
      const dt = now - last;
      last = now;
      // Only advance motion clock while playing AND in the active window
      if (playing && phase >= ACTIVE_START_PHASE) {
        accumulatedRef.current += dt;
      }
      const t = accumulatedRef.current;
      // Interpolate target progress from PROGRESS_KEYS
      let next = PROGRESS_KEYS[0].value;
      for (let i = 1; i < PROGRESS_KEYS.length; i++) {
        const a = PROGRESS_KEYS[i - 1];
        const b = PROGRESS_KEYS[i];
        if (t <= b.at) {
          const f = b.at === a.at ? 1 : (t - a.at) / (b.at - a.at);
          next = a.value + (b.value - a.value) * f;
          break;
        }
        next = b.value;
      }
      setDroneProgress(next);

      /* CD engagement timer — runs phases 4 & 5, freezes at 6 */
      if (playing && phase >= 4 && phase < 6) {
        cdElapsedRef.current += dt;
        setCdElapsedMs(cdElapsedRef.current);
      }

      /* Drone health drain — phase 5 only, proximity-weighted.
         Closer to CD ⇒ stronger RF intensity ⇒ faster drain.
         Calibrated so HP reaches 0 roughly by end of phase 5 (3.2 s). */
      if (playing && phase === 5 && healthRef.current > 0) {
        const curX = SCENE.drone.startX + (SCENE.drone.endX - SCENE.drone.startX) * next;
        const curY = SCENE.drone.startY + (SCENE.drone.endY - SCENE.drone.startY) * next;
        const dx = curX - SCENE.cd.x;
        const dy = curY - SCENE.cd.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const proximity = Math.max(0.4, 1 - dist / 50);
        const drainPerMs = 0.038 * proximity;
        healthRef.current = Math.max(0, healthRef.current - drainPerMs * dt);
        setDroneHealth(healthRef.current);
      }

      rafRef.current = requestAnimationFrame(step);
    };
    rafRef.current = requestAnimationFrame(step);
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [playing, phase]);

  const restart = useCallback(() => {
    accumulatedRef.current  = 0;
    baseProgressRef.current = 0;
    cdElapsedRef.current    = 0;
    healthRef.current       = 100;
    setPhase(0);
    setDroneProgress(0);
    setDroneHealth(100);
    setCdElapsedMs(0);
    setPlaying(true);
  }, []);

  const d = derive(phase, droneProgress);

  /* Current drone pixel position (percentages) */
  const droneX = SCENE.drone.startX + (SCENE.drone.endX - SCENE.drone.startX) * d.droneProgress;
  const droneY = SCENE.drone.startY + (SCENE.drone.endY - SCENE.drone.startY) * d.droneProgress;

  return (
    <div className="relative flex flex-col h-full w-full overflow-hidden" style={{ fontFamily: FG, backgroundColor: "var(--map-canvas-bg)" }}>
      {/* Keyframes (local to page) */}
      <style>{`
        @keyframes obs-ping { 0% { transform: scale(0.6); opacity: 0.7; } 80%, 100% { transform: scale(2.4); opacity: 0; } }
        @keyframes obs-blink { 0%, 100% { opacity: 1; } 50% { opacity: 0.35; } }
        @keyframes tgt-pulse { 0% { transform: scale(0.7); opacity: 0.75; } 100% { transform: scale(2.4); opacity: 0; } }
        @keyframes cd-radar-sweep { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes cd-ring-pulse { 0%, 100% { opacity: 0.6; } 50% { opacity: 0.25; } }
        @keyframes statusBlink { 0%, 100% { opacity: 0.6; } 50% { opacity: 1; } }
        @keyframes hp-flash     { 0%, 100% { opacity: 1; } 50% { opacity: 0.55; } }
        @keyframes timer-blink  { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.35; transform: scale(0.65); } }
        @keyframes dmg-shake    { 0%,100% { transform: translate(0,0); } 25% { transform: translate(-1.5px,-1px); } 60% { transform: translate(1.5px,1px); } 80% { transform: translate(-1px,1px); } }
        @keyframes dmg-flash    { 0%,100% { filter: none; } 50% { filter: drop-shadow(0 0 4px #ef4444) brightness(1.25); } }
        @keyframes neon-scan    { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
      `}</style>

      {/* ── Top control bar ── */}
      <div
        style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "12px 16px",
          backgroundColor: "var(--card)",
          borderBottom: "1px solid var(--border)",
          zIndex: 30,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ fontSize: 14, fontWeight: 700, color: "var(--foreground)" }}>Threat Lifecycle · Simulator</span>
          <span
            style={{
              fontSize: 12, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase" as const,
              color: "#17B26A",
              backgroundColor: "rgba(23,178,106,0.12)",
              border: "1px solid rgba(23,178,106,0.3)",
              padding: "4px 8px", borderRadius: 4,
              animation: "statusBlink 2s infinite",
            }}
          >
            {d.statusLabel}
          </span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          {/* Ring-HUD variant selector */}
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 8, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase" as const, color: "var(--muted-foreground)" }}>HUD</span>
            <div style={{
              display: "flex", gap: 4, padding: 4,
              border: "1px solid var(--border)", borderRadius: 6,
              backgroundColor: "var(--secondary)",
            }}>
              {(["spartan", "orbital", "tacnet", "neon"] as const).map(v => {
                const active = ringVariant === v;
                return (
                  <button key={v} onClick={() => setRingVariant(v)}
                    style={{
                      padding: "4px 8px", borderRadius: 4, border: "none",
                      backgroundColor: active ? "var(--foreground)" : "transparent",
                      color: active ? "var(--background)" : "var(--muted-foreground)",
                      fontSize: 12, fontWeight: 700, cursor: "pointer",
                      letterSpacing: "0.05em", textTransform: "uppercase" as const,
                      fontFamily: FG, transition: "all 120ms",
                    }}>
                    {RING_LABELS[v]}
                  </button>
                );
              })}
            </div>
          </div>
          <button
            onClick={() => setPlaying((p) => !p)}
            style={{
              height: 30, padding: "0 12px", display: "inline-flex", alignItems: "center", gap: 8,
              border: "1px solid var(--border)", borderRadius: 6,
              backgroundColor: "var(--card)", color: "var(--foreground)",
              fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: FG,
            }}
          >
            {playing ? <Pause size={13} /> : <Play size={13} />}
            {playing ? "Pause" : "Play"}
          </button>
          <button
            onClick={restart}
            style={{
              height: 30, padding: "0 12px", display: "inline-flex", alignItems: "center", gap: 8,
              border: "1px solid var(--border)", borderRadius: 6,
              backgroundColor: "var(--foreground)", color: "var(--background)",
              fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: FG,
            }}
          >
            <RotateCcw size={13} /> Restart
          </button>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════
          MAP CANVAS — identical to MapViewPage
      ══════════════════════════════════════════════════════ */}
      <div className="relative flex-1 overflow-hidden" style={{ backgroundColor: "var(--map-canvas-bg)" }}>
        {/* Satellite basemap — ArcGIS World Imagery tile grid */}
        <div
          className="absolute inset-0 pointer-events-none select-none"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gridTemplateRows: "repeat(3, 1fr)",
            opacity: 0.95,
          }}
        >
          {Array.from({ length: 12 }).map((_, i) => {
            const row = Math.floor(i / 4);
            const col = i % 4;
            return (
              <img
                key={i}
                src={`https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/10/${375 + row}/${689 + col}`}
                alt=""
                style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
              />
            );
          })}
        </div>

        {/* Dark overlay — matches MapViewPage (0.62 alpha) */}
        <div className="absolute inset-0 pointer-events-none" style={{ backgroundColor: "rgba(0,0,0,0.62)", zIndex: 1 }} />

        {/* Jalandhar jurisdiction pentagon boundary */}
        <svg
          className="absolute inset-0 w-full h-full"
          viewBox="0 0 1000 1000"
          preserveAspectRatio="none"
          style={{ pointerEvents: "none", zIndex: 2 }}
        >
          <polygon
            points="500,30 950,300 820,920 180,920 50,300"
            fill="none"
            stroke="rgba(255,255,255,0.04)"
            strokeWidth="4"
            strokeDasharray="14 8"
          />
          <polygon
            points="500,30 950,300 820,920 180,920 50,300"
            fill="none"
            stroke="rgba(255,255,255,0.18)"
            strokeWidth="1"
            strokeDasharray="14 8"
          />
          {[[500,30],[950,300],[820,920],[180,920],[50,300]].map(([cx,cy], i) => (
            <circle key={`pv-${i}`} cx={cx} cy={cy} r="3" fill="white" opacity="0.12" />
          ))}
        </svg>

        {/* ── Drone trail — exact MapViewPage style (white gradient, turns green on neutralize) ── */}
        {d.showDrone && <DroneTrail progress={d.droneProgress} terminal={d.droneState === "Neutralized"} />}

        {/* ── Observations (blue blinking sensor pings) ── */}
        {d.showObservations && (
          <div className="absolute inset-0 pointer-events-none" style={{ zIndex: 7 }}>
            {SCENE.observations.map((o, i) => (
              <div
                key={`obs-${i}`}
                className="absolute"
                style={{
                  top: `${o.y}%`, left: `${o.x}%`,
                  transform: "translate(-50%, -50%)",
                }}
              >
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                  <ObservationDot delay={i * 280} />
                  <Chip text={`OB ${1001 + i}`} />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ── TARGET (critical asset) ── */}
        <div
          className="absolute"
          style={{
            top: `${SCENE.target.y}%`, left: `${SCENE.target.x}%`,
            transform: "translate(-50%, -50%)",
            zIndex: 8, pointerEvents: "none",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
            <TargetMarker highlighted={d.targetActive} />
            <div
              style={{
                fontSize: 8, fontWeight: 700, fontFamily: FG,
                color: "#fff",
                backgroundColor: d.targetActive ? "rgba(239,68,56,0.85)" : "rgba(0,0,0,0.65)",
                padding: "0px 8px", borderRadius: 4, whiteSpace: "nowrap" as const,
                transition: "background-color 400ms",
              }}
            >
              COMMAND POST
            </div>
          </div>
        </div>

        {/* ── CD RF WAVES — full-canvas overlay so waves actually reach the drone ── */}
        {d.cdShowWaves && (
          <svg
            className="absolute inset-0 w-full h-full pointer-events-none"
            style={{ zIndex: 8 }}
          >
            {/* Expanding dome rings — staggered pulses from CD outward */}
            {[0, 0.6, 1.2, 1.8].map((delay, i) => (
              <circle
                key={`wave-${i}`}
                cx={`${SCENE.cd.x}%`} cy={`${SCENE.cd.y}%`}
                r="0"
                fill="none"
                stroke="rgba(23,178,106,0.7)"
                strokeWidth="1.6"
              >
                <animate attributeName="r" from="8" to="360" dur="2.4s" begin={`${delay}s`} repeatCount="indefinite" />
                <animate attributeName="opacity" from="0.85" to="0" dur="2.4s" begin={`${delay}s`} repeatCount="indefinite" />
                <animate attributeName="stroke-width" from="2.4" to="0.4" dur="2.4s" begin={`${delay}s`} repeatCount="indefinite" />
              </circle>
            ))}
            {/* Filled halo ring — soft green wash expanding */}
            <circle
              cx={`${SCENE.cd.x}%`} cy={`${SCENE.cd.y}%`}
              r="0"
              fill="rgba(23,178,106,0.08)"
            >
              <animate attributeName="r" from="0" to="320" dur="2.4s" repeatCount="indefinite" />
              <animate attributeName="opacity" from="0.45" to="0" dur="2.4s" repeatCount="indefinite" />
            </circle>

            {/* Directional RF beam — line from CD to drone, pulsing energy */}
            <line
              x1={`${SCENE.cd.x}%`} y1={`${SCENE.cd.y}%`}
              x2={`${droneX}%`}     y2={`${droneY}%`}
              stroke="rgba(23,178,106,0.55)"
              strokeWidth="1.2"
              strokeDasharray="4 6"
            >
              <animate attributeName="stroke-dashoffset" from="0" to="-20" dur="0.8s" repeatCount="indefinite" />
            </line>
            {/* Energy pulse traveling along the beam to the drone */}
            {[0, 0.4, 0.8].map((delay, i) => (
              <circle key={`pulse-${i}`} r="3" fill="#17B26A" opacity="0.9">
                <animate attributeName="cx"
                  values={`${SCENE.cd.x}%;${droneX}%`}
                  dur="1.2s" begin={`${delay}s`} repeatCount="indefinite" />
                <animate attributeName="cy"
                  values={`${SCENE.cd.y}%;${droneY}%`}
                  dur="1.2s" begin={`${delay}s`} repeatCount="indefinite" />
                <animate attributeName="opacity"
                  values="0;1;0" dur="1.2s" begin={`${delay}s`} repeatCount="indefinite" />
              </circle>
            ))}
          </svg>
        )}

        {/* ── COUNTER-DRONE asset (marker only — waves render above as full-canvas overlay) ── */}
        <div
          className="absolute"
          style={{
            top: `${SCENE.cd.y}%`, left: `${SCENE.cd.x}%`,
            transform: "translate(-50%, -50%)",
            zIndex: 9, pointerEvents: "none",
          }}
        >
          {/* Ambient ring when engaged but waves not yet deploying */}
          {d.cdEngaged && !d.cdShowWaves && (
            <svg width="120" height="120" style={{ position: "absolute", top: -60, left: -60, pointerEvents: "none" }}>
              <circle cx="60" cy="60" r="50" fill="none" stroke="rgba(23,178,106,0.4)" strokeWidth="1.2" strokeDasharray="4 4">
                <animate attributeName="stroke-dashoffset" from="0" to="-16" dur="2s" repeatCount="indefinite" />
              </circle>
            </svg>
          )}

          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
            {/* Timer ring wraps the CD marker — shown from phase 4 onwards,
                otherwise the bare marker renders. */}
            {phase >= 4 ? (
              <TimerRing ms={cdElapsedMs} active={phase === 5} done={phase === 6} variant={ringVariant}>
                <CounterDroneMarkerTopDown
                  type="Dome"
                  status={d.cdEngaged ? "Active" : "Disabled"}
                  size={32}
                  allegiance="Friendly"
                />
              </TimerRing>
            ) : (
              <CounterDroneMarkerTopDown
                type="Dome"
                status={d.cdEngaged ? "Active" : "Disabled"}
                size={32}
                allegiance="Friendly"
              />
            )}
            <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <CDLabel id="CD_JAMMER_02" engaged={d.cdEngaged} />
              {phase >= 4 && (
                <ValuePill value={`${(cdElapsedMs / 1000).toFixed(1)}s`} tone={phase === 5 ? "green" : "mute"} />
              )}
            </div>
          </div>
        </div>

        {/* ── HOSTILE DRONE (rendered last so it sits on top of trace) ── */}
        {d.showDrone && (
          <div
            className="absolute"
            style={{
              top: `${droneY}%`,
              left: `${droneX}%`,
              transform: "translate(-50%, -50%)",
              zIndex: 10,
              pointerEvents: "none",
              willChange: "top, left",
            }}
          >
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4, position: "relative" }}>
              {/* Drone icon — shakes + red-flashes while taking RF damage.
                  Wrapped by HealthRing so the ring circumscribes the marker. */}
              {d.droneState !== "Neutralized" ? (
                <HealthRing hp={droneHealth} variant={ringVariant}>
                  <div
                    style={{
                      position: "relative",
                      animation:
                        phase === 5 && droneHealth > 0
                          ? "dmg-shake 0.4s ease-in-out infinite, dmg-flash 0.9s ease-in-out infinite"
                          : undefined,
                    }}
                  >
                    {/* Confirmed-threat pulse ring */}
                    {d.droneState === "Confirmed" && (
                      <div
                        style={{
                          position: "absolute",
                          top: "50%", left: "50%",
                          width: 36, height: 36,
                          marginTop: -20, marginLeft: -20,
                          borderRadius: "50%",
                          border: "1.5px solid var(--chart-red)",
                          opacity: 0.35,
                          animation: "statusBlink 2s infinite",
                          pointerEvents: "none",
                        }}
                      />
                    )}
                    <DroneMarkerTopDown
                      state={d.droneState}
                      allegiance="Hostile"
                      size={28}
                      heading={90}
                      headingIndicator={d.droneState !== "Unknown"}
                    />
                  </div>
                </HealthRing>
              ) : (
                <DroneMarkerTopDown
                  state={d.droneState}
                  allegiance="Hostile"
                  size={28}
                  heading={90}
                  headingIndicator
                />
              )}
              {d.droneState === "Neutralized" ? (
                <div
                  style={{
                    display: "inline-flex", alignItems: "center", gap: 4,
                    fontSize: 8, fontWeight: 700, fontFamily: FG,
                    color: "#fff",
                    backgroundColor: "rgba(23,178,106,0.92)",
                    border: "1px solid rgba(23,178,106,0.35)",
                    padding: "4px 8px", borderRadius: 4,
                    letterSpacing: "0.06em", textTransform: "uppercase" as const,
                    whiteSpace: "nowrap" as const,
                    boxShadow: "0 2px 6px rgba(0,0,0,0.4)",
                  }}
                >
                  <span style={{ width: 5, height: 5, borderRadius: "50%", backgroundColor: "#fff" }} />
                  Threat Neutralized
                </div>
              ) : (
                <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                  <Chip text="T_9001" />
                  <ValuePill
                    value={`${Math.round(droneHealth)} HP`}
                    tone={droneHealth > 60 ? "green" : droneHealth > 30 ? "amber" : "red"}
                  />
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── Phase title overlay (top-left) — hidden in the terminal phase
             so the "Threat Neutralized" state reads as an in-situ label on
             the drone itself, not an overlay card. ── */}
        {phase < (PHASES.length - 1) && (
          <div
            className="absolute"
            style={{
              top: 16, left: 16, zIndex: 20,
              pointerEvents: "none",
            }}
          >
            <div
              style={{
                backgroundColor: "rgba(0,0,0,0.72)",
                border: "1px solid rgba(255,255,255,0.12)",
                borderRadius: 6,
                padding: "12px 16px",
                backdropFilter: "blur(6px)",
                minWidth: 220,
              }}
            >
              <div style={{ fontSize: 8, fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase" as const, color: "rgba(255,255,255,0.55)", marginBottom: 4 }}>
                PHASE {phase} / {PHASES.length - 1}
              </div>
              <div style={{ fontSize: 16, fontWeight: 700, color: "#fff", fontFamily: FG }}>
                {PHASES[phase].label}
              </div>
            </div>
          </div>
        )}

        {/* ── Scenario legend (top-right) ── */}
        <div
          className="absolute"
          style={{
            top: 16, right: 16, zIndex: 20,
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              backgroundColor: "rgba(0,0,0,0.72)",
              border: "1px solid rgba(255,255,255,0.12)",
              borderRadius: 6,
              padding: "12px 12px",
              backdropFilter: "blur(6px)",
              fontFamily: FG,
              minWidth: 180,
            }}
          >
            <div style={{ fontSize: 8, fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase" as const, color: "rgba(255,255,255,0.55)", marginBottom: 8 }}>
              Scene
            </div>
            {[
              { color: "#3B82F6", label: "Sensor observation" },
              { color: "#F59E0B", label: "Hostile drone" },
              { color: "#EF4444", label: "Protected asset" },
              { color: "#17B26A", label: "Counter-drone" },
            ].map((row) => (
              <div key={row.label} style={{ display: "flex", alignItems: "center", gap: 8, padding: "4px 0" }}>
                <div style={{ width: 8, height: 8, borderRadius: "50%", backgroundColor: row.color, boxShadow: `0 0 6px ${row.color}` }} />
                <span style={{ fontSize: 12, fontWeight: 600, color: "rgba(255,255,255,0.92)" }}>{row.label}</span>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}

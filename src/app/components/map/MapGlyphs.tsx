/**
 * MapGlyphs — the Atmos Hydra tactical symbol system.
 *
 * Modern / clean / high-fidelity (no glossy sheen): flat affiliation fill, a
 * THIN crisp white keyline (~1.1), a tight soft shadow for map contrast, and
 * precise instrument detail (rotor hubs, sensor registration ring + cardinal
 * ticks, sweep graticule, straight swept-delta wings). Sharp, low-radius
 * geometry reads tactical, not toy-like.
 *   • colour = NATO affiliation, shape = asset type · 32-unit grid
 * Export signatures are stable so the live map keeps working.
 */
import React from "react";

const FG = "'Figtree', sans-serif";
const KEY = "#ffffff";   // keyline
const INK = "#0A1017";   // shadow ink
const KW = 1.1;          // thin keyline weight

/** NATO / APP-6 affiliation colours — colour = affiliation, shape = type. */
export const NATO = {
  friend:  "#00A2E8", // crystal blue / cyan
  hostile: "#E4002B", // red
  unknown: "#FFC72C", // amber
  neutral: "#00A651", // green
} as const;

let _uid = 0;
function useGid(prefix: string) {
  const ref = React.useRef<string>();
  if (!ref.current) ref.current = `${prefix}${++_uid}`;
  return ref.current;
}

/** Tight soft drop shadow — the only effect; keeps thin-keyline markers legible. */
function Shadow({ id }: { id: string }) {
  return (
    <filter id={id} x="-45%" y="-45%" width="190%" height="190%">
      <feDropShadow dx="0" dy="0.4" stdDeviation="0.85" floodColor={INK} floodOpacity={0.58} />
    </filter>
  );
}

/* =====================================================================
   UAS — air track. multirotor (quad) | fixedwing (delta). Heading = up.
   ===================================================================== */
export function UasGlyph({ color, size = 26, kind = "multirotor" }: {
  color: string; size?: number; kind?: "multirotor" | "fixedwing";
}) {
  const g = useGid("uas");
  if (kind === "fixedwing") {
    return (
      <svg width={size} height={size} viewBox="0 0 32 32">
        <defs><Shadow id={`${g}s`} /></defs>
        <g filter={`url(#${g}s)`}>
          <path d="M16 3 L26.4 25 L16 20.4 L5.6 25 Z" fill={color} stroke={KEY} strokeWidth={KW} strokeLinejoin="round" />
          <line x1={16} y1={8} x2={16} y2={19.4} stroke={KEY} strokeWidth={1.1} strokeLinecap="round" opacity={0.92} />
        </g>
      </svg>
    );
  }
  const rot: [number, number][] = [[7.6, 7.6], [24.4, 7.6], [7.6, 24.4], [24.4, 24.4]];
  return (
    <svg width={size} height={size} viewBox="0 0 32 32">
      <defs><Shadow id={`${g}s`} /></defs>
      <g filter={`url(#${g}s)`}>
        <g strokeLinecap="round">
          {rot.map(([x, y], i) => <line key={`h${i}`} x1={16} y1={16} x2={x} y2={y} stroke={KEY} strokeWidth={2.4} />)}
          {rot.map(([x, y], i) => <line key={`a${i}`} x1={16} y1={16} x2={x} y2={y} stroke={color} strokeWidth={1.3} />)}
        </g>
        {/* rotors — thin ring + hub */}
        {rot.map(([x, y], i) => (
          <g key={`r${i}`}>
            <circle cx={x} cy={y} r={3.7} fill={color} stroke={KEY} strokeWidth={1} />
            <circle cx={x} cy={y} r={1.4} fill="none" stroke={KEY} strokeWidth={0.8} opacity={0.85} />
          </g>
        ))}
        <rect x={11} y={11} width={10} height={10} rx={1.6} fill={color} stroke={KEY} strokeWidth={KW} />
        <path d="M16 11.9 L17.8 14.4 H14.2 Z" fill={KEY} />
      </g>
    </svg>
  );
}

/* =====================================================================
   SENSORS — flat affiliation disc · registration ring + cardinal ticks ·
   per-kind instrument glyph.
   ===================================================================== */
export function SensorGlyph({ kind, color, size = 26 }: {
  kind: "RADAR" | "RF" | "EO/IR"; color: string; size?: number;
}) {
  const g = useGid("sns");
  const tick = (a: number) => {
    const r1 = 10.4, r2 = 8.8, c = Math.cos(a), s = Math.sin(a);
    return <line key={a} x1={16 + r1 * c} y1={16 + r1 * s} x2={16 + r2 * c} y2={16 + r2 * s} stroke={KEY} strokeWidth={0.9} opacity={0.38} />;
  };
  return (
    <svg width={size} height={size} viewBox="0 0 32 32">
      <defs><Shadow id={`${g}s`} /></defs>
      <g filter={`url(#${g}s)`}>
        <circle cx={16} cy={16} r={11} fill={color} stroke={KEY} strokeWidth={KW} />
        <circle cx={16} cy={16} r={8.4} fill="none" stroke={KEY} strokeWidth={0.7} opacity={0.3} />
        {[0, 90, 180, 270].map((d) => tick((d - 90) * Math.PI / 180))}
        {kind === "RADAR" && (
          <>
            <path d="M16 16 L16 6.6 A9.4 9.4 0 0 1 23.7 11 Z" fill={KEY} fillOpacity={0.95} />
            <line x1={16} y1={16} x2={24.2} y2={9} stroke={KEY} strokeWidth={1} opacity={0.55} />
            <circle cx={16} cy={16} r={1.5} fill={KEY} />
          </>
        )}
        {kind === "RF" && (
          <>
            <line x1={16} y1={22.4} x2={16} y2={12.4} stroke={KEY} strokeWidth={1.6} strokeLinecap="round" />
            <circle cx={16} cy={11} r={1.5} fill={KEY} />
            {[4.6, 7.4].map((r, i) => (
              <path key={i} d={`M${16 - r} ${12 + r * 0.55} A${r} ${r} 0 0 1 ${16 + r} ${12 + r * 0.55}`}
                fill="none" stroke={KEY} strokeWidth={1.3} strokeLinecap="round" opacity={0.95 - i * 0.34} />
            ))}
          </>
        )}
        {kind === "EO/IR" && (
          <>
            <path d="M7.8 16 Q16 9.4 24.2 16 Q16 22.6 7.8 16 Z" fill="none" stroke={KEY} strokeWidth={1.4} strokeLinejoin="round" />
            <circle cx={16} cy={16} r={2.8} fill={KEY} />
            <circle cx={16} cy={16} r={1.3} fill={color} />
          </>
        )}
      </g>
    </svg>
  );
}

/* =====================================================================
   C-UAS effectors — flat angular emitter head (broadcast) on a per-kind
   mount: handheld grip · vehicle platform · fixed pedestal.
   ===================================================================== */
export function CuasGlyph({ color, ring, label, size = 28, kind = "fixed" }: {
  color: string; ring: string; label?: string; size?: number; kind?: "fixed" | "handheld" | "vehicle";
}) {
  const g = useGid("cu");
  return (
    <svg width={size} height={size} viewBox="0 0 32 32">
      <defs><Shadow id={`${g}s`} /></defs>
      {ring && kind === "fixed" && <circle cx={16} cy={16} r={14.4} fill="none" stroke={ring} strokeWidth={1.5} opacity={0.9} />}
      <g filter={`url(#${g}s)`}>
        {kind === "handheld" && (
          <rect x={13.4} y={18.6} width={5.2} height={8.4} rx={1} fill={color} stroke={KEY} strokeWidth={1} />
        )}
        {kind === "vehicle" && (
          <rect x={4.5} y={20.6} width={23} height={5.6} rx={1.2} fill={color} stroke={KEY} strokeWidth={1} />
        )}
        {kind === "fixed" && !label && (
          <>
            <rect x={14.6} y={18} width={2.8} height={5.4} fill={color} stroke={KEY} strokeWidth={0.9} />
            <rect x={10} y={22.8} width={12} height={2.8} rx={0.6} fill={color} stroke={KEY} strokeWidth={1} />
          </>
        )}
        <rect x={8} y={4.5} width={16} height={15} rx={2.2} fill={color} stroke={KEY} strokeWidth={KW} />
        {label ? (
          <text x={16} y={15} textAnchor="middle" fontSize={9} fontWeight={800} fontFamily={FG} fill={KEY}>{label}</text>
        ) : (
          <>
            {[4.2, 7].map((r, i) => {
              const dx = +(0.82 * r).toFixed(2), dy = +(0.57 * r).toFixed(2);
              return (
                <path key={i} d={`M${16 - dx} ${15 - dy} A${r} ${r} 0 0 1 ${16 + dx} ${15 - dy}`}
                  fill="none" stroke={KEY} strokeWidth={1.4} strokeLinecap="round" opacity={0.95 - i * 0.28} />
              );
            })}
            <circle cx={16} cy={15} r={1.7} fill={KEY} />
          </>
        )}
      </g>
    </svg>
  );
}

/* =====================================================================
   GCS — ground control station: control base + antenna mast + signal arcs.
   ===================================================================== */
export function GcsGlyph({ color, size = 26 }: { color: string; size?: number }) {
  const g = useGid("gcs");
  return (
    <svg width={size} height={size} viewBox="0 0 32 32">
      <defs><Shadow id={`${g}s`} /></defs>
      <g filter={`url(#${g}s)`}>
        <rect x={6.5} y={15.5} width={19} height={10.5} rx={1.4} fill={color} stroke={KEY} strokeWidth={KW} />
        <line x1={10} y1={19} x2={22} y2={19} stroke={KEY} strokeWidth={0.8} opacity={0.4} />
        <line x1={10.5} y1={22} x2={16} y2={22} stroke={KEY} strokeWidth={1.3} strokeLinecap="round" opacity={0.9} />
        <circle cx={20.5} cy={22} r={1} fill={KEY} opacity={0.9} />
        <line x1={16} y1={15.5} x2={16} y2={6.4} stroke={KEY} strokeWidth={1.6} strokeLinecap="round" />
        <circle cx={16} cy={6} r={1.7} fill={color} stroke={KEY} strokeWidth={1} />
        {[3.6, 6.2].map((r, i) => (
          <path key={i} d={`M${18 + i * 0.4} ${4 - i * 0.5} A${r} ${r} 0 0 1 ${20.4 + i * 0.4} ${8.4 + i * 0.4}`}
            fill="none" stroke={KEY} strokeWidth={1.2} strokeLinecap="round" opacity={0.85 - i * 0.3} />
        ))}
      </g>
    </svg>
  );
}

/* =====================================================================
   VP — vulnerable / protected point: shield with a centre marker.
   ===================================================================== */
export function VpGlyph({ color, size = 22 }: { color: string; size?: number }) {
  const g = useGid("vp");
  const body = "M16 3.6 L26.4 8 V16.6 Q26.4 24.4 16 29 Q5.6 24.4 5.6 16.6 V8 Z";
  return (
    <svg width={size} height={size} viewBox="0 0 32 32">
      <defs><Shadow id={`${g}s`} /></defs>
      <g filter={`url(#${g}s)`}>
        <path d={body} fill={color} stroke={KEY} strokeWidth={KW} strokeLinejoin="round" />
        <circle cx={16} cy={15} r={2.4} fill="none" stroke={KEY} strokeWidth={1.3} />
        <path d="M16 17.4 V20.6" stroke={KEY} strokeWidth={1.5} strokeLinecap="round" />
      </g>
    </svg>
  );
}

/* =====================================================================
   VA — vulnerable / protected area: tinted zone w/ dashed border + ticks.
   ===================================================================== */
export function VaGlyph({ color, size = 24 }: { color: string; size?: number }) {
  const g = useGid("va");
  const tick = (x: number, y: number, dx: number, dy: number) => (
    <path d={`M${x + dx} ${y} H${x} V${y + dy}`} fill="none" stroke={KEY} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
  );
  return (
    <svg width={size} height={size} viewBox="0 0 32 32">
      <defs><Shadow id={`${g}s`} /></defs>
      <g filter={`url(#${g}s)`}>
        <rect x={6} y={8} width={20} height={16} rx={1.5} fill={`${color}30`} stroke={color} strokeWidth={1.7} strokeDasharray="3.4 2.6" />
        {tick(8.2, 10.2, 3, 3)}{tick(23.8, 10.2, -3, 3)}{tick(8.2, 21.8, 3, -3)}{tick(23.8, 21.8, -3, -3)}
        <circle cx={16} cy={16} r={1.4} fill={color} />
      </g>
    </svg>
  );
}

/* =====================================================================
   SITREP — field visual report: camera marker with a lens.
   ===================================================================== */
export function SitrepGlyph({ color = "#06B6D4", size = 18 }: { color?: string; size?: number }) {
  const g = useGid("sr");
  return (
    <svg width={size} height={size} viewBox="0 0 32 32">
      <defs><Shadow id={`${g}s`} /></defs>
      <g filter={`url(#${g}s)`}>
        <path d="M12.6 8 l1.6 -2.4 h3.6 L19.4 8 Z" fill={color} stroke={KEY} strokeWidth={1} strokeLinejoin="round" />
        <rect x={6} y={8} width={20} height={16} rx={2.2} fill={color} stroke={KEY} strokeWidth={KW} />
        <circle cx={16} cy={16.4} r={4} fill="none" stroke={KEY} strokeWidth={1.5} />
        <circle cx={16} cy={16.4} r={1.5} fill={KEY} />
        <circle cx={21.6} cy={11.4} r={0.9} fill={KEY} opacity={0.9} />
      </g>
    </svg>
  );
}

/* =====================================================================
   FOE C-UAS — hostile EW / jammer: red token + ✕, dashed intel ring.
   ===================================================================== */
export function FoeCuasGlyph({ color = NATO.hostile, size = 24 }: { color?: string; size?: number }) {
  const g = useGid("fcu");
  return (
    <svg width={size} height={size} viewBox="0 0 32 32">
      <defs><Shadow id={`${g}s`} /></defs>
      <circle cx={16} cy={16} r={13.4} fill="none" stroke={color} strokeWidth={1.5} strokeDasharray="3 2.4" />
      <g filter={`url(#${g}s)`}>
        <rect x={8} y={8} width={16} height={16} rx={2.4} fill={color} stroke={KEY} strokeWidth={KW} />
        <path d="M12 12 L20 20 M20 12 L12 20" stroke={KEY} strokeWidth={1.8} strokeLinecap="round" />
      </g>
    </svg>
  );
}

/* =====================================================================
   NATO / APP-6 AFFILIATION FRAMES — friend = rectangle, hostile = diamond.
   Outline-only toolbar icons (inherit currentColor).
   ===================================================================== */
export function NatoFriendIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" style={{ display: "block" }}>
      <rect x={3} y={6.5} width={18} height={11} rx={1} />
    </svg>
  );
}

export function NatoHostileIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" style={{ display: "block" }}>
      <path d="M12 2.5 L21.5 12 L12 21.5 L2.5 12 Z" />
    </svg>
  );
}

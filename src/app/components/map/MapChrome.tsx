/**
 * MapChrome — bottom control strip + left vertical scale.
 *
 *   • Left edge:   vertical distance scale (2 km).
 *   • Left pill:   compass (needle + "23° NE", click = reset north) · legend.
 *   • Right pill:  2D / 3D toggle.
 *
 * The Legend button opens a fully-categorised key of every map element.
 * Pills share the bottom-toolbar height (one strip) and use 4px radius.
 */
import React, { useState } from "react";

const FG = "'Figtree', sans-serif";
const H = 56;     // strip height — matches the bottom toolbar
const CTRL = 40;  // inner control height

const card: React.CSSProperties = {
  backgroundColor: "var(--card)",
  boxShadow: "0 4px 24px rgba(0,0,0,0.18), 0 0 0 1px rgba(0,0,0,0.08)",
  borderRadius: 4,
};

/* ── Categorised legend — every element that renders on the map ── */
export type Glyph = "tri" | "ring" | "sq" | "dia" | "diaDash" | "area" | "hatch" | "dot" | "dash" | "dashBox" | "circDash" | "sector" | "gcs" | "foeCuas";
export interface LItem { label: string; color: string; glyph: Glyph; desc?: string }
export const LEGEND_CATS: { title: string; items: LItem[] }[] = [
  { title: "Air tracks", items: [
    { label: "Friendly UAS", color: "#10b981", glyph: "tri" },
    { label: "Hostile UAS", color: "#dc2626", glyph: "tri" },
    { label: "Unknown UAS", color: "#f59e0b", glyph: "tri" },
    { label: "Flight path", color: "#10b981", glyph: "dash" },
  ]},
  { title: "Friendly assets", items: [
    { label: "Counter-UAS", color: "#bf00ff", glyph: "ring" },
    { label: "Sensor (RADAR / RF / EO-IR)", color: "#0ea5e9", glyph: "sq" },
    { label: "Sensor coverage", color: "#0ea5e9", glyph: "circDash" },
    { label: "Ground Control Station", color: "#10b981", glyph: "gcs" },
  ]},
  { title: "Foe assets (intel-driven)", items: [
    { label: "Foe C-UAS", color: "#dc2626", glyph: "foeCuas" },
    { label: "Foe GCS", color: "#dc2626", glyph: "gcs" },
    { label: "Foe sensor", color: "#dc2626", glyph: "sq" },
    { label: "EM / engagement coverage", color: "#bf00ff", glyph: "sector" },
  ]},
  { title: "Protected sites", items: [
    { label: "Vulnerable Point (VP)", color: "#dc2626", glyph: "dia" },
    { label: "Vulnerable Area (VA)", color: "#f97316", glyph: "area" },
  ]},
  { title: "Foe sites", items: [
    { label: "Foe VP", color: "#dc2626", glyph: "diaDash" },
    { label: "Foe VA", color: "#dc2626", glyph: "hatch" },
  ]},
  { title: "Intel & reference", items: [
    { label: "Visual SITREP", color: "#06b6d4", glyph: "dot" },
    { label: "International Border", color: "#64748b", glyph: "dash" },
    { label: "Jurisdiction zone", color: "#f59e0b", glyph: "dashBox" },
  ]},
];

const CARDINALS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
const cardinalOf = (b: number) => CARDINALS[Math.round((((b % 360) + 360) % 360) / 45) % 8];

export function MapChrome({ view: viewProp, onViewChange }: { view?: "2D" | "3D"; onViewChange?: (v: "2D" | "3D") => void } = {}) {
  const [viewLocal, setViewLocal] = useState<"2D" | "3D">("2D");
  const view = viewProp ?? viewLocal;
  const setView = (v: "2D" | "3D") => { setViewLocal(v); onViewChange?.(v); };
  const [bearing, setBearing] = useState(23);

  return (
    <>
      {/* ── LEFT EDGE: graduated vertical distance scale (0–5 KM) ── */}
      <div style={{ position: "absolute", left: 16, top: "50%", transform: "translateY(-50%)", height: "min(74vh, 680px)", zIndex: 14, pointerEvents: "none", fontFamily: FG }}>
        <div style={{ position: "relative", height: "100%", width: 64 }}>
          {/* vertical line */}
          <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 2, background: "#fff", boxShadow: "0 0 3px rgba(0,0,0,0.7)" }} />
          {/* ticks: 0.2 KM steps (0–5), major label every 1 KM */}
          {Array.from({ length: 26 }, (_, i) => {
            const frac = i / 25;            // 0 at the bottom → 1 at the top
            const major = i % 5 === 0;      // every 1 KM
            const km = i / 5;
            return (
              <div key={i} style={{ position: "absolute", left: 0, bottom: `${frac * 100}%`, transform: "translateY(50%)", display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ width: major ? 14 : 7, height: 2, background: "#fff", boxShadow: "0 0 2px rgba(0,0,0,0.6)" }} />
                {major && (
                  <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: 0.6, color: "#fff", textShadow: "0 1px 3px rgba(0,0,0,0.85)", fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>
                    {km} KM
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* ── BOTTOM-LEFT: Compass and 2D/3D as two separate widgets ── */}
      <div style={{ position: "absolute", left: 12, bottom: "var(--space-6, 24px)", zIndex: 14, pointerEvents: "auto", fontFamily: FG, display: "flex", alignItems: "center", gap: 8 }}>
        {/* compass widget */}
        <div style={{ ...card, height: H, display: "flex", alignItems: "center", padding: "0 10px" }}>
          <button title="Reset bearing to North" onClick={() => setBearing(0)}
            style={{ display: "flex", alignItems: "center", gap: 8, height: CTRL, padding: 0, border: "none", borderRadius: 4, background: "transparent", cursor: "pointer" }}>
            {/* minimalist compass — black dial, red north needle for contrast */}
            <svg width={40} height={40} viewBox="0 0 40 40" style={{ flexShrink: 0 }}>
              <circle cx={20} cy={20} r={17} fill="#101828" stroke="#344054" strokeWidth={1.2} />
              <g transform={`rotate(${-bearing} 20 20)`} style={{ transition: "transform 360ms cubic-bezier(0.4,0,0.2,1)" }}>
                {/* north half (red) + south half (light) = a clean compass needle */}
                <path d="M 20 11 L 23 20 L 17 20 Z" fill="#F04438" />
                <path d="M 20 29 L 23 20 L 17 20 Z" fill="#98A2B3" />
                <circle cx={20} cy={20} r={2} fill="#fff" stroke="#101828" strokeWidth={0.8} />
              </g>
            </svg>
            <span style={{ fontSize: 14, fontWeight: 800, color: "#0F172A", fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>
              {bearing}° {cardinalOf(bearing)}
            </span>
          </button>
        </div>

        {/* 2D/3D toggle — single segmented unit */}
        <div style={{ ...card, height: H, display: "flex", alignItems: "center", padding: "0 8px" }}>
          <div style={{ display: "flex", flexShrink: 0, border: "1px solid #D0D5DD", borderRadius: 6, overflow: "hidden" }}>
            {(["3D", "2D"] as const).map((v, i) => {
              const active = view === v;
              return (
                <button key={v} onClick={() => setView(v)}
                  style={{ width: 40, height: 32, boxSizing: "border-box", border: "none", borderLeft: i === 0 ? "none" : "1px solid #D0D5DD", background: active ? "var(--primary, #6172F3)" : "transparent", color: active ? "#fff" : "#475467", fontFamily: FG, fontSize: 12, fontWeight: 800, cursor: "pointer" }}>{v}</button>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
}

function Sep() { return <span style={{ width: 1, height: 30, background: "#D0D5DD", flexShrink: 0, margin: "0 2px" }} />; }

/* ── Legend glyph renderer ── */
export function LGlyph({ color, glyph }: { color: string; glyph: Glyph }) {
  switch (glyph) {
    case "tri":   return <svg width={12} height={12} viewBox="0 0 12 12"><path d="M6 1 L11 11 L1 11 Z" fill={color} /></svg>;
    case "ring":  return <span style={{ width: 11, height: 11, borderRadius: "50%", border: `2px solid ${color}`, display: "block" }} />;
    case "sq":    return <span style={{ width: 10, height: 10, borderRadius: 2, background: color, display: "block" }} />;
    case "dia":   return <svg width={12} height={12} viewBox="0 0 12 12"><path d="M6 1 L11 6 L6 11 L1 6 Z" fill={color} /></svg>;
    case "diaDash": return <svg width={12} height={12} viewBox="0 0 12 12"><path d="M6 1 L11 6 L6 11 L1 6 Z" fill="none" stroke={color} strokeWidth={1.4} strokeDasharray="2 1.5" /></svg>;
    case "area":  return <span style={{ width: 13, height: 9, borderRadius: 2, background: `${color}33`, border: `1.5px solid ${color}`, display: "block" }} />;
    case "hatch": return <svg width={13} height={9}><rect width={13} height={9} rx={1.5} fill={`${color}22`} stroke={color} strokeWidth={1} strokeDasharray="2 1.5" /></svg>;
    case "dot":   return <span style={{ width: 9, height: 9, borderRadius: "50%", background: color, boxShadow: `0 0 0 3px ${color}33`, display: "block" }} />;
    case "dash":  return <span style={{ width: 13, height: 0, borderTop: `2px dashed ${color}`, display: "block" }} />;
    case "dashBox": return <span style={{ width: 12, height: 9, borderRadius: 2, border: `1.5px dashed ${color}`, display: "block" }} />;
    case "circDash": return <span style={{ width: 12, height: 12, borderRadius: "50%", border: `1.5px dashed ${color}`, display: "block" }} />;
    case "sector": return <svg width={13} height={13} viewBox="0 0 13 13"><path d="M6.5 6.5 L2 1 A8 8 0 0 1 11 1 Z" fill={`${color}40`} stroke={color} strokeWidth={1} /></svg>;
    case "gcs":   return <svg width={13} height={13} viewBox="0 0 13 13" fill="none" stroke={color} strokeWidth={1.4} strokeLinecap="round"><path d="M2 11 h9 M6.5 11 V6 M6.5 6 l-2.5-3 M6.5 6 l2.5-3" /></svg>;
    case "foeCuas": return <svg width={12} height={12} viewBox="0 0 12 12"><rect x={1} y={1} width={10} height={10} rx={1} fill="none" stroke={color} strokeWidth={1.4} strokeDasharray="2 1.5" /><path d="M3.5 3.5 L8.5 8.5 M8.5 3.5 L3.5 8.5" stroke={color} strokeWidth={1.2} /></svg>;
    default:      return <span style={{ width: 8, height: 8, borderRadius: "50%", background: color, display: "block" }} />;
  }
}

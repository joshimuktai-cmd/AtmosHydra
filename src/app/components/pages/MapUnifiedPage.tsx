/**
 * MapUnifiedPage — a consolidated variant of the Map module where all
 * previously floating widgets (Legend, Compass, Layers/Presets, Timeline,
 * Decision Panel, Mission Panel, and the floating decision labels/numbers)
 * collapse into a single unified bottom control bar.
 *
 * The map canvas itself stays clean — only one dock at the bottom and the
 * top app-bar pill remain.
 */

import React, { useState, useCallback } from "react";
import { MapPin, Search, Bell } from "lucide-react";
import {
  UnifiedMapControlBar,
  DEFAULT_LAYER_TOGGLES,
  DEFAULT_ENTITY_COUNTS,
  type CameraTool,
  type LayerToggles,
} from "../map/UnifiedMapControlBar";
import { MapPhaseDecisionPanel } from "../map/MapPhaseDecisionPanel";

const FG = "'Figtree', sans-serif";

export function MapUnifiedPage() {
  const [timeMode, setTimeMode] = useState<"Live" | "Replay">("Live");
  const [layerToggles, setLayerToggles] = useState<LayerToggles>(DEFAULT_LAYER_TOGGLES);
  const [activePreset, setActivePreset] = useState<string | null>(null);
  const [activeCameraTool, setActiveCameraTool] = useState<CameraTool>("pan");
  const [highlightedEntity, setHighlightedEntity] = useState<string | null>(null);

  const onToggleLayer = useCallback((id: string) => {
    setLayerToggles((prev) => ({ ...prev, [id]: !prev[id] }));
    setActivePreset(null);
  }, []);

  const onApplyPreset = useCallback((label: string, toggles: LayerToggles) => {
    setLayerToggles((prev) => ({ ...prev, ...toggles }));
    setActivePreset(label);
  }, []);

  return (
    <div
      className="relative flex flex-col h-full w-full overflow-hidden"
      style={{ fontFamily: FG, backgroundColor: "var(--map-canvas-bg, #0c1117)" }}
    >
      {/* ==========================
          TOP APP BAR — pill w/ search + place + bell
         ========================== */}
      <UnifiedTopBar />

      {/* ==========================
          MAP CANVAS
         ========================== */}
      <div className="relative flex-1 overflow-hidden">
        {/* Satellite tiled basemap */}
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
        {/* Dark overlay for contrast */}
        <div className="absolute inset-0 pointer-events-none" style={{ backgroundColor: "rgba(0,0,0,0.62)", zIndex: 1 }} />

        {/* Demo overlays — concentric rings + grid */}
        <MapDemoOverlays highlighted={highlightedEntity} onSelect={setHighlightedEntity} />

        {/* Centre reticle */}
        <div className="absolute pointer-events-none" style={{ top: "50%", left: "50%", transform: "translate(-50%, -50%)", zIndex: 3 }}>
          <svg width="48" height="48" viewBox="0 0 48 48">
            <line x1="24" y1="0" x2="24" y2="16" stroke="white" strokeWidth="1" opacity="0.18" />
            <line x1="24" y1="32" x2="24" y2="48" stroke="white" strokeWidth="1" opacity="0.18" />
            <line x1="0" y1="24" x2="16" y2="24" stroke="white" strokeWidth="1" opacity="0.18" />
            <line x1="32" y1="24" x2="48" y2="24" stroke="white" strokeWidth="1" opacity="0.18" />
            <circle cx="24" cy="24" r="2" fill="white" opacity="0.12" />
          </svg>
        </div>

        {/* Phase + Decision panel (right-docked) */}
        <MapPhaseDecisionPanel />

        {/* Bottom gradient mask for dock contrast */}
        <div
          className="absolute bottom-0 left-0 right-0 pointer-events-none"
          style={{
            height: 240,
            background: "linear-gradient(to bottom, rgba(0,0,0,0) 0%, rgba(0,0,0,0.55) 100%)",
            zIndex: 4,
          }}
        />

        {/* ==========================
            THE UNIFIED CONTROL BAR
           ========================== */}
        <UnifiedMapControlBar
          timeMode={timeMode}
          onTimeModeChange={setTimeMode}
          layerToggles={layerToggles}
          onToggleLayer={onToggleLayer}
          onApplyPreset={onApplyPreset}
          activePreset={activePreset}
          activeCameraTool={activeCameraTool}
          onSelectCameraTool={setActiveCameraTool}
          entityCounts={DEFAULT_ENTITY_COUNTS}
          pendingDecisions={3}
          activeMissions={4}
          highlightedEntityLabel={highlightedEntity}
        />
      </div>
    </div>
  );
}

/* =========================================================================
   TOP APP BAR
   ========================================================================= */
function UnifiedTopBar() {
  return (
    <div
      className="flex items-center"
      style={{
        height: 56,
        padding: "0 var(--space-4)",
        borderBottom: "1px solid var(--border)",
        backgroundColor: "var(--card)",
        gap: "var(--space-3)",
        flexShrink: 0,
      }}
    >
      <span style={{ fontSize: 14, fontWeight: 700, color: "var(--foreground)", fontFamily: FG, letterSpacing: "0.01em" }}>
        Map <span style={{ color: "var(--muted-foreground)", fontWeight: 500 }}>· Unified Bar</span>
      </span>
      <span
        style={{
          fontSize: 12, fontWeight: 700, padding: "4px 8px", borderRadius: 4,
          backgroundColor: "color-mix(in srgb, #6172F3 10%, transparent)",
          color: "#6172F3", fontFamily: FG, letterSpacing: "0.06em", textTransform: "uppercase",
        }}
      >
        Preview
      </span>
      <div style={{ flex: 1 }} />

      <div
        className="flex items-center"
        style={{
          height: 36, padding: "0 12px", borderRadius: 999,
          border: "1px solid var(--border)", backgroundColor: "var(--card)",
          gap: 8, minWidth: 240,
        }}
      >
        <Search style={{ width: 14, height: 14, color: "var(--muted-foreground)" }} />
        <span style={{ fontSize: 12, color: "var(--muted-foreground)", fontFamily: FG }}>
          Search threats, missions, assets…
        </span>
      </div>

      <button
        className="flex items-center"
        style={{
          height: 36, padding: "0 12px", borderRadius: 999,
          border: "1px solid var(--border)", backgroundColor: "var(--card)",
          gap: 8, cursor: "pointer",
        }}
      >
        <MapPin style={{ width: 14, height: 14, color: "var(--muted-foreground)" }} />
        <span style={{ fontSize: 12, fontWeight: 600, color: "var(--foreground)", fontFamily: FG }}>Jalandhar</span>
      </button>

      <button
        aria-label="Notifications"
        style={{
          width: 36, height: 36, borderRadius: 999,
          border: "1px solid var(--border)", backgroundColor: "var(--card)",
          cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
          color: "var(--foreground)",
        }}
      >
        <Bell style={{ width: 14, height: 14 }} />
      </button>
    </div>
  );
}

/* =========================================================================
   DEMO OVERLAYS — lightweight SVG representation of the theatre
   ========================================================================= */
function MapDemoOverlays({
  highlighted, onSelect,
}: {
  highlighted: string | null;
  onSelect: (id: string | null) => void;
}) {
  const threats = [
    { id: "T-2319", x: 38, y: 42, label: "T‑2319", type: "hostile", alt: "280m" },
    { id: "T-2321", x: 58, y: 55, label: "T‑2321", type: "unknown", alt: "180m" },
    { id: "T-2323", x: 66, y: 34, label: "T‑2323", type: "hostile", alt: "340m" },
    { id: "T-2326", x: 22, y: 58, label: "T‑2326", type: "neutral", alt: "95m" },
  ];

  const assets = [
    { id: "A-CD01", x: 48, y: 48, label: "CD‑01", type: "counter" },
    { id: "A-ID07", x: 52, y: 38, label: "ID‑07", type: "interceptor" },
    { id: "A-CD02", x: 30, y: 48, label: "CD‑02", type: "counter" },
  ];

  const threatColor = (t: string) =>
    t === "hostile" ? "#F04438" :
    t === "unknown" ? "#F79009" :
    t === "neutral" ? "#17B26A" : "#667085";

  return (
    <div className="absolute inset-0" style={{ zIndex: 2 }}>
      <svg className="absolute inset-0" width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
        {/* Grid lines */}
        {Array.from({ length: 10 }).map((_, i) => (
          <line key={`v${i}`} x1={i * 10} y1={0} x2={i * 10} y2={100} stroke="rgba(255,255,255,0.05)" strokeWidth="0.1" />
        ))}
        {Array.from({ length: 10 }).map((_, i) => (
          <line key={`h${i}`} y1={i * 10} x1={0} y2={i * 10} x2={100} stroke="rgba(255,255,255,0.05)" strokeWidth="0.1" />
        ))}
        {/* Coverage ring */}
        <circle cx="50" cy="50" r="30" fill="none" stroke="rgba(23,178,106,0.35)" strokeWidth="0.15" strokeDasharray="0.5 0.6" />
        <circle cx="50" cy="50" r="18" fill="none" stroke="rgba(97,114,243,0.5)" strokeWidth="0.2" strokeDasharray="0.6 0.4" />
      </svg>

      {/* Asset markers */}
      {assets.map((a) => {
        const isHi = highlighted === a.id;
        return (
          <Marker key={a.id} x={a.x} y={a.y} label={a.label} color={a.type === "counter" ? "#06AED4" : "#7A5AF8"} highlighted={isHi} square onClick={() => onSelect(isHi ? null : a.id)} />
        );
      })}

      {/* Threat markers */}
      {threats.map((t) => {
        const isHi = highlighted === t.id;
        return (
          <Marker key={t.id} x={t.x} y={t.y} label={`${t.label} · ${t.alt}`} color={threatColor(t.type)} highlighted={isHi} onClick={() => onSelect(isHi ? null : t.id)} />
        );
      })}
    </div>
  );
}

function Marker({
  x, y, label, color, highlighted, square, onClick,
}: {
  x: number;
  y: number;
  label: string;
  color: string;
  highlighted?: boolean;
  square?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      style={{
        position: "absolute",
        left: `${x}%`,
        top: `${y}%`,
        transform: "translate(-50%, -50%)",
        display: "flex", flexDirection: "column", alignItems: "center",
        gap: 4,
        border: "none", backgroundColor: "transparent", cursor: "pointer",
        padding: 0,
      }}
    >
      <div
        style={{
          width: highlighted ? 18 : 12,
          height: highlighted ? 18 : 12,
          borderRadius: square ? 3 : 999,
          backgroundColor: color,
          boxShadow: highlighted
            ? `0 0 0 6px ${color}33, 0 0 0 1px rgba(255,255,255,0.6)`
            : `0 0 0 3px ${color}33`,
          transition: "all 140ms ease",
        }}
      />
      <span
        style={{
          fontSize: 12, fontWeight: 700, fontFamily: FG,
          color: "#fff", whiteSpace: "nowrap",
          textShadow: "0 0 4px rgba(0,0,0,0.85)",
          padding: "0px 8px", borderRadius: 3,
          backgroundColor: "rgba(0,0,0,0.35)",
          border: "1px solid rgba(255,255,255,0.08)",
        }}
      >
        {label}
      </span>
    </button>
  );
}

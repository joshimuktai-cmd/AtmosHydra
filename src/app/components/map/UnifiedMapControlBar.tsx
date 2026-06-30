/**
 * UnifiedMapControlBar — a single, tight dock at the bottom of the map.
 *
 * One card, three stacked regions:
 *   1. Expanded panel (renders only when a tab is active — appears inline)
 *   2. Status stripe — live/time/theatre + phase counts, always visible
 *   3. Main row — compass rose (fixed left) + icon-only toolbar (right)
 *
 * Every widget (Legend, Layers, Timeline, Missions, Decision, View) is an
 * icon-only button like the original map toolbar. View contains all
 * camera/zoom/rotate controls in a popover so they don't take up bar width.
 */

import React, { useState, useEffect, useCallback } from "react";
import {
  Compass, Layers, Clock, Target, Activity, Info, Video,
  Hand, ZoomIn, ZoomOut, Maximize, RotateCcw, RotateCw, Box, Crosshair, Focus, Shrink,
  Play, Pause, SkipBack, SkipForward, Search, ChevronRight, X,
  AlertTriangle, Shield, MapPin, BrainCircuit, CheckCircle2,
} from "lucide-react";

const FG = "'Figtree', sans-serif";

/* =========================================================================
   TYPES + STATIC DATA
   ========================================================================= */
export type UnifiedTab =
  | null
  | "legend"
  | "layers"
  | "timeline"
  | "decision"
  | "missions"
  | "view";

export type CameraTool =
  | "pan" | "zoomIn" | "zoomOut" | "reset"
  | "northUp" | "rotateLeft" | "rotateRight" | "toggle2d3d"
  | "recenterTheatre" | "focusSelection" | "fitActiveThreats";

export type LayerToggles = Record<string, boolean>;

export type EntityCount = {
  type: string;
  label: string;
  count: number;
  color: string;
};

const MAP_TOGGLE_GROUPS = [
  {
    label: "Phases",
    items: [
      { id: "radar", label: "Observations" },
      { id: "rf", label: "Traces" },
      { id: "intel", label: "Intels" },
      { id: "threats", label: "Threats" },
    ],
  },
  {
    label: "Assets",
    items: [
      { id: "missions", label: "Counter-Drone Assets" },
      { id: "emLobes", label: "Defender Drones" },
      { id: "paths", label: "Mission Assets" },
    ],
  },
  {
    label: "Adversary Systems",
    items: [
      { id: "forecast", label: "Hostile Drones" },
      { id: "lostClosed", label: "Unknown Air Systems" },
      { id: "grid", label: "Neutralised Drones" },
    ],
  },
  {
    label: "Operational Overlays",
    items: [
      { id: "emCoverage", label: "EM Coverage" },
      { id: "engagementZones", label: "Engagement Zones" },
      { id: "jurisdiction", label: "Jurisdiction Zones" },
      { id: "labels", label: "Labels" },
    ],
  },
];

const MAP_TOGGLES_FLAT = MAP_TOGGLE_GROUPS.flatMap((g) => g.items);

const LAYER_PRESETS: {
  label: string;
  description: string;
  toggles: LayerToggles;
}[] = [
  {
    label: "Full RUAP",
    description: "All layers enabled",
    toggles: Object.fromEntries(MAP_TOGGLES_FLAT.map((t) => [t.id, true])),
  },
  {
    label: "Threat Focus",
    description: "Threats, hostile, EM, engagement",
    toggles: { threats: true, emCoverage: true, forecast: true, engagementZones: true },
  },
  {
    label: "Mission Control",
    description: "Missions, assets, threat linkage",
    toggles: { threats: true, missions: true, emLobes: true, paths: true, emCoverage: true },
  },
  {
    label: "Intel Review",
    description: "Observations, traces, intels",
    toggles: { radar: true, rf: true, intel: true },
  },
];

/* =========================================================================
   PRIMARY COMPONENT — SINGLE TIGHT WIDGET
   ========================================================================= */
export interface UnifiedMapControlBarProps {
  timeMode: "Live" | "Replay";
  onTimeModeChange: (m: "Live" | "Replay") => void;
  layerToggles: LayerToggles;
  onToggleLayer: (id: string) => void;
  onApplyPreset: (label: string, toggles: LayerToggles) => void;
  activePreset: string | null;
  activeCameraTool: CameraTool;
  onSelectCameraTool: (t: CameraTool) => void;
  entityCounts: EntityCount[];
  pendingDecisions: number;
  activeMissions: number;
  highlightedEntityLabel?: string | null;
  heading?: number;
}

export function UnifiedMapControlBar(props: UnifiedMapControlBarProps) {
  const [active, setActive] = useState<UnifiedTab>(null);

  const toggle = useCallback((tab: UnifiedTab) => {
    setActive((prev) => (prev === tab ? null : tab));
  }, []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape" && active) setActive(null);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [active]);

  return (
    <div
      className="absolute left-1/2 pointer-events-auto"
      style={{
        bottom: "var(--space-3)",
        transform: "translateX(-50%)",
        zIndex: 20,
        width: "min(1060px, calc(100% - 24px))",
        fontFamily: FG,
      }}
    >
      <div
        role="toolbar"
        aria-label="Unified Map Control Bar"
        style={{
          backgroundColor: "var(--card)",
          borderRadius: 12,
          border: "1px solid var(--border)",
          boxShadow: "0 12px 32px rgba(0,0,0,0.16), 0 0 0 1px rgba(0,0,0,0.04)",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Expanded panel (when a tab is active) — slides from the top of the widget */}
        {active && (
          <div
            style={{
              borderBottom: "1px solid var(--border)",
              animation: "unifiedSlideDown 200ms ease",
              maxHeight: "calc(100vh - 220px)",
              overflowY: "auto",
            }}
          >
            {active === "legend" && <LegendSection onClose={() => setActive(null)} />}
            {active === "view" && (
              <ViewSection
                activeTool={props.activeCameraTool}
                onSelect={props.onSelectCameraTool}
                hasHighlight={!!props.highlightedEntityLabel}
                onClose={() => setActive(null)}
              />
            )}
            {active === "layers" && (
              <LayersSection
                toggles={props.layerToggles}
                onToggle={props.onToggleLayer}
                activePreset={props.activePreset}
                onApplyPreset={props.onApplyPreset}
                onClose={() => setActive(null)}
              />
            )}
            {active === "timeline" && (
              <TimelineSection
                mode={props.timeMode}
                onModeChange={props.onTimeModeChange}
                onClose={() => setActive(null)}
              />
            )}
            {active === "decision" && (
              <DecisionSection
                counts={props.entityCounts}
                pendingDecisions={props.pendingDecisions}
                onClose={() => setActive(null)}
              />
            )}
            {active === "missions" && (
              <MissionsSection
                activeMissions={props.activeMissions}
                onClose={() => setActive(null)}
              />
            )}
          </div>
        )}

        {/* STATUS STRIPE — tight, persistent */}
        <StatusStrip
          timeMode={props.timeMode}
          onTimeModeChange={props.onTimeModeChange}
          counts={props.entityCounts}
          activeMissions={props.activeMissions}
          pendingDecisions={props.pendingDecisions}
        />

        {/* MAIN ROW — compass (left) + icon toolbar (right) */}
        <div
          className="flex items-center"
          style={{
            borderTop: "1px solid var(--border)",
            padding: "8px 12px 8px 12px",
            gap: 12,
          }}
        >
          <CompassMini heading={props.heading ?? 0} />

          <ToolDivider />

          <div className="flex items-center" style={{ gap: 4, flex: 1 }}>
            <IconTool
              icon={Video}
              label="View"
              active={active === "view"}
              onClick={() => toggle("view")}
            />
            <IconTool
              icon={Info}
              label="Legend"
              active={active === "legend"}
              onClick={() => toggle("legend")}
            />
            <IconTool
              icon={Layers}
              label="Layers"
              active={active === "layers"}
              onClick={() => toggle("layers")}
            />
            <IconTool
              icon={Clock}
              label="Timeline"
              active={active === "timeline"}
              onClick={() => toggle("timeline")}
              accent={props.timeMode === "Live" ? "#17B26A" : "#6172F3"}
            />
            <IconTool
              icon={Target}
              label="Missions"
              active={active === "missions"}
              onClick={() => toggle("missions")}
            />
            <IconTool
              icon={Activity}
              label="Decision"
              active={active === "decision"}
              onClick={() => toggle("decision")}
              badge={props.pendingDecisions}
            />
          </div>
        </div>
      </div>

      <style>{`
        @keyframes unifiedSlideDown {
          from { opacity: 0; transform: translateY(-8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes unifiedPulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.45; }
        }
      `}</style>
    </div>
  );
}

/* =========================================================================
   MINI COMPASS — tight, persistent on the left of main row
   ========================================================================= */
function CompassMini({ heading }: { heading: number }) {
  const rotate = -heading;
  const headingText = String(Math.round(((heading % 360) + 360) % 360)).padStart(3, "0");
  return (
    <div
      className="flex items-center"
      style={{
        flexShrink: 0,
        gap: 8,
        padding: "0 4px",
        height: 52,
      }}
    >
      <div
        style={{
          width: 44, height: 44, borderRadius: 999,
          background: "radial-gradient(circle at 50% 50%, color-mix(in srgb, #6172F3 14%, var(--card)), var(--card))",
          border: "1px solid var(--border)",
          position: "relative", flexShrink: 0,
        }}
      >
        <svg
          width="44" height="44" viewBox="0 0 44 44"
          style={{ display: "block", transform: `rotate(${rotate}deg)`, transition: "transform 260ms ease" }}
        >
          {/* Cardinal ticks */}
          {Array.from({ length: 12 }).map((_, i) => {
            const angle = (i * 30 * Math.PI) / 180;
            const isCardinal = i % 3 === 0;
            const inner = isCardinal ? 13 : 16;
            const outer = 19;
            const x1 = 22 + Math.sin(angle) * inner;
            const y1 = 22 - Math.cos(angle) * inner;
            const x2 = 22 + Math.sin(angle) * outer;
            const y2 = 22 - Math.cos(angle) * outer;
            return (
              <line
                key={i}
                x1={x1} y1={y1} x2={x2} y2={y2}
                stroke={i === 0 ? "#F04438" : "var(--muted-foreground)"}
                strokeOpacity={i === 0 ? 1 : isCardinal ? 0.6 : 0.35}
                strokeWidth={isCardinal ? 1.4 : 0.8}
              />
            );
          })}
          {/* N letter */}
          <g transform={`rotate(${-rotate} 22 22)`} style={{ transition: "transform 260ms ease" }}>
            <text
              x="22" y="8"
              textAnchor="middle"
              style={{ fontSize: 8, fontWeight: 800, fontFamily: FG, fill: "#F04438" }}
            >
              N
            </text>
          </g>
        </svg>
        <svg
          width="44" height="44" viewBox="0 0 44 44"
          style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
        >
          <polygon points="22,10 19,22 22,20 25,22" fill="#F04438" />
          <polygon points="22,34 19,22 22,24 25,22" fill="#667085" />
          <circle cx="22" cy="22" r="2" fill="var(--foreground)" />
          <circle cx="22" cy="22" r="0.8" fill="var(--card)" />
        </svg>
      </div>
      <div className="flex flex-col" style={{ gap: 0 }}>
        <span
          style={{
            fontSize: 12, fontWeight: 700, fontFamily: FG,
            color: "var(--muted-foreground)",
            letterSpacing: "0.08em", textTransform: "uppercase",
            lineHeight: 1,
          }}
        >
          Heading
        </span>
        <span
          style={{
            fontSize: 14, fontWeight: 800, fontFamily: FG,
            color: "var(--foreground)", fontVariantNumeric: "tabular-nums",
            letterSpacing: "0.02em", lineHeight: 1,
          }}
        >
          {headingText}°
        </span>
      </div>
    </div>
  );
}

/* =========================================================================
   STATUS STRIPE — tight, inline header
   ========================================================================= */
function StatusStrip({
  timeMode, onTimeModeChange, counts, activeMissions, pendingDecisions,
}: {
  timeMode: "Live" | "Replay";
  onTimeModeChange: (m: "Live" | "Replay") => void;
  counts: EntityCount[];
  activeMissions: number;
  pendingDecisions: number;
}) {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(id);
  }, []);
  const timeStr = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;

  return (
    <div
      className="flex items-center"
      style={{
        padding: "8px 16px",
        gap: 16,
        backgroundColor: "color-mix(in srgb, var(--secondary) 45%, var(--card))",
        fontFamily: FG,
        overflowX: "auto",
        minHeight: 40,
      }}
    >
      {/* LIVE / REPLAY toggle */}
      <button
        onClick={() => onTimeModeChange(timeMode === "Live" ? "Replay" : "Live")}
        title="Toggle Live / Replay"
        aria-label={`Currently ${timeMode} mode — click to switch`}
        className="flex items-center"
        style={{
          gap: 8, padding: "4px 12px", borderRadius: 999,
          border: timeMode === "Live"
            ? "1px solid color-mix(in srgb, #17B26A 35%, transparent)"
            : "1px solid color-mix(in srgb, #6172F3 35%, transparent)",
          backgroundColor: timeMode === "Live"
            ? "color-mix(in srgb, #17B26A 12%, transparent)"
            : "color-mix(in srgb, #6172F3 12%, transparent)",
          cursor: "pointer", flexShrink: 0,
          fontFamily: FG, height: 24,
        }}
      >
        <span
          style={{
            width: 7, height: 7, borderRadius: 999,
            backgroundColor: timeMode === "Live" ? "#17B26A" : "#6172F3",
            animation: timeMode === "Live" ? "unifiedPulse 1.6s ease-in-out infinite" : "none",
          }}
        />
        <span
          style={{
            fontSize: 12, fontWeight: 800, fontFamily: FG,
            color: timeMode === "Live" ? "#17B26A" : "#6172F3",
            letterSpacing: "0.08em", textTransform: "uppercase",
          }}
        >
          {timeMode}
        </span>
      </button>

      {/* Time + place */}
      <span style={{ fontSize: 12, fontWeight: 700, color: "var(--foreground)", fontVariantNumeric: "tabular-nums", flexShrink: 0 }}>
        {timeStr}
      </span>
      <span style={{ fontSize: 12, fontWeight: 600, color: "var(--muted-foreground)", flexShrink: 0 }}>
        Jalandhar
      </span>

      <StripDivider />

      {/* Phase counts */}
      <div className="flex items-center" style={{ gap: 16, flex: 1 }}>
        {counts.map((c) => (
          <div key={c.type} className="flex items-center" style={{ gap: 4, flexShrink: 0 }}>
            <span style={{ width: 7, height: 7, borderRadius: 999, backgroundColor: c.color }} />
            <span style={{ fontSize: 12, fontWeight: 700, fontFamily: FG, color: "var(--muted-foreground)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
              {c.label}
            </span>
            <span style={{ fontSize: 12, fontWeight: 800, fontFamily: FG, color: "var(--foreground)", fontVariantNumeric: "tabular-nums" }}>
              {c.count}
            </span>
          </div>
        ))}
      </div>

      <StripDivider />

      <Tiny label="Missions" value={`${activeMissions}`} accent="#6172F3" />
      <Tiny label="Pending" value={`${pendingDecisions}`} accent={pendingDecisions > 0 ? "#F04438" : undefined} />
    </div>
  );
}

function Tiny({ label, value, accent }: { label: string; value: string; accent?: string }) {
  return (
    <div className="flex items-center" style={{ gap: 4, flexShrink: 0 }}>
      <span style={{ fontSize: 12, fontWeight: 700, fontFamily: FG, color: "var(--muted-foreground)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
        {label}
      </span>
      <span style={{ fontSize: 12, fontWeight: 800, fontFamily: FG, color: accent ?? "var(--foreground)", fontVariantNumeric: "tabular-nums" }}>
        {value}
      </span>
    </div>
  );
}

function StripDivider() {
  return <div style={{ width: 1, height: 16, backgroundColor: "var(--border)", flexShrink: 0 }} />;
}

function ToolDivider() {
  return (
    <div
      style={{
        width: 1, height: 36,
        backgroundColor: "var(--border)",
        margin: "0 4px",
        flexShrink: 0,
      }}
    />
  );
}

/* =========================================================================
   ICON TOOL — icon-only toolbar button (like original map)
   ========================================================================= */
function IconTool({
  icon: Icon, label, active, onClick, badge, accent,
}: {
  icon: React.ElementType;
  label: string;
  active?: boolean;
  onClick: () => void;
  badge?: number;
  accent?: string;
}) {
  return (
    <button
      title={label}
      aria-label={label}
      aria-pressed={active}
      onClick={onClick}
      className="relative flex flex-col items-center justify-center"
      style={{
        minWidth: 72, height: 52,
        padding: "4px 12px",
        gap: 4,
        borderRadius: 10,
        border: active ? "1px solid color-mix(in srgb, #6172F3 30%, transparent)" : "1px solid transparent",
        backgroundColor: active ? "color-mix(in srgb, #6172F3 12%, transparent)" : "transparent",
        color: active ? "#6172F3" : "var(--card-foreground)",
        cursor: "pointer",
        transition: "all 140ms ease",
        flex: "0 0 auto",
      }}
      onMouseEnter={(e) => {
        if (!active) e.currentTarget.style.backgroundColor = "var(--secondary)";
      }}
      onMouseLeave={(e) => {
        if (!active) e.currentTarget.style.backgroundColor = "transparent";
      }}
      onFocus={(e) => {
        e.currentTarget.style.outline = "2px solid #6172F3";
        e.currentTarget.style.outlineOffset = "2px";
      }}
      onBlur={(e) => {
        e.currentTarget.style.outline = "none";
      }}
    >
      <Icon style={{ width: 20, height: 20, flexShrink: 0 }} />
      <span
        style={{
          fontSize: 12, fontWeight: 600, fontFamily: FG,
          letterSpacing: "0.01em", lineHeight: 1,
        }}
      >
        {label}
      </span>
      {accent && !active && (
        <span
          style={{
            position: "absolute", top: 6, right: 8,
            width: 7, height: 7, borderRadius: 999,
            backgroundColor: accent,
            boxShadow: "0 0 0 1.5px var(--card)",
            animation: "unifiedPulse 1.6s ease-in-out infinite",
          }}
        />
      )}
      {badge !== undefined && badge > 0 && (
        <span
          style={{
            position: "absolute", top: 4, right: 6,
            minWidth: 16, height: 16, padding: "0 4px", borderRadius: 999,
            backgroundColor: "var(--destructive)",
            color: "var(--destructive-foreground)",
            fontSize: 12, fontWeight: 800, fontFamily: FG,
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: "0 0 0 2px var(--card)",
            lineHeight: 1,
          }}
        >
          {badge > 9 ? "9+" : badge}
        </span>
      )}
    </button>
  );
}

/* =========================================================================
   EXPANDED SECTIONS
   ========================================================================= */
function SectionHeader({
  title, icon: Icon, onClose, subtitle,
}: {
  title: string;
  icon: React.ElementType;
  onClose: () => void;
  subtitle?: string;
}) {
  return (
    <div
      className="flex items-center"
      style={{
        padding: "12px 16px",
        borderBottom: "1px solid var(--border)",
        gap: 8,
      }}
    >
      <Icon style={{ width: 14, height: 14, color: "#6172F3", flexShrink: 0 }} />
      <div className="flex flex-col" style={{ flex: 1, minWidth: 0 }}>
        <span style={{ fontSize: 12, fontWeight: 700, fontFamily: FG, color: "var(--foreground)" }}>
          {title}
        </span>
        {subtitle && (
          <span style={{ fontSize: 12, fontWeight: 500, color: "var(--muted-foreground)", fontFamily: FG, marginTop: 0 }}>
            {subtitle}
          </span>
        )}
      </div>
      <button
        onClick={onClose}
        aria-label="Close"
        style={{
          width: 22, height: 22, borderRadius: 5,
          border: "1px solid var(--border)",
          backgroundColor: "transparent", cursor: "pointer",
          display: "flex", alignItems: "center", justifyContent: "center",
          color: "var(--muted-foreground)",
        }}
        onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = "var(--secondary)"; }}
        onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = "transparent"; }}
      >
        <X style={{ width: 12, height: 12 }} />
      </button>
    </div>
  );
}

/* ---------- VIEW (camera / zoom / rotate) ---------- */
function ViewSection({
  activeTool, onSelect, hasHighlight, onClose,
}: {
  activeTool: CameraTool;
  onSelect: (t: CameraTool) => void;
  hasHighlight: boolean;
  onClose: () => void;
}) {
  const groups: { label: string; tools: { key: CameraTool; icon: React.ElementType; label: string; disabled?: boolean }[] }[] = [
    {
      label: "View",
      tools: [
        { key: "pan", icon: Hand, label: "Pan" },
        { key: "zoomIn", icon: ZoomIn, label: "Zoom In" },
        { key: "zoomOut", icon: ZoomOut, label: "Zoom Out" },
        { key: "reset", icon: Maximize, label: "Reset" },
      ],
    },
    {
      label: "Orientation",
      tools: [
        { key: "northUp", icon: Compass, label: "North Up" },
        { key: "rotateLeft", icon: RotateCcw, label: "Rotate L" },
        { key: "rotateRight", icon: RotateCw, label: "Rotate R" },
        { key: "toggle2d3d", icon: Box, label: "2D / 3D" },
      ],
    },
    {
      label: "Focus",
      tools: [
        { key: "recenterTheatre", icon: Crosshair, label: "Recenter" },
        { key: "focusSelection", icon: Focus, label: "Selection", disabled: !hasHighlight },
        { key: "fitActiveThreats", icon: Shrink, label: "Fit Threats" },
      ],
    },
  ];

  return (
    <div>
      <SectionHeader title="View & Camera" subtitle="Pan, zoom, rotate, recenter" icon={Video} onClose={onClose} />
      <div style={{ padding: 16, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
        {groups.map((g) => (
          <div key={g.label}>
            <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--muted-foreground)", fontFamily: FG, marginBottom: 8 }}>
              {g.label}
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 4 }}>
              {g.tools.map((t) => {
                const isActive = activeTool === t.key;
                const Icon = t.icon;
                return (
                  <button
                    key={t.key}
                    disabled={t.disabled}
                    onClick={() => !t.disabled && onSelect(t.key)}
                    className="flex items-center"
                    style={{
                      gap: 8, padding: "8px 8px", borderRadius: 6,
                      border: isActive ? "1px solid color-mix(in srgb, #6172F3 30%, transparent)" : "1px solid var(--border)",
                      backgroundColor: isActive ? "color-mix(in srgb, #6172F3 10%, transparent)" : "var(--card)",
                      cursor: t.disabled ? "not-allowed" : "pointer",
                      opacity: t.disabled ? 0.4 : 1,
                      color: isActive ? "#6172F3" : "var(--foreground)",
                      fontFamily: FG,
                      transition: "all 140ms ease",
                    }}
                    onMouseEnter={(e) => { if (!isActive && !t.disabled) e.currentTarget.style.backgroundColor = "var(--secondary)"; }}
                    onMouseLeave={(e) => { if (!isActive && !t.disabled) e.currentTarget.style.backgroundColor = "var(--card)"; }}
                  >
                    <Icon style={{ width: 13, height: 13 }} />
                    <span style={{ fontSize: 12, fontWeight: 600, fontFamily: FG }}>{t.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- LEGEND ---------- */
/** Drone marker icon: upward triangle (site/target style). */
function DroneTriangle({ color, size = 18 }: { color: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 14 14" style={{ flexShrink: 0 }}>
      <polygon
        points="7,1.5 12.6,11.5 1.4,11.5"
        fill={`${color}22`}
        stroke={color}
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <circle cx="7" cy="7.5" r="1.2" fill={color} />
    </svg>
  );
}

function LegendSection({ onClose }: { onClose: () => void }) {
  const items: { kind: "dot" | "drone"; color: string; label: string; sub?: string }[] = [
    { kind: "dot",   color: "#06AED4", label: "Observation",    sub: "Detected signal / track" },
    { kind: "drone", color: "#F79009", label: "Unknown Drone",  sub: "Unclassified aerial system" },
    { kind: "drone", color: "#F04438", label: "Hostile Drone",  sub: "Confirmed threat" },
    { kind: "drone", color: "#6172F3", label: "Counter Drone",  sub: "CUAS asset" },
    { kind: "drone", color: "#17B26A", label: "Friendly Drone", sub: "Allied / own force" },
  ];

  return (
    <div>
      <SectionHeader title="Map Legend" subtitle="Marker reference" icon={Info} onClose={onClose} />
      <div style={{ padding: "12px 16px 16px", display: "flex", flexDirection: "column" }}>
        {items.map((it, idx) => (
          <div
            key={it.label}
            className="flex items-center"
            style={{
              gap: 16,
              padding: "12px 4px",
              borderBottom: idx < items.length - 1 ? "1px solid var(--border)" : "none",
              fontFamily: FG,
            }}
          >
            <div style={{ width: 22, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              {it.kind === "drone" ? (
                <DroneTriangle color={it.color} size={18} />
              ) : (
                <span
                  style={{
                    width: 10, height: 10, borderRadius: 999,
                    backgroundColor: it.color,
                    boxShadow: `0 0 0 2px ${it.color}22`,
                  }}
                />
              )}
            </div>
            <span style={{ fontSize: 12, fontWeight: 700, color: "var(--foreground)", fontFamily: FG, minWidth: 140 }}>
              {it.label}
            </span>
            {it.sub && (
              <span style={{ fontSize: 12, fontWeight: 500, color: "var(--muted-foreground)", fontFamily: FG }}>
                {it.sub}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- LAYERS + PRESETS ---------- */
function LayersSection({
  toggles, onToggle, activePreset, onApplyPreset, onClose,
}: {
  toggles: LayerToggles;
  onToggle: (id: string) => void;
  activePreset: string | null;
  onApplyPreset: (label: string, toggles: LayerToggles) => void;
  onClose: () => void;
}) {
  const [search, setSearch] = useState("");
  const q = search.toLowerCase();

  return (
    <div>
      <SectionHeader title="Layers & Presets" subtitle="Toggle visibility of map data groups" icon={Layers} onClose={onClose} />
      <div style={{ display: "grid", gridTemplateColumns: "240px 1fr", minHeight: 240 }}>
        <div style={{ borderRight: "1px solid var(--border)", padding: 12, display: "flex", flexDirection: "column", gap: 4 }}>
          <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--muted-foreground)", fontFamily: FG, marginBottom: 4 }}>
            Presets
          </div>
          {LAYER_PRESETS.map((p) => {
            const isActive = activePreset === p.label;
            return (
              <button
                key={p.label}
                onClick={() => onApplyPreset(p.label, p.toggles)}
                className="flex items-center"
                style={{
                  gap: 8, padding: "8px 12px", borderRadius: 6,
                  border: isActive ? "1px solid #6172F3" : "1px solid var(--border)",
                  backgroundColor: isActive ? "color-mix(in srgb, #6172F3 6%, transparent)" : "transparent",
                  cursor: "pointer", textAlign: "left", width: "100%",
                  transition: "all 180ms ease",
                }}
                onMouseEnter={(e) => { if (!isActive) e.currentTarget.style.backgroundColor = "var(--secondary)"; }}
                onMouseLeave={(e) => { if (!isActive) e.currentTarget.style.backgroundColor = "transparent"; }}
              >
                <div
                  style={{
                    width: 7, height: 7, borderRadius: 999,
                    backgroundColor: isActive ? "#6172F3" : "var(--border)",
                    flexShrink: 0,
                  }}
                />
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: "var(--foreground)", fontFamily: FG }}>{p.label}</div>
                  <div style={{ fontSize: 12, color: "var(--muted-foreground)", fontFamily: FG, marginTop: 0 }}>{p.description}</div>
                </div>
                {isActive && <CheckCircle2 style={{ width: 12, height: 12, color: "#6172F3" }} />}
              </button>
            );
          })}
        </div>

        <div style={{ padding: 12, display: "flex", flexDirection: "column", gap: 8 }}>
          <div
            className="flex items-center"
            style={{
              gap: 8, padding: "8px 8px", borderRadius: 6,
              border: "1px solid var(--border)", backgroundColor: "var(--card)",
            }}
          >
            <Search style={{ width: 12, height: 12, color: "var(--muted-foreground)" }} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search layers…"
              style={{
                border: "none", outline: "none", background: "transparent", width: "100%",
                fontSize: 12, fontFamily: FG, color: "var(--foreground)",
              }}
            />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 12, flex: 1 }}>
            {MAP_TOGGLE_GROUPS.map((group) => {
              const visible = group.items.filter((it) => q === "" || it.label.toLowerCase().includes(q));
              if (visible.length === 0) return null;
              return (
                <div key={group.label}>
                  <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--muted-foreground)", fontFamily: FG, marginBottom: 8 }}>
                    {group.label}
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                    {visible.map((it) => {
                      const on = !!toggles[it.id];
                      return (
                        <button
                          key={it.id}
                          onClick={() => onToggle(it.id)}
                          className="flex items-center"
                          style={{
                            gap: 8, padding: "8px 8px", borderRadius: 6,
                            border: "1px solid var(--border)",
                            backgroundColor: on ? "color-mix(in srgb, #6172F3 6%, transparent)" : "transparent",
                            cursor: "pointer", textAlign: "left", width: "100%",
                            transition: "all 140ms ease",
                          }}
                        >
                          <Switch on={on} />
                          <span style={{ fontSize: 12, fontWeight: 500, color: "var(--foreground)", fontFamily: FG }}>{it.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

function Switch({ on }: { on: boolean }) {
  return (
    <span
      style={{
        width: 22, height: 12, borderRadius: 999,
        backgroundColor: on ? "#6172F3" : "var(--border)",
        position: "relative", flexShrink: 0,
        transition: "background-color 180ms ease",
      }}
    >
      <span
        style={{
          position: "absolute", top: 2, left: on ? 12 : 2,
          width: 8, height: 8, borderRadius: 999,
          backgroundColor: "var(--card)",
          transition: "left 180ms ease",
          boxShadow: "0 1px 2px rgba(0,0,0,0.2)",
        }}
      />
    </span>
  );
}

/* ---------- TIMELINE ---------- */
function TimelineSection({
  mode, onModeChange, onClose,
}: {
  mode: "Live" | "Replay";
  onModeChange: (m: "Live" | "Replay") => void;
  onClose: () => void;
}) {
  const [playing, setPlaying] = useState(false);
  const [pos, setPos] = useState(72);
  const ticks = Array.from({ length: 9 }, (_, i) => i * 12.5);

  return (
    <div>
      <SectionHeader
        title="Timeline"
        subtitle={mode === "Live" ? "Streaming live telemetry" : "Scrubbing recorded feed"}
        icon={Clock}
        onClose={onClose}
      />
      <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 12 }}>
        <div className="flex items-center" style={{ gap: 8 }}>
          <div
            className="flex items-center"
            style={{
              padding: 4, borderRadius: 999,
              border: "1px solid var(--border)",
              backgroundColor: "var(--secondary)",
              gap: 4,
            }}
          >
            {(["Live", "Replay"] as const).map((m) => (
              <button
                key={m}
                onClick={() => onModeChange(m)}
                style={{
                  padding: "4px 12px", borderRadius: 999,
                  border: "none",
                  backgroundColor: mode === m ? "var(--card)" : "transparent",
                  color: mode === m ? (m === "Live" ? "#17B26A" : "#6172F3") : "var(--muted-foreground)",
                  fontSize: 12, fontWeight: 800, fontFamily: FG, letterSpacing: "0.03em",
                  cursor: "pointer", textTransform: "uppercase",
                  boxShadow: mode === m ? "0 1px 3px rgba(0,0,0,0.06)" : "none",
                  transition: "all 180ms ease",
                }}
              >
                {m}
              </button>
            ))}
          </div>
          <div style={{ flex: 1 }} />
          {mode === "Replay" && (
            <div className="flex items-center" style={{ gap: 4 }}>
              <CircleBtn icon={SkipBack} label="Back" onClick={() => setPos((p) => Math.max(0, p - 5))} />
              <CircleBtn icon={playing ? Pause : Play} label="Play/Pause" onClick={() => setPlaying((p) => !p)} primary />
              <CircleBtn icon={SkipForward} label="Forward" onClick={() => setPos((p) => Math.min(100, p + 5))} />
            </div>
          )}
        </div>

        <div style={{ position: "relative", paddingTop: 16, paddingBottom: 24 }}>
          <div style={{ position: "relative", height: 6, backgroundColor: "var(--secondary)", borderRadius: 999 }}>
            <div
              style={{
                position: "absolute", top: 0, left: 0,
                height: 6, width: `${pos}%`,
                backgroundColor: mode === "Live" ? "#17B26A" : "#6172F3",
                borderRadius: 999,
              }}
            />
            <button
              aria-label="Scrub"
              onClick={() => {}}
              style={{
                position: "absolute", top: "50%", left: `${pos}%`,
                transform: "translate(-50%, -50%)",
                width: 14, height: 14, borderRadius: 999,
                backgroundColor: "var(--card)",
                border: `2.5px solid ${mode === "Live" ? "#17B26A" : "#6172F3"}`,
                boxShadow: "0 2px 6px rgba(0,0,0,0.15)",
                cursor: "pointer", padding: 0,
              }}
            />
          </div>
          <div style={{ position: "relative", marginTop: 8, height: 14 }}>
            {ticks.map((t, i) => (
              <div
                key={i}
                style={{
                  position: "absolute", left: `${t}%`, transform: "translateX(-50%)",
                  display: "flex", flexDirection: "column", alignItems: "center", gap: 4,
                }}
              >
                <div style={{ width: 1, height: 5, backgroundColor: "var(--border)" }} />
                <span style={{ fontSize: 12, fontWeight: 600, fontFamily: FG, color: "var(--muted-foreground)", fontVariantNumeric: "tabular-nums" }}>
                  {`${String(6 + i).padStart(2, "0")}:00`}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div>
          <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--muted-foreground)", fontFamily: FG, marginBottom: 8 }}>
            Events in window
          </div>
          <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
            {[
              { label: "Drone detected", color: "#F04438", time: "06:32" },
              { label: "Intel intercept", color: "#7A5AF8", time: "07:12" },
              { label: "Mission M‑2201 launched", color: "#6172F3", time: "07:45" },
              { label: "Swarm engagement", color: "#F79009", time: "08:07" },
              { label: "Neutralised T‑2319", color: "#17B26A", time: "08:51" },
            ].map((ev) => (
              <div
                key={ev.label}
                className="flex items-center"
                style={{
                  gap: 4, padding: "4px 8px", borderRadius: 999,
                  border: "1px solid var(--border)", backgroundColor: "var(--card)",
                  fontFamily: FG,
                }}
              >
                <span style={{ width: 5, height: 5, borderRadius: 999, backgroundColor: ev.color }} />
                <span style={{ fontSize: 12, fontWeight: 600, color: "var(--foreground)" }}>{ev.label}</span>
                <span style={{ fontSize: 12, fontWeight: 500, color: "var(--muted-foreground)", fontVariantNumeric: "tabular-nums" }}>{ev.time}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function CircleBtn({
  icon: Icon, label, onClick, primary,
}: {
  icon: React.ElementType;
  label: string;
  onClick: () => void;
  primary?: boolean;
}) {
  return (
    <button
      aria-label={label}
      title={label}
      onClick={onClick}
      style={{
        width: 28, height: 28, borderRadius: 999,
        border: primary ? "none" : "1px solid var(--border)",
        backgroundColor: primary ? "#6172F3" : "var(--card)",
        color: primary ? "#fff" : "var(--foreground)",
        cursor: "pointer",
        display: "flex", alignItems: "center", justifyContent: "center",
        boxShadow: primary ? "0 2px 8px rgba(97,114,243,0.35)" : "none",
        transition: "all 140ms ease",
      }}
    >
      <Icon style={{ width: 13, height: 13 }} />
    </button>
  );
}

/* ---------- DECISION PANEL ---------- */
function DecisionSection({
  counts, pendingDecisions, onClose,
}: {
  counts: EntityCount[];
  pendingDecisions: number;
  onClose: () => void;
}) {
  return (
    <div>
      <SectionHeader
        title="Decision Panel"
        subtitle={`${pendingDecisions} action${pendingDecisions === 1 ? "" : "s"} awaiting confirmation`}
        icon={BrainCircuit}
        onClose={onClose}
      />
      <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 12 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 8 }}>
          {counts.map((c) => (
            <div
              key={c.type}
              style={{
                borderRadius: 6,
                backgroundColor: `color-mix(in srgb, ${c.color} 6%, transparent)`,
                border: `1px solid color-mix(in srgb, ${c.color} 20%, transparent)`,
                padding: "8px 12px",
                display: "flex", flexDirection: "column", gap: 4,
                fontFamily: FG,
              }}
            >
              <span style={{ fontSize: 8, fontWeight: 800, letterSpacing: "0.08em", color: c.color, textTransform: "uppercase" }}>
                {c.label}
              </span>
              <span style={{ fontSize: 16, fontWeight: 800, color: "var(--foreground)", fontVariantNumeric: "tabular-nums", lineHeight: 1 }}>
                {c.count}
              </span>
            </div>
          ))}
        </div>

        <div>
          <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--muted-foreground)", fontFamily: FG, marginBottom: 8 }}>
            Pending Decisions
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            {[
              { id: "D-0421", sev: "critical", title: "Authorise kinetic engagement on T‑2319", desc: "Hostile drone 280m, 2.4 km NW of Jalandhar" },
              { id: "D-0420", sev: "warning", title: "Reroute Patrol‑7 around restricted airspace", desc: "Mission M‑2201 · ETA 04:12" },
              { id: "D-0419", sev: "info", title: "Confirm classification of unknown air system U‑0177", desc: "Signal match ‑‑ 76 % probability swarm‑lead" },
            ].map((d) => (
              <DecisionRow key={d.id} {...(d as any)} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function DecisionRow({ id, sev, title, desc }: { id: string; sev: "critical" | "warning" | "info"; title: string; desc: string }) {
  const tone =
    sev === "critical" ? { bg: "color-mix(in srgb, #F04438 6%, transparent)", bd: "#F04438", fg: "#F04438", icon: AlertTriangle } :
    sev === "warning" ? { bg: "color-mix(in srgb, #F79009 6%, transparent)", bd: "#F79009", fg: "#F79009", icon: Shield } :
                         { bg: "color-mix(in srgb, #6172F3 6%, transparent)", bd: "#6172F3", fg: "#6172F3", icon: Info };
  const Icon = tone.icon;
  return (
    <div
      className="flex items-center"
      style={{
        gap: 12, padding: "8px 12px", borderRadius: 6,
        border: `1px solid ${tone.bd}33`, backgroundColor: tone.bg,
        fontFamily: FG,
      }}
    >
      <div
        style={{
          width: 26, height: 26, borderRadius: 6,
          backgroundColor: "var(--card)", border: `1px solid ${tone.bd}33`,
          display: "flex", alignItems: "center", justifyContent: "center",
          flexShrink: 0,
        }}
      >
        <Icon style={{ width: 12, height: 12, color: tone.fg }} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div className="flex items-center" style={{ gap: 8 }}>
          <span style={{ fontSize: 12, fontWeight: 800, color: tone.fg, fontFamily: FG }}>{id}</span>
          <span style={{ fontSize: 12, fontWeight: 600, color: "var(--foreground)", fontFamily: FG }}>{title}</span>
        </div>
        <div style={{ fontSize: 12, color: "var(--muted-foreground)", fontFamily: FG, marginTop: 4 }}>{desc}</div>
      </div>
      <div className="flex items-center" style={{ gap: 4 }}>
        <button
          style={{
            height: 24, padding: "0 12px", borderRadius: 5,
            border: "1px solid var(--border)", backgroundColor: "var(--card)",
            fontSize: 12, fontWeight: 600, color: "var(--foreground)",
            cursor: "pointer", fontFamily: FG,
          }}
        >
          Defer
        </button>
        <button
          style={{
            height: 24, padding: "0 12px", borderRadius: 5, border: "none",
            backgroundColor: tone.fg, color: "#fff",
            fontSize: 12, fontWeight: 800, fontFamily: FG,
            cursor: "pointer",
            display: "flex", alignItems: "center", gap: 4,
          }}
        >
          Act
          <ChevronRight style={{ width: 11, height: 11 }} />
        </button>
      </div>
    </div>
  );
}

/* ---------- MISSIONS ---------- */
function MissionsSection({
  activeMissions, onClose,
}: {
  activeMissions: number;
  onClose: () => void;
}) {
  const chips = ["All Active", "RF Jam", "CUAS", "Drone Intercept", "Swarm Response"];
  const [filter, setFilter] = useState("All Active");

  const sample: { id: string; type: string; status: "Active" | "Planning" | "Standby"; priority: "P1" | "P2" | "P3"; progress: number; location: string }[] = [
    { id: "M-2201", type: "CUAS", status: "Active", priority: "P1", progress: 72, location: "Grid 43 R · Jalandhar NE" },
    { id: "M-2198", type: "Drone Intercept", status: "Active", priority: "P2", progress: 45, location: "Grid 43 R · Sector 7" },
    { id: "M-2194", type: "Swarm Response", status: "Standby", priority: "P1", progress: 10, location: "Amritsar perimeter" },
    { id: "M-2190", type: "RF Jam", status: "Active", priority: "P3", progress: 88, location: "Forward Relay 12" },
    { id: "M-2185", type: "CUAS", status: "Planning", priority: "P2", progress: 0, location: "Staging — HQ Alpha" },
  ];

  return (
    <div>
      <SectionHeader
        title="Mission Panel"
        subtitle={`${activeMissions} active · ${sample.length} in view`}
        icon={Target}
        onClose={onClose}
      />
      <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 12 }}>
        <div className="flex items-center" style={{ gap: 4, flexWrap: "wrap" }}>
          {chips.map((c) => {
            const on = filter === c;
            return (
              <button
                key={c}
                onClick={() => setFilter(c)}
                style={{
                  padding: "4px 12px", borderRadius: 999,
                  border: on ? "1px solid #6172F3" : "1px solid var(--border)",
                  backgroundColor: on ? "color-mix(in srgb, #6172F3 10%, transparent)" : "var(--card)",
                  color: on ? "#6172F3" : "var(--foreground)",
                  fontSize: 12, fontWeight: 600, fontFamily: FG,
                  cursor: "pointer",
                }}
              >
                {c}
              </button>
            );
          })}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 8 }}>
          {sample.map((m) => (
            <div
              key={m.id}
              style={{
                border: "1px solid var(--border)",
                borderRadius: 8, padding: "12px 12px",
                backgroundColor: "var(--card)", fontFamily: FG,
                display: "flex", flexDirection: "column", gap: 8,
              }}
            >
              <div className="flex items-center" style={{ gap: 8 }}>
                <span style={{ fontSize: 12, fontWeight: 800, color: "var(--foreground)" }}>{m.id}</span>
                <span
                  style={{
                    fontSize: 8, fontWeight: 800, padding: "0px 4px", borderRadius: 3,
                    color: m.priority === "P1" ? "#F04438" : m.priority === "P2" ? "#F79009" : "#667085",
                    backgroundColor: m.priority === "P1" ? "color-mix(in srgb, #F04438 10%, transparent)" : m.priority === "P2" ? "color-mix(in srgb, #F79009 10%, transparent)" : "color-mix(in srgb, #667085 10%, transparent)",
                  }}
                >
                  {m.priority}
                </span>
                <div style={{ flex: 1 }} />
                <span
                  style={{
                    fontSize: 8, fontWeight: 800, padding: "0px 4px", borderRadius: 3,
                    color: m.status === "Active" ? "#17B26A" : m.status === "Planning" ? "#6172F3" : "#667085",
                    backgroundColor: m.status === "Active" ? "color-mix(in srgb, #17B26A 10%, transparent)" : m.status === "Planning" ? "color-mix(in srgb, #6172F3 10%, transparent)" : "color-mix(in srgb, #667085 10%, transparent)",
                    textTransform: "uppercase", letterSpacing: "0.04em",
                  }}
                >
                  {m.status}
                </span>
              </div>
              <div style={{ fontSize: 12, fontWeight: 500, color: "var(--foreground)" }}>{m.type}</div>
              <div className="flex items-center" style={{ gap: 4 }}>
                <MapPin style={{ width: 10, height: 10, color: "var(--muted-foreground)" }} />
                <span style={{ fontSize: 12, color: "var(--muted-foreground)" }}>{m.location}</span>
              </div>
              <div>
                <div style={{ position: "relative", height: 3, borderRadius: 999, backgroundColor: "var(--secondary)" }}>
                  <div
                    style={{
                      position: "absolute", top: 0, left: 0, height: 3, borderRadius: 999,
                      width: `${m.progress}%`,
                      backgroundColor: m.status === "Active" ? "#17B26A" : m.status === "Planning" ? "#6172F3" : "#667085",
                    }}
                  />
                </div>
                <div className="flex items-center" style={{ marginTop: 4, justifyContent: "space-between" }}>
                  <span style={{ fontSize: 8, color: "var(--muted-foreground)" }}>Progress</span>
                  <span style={{ fontSize: 12, fontWeight: 800, color: "var(--foreground)", fontVariantNumeric: "tabular-nums" }}>
                    {m.progress}%
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* =========================================================================
   DEFAULTS — exported for consumers
   ========================================================================= */
export const DEFAULT_LAYER_TOGGLES: LayerToggles = {
  radar: false, rf: false, intel: true, threats: true,
  missions: true, emLobes: true, paths: true,
  forecast: true, lostClosed: false, grid: false,
  emCoverage: true, engagementZones: true, jurisdiction: false, labels: true,
};

export const DEFAULT_ENTITY_COUNTS: EntityCount[] = [
  { type: "detect", label: "Detect", count: 12, color: "#06AED4" },
  { type: "classify", label: "Classify", count: 5, color: "#F79009" },
  { type: "track", label: "Track", count: 8, color: "#6172F3" },
  { type: "decide", label: "Decide", count: 3, color: "#7A5AF8" },
  { type: "engage", label: "Engage", count: 2, color: "#F04438" },
  { type: "neutralise", label: "Neutralise", count: 7, color: "#17B26A" },
];

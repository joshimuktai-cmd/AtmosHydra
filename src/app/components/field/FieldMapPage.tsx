import React, { useState, useEffect } from "react";
import {
  AlertTriangle,
  Clock,
  Zap,
  Radio,
  Target,
  ShieldCheck,
} from "lucide-react";
import { missions, threats, assets, operationalTimelineEvents } from "../../data/mock-data";
import { MapBasemap } from "../map-basemap";

const FG = "'Figtree', sans-serif";

// Use the first active/declared mission for display
const activeMission = missions.find((m) => m.strike_state === "QUEUED" || m.strike_state === "ACTIVE" || m.strike_state === "DISPATCHED") ?? missions[1];
const linkedThreat = threats.find((t) => t.threat_id === activeMission.linked_threat_id) ?? threats[0];

// Nearby threats for display
const nearbyThreats = threats.filter((t) =>
  t.current_position.lat >= 31.28 && t.current_position.lat <= 31.36 &&
  t.current_position.lng >= 75.51 && t.current_position.lng <= 75.62
).slice(0, 4);

// Nearby assets for display
const nearbyAssets = assets.filter((a) =>
  a.position && a.position.lat >= 31.28 && a.position.lat <= 31.36 &&
  a.position.lng >= 75.51 && a.position.lng <= 75.62
).slice(0, 3);

// Map event types to icons and colors
function getEventIcon(eventType: string) {
  switch (eventType) {
    case "THREAT_DETECTED": case "THREAT_CLASSIFIED": return { icon: AlertTriangle, color: "var(--chart-red, hsl(0, 72%, 51%))" };
    case "MISSION_CREATED": case "MISSION_DISPATCHED": return { icon: Target, color: "var(--chart-indigo, #6172F3)" };
    case "INTEL_CREATED": return { icon: Radio, color: "var(--chart-amber, hsl(38, 92%, 50%))" };
    case "ASSET_ENGAGED": return { icon: Zap, color: "var(--chart-amber, hsl(38, 92%, 50%))" };
    case "THREAT_NEUTRALIZED": return { icon: ShieldCheck, color: "var(--chart-green, hsl(142, 71%, 45%))" };
    default: return { icon: Clock, color: "var(--muted-foreground)" };
  }
}

// Timeline events
const timelineEvents = operationalTimelineEvents
  .filter((e) => e.linked_entity_id === activeMission?.id || e.linked_entity_id === linkedThreat?.id || e.linked_entity_id === linkedThreat?.threat_id)
  .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
  .slice(-8)
  .map((e) => {
    const { icon, color } = getEventIcon(e.event_type);
    const time = new Date(e.timestamp).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit", timeZone: "UTC" }) + " Z";
    return { id: e.event_id, label: e.summary.slice(0, 30), icon, color, time };
  });

const missionEvents = timelineEvents.length > 0 ? timelineEvents : [
  { id: "fallback_1", label: "Threat Detected", icon: AlertTriangle, color: "var(--chart-red)", time: "08:14:00 Z" },
  { id: "fallback_2", label: "Lock Acquired", icon: Target, color: "var(--chart-amber)", time: "08:16:22 Z" },
  { id: "fallback_3", label: "Jamming Started", icon: Radio, color: "var(--chart-indigo)", time: "08:17:05 Z" },
  { id: "fallback_4", label: "Threat Disrupted", icon: ShieldCheck, color: "var(--chart-green)", time: "08:19:58 Z" },
];

// Engagement area polygon from mission data
const engagementArea = activeMission.engagement_area;

// Map bounds
const MAP_BOUNDS = { latMin: 31.28, latMax: 31.36, lngMin: 75.51, lngMax: 75.62 };

function toViewport(lat: number, lng: number): { x: number; y: number } {
  const x = ((lng - MAP_BOUNDS.lngMin) / (MAP_BOUNDS.lngMax - MAP_BOUNDS.lngMin)) * 100;
  const y = (1 - (lat - MAP_BOUNDS.latMin) / (MAP_BOUNDS.latMax - MAP_BOUNDS.latMin)) * 100;
  return { x, y };
}

// Positions
const threatPos = toViewport(linkedThreat.current_position.lat, linkedThreat.current_position.lng);
const predictedTrajectory = linkedThreat.trajectory.predicted.map((p) => toViewport(p.lat, p.lng));
const engagementSvgPoints = engagementArea.map((p) => { const vp = toViewport(p.lat, p.lng); return `${vp.x} ${vp.y}`; }).join(" ");

/* ---- Threat state color mapping (CC-aligned) ---- */
function threatStateColor(classification: string): string {
  if (classification === "Hostile" || classification === "Critical") return "var(--chart-red, #ef4444)";
  if (classification === "Unknown" || classification === "Unclassified") return "var(--chart-amber, #f59e0b)";
  if (classification === "Low") return "var(--chart-slate, #64748b)";
  return "var(--chart-amber, #f59e0b)";
}

/* ---- Chip Label (matches CC renderChip) ---- */
function ChipLabel({ dotColor, text, x, y }: { dotColor: string; text: string; x: number; y: number }) {
  return (
    <div style={{
      position: "absolute", left: `${x}%`, top: `${y}%`,
      transform: "translate(-50%, 16px)",
      display: "flex", alignItems: "center", gap: 4,
      fontSize: 12, fontWeight: 600, fontFamily: FG,
      color: "var(--foreground)",
      backgroundColor: "var(--card)",
      border: "1px solid var(--border)",
      padding: "0px 8px",
      borderRadius: "var(--radius, 4px)",
      whiteSpace: "nowrap",
      boxShadow: "0 1px 3px rgba(16,24,40,0.1)",
      zIndex: 10,
      pointerEvents: "none",
    }}>
      <div style={{ width: 5, height: 5, borderRadius: "50%", backgroundColor: dotColor, flexShrink: 0 }} />
      {text}
    </div>
  );
}

/* ---- Mission State Badge (CC-aligned) ---- */
function MissionBadge({ label, color, x, y }: { label: string; color: string; x: number; y: number }) {
  return (
    <div style={{
      position: "absolute", left: `${x}%`, top: `${y}%`,
      transform: "translate(-50%, -50%)",
      fontSize: 12, fontWeight: 600, fontFamily: FG,
      color: "#fff",
      backgroundColor: color,
      padding: "4px 8px",
      borderRadius: 2,
      whiteSpace: "nowrap",
      zIndex: 15,
      pointerEvents: "none",
      letterSpacing: "0.02em",
    }}>
      {label}
    </div>
  );
}

export function FieldMapPage() {
  const playerPos = toViewport(31.320, 75.560);
  const assetPos = toViewport(31.325, 75.545);

  const [activeDeviation, setActiveDeviation] = useState<{ type: string; message: string; severity: "warning" | "critical" } | null>(null);
  const [deviationFlash, setDeviationFlash] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setActiveDeviation({
        type: "ALTITUDE_BREACH",
        message: "Target altitude 380m exceeds mission ceiling 350m AGL",
        severity: "critical",
      });
      setDeviationFlash(true);
    }, 8000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!deviationFlash) return;
    let count = 0;
    const interval = setInterval(() => {
      count++;
      if (count >= 6) { clearInterval(interval); setDeviationFlash(false); }
    }, 300);
    return () => clearInterval(interval);
  }, [deviationFlash]);

  return (
    <>
    <style>{`
      @keyframes deviationPulse { from { opacity: 0.6; } to { opacity: 1; } }
      @keyframes threatPulse { 0%,100% { r: 16; opacity: 0.4; } 50% { r: 22; opacity: 0.1; } }
      @keyframes engageBeam { from { stroke-dashoffset: 18; } to { stroke-dashoffset: 0; } }
      @keyframes rotorSpin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
    `}</style>
    <div style={{
      height: "100%", display: "flex", flexDirection: "column",
      fontFamily: FG, position: "relative",
    }}>
      {/* Map Area */}
      <div style={{
        flex: 1, position: "relative", overflow: "hidden",
      }}>
        {/* ===== Basemap (CC Road Map) ===== */}
        <MapBasemap style="Road" zoom="ZoomMid" dim="Low" />

        {/* Deviation Alert Banner */}
        {activeDeviation && (
          <div style={{
            position: "absolute", top: 8, left: 8, right: 8, zIndex: 50,
            padding: "8px 12px", borderRadius: "var(--radius, 4px)",
            border: `1px solid ${activeDeviation.severity === "critical" ? "rgba(239,68,68,0.4)" : "rgba(245,158,11,0.4)"}`,
            backgroundColor: activeDeviation.severity === "critical" ? "rgba(239,68,68,0.12)" : "rgba(245,158,11,0.12)",
            backdropFilter: "blur(8px)",
            display: "flex", alignItems: "center", gap: 8,
            animation: deviationFlash ? "deviationPulse 0.3s ease-in-out infinite alternate" : "none",
          }}>
            <AlertTriangle style={{
              width: 16, height: 16, flexShrink: 0,
              color: activeDeviation.severity === "critical" ? "var(--chart-red, hsl(0,72%,51%))" : "var(--chart-amber, hsl(38,92%,50%))",
            }} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: activeDeviation.severity === "critical" ? "hsl(0,72%,40%)" : "hsl(38,92%,35%)", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                {activeDeviation.type.replace(/_/g, " ")}
              </div>
              <div style={{ fontSize: 12, color: "var(--foreground)", marginTop: 0 }}>
                {activeDeviation.message}
              </div>
            </div>
            <button onClick={() => setActiveDeviation(null)} style={{
              width: 20, height: 20, borderRadius: 4, border: "none",
              backgroundColor: "rgba(0,0,0,0.08)", color: "var(--foreground)",
              cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 12, fontWeight: 700,
            }}>×</button>
          </div>
        )}

        {/* ===== SVG Overlay Layer ===== */}
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none", zIndex: 3 }}
        >
          {/* Engagement Area Polygon (CC-style gradient fill + dashed border) */}
          <defs>
            <linearGradient id="engFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(97,114,243,0.10)" />
              <stop offset="100%" stopColor="rgba(97,114,243,0.04)" />
            </linearGradient>
          </defs>
          <polygon
            points={engagementSvgPoints}
            fill="url(#engFill)"
            stroke="var(--chart-indigo, #6172F3)"
            strokeWidth="0.4"
            strokeDasharray="1.5 0.8"
          />
          {/* Polygon vertex markers */}
          {engagementArea.map((p, i) => {
            const vp = toViewport(p.lat, p.lng);
            return <circle key={i} cx={vp.x} cy={vp.y} r="0.6" fill="var(--chart-indigo, #6172F3)" opacity="0.6" />;
          })}

          {/* EM Sector Cone (CC-style) */}
          <defs>
            <radialGradient id="emGrad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgba(6,182,212,0.12)" />
              <stop offset="100%" stopColor="rgba(6,182,212,0)" />
            </radialGradient>
          </defs>
          <path
            d={`M ${assetPos.x} ${assetPos.y} L ${assetPos.x - 10} ${assetPos.y - 25} A 15 15 0 0 1 ${assetPos.x + 10} ${assetPos.y - 25} Z`}
            fill="url(#emGrad)"
            stroke="var(--chart-cyan, #06b6d4)"
            strokeWidth="0.3"
            strokeDasharray="1 0.5"
            opacity="0.7"
          />

          {/* Range rings around asset (CC-style) */}
          <circle cx={assetPos.x} cy={assetPos.y} r="18" fill="none" stroke="var(--chart-cyan, #06b6d4)" strokeWidth="0.2" strokeDasharray="1.5 1" opacity="0.2" />
          <circle cx={assetPos.x} cy={assetPos.y} r="12" fill="none" stroke="var(--chart-cyan, #06b6d4)" strokeWidth="0.2" strokeDasharray="1 1.2" opacity="0.15" />

          {/* Engagement beam from asset to threat (CC-style animated) */}
          <line
            x1={assetPos.x} y1={assetPos.y}
            x2={threatPos.x} y2={threatPos.y}
            stroke="rgba(6,182,212,0.5)"
            strokeWidth="0.5"
            strokeDasharray="1.5 0.8"
            style={{ animation: "engageBeam 0.6s linear infinite" }}
          />

          {/* Threat trail (history) */}
          {linkedThreat.trajectory.history.length >= 2 &&
            linkedThreat.trajectory.history.map((p, i) => {
              if (i === 0) return null;
              const from = toViewport(linkedThreat.trajectory.history[i - 1].lat, linkedThreat.trajectory.history[i - 1].lng);
              const to = toViewport(p.lat, p.lng);
              return (
                <line key={`hist-${i}`} x1={from.x} y1={from.y} x2={to.x} y2={to.y}
                  stroke="var(--chart-red, #ef4444)" strokeWidth="0.25" strokeDasharray="1 0.8" opacity="0.3" />
              );
            })}
          {/* Predicted path */}
          {predictedTrajectory.map((p, i) => {
            const from = i === 0 ? threatPos : predictedTrajectory[i - 1];
            return (
              <line key={`pred-${i}`} x1={from.x} y1={from.y} x2={p.x} y2={p.y}
                stroke="var(--chart-amber, #f59e0b)" strokeWidth="0.3" strokeDasharray="1.5 1" opacity="0.5" />
            );
          })}
          {predictedTrajectory.length > 0 && (
            <circle
              cx={predictedTrajectory[predictedTrajectory.length - 1].x}
              cy={predictedTrajectory[predictedTrajectory.length - 1].y}
              r="0.6" fill="var(--chart-amber, #f59e0b)" opacity={0.7}
            />
          )}

          {/* Threat pulse rings (CC-style animated) */}
          {nearbyThreats.map((t) => {
            const pos = toViewport(t.current_position.lat, t.current_position.lng);
            const color = threatStateColor(t.classification);
            const isTerminal = t.classification === "Neutralized" || t.classification === "Lost";
            if (isTerminal) return null;
            return (
              <circle key={`pulse-${t.threat_id}`} cx={pos.x} cy={pos.y} r="3" fill="none"
                stroke={color} strokeWidth="0.3" opacity="0.3">
                <animate attributeName="r" values="3;5;3" dur="1.8s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="0.4;0.1;0.4" dur="1.8s" repeatCount="indefinite" />
              </circle>
            );
          })}
        </svg>

        {/* ===== Threat Markers (CC drone silhouette style) ===== */}
        {nearbyThreats.map((t) => {
          const pos = toViewport(t.current_position.lat, t.current_position.lng);
          const color = threatStateColor(t.classification);
          const isTerminal = t.classification === "Neutralized" || t.classification === "Lost";
          return (
            <React.Fragment key={t.threat_id}>
              <div style={{
                position: "absolute", left: `${pos.x}%`, top: `${pos.y}%`,
                transform: "translate(-50%, -50%)", zIndex: 12,
                opacity: isTerminal ? 0.5 : 1,
              }}>
                {/* Drone silhouette SVG (simplified CC-style top-down) */}
                <svg width="32" height="32" viewBox="0 0 48 48" style={{ display: "block", filter: `drop-shadow(0 1px 3px rgba(16,24,40,0.25))` }}>
                  {/* Halo */}
                  <circle cx="24" cy="24" r="20" fill="none" stroke={color} strokeWidth="1" opacity="0.25"
                    strokeDasharray={isTerminal ? "3 2" : "none"} />
                  {/* Arms */}
                  <line x1="24" y1="24" x2="10" y2="10" stroke="#3b4252" strokeWidth="2.5" strokeLinecap="round" />
                  <line x1="24" y1="24" x2="38" y2="10" stroke="#3b4252" strokeWidth="2.5" strokeLinecap="round" />
                  <line x1="24" y1="24" x2="10" y2="38" stroke="#3b4252" strokeWidth="2.5" strokeLinecap="round" />
                  <line x1="24" y1="24" x2="38" y2="38" stroke="#3b4252" strokeWidth="2.5" strokeLinecap="round" />
                  {/* Rotors */}
                  <circle cx="10" cy="10" r="5" fill="none" stroke={color} strokeWidth="1" opacity="0.35" />
                  <circle cx="38" cy="10" r="5" fill="none" stroke={color} strokeWidth="1" opacity="0.35" />
                  <circle cx="10" cy="38" r="5" fill="none" stroke={color} strokeWidth="1" opacity="0.35" />
                  <circle cx="38" cy="38" r="5" fill="none" stroke={color} strokeWidth="1" opacity="0.35" />
                  {/* Body */}
                  <circle cx="24" cy="24" r="6" fill="#3b4252" stroke={color} strokeWidth="1.5" />
                  {/* LED */}
                  <circle cx="24" cy="24" r="2.5" fill={color} />
                  {/* Neutralized X */}
                  {t.classification === "Neutralized" && (
                    <>
                      <line x1="16" y1="16" x2="32" y2="32" stroke="var(--chart-green, #22c55e)" strokeWidth="2.5" />
                      <line x1="32" y1="16" x2="16" y2="32" stroke="var(--chart-green, #22c55e)" strokeWidth="2.5" />
                    </>
                  )}
                </svg>
              </div>
              <ChipLabel
                dotColor={color}
                text={`${t.threat_id} · ${t.classification}`}
                x={pos.x} y={pos.y}
              />
            </React.Fragment>
          );
        })}

        {/* ===== Asset Markers (CC-style) ===== */}
        {nearbyAssets.map((a) => {
          if (!a.position) return null;
          const pos = toViewport(a.position.lat, a.position.lng);
          const isActive = a.readiness === "Deployed" || a.readiness === "Engaging" || a.readiness === "Patrolling";
          return (
            <React.Fragment key={a.id}>
              <div style={{
                position: "absolute", left: `${pos.x}%`, top: `${pos.y}%`,
                transform: "translate(-50%, -50%)", zIndex: 11,
              }}>
                <svg width="28" height="28" viewBox="0 0 28 28" style={{ display: "block", filter: isActive ? "drop-shadow(0 0 4px rgba(6,182,212,0.4))" : "drop-shadow(0 1px 2px rgba(16,24,40,0.15))" }}>
                  {/* Multi-ring construction (CC-style) */}
                  <circle cx="14" cy="14" r="12" fill="none" stroke="var(--chart-cyan, #06b6d4)" strokeWidth="1" opacity="0.3" />
                  <circle cx="14" cy="14" r="8" fill="var(--card, #fff)" stroke="var(--chart-cyan, #06b6d4)" strokeWidth="1.5" />
                  <circle cx="14" cy="14" r="3.5" fill="var(--chart-cyan, #06b6d4)" />
                  {/* Active glow ring */}
                  {isActive && <circle cx="14" cy="14" r="12" fill="none" stroke="var(--chart-cyan, #06b6d4)" strokeWidth="0.8" opacity="0.6">
                    <animate attributeName="r" values="12;14;12" dur="2s" repeatCount="indefinite" />
                    <animate attributeName="opacity" values="0.6;0.2;0.6" dur="2s" repeatCount="indefinite" />
                  </circle>}
                </svg>
              </div>
              <ChipLabel
                dotColor="var(--chart-cyan, #06b6d4)"
                text={`${a.id.replace("CD_", "")} · ${a.readiness}`}
                x={pos.x} y={pos.y}
              />
            </React.Fragment>
          );
        })}

        {/* ===== Player Position (Operator) ===== */}
        <div style={{
          position: "absolute", left: `${playerPos.x}%`, top: `${playerPos.y}%`,
          transform: "translate(-50%, -50%)", zIndex: 14,
        }}>
          <svg width="36" height="36" viewBox="0 0 36 36" style={{ display: "block", filter: "drop-shadow(0 1px 3px rgba(16,24,40,0.2))" }}>
            <circle cx="18" cy="18" r="16" fill="none" stroke="var(--chart-indigo, #6172F3)" strokeWidth="1" opacity="0.3" />
            <circle cx="18" cy="18" r="10" fill="var(--card, #fff)" stroke="var(--chart-indigo, #6172F3)" strokeWidth="2" />
            <circle cx="18" cy="18" r="4" fill="var(--chart-indigo, #6172F3)" />
            {/* Direction indicator */}
            <polygon points="18,4 15,10 21,10" fill="var(--chart-indigo, #6172F3)" />
          </svg>
        </div>
        <ChipLabel dotColor="var(--chart-indigo, #6172F3)" text="You" x={playerPos.x} y={playerPos.y} />

        {/* ===== Mission State Badge (CC-style) ===== */}
        <MissionBadge
          label="JAMMING"
          color="rgba(6,182,212,0.92)"
          x={(assetPos.x + threatPos.x) / 2}
          y={(assetPos.y + threatPos.y) / 2}
        />

        {/* ===== Mission Constraints Overlay ===== */}
        <div style={{
          position: "absolute", top: activeDeviation ? 56 : 8, right: 8, zIndex: 20,
          backgroundColor: "var(--card)",
          border: "1px solid var(--border)",
          borderRadius: "var(--radius, 4px)",
          padding: "8px 12px",
          display: "flex", flexDirection: "column", gap: 4,
          minWidth: 150,
          boxShadow: "0 2px 8px rgba(16,24,40,0.1)",
        }}>
          <span style={{ fontSize: 12, fontWeight: 600, color: "var(--foreground)" }}>
            Mission Constraints
          </span>
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            {[
              { label: "Time Window", value: `${activeMission.timeWindow.start.slice(11, 16)}–${activeMission.timeWindow.end.slice(11, 16)} Z` },
              { label: "Altitude", value: `${activeMission.altitudeBand.min}–${activeMission.altitudeBand.max}m AGL` },
              { label: "Engagement", value: activeMission.engagementMode },
            ].map((row) => (
              <div key={row.label} style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                <span style={{ fontSize: 12, color: "var(--muted-foreground)" }}>{row.label}</span>
                <span style={{ fontSize: 12, fontWeight: 600, color: "var(--foreground)" }}>{row.value}</span>
              </div>
            ))}
            <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
              <span style={{ fontSize: 12, color: "var(--muted-foreground)" }}>Priority</span>
              <span style={{
                fontSize: 12, fontWeight: 700,
                color: activeMission.priorityTier === "Critical" ? "var(--chart-red)" : activeMission.priorityTier === "High" ? "var(--chart-amber)" : "var(--foreground)",
              }}>{activeMission.priorityTier}</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 4, marginTop: 4 }}>
              <div style={{ width: 6, height: 6, borderRadius: "50%", backgroundColor: "var(--chart-cyan, #06b6d4)" }} />
              <span style={{ fontSize: 12, color: "var(--muted-foreground)" }}>EM Engagement Active</span>
            </div>
          </div>
        </div>

        {/* ===== Event Feed Panel ===== */}
        <div style={{
          position: "absolute", bottom: 0, left: 0, right: 0, zIndex: 20,
          backgroundColor: "var(--card)",
          borderTop: "1px solid var(--border)",
          padding: "8px 12px",
          display: "flex", gap: 16, overflowX: "auto",
          boxShadow: "0 -2px 8px rgba(16,24,40,0.06)",
        }}>
          {missionEvents.map((evt) => {
            const Icon = evt.icon;
            return (
              <div key={evt.id} style={{ display: "flex", alignItems: "center", gap: 4, flexShrink: 0 }}>
                <Icon style={{ width: 11, height: 11, color: evt.color }} />
                <span style={{ fontSize: 12, fontWeight: 600, color: "var(--foreground)", whiteSpace: "nowrap" }}>
                  {evt.label}
                </span>
                <span style={{ fontSize: 8, color: "var(--muted-foreground)", whiteSpace: "nowrap" }}>
                  {evt.time}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Info strip at bottom */}
      <div style={{
        padding: "12px 16px",
        backgroundColor: "var(--card)",
        borderTop: "1px solid var(--border)",
        display: "flex", justifyContent: "space-between", alignItems: "center",
      }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
          <span style={{ fontSize: 12, fontWeight: 400, color: "var(--muted-foreground)", fontFamily: FG }}>
            Threat Bearing
          </span>
          <span style={{ fontSize: "var(--text-sm)", fontWeight: 700, color: "var(--foreground)", fontFamily: FG }}>
            {linkedThreat.heading}deg | {(linkedThreat.speed * 0.071).toFixed(1)} km
          </span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 0, textAlign: "right" }}>
          <span style={{ fontSize: 12, fontWeight: 400, color: "var(--muted-foreground)", fontFamily: FG }}>
            Grid Ref
          </span>
          <span style={{ fontSize: "var(--text-sm)", fontWeight: 700, color: "var(--foreground)", fontFamily: FG }}>
            {linkedThreat.current_position.lat.toFixed(3)} N, {linkedThreat.current_position.lng.toFixed(3)} E
          </span>
        </div>
      </div>
    </div>
    </>
  );
}

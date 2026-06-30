/**
 * MapCouplingOverlay — Phase 6 map coupling enhancements.
 *
 * Renders dynamic overlays that respond to highlightedEntity from the
 * Live Command Widget and Decision Board:
 *
 *  1. Observation pings — pulse animation at OBS location
 *  2. Trace paths — polylines from path_points
 *  3. Intel uncertainty rings — dashed circles for AWAITING_CORRELATION
 *  4. Threat focus bundle — highlights linked Intel + "Intel xN" label
 *  5. Mission focus — envelope glow + assigned asset glow
 *  6. Lifecycle fading — ghost dropped, hide archived, "Last seen" for lost
 */

import React from "react";
import {
  observations, traces, allIntelObjects, threats, missions, assets,
  type Observation, type Trace, type Mission, type Asset,
} from "../../data/mock-data";

const FG = "'Figtree', sans-serif";

/* ------------------------------------------------------------------ */
/*  Coordinate conversion: lat/lng → percentage viewport               */
/* ------------------------------------------------------------------ */
const MAP_BOUNDS = { latMin: 31.28, latMax: 31.36, lngMin: 75.51, lngMax: 75.62 };

function toVP(lat: number, lng: number): { x: number; y: number } {
  const x = ((lng - MAP_BOUNDS.lngMin) / (MAP_BOUNDS.lngMax - MAP_BOUNDS.lngMin)) * 100;
  const y = (1 - (lat - MAP_BOUNDS.latMin) / (MAP_BOUNDS.latMax - MAP_BOUNDS.latMin)) * 100;
  return { x: Math.max(2, Math.min(98, x)), y: Math.max(2, Math.min(98, y)) };
}

/* ------------------------------------------------------------------ */
/*  Entity type color (per spec)                                       */
/* ------------------------------------------------------------------ */
const ENTITY_CLR: Record<string, string> = {
  OBS: "#3B82F6", TRC: "#8B5CF6", INT: "#F59E0B",
  THR: "#EF4444", MSN: "#10B981", TSK: "#06B6D4",
};

/* ------------------------------------------------------------------ */
/*  Observation state → dot style (per spec)                           */
/* ------------------------------------------------------------------ */
function obsStateDot(state: string): { color: string; pulsing: boolean; label: string } {
  switch (state) {
    case "CREATED": return { color: ENTITY_CLR.OBS, pulsing: false, label: "Pending" };
    case "PROMOTED": return { color: ENTITY_CLR.OBS, pulsing: true, label: "Assigned" };
    case "SPAM": return { color: "var(--chart-slate)", pulsing: false, label: "Invalid" };
    default: return { color: ENTITY_CLR.OBS, pulsing: false, label: state };
  }
}

/* ------------------------------------------------------------------ */
/*  Trace state → dot style (per spec)                                 */
/* ------------------------------------------------------------------ */
function traceStateDot(state: string): { color: string; pulsing: boolean; label: string } {
  switch (state) {
    case "CREATED": case "TRACKING": return { color: ENTITY_CLR.TRC, pulsing: true, label: "Active" };
    case "MODIFIED": return { color: "#F59E0B", pulsing: false, label: "Stale" };
    case "PROMOTED": return { color: ENTITY_CLR.TRC, pulsing: false, label: "Fused" };
    case "DROPPED": return { color: "var(--chart-slate)", pulsing: false, label: "Dropped" };
    default: return { color: ENTITY_CLR.TRC, pulsing: false, label: state };
  }
}

/* ------------------------------------------------------------------ */
/*  Intel state → dot style (per spec)                                 */
/* ------------------------------------------------------------------ */
function intelStateDot(status: string): { color: string; pulsing: boolean; label: string } {
  switch (status) {
    case "AWAITING_CORRELATION": return { color: ENTITY_CLR.INT, pulsing: true, label: "Analyzing" };
    case "CORRELATED": return { color: ENTITY_CLR.INT, pulsing: false, label: "Correlated" };
    case "HOSTILE": return { color: "#EF4444", pulsing: true, label: "Hostile" };
    case "FRIENDLY": return { color: "#22c55e", pulsing: false, label: "Friendly" };
    case "FLAGGED_INVALID": return { color: "var(--chart-slate)", pulsing: false, label: "Dismissed" };
    default: return { color: ENTITY_CLR.INT, pulsing: false, label: status };
  }
}

/* ------------------------------------------------------------------ */
/*  Source type → color mapping (for sensor icon tint)                  */
/* ------------------------------------------------------------------ */
function obsColor(sourceType: string): string {
  switch (sourceType) {
    case "RADAR": return "var(--chart-green)";
    case "RF": return "var(--chart-violet)";
    case "OPTICAL": return "var(--chart-cyan)";
    case "ACOUSTIC": return "var(--chart-amber)";
    case "SITREP": return "var(--chart-amber)";
    default: return "var(--chart-slate)";
  }
}

/* ================================================================== */
/*  MAIN COMPONENT                                                     */
/* ================================================================== */
export interface MapCouplingOverlayProps {
  highlightedEntity: string | null;
  onClickObservation?: (id: string) => void;
  onClickTrace?: (id: string) => void;
}

export function MapCouplingOverlay({ highlightedEntity, onClickObservation, onClickTrace }: MapCouplingOverlayProps) {
  /* Inject pulse animation once */
  React.useEffect(() => {
    const id = "map-pulse-css";
    if (document.getElementById(id)) return;
    const style = document.createElement("style");
    style.id = id;
    style.textContent = `@keyframes mapPulse { 0%,100%{opacity:1} 50%{opacity:0.3} }`;
    document.head.appendChild(style);
  }, []);
  const hId = highlightedEntity;

  /* ---- Determine what kind of entity is highlighted ---- */
  const isObs = hId?.startsWith("OBS_");
  const isTrace = hId?.startsWith("TRC_");
  const isIntel = hId?.startsWith("INT_");
  const isThreat = hId?.startsWith("T_");
  const isMission = hId?.startsWith("M_");
  const isAsset = hId?.startsWith("CD_");

  /* ---- Find highlighted entity data ---- */
  const highlightedObs = isObs ? observations.find(o => o.id === hId) : null;
  const highlightedTrace = isTrace ? traces.find(t => t.id === hId) : null;
  const highlightedThreat = isThreat ? threats.find(t => t.id === hId) : null;
  const highlightedMission = isMission ? missions.find(m => m.id === hId) : null;

  /* ---- Linked intel IDs when focusing a threat ---- */
  const linkedIntelIds = highlightedThreat?.associated_intel_ids || [];
  const linkedIntels = linkedIntelIds
    .map(iid => allIntelObjects.find((io: any) => (io.id || io.intel_id) === iid))
    .filter(Boolean);

  /* ---- Linked assets when focusing a mission ---- */
  const linkedAssetIds = highlightedMission?.assigned_asset_ids || [];
  const linkedAssets = linkedAssetIds
    .map(aid => assets.find(a => a.id === aid))
    .filter(Boolean);

  /* ---- AWAITING_CORRELATION intel objects (always show uncertainty rings) ---- */
  const awaitingIntel = allIntelObjects.filter(
    (io: any) => io.correlation_status === "AWAITING_CORRELATION"
  );

  /* ---- Active observations (not SPAM) for subtle map presence ---- */
  const activeObs = observations.filter(o => o.state !== "SPAM");
  const droppedTraces = traces.filter(t => t.state === "DROPPED");
  const activeTraces = traces.filter(t => t.state !== "DROPPED");

  return (
    <>
      {/* ============================================================
          1) OBSERVATION MARKERS — clickable dots, label when focused
      ============================================================ */}
      <div className="absolute inset-0 pointer-events-none" style={{ zIndex: 7 }}>
        {activeObs.map(obs => {
          const { x, y } = toVP(obs.location.lat, obs.location.lng);
          const isFocused = hId === obs.id;
          const sd = obsStateDot(obs.state);
          const isPromoted = obs.state === "PROMOTED";

          return (
            <div
              key={obs.id}
              className="absolute"
              style={{
                left: `${x}%`, top: `${y}%`,
                transform: "translate(-50%, -50%)",
                opacity: isPromoted && !isFocused ? 0.35 : 1,
                transition: "opacity 300ms",
                pointerEvents: "auto",
                cursor: "pointer",
              }}
              onClick={() => onClickObservation?.(obs.id)}
            >
              {/* Dot marker — entity type color */}
              <div style={{
                width: isFocused ? 12 : 8,
                height: isFocused ? 12 : 8,
                borderRadius: "50%",
                backgroundColor: sd.color,
                border: `1.5px solid ${isFocused ? "white" : "rgba(255,255,255,0.4)"}`,
                boxShadow: isFocused ? `0 0 8px ${sd.color}` : `0 0 4px ${sd.color}40`,
                transition: "all 200ms",
              }} />

              {/* Label chip — ONLY when focused */}
              {isFocused && (
                <div style={{
                  position: "absolute",
                  top: 14, left: "50%", transform: "translateX(-50%)",
                  whiteSpace: "nowrap",
                  display: "flex", alignItems: "center",
                  fontSize: 8, fontWeight: 600, fontFamily: FG,
                  color: "var(--foreground)",
                  backgroundColor: "var(--card)",
                  border: "1px solid var(--border)",
                  padding: "0px 8px", borderRadius: 4,
                  boxShadow: "var(--elevation-xs)",
                }}>
                  {obs.id}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* ============================================================
          2) TRACE PATHS — clickable polylines from path_points
      ============================================================ */}
      <svg
        className="absolute inset-0 w-full h-full"
        style={{ pointerEvents: "none", zIndex: 6 }}
      >
        {/* Direction arrowhead marker definition */}
        <defs>
          <marker id="trace-arrow" viewBox="0 0 6 4" refX="3" refY="2" markerWidth="6" markerHeight="4" orient="auto">
            <path d="M0,0 L6,2 L0,4 Z" fill="currentColor" opacity="0.7" />
          </marker>
          <filter id="trace-text-shadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="1" stdDeviation="1.5" floodColor="rgba(0,0,0,0.8)" />
          </filter>
        </defs>
        {/* Active traces */}
        {activeTraces.map(trace => {
          if (!trace.path_points || trace.path_points.length < 2) return null;
          const isFocused = hId === trace.id;
          const pts = trace.path_points.map(p => {
            const v = toVP(p.lat, p.lng);
            return `${v.x}%,${v.y}%`;
          }).join(" ");
          const tsd = traceStateDot(trace.state);
          const color = tsd.color;

          /* Predicted extension: if trace is promoted and has 3+ points, use the last segment as predicted */
          const isPromoted = trace.state === "PROMOTED";
          const hasPrediction = isPromoted && trace.path_points.length >= 3;
          const pastPts = hasPrediction
            ? trace.path_points.slice(0, -1).map(p => { const v = toVP(p.lat, p.lng); return `${v.x}%,${v.y}%`; }).join(" ")
            : pts;
          const predictedPts = hasPrediction
            ? (() => {
                const secondLast = trace.path_points[trace.path_points.length - 2];
                const last = trace.path_points[trace.path_points.length - 1];
                const v1 = toVP(secondLast.lat, secondLast.lng);
                const v2 = toVP(last.lat, last.lng);
                return `${v1.x}%,${v1.y}%  ${v2.x}%,${v2.y}%`;
              })()
            : null;

          return (
            <g key={trace.id} style={{ color }}>
              {/* Invisible wide hit-area for click */}
              <polyline
                points={pts}
                fill="none"
                stroke="transparent"
                strokeWidth="12"
                strokeLinecap="round"
                style={{ pointerEvents: "auto", cursor: "pointer" }}
                onClick={() => onClickTrace?.(trace.id)}
              />
              {/* Glow effect when focused */}
              {isFocused && (
                <polyline
                  points={pts}
                  fill="none"
                  stroke={color}
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity="0.15"
                />
              )}
              {/* Past/actual path — always solid */}
              <polyline
                points={pastPts}
                fill="none"
                stroke={color}
                strokeWidth={isFocused ? "2.5" : "1.2"}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={isFocused ? "0.9" : "0.45"}
                strokeDasharray="none"
                markerMid="url(#trace-arrow)"
              />
              {/* Predicted extension — dashed, lower opacity */}
              {predictedPts && (
                <polyline
                  points={predictedPts}
                  fill="none"
                  stroke={color}
                  strokeWidth={isFocused ? "2" : "1"}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity="0.5"
                  strokeDasharray="8 5"
                />
              )}
              {/* Observation dots along trace */}
              {isFocused && trace.path_points.map((p, i) => {
                const v = toVP(p.lat, p.lng);
                return (
                  <circle
                    key={i}
                    cx={`${v.x}%`} cy={`${v.y}%`}
                    r="3"
                    fill={color}
                    opacity="0.7"
                    stroke="white"
                    strokeWidth="1"
                  />
                );
              })}
              {/* Trace labels removed — blue dots only */}
            </g>
          );
        })}

        {/* Dropped traces — ghosted */}
        {droppedTraces.map(trace => {
          if (!trace.path_points || trace.path_points.length < 1) return null;
          const isFocused = hId === trace.id;
          if (trace.path_points.length === 1) {
            const v = toVP(trace.path_points[0].lat, trace.path_points[0].lng);
            return (
              <g key={trace.id}>
                <circle
                  cx={`${v.x}%`} cy={`${v.y}%`}
                  r={isFocused ? "6" : "4"}
                  fill="none"
                  stroke="var(--chart-slate)"
                  strokeWidth="1"
                  strokeDasharray="3 2"
                  opacity={isFocused ? "0.6" : "0.25"}
                />
                <line
                  x1={`${v.x - 0.4}%`} y1={`${v.y - 0.4}%`}
                  x2={`${v.x + 0.4}%`} y2={`${v.y + 0.4}%`}
                  stroke="var(--chart-slate)" strokeWidth="1" opacity={isFocused ? "0.5" : "0.2"}
                />
                <line
                  x1={`${v.x + 0.4}%`} y1={`${v.y - 0.4}%`}
                  x2={`${v.x - 0.4}%`} y2={`${v.y + 0.4}%`}
                  stroke="var(--chart-slate)" strokeWidth="1" opacity={isFocused ? "0.5" : "0.2"}
                />
                {isFocused && (
                  <text
                    x={`${v.x}%`} y={`${v.y + 2}%`}
                    fill="var(--chart-slate)" fontSize="8" fontFamily={FG} fontWeight="600"
                    textAnchor="middle" opacity="0.6"
                  >
                    {trace.id} · Dropped
                  </text>
                )}
              </g>
            );
          }
          const pts = trace.path_points.map(p => {
            const v = toVP(p.lat, p.lng);
            return `${v.x}%,${v.y}%`;
          }).join(" ");
          return (
            <g key={trace.id} opacity={isFocused ? "0.5" : "0.2"}>
              <polyline
                points={pts}
                fill="none"
                stroke="var(--chart-slate)"
                strokeWidth={isFocused ? "1.5" : "0.8"}
                strokeLinecap="round"
                strokeDasharray="3 4"
              />
              {isFocused && (
                <text
                  x={`${toVP(trace.path_points[0].lat, trace.path_points[0].lng).x}%`}
                  y={`${toVP(trace.path_points[0].lat, trace.path_points[0].lng).y + 2}%`}
                  fill="var(--chart-slate)" fontSize="8" fontFamily={FG} fontWeight="600"
                  textAnchor="middle" opacity="0.6"
                >
                  {trace.id} · Dropped{trace.drop_reason ? ` — ${trace.drop_reason}` : ""}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      {/* ============================================================
          3) INTEL UNCERTAINTY RINGS — AWAITING_CORRELATION objects
      ============================================================ */}
      <svg
        className="absolute inset-0 w-full h-full"
        style={{ pointerEvents: "none", zIndex: 7 }}
      >
        {awaitingIntel.map((io: any) => {
          const coords = io.location_coordinates;
          if (!coords) return null;
          const { x, y } = toVP(coords.lat, coords.lng);
          const ioId = io.id || io.intel_id;
          const isFocused = hId === ioId;
          const isd = intelStateDot(io.correlation_status);
          const color = isd.color;

          return (
            <g key={ioId}>
              {/* Simple uncertainty ring — subtle, no animation clutter */}
              <circle
                cx={`${x}%`} cy={`${y}%`}
                r={isFocused ? "14" : "8"}
                fill="none"
                stroke={color}
                strokeWidth={isFocused ? "1" : "0.6"}
                strokeDasharray="4 3"
                opacity={isFocused ? "0.5" : "0.2"}
              />
              {/* Center dot */}
              <circle
                cx={`${x}%`} cy={`${y}%`}
                r="2"
                fill={color}
                opacity={isFocused ? "0.7" : "0.3"}
              />
              {/* Label when focused only */}
              {isFocused && (
                <g>
                  <rect
                    x={`${x - 4}%`} y={`${y + 2.5}%`}
                    width="8%" height="2.2%"
                    rx="3" fill="var(--card)" stroke="var(--border)" strokeWidth="0.5"
                    opacity="0.95"
                  />
                  <text
                    x={`${x}%`} y={`${y + 4}%`}
                    fill={color} fontSize="8" fontFamily={FG} fontWeight="600"
                    textAnchor="middle"
                  >
                    {ioId}
                  </text>
                </g>
              )}
            </g>
          );
        })}
      </svg>

      {/* ============================================================
          4) THREAT FOCUS BUNDLE — linked Intel highlighted + "Intel xN"
      ============================================================ */}
      {highlightedThreat && linkedIntels.length > 0 && (
        <>
          {/* Connection lines from threat to each linked intel */}
          <svg
            className="absolute inset-0 w-full h-full"
            style={{ pointerEvents: "none", zIndex: 7 }}
          >
            {linkedIntels.map((io: any) => {
              const coords = io.location_coordinates;
              if (!coords) return null;
              const intelPt = toVP(coords.lat, coords.lng);
              const threatPt = toVP(
                highlightedThreat.current_position.lat,
                highlightedThreat.current_position.lng
              );
              const ioId = io.id || io.intel_id;

              return (
                <g key={ioId}>
                  {/* Connection line */}
                  <line
                    x1={`${threatPt.x}%`} y1={`${threatPt.y}%`}
                    x2={`${intelPt.x}%`} y2={`${intelPt.y}%`}
                    stroke="var(--chart-amber)"
                    strokeWidth="1"
                    strokeDasharray="4 3"
                    opacity="0.4"
                  >
                    <animate attributeName="stroke-dashoffset" values="0;-14" dur="2s" repeatCount="indefinite" />
                  </line>
                  {/* Intel highlight ring */}
                  <circle
                    cx={`${intelPt.x}%`} cy={`${intelPt.y}%`}
                    r="14"
                    fill="rgba(245,158,11,0.08)"
                    stroke="var(--chart-amber)"
                    strokeWidth="1.5"
                    opacity="0.6"
                  >
                    <animate attributeName="r" values="10;16;10" dur="2s" repeatCount="indefinite" />
                    <animate attributeName="opacity" values="0.6;0.2;0.6" dur="2s" repeatCount="indefinite" />
                  </circle>
                  {/* Intel dot */}
                  <circle
                    cx={`${intelPt.x}%`} cy={`${intelPt.y}%`}
                    r="3"
                    fill="var(--chart-amber)"
                    opacity="0.8"
                  />
                </g>
              );
            })}
          </svg>

          {/* "Intel xN" label near threat marker */}
          {(() => {
            const tp = toVP(
              highlightedThreat.current_position.lat,
              highlightedThreat.current_position.lng
            );
            return (
              <div
                className="absolute"
                style={{
                  left: `${tp.x + 2}%`, top: `${tp.y - 3}%`,
                  transform: "translate(0, -50%)",
                  zIndex: 10,
                  pointerEvents: "none",
                }}
              >
                <div style={{
                  display: "flex", alignItems: "center", gap: 4,
                  padding: "4px 8px", borderRadius: 4,
                  backgroundColor: "rgba(245,158,11,0.12)",
                  border: "1px solid rgba(245,158,11,0.25)",
                  fontSize: 12, fontWeight: 700, fontFamily: FG,
                  color: "var(--chart-amber)",
                  whiteSpace: "nowrap",
                  boxShadow: "var(--elevation-xs)",
                }}>
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <path d="M13.73 4a2 2 0 0 0-3.46 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
                  </svg>
                  Intel x{linkedIntels.length}
                </div>
              </div>
            );
          })()}
        </>
      )}

      {/* ============================================================
          5) MISSION FOCUS — envelope glow + assigned asset pulses
      ============================================================ */}
      {highlightedMission && linkedAssets.length > 0 && (
        <div className="absolute inset-0 pointer-events-none" style={{ zIndex: 9 }}>
          {linkedAssets.map((asset: any) => {
            if (!asset?.position) return null;
            const { x, y } = toVP(asset.position.lat, asset.position.lng);
            return (
              <div
                key={asset.id}
                className="absolute"
                style={{
                  left: `${x}%`, top: `${y}%`,
                  transform: "translate(-50%, -50%)",
                }}
              >
                {/* Pulsing glow ring */}
                <svg width="56" height="56" style={{ position: "absolute", top: -28, left: -28, pointerEvents: "none" }}>
                  <circle cx="28" cy="28" r="22" fill="none" stroke="var(--chart-cyan)" strokeWidth="2" opacity="0.5">
                    <animate attributeName="r" values="16;24;16" dur="1.5s" repeatCount="indefinite" />
                    <animate attributeName="opacity" values="0.5;0.15;0.5" dur="1.5s" repeatCount="indefinite" />
                  </circle>
                  <circle cx="28" cy="28" r="12" fill="none" stroke="var(--chart-cyan)" strokeWidth="1" opacity="0.3">
                    <animate attributeName="r" values="8;16;8" dur="1.2s" repeatCount="indefinite" />
                    <animate attributeName="opacity" values="0.3;0.05;0.3" dur="1.2s" repeatCount="indefinite" />
                  </circle>
                </svg>
                {/* Asset label */}
                <div style={{
                  position: "absolute",
                  top: 14, left: "50%", transform: "translateX(-50%)",
                  whiteSpace: "nowrap",
                  display: "flex", alignItems: "center", gap: 4,
                  fontSize: 8, fontWeight: 600, fontFamily: FG,
                  color: "var(--foreground)",
                  backgroundColor: "var(--card)",
                  border: "1px solid var(--border)",
                  padding: "0px 8px", borderRadius: 4,
                  boxShadow: "var(--elevation-xs)",
                }}>
                  <div style={{ width: 4, height: 4, borderRadius: "50%", backgroundColor: "var(--chart-cyan)" }} />
                  {asset.id}
                </div>
              </div>
            );
          })}

          {/* Mission label with asset count */}
          {(() => {
            const linkedThreat = threats.find(t => t.id === highlightedMission.linked_threat_id);
            if (!linkedThreat) return null;
            const tp = toVP(linkedThreat.current_position.lat, linkedThreat.current_position.lng);
            return (
              <div
                className="absolute"
                style={{
                  left: `${tp.x - 3}%`, top: `${tp.y + 3}%`,
                  zIndex: 10,
                  pointerEvents: "none",
                }}
              >
                <div style={{
                  display: "flex", alignItems: "center", gap: 4,
                  padding: "4px 8px", borderRadius: 4,
                  backgroundColor: "rgba(97,114,243,0.12)",
                  border: "1px solid rgba(97,114,243,0.25)",
                  fontSize: 12, fontWeight: 700, fontFamily: FG,
                  color: "var(--chart-indigo)",
                  whiteSpace: "nowrap",
                  boxShadow: "var(--elevation-xs)",
                }}>
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <circle cx="12" cy="12" r="10" />
                    <circle cx="12" cy="12" r="4" />
                  </svg>
                  {highlightedMission.name} · {linkedAssets.length} assets
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* ============================================================
          6) LIFECYCLE — Lost threats "Last seen" label
      ============================================================ */}
      <div className="absolute inset-0 pointer-events-none" style={{ zIndex: 8 }}>
        {threats
          .filter(t => t.lifecycle_state === "LOST" || t.lifecycle_state === "ESCAPED")
          .map(t => {
            const { x, y } = toVP(t.current_position.lat, t.current_position.lng);
            const isFocused = hId === t.id;
            if (!isFocused) return null;

            return (
              <div
                key={t.id}
                className="absolute"
                style={{
                  left: `${x}%`, top: `${y + 3}%`,
                  transform: "translateX(-50%)",
                }}
              >
                <div style={{
                  display: "flex", alignItems: "center", gap: 4,
                  padding: "4px 8px", borderRadius: 4,
                  backgroundColor: "rgba(148,163,184,0.12)",
                  border: "1px solid rgba(148,163,184,0.25)",
                  fontSize: 8, fontWeight: 600, fontFamily: FG,
                  color: "var(--chart-slate)",
                  whiteSpace: "nowrap",
                }}>
                  <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <circle cx="12" cy="12" r="10" />
                    <polyline points="12 6 12 12 16 14" />
                  </svg>
                  Last seen {new Date(t.state_history?.[t.state_history.length - 1]?.timestamp || "").toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}
                </div>
              </div>
            );
          })}
      </div>
    </>
  );
}

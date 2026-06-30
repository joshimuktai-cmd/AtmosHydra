/**
 * EdgeAtmosLayers — pilot map overlay.
 *
 * Visual recipes ported from the Atmos Hydra catalogue HTMLs:
 *   • UAV waypoint flight path  — translucent sphere per WP, glowing cyan
 *     path tube + ground shadow, green arrowhead drone, trail, frequency
 *     emanation lines (uav_waypoint_sphere.html).
 *   • EW Wave families M1–M9     — magenta cone / sector / beam / hemisphere
 *     CUAS coverage shapes, layered or single, with dashed max-range
 *     boundary and concentric range rings (final.html).
 *
 * All 2D-SVG; pure rendering, pointer-events: none.
 */

import { confidenceBand } from "../../data/confidence";
import React, { useState } from "react";
import {
  tracks, vulnerablePoints, vulnerableAreas, cuasInventory, sensors, groundStations,
  WAVE_FAMILIES, WAVE_COLOR,
  CLASS_COLOR, CRIT_COLOR, READINESS_COLOR, projectToPct, MAP_BOUNDS,
  type SensorSource, type CUASInventoryItem, type UASTrack,
  type EngagementPhase,
} from "../../data/edge-atmos-pilot";
import { useScenario } from "./ScenarioContext";
import { buildScenarioTracks, SCENARIO_STEPS } from "../../data/scenarios";
import {
  getDeliveredSitreps, subscribeVisualSitrep,
  type VisualSitrep,
} from "../../data/visual-sitrep";
import {
  getLifecycleState, subscribeLifecycle, getDynamicTracks,
} from "../../data/lifecycle";
import {
  getDirectives, subscribeDirectives,
} from "../../data/engagement";
import { MapCallout } from "./MapCallout";
import { NATO } from "./MapGlyphs";
import { CatalogIcon, type CatalogKind } from "./catalogIcons";

/* map app asset types → catalog 2D icon kinds (live-map re-skin) */
const SENSOR_CAT: Record<string, CatalogKind> = { RADAR: "sensor-radar", RF: "sensor-rf", "EO/IR": "sensor-eo" };
function cuasCatKind(method?: string): CatalogKind {
  if (method === "RF Jamming") return "cuas-hand";
  if (method === "GPS Spoofing" || method === "Cyber Takeover") return "cuas-veh";
  return "cuas-fixed";
}

/** Curated-map asset layout (screen %% + catalog kind) — shared by the 2D
 *  markers and the 3D scene (MapScene3D) so both stay in sync. */
export const CURATED_LAYOUT: { kind: CatalogKind; xPct: number; yPct: number; aff: "friend" | "foe"; label: string }[] = [
  { kind: "uas-multi", xPct: 44, yPct: 55, aff: "friend", label: "UAS-6616" },
  { kind: "uas-multi", xPct: 66, yPct: 70, aff: "foe", label: "TH-6617" },
  { kind: "cuas-hand", xPct: 30, yPct: 62, aff: "friend", label: "C-UAS" },
  { kind: "cuas-veh", xPct: 48, yPct: 75, aff: "friend", label: "C-UAS" },
  { kind: "cuas-fixed", xPct: 64, yPct: 60, aff: "friend", label: "C-UAS" },
  { kind: "sensor-radar", xPct: 36, yPct: 49, aff: "friend", label: "RADAR" },
  { kind: "sensor-eo", xPct: 60, yPct: 52, aff: "friend", label: "EO/IR" },
  { kind: "sitrep", xPct: 50, yPct: 83, aff: "friend", label: "SITREP" },
];
import { placeCallouts, type CalloutSeed } from "./place-callouts";
import { totUrgencyColor, type ClassificationTint } from "./map-tokens";
import {
  getEnemyCuas, getEnemyVps, getEnemyVas,
  INTERNATIONAL_BORDER, JURISDICTION_POLYGON,
} from "../../data/enemy-elements";

const FG = "'Figtree', sans-serif";

/** Deterministic 4-digit label number from a track id. */
export function labelNum(id: string): number {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = ((h << 5) - h + id.charCodeAt(i)) | 0;
  return 1000 + (Math.abs(h) % 9000);
}

/** Deterministic threat priority (High / Medium / Low) from a track id. */
function threatPriority(id: string): "High" | "Medium" | "Low" {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = ((h << 5) - h + id.charCodeAt(i)) | 0;
  const r = Math.abs(h) % 3;
  return r === 0 ? "High" : r === 1 ? "Medium" : "Low";
}

/** Hover tooltip — dark card with the asset id + 1-2 info lines. */
export function AssetTip({ title, lines, accent }: { title: string; lines?: string[]; accent: string }) {
  return (
    <div style={{
      position: "absolute", top: "calc(100% + 8px)", left: "50%", transform: "translateX(-50%)",
      minWidth: 132, backgroundColor: "rgba(20,26,36,0.97)",
      border: "1px solid rgba(255,255,255,0.08)", borderRadius: 6, boxShadow: "0 8px 24px rgba(0,0,0,0.45)",
      padding: "8px 10px", pointerEvents: "none", zIndex: 40, fontFamily: FG, whiteSpace: "nowrap",
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
        <span style={{ width: 7, height: 7, borderRadius: 999, background: accent, flexShrink: 0 }} />
        <span style={{ fontSize: 12, fontWeight: 700, color: "#E5EAF0", fontVariantNumeric: "tabular-nums" }}>{title}</span>
      </div>
      {lines?.map((l, i) => (
        <div key={i} style={{ fontSize: 11, color: "#9AA7B4", marginTop: 3, marginLeft: 13 }}>{l}</div>
      ))}
    </div>
  );
}

/** Positioned asset marker with built-in hover (scale + tooltip) and click. */
export function AssetMarker({ x, y, z = 9, onClick, title, lines, accent, dim, glow, children }: {
  x: number; y: number; z?: number;
  onClick?: () => void; title: string; lines?: string[]; accent: string;
  dim?: boolean; glow?: string; children: React.ReactNode;
}) {
  const [hov, setHov] = React.useState(false);
  return (
    <div
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      onClick={onClick}
      style={{
        position: "absolute", left: `${x}%`, top: `${y}%`,
        transform: "translate(-50%, -50%)", zIndex: hov ? 30 : z,
        display: "flex", flexDirection: "column", alignItems: "center",
        cursor: onClick ? "pointer" : "default", pointerEvents: "auto",
        opacity: dim ? 0.3 : 1, transition: "opacity 200ms",
      }}>
      <div style={{
        transition: "transform 140ms",
        transform: hov ? "scale(1.12)" : undefined,
        filter: glow ? `drop-shadow(0 0 6px ${glow})` : undefined,
      }}>
        {children}
      </div>
      {hov && <AssetTip title={title} lines={lines} accent={accent} />}
    </div>
  );
}

const SENSOR_LABEL: Record<SensorSource, string> = { RADAR: "R", RF: "F", "EO/IR": "E" };
const SENSOR_COLOR: Record<SensorSource, string> = {
  RADAR: "#22d3ee",
  RF:    "#a855f7",
  "EO/IR": "#f59e0b",
};

function haversineKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const la1 = (a.lat * Math.PI) / 180;
  const la2 = (b.lat * Math.PI) / 180;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(la1) * Math.cos(la2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/**
 * Fallback TOT estimate for foe tracks that don't yet have an engagement
 * directive: distance from current position to the closest VP, divided
 * by ground speed.
 *
 * `vulnerablePoints` is already in scope from the top-of-file ESM import.
 */
function estimateTotSec(track: UASTrack): number {
  if (track.classification !== "Foe") return 0;
  if (!track.speedKmh || track.speedKmh < 1) return 0;
  const nearest = vulnerablePoints
    .map((v) => haversineKm(track, v))
    .sort((a, b) => a - b)[0];
  if (nearest == null) return 0;
  return Math.max(0, (nearest / track.speedKmh) * 3600);
}

/** Engagement loop colour palette */
const PHASE_COLOR: Record<EngagementPhase, string> = {
  Detected:   "#22d3ee",  // cyan — raw sensor return
  Classified: "#f59e0b",  // amber — IFF call made
  Broadcast:  "#fbbf24",  // yellow — notification fan-out
  Locked:     "#dc2626",  // red — engagement chain
  Engaging:   "#dc2626",
  Cleared:    "#64748b",
};

/** Path & drone palette from uav_waypoint_sphere.html */
const PATH = {
  tube:     "#1166ee",
  glow:     "#44aaff",
  shadow:   "#1166ee",
  drone:    "#22cc44",
  droneHi:  "#66ff88",
  trail:    "#44ff66",
  freq:     "#44ffaa",
};

/** Distance-based scale: 1° lat ≈ 111 km, mapped to map% via bounds. */
function kmToPctY(km: number): number {
  return (km / 111) / (32.6 - 30.8) * 100;
}
function kmToPctX(km: number, lat: number): number {
  return (km / (111 * Math.cos((lat * Math.PI) / 180))) / (76.5 - 74.5) * 100;
}

export function EdgeAtmosLayers({
  showFriendly = true,
  showFoe = true,
  showUnknown = true,
  showVP = true,
  showVA = true,
  showCuas = true,
  showSensors = true,
  showSitreps = true,
  showEnemyCuas = true,
  showEnemyVp = true,
  showEnemyVa = true,
  showBorders = true,
  showLabels = true,
  curated = false,
  highlightedSitrepId,
  selectedThreatId,
  selectedVpId,
  selectedVaId,
  onPickSitrep,
  onPickVp,
  onPickVa,
  onPickSensor,
  onPickThreat,
  onPickCuas,
  onPickGcs,
  onPickEnemy,
}: {
  showFriendly?: boolean;
  showFoe?: boolean;
  showUnknown?: boolean;
  showVP?: boolean;
  showVA?: boolean;
  showCuas?: boolean;
  showSensors?: boolean;
  showSitreps?: boolean;
  /** Intel-driven enemy overlays (PRD §10.4 / Map Vis Ref §4–5). */
  showEnemyCuas?: boolean;
  showEnemyVp?: boolean;
  showEnemyVa?: boolean;
  /** Jurisdiction polygon + International Border line (Map Vis Ref §1). */
  showBorders?: boolean;
  /** Always-on track annotations (id · alt · speed). Per spec §10.1 preset Operational Default. */
  showLabels?: boolean;
  /** Curated/clean demo: exactly 1 friendly + 1 foe UAS · 3 C-UAS · 2 sensors ·
   *  1 SITREP, no dynamic threats, no GCS/VP/VA/enemy overlays. */
  curated?: boolean;
  highlightedSitrepId?: string | null;
  /** Drives recommended-C-UAS / sensor-contributor / at-risk VP-VA highlights. */
  selectedThreatId?: string | null;
  selectedVpId?: string | null;
  selectedVaId?: string | null;
  onPickSitrep?: (s: VisualSitrep) => void;
  onPickVp?: (vp: { id: string }) => void;
  onPickVa?: (va: { id: string }) => void;
  onPickSensor?: (s: { id: string }) => void;
  /** Foe UAS marker click → open the threat detail panel. */
  onPickThreat?: (id: string) => void;
  /** Friendly C-UAS marker click. */
  onPickCuas?: (id: string) => void;
  /** Ground Control Station marker click. */
  onPickGcs?: (g: { id: string; foe: boolean }) => void;
  /** Intel-derived foe asset (C-UAS / VP) marker click. */
  onPickEnemy?: (kind: "cuas" | "vp", id: string) => void;
}) {
  const scenario = useScenario();

  // Subscribe to Visual SITREP store
  const [, force] = React.useState(0);
  React.useEffect(() => subscribeVisualSitrep(() => force((v) => v + 1)), []);
  React.useEffect(() => subscribeLifecycle(() => force((v) => v + 1)), []);
  React.useEffect(() => subscribeDirectives(() => force((v) => v + 1)), []);
  const sitreps = getDeliveredSitreps();
  // When a scenario is running, the seeded foes are hidden — only the scenario
  // drones (at the current step) appear. Friendly UAS stay visible throughout.
  const scenarioTracks = scenario.active && scenario.step !== "Idle"
    ? buildScenarioTracks(scenario.active, scenario.step as EngagementPhase)
    : [];
  const baseTracks = scenario.active
    ? tracks.filter((t) => t.classification === "Friendly")
    : tracks;
  // Synthetic foes from the continuous-spawn lifecycle simulator
  const dynamicTracks = getDynamicTracks();
  // Curated/clean view skips scenario + dynamic foes entirely.
  const merged = curated ? tracks : [...baseTracks, ...scenarioTracks, ...dynamicTracks];

  let visibleTracks = merged.filter((t) => {
    if (t.classification === "Friendly" && !showFriendly) return false;
    if (t.classification === "Foe" && !showFoe) return false;
    if (t.classification === "Unknown" && !showUnknown) return false;
    return true;
  });
  // Curated layout: place every asset at a precise on-screen %% (no zoom/pan,
  // so projectToPct %% maps straight to the visible map). Spread across the
  // centre, clear of the top-right command console.
  const at = (xPct: number, yPct: number) => ({
    lat: MAP_BOUNDS.latMax - (yPct / 100) * (MAP_BOUNDS.latMax - MAP_BOUNDS.latMin),
    lng: MAP_BOUNDS.lngMin + (xPct / 100) * (MAP_BOUNDS.lngMax - MAP_BOUNDS.lngMin),
  });
  if (curated) {
    // Exactly one friendly + one foe drone, at fixed positions. The seed is
    // friendly-only, so the foe reuses a *second* friendly track (it keeps that
    // id → it has a lifecycle state, so its glyph actually renders) flipped to
    // Foe. Using a new synthetic id would make the track-loop skip it.
    const friendlies = visibleTracks.filter((t) => t.classification === "Friendly");
    const f = friendlies[0] ? { ...friendlies[0], ...at(44, 55) } : undefined;
    const foeBase = friendlies[1] ?? friendlies[0];
    const foe = foeBase
      ? { ...foeBase, classification: "Foe" as const, callsign: undefined, ...at(66, 70) }
      : undefined;
    visibleTracks = [f, foe].filter(Boolean) as typeof visibleTracks;
  }

  // Curated counts: 3 C-UAS · 2 sensors · 1 SITREP (full sets otherwise),
  // each pinned to a clean, well-separated central position.
  const cuasPos = [at(30, 62), at(48, 75), at(64, 60)];
  const sensorPos = [at(36, 49), at(60, 52)];
  const sitrepPos = [at(50, 83)];
  const cuasList = curated
    ? cuasInventory.slice(0, 3).map((c, i) => ({ ...c, ...cuasPos[i] }))
    : cuasInventory;
  const sensorList = curated
    ? sensors.slice(0, 2).map((s, i) => ({ ...s, ...sensorPos[i] }))
    : sensors;
  const sitrepList = curated
    ? sitreps.slice(0, 1).map((s, i) => ({ ...s, ...sitrepPos[i] }))
    : sitreps;

  /* =====================================================================
     CONTEXTUAL HIGHLIGHT CONTEXT — driven by selectedThreatId etc.
     Spec §10.1: when a threat is selected, the assigned C-UAS envelope
     gets emphasised, contributing sensors are highlighted, and the
     at-risk VP/VA is marked. When a VP/VA is selected, threats targeting
     it surface.
     ===================================================================== */
  const selectedTrack = selectedThreatId ? merged.find((t) => t.id === selectedThreatId) ?? null : null;
  const selectedDirective = selectedThreatId
    ? getDirectives().find((d) => d.threatTrackId === selectedThreatId
        && d.state !== "Completed" && d.state !== "Aborted") ?? null
    : null;
  /** When a threat is selected, the assigned (or recommended) C-UAS id. */
  const recommendedCuasId = selectedDirective?.assignedCuasId ?? null;
  /** Sensor kinds that contributed to this track (RADAR / RF / EO/IR). */
  const contributingSensorKinds = selectedTrack ? new Set(selectedTrack.sources) : null;
  /** At-risk VP/VA id derived from the directive snapshot's targetName. */
  const atRiskVpId = selectedDirective
    ? (vulnerablePoints.find((v) => v.name === selectedDirective.snapshot.targetName)?.id ?? null)
    : null;
  const atRiskVaId = selectedDirective
    ? (vulnerableAreas.find((v) => v.name === selectedDirective.snapshot.targetName)?.id ?? null)
    : null;

  /** Reverse direction: when a VP/VA is selected, threats targeting it light up. */
  const vpVaTargetingThreatIds = (() => {
    const ids = new Set<string>();
    if (!selectedVpId && !selectedVaId) return ids;
    const target = selectedVpId
      ? vulnerablePoints.find((v) => v.id === selectedVpId)?.name
      : vulnerableAreas.find((v) => v.id === selectedVaId)?.name;
    if (!target) return ids;
    getDirectives().forEach((d) => {
      if (d.snapshot.targetName === target
          && d.state !== "Completed" && d.state !== "Aborted") {
        ids.add(d.threatTrackId);
      }
    });
    return ids;
  })();
  const hasContextSelection = !!(selectedThreatId || selectedVpId || selectedVaId);

  /* =====================================================================
     CALLOUT LOD (level of detail)
     Default-uncluttered map: only "hot" tracks print a callout. Hot =
       • all foes (operator must always know about hostiles)
       • the selected threat and anyone it targets via VP/VA reverse-highlight
       • everyone in richMode (scenario playback)
     Friendly + unknown tracks stay glyph-only unless explicitly hot. The
     `showLabels` flag now means "always print labels for visible tracks"
     (operator override).
     ===================================================================== */
  type Hot = { track: UASTrack; tint: ClassificationTint; priority: number; highlighted: boolean };
  const hotTracks: Hot[] = [];
  const isRichMode = !!scenario.active;
  for (const t of visibleTracks) {
    const isFoe = t.classification === "Foe";
    const isSelected = selectedThreatId === t.id;
    const inTargeting = vpVaTargetingThreatIds.has(t.id);
    // Every UAS prints a pill: affiliation-coloured dot + id (foe also shows priority).
    // Non-track entities (sensors, C-UAS, VP/VA …) remain icon-only.
    const tint: ClassificationTint = t.classification === "Foe" ? "foe"
                                   : t.classification === "Friendly" ? "friendly"
                                   : "unknown";
    // Lower number = placed first. Foes own the placement budget.
    const priority = isFoe ? 0
                   : (isSelected || inTargeting) ? 1
                   : t.classification === "Unknown" ? 2 : 3;
    hotTracks.push({ track: t, tint, priority, highlighted: isSelected || inTargeting });
  }
  const calloutSeeds: CalloutSeed[] = hotTracks.map(({ track, priority }) => {
    const p = projectToPct(track.lat, track.lng);
    // Approximate callout size in % space — small map = generous margin.
    return { id: track.id, x: p.x, y: p.y, w: 16, h: 7, priority };
  });
  const placedById = new Map(placeCallouts(calloutSeeds).map((p) => [p.id, p]));

  // Rich decorations (waypoint spheres, flight paths, wave shapes, trails,
  // frequency emanation lines) only render when a scenario is active — that's
  // the focused use case for the operator. Default map stays minimal.
  const richMode = !!scenario.active;

  return (
    <div className="absolute inset-0" style={{
      zIndex: 6, pointerEvents: "none",
    }}>
      <style>{`
        @keyframes eal-pulse {
          0%   { r: 0; opacity: 0.8; }
          80%  { opacity: 0.1; }
          100% { r: var(--max-r, 4); opacity: 0; }
        }
        @keyframes eal-dash-flow {
          to { stroke-dashoffset: -8; }
        }
        @keyframes eal-blink {
          0%, 100% { opacity: 1; }
          50%      { opacity: 0.3; }
        }
        .eal-pulse-ring   { animation: eal-pulse 2.2s ease-out infinite; transform-origin: center; }
        .eal-dash-flow    { animation: eal-dash-flow 1.4s linear infinite; }
        .eal-blink-marker { animation: eal-blink 1.2s ease-in-out infinite; }
      `}</style>

      {/* === SVG LAYER — paths, waves, polygons === */}
      <svg
        width="100%" height="100%"
        viewBox="0 0 100 100" preserveAspectRatio="none"
        style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
      >
        {/* Defs — drop-shadow / glow filter */}
        <defs>
          <filter id="path-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="0.4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* ── Boundaries — drawn first so they sit beneath operational layers ── */}
        {showBorders && (() => {
          const jpts = JURISDICTION_POLYGON.map(({ lat, lng }) => projectToPct(lat, lng));
          const jd = jpts.map((p, i) => (i === 0 ? "M" : "L") + ` ${p.x} ${p.y}`).join(" ") + " Z";
          const ibPts = INTERNATIONAL_BORDER.map(({ lat, lng }) => projectToPct(lat, lng));
          const ibD = ibPts.map((p, i) => (i === 0 ? "M" : "L") + ` ${p.x} ${p.y}`).join(" ");
          return (
            <g key="boundaries">
              {/* Jurisdiction polygon — soft amber fill + dashed amber outline */}
              <path d={jd} fill="#facc15" fillOpacity={0.03}
                stroke="#fbbf24" strokeOpacity={0.65} strokeWidth={0.28}
                strokeDasharray="1.6 0.9" vectorEffect="non-scaling-stroke" />
              {/* International Border — solid red, thicker, with a soft halo */}
              <path d={ibD} fill="none"
                stroke="#dc2626" strokeOpacity={0.25} strokeWidth={0.9}
                vectorEffect="non-scaling-stroke" />
              <path d={ibD} fill="none"
                stroke="#dc2626" strokeWidth={0.42}
                strokeLinecap="round" strokeLinejoin="round"
                vectorEffect="non-scaling-stroke" />
            </g>
          );
        })()}

        {/* ── Enemy VAs — distinct hatched red outline so operators can't
             confuse them with own-force VAs ── */}
        {showEnemyVa && getEnemyVas().map((ev) => {
          const pts = ev.polygon.map(({ lat, lng }) => projectToPct(lat, lng));
          const d = pts.map((p, i) => (i === 0 ? "M" : "L") + ` ${p.x} ${p.y}`).join(" ") + " Z";
          return (
            <path key={ev.id} d={d}
              fill="#dc2626" fillOpacity={0.08}
              stroke="#dc2626" strokeOpacity={0.75}
              strokeWidth={0.22} strokeDasharray="0.8 0.6"
              vectorEffect="non-scaling-stroke" />
          );
        })}

        {/* ── UAS movement trails — show a dashed flight path for every
             visible track with a forecast. Friendlies get a soft green
             stream, unknowns amber, foes red (the heavy red shows again
             inside EngagementLifecycle when richMode is on). The dash
             animation makes it obvious that the drone is moving. */}
        {visibleTracks.map((t) => {
          if (!t.forecast || t.forecast.length < 2) return null;
          const pts = t.forecast.map((f) => projectToPct(f.lat, f.lng));
          const d = pts.map((p, i) => (i === 0 ? "M" : "L") + ` ${p.x} ${p.y}`).join(" ");
          const col = t.classification === "Foe"      ? "#dc2626"
                   : t.classification === "Friendly" ? "#10b981"
                   :                                    "#f59e0b";
          return (
            <path key={`uas-path-${t.id}`} d={d}
              fill="none" stroke={col}
              strokeWidth={t.classification === "Foe" ? 0.32 : 0.26}
              strokeOpacity={0.7}
              strokeDasharray="0.9 0.7"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              className="eal-dash-flow" />
          );
        })}

        {/* ── Vulnerable Areas — quieter outlines by default,
             highlighted when at risk from the selected threat ── */}
        {showVA && vulnerableAreas.map((va) => {
          const pts = va.polygon.map(({ lat, lng }) => projectToPct(lat, lng));
          const d = pts.map((p, i) => (i === 0 ? "M" : "L") + ` ${p.x} ${p.y}`).join(" ") + " Z";
          const c = CRIT_COLOR[va.criticality];
          const atRisk = atRiskVaId === va.id || selectedVaId === va.id;
          const dimmed = hasContextSelection && !atRisk;
          return (
            <path key={va.id} d={d}
              fill={c} fillOpacity={atRisk ? 0.22 : (dimmed ? 0.02 : (richMode ? 0.08 : 0.03))}
              stroke={c} strokeWidth={atRisk ? 0.32 : 0.14}
              strokeOpacity={atRisk ? 1 : (dimmed ? 0.25 : (richMode ? 1 : 0.55))}
              strokeDasharray={atRisk ? undefined : "1 0.6"} />
          );
        })}

        {/* ── Sensor coverage envelopes — contributors light up when a threat is selected ── */}
        {showSensors && sensorList.map((s) => {
          const center = projectToPct(s.lat, s.lng);
          // Approximate degrees-to-px conversion using a 1° ≈ 111 km baseline
          const rPct = (s.rangeKm / 111) * (100 / 2);
          const col = SENSOR_COLOR[s.kind];
          const contrib = !!(contributingSensorKinds && contributingSensorKinds.has(s.kind));
          const dimmed = !!selectedThreatId && !contrib;
          return (
            <circle key={`cov-${s.id}`}
              cx={center.x} cy={center.y} r={rPct}
              fill={col} fillOpacity={contrib ? 0.12 : (dimmed ? 0.015 : 0.04)}
              stroke={col}
              strokeOpacity={contrib ? 0.95 : (dimmed ? 0.15 : (richMode ? 0.55 : 0.3))}
              strokeWidth={contrib ? 0.22 : 0.12}
              strokeDasharray={contrib ? undefined : "0.6 0.5"} />
          );
        })}

        {/* ── CUAS wave shapes — recommended asset brightens, others fade ── */}
        {showCuas && richMode && cuasList.map((c) => {
          const recommended = recommendedCuasId === c.id;
          const dimmed = !!selectedThreatId && !recommended;
          return (
            <g key={`wave-${c.id}`} style={{
              opacity: dimmed ? 0.18 : 1,
              filter: recommended ? "drop-shadow(0 0 1.5px rgba(191,0,255,0.9))" : undefined,
              transition: "opacity 250ms",
            }}>
              <CuasWaveShape cuas={c} />
            </g>
          );
        })}

        {/* TOT label moved off the path — now rendered inside the foe's
            shared MapCallout (third row) so converging paths can't collide. */}

        {/* ── Engagement loop visualisation per Foe / Unknown — rich mode only ── */}
        {richMode && visibleTracks
          .filter((t) => t.classification !== "Friendly" && t.phase)
          .map((t) => <EngagementLifecycle key={`lc-${t.id}`} track={t} />)}

        {/* ── UAS flight programmes — rich mode only ── */}
        {richMode && visibleTracks
          .filter((t) => t.classification === "Friendly" && t.waypoints && t.waypoints.length > 1)
          .map((t) => <FriendlyFlightPath key={`path-${t.id}`} track={t} />)}

        {/* ── UAS trails — rich mode only ── */}
        {richMode && visibleTracks
          .filter((t) => t.classification === "Friendly" && t.trail && t.trail.length > 1)
          .map((t) => <DroneTrail key={`trail-${t.id}`} track={t} />)}
      </svg>

      {/* === DOM MARKERS === */}

      {/* Vulnerable Area labels — rich mode only (otherwise just outlines) */}
      {showVA && richMode && vulnerableAreas.map((va) => {
        const cx = va.polygon.reduce((s, p) => s + p.lng, 0) / va.polygon.length;
        const cy = va.polygon.reduce((s, p) => s + p.lat, 0) / va.polygon.length;
        const p = projectToPct(cy, cx);
        const c = CRIT_COLOR[va.criticality];
        return (
          <div key={va.id}
            onClick={() => onPickVa?.({ id: va.id })}
            style={{
              position: "absolute", left: `${p.x}%`, top: `${p.y}%`,
              transform: "translate(-50%, -50%)", zIndex: 7,
              padding: "4px 8px",
              backgroundColor: "rgba(15,23,42,0.85)",
              border: `1px solid ${c}`,
              borderRadius: 3,
              fontSize: 12, fontWeight: 700, color: c,
              fontFamily: FG, letterSpacing: 0.3, whiteSpace: "nowrap",
              cursor: "pointer", pointerEvents: "auto",
            }}>
            {va.name}
          </div>
        );
      })}

      {/* Enemy VPs — hostile-tinted diamond with a dashed outline so the
          operator can tell at a glance this is intel-driven, not own-force. */}
      {showEnemyVp && getEnemyVps().map((evp) => {
        const p = projectToPct(evp.lat, evp.lng);
        return (
          <AssetMarker key={evp.id} x={p.x} y={p.y} z={8}
            onClick={() => onPickEnemy?.("vp", evp.id)}
            title={evp.name} lines={[`Foe ${evp.type}`, `${Math.round(evp.confidence * 100)}% · ${evp.sourceType}`]}
            accent={NATO.hostile}>
            <CatalogIcon kind="vp" color={NATO.hostile} size={38} />
          </AssetMarker>
        );
      })}

      {/* Enemy C-UAS — square crosshair glyph + sector wedge for directional
          effect. Visually distinct from own-force C-UAS circles. */}
      {showEnemyCuas && getEnemyCuas().map((ec) => {
        const p = projectToPct(ec.lat, ec.lng);
        return (
          <React.Fragment key={ec.id}>
            {/* directional sector hint */}
            {ec.bearingDeg != null && (
              <div style={{
                position: "absolute", left: `${p.x}%`, top: `${p.y}%`,
                transform: `translate(-50%, -50%) rotate(${ec.bearingDeg - 30}deg)`,
                width: 0, height: 0,
                borderLeft: "9px solid transparent",
                borderRight: "9px solid transparent",
                borderBottom: "22px solid rgba(220,38,38,0.18)",
                marginTop: -24,
                zIndex: 7,
                pointerEvents: "none",
              }} />
            )}
            <AssetMarker x={p.x} y={p.y} z={9}
              onClick={() => onPickEnemy?.("cuas", ec.id)}
              title={ec.name} lines={[`Foe C-UAS · ${ec.type}`, `${ec.rangeKm} km · ${Math.round(ec.confidence * 100)}% ${ec.sourceType}`]}
              accent={NATO.hostile}>
              <CatalogIcon kind="cuas-fixed" color={NATO.hostile} size={42} />
            </AssetMarker>
          </React.Fragment>
        );
      })}

      {/* Vulnerable Points — small diamond, label only in rich mode */}
      {showVP && vulnerablePoints.map((vp) => {
        const p = projectToPct(vp.lat, vp.lng);
        const c = CRIT_COLOR[vp.criticality];
        const atRisk = atRiskVpId === vp.id || selectedVpId === vp.id;
        const dimmed = hasContextSelection && !atRisk;
        return (
          <AssetMarker key={vp.id} x={p.x} y={p.y} z={atRisk ? 14 : 9}
            onClick={() => onPickVp?.({ id: vp.id })}
            title={vp.name} lines={[`VP · ${vp.category}`, `${vp.criticality} criticality`]}
            accent={NATO.friend} dim={dimmed} glow={atRisk ? NATO.friend : undefined}>
            <CatalogIcon kind="vp" color={NATO.friend} size={atRisk ? 44 : 38} />
          </AssetMarker>
        );
      })}

      {/* C-UAS asset markers — recommended brightens; others fade when a threat is selected */}
      {showCuas && cuasList.map((c) => {
        const recommended = recommendedCuasId === c.id;
        const dimmed = !!selectedThreatId && !recommended;
        return (
          <div key={c.id}
            onClick={onPickCuas ? () => onPickCuas(c.id) : undefined}
            style={{
              opacity: dimmed ? 0.25 : 1,
              transition: "opacity 250ms",
              filter: recommended ? "drop-shadow(0 0 6px rgba(191,0,255,0.85))" : undefined,
              // Full-size, click-through positioning context so CuasDot's absolute
              // %% resolves against the whole map layer (a 0-height relative box
              // would collapse top:%% to 0 and pin every C-UAS to the top).
              position: "absolute", inset: 0, pointerEvents: "none",
              zIndex: recommended ? 13 : undefined,
              cursor: onPickCuas ? "pointer" : "default",
            }}>
            <CuasDot cuas={c} richMode={richMode || recommended} hideRing={curated} />
            {recommended && (
              <div style={{
                position: "absolute",
                left: `${projectToPct(c.lat, c.lng).x}%`,
                top:  `${projectToPct(c.lat, c.lng).y}%`,
                transform: "translate(-50%, calc(-50% + 18px))",
                padding: "0px 8px", borderRadius: 3,
                backgroundColor: "#bf00ff", color: "#fff",
                fontFamily: FG, fontSize: 12, fontWeight: 800, letterSpacing: 0.3,
                whiteSpace: "nowrap", pointerEvents: "none",
                zIndex: 14,
              }}>RECOMMENDED</div>
            )}
          </div>
        );
      })}

      {/* Sensors — markers + coverage circles. Contributing sensors highlighted
          when a threat is selected (matches the SVG coverage emphasis above). */}
      {showSensors && sensorList.map((s) => {
        const p = projectToPct(s.lat, s.lng);
        const col = SENSOR_COLOR[s.kind];
        const contrib = !!(contributingSensorKinds && contributingSensorKinds.has(s.kind));
        const dimmed = !!selectedThreatId && !contrib;
        return (
          <AssetMarker key={s.id} x={p.x} y={p.y} z={contrib ? 14 : 8}
            onClick={() => onPickSensor?.({ id: s.id })}
            title={s.name} lines={[`Sensor · ${s.kind}`, `${s.rangeKm} km range`]}
            accent={NATO.friend} dim={dimmed} glow={contrib ? NATO.friend : undefined}>
            <CatalogIcon kind={SENSOR_CAT[s.kind] ?? "sensor-radar"} color={NATO.friend} size={contrib ? 46 : 42} />
          </AssetMarker>
        );
      })}

      {/* Ground Control Stations — friendly (green) + intel foe (red, dashed) */}
      {!curated && groundStations.map((g) => {
        const p = projectToPct(g.lat, g.lng);
        const foe = g.side === "foe";
        const col = foe ? NATO.hostile : NATO.friend;
        return (
          <AssetMarker key={g.id} x={p.x} y={p.y} z={8}
            onClick={() => onPickGcs?.({ id: g.id, foe })}
            title={g.name} lines={["Ground Control Station", foe ? "Foe · intel-derived" : "Friendly"]}
            accent={col}>
            <CatalogIcon kind="gcs" color={col} size={42} />
          </AssetMarker>
        );
      })}

      {/* Visual SITREP historical markers — bridge-delivered from Atmos Eye.
          Rendered as a unified white-dot-with-rings glyph (the shared
          "resource" treatment) so it's instantly distinguishable from
          live tracks and operational assets. */}
      {showSitreps && sitrepList.map((s) => {
        const p = projectToPct(s.sightingLocation.lat, s.sightingLocation.lng);
        const isHi = highlightedSitrepId === s.id;
        return (
          <ResourceDot
            key={s.id}
            x={p.x} y={p.y}
            title={`${s.sightingType} · ${s.reporterIdentity}`}
            highlighted={isHi}
            onClick={() => onPickSitrep?.(s)}
          />
        );
      })}

      {/* UAS markers — rendered per lifecycle phase:
            detecting  → sensor-ping dots
            unknown    → white drone marker
            classified → green/red drone marker
            engaged    → same as classified but with engagement halo */}
      {visibleTracks.map((t) => {
        const ls = getLifecycleState(t.id);
        if (!ls) return null;

        // Reverse highlight: when a VP/VA is selected, threats targeting it pop;
        // others fade.
        const inTargeting = vpVaTargetingThreatIds.has(t.id);
        const dimByVpVa = (!!selectedVpId || !!selectedVaId) && !inTargeting;
        const isSelected = selectedThreatId === t.id;
        const dimByThreat = !!selectedThreatId && !isSelected;
        const dim = dimByVpVa || dimByThreat;

        if (ls.phase === "detecting") {
          return (
            <div key={t.id} style={{ opacity: dim ? 0.25 : 1, transition: "opacity 220ms" }}>
              <DetectingDots track={t} />
            </div>
          );
        }
        if (ls.phase === "unknown") {
          return (
            <div key={t.id} style={{ opacity: dim ? 0.25 : 1, transition: "opacity 220ms" }}>
              <UnknownDroneMarker track={t} richMode={richMode} />
            </div>
          );
        }
        // classified or engaged
        const isFoeTrack = t.classification === "Foe";
        return (
          <React.Fragment key={t.id}>
            <div
              onClick={isFoeTrack && onPickThreat ? () => onPickThreat(t.id) : undefined}
              style={{
                opacity: dim ? 0.25 : 1, transition: "opacity 220ms",
                cursor: isFoeTrack && onPickThreat ? "pointer" : "default",
              }}
              title={isFoeTrack ? `${t.id} — open threat panel` : undefined}
            >
              <UASMarker track={t} richMode={richMode} />
              {/* TrackLabel replaced by MapCallout — rendered below the
                  visibleTracks loop using the placement pass for collision
                  avoidance + LOD. */}
            </div>
            {ls.phase === "engaged" && t.classification === "Foe" && (
              <EngagedHalo lat={t.lat} lng={t.lng} />
            )}
          </React.Fragment>
        );
      })}

      {/* Pulsing ring on the assigned C-UAS while engaged */}
      {Array.from(new Set(
        visibleTracks
          .map((t) => getLifecycleState(t.id))
          .filter((s) => s?.phase === "engaged" && s.engagedCuasId)
          .map((s) => s!.engagedCuasId!),
      )).map((cuasId) => {
        const c = cuasInventory.find((x) => x.id === cuasId);
        if (!c) return null;
        return <CuasActivePulse key={`pulse-${c.id}`} lat={c.lat} lng={c.lng} />;
      })}

      {/* ============================================================
          MAP CALLOUTS — single shared chip per hot track, placed
          with collision avoidance. Replaces TrackLabel + path TOT.
          ============================================================ */}
      {hotTracks.map(({ track, tint, highlighted }) => {
        const placement = placedById.get(track.id);
        if (!placement) return null;
        const isFoe = track.classification === "Foe";
        // Foe → threat id (TH-####); friendly / unknown → UAS id (UAS-####).
        const label = `${isFoe ? "TH" : "UAS"}-${labelNum(track.id)}`;
        // Affiliation dot (NATO): foe red · unknown yellow · friendly cyan.
        const dotColor = isFoe ? "#F04438"
                       : track.classification === "Unknown" ? "#F2B134" : "#00A2E8";
        return (
          <MapCallout
            key={`callout-${track.id}`}
            placement={placement}
            title={label}
            dotColor={dotColor}
            priority={isFoe ? threatPriority(track.id) : undefined}
            tint={tint}
            highlighted={highlighted}
            z={highlighted ? 16 : 12}
          />
        );
      })}

    </div>
  );
}

/* =====================================================================
   RESOURCE DOT — unified marker for SITREPs / observations / any
   non-track "resource" on the map. White dot inside a quiet halo plus
   one continuously expanding ping ring so it's instantly distinguishable
   from operational markers (foes, friendlies, sensors, C-UAS).
   ===================================================================== */
function ResourceDot({
  x, y, title, highlighted, onClick,
}: {
  x: number; y: number;
  title?: string;
  highlighted?: boolean;
  onClick?: () => void;
}) {
  return (
    <button onClick={onClick} title={title}
      style={{
        position: "absolute",
        left: `${x}%`, top: `${y}%`,
        transform: "translate(-50%, -50%)",
        zIndex: highlighted ? 14 : 9,
        width: 40, height: 40,
        padding: 0, border: "none", background: "transparent",
        cursor: onClick ? "pointer" : "default",
        display: "flex", alignItems: "center", justifyContent: "center",
        pointerEvents: onClick ? "auto" : "none",
      }}>
      {/* expanding ping ring */}
      <span style={{
        position: "absolute", inset: 0, borderRadius: "50%",
        border: `1.5px solid ${highlighted ? "#fff" : "rgba(255,255,255,0.85)"}`,
        animation: "atmos-resource-ping 2.4s ease-out infinite",
      }} />
      {/* static halo so the dot is always visible even between pings */}
      <span style={{
        position: "absolute", width: 30, height: 30, borderRadius: "50%",
        border: "1px solid rgba(255,255,255,0.6)",
        backgroundColor: "rgba(255,255,255,0.08)",
      }} />
      {/* SITREP camera glyph in the centre */}
      <span style={{ position: "relative", lineHeight: 0, filter: highlighted ? "drop-shadow(0 0 6px rgba(255,255,255,0.9))" : undefined }}>
        <CatalogIcon kind="sitrep" color="#06B6D4" size={34} />
      </span>
      <style>{`
        @keyframes atmos-resource-ping {
          0%   { transform: scale(0.6); opacity: 0.9; }
          70%  { transform: scale(1.7); opacity: 0.1; }
          100% { transform: scale(1.9); opacity: 0;   }
        }
      `}</style>
    </button>
  );
}

/* =====================================================================
   LIFECYCLE STAGE COMPONENTS
   ===================================================================== */

/** Stage 1 — three small grey-white sensor pings pulsing outward. */
function DetectingDots({ track }: { track: UASTrack }) {
  const p = projectToPct(track.lat, track.lng);
  return (
    <div style={{
      position: "absolute", left: `${p.x}%`, top: `${p.y}%`,
      transform: "translate(-50%, -50%)", zIndex: 11,
      pointerEvents: "none",
      width: 32, height: 32,
    }}>
      {[0, 1, 2].map((i) => (
        <span key={i} style={{
          position: "absolute", inset: 0,
          borderRadius: "50%",
          border: "1.5px solid rgba(241,245,249,0.9)",
          animation: `atmos-detect-ping 1.8s ease-out ${i * 0.6}s infinite`,
        }} />
      ))}
      <span style={{
        position: "absolute", left: "50%", top: "50%",
        transform: "translate(-50%, -50%)",
        width: 6, height: 6, borderRadius: "50%",
        backgroundColor: "#f1f5f9",
        boxShadow: "0 0 6px rgba(255,255,255,0.85)",
      }} />
      <style>{`
        @keyframes atmos-detect-ping {
          0%   { transform: scale(0.3); opacity: 0.9; }
          80%  { opacity: 0;           }
          100% { transform: scale(1.5); opacity: 0; }
        }
      `}</style>
    </div>
  );
}

/** Stage 2 — white "Unknown" drone marker (independent of final classification). */
function UnknownDroneMarker({ track, richMode }: { track: UASTrack; richMode: boolean }) {
  const p = projectToPct(track.lat, track.lng);
  return (
    <div style={{
      position: "absolute", left: `${p.x}%`, top: `${p.y}%`,
      transform: "translate(-50%, -50%)", zIndex: 12,
      pointerEvents: "none",
      display: "flex", flexDirection: "column", alignItems: "center", gap: 4,
    }}>
      {/* Drone glyph */}
      <svg width="22" height="22" viewBox="-12 -12 24 24">
        <g style={{ transform: `rotate(${track.headingDeg}deg)`, transformOrigin: "0 0" }}>
          <polygon points="0,-8 6,7 0,4 -6,7" fill="#ffffff"
            stroke="#0f172a" strokeWidth={1} strokeLinejoin="round" />
        </g>
      </svg>
      {richMode && (
        <div style={{
          padding: "0px 8px", borderRadius: 3,
          backgroundColor: "rgba(15,23,42,0.85)",
          color: "#fff", fontFamily: FG,
          fontSize: 12, fontWeight: 700, letterSpacing: 0.3,
          border: "1px solid rgba(255,255,255,0.6)",
          textTransform: "uppercase",
        }}>Unknown · {track.id}</div>
      )}
    </div>
  );
}

/** Stage 3 halo — soft red ring on Foe at classification. */
function EngagedHalo({ lat, lng }: { lat: number; lng: number }) {
  const p = projectToPct(lat, lng);
  return (
    <div style={{
      position: "absolute", left: `${p.x}%`, top: `${p.y}%`,
      transform: "translate(-50%, -50%)", zIndex: 11,
      pointerEvents: "none",
      width: 44, height: 44,
    }}>
      <span style={{
        position: "absolute", inset: 0,
        borderRadius: "50%",
        border: "2px solid rgba(220,38,38,0.75)",
        animation: "atmos-engaged-halo 1.6s ease-out infinite",
      }} />
      <style>{`
        @keyframes atmos-engaged-halo {
          0%   { transform: scale(0.6); opacity: 0.9; }
          100% { transform: scale(1.5); opacity: 0;   }
        }
      `}</style>
    </div>
  );
}

/** Stage 4 — pulsing ring on the assigned C-UAS while engaged. */
function CuasActivePulse({ lat, lng }: { lat: number; lng: number }) {
  const p = projectToPct(lat, lng);
  return (
    <div style={{
      position: "absolute", left: `${p.x}%`, top: `${p.y}%`,
      transform: "translate(-50%, -50%)", zIndex: 10,
      pointerEvents: "none",
      width: 60, height: 60,
    }}>
      {[0, 1].map((i) => (
        <span key={i} style={{
          position: "absolute", inset: 0,
          borderRadius: "50%",
          border: "2px solid rgba(191,0,255,0.6)",
          animation: `atmos-cuas-pulse 1.9s ease-out ${i * 0.95}s infinite`,
        }} />
      ))}
      <style>{`
        @keyframes atmos-cuas-pulse {
          0%   { transform: scale(0.4); opacity: 0.85; }
          100% { transform: scale(1.6); opacity: 0;    }
        }
      `}</style>
    </div>
  );
}

/**
 * Always-on track annotation per spec §10.1 ("Track labels and detail
 * annotations"). Shows `id · alt · speed · confidence%`. Highlighted variant
 * uses the classification colour and a stronger border.
 */
function TrackLabel({ track, highlighted }: { track: UASTrack; highlighted?: boolean }) {
  const p = projectToPct(track.lat, track.lng);
  const c = track.classification === "Foe" ? "#dc2626"
          : track.classification === "Friendly" ? "#10b981"
          : "#fbbf24";
  return (
    <div style={{
      position: "absolute",
      left: `${p.x}%`,
      top:  `${p.y}%`,
      transform: "translate(-50%, calc(-50% + 20px))",
      zIndex: highlighted ? 14 : 9,
      pointerEvents: "none",
      padding: "0px 8px",
      borderRadius: 3,
      backgroundColor: "rgba(15,23,42,0.9)",
      color: "#fff",
      border: `1px solid ${highlighted ? c : "rgba(255,255,255,0.35)"}`,
      fontFamily: FG,
      fontSize: 12,
      fontWeight: 700,
      letterSpacing: 0.2,
      whiteSpace: "nowrap",
      boxShadow: highlighted ? `0 0 6px ${c}88` : undefined,
    }}>
      <span style={{ color: c }}>{track.id}</span>
      {" · "}
      {Math.round(track.altM)}m
      {" · "}
      {Math.round(track.speedKmh)}km/h
      {" · "}
      {Math.round(track.confidence * 100)}%
    </div>
  );
}

/* =====================================================================
   ENGAGEMENT LIFECYCLE — per-Foe phase visuals
   (sensor pings → classification ring → broadcast fan → lock chain)
   ===================================================================== */
function EngagementLifecycle({ track }: { track: UASTrack }) {
  const tgt = projectToPct(track.lat, track.lng);
  const phaseColor = PHASE_COLOR[track.phase!];
  const detectingSensors = (track.detectedByIds ?? [])
    .map((id) => sensors.find((s) => s.id === id))
    .filter(Boolean) as typeof sensors;

  const phasesUnlocked = (p: EngagementPhase) =>
    ({ Detected: 1, Classified: 2, Broadcast: 3, Locked: 4, Engaging: 5, Cleared: 6 } as Record<EngagementPhase, number>)[p] ?? 0;
  const stage = phasesUnlocked(track.phase!);

  return (
    <g>
      {/* === STAGE 1 — DETECTION: sensor pings travelling to the track === */}
      {stage >= 1 && detectingSensors.map((s) => {
        const sp = projectToPct(s.lat, s.lng);
        return (
          <g key={`det-${track.id}-${s.id}`}>
            {/* Sensor → target dashed line */}
            <line x1={sp.x} y1={sp.y} x2={tgt.x} y2={tgt.y}
              stroke={SENSOR_COLOR[s.kind]} strokeWidth={0.14}
              strokeOpacity={0.55} strokeDasharray="0.8 0.6"
              className="eal-dash-flow" />
            {/* Pulse rings around the target — Detected phase only */}
            {track.phase === "Detected" && (
              <>
                <circle cx={tgt.x} cy={tgt.y} r={0}
                  className="eal-pulse-ring"
                  style={{ ["--max-r" as any]: "3" }}
                  fill="none" stroke={PHASE_COLOR.Detected} strokeWidth={0.2} />
                <circle cx={tgt.x} cy={tgt.y} r={0}
                  className="eal-pulse-ring"
                  style={{ ["--max-r" as any]: "3", animationDelay: "1.1s" }}
                  fill="none" stroke={PHASE_COLOR.Detected} strokeWidth={0.2} />
              </>
            )}
          </g>
        );
      })}

      {/* === STAGE 2 — CLASSIFIED: amber ring around target === */}
      {stage >= 2 && (
        <g>
          <circle cx={tgt.x} cy={tgt.y} r={1.6}
            fill="none" stroke={PHASE_COLOR.Classified} strokeWidth={0.25}
            strokeDasharray="0.8 0.6" />
          {/* Forecast / projected path (foe track ahead) */}
          {track.forecast && track.forecast.length > 1 && (
            <path
              d={track.forecast.map((f, i) => {
                const p = projectToPct(f.lat, f.lng);
                return (i === 0 ? "M" : "L") + ` ${p.x} ${p.y}`;
              }).join(" ")}
              fill="none"
              stroke={PHASE_COLOR.Classified} strokeWidth={0.3}
              strokeOpacity={0.85} strokeDasharray="0.8 0.6"
              strokeLinecap="round"
              className="eal-dash-flow" />
          )}
        </g>
      )}

      {/* === STAGE 3 — BROADCAST: yellow fan to candidate CUAS === */}
      {stage >= 3 && (track.notifiedCuasIds ?? []).map((cId) => {
        const c = cuasInventory.find((x) => x.id === cId);
        if (!c) return null;
        const cp = projectToPct(c.lat, c.lng);
        const isLocked = track.lockedCuasId === c.id && stage >= 4;
        return (
          <g key={`bcast-${track.id}-${c.id}`}>
            <line x1={tgt.x} y1={tgt.y} x2={cp.x} y2={cp.y}
              stroke={isLocked ? PHASE_COLOR.Locked : PHASE_COLOR.Broadcast}
              strokeWidth={isLocked ? 0.34 : 0.18}
              strokeOpacity={isLocked ? 1 : (stage > 3 ? 0.35 : 0.85)}
              strokeDasharray={isLocked ? undefined : "0.8 0.6"}
              className={isLocked ? undefined : "eal-dash-flow"} />
            {/* Arrow head near CUAS for broadcast direction */}
            {!isLocked && (
              <circle cx={cp.x} cy={cp.y} r={0.55}
                fill={PHASE_COLOR.Broadcast} fillOpacity={stage > 3 ? 0.4 : 0.9}
                stroke="#fff" strokeWidth={0.1} />
            )}
            {/* Lock badge — targeting reticle on the locked CUAS */}
            {isLocked && (
              <g>
                <circle cx={cp.x} cy={cp.y} r={1.4}
                  fill="none" stroke={PHASE_COLOR.Locked} strokeWidth={0.28}
                  className="eal-blink-marker" />
                <circle cx={cp.x} cy={cp.y} r={0.55}
                  fill={PHASE_COLOR.Locked} stroke="#fff" strokeWidth={0.18} />
              </g>
            )}
          </g>
        );
      })}

      {/* === STAGE 4 — LOCKED: target reticle on the threat === */}
      {stage >= 4 && (
        <g className="eal-blink-marker">
          <circle cx={tgt.x} cy={tgt.y} r={2.0}
            fill="none" stroke={PHASE_COLOR.Locked} strokeWidth={0.3} />
          <circle cx={tgt.x} cy={tgt.y} r={2.6}
            fill="none" stroke={PHASE_COLOR.Locked} strokeWidth={0.15}
            strokeDasharray="0.4 0.4" />
          {/* cross-hair ticks */}
          {[0, 90, 180, 270].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            const x1 = tgt.x + Math.cos(rad) * 2.4;
            const y1 = tgt.y + Math.sin(rad) * 2.4;
            const x2 = tgt.x + Math.cos(rad) * 3.2;
            const y2 = tgt.y + Math.sin(rad) * 3.2;
            return <line key={deg} x1={x1} y1={y1} x2={x2} y2={y2}
              stroke={PHASE_COLOR.Locked} strokeWidth={0.22} />;
          })}
        </g>
      )}

      {/* Phase tag near the track */}
      <g>
        <rect x={tgt.x + 2.2} y={tgt.y - 0.9} width={6.5} height={1.6}
          fill="rgba(15,23,42,0.95)" stroke={phaseColor} strokeWidth={0.12}
          rx={0.3} />
        <text x={tgt.x + 5.45} y={tgt.y + 0.25} textAnchor="middle"
          fontFamily={FG} fontSize={1.0} fontWeight={800}
          fill={phaseColor} style={{ letterSpacing: 0.1 }}>
          {track.phase?.toUpperCase()}
        </text>
      </g>
    </g>
  );
}

/* =====================================================================
   ENGAGEMENT LOOP LEGEND — small floating chip showing per-phase counts
   ===================================================================== */
function EngagementLoopLegend({ tracks }: { tracks: UASTrack[] }) {
  const phases: EngagementPhase[] = ["Detected", "Classified", "Broadcast", "Locked"];
  const counts = phases.map((p) => ({
    phase: p,
    n: tracks.filter((t) => t.phase === p && t.classification !== "Friendly").length,
  }));
  return (
    <div style={{
      position: "absolute", left: 96, bottom: 12, zIndex: 14,
      backgroundColor: "rgba(15,23,42,0.92)",
      border: "1px solid #475569",
      borderRadius: 4, padding: "8px 12px",
      fontFamily: FG, color: "#f1f5f9",
      pointerEvents: "auto",
      display: "flex", alignItems: "center", gap: 12,
    }}>
      <span style={{
        fontSize: 12, fontWeight: 700, letterSpacing: 0.4,
        textTransform: "uppercase", color: "#cbd5e1",
      }}>
        Engagement loop
      </span>
      {counts.map((c, i) => (
        <React.Fragment key={c.phase}>
          {i > 0 && <span style={{ color: "#475569", fontSize: 12 }}>→</span>}
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <span style={{
              width: 8, height: 8, borderRadius: "50%",
              backgroundColor: PHASE_COLOR[c.phase],
            }} />
            <span style={{ fontSize: 12, fontWeight: 600 }}>{c.phase}</span>
            <span style={{
              fontSize: 12, fontWeight: 800, color: PHASE_COLOR[c.phase],
              fontVariantNumeric: "tabular-nums",
            }}>{c.n}</span>
          </div>
        </React.Fragment>
      ))}
    </div>
  );
}

/* =====================================================================
   FRIENDLY FLIGHT PATH — waypoint spheres + cyan tube + ground shadow
   ===================================================================== */
/* =====================================================================
   CUAS DOT — hover-revealed asset details
   ===================================================================== */
function CuasDot({ cuas, richMode, hideRing = false }: { cuas: CUASInventoryItem; richMode: boolean; hideRing?: boolean }) {
  const [hover, setHover] = useState(false);
  const p = projectToPct(cuas.lat, cuas.lng);
  const readyColor = READINESS_COLOR[cuas.readiness];
  const wave = WAVE_FAMILIES[cuas.wave];

  return (
    <div
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        position: "absolute", left: `${p.x}%`, top: `${p.y}%`,
        transform: "translate(-50%, -50%)", zIndex: hover ? 30 : 10,
        display: "flex", flexDirection: "column", alignItems: "center", gap: 4,
        pointerEvents: "auto",
      }}>
      {/* High-fidelity C-UAS emitter glyph (readiness-ringed) */}
      <div title={`${cuas.name} · ${cuas.method} · ${cuas.readiness}`}
        style={{ transition: "all 140ms", transform: hover ? "scale(1.08)" : undefined }}>
        <CatalogIcon kind={cuasCatKind(cuas.method)} color={NATO.friend} size={richMode ? 46 : 42} />
      </div>
      {/* C-UAS labels are icon-only now (threats-only labelling) — hover for detail. */}

      {/* Hover popover with full asset details */}
      {hover && (
        <div style={{
          position: "absolute", top: "calc(100% + 8px)", left: "50%",
          transform: "translateX(-50%)",
          width: 240,
          backgroundColor: "rgba(15,23,42,0.97)",
          border: `1px solid ${readyColor}`,
          borderRadius: 6,
          boxShadow: "0 8px 24px rgba(0,0,0,0.5)",
          fontFamily: FG, color: "#f1f5f9",
          padding: "12px 12px",
          pointerEvents: "auto",
          zIndex: 30,
        }}>
          {/* Header */}
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
            <span style={{
              padding: "4px 8px", borderRadius: 3,
              backgroundColor: WAVE_COLOR, color: "#fff",
              fontSize: 12, fontWeight: 800, letterSpacing: 0.3,
            }}>{cuas.wave}</span>
            <span style={{ fontSize: 14, fontWeight: 700 }}>
              {cuas.name.split(" · ")[0]}
            </span>
            <span style={{ marginLeft: "auto",
              padding: "0px 8px", borderRadius: 3,
              backgroundColor: `${readyColor}22`, color: readyColor,
              fontSize: 12, fontWeight: 700, letterSpacing: 0.3,
              textTransform: "uppercase",
            }}>{cuas.readiness}</span>
          </div>
          <div style={{ fontSize: 12, color: "#94a3b8", marginBottom: 8 }}>
            {cuas.name.split(" · ")[1]} · {wave.name}
          </div>
          {/* Details */}
          <div style={{ display: "flex", flexDirection: "column", gap: 4,
            paddingTop: 8, borderTop: "1px solid #334155",
            fontSize: 12,
          }}>
            <KV k="Type"     v={cuas.type} />
            <KV k="Method"   v={cuas.method} />
            <KV k="Range"    v={`${cuas.rangeKm} km`} />
            <KV k="Capacity" v={cuas.ammoOrCapacity ?? "—"} />
            <KV k="Status"   v={cuas.status} valueColor={cuas.status === "Online" ? "#10b981" : "#dc2626"} />
            {cuas.bands.length > 0 && (
              <div style={{ marginTop: 4 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: "#94a3b8",
                  textTransform: "uppercase", letterSpacing: 0.3, marginBottom: 4 }}>Bands</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                  {cuas.bands.map((b) => (
                    <span key={b} style={{
                      padding: "0px 4px", borderRadius: 2,
                      backgroundColor: "rgba(168,85,247,0.15)",
                      border: "1px solid rgba(168,85,247,0.4)",
                      fontSize: 12, fontWeight: 600, color: "#c4b5fd",
                    }}>{b}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function KV({ k, v, valueColor }: { k: string; v: string; valueColor?: string }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between" }}>
      <span style={{ color: "#94a3b8" }}>{k}</span>
      <span style={{ fontWeight: 600, color: valueColor ?? "#f1f5f9",
        fontVariantNumeric: "tabular-nums" }}>{v}</span>
    </div>
  );
}

function FriendlyFlightPath({ track }: { track: UASTrack }) {
  const wps = track.waypoints!;
  const pts = wps.map((w) => projectToPct(w.lat, w.lng));
  // Build smooth catmull-rom-ish path with bezier intermediates
  const d = pts.map((p, i) => {
    if (i === 0) return `M ${p.x} ${p.y}`;
    const prev = pts[i - 1];
    const cx = (prev.x + p.x) / 2;
    const cy = (prev.y + p.y) / 2;
    return `Q ${prev.x} ${prev.y} ${cx} ${cy} T ${p.x} ${p.y}`;
  }).join(" ");

  return (
    <g>
      {/* Translucent spheres (circles in 2D) per waypoint */}
      {wps.map((w, i) => {
        const p = pts[i];
        const rx = kmToPctX(w.sphereRadiusKm, w.lat);
        const ry = kmToPctY(w.sphereRadiusKm);
        const r = Math.min(rx, ry);
        return (
          <g key={`wp-${track.id}-${i}`}>
            {/* faint dome interior */}
            <ellipse cx={p.x} cy={p.y} rx={rx} ry={ry}
              fill={PATH.glow} fillOpacity={0.08} />
            {/* dashed altitude ring */}
            <ellipse cx={p.x} cy={p.y} rx={rx} ry={ry}
              fill="none" stroke={PATH.glow} strokeWidth={0.18}
              strokeOpacity={0.6} strokeDasharray="0.6 0.4" />
            {/* core circle (smaller) */}
            <circle cx={p.x} cy={p.y} r={r * 0.18}
              fill={PATH.glow} fillOpacity={0.85} />
          </g>
        );
      })}

      {/* Ground shadow (under-path) */}
      <path d={d} fill="none"
        stroke={PATH.shadow} strokeWidth={0.5}
        strokeOpacity={0.35} strokeDasharray="0.8 0.6" />

      {/* Main glowing tube */}
      <path d={d} fill="none"
        stroke={PATH.glow} strokeWidth={0.7}
        strokeOpacity={0.9}
        strokeLinecap="round" filter="url(#path-glow)" />
      <path d={d} fill="none"
        stroke={PATH.tube} strokeWidth={0.4}
        strokeOpacity={1} strokeLinecap="round" />

      {/* Waypoint pin numerals */}
      {wps.map((w, i) => {
        const p = pts[i];
        return (
          <g key={`wpn-${track.id}-${i}`}>
            <circle cx={p.x} cy={p.y} r={1.1}
              fill={PATH.tube} stroke="#fff" strokeWidth={0.18} />
            <text x={p.x} y={p.y + 0.45} textAnchor="middle"
              fontSize={1.1} fontWeight={800} fill="#fff"
              fontFamily={FG}>{i + 1}</text>
          </g>
        );
      })}
    </g>
  );
}

/* =====================================================================
   DRONE TRAIL — fading polyline behind current position
   ===================================================================== */
function DroneTrail({ track }: { track: UASTrack }) {
  const pts = track.trail!.map((p) => projectToPct(p.lat, p.lng));
  const d = pts.map((p, i) => (i === 0 ? "M" : "L") + ` ${p.x} ${p.y}`).join(" ");
  return (
    <path d={d} fill="none"
      stroke={PATH.trail} strokeWidth={0.35}
      strokeOpacity={0.55} strokeLinecap="round" />
  );
}

/* =====================================================================
   UAS MARKER — green arrowhead drone + heading + telemetry + sensor chips
   + vertical frequency lines emanating downward
   ===================================================================== */
function UASMarker({ track, richMode = false }: { track: UASTrack; richMode?: boolean }) {
  const p = projectToPct(track.lat, track.lng);
  const isFriendly = track.classification === "Friendly";
  // NATO affiliation colour — friend blue, hostile red, unknown yellow.
  const baseColor =
    isFriendly ? NATO.friend :
    track.classification === "Foe" ? NATO.hostile : NATO.unknown;

  // Default (lean) — small arrowhead + one-line label.
  // Rich mode (scenario) — adds frequency emanation, sensor chips, telemetry.
  return (
    <div title={`${track.callsign ?? track.uasType} · ${track.classification} · ${confidenceBand(track.confidence)}`}
      style={{
        position: "absolute", left: `${p.x}%`, top: `${p.y}%`,
        transform: "translate(-50%, -50%)", zIndex: 12,
        display: "flex", flexDirection: "column", alignItems: "center", gap: 4,
        pointerEvents: "auto",
      }}>
      {/* Frequency emanation lines — Friendly + rich mode only */}
      {isFriendly && richMode && (
        <div style={{
          position: "absolute", left: "50%", top: "100%",
          transform: "translateX(-50%)",
          width: 28, height: 24, pointerEvents: "none",
          opacity: 0.5,
        }}>
          <svg viewBox="0 0 28 24" width="28" height="24">
            {[0, 1, 2, 3, 4].map((i) => {
              const x = 4 + i * 5;
              const hue = 160 + i * 20;
              return (
                <line key={i} x1={x} y1={0} x2={x} y2={24}
                  stroke={`hsl(${hue} 90% 60%)`} strokeWidth={0.7}
                  strokeDasharray="2 2" strokeLinecap="round" />
              );
            })}
          </svg>
        </div>
      )}

      {/* High-fidelity quad glyph, rotated by heading */}
      <div style={{
        position: "relative",
        width: richMode ? 46 : 42, height: richMode ? 46 : 42,
        display: "flex", alignItems: "center", justifyContent: "center",
        transform: `rotate(${track.headingDeg}deg)`,
      }}>
        <CatalogIcon kind="uas-multi" color={baseColor} size={richMode ? 46 : 42} />
      </div>

      {/* Sensor source chips — rich mode only */}
      {richMode && (
        <div style={{ display: "flex", gap: 4 }}>
          {track.sources.map((s) => (
            <span key={s} style={{
              width: 11, height: 11, borderRadius: 2,
              backgroundColor: SENSOR_COLOR[s],
              color: "#0f172a",
              fontSize: 8, fontWeight: 800, fontFamily: FG,
              display: "flex", alignItems: "center", justifyContent: "center",
              border: "1px solid rgba(255,255,255,0.7)",
            }}>
              {SENSOR_LABEL[s]}
            </span>
          ))}
        </div>
      )}

      {/* Persistent text labels are threats-only and rendered via MapCallout
          (foe tracks). Friendly / unknown stay icon-only — hover the title. */}
    </div>
  );
}

/* =====================================================================
   CUAS WAVE SHAPE — magenta cone / sector / beam / hemisphere with
   layered or single distribution. Matches the 9 wave families in final.html.
   ===================================================================== */
function CuasWaveShape({ cuas }: { cuas: CUASInventoryItem }) {
  const p = projectToPct(cuas.lat, cuas.lng);
  const wave = WAVE_FAMILIES[cuas.wave];
  const rX = kmToPctX(wave.rangeM / 1000, cuas.lat);
  const rY = kmToPctY(wave.rangeM / 1000);
  const r  = Math.min(rX, rY);
  const az = wave.azDeg;
  const layered = wave.distribution === "Layered";

  function sectorPath(radius: number) {
    if (az >= 360) {
      return `M ${p.x - radius} ${p.y} A ${radius} ${radius} 0 1 1 ${p.x + radius} ${p.y} A ${radius} ${radius} 0 1 1 ${p.x - radius} ${p.y} Z`;
    }
    const start = (cuas.bearingDeg - az / 2 - 90) * Math.PI / 180;
    const end   = (cuas.bearingDeg + az / 2 - 90) * Math.PI / 180;
    const sx = p.x + radius * Math.cos(start);
    const sy = p.y + radius * Math.sin(start);
    const ex = p.x + radius * Math.cos(end);
    const ey = p.y + radius * Math.sin(end);
    const large = az > 180 ? 1 : 0;
    return `M ${p.x} ${p.y} L ${sx} ${sy} A ${radius} ${radius} 0 ${large} 1 ${ex} ${ey} Z`;
  }

  // Hemisphere = full circle
  if (wave.geometry === "Hemisphere") {
    const rings = layered ? [0.4, 0.7, 1.0] : [1.0];
    return (
      <g>
        {rings.map((k, i) => (
          <circle key={i} cx={p.x} cy={p.y} r={r * k}
            fill={WAVE_COLOR} fillOpacity={layered ? 0.06 + i * 0.04 : 0.16}
            stroke={WAVE_COLOR} strokeWidth={i === rings.length - 1 ? 0.22 : 0.14}
            strokeDasharray={i === rings.length - 1 ? "0.8 0.6" : "0.5 0.5"} />
        ))}
      </g>
    );
  }

  // Cone / Sector — wedge shape, optionally layered with concentric arcs
  if (wave.geometry === "Cone" || wave.geometry === "Sector") {
    const rings = layered ? [0.4, 0.7, 1.0] : [1.0];
    return (
      <g>
        {rings.map((k, i) => (
          <path key={i} d={sectorPath(r * k)}
            fill={WAVE_COLOR} fillOpacity={layered ? 0.05 + i * 0.04 : 0.14}
            stroke={WAVE_COLOR} strokeWidth={i === rings.length - 1 ? 0.22 : 0.14}
            strokeDasharray={i === rings.length - 1 ? "0.8 0.6" : "0.5 0.5"} />
        ))}
        {/* Centerline (bearing) */}
        <line
          x1={p.x} y1={p.y}
          x2={p.x + r * Math.cos((cuas.bearingDeg - 90) * Math.PI / 180)}
          y2={p.y + r * Math.sin((cuas.bearingDeg - 90) * Math.PI / 180)}
          stroke={WAVE_COLOR} strokeWidth={0.16} strokeOpacity={0.85}
          strokeDasharray="0.6 0.5" />
      </g>
    );
  }

  // Beam — narrow line with slight fill (2°)
  // Approximate by a very tight sector with thicker line
  const dx = Math.cos((cuas.bearingDeg - 90) * Math.PI / 180);
  const dy = Math.sin((cuas.bearingDeg - 90) * Math.PI / 180);
  const ex = p.x + r * dx;
  const ey = p.y + r * dy;
  return (
    <g>
      <line x1={p.x} y1={p.y} x2={ex} y2={ey}
        stroke={WAVE_COLOR} strokeWidth={0.7} strokeOpacity={0.85}
        strokeLinecap="round" filter="url(#path-glow)" />
      <line x1={p.x} y1={p.y} x2={ex} y2={ey}
        stroke="#fff" strokeWidth={0.18} strokeOpacity={0.9}
        strokeLinecap="round" />
      {/* tip pulse circle */}
      <circle cx={ex} cy={ey} r={0.55}
        fill={WAVE_COLOR} fillOpacity={0.85}
        stroke="#fff" strokeWidth={0.15} />
    </g>
  );
}

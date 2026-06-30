/**
 * MapTacticalLayers — additive overlay for the original Map view.
 *
 * Adds 12 features over the existing satellite + MapOverlays canvas:
 *   1.  Friendly Ground Control Stations (GCS) icons + tether link to UAS
 *   2.  GPS satellite link — vertical dashed line above each UAS
 *   3.  UAS coloured by control band (frequency)
 *   4.  CUAS sectors coloured by jam-band group
 *   5.  Telemetry label (lat / lng / alt / speed) per UAS
 *   6.  Frequency filter chips for UAS + CUAS
 *   7.  Place / drag friendly CUAS assets
 *   8.  Place / drag enemy CUAS with confidence ring
 *   9.  Place / drag enemy GCS with confidence ring
 *  10.  International Border line with 3D extrusion treatment
 *  11.  3D-style task volumes for ongoing / upcoming UAS tasks
 *  12.  Consolidated timeline strip (friendly + enemy)
 *
 * All rendering is SVG + DOM, percentage-based positioning. Self-contained
 * mock data lives at the top so behaviour is deterministic.
 */

import React, { useEffect, useMemo, useRef, useState } from "react";
import { confidenceBand } from "../../data/confidence";
import {
  Radio, Antenna, Crosshair, Plane, Shield, Satellite,
  Hand, Plus, X, Filter, Clock, Move, EyeOff,
} from "lucide-react";

const FG = "'Figtree', sans-serif";

/* ===================================================================
   COORDINATE PROJECTION
   The original map uses absolute %-positioning. We define a virtual
   lat/lng box for this overlay so new entities place consistently.
   =================================================================== */
const BOUNDS = { latMin: 30.8, latMax: 32.6, lngMin: 74.5, lngMax: 76.5 };

function project(lat: number, lng: number): { x: number; y: number } {
  const x = ((lng - BOUNDS.lngMin) / (BOUNDS.lngMax - BOUNDS.lngMin)) * 100;
  const y = ((BOUNDS.latMax - lat) / (BOUNDS.latMax - BOUNDS.latMin)) * 100;
  return { x, y };
}
function unproject(xPct: number, yPct: number): { lat: number; lng: number } {
  const lng = (xPct / 100) * (BOUNDS.lngMax - BOUNDS.lngMin) + BOUNDS.lngMin;
  const lat = BOUNDS.latMax - (yPct / 100) * (BOUNDS.latMax - BOUNDS.latMin);
  return { lat, lng };
}

/* ===================================================================
   FREQUENCY → COLOUR PALETTE
   =================================================================== */
type RFBand =
  | "GPS L1" | "GPS L2"
  | "433 MHz" | "915 MHz"
  | "ISM 2.4" | "ISM 5.8"
  | "C-band" | "X-band" | "Ku-SAT";

/** Six fixed frequency ranges (UI buckets shown in the toolbar filter). */
const BAND_GROUPS: Array<{ key: string; label: string; bands: RFBand[]; color: string }> = [
  { key: "300-900",   label: "300 MHz – 900 MHz", bands: ["433 MHz"],          color: "#0ea5e9" },
  { key: "900-1200",  label: "900 MHz – 1.2 GHz", bands: ["915 MHz"],          color: "#06b6d4" },
  { key: "1200-1600", label: "1.2 GHz – 1.6 GHz", bands: ["GPS L1", "GPS L2"], color: "#a855f7" },
  { key: "1600-2400", label: "1.6 GHz – 2.4 GHz", bands: [],                   color: "#8b5cf6" },
  { key: "2400-5800", label: "2.4 GHz – 5.8 GHz", bands: ["ISM 2.4", "C-band"],color: "#f59e0b" },
  { key: "5800-6000", label: "5.8 GHz – 6 GHz",   bands: ["ISM 5.8", "X-band", "Ku-SAT"], color: "#ef4444" },
];
const BAND_COLOR: Record<RFBand, string> = (() => {
  const map = {} as Record<RFBand, string>;
  BAND_GROUPS.forEach((g) => g.bands.forEach((b) => (map[b] = g.color)));
  return map;
})();
function bandGroupKey(b: RFBand): string {
  return BAND_GROUPS.find((g) => g.bands.includes(b))?.key ?? "2400-5800";
}

/* ===================================================================
   MOCK DATA — friendly UAS, CUAS, GCS, enemy assets, IB, tasks
   =================================================================== */
interface UAS {
  id: string; name: string; callsign: string;
  lat: number; lng: number; altFt: number; speedKt: number; headingDeg: number;
  controlBand: RFBand;
  gcsId: string;        // anchor to friendly GCS
}
interface FriendlyGCS {
  id: string; name: string;
  lat: number; lng: number;
  bands: RFBand[];      // bands GCS supports
}
interface CUASEntity {
  id: string; name: string;
  lat: number; lng: number;
  rangeM: number; coverageAzDeg: number; bearingDeg: number;
  bands: RFBand[];
  side: "friendly" | "enemy";
  confidence?: number;  // 0..1, for enemy
}
interface EnemyGCS {
  id: string; name: string;
  lat: number; lng: number;
  bands: RFBand[];
  confidence: number;
}
interface TaskVolume {
  id: string; name: string;
  status: "Ongoing" | "Upcoming";
  startMin: number; endMin: number;        // minutes from "now"
  polygon: Array<{ lat: number; lng: number }>;
  altLowFt: number; altHighFt: number;
  band: RFBand;
}
interface TimelineRow {
  id: string; label: string;
  side: "friendly" | "enemy";
  events: Array<{ start: number; end: number; label: string; color: string }>;
}

const seed = {
  friendlyGcs: [
    { id: "GCS_A", name: "GCS-Alpha · Pathankot", lat: 32.234, lng: 75.634, bands: ["ISM 2.4", "ISM 5.8"] },
    { id: "GCS_B", name: "GCS-Bravo · Jalandhar", lat: 31.326, lng: 75.576, bands: ["ISM 2.4", "C-band"] },
    { id: "GCS_C", name: "GCS-Charlie · Ferozepur", lat: 31.020, lng: 74.870, bands: ["X-band", "Ku-SAT"] },
  ] as FriendlyGCS[],
  uas: [
    { id: "UAS_1", name: "Switch UAV", callsign: "Enfield-1", lat: 31.580, lng: 75.480, altFt: 8200, speedKt: 65, headingDeg: 45,  controlBand: "ISM 2.4", gcsId: "GCS_A" },
    { id: "UAS_2", name: "Heron Mk2",  callsign: "Falcon-3",  lat: 31.380, lng: 75.760, altFt: 12500, speedKt: 80, headingDeg: 90, controlBand: "C-band",  gcsId: "GCS_B" },
    { id: "UAS_3", name: "Switch UAV", callsign: "Cobra-7",   lat: 31.180, lng: 75.260, altFt: 6800, speedKt: 60, headingDeg: 220, controlBand: "ISM 5.8", gcsId: "GCS_B" },
    { id: "UAS_4", name: "Hermes 900", callsign: "Dagger-2",  lat: 31.770, lng: 76.020, altFt: 14000, speedKt: 95, headingDeg: 60, controlBand: "Ku-SAT",  gcsId: "GCS_C" },
    { id: "UAS_5", name: "Nishant",    callsign: "Viper-4",   lat: 30.940, lng: 75.180, altFt: 4500, speedKt: 55, headingDeg: 180, controlBand: "915 MHz", gcsId: "GCS_C" },
  ] as UAS[],
  // International Border — south-west to north-east, separating friendly (E) from enemy (W)
  intlBorder: [
    { lat: 32.580, lng: 74.520 },
    { lat: 32.150, lng: 74.700 },
    { lat: 31.700, lng: 74.760 },
    { lat: 31.200, lng: 74.640 },
    { lat: 30.820, lng: 74.520 },
  ],
  // Initial enemy assets — west of IB
  enemyCuas: [
    { id: "ENC_1", name: "Hostile RF Wall · Sialkot", lat: 32.100, lng: 74.530, rangeM: 8000, coverageAzDeg: 110, bearingDeg: 90,  bands: ["ISM 2.4", "ISM 5.8"], side: "enemy" as const, confidence: 0.84 },
    { id: "ENC_2", name: "Hostile GPS Spoof",         lat: 31.350, lng: 74.480, rangeM: 5000, coverageAzDeg: 360, bearingDeg: 0,   bands: ["GPS L1", "GPS L2"],   side: "enemy" as const, confidence: 0.62 },
  ] as CUASEntity[],
  enemyGcs: [
    { id: "EGCS_1", name: "Suspected GCS · Lahore",   lat: 31.500, lng: 74.350, bands: ["C-band"],  confidence: 0.71 },
    { id: "EGCS_2", name: "Possible GCS · Sialkot",   lat: 32.200, lng: 74.400, bands: ["ISM 2.4"], confidence: 0.48 },
  ] as EnemyGCS[],
  friendlyCuas: [
    { id: "FRC_1", name: "Pathankot Shield", lat: 32.180, lng: 75.500, rangeM: 4500, coverageAzDeg: 180, bearingDeg: 270, bands: ["ISM 2.4", "ISM 5.8"], side: "friendly" as const },
    { id: "FRC_2", name: "Jalandhar ECM",    lat: 31.330, lng: 75.520, rangeM: 3500, coverageAzDeg: 360, bearingDeg: 0,   bands: ["ISM 2.4"], side: "friendly" as const },
  ] as CUASEntity[],
  taskVolumes: [
    {
      id: "FT-1024", name: "Sector 4 Patrol — Hari Parbat",
      status: "Ongoing", startMin: -25, endMin: 35,
      altLowFt: 1500, altHighFt: 9700, band: "ISM 2.4",
      polygon: [
        { lat: 31.620, lng: 75.420 }, { lat: 31.760, lng: 75.560 },
        { lat: 31.700, lng: 75.700 }, { lat: 31.520, lng: 75.640 },
      ],
    },
    {
      id: "FT-1027", name: "Border Watch · Hermes",
      status: "Upcoming", startMin: 60, endMin: 165,
      altLowFt: 6000, altHighFt: 16000, band: "Ku-SAT",
      polygon: [
        { lat: 31.800, lng: 75.900 }, { lat: 31.920, lng: 76.080 },
        { lat: 31.760, lng: 76.180 }, { lat: 31.640, lng: 76.000 },
      ],
    },
  ] as TaskVolume[],
};

export type PlaceMode = null | "friendly-cuas" | "enemy-cuas" | "enemy-gcs";
export const ALL_BAND_GROUPS = BAND_GROUPS;

/* ===================================================================
   COMPONENT
   =================================================================== */
export function MapTacticalLayers({
  placeMode = null,
  onPlaceModeChange,
  activeBandGroups,
  enabled = true,
}: {
  placeMode?: PlaceMode;
  onPlaceModeChange?: (m: PlaceMode) => void;
  activeBandGroups?: Set<string>;
  enabled?: boolean;
}) {
  /* ---- container ref + size for accurate hit testing ---- */
  const wrapRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  useEffect(() => {
    if (!wrapRef.current) return;
    const ro = new ResizeObserver(() => {
      const r = wrapRef.current!.getBoundingClientRect();
      setSize({ w: r.width, h: r.height });
    });
    ro.observe(wrapRef.current);
    return () => ro.disconnect();
  }, []);

  /* ---- visible-toggle / panel state (always on now) ---- */
  const showGcsTether = true;
  const showGpsLink = true;
  const showTelemetry = true;
  const showTaskVolumes = true;
  const showIB = true;

  /* ---- frequency filter ---- */
  const activeGroups = activeBandGroups ?? new Set(BAND_GROUPS.map((g) => g.key));

  /* ---- placed entities (mutable) ---- */
  const [enemyCuas, setEnemyCuas]   = useState<CUASEntity[]>(seed.enemyCuas);
  const [enemyGcs, setEnemyGcs]     = useState<EnemyGCS[]>(seed.enemyGcs);
  const [friendlyCuas, setFriendlyCuas] = useState<CUASEntity[]>(seed.friendlyCuas);
  const setPlaceMode = (m: PlaceMode) => onPlaceModeChange?.(m);

  /* ---- drag state ---- */
  const [dragging, setDragging] = useState<{ kind: PlaceMode; id: string } | null>(null);

  /* ---- pointer logic ---- */
  function pointerPctFromEvent(e: React.PointerEvent | PointerEvent): { x: number; y: number } | null {
    if (!wrapRef.current) return null;
    const r = wrapRef.current.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 100;
    const y = ((e.clientY - r.top) / r.height) * 100;
    return { x, y };
  }

  function handleMapClick(e: React.MouseEvent) {
    if (!placeMode) return;
    const pt = pointerPctFromEvent(e as unknown as PointerEvent);
    if (!pt) return;
    const { lat, lng } = unproject(pt.x, pt.y);
    if (placeMode === "friendly-cuas") {
      const id = `FRC_${Date.now()}`;
      setFriendlyCuas((arr) => [...arr, {
        id, name: `Friendly CUAS ${arr.length + 1}`, lat, lng,
        rangeM: 4000, coverageAzDeg: 360, bearingDeg: 0,
        bands: ["ISM 2.4", "ISM 5.8"], side: "friendly",
      }]);
    } else if (placeMode === "enemy-cuas") {
      const id = `ENC_${Date.now()}`;
      setEnemyCuas((arr) => [...arr, {
        id, name: `Hostile CUAS ${arr.length + 1}`, lat, lng,
        rangeM: 5000, coverageAzDeg: 220, bearingDeg: 90,
        bands: ["ISM 2.4"], side: "enemy", confidence: 0.6,
      }]);
    } else if (placeMode === "enemy-gcs") {
      const id = `EGCS_${Date.now()}`;
      setEnemyGcs((arr) => [...arr, {
        id, name: `Suspected GCS ${arr.length + 1}`, lat, lng,
        bands: ["ISM 2.4"], confidence: 0.5,
      }]);
    }
    setPlaceMode(null);
  }

  /* ---- drag handlers (pointer-based) ---- */
  useEffect(() => {
    if (!dragging) return;
    function move(e: PointerEvent) {
      const pt = pointerPctFromEvent(e);
      if (!pt) return;
      const { lat, lng } = unproject(pt.x, pt.y);
      if (dragging!.kind === "friendly-cuas") {
        setFriendlyCuas((arr) => arr.map((c) => c.id === dragging!.id ? { ...c, lat, lng } : c));
      } else if (dragging!.kind === "enemy-cuas") {
        setEnemyCuas((arr) => arr.map((c) => c.id === dragging!.id ? { ...c, lat, lng } : c));
      } else if (dragging!.kind === "enemy-gcs") {
        setEnemyGcs((arr) => arr.map((g) => g.id === dragging!.id ? { ...g, lat, lng } : g));
      }
    }
    function up() { setDragging(null); }
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
  }, [dragging]);

  /* ---- helpers ---- */
  const showBand = (b: RFBand) => activeGroups.has(bandGroupKey(b));
  const showBands = (bs: RFBand[]) => bs.some((b) => showBand(b));

  const filteredUas       = useMemo(() => seed.uas.filter((u) => showBand(u.controlBand)), [activeGroups]);
  const filteredFriendly  = useMemo(() => friendlyCuas.filter((c) => showBands(c.bands)), [friendlyCuas, activeGroups]);
  const filteredEnemyCuas = useMemo(() => enemyCuas.filter((c) => showBands(c.bands)), [enemyCuas, activeGroups]);
  const filteredEnemyGcs  = useMemo(() => enemyGcs.filter((g) => showBands(g.bands)), [enemyGcs, activeGroups]);
  const filteredTasks     = useMemo(() => seed.taskVolumes.filter((t) => showBand(t.band)), [activeGroups]);

  /* ===================================================================
     RENDER
     =================================================================== */
  return (
    <div
      ref={wrapRef}
      className="absolute inset-0"
      style={{
        zIndex: 6,
        pointerEvents: placeMode ? "auto" : "none",
        cursor: placeMode ? "crosshair" : "default",
      }}
      onClick={handleMapClick}
    >
      {/* place-mode hint banner */}
      {placeMode && (
        <div style={{
          position: "absolute", top: 8, left: "50%", transform: "translateX(-50%)",
          padding: "4px 12px", backgroundColor: "rgba(15,23,42,0.92)",
          border: "1px solid #475569", borderRadius: 4, color: "#fef3c7",
          fontFamily: FG, fontSize: 12, fontWeight: 600, zIndex: 30,
          display: "flex", alignItems: "center", gap: 8, pointerEvents: "auto",
        }}>
          <Crosshair size={11} />
          Click anywhere on the map to place {placeMode === "friendly-cuas" ? "friendly CUAS" : placeMode === "enemy-cuas" ? "enemy CUAS" : "enemy GCS"}
          <button onClick={(e) => { e.stopPropagation(); setPlaceMode(null); }} style={{
            marginLeft: 8, background: "transparent", border: "none",
            color: "#cbd5e1", cursor: "pointer", display: "flex",
          }}>
            <X size={12} />
          </button>
        </div>
      )}

      {/* SVG layer — all line/polygon graphics */}
      <svg
        width="100%" height="100%"
        style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 5 }}
        viewBox="0 0 100 100" preserveAspectRatio="none"
      >
        {/* IB extruded "wall" (3D treatment) */}
        {showIB && (
          <g style={{ pointerEvents: "none" }}>
            {(() => {
              const pts = seed.intlBorder.map(({ lat, lng }) => project(lat, lng));
              // extruded wall: connect each point to a point shifted "up" on screen
              const liftPx = 2.5; // % shift to mimic vertical extrusion
              const wallPath = pts.map((p, i) =>
                i === 0 ? `M ${p.x} ${p.y}` : `L ${p.x} ${p.y}`
              ).join(" ") +
              " " + pts.slice().reverse().map((p) =>
                `L ${p.x} ${p.y - liftPx}`
              ).join(" ") + " Z";
              const linePath = pts.map((p, i) =>
                i === 0 ? `M ${p.x} ${p.y}` : `L ${p.x} ${p.y}`
              ).join(" ");
              const topPath = pts.map((p, i) =>
                (i === 0 ? "M " : "L ") + `${p.x} ${p.y - liftPx}`
              ).join(" ");
              return (
                <>
                  {/* extrusion fill */}
                  <path d={wallPath} fill="#f97316" fillOpacity={0.18} />
                  {/* vertical struts */}
                  {pts.map((p, i) => (
                    <line key={i} x1={p.x} y1={p.y} x2={p.x} y2={p.y - liftPx}
                      stroke="#f97316" strokeWidth={0.12} strokeOpacity={0.55} />
                  ))}
                  {/* base line */}
                  <path d={linePath} fill="none" stroke="#f97316" strokeWidth={0.35}
                    strokeDasharray="1.2 0.8" strokeLinecap="round" />
                  {/* top line */}
                  <path d={topPath} fill="none" stroke="#fb923c" strokeWidth={0.18}
                    strokeDasharray="0.8 0.6" strokeOpacity={0.7} />
                </>
              );
            })()}
          </g>
        )}

        {/* Task volumes — 3D-style cylinders */}
        {showTaskVolumes && filteredTasks.map((t) => {
          const pts = t.polygon.map(({ lat, lng }) => project(lat, lng));
          const altSpan = (t.altHighFt - t.altLowFt) / 1500; // visual lift factor
          const lift = Math.min(6, Math.max(2, altSpan));
          const c = BAND_COLOR[t.band];
          // base polygon
          const baseD = pts.map((p, i) => (i === 0 ? "M " : "L ") + `${p.x} ${p.y}`).join(" ") + " Z";
          // top polygon (lifted)
          const topD = pts.map((p, i) => (i === 0 ? "M " : "L ") + `${p.x} ${p.y - lift}`).join(" ") + " Z";
          // side wall path: zigzag between base and top
          const sideD = pts.map((p, i) => {
            const next = pts[(i + 1) % pts.length];
            return `M ${p.x} ${p.y} L ${p.x} ${p.y - lift} L ${next.x} ${next.y - lift} L ${next.x} ${next.y} Z`;
          }).join(" ");
          const dashed = t.status === "Upcoming";
          return (
            <g key={t.id}>
              <path d={sideD} fill={c} fillOpacity={dashed ? 0.10 : 0.18} stroke="none" />
              <path d={baseD} fill={c} fillOpacity={0.10} stroke={c} strokeWidth={0.15}
                strokeDasharray={dashed ? "0.7 0.5" : undefined} />
              <path d={topD}  fill={c} fillOpacity={0.16} stroke={c} strokeWidth={0.18}
                strokeDasharray={dashed ? "0.7 0.5" : undefined} />
              {/* vertical struts */}
              {pts.map((p, i) => (
                <line key={i} x1={p.x} y1={p.y} x2={p.x} y2={p.y - lift}
                  stroke={c} strokeWidth={0.1} strokeOpacity={0.5}
                  strokeDasharray={dashed ? "0.5 0.4" : undefined} />
              ))}
            </g>
          );
        })}

        {/* CUAS sectors — coloured by primary band group */}
        {[...filteredFriendly, ...filteredEnemyCuas].map((c) => {
          const p = project(c.lat, c.lng);
          // approximate sector radius: 1° lat ≈ 111 km. rangeM in metres.
          const radiusPctY = (c.rangeM / 1000 / 111) / (BOUNDS.latMax - BOUNDS.latMin) * 100;
          const radiusPctX = (c.rangeM / 1000 / (111 * Math.cos((c.lat * Math.PI) / 180))) / (BOUNDS.lngMax - BOUNDS.lngMin) * 100;
          const r = Math.min(radiusPctX, radiusPctY) * 0.6; // visual scale
          const color = BAND_COLOR[c.bands[0] ?? "ISM 2.4"];
          const az = c.coverageAzDeg;
          const fillOp = c.side === "friendly" ? 0.12 : 0.20;
          if (az >= 360) {
            return (
              <circle key={c.id} cx={p.x} cy={p.y} r={r}
                fill={color} fillOpacity={fillOp}
                stroke={color} strokeWidth={0.2}
                strokeDasharray={c.side === "enemy" ? "0.8 0.5" : undefined} />
            );
          }
          // arc sector
          const start = (c.bearingDeg - az / 2) * Math.PI / 180;
          const end   = (c.bearingDeg + az / 2) * Math.PI / 180;
          const x1 = p.x + r * Math.sin(start);
          const y1 = p.y - r * Math.cos(start);
          const x2 = p.x + r * Math.sin(end);
          const y2 = p.y - r * Math.cos(end);
          const large = az > 180 ? 1 : 0;
          const d = `M ${p.x} ${p.y} L ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} Z`;
          return (
            <path key={c.id} d={d} fill={color} fillOpacity={fillOp}
              stroke={color} strokeWidth={0.2}
              strokeDasharray={c.side === "enemy" ? "0.8 0.5" : undefined} />
          );
        })}

        {/* GCS tether lines: dashed link between each UAS and its friendly GCS */}
        {showGcsTether && filteredUas.map((u) => {
          const gcs = seed.friendlyGcs.find((g) => g.id === u.gcsId);
          if (!gcs) return null;
          const a = project(u.lat, u.lng);
          const b = project(gcs.lat, gcs.lng);
          const c = BAND_COLOR[u.controlBand];
          return (
            <g key={`tether-${u.id}`}>
              <line x1={a.x} y1={a.y} x2={b.x} y2={b.y}
                stroke={c} strokeWidth={0.18} strokeOpacity={0.65}
                strokeDasharray="1.2 0.8" />
            </g>
          );
        })}

        {/* GPS satellite vertical link — dashed line above each UAS */}
        {showGpsLink && filteredUas.map((u) => {
          const p = project(u.lat, u.lng);
          const top = Math.max(2, p.y - 8);
          return (
            <g key={`gps-${u.id}`}>
              <line x1={p.x} y1={p.y} x2={p.x} y2={top}
                stroke="#22d3ee" strokeWidth={0.13} strokeOpacity={0.7}
                strokeDasharray="0.5 0.5" />
              {/* satellite icon */}
              <circle cx={p.x} cy={top} r={0.45} fill="#22d3ee" />
              <circle cx={p.x} cy={top} r={0.7} fill="none" stroke="#22d3ee"
                strokeWidth={0.08} strokeOpacity={0.6} />
            </g>
          );
        })}

        {/* enemy GCS uplink: vertical wave to suggest comms */}
        {filteredEnemyGcs.map((g) => {
          const p = project(g.lat, g.lng);
          return (
            <g key={`egcs-up-${g.id}`}>
              <line x1={p.x} y1={p.y} x2={p.x} y2={p.y - 4}
                stroke="#dc2626" strokeWidth={0.12} strokeOpacity={0.6}
                strokeDasharray="0.4 0.4" />
            </g>
          );
        })}
      </svg>

      {/* ===== DOM markers (above SVG) ===== */}

      {/* Friendly GCS */}
      {seed.friendlyGcs.map((g) => {
        const p = project(g.lat, g.lng);
        return (
          <Marker key={g.id} x={p.x} y={p.y} z={11}>
            <div title={g.name} style={iconBox("#10b981")}>
              <Antenna size={11} color="#fff" />
            </div>
            <Caption text={g.name.split(" · ")[0]} muted={g.name.split(" · ")[1] ?? ""} />
          </Marker>
        );
      })}

      {/* Enemy GCS — draggable + confidence ring */}
      {filteredEnemyGcs.map((g) => {
        const p = project(g.lat, g.lng);
        const c = "#dc2626";
        return (
          <Marker key={g.id} x={p.x} y={p.y} z={12} interactive>
            <div
              onPointerDown={(e) => { e.stopPropagation(); setDragging({ kind: "enemy-gcs", id: g.id }); }}
              title={`${g.name} · ${confidenceBand(g.confidence)} conf.`}
              style={{ ...iconBox(c, true), cursor: "grab" }}
            >
              <Antenna size={11} color="#fff" />
              <ConfidenceRing color={c} confidence={g.confidence} />
            </div>
            <Caption text={g.name} muted={`Confidence ${confidenceBand(g.confidence)}`} />
          </Marker>
        );
      })}

      {/* Friendly CUAS — draggable */}
      {filteredFriendly.map((c) => {
        const p = project(c.lat, c.lng);
        const color = BAND_COLOR[c.bands[0] ?? "ISM 2.4"];
        return (
          <Marker key={c.id} x={p.x} y={p.y} z={11} interactive>
            <div
              onPointerDown={(e) => { e.stopPropagation(); setDragging({ kind: "friendly-cuas", id: c.id }); }}
              title={c.name}
              style={{ ...iconBox(color), cursor: "grab", border: `1.5px solid ${color}` }}
            >
              <Shield size={11} color="#fff" />
            </div>
            <Caption text={c.name} muted={c.bands.join(" · ")} />
          </Marker>
        );
      })}

      {/* Enemy CUAS — draggable + confidence ring */}
      {filteredEnemyCuas.map((c) => {
        const p = project(c.lat, c.lng);
        const color = "#dc2626";
        return (
          <Marker key={c.id} x={p.x} y={p.y} z={12} interactive>
            <div
              onPointerDown={(e) => { e.stopPropagation(); setDragging({ kind: "enemy-cuas", id: c.id }); }}
              title={`${c.name} · ${confidenceBand(c.confidence ?? 0)} conf.`}
              style={{ ...iconBox(color, true), cursor: "grab" }}
            >
              <Shield size={11} color="#fff" />
              <ConfidenceRing color={color} confidence={c.confidence ?? 0} />
            </div>
            <Caption text={c.name} muted={`Conf ${confidenceBand(c.confidence ?? 0)} · ${c.bands.join(" · ")}`} />
          </Marker>
        );
      })}

      {/* UAS markers + telemetry label */}
      {filteredUas.map((u) => {
        const p = project(u.lat, u.lng);
        const color = BAND_COLOR[u.controlBand];
        return (
          <Marker key={u.id} x={p.x} y={p.y} z={13} interactive>
            <div title={`${u.callsign} · ${u.controlBand}`} style={{
              ...iconBox(color), border: `1.5px solid ${color}`,
              boxShadow: `0 0 6px ${color}aa`,
            }}>
              <Plane size={11} color="#fff" style={{
                transform: `rotate(${u.headingDeg}deg)`,
              }} />
            </div>
            {showTelemetry && (
              <div style={{
                marginTop: 4,
                padding: "4px 4px",
                backgroundColor: "rgba(15,23,42,0.92)",
                border: `1px solid ${color}`,
                borderRadius: 2,
                fontFamily: FG,
                fontSize: 12, fontWeight: 600,
                color: "#f1f5f9",
                whiteSpace: "nowrap",
                lineHeight: 1.3,
              }}>
                <div style={{ color, fontWeight: 700, letterSpacing: 0.3 }}>
                  {u.callsign}
                </div>
                <div style={{ color: "#cbd5e1", fontVariantNumeric: "tabular-nums", fontSize: 8 }}>
                  {u.lat.toFixed(3)}, {u.lng.toFixed(3)}
                </div>
                <div style={{ color: "#cbd5e1", fontVariantNumeric: "tabular-nums", fontSize: 8 }}>
                  {u.altFt.toLocaleString()} ft · {u.speedKt} kt
                </div>
                <div style={{ color, fontSize: 8 }}>
                  link: {u.controlBand}
                </div>
              </div>
            )}
          </Marker>
        );
      })}

      {/* GPS satellite icons up top */}
      {showGpsLink && (
        <div style={{
          position: "absolute", top: 6, left: 0, right: 0,
          pointerEvents: "none", display: "flex",
          justifyContent: "space-around", padding: "0 10%",
        }}>
          {[1,2,3,4].map((i) => (
            <div key={i} style={{
              display: "flex", alignItems: "center", gap: 4,
              padding: "4px 8px",
              backgroundColor: "rgba(15,23,42,0.7)",
              border: "1px solid #22d3ee44",
              borderRadius: 2, fontFamily: FG, fontSize: 12,
              color: "#22d3ee", fontWeight: 600,
            }}>
              <Satellite size={10} />
              GPS-{i}
            </div>
          ))}
        </div>
      )}

    </div>
  );
}

/* ===================================================================
   SUB-COMPONENTS
   =================================================================== */
function Marker({ x, y, z = 10, interactive = false, children }: {
  x: number; y: number; z?: number; interactive?: boolean; children: React.ReactNode;
}) {
  return (
    <div style={{
      position: "absolute",
      left: `${x}%`, top: `${y}%`,
      transform: "translate(-50%, -50%)",
      zIndex: z,
      display: "flex", flexDirection: "column", alignItems: "center", gap: 4,
      pointerEvents: interactive ? "auto" : "none",
    }}>
      {children}
    </div>
  );
}

function iconBox(color: string, dashed = false): React.CSSProperties {
  return {
    width: 22, height: 22, borderRadius: 4,
    backgroundColor: color,
    border: `1px ${dashed ? "dashed" : "solid"} #f1f5f9`,
    display: "flex", alignItems: "center", justifyContent: "center",
    boxShadow: "0 2px 6px rgba(0,0,0,0.45)",
    position: "relative",
  };
}

function ConfidenceRing({ color, confidence }: { color: string; confidence: number }) {
  const conf = Math.max(0, Math.min(1, confidence));
  return (
    <svg width={32} height={32} style={{
      position: "absolute", top: -5, left: -5, pointerEvents: "none",
    }}>
      <circle cx={16} cy={16} r={14} fill="none"
        stroke={color} strokeOpacity={0.4} strokeWidth={1.2}
        strokeDasharray={`${conf * 88} 88`} transform="rotate(-90 16 16)" />
    </svg>
  );
}

function Caption({ text, muted }: { text: string; muted?: string }) {
  return (
    <div style={{
      padding: "0px 4px",
      fontFamily: FG, fontSize: 8, fontWeight: 600, color: "#f1f5f9",
      backgroundColor: "rgba(15,23,42,0.85)",
      border: "1px solid #475569", borderRadius: 2,
      whiteSpace: "nowrap", textAlign: "center", lineHeight: 1.25,
    }}>
      <div>{text}</div>
      {muted && <div style={{ color: "#94a3b8", fontSize: 8, fontWeight: 500 }}>{muted}</div>}
    </div>
  );
}

function ToggleRow({ label, checked, onChange }: {
  label: string; checked: boolean; onChange: (v: boolean) => void;
}) {
  return (
    <button onClick={() => onChange(!checked)} style={{
      display: "flex", alignItems: "center", gap: 8,
      padding: "4px 4px",
      backgroundColor: "transparent", border: "none",
      color: "#cbd5e1", cursor: "pointer",
      fontFamily: FG, fontSize: 12, textAlign: "left", width: "100%",
    }}>
      <span style={{
        width: 22, height: 12, borderRadius: 6,
        backgroundColor: checked ? "#22d3ee" : "#475569",
        position: "relative", flexShrink: 0,
        transition: "background 0.15s",
      }}>
        <span style={{
          position: "absolute", top: 1, left: checked ? 11 : 1,
          width: 10, height: 10, borderRadius: "50%",
          backgroundColor: "#f1f5f9",
          transition: "left 0.15s",
        }} />
      </span>
      {label}
    </button>
  );
}

function PlaceButton({ label, color, onClick, active }: {
  label: string; color: string; onClick: () => void; active: boolean;
}) {
  return (
    <button onClick={onClick} style={{
      display: "flex", alignItems: "center", gap: 8,
      padding: "4px 8px",
      backgroundColor: active ? `${color}22` : "transparent",
      border: `1px solid ${active ? color : "#475569"}`,
      borderRadius: 2,
      color: active ? color : "#cbd5e1",
      fontFamily: FG, fontSize: 12, fontWeight: 600,
      cursor: "pointer", textAlign: "left", width: "100%",
    }}>
      <Plus size={11} />
      {label}
      {active && <span style={{ marginLeft: "auto", fontSize: 12 }}>Click map…</span>}
    </button>
  );
}

function FrequencyLegend() {
  return (
    <div style={{
      position: "absolute", left: 12, bottom: 90, zIndex: 18,
      padding: "8px 12px",
      backgroundColor: "rgba(15,23,42,0.92)",
      border: "1px solid #475569", borderRadius: 4,
      fontFamily: FG, color: "#f1f5f9",
      pointerEvents: "auto", display: "flex", gap: 12, alignItems: "center",
    }}>
      <span style={{ fontSize: 12, color: "#94a3b8", fontWeight: 700,
        textTransform: "uppercase", letterSpacing: 0.5 }}>Bands</span>
      {BAND_GROUPS.map((g) => (
        <div key={g.key} style={{ display: "flex", alignItems: "center", gap: 4 }}>
          <span style={{
            width: 10, height: 10, borderRadius: 2,
            backgroundColor: g.color,
          }} />
          <span style={{ fontSize: 12, fontWeight: 600 }}>{g.label}</span>
        </div>
      ))}
    </div>
  );
}

/* ===================================================================
   CONSOLIDATED TIMELINE — friendly + enemy activity
   =================================================================== */
function ConsolidatedTimeline({
  tasks, enemyAssets, enemyGcs,
}: {
  tasks: TaskVolume[]; enemyAssets: CUASEntity[]; enemyGcs: EnemyGCS[];
}) {
  // Window: -60 to +180 minutes (4 hour span)
  const T_MIN = -60, T_MAX = 180;
  const span = T_MAX - T_MIN;

  // Build rows
  const rows: TimelineRow[] = [
    {
      id: "uas-friendly", label: "Friendly UAS",
      side: "friendly",
      events: tasks.map((t) => ({
        start: t.startMin, end: t.endMin, label: t.id,
        color: BAND_COLOR[t.band],
      })),
    },
    {
      id: "cuas-friendly", label: "Friendly CUAS",
      side: "friendly",
      events: [
        { start: -60, end: 180, label: "Persistent shield", color: "#10b981" },
      ],
    },
    {
      id: "enemy-uas", label: "Enemy UAS",
      side: "enemy",
      events: [
        { start: -45, end: -15, label: "Detected · radar", color: "#dc2626" },
        { start: 30,  end: 75,  label: "Probable launch",   color: "#dc2626" },
        { start: 110, end: 140, label: "Forecast track",    color: "#fb923c" },
      ],
    },
    {
      id: "enemy-cuas", label: "Enemy CUAS",
      side: "enemy",
      events: enemyAssets.map((c, i) => ({
        start: -60 + i * 80, end: 180,
        label: `${c.name} · ${confidenceBand(c.confidence ?? 0)}`,
        color: "#dc2626",
      })),
    },
    {
      id: "enemy-gcs", label: "Enemy GCS",
      side: "enemy",
      events: enemyGcs.map((g, i) => ({
        start: -50 + i * 60, end: 180,
        label: `${g.name} · ${confidenceBand(g.confidence)}`,
        color: "#b91c1c",
      })),
    },
  ];

  return (
    <div style={{
      position: "absolute", left: 260, right: 260, bottom: 12,
      zIndex: 18,
      backgroundColor: "rgba(15,23,42,0.95)",
      border: "1px solid #475569",
      borderRadius: 4,
      fontFamily: FG, color: "#f1f5f9",
      pointerEvents: "auto",
    }}>
      {/* header */}
      <div style={{
        display: "flex", alignItems: "center",
        padding: "8px 12px",
        borderBottom: "1px solid #334155",
      }}>
        <Clock size={11} style={{ marginRight: 4, color: "#22d3ee" }} />
        <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: 0.4,
          textTransform: "uppercase", color: "#cbd5e1" }}>
          Consolidated activity timeline
        </span>
        <span style={{ marginLeft: "auto", fontSize: 12, color: "#94a3b8",
          fontVariantNumeric: "tabular-nums" }}>
          T −1h … T +3h
        </span>
      </div>

      {/* rows */}
      <div style={{ padding: "8px 0 8px" }}>
        {/* time scale */}
        <div style={{ display: "flex", paddingLeft: 100, paddingRight: 12, marginBottom: 4 }}>
          <div style={{ flex: 1, position: "relative", height: 12 }}>
            {[-60, 0, 60, 120, 180].map((m) => {
              const left = ((m - T_MIN) / span) * 100;
              return (
                <div key={m} style={{
                  position: "absolute", left: `${left}%`, top: 0,
                  fontSize: 8, color: "#94a3b8",
                  fontVariantNumeric: "tabular-nums",
                  transform: "translateX(-50%)",
                }}>
                  {m === 0 ? "NOW" : m > 0 ? `+${m}m` : `${m}m`}
                </div>
              );
            })}
          </div>
        </div>

        {rows.map((row) => (
          <div key={row.id} style={{
            display: "flex", alignItems: "center",
            padding: "4px 12px",
            height: 22,
          }}>
            <div style={{
              width: 88, fontSize: 12, fontWeight: 600,
              color: row.side === "friendly" ? "#10b981" : "#dc2626",
              flexShrink: 0,
            }}>
              {row.label}
            </div>
            <div style={{ flex: 1, position: "relative", height: 16,
              backgroundColor: "rgba(71,85,105,0.2)", borderRadius: 2 }}>
              {/* now line */}
              <div style={{
                position: "absolute", left: `${((0 - T_MIN) / span) * 100}%`,
                top: 0, bottom: 0, width: 1,
                backgroundColor: "#22d3ee", opacity: 0.7,
                pointerEvents: "none",
              }} />
              {row.events.map((ev, i) => {
                const start = Math.max(T_MIN, ev.start);
                const end = Math.min(T_MAX, ev.end);
                if (end <= start) return null;
                const left = ((start - T_MIN) / span) * 100;
                const width = ((end - start) / span) * 100;
                return (
                  <div key={i} title={ev.label} style={{
                    position: "absolute", left: `${left}%`,
                    width: `${width}%`,
                    top: 1, bottom: 1,
                    backgroundColor: ev.color,
                    opacity: 0.7,
                    borderRadius: 2,
                    fontSize: 8, color: "#fff",
                    padding: "0 4px",
                    overflow: "hidden",
                    whiteSpace: "nowrap",
                    textOverflow: "ellipsis",
                    display: "flex", alignItems: "center",
                    border: `1px solid ${ev.color}`,
                  }}>
                    {ev.label}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

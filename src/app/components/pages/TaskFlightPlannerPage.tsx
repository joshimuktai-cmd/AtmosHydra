/**
 * TaskFlightPlannerPage — CombatFlite-style task planner.
 *
 *   1. Task list (table). Click a row → opens TaskWorkspace.
 *   2. "New Task" → NewTaskDialog (SIDE · COUNTRY · TASK · AIRCRAFT ·
 *      PAYLOAD · SIZE) → drops into TaskWorkspace with empty waypoints.
 *   3. TaskWorkspace is a 3-column overlay:
 *        LEFT   — FLIGHT panel (metadata) + WAYPOINT editor + NAV INFO
 *        CENTER — Tactical chart with route, leg badges (HDG / NM / ETE / ALT),
 *                 deconfliction tubes, holding spheres
 *        RIGHT  — MISSION TREE (typed waypoint list)
 *      An aircraft-config sub-drawer overlays for pylon / fuel / ammo edits.
 *
 *  All "Mission" copy in the reference is renamed to "Task" for the
 *  Atmos Control Centre.
 */

import React, { useMemo, useState, useEffect, useRef } from "react";
import { useLocation } from "react-router";
import {
  Plus, X, Search, Plane, ChevronRight, ChevronDown, ChevronUp,
  MapPin, Trash2, Settings2, Save, Pencil, Crosshair, Lock, Unlock,
  CircleDot, Flag, Home, Radio, ArrowLeft, ArrowRight,
  CheckCircle2, AlertTriangle, AlertCircle, ShieldCheck, User2, Clock,
  Target, ListChecks, Info, Map as MapIconLucide, Play,
  CheckSquare, Square, FileEdit, Ban,
  Maximize2, Minimize2, Zap, CalendarClock,
} from "lucide-react";
import {
  flightTasks as flightTasksSeed,
  cuasTasks as cuasTasksSeed,
  uasAssets, cuasAssets,
  sites,
  RF_BANDS,
  type FlightTask, type Waypoint, type WaypointKind,
  type FlightTaskState, type TaskKind,
  type AircraftConfig,
  type TaskPriority,
  type RFBand, type CUASTask, type CUASMethod,
  type HoldingReason, type ReturnPathMode,
  type CUASDistribution, type CUASGeometry, type CUASBehaviour,
} from "../../data/mock-data";
import { vulnerableAreas } from "../../data/edge-atmos-pilot";
import { EdgeSelect } from "../shared/EdgeSelect";

const FG = "'Figtree', sans-serif";

/* =========================================================================
   PALETTE
   ========================================================================= */
const C = {
  /* page chrome */
  bg:          "#f7f8fa",
  surface:     "#ffffff",
  surfaceAlt:  "#f1f5f9",
  border:      "#e2e8f0",
  borderHi:    "#cbd5e1",
  text:        "#0f172a",
  textMuted:   "#64748b",
  textDim:     "#94a3b8",

  primary:     "#2563eb",
  primaryFg:   "#ffffff",

  success:     "#16a34a",
  warning:     "#f59e0b",
  danger:      "#dc2626",

  /* tactical-chart aesthetic — sectional-chart inspired */
  chart:       "#fbf4dd",
  chartGrid:   "#c8b88e",
  chartInk:    "#1e3a8a",
  routeLine:   "#1d4ed8",
  legBadge:    "#dbeafe",

  /* deconfliction tube */
  tubeMin:     "#dc2626",
  tubeMid:     "#f59e0b",
  tubeMax:     "#0ea5e9",
  sphere:      "#f59e0b",
};

const STATE_COLOR: Record<FlightTaskState, string> = {
  Draft:     C.textMuted,
  Pending:   C.warning,
  Scheduled: C.primary,
  Active:    C.success,
  Completed: C.textDim,
  Aborted:   C.danger,
};

const WP_ICON: Record<WaypointKind, React.ComponentType<{ size?: number; color?: string }>> = {
  Start:    Plane,
  Waypoint: CircleDot,
  End:      Home,
};

const WP_PREFIX: Record<WaypointKind, string> = {
  Start:    "Start point",
  Waypoint: "Waypoint",
  End:      "End point",
};

/** Drone-relevant mission types (no fighter jet classifications). */
const TASK_KINDS: TaskKind[] = [
  "Patrol", "Recce", "Surveillance", "Strike",
  "Escort", "Sweep", "Logistics", "Comms Relay",
];


/* =========================================================================
   GEO + LEG MATH
   ========================================================================= */
function distNM(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R_NM = 3440.065; // nautical miles
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lng - a.lng);
  const x =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R_NM * Math.asin(Math.sqrt(x));
}
function bearingDeg(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const toDeg = (r: number) => (r * 180) / Math.PI;
  const φ1 = toRad(a.lat), φ2 = toRad(b.lat);
  const Δλ = toRad(b.lng - a.lng);
  const y = Math.sin(Δλ) * Math.cos(φ2);
  const x = Math.cos(φ1) * Math.sin(φ2) - Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ);
  return (toDeg(Math.atan2(y, x)) + 360) % 360;
}
function pad2(n: number) { return n < 10 ? `0${n}` : `${n}`; }
function fmtMin(t: number) {
  const m = Math.floor(t);
  const s = Math.round((t - m) * 60);
  return `${pad2(m)}:${pad2(s)}`;
}
function fmtHMS(t: number) {
  const h = Math.floor(t / 60);
  const m = Math.floor(t % 60);
  const s = Math.round((t - Math.floor(t)) * 60);
  return `${pad2(h)}:${pad2(m)}:${pad2(s)}`;
}
function legSegments(wps: Waypoint[]) {
  // skip Alternate from the main route (it's a divert, not part of leg sequence)
  const route = wps;
  const segs: { from: Waypoint; to: Waypoint; nm: number; hdg: number; eteMin: number }[] = [];
  for (let i = 0; i < route.length - 1; i++) {
    const from = route[i], to = route[i + 1];
    const nm  = distNM(from, to);
    const hdg = bearingDeg(from, to);
    const tas = (from.tasKt + to.tasKt) / 2 || 100;
    const eteMin = (nm / Math.max(tas, 1)) * 60;
    segs.push({ from, to, nm, hdg, eteMin });
  }
  return segs;
}
function routeTotals(wps: Waypoint[]) {
  const segs = legSegments(wps);
  const nm = segs.reduce((s, x) => s + x.nm, 0);
  const transitMin = segs.reduce((s, x) => s + x.eteMin, 0);
  const holdMin = wps.reduce((s, w) => s + (w.activityMin || 0), 0);
  return { nm, transitMin, holdMin, totalMin: transitMin + holdMin };
}

function newId() { return `wp_${Math.random().toString(36).slice(2, 9)}`; }
function clamp01(n: number) { return Math.max(0, Math.min(1, n)); }

function distMeters(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  return distNM(a, b) * 1852;
}
function timeToMin(t: string) {
  if (!t) return 0;
  const [h, m, s] = t.split(":").map(Number);
  return (h || 0) * 60 + (m || 0) + (s || 0) / 60;
}
function fmtClock(min: number) {
  if (min < 0) min += 24 * 60;
  const h = Math.floor(min / 60) % 24;
  const m = Math.floor(min % 60);
  return `${pad2(h)}:${pad2(m)}`;
}
function timesOverlap(a: FlightTask, b: { spawnTime: string; endTime: string }) {
  const aS = timeToMin(a.spawnTime), aE = timeToMin(a.endTime);
  const bS = timeToMin(b.spawnTime), bE = timeToMin(b.endTime);
  return aS < bE && bS < aE;
}

export type ConflictSeverity = "Critical" | "Caution" | "Notice";
export type ConflictReason   = "spatial" | "frequency" | "friendly-jam" | "sector-overlap";

export interface AirspaceConflict {
  other:         { id: string; taskId: string; name: string; cat: TaskCategory };
  severity:      ConflictSeverity;
  reason:        ConflictReason;
  minDistM:      number;          // closest approach (m)
  nearAName:     string;          // draft side reference
  nearBName:     string;          // other side reference
  overlapStart:  number;          // minutes
  overlapEnd:    number;          // minutes
  bandsOverlap?: RFBand[];        // when reason involves frequency
}

/* ---------- helpers shared by both check sides ---------- */
function pointInSector(
  pt: { lat: number; lng: number },
  cx: { lat: number; lng: number; rangeM: number; coverageAzDeg: number; bearing: number },
): boolean {
  const d = distMeters(pt, cx);
  if (d > cx.rangeM) return false;
  if (cx.coverageAzDeg >= 360) return true;
  const brg = bearingDeg(cx, pt);
  let delta = Math.abs(((brg - cx.bearing + 540) % 360) - 180);
  return delta <= cx.coverageAzDeg / 2;
}
function bandsIntersect(a: RFBand[], b: RFBand[]): RFBand[] {
  const setB = new Set(b);
  return a.filter((x) => setB.has(x));
}
function timesOverlapBare(aS: string, aE: string, bS: string, bE: string) {
  return timeToMin(aS) < timeToMin(bE) && timeToMin(bS) < timeToMin(aE);
}

/**
 * findConflicts — generalised:
 *  1. UAS-vs-UAS:  spatial proximity (tube radii) + temporal overlap;
 *                  also flags if both tasks share an RF control band.
 *  2. UAS-vs-CUAS: friendly-jamming when any UAS waypoint sits inside the
 *                  CUAS coverage sector AND the UAS control band intersects
 *                  the CUAS jam bands.
 *  3. CUAS-vs-UAS: same check, mirror direction (when draft is CUAS).
 *  4. CUAS-vs-CUAS: sector + band overlap when ranges intersect.
 */
export interface DraftRef {
  cat: TaskCategory;
  id?: string;
  spawnTime: string;
  endTime: string;
  // UAS side (waypoints + tubes + control band)
  waypoints?: Waypoint[];
  tubeMinM?: number; tubeMidM?: number; tubeMaxM?: number;
  controlBand?: RFBand;
  // CUAS side
  lat?: number; lng?: number;
  rangeM?: number; coverageAzDeg?: number; bearing?: number;
  bands?: RFBand[];
  // partial-approval — windows the operator has accepted as paused
  pausedWindows?: Array<{ startMin: number; endMin: number }>;
}

export function findConflicts(
  draft: DraftRef,
  existingUas: FlightTask[],
  existingCuas: CUASTask[],
): AirspaceConflict[] {
  const out: AirspaceConflict[] = [];
  const isUasDraft = draft.cat === "UAS";

  /* ---- check vs UAS tasks ---- */
  for (const other of existingUas) {
    if (other.id === draft.id) continue;
    if (other.state === "Completed" || other.state === "Aborted") continue;
    if (!timesOverlapBare(draft.spawnTime, draft.endTime, other.spawnTime, other.endTime)) continue;
    const overlapStart = Math.max(timeToMin(draft.spawnTime), timeToMin(other.spawnTime));
    const overlapEnd   = Math.min(timeToMin(draft.endTime),   timeToMin(other.endTime));
    const otherRef = { id: other.id, taskId: other.taskId, name: other.name, cat: "UAS" as const };

    if (isUasDraft && draft.waypoints) {
      // tube-based spatial proximity
      let minD = Infinity, aName = "", bName = "";
      for (const a of draft.waypoints) for (const b of other.waypoints) {
        const d = distMeters(a, b);
        if (d < minD) { minD = d; aName = a.name; bName = b.name; }
      }
      if (minD !== Infinity) {
        const sumMin = (draft.tubeMinM ?? 0) + other.tubeMinM;
        const sumMid = (draft.tubeMidM ?? 0) + other.tubeMidM;
        const sumMax = (draft.tubeMaxM ?? 0) + other.tubeMaxM;
        let sev: ConflictSeverity | null = null;
        if (minD <= sumMin)        sev = "Critical";
        else if (minD <= sumMid)   sev = "Caution";
        else if (minD <= sumMax)   sev = "Notice";
        if (sev) out.push({ other: otherRef, severity: sev, reason: "spatial",
          minDistM: minD, nearAName: aName, nearBName: bName, overlapStart, overlapEnd });
      }
      // shared control band — interference risk if proximate
      if (draft.controlBand && draft.controlBand === other.controlBand) {
        // only flag if the closest approach is within ~3× tubeMid (i.e. transmitters can hear each other)
        let minD = Infinity;
        for (const a of draft.waypoints) for (const b of other.waypoints) {
          const d = distMeters(a, b);
          if (d < minD) minD = d;
        }
        const radioReach = ((draft.tubeMidM ?? 700) + other.tubeMidM) * 3;
        if (minD < radioReach) {
          out.push({ other: otherRef, severity: "Caution", reason: "frequency",
            minDistM: minD, nearAName: "—", nearBName: "—", overlapStart, overlapEnd,
            bandsOverlap: [draft.controlBand] });
        }
      }
    } else if (!isUasDraft && draft.lat != null && draft.lng != null) {
      // CUAS draft vs UAS task — friendly-jam check
      if (!draft.bands || draft.bands.length === 0) continue;
      // does any UAS waypoint sit inside CUAS coverage AND does the UAS control band sit in the CUAS bands?
      const sect = { lat: draft.lat, lng: draft.lng,
        rangeM: draft.rangeM ?? 0, coverageAzDeg: draft.coverageAzDeg ?? 360, bearing: draft.bearing ?? 0 };
      let aName = "", inside = false, minD = Infinity;
      for (const w of other.waypoints) {
        const d = distMeters(w, sect);
        if (d < minD) { minD = d; aName = w.name; }
        if (pointInSector(w, sect)) { inside = true; if (!aName) aName = w.name; }
      }
      const bandHit = draft.bands.includes(other.controlBand);
      if (inside && bandHit) {
        out.push({ other: otherRef, severity: "Critical", reason: "friendly-jam",
          minDistM: minD, nearAName: "deployment", nearBName: aName,
          overlapStart, overlapEnd, bandsOverlap: [other.controlBand] });
      } else if (inside) {
        out.push({ other: otherRef, severity: "Notice", reason: "spatial",
          minDistM: minD, nearAName: "deployment", nearBName: aName,
          overlapStart, overlapEnd });
      }
    }
  }

  /* ---- check vs CUAS tasks ---- */
  for (const other of existingCuas) {
    if (other.id === draft.id) continue;
    if (other.state === "Completed" || other.state === "Aborted") continue;
    if (!timesOverlapBare(draft.spawnTime, draft.endTime, other.spawnTime, other.endTime)) continue;
    const overlapStart = Math.max(timeToMin(draft.spawnTime), timeToMin(other.spawnTime));
    const overlapEnd   = Math.min(timeToMin(draft.endTime),   timeToMin(other.endTime));
    const otherRef = { id: other.id, taskId: other.taskId, name: other.name, cat: "CUAS" as const };

    if (isUasDraft && draft.waypoints) {
      // friendly-jam (the OTHER is CUAS, draft is UAS)
      const sect = { lat: other.lat, lng: other.lng, rangeM: other.rangeM,
        coverageAzDeg: other.coverageAzDeg, bearing: other.bearing };
      let aName = "", inside = false, minD = Infinity;
      for (const w of draft.waypoints) {
        const d = distMeters(w, sect);
        if (d < minD) { minD = d; aName = w.name; }
        if (pointInSector(w, sect)) { inside = true; if (!aName) aName = w.name; }
      }
      const bandHit = !!draft.controlBand && other.bands.includes(draft.controlBand);
      if (inside && bandHit) {
        out.push({ other: otherRef, severity: "Critical", reason: "friendly-jam",
          minDistM: minD, nearAName: aName, nearBName: "deployment",
          overlapStart, overlapEnd, bandsOverlap: draft.controlBand ? [draft.controlBand] : [] });
      } else if (inside) {
        out.push({ other: otherRef, severity: "Notice", reason: "spatial",
          minDistM: minD, nearAName: aName, nearBName: "deployment", overlapStart, overlapEnd });
      }
    } else if (!isUasDraft && draft.lat != null && draft.lng != null) {
      // CUAS-vs-CUAS sector + band overlap
      const dDist = distMeters({ lat: draft.lat, lng: draft.lng }, { lat: other.lat, lng: other.lng });
      const reachSum = (draft.rangeM ?? 0) + other.rangeM;
      if (dDist > reachSum) continue;
      const inter = bandsIntersect(draft.bands ?? [], other.bands);
      if (inter.length === 0) {
        out.push({ other: otherRef, severity: "Notice", reason: "sector-overlap",
          minDistM: dDist, nearAName: "deployment", nearBName: "deployment", overlapStart, overlapEnd });
      } else {
        const sev: ConflictSeverity = dDist < (reachSum * 0.5) ? "Critical" : "Caution";
        out.push({ other: otherRef, severity: sev, reason: "frequency",
          minDistM: dDist, nearAName: "deployment", nearBName: "deployment",
          overlapStart, overlapEnd, bandsOverlap: inter });
      }
    }
  }

  const rank: Record<ConflictSeverity, number> = { Critical: 3, Caution: 2, Notice: 1 };
  // Suppress conflicts already covered by an accepted paused window
  const paused = draft.pausedWindows ?? [];
  const filtered = out.filter((c) =>
    !paused.some((w) => w.startMin <= c.overlapStart && w.endMin >= c.overlapEnd)
  );
  return filtered.sort((a, b) => rank[b.severity] - rank[a.severity] || a.minDistM - b.minDistM);
}

/* =========================================================================
   SUGGESTION ENGINE — for each conflict, propose up to 3 mitigations the
   user can apply with one click: time shift, location shift, frequency change.
   ========================================================================= */
export type Mitigation =
  | { kind: "time";       label: string; deltaMin: number }
  | { kind: "freq";       label: string; band: RFBand }
  | { kind: "location";   label: string; deltaLat: number; deltaLng: number; waypointId?: string }
  | { kind: "tube-preset"; label: string; preset: TubePreset };

export function suggestMitigations(
  conflict: AirspaceConflict,
  draft: DraftRef,
  existingUas: FlightTask[],
  existingCuas: CUASTask[],
): Mitigation[] {
  const out: Mitigation[] = [];

  // --- time shift: smallest delta to clear the temporal overlap ---
  const overlapMin = conflict.overlapEnd - conflict.overlapStart;
  if (overlapMin > 0) {
    const dEndDelta   = (conflict.overlapStart - timeToMin(draft.spawnTime)) - 5; // shift earlier
    const dStartDelta = (conflict.overlapEnd   - timeToMin(draft.spawnTime)) + 5; // shift later
    const pick = Math.abs(dStartDelta) <= Math.abs(dEndDelta) ? dStartDelta : dEndDelta;
    if (Math.abs(pick) <= 360) {
      out.push({
        kind: "time",
        label: pick >= 0 ? `Delay start by ${Math.round(pick)} min` : `Move start ${Math.abs(Math.round(pick))} min earlier`,
        deltaMin: Math.round(pick),
      });
    }
  }

  // --- frequency: pick a band the other task is NOT using ---
  if (conflict.reason === "frequency" || conflict.reason === "friendly-jam") {
    const used = new Set<RFBand>();
    existingUas.forEach((u) => used.add(u.controlBand));
    existingCuas.forEach((c) => c.bands.forEach((b) => used.add(b)));
    const occupied = conflict.bandsOverlap ?? [];
    occupied.forEach((b) => used.add(b));
    const free = RF_BANDS.find((b) => !used.has(b));
    if (free) {
      out.push({
        kind: "freq",
        label: draft.cat === "UAS"
          ? `Switch control link to ${free}`
          : `Switch jamming band to ${free}`,
        band: free,
      });
    }
  }

  // --- location: nudge the closest UAS waypoint perpendicular by 1.5×tubeMid ---
  if (draft.cat === "UAS" && draft.waypoints && conflict.nearAName !== "—") {
    const wp = draft.waypoints.find((w) => w.name === conflict.nearAName);
    if (wp) {
      const shiftM = (draft.tubeMidM ?? 700) * 1.5;
      const dLat = (shiftM / 111000);
      out.push({
        kind: "location",
        label: `Shift ${wp.name} ~${(shiftM / 1000).toFixed(1)} km north to clear corridor`,
        deltaLat: dLat,
        deltaLng: 0,
        waypointId: wp.id,
      });
    }
  }

  // --- tube preset: when conflict is spatial and the corridor is tight, propose a tighter preset ---
  if (draft.cat === "UAS" && conflict.reason === "spatial" && draft.tubeMinM != null) {
    const cur = detectTubePreset(draft.tubeMinM ?? 0, draft.tubeMidM ?? 0, draft.tubeMaxM ?? 0);
    const tighter: Record<TubePreset, TubePreset | null> = {
      "extra-wide": "wide",
      "wide": "standard",
      "standard": "tight",
      "tight": null,
    };
    const pick = tighter[cur];
    if (pick) {
      out.push({
        kind: "tube-preset",
        label: `Tighten deconfliction to ${TUBE_PRESETS[pick].label}`,
        preset: pick,
      });
    }
  }

  return out.slice(0, 4);
}

/**
 * suggestedTubes — defaults seeded from the UAV's class.
 * Min ~ control radius (GPS / link drift), Mid ~ sensor footprint × 1.5,
 * Max ~ operational range envelope. Operator can override per task.
 */
export function suggestedTubes(assetClass?: string): { min: number; mid: number; max: number } {
  const k = (assetClass ?? "").toLowerCase();
  if (k.includes("micro") || k.includes("nano"))    return { min: 100, mid: 250,  max: 600  };
  if (k.includes("loitering"))                       return { min: 150, mid: 400,  max: 900  };
  if (k.includes("mini") || k.includes("class i"))   return { min: 200, mid: 500,  max: 1100 };
  if (k.includes("tactical") || k.includes("class ii")) return { min: 300, mid: 700, max: 1500 };
  if (k.includes("male"))                            return { min: 500, mid: 1200, max: 2400 };
  if (k.includes("hale"))                            return { min: 700, mid: 1600, max: 3200 };
  // sensible drone fallback
  return { min: 300, mid: 700, max: 1500 };
}

/* ---------- DECONFLICTION TUBE PRESETS ---------- */
export type TubePreset = "tight" | "standard" | "wide" | "extra-wide";

export const TUBE_PRESETS: Record<TubePreset, { min: number; mid: number; max: number; label: string }> = {
  "tight":      { min: 100,  mid: 200,  max: 500,   label: "Tight — 100 / 200 / 500 m" },
  "standard":   { min: 300,  mid: 700,  max: 1500,  label: "Standard — 300 / 700 / 1,500 m" },
  "wide":       { min: 500,  mid: 1200, max: 2400,  label: "Wide — 500 / 1,200 / 2,400 m" },
  "extra-wide": { min: 1000, mid: 2000, max: 4000,  label: "Extra wide — 1,000 / 2,000 / 4,000 m" },
};
export const TUBE_PRESET_KEYS: TubePreset[] = ["tight", "standard", "wide", "extra-wide"];

/** Find the preset that matches the current Min/Mid/Max values exactly, else closest by Min. */
export function detectTubePreset(min: number, mid: number, max: number): TubePreset {
  const exact = TUBE_PRESET_KEYS.find((k) => {
    const p = TUBE_PRESETS[k];
    return p.min === min && p.mid === mid && p.max === max;
  });
  if (exact) return exact;
  let best: TubePreset = "tight";
  let bestDelta = Infinity;
  for (const k of TUBE_PRESET_KEYS) {
    const delta = Math.abs(TUBE_PRESETS[k].min - min);
    if (delta < bestDelta) { bestDelta = delta; best = k; }
  }
  return best;
}

/** Derive a sensible RF control band for a UAS by class — used when seeding a new task. */
export function deriveControlBand(aircraftName: string): RFBand {
  const ua = uasAssets.find((a) => a.name === aircraftName);
  const cls = (ua?.assetClass ?? "").toLowerCase();
  if (cls.includes("loitering")) return "ISM 5.8 GHz";
  if (cls.includes("male") || cls.includes("hale")) return "C-band 5 GHz";
  return "ISM 2.4 GHz";
}

/* =========================================================================
   SATELLITE BASEMAP — actual tiles from ArcGIS World_Imagery
   Same provider used by the Map module. Zoom 9, 4×5 tile mosaic covering
   Jammu / Kashmir region around Nagrota.
   ========================================================================= */
const TILE_Z = 9;
const TILE_X_MIN = 360, TILE_X_MAX = 363; // 4 columns
const TILE_Y_MIN = 203, TILE_Y_MAX = 207; // 5 rows

function tileLng(x: number, z: number) { return (x / Math.pow(2, z)) * 360 - 180; }
function tileLat(y: number, z: number) {
  const n = Math.PI - (2 * Math.PI * y) / Math.pow(2, z);
  return (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
}
const TILE_BOUNDS = {
  minLng: tileLng(TILE_X_MIN, TILE_Z),
  maxLng: tileLng(TILE_X_MAX + 1, TILE_Z),
  maxLat: tileLat(TILE_Y_MIN, TILE_Z),
  minLat: tileLat(TILE_Y_MAX + 1, TILE_Z),
};
function mercatorY(lat: number) {
  const r = (lat * Math.PI) / 180;
  return Math.log(Math.tan(Math.PI / 4 + r / 2));
}
const MERC_Y_MIN = mercatorY(TILE_BOUNDS.maxLat);
const MERC_Y_MAX = mercatorY(TILE_BOUNDS.minLat);

/** lat/lng → 0..1 normalized (x, y) over the tile mosaic. */
function projectNorm(lat: number, lng: number) {
  const xN = (lng - TILE_BOUNDS.minLng) / (TILE_BOUNDS.maxLng - TILE_BOUNDS.minLng);
  const ymN = (mercatorY(lat) - MERC_Y_MIN) / (MERC_Y_MAX - MERC_Y_MIN);
  return { xN, yN: ymN };
}
/** Inverse: 0..1 normalized (x, y) → lat/lng. */
function unprojectNorm(xN: number, yN: number) {
  const lng = xN * (TILE_BOUNDS.maxLng - TILE_BOUNDS.minLng) + TILE_BOUNDS.minLng;
  const ym = yN * (MERC_Y_MAX - MERC_Y_MIN) + MERC_Y_MIN;
  const lat = (Math.atan(Math.sinh(ym)) * 180) / Math.PI;
  return { lat, lng };
}

function SatelliteTiles() {
  const cols = TILE_X_MAX - TILE_X_MIN + 1;
  const rows = TILE_Y_MAX - TILE_Y_MIN + 1;
  return (
    <div style={{
      position: "absolute", inset: 0,
      display: "grid",
      gridTemplateColumns: `repeat(${cols}, 1fr)`,
      gridTemplateRows: `repeat(${rows}, 1fr)`,
      pointerEvents: "none",
    }}>
      {Array.from({ length: cols * rows }).map((_, i) => {
        const r = Math.floor(i / cols);
        const c = i % cols;
        const x = TILE_X_MIN + c;
        const y = TILE_Y_MIN + r;
        return (
          <img key={i}
            src={`https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${TILE_Z}/${y}/${x}`}
            alt=""
            style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
            draggable={false}
          />
        );
      })}
    </div>
  );
}

/* =========================================================================
   PAGE
   ========================================================================= */
type TaskCategory = "UAS" | "CUAS";
type AnyTaskRow =
  | { cat: "UAS";  t: FlightTask }
  | { cat: "CUAS"; t: CUASTask };

export function TaskFlightPlannerPage() {
  const location = useLocation();
  const [uasTasks, setUasTasks]   = useState<FlightTask[]>(() => [...flightTasksSeed]);
  const [cuasTasksList, setCuasTasksList] = useState<CUASTask[]>(() => [...cuasTasksSeed]);
  const [search, setSearch] = useState("");
  const [stateFilter, setStateFilter] = useState<FlightTaskState | "All">("All");
  const [catFilter,   setCatFilter]   = useState<TaskCategory | "All">("All");
  const [opened, setOpened] = useState<AnyTaskRow | null>(null);
  const [creating, setCreating] = useState<TaskCategory | "UAS_QUICK" | null>(
    // Auto-open the Quick-Start drawer when navigated here from Tasks
    // → UAS view → "Start Now" CTA. `state.openQuickStart` is set on the
    // navigate() call.
    (location.state as { openQuickStart?: boolean } | null)?.openQuickStart ? "UAS_QUICK" : null,
  );

  // Build unified task rows
  const allRows: AnyTaskRow[] = useMemo(() => [
    ...uasTasks.map<AnyTaskRow>((t) => ({ cat: "UAS",  t })),
    ...cuasTasksList.map<AnyTaskRow>((t) => ({ cat: "CUAS", t })),
  ], [uasTasks, cuasTasksList]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allRows.filter((row) => {
      if (catFilter !== "All" && row.cat !== catFilter) return false;
      if (stateFilter !== "All" && row.t.state !== stateFilter) return false;
      if (!q) return true;
      const t = row.t;
      const aircraftOrAsset = row.cat === "UAS" ? (t as FlightTask).aircraft : (t as CUASTask).assetName;
      const callsign = row.cat === "UAS" ? (t as FlightTask).callsign : "";
      return (
        t.taskId.toLowerCase().includes(q) ||
        t.name.toLowerCase().includes(q) ||
        aircraftOrAsset.toLowerCase().includes(q) ||
        callsign.toLowerCase().includes(q)
      );
    });
  }, [allRows, catFilter, stateFilter, search]);

  const stateCounts: Record<FlightTaskState | "All", number> = {
    All:       allRows.length,
    Draft:     allRows.filter((r) => r.t.state === "Draft").length,
    Pending:   allRows.filter((r) => r.t.state === "Pending").length,
    Scheduled: allRows.filter((r) => r.t.state === "Scheduled").length,
    Active:    allRows.filter((r) => r.t.state === "Active").length,
    Completed: allRows.filter((r) => r.t.state === "Completed").length,
    Aborted:   allRows.filter((r) => r.t.state === "Aborted").length,
  };
  const catCounts: Record<TaskCategory | "All", number> = {
    All: allRows.length,
    UAS: uasTasks.length,
    CUAS: cuasTasksList.length,
  };

  function handleCreatedUas(task: FlightTask) {
    setUasTasks((prev) => [task, ...prev]);
    setCreating(null);
    setOpened({ cat: "UAS", t: task });
  }
  function handleCreatedCuas(task: CUASTask) {
    setCuasTasksList((prev) => [task, ...prev]);
    setCreating(null);
    setOpened({ cat: "CUAS", t: task });
  }
  function transitionRow(next: FlightTaskState) {
    if (!opened) return;
    if (opened.cat === "UAS") {
      setUasTasks((prev) => prev.map((t) => (t.id === opened.t.id ? { ...t, state: next } : t)));
      setOpened({ cat: "UAS", t: { ...opened.t, state: next } });
    } else {
      setCuasTasksList((prev) => prev.map((t) => (t.id === opened.t.id ? { ...t, state: next } : t)));
      setOpened({ cat: "CUAS", t: { ...opened.t, state: next } });
    }
  }

  return (
    <div
      style={{
        minHeight: "100%",
        height: "100%",
        backgroundColor: C.bg,
        fontFamily: FG,
        color: C.text,
        display: "flex",
        flexDirection: "row",
        overflow: "hidden",
      }}
    >
      <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", overflow: "auto" }}>
      {/* ---------- header ---------- */}
      <div
        style={{
          padding: "20px 24px",
          borderBottom: `1px solid ${C.border}`,
          backgroundColor: C.surface,
          position: "sticky", top: 0, zIndex: 5,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
          <div>
            <div style={{ fontSize: 12, color: C.textMuted, letterSpacing: 0.5, textTransform: "uppercase", fontWeight: 600 }}>
              Operations · Task Flight Planner
            </div>
            <div style={{ fontSize: 24, fontWeight: 700, marginTop: 4, color: C.text }}>
              Tasks <span style={{ color: C.textMuted, fontWeight: 500, fontSize: 16 }}>({stateCounts.All})</span>
            </div>
          </div>
          {/* UAS CTAs — Start Now (works) + Schedule (placeholder / dead) */}
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <button
              onClick={() => setCreating("UAS_QUICK")}
              style={{
                display: "inline-flex", alignItems: "center", gap: 8,
                padding: "8px 16px",
                backgroundColor: "var(--primary)",
                color: "var(--primary-foreground)",
                border: "none",
                borderRadius: "var(--radius-button)",
                fontSize: 14, fontWeight: 600, fontFamily: FG,
                cursor: "pointer",
              }}
              title="Launch a UAS task right now with just the basics"
            >
              <Zap size={14} /> Start now
            </button>
            <button
              disabled
              aria-disabled
              title="Scheduled flight plans — coming soon"
              style={{
                display: "inline-flex", alignItems: "center", gap: 8,
                padding: "8px 16px",
                backgroundColor: "#ffffff",
                color: "#98A2B3",
                border: "1px solid #E4E7EC",
                borderRadius: 2,
                fontSize: 14, fontWeight: 600, fontFamily: FG,
                cursor: "not-allowed",
                opacity: 0.85,
              }}
            >
              <CalendarClock size={14} /> Schedule
            </button>
          </div>
        </div>

        {/* filter row */}
        <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <div
            style={{
              display: "flex", alignItems: "center", gap: 8,
              padding: "8px 12px",
              backgroundColor: C.surfaceAlt,
              border: `1px solid ${C.border}`,
              borderRadius: 2,
              minWidth: 280,
            }}
          >
            <Search size={14} color={C.textMuted} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by ID, name, aircraft, callsign…"
              style={{
                flex: 1, border: "none", outline: "none", background: "transparent",
                fontFamily: FG, fontSize: 14, color: C.text,
              }}
            />
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {(["All", "UAS", "CUAS"] as const).map((c) => {
              const active = catFilter === c;
              const label = c === "All" ? "All types" : `${c} only`;
              return (
                <button key={c} onClick={() => setCatFilter(c)}
                  style={{
                    padding: "8px 12px",
                    backgroundColor: active ? C.primary : C.surface,
                    color: active ? "#ffffff" : C.text,
                    border: `1px solid ${active ? C.primary : C.border}`,
                    borderRadius: 2,
                    fontSize: 12, fontWeight: 600, fontFamily: FG, cursor: "pointer",
                  }}>
                  {label} <span style={{ opacity: 0.65, fontWeight: 500, marginLeft: 4 }}>{catCounts[c]}</span>
                </button>
              );
            })}
            <div style={{ width: 1, backgroundColor: C.border, margin: "0 4px" }} />
            {(["All", "Draft", "Pending", "Scheduled", "Active", "Completed", "Aborted"] as const).map((s) => {
              const active = stateFilter === s;
              return (
                <button
                  key={s}
                  onClick={() => setStateFilter(s)}
                  style={{
                    padding: "8px 12px",
                    backgroundColor: active ? C.text : C.surface,
                    color: active ? "#ffffff" : C.text,
                    border: `1px solid ${active ? C.text : C.border}`,
                    borderRadius: 2,
                    fontSize: 12, fontWeight: 600, fontFamily: FG,
                    cursor: "pointer",
                  }}
                >
                  {s} <span style={{ opacity: 0.65, fontWeight: 500, marginLeft: 4 }}>{stateCounts[s]}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* ---------- list ---------- */}
      <div style={{ padding: 24 }}>
        <TaskTable rows={filtered} onOpen={setOpened} />
      </div>

      </div>

      {/* ---------- read-only side panel ---------- */}
      {opened?.cat === "UAS" && (
        <TaskDetailSidePanel
          key={opened.t.id}
          task={opened.t}
          onClose={() => setOpened(null)}
          onTransition={transitionRow}
        />
      )}
      {opened?.cat === "CUAS" && (
        <CUASDetailSidePanel
          key={opened.t.id}
          task={opened.t}
          onClose={() => setOpened(null)}
          onTransition={transitionRow}
        />
      )}

      {/* ---------- create UAS task (full-screen overlay) ---------- */}
      {creating === "UAS" && (
        <CreateTaskWorkspace
          key="create-uas"
          existing={uasTasks}
          existingCuas={cuasTasksList}
          currentType="UAS"
          onTypeChange={setCreating}
          onClose={() => setCreating(null)}
          onCreate={handleCreatedUas}
        />
      )}

      {/* ---------- quick-start UAS task (right drawer) ---------- */}
      {creating === "UAS_QUICK" && (
        <QuickStartUasDrawer
          onClose={() => setCreating(null)}
          onCreate={handleCreatedUas}
        />
      )}

      {/* ---------- create CUAS task (full-screen overlay) ---------- */}
      {creating === "CUAS" && (
        <CreateCUASWorkspace
          key="create-cuas"
          existingUas={uasTasks}
          existingCuas={cuasTasksList}
          currentType="CUAS"
          onTypeChange={setCreating}
          onClose={() => setCreating(null)}
          onCreate={handleCreatedCuas}
        />
      )}
    </div>
  );
}

/* =========================================================================
   TABLE
   ========================================================================= */
const COL: Array<{ label: string; w: number | undefined }> = [
  { label: "Task Type", w: 84 },
  { label: "Task ID",   w: 96 },
  { label: "Task Name", w: undefined },
  { label: "Status",    w: 110 },
  { label: "Time",      w: 130 },
  { label: "Priority",  w: 88 },
  { label: "Operator",  w: 210 },
  { label: "",          w: 48 },
];

function TaskTable({ rows, onOpen }: { rows: AnyTaskRow[]; onOpen: (r: AnyTaskRow) => void }) {
  if (rows.length === 0) {
    return (
      <div
        style={{
          padding: 64, textAlign: "center",
          backgroundColor: C.surface, border: `1px dashed ${C.borderHi}`,
          borderRadius: 2, color: C.textMuted,
        }}
      >
        <Plane size={28} color={C.textDim} />
        <div style={{ fontSize: 14, marginTop: 8 }}>No tasks match the current filters.</div>
      </div>
    );
  }
  return (
    <div style={{
      width: 1110, maxWidth: "100%",
      backgroundColor: C.surface, border: `1px solid ${C.border}`, borderRadius: 2, overflow: "hidden",
    }}>
      <table style={{
        width: "100%", tableLayout: "fixed", borderCollapse: "collapse",
        fontFamily: FG, fontSize: 14,
      }}>
        <thead style={{ backgroundColor: "#F9FAFB" }}>
          <tr>
            {COL.map((c) => (
              <th
                key={c.label}
                style={{
                  textAlign: "left",
                  padding: "12px 16px",
                  fontSize: 12, fontWeight: 500, color: "#475467",
                  letterSpacing: 0.1,
                  width: c.w,
                  borderBottom: "1px solid #EAECF0",
                }}
              >
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => {
            const t = row.t;
            const isUas = row.cat === "UAS";
            const zebra = i % 2 === 1 ? "#F9FAFB" : "#FFFFFF";
            return (
              <tr
                key={t.id}
                onClick={() => onOpen(row)}
                style={{
                  cursor: "pointer",
                  backgroundColor: zebra,
                  borderBottom: i === rows.length - 1 ? "none" : "1px solid #EAECF0",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#F2F4F7")}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = zebra)}
              >
                {/* Task Type */}
                <td style={{ padding: "16px 16px" }}>
                  <span style={{
                    display: "inline-block",
                    padding: "4px 8px",
                    fontSize: 12, fontWeight: 500, letterSpacing: 0.2,
                    backgroundColor: "#FFFFFF", color: "#101828",
                    border: "1px solid #E4E7EC",
                    borderRadius: 3,
                    fontFamily: FG,
                  }}>
                    {isUas ? "UAS" : "CUAS"}
                  </span>
                </td>

                {/* Task ID */}
                <td style={{
                  padding: "16px 12px",
                  fontFamily: "ui-monospace, monospace",
                  fontSize: 12, fontWeight: 400, color: "#475467",
                  letterSpacing: 0.1,
                }}>
                  {t.taskId}
                </td>

                {/* Task Name */}
                <td style={{
                  padding: "16px 12px",
                  fontSize: 14, fontWeight: 400, color: "#101828",
                  fontFamily: FG,
                  overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                }}>
                  {t.name}
                </td>

                {/* Status */}
                <td style={{ padding: "16px 16px" }}>
                  <StatePill state={t.state} />
                </td>

                {/* Time */}
                <td style={{
                  padding: "16px 12px",
                  fontFamily: FG,
                  fontSize: 12, fontWeight: 400, color: "#101828",
                  fontVariantNumeric: "tabular-nums",
                }}>
                  {t.spawnTime} – {t.endTime}
                </td>

                {/* Priority — coloured pill */}
                <td style={{ padding: "16px 16px" }}>
                  <PriorityPill priority={t.priority} />
                </td>

                {/* Operator (assignee) */}
                <td style={{
                  padding: "16px 12px",
                  fontSize: 12, fontWeight: 400, color: "#101828", fontFamily: FG,
                  overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                }}>
                  {t.assignee}
                </td>

                {/* Chevron */}
                <td style={{ padding: "16px 16px", textAlign: "right" }}>
                  <ChevronRight size={16} color={C.textDim} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function StatePill({ state }: { state: FlightTaskState }) {
  return (
    <span
      style={{
        display: "inline-flex", alignItems: "center", gap: 8,
        padding: "4px 12px", borderRadius: 999,
        fontSize: 12, fontWeight: 600,
        backgroundColor: `${STATE_COLOR[state]}1a`,
        color: STATE_COLOR[state],
      }}
    >
      <span
        style={{
          width: 6, height: 6, borderRadius: "50%",
          backgroundColor: STATE_COLOR[state],
        }}
      />
      {state}
    </span>
  );
}

function PriorityPill({ priority }: { priority: TaskPriority }) {
  return (
    <span style={{
      display: "inline-block",
      padding: "4px 8px", borderRadius: 3,
      fontSize: 12, fontWeight: 600, letterSpacing: 0.3,
      backgroundColor: C.surface, color: C.text,
      border: `1px solid ${C.border}`, fontFamily: FG,
    }}>
      {priority}
    </span>
  );
}

function GeometryGlyph({ kind, active }: { kind: CUASGeometry; active: boolean }) {
  const stroke = active ? C.primary : C.textMuted;
  const fill   = active ? `${C.primary}25` : `${C.textMuted}18`;
  const cx = 16, cy = 18;
  return (
    <svg width={28} height={22} viewBox="0 0 32 22">
      {/* deployment dot */}
      <circle cx={cx} cy={cy} r={1.5} fill={stroke} />
      {kind === "Hemisphere" && (
        <path d={`M 4 ${cy} A 12 12 0 0 1 28 ${cy} Z`}
          fill={fill} stroke={stroke} strokeWidth={1} />
      )}
      {kind === "Omnidirectional" && (
        <>
          <ellipse cx={cx} cy={cy} rx={10} ry={3.5} fill={fill} stroke={stroke} strokeWidth={1} />
          <ellipse cx={cx} cy={cy} rx={6} ry={2} fill="none" stroke={stroke} strokeWidth={0.6} opacity={0.5} />
        </>
      )}
      {kind === "Sector" && (
        <path d={`M ${cx} ${cy} L 6 6 A 14 14 0 0 1 26 6 Z`}
          fill={fill} stroke={stroke} strokeWidth={1} />
      )}
      {kind === "Cone" && (
        <path d={`M ${cx} ${cy} L 10 4 L 22 4 Z`}
          fill={fill} stroke={stroke} strokeWidth={1} />
      )}
      {kind === "Beam" && (
        <path d={`M ${cx} ${cy} L 14 3 L 18 3 Z`}
          fill={fill} stroke={stroke} strokeWidth={1} />
      )}
    </svg>
  );
}

function initials(name: string): string {
  const parts = name.replace(/[·\.,]/g, " ").split(/\s+/).filter(Boolean);
  const letters = parts.slice(0, 2).map((p) => p[0]?.toUpperCase()).filter(Boolean);
  return letters.join("") || "?";
}

/* =========================================================================
   CREATE TASK WORKSPACE  —  side-panel form + interactive map
   ----------------------
   Layout: full-screen overlay
     · LEFT (380px)  CreateForm  — stacked form (no steps)
     · CENTER         BuildMap    — 2D / 3D map for placing waypoints + tube
   Stage machine:
     DRAFTING  → user is filling form / placing waypoints on map
     VERIFYING → submitted; airspace check is running
     ACCEPTED  → no critical conflicts; task published as Planned
     CONFLICTS → critical conflicts detected; user must edit and resubmit
   Jurisdiction is fixed: Nagrota, Kashmir.
   ========================================================================= */

const OPERATORS = [
  "Capt. R. Kapoor · 14 Sqn",
  "Maj. S. Iyer · 11 ISR Wing",
  "Cdr. P. Mehta · Strike Cell",
  "Lt. A. Saini · Airport Sec.",
  "Lt. K. Bose · Logistics",
  "Capt. M. Bhatt · 6 Sqn",
];
const BASES: { name: string; lat: number; lng: number; altFt: number }[] = [
  { name: "Awantipur",  lat: 34.040, lng: 74.733, altFt: 5331 },
  { name: "Srinagar",   lat: 33.987, lng: 74.774, altFt: 5429 },
  { name: "Udhampur",   lat: 32.927, lng: 75.131, altFt: 2090 },
  { name: "Jammu",      lat: 32.689, lng: 74.836, altFt: 1029 },
  { name: "Pathankot",  lat: 32.234, lng: 75.634, altFt: 1066 },
  { name: "Rajouri",    lat: 33.378, lng: 74.310, altFt: 3151 },
];

/** Nagrota / Kashmir region bounds — covers Jammu, Srinagar valley, Banihal, LoC. */
const NAGROTA_BOUNDS = {
  minLat: 32.0, maxLat: 34.7,
  minLng: 73.5, maxLng: 75.9,
};
const NAGROTA_CENTER = { lat: 32.745, lng: 74.876 };

type BuildStage = "DRAFTING" | "VERIFYING" | "ACCEPTED" | "CONFLICTS";
type PlaceMode = "Start" | "Waypoint" | "End" | null;
type MapView = "2D" | "3D";

interface BuildDraft {
  name: string;
  assignee: string;
  approver: string;
  kind: TaskKind;          // "Abhidha" — the mission objective category
  aircraft: string;        // UAS asset name (key into uasAssets)
  callsign: string;
  priority: TaskPriority;
  targetSiteId?: string;
  spawnDate: string;       // YYYY-MM-DD
  spawnTime: string;       // hh:mm
  endTime: string;
  objective: string;
  waypoints: Waypoint[];
  tubeMinM: number;
  tubeMidM: number;
  tubeMaxM: number;
  returnPathMode: ReturnPathMode;
  pausedWindows?: Array<{ startMin: number; endMin: number }>;
}

/* =========================================================================
   TASK DETAIL SIDE PANEL  —  read-only sibling
   Visual pattern matches the UAS catalogue panel exactly:
     · header with title, kind pill, ID · callsign · aircraft subtext, expand + close
     · stack of bordered cards, each with an uppercase strip header
     · rows inside each card: label-left muted, value-right semibold,
       horizontal divider between rows (last row has no border)
     · footer keeps the operational CTAs (state transitions · View on map)
   ========================================================================= */
function TaskDetailSidePanel({
  task, onClose, onTransition,
}: {
  task: FlightTask;
  onClose: () => void;
  onTransition: (next: FlightTaskState) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const totals = useMemo(() => routeTotals(task.waypoints), [task.waypoints]);

  // State-aware CTAs
  const transitions: Array<{ to: FlightTaskState; label: string; Icon: React.ComponentType<{ size?: number }>; danger?: boolean }> = [];
  if (task.state === "Draft")     transitions.push({ to: "Pending",   label: "Submit for approval", Icon: CheckSquare });
  if (task.state === "Pending")   transitions.push({ to: "Scheduled", label: "Approve",             Icon: CheckCircle2 });
  if (task.state === "Pending")   transitions.push({ to: "Aborted",   label: "Reject",              Icon: Ban, danger: true });
  if (task.state === "Scheduled") transitions.push({ to: "Active",    label: "Activate now",        Icon: Play });
  if (task.state === "Scheduled") transitions.push({ to: "Aborted",   label: "Cancel",              Icon: Ban, danger: true });
  if (task.state === "Active")    transitions.push({ to: "Completed", label: "Mark complete",       Icon: CheckCircle2 });
  if (task.state === "Active")    transitions.push({ to: "Aborted",   label: "Abort task",          Icon: Ban, danger: true });

  return (
    <div
      style={{
        flexShrink: 0,
        width: expanded ? "75vw" : 360,
        minWidth: 360,
        height: "100%",
        display: "flex",
        flexDirection: "column",
        backgroundColor: "var(--card)",
        borderLeft: "1px solid var(--border)",
        boxShadow: "var(--elevation-md)",
        transition: "width 220ms ease",
        fontFamily: FG,
      }}
    >
      {/* ── HEADER ── */}
      <div
        style={{
          flexShrink: 0,
          borderBottom: "1px solid var(--border)",
          display: "flex",
          alignItems: "flex-start",
          gap: "var(--space-2)",
          padding: "var(--space-5) var(--space-5) var(--space-4)",
        }}
      >
        <div
          style={{
            flex: "1 1 0%", minWidth: 0,
            display: "flex", flexDirection: "column", gap: "var(--space-2)",
          }}
        >
          <span
            style={{
              fontSize: "var(--text-title)", fontFamily: FG, fontWeight: 600,
              lineHeight: "28px", color: "var(--foreground)",
              wordBreak: "break-word",
            }}
          >
            {task.name}
          </span>
          <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)", flexWrap: "wrap" }}>
            <span
              style={{
                fontSize: "var(--text-xs)", fontFamily: FG, fontWeight: 500,
                padding: "4px 8px",
                borderRadius: "var(--radius)",
                backgroundColor: "var(--muted)",
                color: "var(--muted-foreground)",
                whiteSpace: "nowrap",
              }}
            >
              {task.kind}
            </span>
            <span
              style={{
                fontSize: "var(--text-xs)", fontFamily: FG, fontWeight: 400,
                color: "var(--muted-foreground)",
              }}
            >
              {task.taskId} · {task.callsign}{task.flightNumber} · {task.aircraft}
            </span>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 4, flexShrink: 0 }}>
          <button
            onClick={() => setExpanded((e) => !e)}
            title={expanded ? "Collapse" : "Expand"}
            style={{
              width: 32, height: 32, borderRadius: "var(--radius)",
              border: "none", background: "none", cursor: "pointer",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}
          >
            {expanded
              ? <Minimize2 style={{ width: 16, height: 16, color: "var(--muted-foreground)" }} />
              : <Maximize2 style={{ width: 16, height: 16, color: "var(--muted-foreground)" }} />
            }
          </button>
          <button
            onClick={onClose}
            title="Close"
            style={{
              width: 32, height: 32, borderRadius: "var(--radius)",
              border: "none", background: "none", cursor: "pointer",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}
          >
            <X style={{ width: 16, height: 16, color: "var(--muted-foreground)" }} />
          </button>
        </div>
      </div>

      {/* ── BODY ── */}
      <div
        style={{
          flex: 1, overflowY: "auto",
          padding: "var(--space-5)",
          display: "flex", flexDirection: "column", gap: "var(--space-4)",
        }}
      >
        {/* ── 1 · INFO (mirrors create form's Info section) ── */}
        <DetailSection label="Info">
          <DetailRow label="Task name"      value={task.name} />
          <DetailRow label="Task Objective" value={task.kind} />
          <DetailRow label="Assignee"       value={task.assignee} />
          <DetailRow label="Approver"       value={task.approver ?? "—"} />
          <DetailRow label="Callsign"       value={`${task.callsign}${task.flightNumber}`} />
          <DetailRow label="Priority"       value={task.priority} last />
        </DetailSection>

        {/* ── 2 · DATE & TIME ── */}
        <DetailSection label="Date &amp; time">
          <DetailRow label="Date"       value={task.spawnDate ?? "—"} />
          <DetailRow label="Start time" value={task.spawnTime} />
          <DetailRow label="End time"   value={task.endTime} />
          <DetailRow label="Total time" value={fmtMin(totals.totalMin)} last />
        </DetailSection>

        {/* ── 3 · ASSET ── */}
        {(() => {
          const ua = uasAssets.find((a) => a.name === task.aircraft);
          return (
            <DetailSection label="Asset">
              <DetailRow label="Asset ID"      value={ua?.assetId ?? "—"} />
              <DetailRow label="UAV"           value={task.aircraft} />
              <DetailRow label="Class"         value={ua?.assetClass ?? "—"} />
              <DetailRow label="Manufacturer"  value={ua?.manufacturer ?? "—"} />
              <DetailRow label="Deployment"    value={ua?.deployment ?? "—"} />
              <DetailRow label="Endurance"     value={ua ? `${ua.enduranceMin} min` : "—"} />
              <DetailRow label="Range"         value={ua ? `${(ua.rangeM / 1000).toFixed(0)} km` : "—"} />
              <DetailRow label="Ceiling"       value={ua ? `${ua.altitudeM.toLocaleString()} m` : "—"} />
              <DetailRow label="Sensors"       value={ua?.sensors ?? "—"} />
              <DetailRow last label="Control link" valueNode={
                <span style={{
                  padding: "4px 8px", backgroundColor: `${C.primary}15`,
                  border: `1px solid ${C.primary}40`, borderRadius: "var(--radius-tag)",
                  fontSize: 12, fontWeight: 700, color: C.primary, letterSpacing: 0.3,
                }}>{task.controlBand ?? deriveControlBand(task.aircraft)}</span>
              } />
            </DetailSection>
          );
        })()}

        {/* ── 4 · DESCRIPTION ── */}
        {task.objective && (
          <DetailSection label="Description">
            <DetailRow last label="Notes" valueNode={
              <span style={{ fontWeight: 400, lineHeight: "20px" }}>{task.objective}</span>
            } />
          </DetailSection>
        )}

        {/* ── 5 · FLIGHT PATH (summary) ── */}
        <DetailSection label="Flight path">
          <DetailRow label="Distance"  value={`${totals.nm.toFixed(0)} NM`} />
          <DetailRow label="Transit"   value={fmtMin(totals.transitMin)} />
          <DetailRow label="Hold"      value={fmtMin(totals.holdMin)} />
          <DetailRow label="Waypoints" value={String(task.waypoints.length)} last />
        </DetailSection>

        {/* ── 5b · WAYPOINTS (one edge-to-edge card per waypoint) ── */}
        {task.waypoints.map((w) => <WaypointCard key={w.id} w={w} />)}

        {/* ── 6 · RETURN PATH ── */}
        <DetailSection label="Return path">
          <DetailRow last label="Mode"
            value={task.returnPathMode === "custom" ? "Custom return path" : "Same as forward (auto-reverse)"} />
        </DetailSection>

        {/* ── 7 · DECONFLICTION (preset + values) ── */}
        <DetailSection label="Deconfliction">
          {(() => {
            const k = detectTubePreset(task.tubeMinM, task.tubeMidM, task.tubeMaxM);
            return <DetailRow label="Type" value={TUBE_PRESETS[k].label} />;
          })()}
          <DetailRow label="Min (no-fly)"    value={`${task.tubeMinM.toLocaleString()} m`} />
          <DetailRow label="Mid (caution)"   value={`${task.tubeMidM.toLocaleString()} m`} />
          <DetailRow label="Max (awareness)" value={`${task.tubeMaxM.toLocaleString()} m`} last />
        </DetailSection>

        {/* NOTES — operator-only field, kept for back-compat with seed data */}
        {task.notes && (
          <DetailSection label="Notes">
            <DetailRow last label="Operator notes" valueNode={
              <span style={{ fontWeight: 400, lineHeight: "20px",
                fontStyle: "italic", color: "var(--muted-foreground)" }}>
                {task.notes}
              </span>
            } />
          </DetailSection>
        )}
      </div>

      {/* ── FOOTER CTAs ── */}
      <div
        style={{
          flexShrink: 0,
          padding: "var(--space-4) var(--space-5)",
          borderTop: "1px solid var(--border)",
          backgroundColor: "var(--card)",
          display: "flex", flexDirection: "column", gap: 8,
        }}
      >
        {transitions.map((t) => (
          <button
            key={t.to}
            onClick={() => onTransition(t.to)}
            style={t.danger ? {
              ...baseBtn,
              padding: "8px 16px",
              backgroundColor: "var(--card)",
              border: `1px solid ${C.danger}`,
              color: C.danger,
              borderRadius: 2,
              fontSize: 12,
              justifyContent: "center", width: "100%",
            } : {
              ...primaryBtn,
              padding: "8px 16px",
              fontSize: 12,
              justifyContent: "center", width: "100%",
            }}>
            <t.Icon size={13} /> {t.label}
          </button>
        ))}

        <button onClick={() => { /* placeholder: focus map module on this task */ }}
          style={{ ...ghostBtn, width: "100%", justifyContent: "center", padding: "8px 12px" }}>
          <MapIconLucide size={13} /> View on map
        </button>
      </div>
    </div>
  );
}

/* DetailSection / DetailRow — visual match with the UAS catalogue panel. */
/**
 * TaskTypeSelect — UAS / CUAS pill switcher used inside both create workspaces'
 * side-panel header. Switching unmounts the current workspace and remounts the
 * other (parent owns the state), so per-type drafts reset on switch.
 */
function TaskTypeSelect({
  value, onChange,
}: { value: TaskCategory; onChange: (v: TaskCategory) => void }) {
  return (
    <div>
      <div style={{
        fontSize: 12, fontWeight: 700, color: C.textMuted,
        textTransform: "uppercase", letterSpacing: 0.5,
        fontFamily: FG, marginBottom: 8,
      }}>
        Task type
      </div>
      <div style={{ position: "relative" }}>
        <EdgeSelect
          value={value}
          onChange={(v) => { if ((v as TaskCategory) !== value) onChange(v as TaskCategory); }}
          options={[
            { label: "UAS Task — drone flight task", value: "UAS" },
            { label: "CUAS Task — counter-drone deployment", value: "CUAS" },
          ]}
        />
      </div>
    </div>
  );
}

function DetailSection({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div
      style={{
        flexShrink: 0,
        backgroundColor: "var(--card)",
        borderRadius: "var(--radius-card)",
        border: "1px solid var(--border)",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          padding: "12px 16px",
          borderBottom: "1px solid var(--border)",
          backgroundColor: "var(--secondary)",
        }}
      >
        <span
          style={{
            fontSize: 12, fontWeight: 600, letterSpacing: "0.08em",
            textTransform: "uppercase" as const,
            color: "var(--muted-foreground)", fontFamily: FG,
          }}
        >
          {label}
        </span>
      </div>
      <div>{children}</div>
    </div>
  );
}

function DetailRow({
  label, value, last, valueNode,
}: {
  label: string;
  value?: string;
  valueNode?: React.ReactNode;
  last?: boolean;
}) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "space-between",
        padding: "16px",
        borderBottom: last ? "none" : "1px solid var(--border)",
        gap: 12,
        minHeight: 56,
      }}
    >
      <span
        style={{
          fontSize: "var(--text-sm)", color: "var(--muted-foreground)",
          fontFamily: FG, flexShrink: 0, lineHeight: "22px",
          fontWeight: 400,
        }}
      >
        {label}
      </span>
      <span
        style={{
          fontSize: "var(--text-sm)", fontWeight: 600,
          color: "var(--foreground)", fontFamily: FG,
          textAlign: "right", lineHeight: "22px",
          flex: "1 1 0%", minWidth: 0,
          wordBreak: "break-word",
        }}
      >
        {valueNode ?? value}
      </span>
    </div>
  );
}

/* WaypointCard — edge-to-edge card with a strip header (kind icon + name)
   and compact label/value rows for every captured field. */
function WaypointCard({ w }: { w: Waypoint }) {
  const Icon = WP_ICON[w.kind];
  return (
    <div style={{
      flexShrink: 0,
      backgroundColor: "var(--card)",
      borderRadius: "var(--radius-card)",
      border: "1px solid var(--border)",
      overflow: "hidden",
    }}>
      <div style={{
        padding: "12px 16px",
        backgroundColor: "var(--secondary)",
        borderBottom: "1px solid var(--border)",
        display: "flex", alignItems: "center", gap: 8,
      }}>
        <Icon size={12} color="var(--primary)" />
        <span style={{
          fontSize: 12, fontWeight: 600, letterSpacing: "0.08em",
          textTransform: "uppercase",
          color: "var(--muted-foreground)", fontFamily: FG,
        }}>
          {WP_PREFIX[w.kind]}
        </span>
        <span style={{
          marginLeft: "auto",
          fontSize: 14, fontWeight: 600, color: "var(--foreground)",
          fontFamily: FG,
          whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
        }}>
          {w.name}
        </span>
      </div>
      <WaypointRow k="Lat / Lng"      v={`${w.lat.toFixed(3)}, ${w.lng.toFixed(3)}`} />
      <WaypointRow k="Altitude"       v={`${w.altFt.toLocaleString()} ft AGL`} />
      <WaypointRow k="Speed"          v={`${w.tasKt} kt`} />
      <WaypointRow k="Sphere radius"  v={`${(w.holdingRadiusM ?? 0).toLocaleString()} m`} />
      {w.kind === "Waypoint" && (
        <>
          <WaypointRow k="Loiter"          v={`${w.activityMin} min`} />
          <WaypointRow k="Holding reason"  v={w.holdingReason ?? "—"} />
        </>
      )}
      <WaypointRow k="Start time" v={w.eta    ?? "—"} />
      <WaypointRow k="End time"   v={w.etaEnd ?? "—"} last />
    </div>
  );
}

function WaypointRow({ k, v, last }: { k: string; v: string; last?: boolean }) {
  return (
    <div style={{
      display: "flex", justifyContent: "space-between", alignItems: "center",
      padding: "12px 16px",
      borderBottom: last ? "none" : "1px solid var(--border)",
      gap: 12,
      fontFamily: FG,
    }}>
      <span style={{
        fontSize: "var(--text-sm)",
        color: "var(--muted-foreground)",
        fontWeight: 400,
      }}>{k}</span>
      <span style={{
        fontSize: "var(--text-sm)",
        fontWeight: 600,
        color: "var(--foreground)",
        textAlign: "right",
        whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
        maxWidth: "60%",
      }}>{v}</span>
    </div>
  );
}

/* =========================================================================
   CREATE TASK WORKSPACE  —  full-screen overlay
   Background:   real ArcGIS satellite tiles (Nagrota / J&K)
   Right panel:  460px side panel housing the form + all map controls
   Phases:       BASIC (identity / profile / time)  →  PATH (waypoints + tubes)
   Stage:        DRAFTING → VERIFYING → ACCEPTED | CONFLICTS
   Header now also includes a TaskTypeSelect that lets the user flip to CUAS.
   ========================================================================= */
type CreatePhase = "BASIC" | "PATH" | "PREVIEW";

function CreateTaskWorkspace({
  existing, existingCuas,
  currentType, onTypeChange,
  onClose, onCreate,
}: {
  existing: FlightTask[];
  existingCuas: CUASTask[];
  currentType: TaskCategory;
  onTypeChange: (t: TaskCategory) => void;
  onClose: () => void;
  onCreate: (t: FlightTask) => void;
}) {
  const [phase, setPhase] = useState<CreatePhase>("BASIC");
  const [stage, setStage] = useState<BuildStage>("DRAFTING");
  const [placeMode, setPlaceMode] = useState<PlaceMode>(null);
  const [mapView, setMapView] = useState<MapView>("2D");
  const [selectedWpId, setSelectedWpId] = useState<string | null>(null);

  const [d, setD] = useState<BuildDraft>(() => ({
    name: "",
    assignee: OPERATORS[0],
    approver: OPERATORS[1] ?? OPERATORS[0],
    kind: "Patrol",
    aircraft: uasAssets[0]?.name ?? "Switch UAV",
    callsign: "Enfield",
    priority: "Medium",
    targetSiteId: undefined,
    spawnDate: new Date().toISOString().slice(0, 10),
    spawnTime: "12:00",
    endTime: "13:30",
    objective: "",
    waypoints: [],
    tubeMinM: 100, tubeMidM: 200, tubeMaxM: 500,   // operator-friendly defaults
    returnPathMode: "mirrored",
  }));

  const [conflicts, setConflicts] = useState<AirspaceConflict[]>([]);
  const criticalCount = conflicts.filter((c) => c.severity === "Critical").length;
  const cautionCount  = conflicts.filter((c) => c.severity === "Caution").length;

  // Live conflict scan — shown in preview panel before submit
  const previewConflicts = useMemo(() =>
    findConflicts({
      cat: "UAS",
      spawnTime: d.spawnTime, endTime: d.endTime,
      waypoints: d.waypoints,
      tubeMinM: d.tubeMinM, tubeMidM: d.tubeMidM, tubeMaxM: d.tubeMaxM,
      controlBand: deriveControlBand(d.aircraft),
      pausedWindows: d.pausedWindows,
    }, existing, existingCuas),
    [d.spawnTime, d.endTime, d.waypoints, d.tubeMinM, d.tubeMidM, d.tubeMaxM, d.aircraft, d.pausedWindows] // eslint-disable-line
  );

  function patch(p: Partial<BuildDraft>) { setD((prev) => ({ ...prev, ...p })); }

  function handleMapPick(lat: number, lng: number) {
    if (!placeMode || phase !== "PATH") return;
    const isEnd  = placeMode === "End" || placeMode === "Start";
    const altFtDefault = isEnd ? 1500 : 8000;
    const newWp: Waypoint = {
      id: newId(),
      kind: placeMode,
      name: placeMode === "Waypoint"
        ? String(d.waypoints.filter((w) => w.kind === "Waypoint").length + 1)
        : placeMode === "Start" ? "Start" : "End",
      lat, lng,
      altFt: altFtDefault,
      agl: true,                       // altitude is always AGL now
      tasKt: isEnd ? 80 : 120,
      etaLocked: placeMode === "Start",
      eta: placeMode === "Start" ? `${d.spawnTime}:00` : undefined,
      activityMin: 0,
      freqMHz: 121.5,
      holdingRadiusM: placeMode === "Waypoint" ? 400 : 250,
      holdingTimeMin: 0,
    };
    setD((prev) => {
      let next = [...prev.waypoints];
      if (placeMode === "Start") {
        next = next.filter((w) => w.kind !== "Start");
        next = [newWp, ...next];
      } else if (placeMode === "End") {
        next = next.filter((w) => w.kind !== "End");
        next.push(newWp);
      } else {
        // Waypoint inserted before End if End exists, else appended
        const endIdx = next.findIndex((w) => w.kind === "End");
        if (endIdx < 0) next.push(newWp);
        else next.splice(endIdx, 0, newWp);
      }
      return { ...prev, waypoints: next };
    });
    setSelectedWpId(newWp.id);
    if (placeMode !== "Waypoint") setPlaceMode(null);
  }

  function updateWp(id: string, p: Partial<Waypoint>) {
    setD((prev) => ({ ...prev, waypoints: prev.waypoints.map((w) => (w.id === id ? { ...w, ...p } : w)) }));
  }
  function removeWp(id: string) {
    setD((prev) => ({ ...prev, waypoints: prev.waypoints.filter((w) => w.id !== id) }));
    if (selectedWpId === id) setSelectedWpId(null);
  }

  function basicMissing(): string | null {
    if (!d.name.trim()) return "Task name is required";
    if (!d.assignee.trim()) return "Assignee is required";
    if (timeToMin(d.endTime) <= timeToMin(d.spawnTime)) return "End time must be after spawn time";
    return null;
  }
  function pathMissing(): string | null {
    if (!d.waypoints.find((w) => w.kind === "Start")) return "Click the map to set the start point";
    if (d.waypoints.filter((w) => w.kind === "Waypoint").length === 0) return "Add at least one waypoint";
    if (!d.waypoints.find((w) => w.kind === "End")) return "Click the map to set the end point";
    return null;
  }
  const phase1Issue = basicMissing();
  const phase2Issue = pathMissing();

  function submit() {
    if (phase2Issue) return;
    setStage("VERIFYING");
    setTimeout(() => {
      const cs = findConflicts({
        cat: "UAS",
        spawnTime: d.spawnTime, endTime: d.endTime,
        waypoints: d.waypoints,
        tubeMinM: d.tubeMinM, tubeMidM: d.tubeMidM, tubeMaxM: d.tubeMaxM,
        controlBand: deriveControlBand(d.aircraft),
      }, existing, existingCuas);
      setConflicts(cs);
      const hasCritical = cs.some((c) => c.severity === "Critical");
      setStage(hasCritical ? "CONFLICTS" : "ACCEPTED");
      if (!hasCritical) {
        setTimeout(() => publish(cs.some((c) => c.severity === "Caution")), 1000);
      }
    }, 1400);
  }
  function publish(saveAsDraft: boolean) {
    const ua = uasAssets.find((a) => a.name === d.aircraft);
    const task: FlightTask = {
      id: `FT_${Math.random().toString(36).slice(2, 8)}`,
      taskId: `FT-${1100 + Math.floor(Math.random() * 900)}`,
      name: d.name.trim(),
      side: "BLUE",
      country: "IND",
      kind: d.kind,
      aircraft: d.aircraft,
      callsign: d.callsign, flightNumber: 1,
      package: "Nagrota Wing",
      isPackageLeader: true, isMissionCommander: false,
      msn: String(18000 + Math.floor(Math.random() * 1000)),
      payloadPreset: ua?.sensors,            // surfaced from the catalogue, not user-edited
      targetSiteId: d.targetSiteId,
      controlBand: deriveControlBand(d.aircraft),
      config: defaultConfig(""),
      waypoints: d.waypoints,
      state: saveAsDraft ? "Draft" : "Pending",
      createdAt: new Date().toISOString(),
      assignee: d.assignee,
      approver: d.approver,
      priority: d.priority,
      spawnDate: d.spawnDate,
      spawnTime: d.spawnTime, endTime: d.endTime,
      objective: d.objective.trim() || undefined,
      returnPathMode: d.returnPathMode,
      tubeMinM: d.tubeMinM, tubeMidM: d.tubeMidM, tubeMaxM: d.tubeMaxM,
      blockedFrom: d.spawnTime, blockedUntil: d.endTime,
    };
    onCreate(task);
  }

  return (
    <div role="dialog" aria-modal="true" style={{
      position: "fixed", inset: 0, zIndex: 50,
      backgroundColor: "#0b1020",
      fontFamily: FG, color: C.text,
      overflow: "hidden",
    }}>
      <BuildMap
        waypoints={d.waypoints}
        tubeMinM={d.tubeMinM} tubeMidM={d.tubeMidM} tubeMaxM={d.tubeMaxM}
        placeMode={phase === "PATH" ? placeMode : null}
        mapView={mapView}
        setMapView={setMapView}
        onMapPick={handleMapPick}
        selectedWpId={selectedWpId}
        onSelectWp={setSelectedWpId}
        onUpdateWp={updateWp}
        existing={existing}
        rightPanelW={460}
      />

      <aside style={{
        position: "absolute", top: 0, right: 0, bottom: 0,
        width: 460,
        backgroundColor: C.surface,
        borderLeft: `1px solid ${C.border}`,
        boxShadow: "-12px 0 30px rgba(0,0,0,0.25)",
        display: "flex", flexDirection: "column",
        fontFamily: FG, color: C.text,
        zIndex: 2,
      }}>
        <div style={{ padding: "16px 16px", borderBottom: `1px solid ${C.border}`, flexShrink: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
            <button onClick={onClose} aria-label="Close" style={{
              width: 28, height: 28,
              display: "flex", alignItems: "center", justifyContent: "center",
              border: `1px solid ${C.border}`, backgroundColor: C.surface,
              borderRadius: 2, cursor: "pointer",
            }}>
              <X size={14} />
            </button>
            <div>
              <div style={{ fontSize: 12, color: C.textMuted, fontWeight: 600,
                textTransform: "uppercase", letterSpacing: 0.5, fontFamily: FG }}>
                <MapPin size={10} style={{ display: "inline", verticalAlign: "-1px", marginRight: 4 }} />
                Nagrota, Kashmir
              </div>
              <div style={{ fontSize: 16, fontWeight: 700, color: C.text }}>New Task</div>
            </div>
            <div style={{ flex: 1 }} />
            <StageChip stage={stage} criticalCount={criticalCount} cautionCount={cautionCount} />
          </div>
          <TaskTypeSelect value={currentType} onChange={onTypeChange} />
          <div style={{ height: 12 }} />
          <PhaseTrack phase={phase} />
        </div>

        <div style={{ flex: 1, overflow: "auto" }}>
          {phase === "BASIC" && <BasicForm d={d} patch={patch} />}
          {phase === "PATH"  && (
            <PathPanel
              d={d} patch={patch}
              waypoints={d.waypoints}
              selectedWpId={selectedWpId}
              setSelectedWpId={setSelectedWpId}
              updateWp={updateWp}
              removeWp={removeWp}
              placeMode={placeMode}
              setPlaceMode={setPlaceMode}
            />
          )}
          {phase === "PREVIEW" && (
            <UASPreview
              d={d}
              conflicts={previewConflicts}
              getMitigations={(c) => suggestMitigations(c, {
                cat: "UAS",
                spawnTime: d.spawnTime, endTime: d.endTime,
                waypoints: d.waypoints,
                tubeMinM: d.tubeMinM, tubeMidM: d.tubeMidM, tubeMaxM: d.tubeMaxM,
                controlBand: deriveControlBand(d.aircraft),
              }, existing, existingCuas)}
              onApplyMitigation={(m) => {
                if (m.kind === "time") patch({ spawnTime: fmtClock(timeToMin(d.spawnTime) + m.deltaMin), endTime: fmtClock(timeToMin(d.endTime) + m.deltaMin) });
              }}
              onAcceptPartial={(s, e) =>
                patch({ pausedWindows: [...(d.pausedWindows ?? []), { startMin: s, endMin: e }] })
              }
              onEdit={() => setPhase("PATH")}
            />
          )}
        </div>

        <div style={{
          padding: "12px 16px",
          borderTop: `1px solid ${C.border}`,
          backgroundColor: C.surfaceAlt,
          flexShrink: 0,
        }}>
          {phase === "BASIC" && (
            <>
              <div style={{ fontSize: 12, color: phase1Issue ? C.warning : C.textMuted, marginBottom: 8, fontFamily: FG }}>
                {phase1Issue ?? "All set. Continue to draw the flight path on the map."}
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button onClick={onClose} style={{ ...ghostBtn, flex: 1, justifyContent: "center" }}>Cancel</button>
                <button
                  disabled={!!phase1Issue}
                  onClick={() => setPhase("PATH")}
                  style={{
                    ...primaryBtn, flex: 2,
                    opacity: phase1Issue ? 0.5 : 1,
                    cursor: phase1Issue ? "not-allowed" : "pointer",
                    justifyContent: "center",
                  }}
                >
                  Continue to flight path
                  <ArrowRight size={13} style={{ marginLeft: 4 }} />
                </button>
              </div>
            </>
          )}
          {phase === "PATH" && (
            <>
              <div style={{ fontSize: 12, color: phase2Issue ? C.warning : C.success, marginBottom: 8, fontFamily: FG }}>
                {phase2Issue ?? "All set. Continue to preview before submitting."}
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button onClick={() => setPhase("BASIC")} style={{ ...ghostBtn, flex: 1, justifyContent: "center" }}>
                  <ArrowLeft size={13} style={{ marginRight: 4 }} /> Back
                </button>
                <button
                  disabled={!!phase2Issue}
                  onClick={() => setPhase("PREVIEW")}
                  style={{
                    ...primaryBtn, flex: 2,
                    opacity: phase2Issue ? 0.5 : 1,
                    cursor: phase2Issue ? "not-allowed" : "pointer",
                    justifyContent: "center",
                  }}>
                  Continue to preview
                  <ArrowRight size={13} style={{ marginLeft: 4 }} />
                </button>
              </div>
            </>
          )}
          {phase === "PREVIEW" && (
            <>
              <div style={{ fontSize: 12, color: C.textMuted, marginBottom: 8, fontFamily: FG }}>
                Review everything below, then submit for airspace verification.
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button onClick={() => setPhase("PATH")} style={{ ...ghostBtn, flex: 1, justifyContent: "center" }}>
                  <ArrowLeft size={13} style={{ marginRight: 4 }} /> Back to path
                </button>
                <button
                  disabled={stage !== "DRAFTING"}
                  onClick={submit}
                  style={{
                    ...primaryBtn, flex: 2,
                    opacity: stage !== "DRAFTING" ? 0.5 : 1,
                    cursor: stage !== "DRAFTING" ? "not-allowed" : "pointer",
                    justifyContent: "center",
                  }}>
                  <ShieldCheck size={13} style={{ marginRight: 4 }} />
                  Submit for verification
                </button>
              </div>
            </>
          )}
        </div>
      </aside>

      {stage !== "DRAFTING" && (
        <VerifyOverlay
          stage={stage}
          conflicts={conflicts}
          onEdit={() => setStage("DRAFTING")}
          onForceDraft={() => publish(true)}
          getMitigations={(c) => suggestMitigations(c, {
            cat: "UAS",
            spawnTime: d.spawnTime, endTime: d.endTime,
            waypoints: d.waypoints,
            tubeMinM: d.tubeMinM, tubeMidM: d.tubeMidM, tubeMaxM: d.tubeMaxM,
            controlBand: deriveControlBand(d.aircraft),
          }, existing, existingCuas)}
          onApplyMitigation={(m) => {
            if (m.kind === "time") {
              const newStart = fmtClock(timeToMin(d.spawnTime) + m.deltaMin);
              const newEnd   = fmtClock(timeToMin(d.endTime)   + m.deltaMin);
              patch({ spawnTime: newStart, endTime: newEnd });
            } else if (m.kind === "location" && m.waypointId) {
              setD((prev) => ({
                ...prev,
                waypoints: prev.waypoints.map((w) =>
                  w.id === m.waypointId
                    ? { ...w, lat: w.lat + m.deltaLat, lng: w.lng + m.deltaLng }
                    : w),
              }));
            } else if (m.kind === "tube-preset") {
              const p = TUBE_PRESETS[m.preset];
              patch({ tubeMinM: p.min, tubeMidM: p.mid, tubeMaxM: p.max });
            }
            // (frequency mitigations on UAS would change aircraft. Submit-time band is derived.)
            setStage("DRAFTING");
          }}
        />
      )}
    </div>
  );
}

function PhaseTrack({ phase }: { phase: CreatePhase }) {
  const items = [
    { key: "BASIC",   label: "Basic info" },
    { key: "PATH",    label: "Flight path" },
    { key: "PREVIEW", label: "Preview" },
  ] as const;
  return (
    <div style={{ marginTop: 12, display: "flex", alignItems: "center", gap: 8 }}>
      {items.map((it, i) => {
        const idx = items.findIndex((x) => x.key === phase);
        const done = i < idx;
        const active = i === idx;
        const color = active ? C.primary : done ? C.success : C.textDim;
        return (
          <React.Fragment key={it.key}>
            <div style={{
              flex: 1, padding: "8px 12px", borderRadius: 2,
              backgroundColor: active ? `${C.primary}10` : done ? `${C.success}10` : C.surfaceAlt,
              border: `1px solid ${active ? C.primary : done ? C.success : C.border}`,
              display: "flex", alignItems: "center", gap: 8,
              fontSize: 12, fontWeight: 600, color, fontFamily: FG,
            }}>
              <div style={{
                width: 18, height: 18, borderRadius: "50%",
                backgroundColor: done ? C.success : active ? C.primary : "#ffffff",
                color: done || active ? "#ffffff" : C.textMuted,
                border: done || active ? "none" : `1px solid ${C.border}`,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 12, fontWeight: 700, fontFamily: FG,
              }}>
                {done ? <CheckCircle2 size={10} /> : i + 1}
              </div>
              {it.label}
            </div>
            {i < items.length - 1 && <div style={{ width: 12, height: 1, backgroundColor: C.border }} />}
          </React.Fragment>
        );
      })}
    </div>
  );
}

function StageChip({ stage, criticalCount, cautionCount }: {
  stage: BuildStage; criticalCount: number; cautionCount: number;
}) {
  const cfg = stageStyle(stage);
  let label = cfg.label;
  if (stage === "CONFLICTS") label = `${criticalCount} Critical · ${cautionCount} Caution`;
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 4,
      padding: "4px 12px", borderRadius: 999,
      backgroundColor: `${cfg.color}1a`, color: cfg.color,
      fontSize: 12, fontWeight: 700,
      border: `1px solid ${cfg.color}55`,
      fontFamily: FG,
    }}>
      {cfg.icon} {label}
    </div>
  );
}
function stageStyle(s: BuildStage) {
  if (s === "DRAFTING")  return { color: C.primary, icon: <Pencil size={11} />,         label: "Drafting" };
  if (s === "VERIFYING") return { color: C.warning, icon: <ShieldCheck size={11} />,    label: "Verifying…" };
  if (s === "ACCEPTED")  return { color: C.success, icon: <CheckCircle2 size={11} />,   label: "Accepted" };
  return                       { color: C.danger,  icon: <AlertCircle size={11} />,    label: "Conflicts" };
}

/* =========================================================================
   PHASE 1 — BASIC INFO FORM
   ========================================================================= */
function BasicForm({
  d, patch,
}: { d: BuildDraft; patch: (p: Partial<BuildDraft>) => void }) {
  const selectedAsset = uasAssets.find((a) => a.name === d.aircraft);
  const aircraftOptions = uasAssets.map((a) => `${a.assetId} · ${a.name} · ${a.assetClass}`);
  const aircraftValue = selectedAsset
    ? `${selectedAsset.assetId} · ${selectedAsset.name} · ${selectedAsset.assetClass}`
    : aircraftOptions[0];
  function setAircraft(v: string) {
    const match = uasAssets.find((a) => v.startsWith(`${a.assetId} · `));
    if (match) {
      const sug = suggestedTubes(match.assetClass);
      patch({ aircraft: match.name, tubeMinM: sug.min, tubeMidM: sug.mid, tubeMaxM: sug.max });
    }
  }

  return (
    <div>
      {/* ── 1 · INFO ── */}
      <FormSection title="Info">
        <FormField label="Task name *">
          <Input value={d.name} onChange={(v) => patch({ name: v })}
            placeholder="e.g. Sector 4 Patrol — Hari Parbat" />
        </FormField>
        <FormField label="Task Objective *">
          <Select value={d.kind} onChange={(v) => patch({ kind: v as TaskKind })} options={TASK_KINDS} />
        </FormField>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <FormField label="Assignee *">
            <Select value={d.assignee} onChange={(v) => patch({ assignee: v })} options={OPERATORS} />
          </FormField>
          <FormField label="Approver">
            <Select value={d.approver} onChange={(v) => patch({ approver: v })} options={OPERATORS} />
          </FormField>
        </div>
        <FormField label="Callsign">
          <Input value={d.callsign} onChange={(v) => patch({ callsign: v })}
            placeholder="e.g. Enfield, Falcon, Sentry" />
        </FormField>
        <FormField label="Priority">
          <Select value={d.priority}
            onChange={(v) => patch({ priority: v as TaskPriority })}
            options={["Low", "Medium", "High", "Critical"]} />
        </FormField>
      </FormSection>

      {/* ── 2 · DATE & TIME ── */}
      <FormSection title="Date &amp; time">
        <FormField label="Date">
          <Input type="date" value={d.spawnDate} onChange={(v) => patch({ spawnDate: v })} />
        </FormField>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <FormField label="Start time"><Input value={d.spawnTime} onChange={(v) => patch({ spawnTime: v })} placeholder="hh:mm" /></FormField>
          <FormField label="End time"><Input value={d.endTime} onChange={(v) => patch({ endTime: v })} placeholder="hh:mm" /></FormField>
        </div>
      </FormSection>

      {/* ── 3 · ASSET (from UAS catalogue) ── */}
      <FormSection title="Asset">
        <FormField label="UAV *">
          <Select value={aircraftValue} onChange={setAircraft} options={aircraftOptions} />
        </FormField>
      </FormSection>

      {/* ── 4 · DESCRIPTION ── */}
      <FormSection title="Description">
        <Textarea value={d.objective} onChange={(v) => patch({ objective: v })}
          placeholder="What does success look like? Notes for the approver." rows={4} />
      </FormSection>
    </div>
  );
}

/* =========================================================================
   CONFLICT PREVIEW BANNER — simple: one card per conflict, time CTA primary
   ========================================================================= */
function ConflictPreviewBanner({
  conflicts,
  getMitigations,
  onApplyMitigation,
  onEdit,
  draftStartMin,
  draftEndMin,
  onAcceptPartial,
  pausedWindows = [],
}: {
  conflicts: AirspaceConflict[];
  getMitigations: (c: AirspaceConflict) => Mitigation[];
  onApplyMitigation: (m: Mitigation) => void;
  onEdit?: () => void;
  draftStartMin?: number;
  draftEndMin?: number;
  onAcceptPartial?: (startMin: number, endMin: number) => void;
  pausedWindows?: Array<{ startMin: number; endMin: number }>;
}) {
  if (conflicts.length === 0) {
    return (
      <div style={{
        display: "flex", alignItems: "center", gap: 12,
        padding: "12px 16px",
        backgroundColor: `${C.success}0d`,
        border: `1px solid ${C.success}40`,
        borderRadius: 2,
      }}>
        <CheckCircle2 size={15} color={C.success} style={{ flexShrink: 0 }} />
        <div>
          <div style={{ fontSize: 12, fontWeight: 700, color: C.success, fontFamily: FG }}>No conflicts</div>
          <div style={{ fontSize: 12, color: C.textMuted, fontFamily: FG }}>Clear to submit.</div>
        </div>
      </div>
    );
  }

  const hasCritical = conflicts.some((c) => c.severity === "Critical");

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      {/* summary header */}
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        {hasCritical
          ? <AlertCircle size={13} color={C.danger} />
          : <AlertTriangle size={13} color={C.warning} />}
        <span style={{ fontSize: 12, fontWeight: 700, color: hasCritical ? C.danger : C.warning, fontFamily: FG }}>
          {hasCritical ? "Conflicts detected — resolve before submitting" : "Cautions — review before submitting"}
        </span>
      </div>

      {conflicts.map((c, i) => {
        const mitigations = getMitigations(c);
        const timeFix = mitigations.find((m) => m.kind === "time") as Extract<Mitigation, { kind: "time" }> | undefined;
        const sevColor = c.severity === "Critical" ? C.danger : c.severity === "Caution" ? C.warning : C.textMuted;
        const reasonLabel: Record<ConflictReason, string> = {
          "spatial": "Airspace proximity", "frequency": "Frequency overlap",
          "friendly-jam": "Friendly-fire jam", "sector-overlap": "Coverage overlap",
        };

        // Partial-conflict detection: conflict only covers a sub-window of the draft
        const dStart = draftStartMin ?? c.overlapStart;
        const dEnd   = draftEndMin   ?? c.overlapEnd;
        const isPartial =
          draftStartMin != null && draftEndMin != null &&
          (c.overlapStart > dStart + 1 || c.overlapEnd < dEnd - 1) &&
          (c.overlapEnd - c.overlapStart) < (dEnd - dStart);

        if (isPartial && onAcceptPartial) {
          // ───── PARTIAL APPROVAL CARD ─────
          const totalMin    = dEnd - dStart;
          const blockedMin  = c.overlapEnd - c.overlapStart;
          const approvedMin = totalMin - blockedMin;
          const beforeMin   = c.overlapStart - dStart;
          const afterMin    = dEnd - c.overlapEnd;
          const fmtDur = (m: number) => `${Math.floor(m / 60)}h${m % 60 > 0 ? ` ${m % 60}m` : ""}`;

          return (
            <div key={i} style={{
              border: `1px solid ${C.warning}50`,
              borderRadius: 2, overflow: "hidden",
              backgroundColor: C.surface,
            }}>
              {/* header */}
              <div style={{ padding: "12px 16px", borderBottom: `1px solid ${C.border}` }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                  <span style={{
                    padding: "4px 8px", borderRadius: 3, fontSize: 12, fontWeight: 700,
                    backgroundColor: `${C.warning}18`, color: C.warning, fontFamily: FG,
                    letterSpacing: 0.4,
                  }}>PARTIAL</span>
                  <span style={{ fontSize: 12, fontWeight: 700, color: C.text, fontFamily: FG }}>{c.other.name}</span>
                  <span style={{ fontSize: 12, color: C.textDim, fontFamily: FG }}>{c.other.taskId}</span>
                </div>
                <div style={{ fontSize: 12, color: C.textMuted, fontFamily: FG }}>
                  {reasonLabel[c.reason]} blocks{" "}
                  <strong style={{ color: C.text }}>
                    {fmtClock(c.overlapStart)} – {fmtClock(c.overlapEnd)}
                  </strong>
                  {" "}of your {fmtDur(totalMin)} window
                </div>
              </div>

              {/* visual timeline */}
              <div style={{ padding: "12px 16px 8px" }}>
                <div style={{
                  display: "flex", height: 22, borderRadius: 3, overflow: "hidden",
                  border: `1px solid ${C.border}`,
                }}>
                  <div style={{
                    flex: beforeMin,
                    backgroundColor: `${C.success}25`,
                    borderRight: `1px dashed ${C.warning}`,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 12, fontWeight: 700, color: C.success,
                    fontFamily: FG, letterSpacing: 0.3,
                  }}>
                    {beforeMin >= 60 ? `ACTIVE · ${fmtDur(beforeMin)}` : ""}
                  </div>
                  <div style={{
                    flex: blockedMin,
                    backgroundColor: `${C.warning}30`,
                    backgroundImage: `repeating-linear-gradient(135deg, ${C.warning}40 0 6px, transparent 6px 12px)`,
                    borderRight: afterMin > 0 ? `1px dashed ${C.warning}` : "none",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 12, fontWeight: 700, color: C.warning,
                    fontFamily: FG, letterSpacing: 0.3,
                  }}>
                    {blockedMin >= 60 ? `PAUSED · ${fmtDur(blockedMin)}` : "PAUSED"}
                  </div>
                  {afterMin > 0 && (
                    <div style={{
                      flex: afterMin,
                      backgroundColor: `${C.success}25`,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: 12, fontWeight: 700, color: C.success,
                      fontFamily: FG, letterSpacing: 0.3,
                    }}>
                      {afterMin >= 60 ? `ACTIVE · ${fmtDur(afterMin)}` : ""}
                    </div>
                  )}
                </div>
                {/* time labels under the strip */}
                <div style={{
                  display: "flex", marginTop: 4,
                  fontSize: 12, color: C.textMuted, fontFamily: FG,
                  fontVariantNumeric: "tabular-nums",
                }}>
                  <span>{fmtClock(dStart)}</span>
                  <div style={{ flex: beforeMin }} />
                  <span>{fmtClock(c.overlapStart)}</span>
                  <div style={{ flex: blockedMin }} />
                  <span>{fmtClock(c.overlapEnd)}</span>
                  {afterMin > 0 && <div style={{ flex: afterMin }} />}
                  {afterMin > 0 && <span>{fmtClock(dEnd)}</span>}
                </div>
                {/* summary */}
                <div style={{
                  marginTop: 12,
                  display: "flex", alignItems: "center", gap: 16,
                  fontSize: 12, fontFamily: FG,
                }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                    <span style={{ width: 8, height: 8, borderRadius: 2, backgroundColor: C.success }} />
                    <span style={{ color: C.textMuted }}>Active</span>
                    <strong style={{ color: C.text }}>{fmtDur(approvedMin)}</strong>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                    <span style={{ width: 8, height: 8, borderRadius: 2, backgroundColor: C.warning }} />
                    <span style={{ color: C.textMuted }}>Paused</span>
                    <strong style={{ color: C.text }}>{fmtDur(blockedMin)}</strong>
                  </div>
                  {c.bandsOverlap && c.bandsOverlap.length > 0 && (
                    <div style={{ marginLeft: "auto", color: C.textMuted, fontSize: 12 }}>
                      <Radio size={9} style={{ display: "inline", marginRight: 4, color: C.warning }} />
                      {c.bandsOverlap.join(", ")}
                    </div>
                  )}
                </div>
              </div>

              {/* actions */}
              <div style={{ display: "flex", gap: 8, padding: "8px 16px", backgroundColor: C.surfaceAlt }}>
                <button
                  onClick={() => onAcceptPartial(c.overlapStart, c.overlapEnd)}
                  style={{
                    ...primaryBtn, flex: 2, justifyContent: "center",
                    fontSize: 12, padding: "8px 0",
                  }}>
                  <CheckCircle2 size={12} style={{ marginRight: 4 }} />
                  Accept partial approval
                </button>
                {timeFix && (
                  <button onClick={() => onApplyMitigation(timeFix)} style={{
                    ...ghostBtn, padding: "8px 12px", fontSize: 12, justifyContent: "center",
                  }}>
                    <Clock size={11} style={{ marginRight: 4 }} />
                    Reschedule
                  </button>
                )}
                {onEdit && (
                  <button onClick={onEdit} style={{
                    ...ghostBtn, padding: "8px 16px", fontSize: 12, justifyContent: "center",
                  }}>
                    Edit
                  </button>
                )}
              </div>
            </div>
          );
        }

        // ───── FULL CONFLICT CARD (existing behaviour) ─────
        return (
          <div key={i} style={{
            border: `1px solid ${sevColor}35`,
            borderRadius: 2, overflow: "hidden", backgroundColor: C.surface,
          }}>
            {/* top: severity + name + reason */}
            <div style={{ padding: "12px 16px", borderBottom: `1px solid ${C.border}` }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                <span style={{
                  padding: "4px 8px", borderRadius: 2, fontSize: 12, fontWeight: 700,
                  backgroundColor: `${sevColor}18`, color: sevColor, fontFamily: FG,
                }}>{c.severity}</span>
                <span style={{ fontSize: 12, fontWeight: 700, color: C.text, fontFamily: FG }}>{c.other.name}</span>
                <span style={{ fontSize: 12, color: C.textDim, fontFamily: FG }}>{c.other.taskId}</span>
              </div>
              <div style={{ fontSize: 12, color: C.textMuted, fontFamily: FG, display: "flex", flexWrap: "wrap", gap: "4px 12px" }}>
                <span>{reasonLabel[c.reason]}</span>
                <span>·</span>
                <span>Overlap <strong style={{ color: C.text }}>{fmtClock(c.overlapStart)} – {fmtClock(c.overlapEnd)}</strong></span>
                {c.bandsOverlap && c.bandsOverlap.length > 0 && (
                  <>
                    <span>·</span>
                    <span>Band <strong style={{ color: C.text }}>{c.bandsOverlap.join(", ")}</strong></span>
                  </>
                )}
              </div>
            </div>

            {/* bottom: actions */}
            <div style={{ display: "flex", gap: 8, padding: "8px 16px", backgroundColor: C.surfaceAlt }}>
              {timeFix ? (
                <button onClick={() => onApplyMitigation(timeFix)} style={{
                  ...primaryBtn, flex: 1, justifyContent: "center", fontSize: 12, padding: "8px 0",
                }}>
                  <Clock size={12} style={{ marginRight: 4 }} />
                  {timeFix.label}
                </button>
              ) : <div style={{ flex: 1 }} />}
              {onEdit && (
                <button onClick={onEdit} style={{
                  ...ghostBtn, padding: "8px 16px", fontSize: 12, justifyContent: "center",
                }}>
                  Edit
                </button>
              )}
            </div>
          </div>
        );
      })}

      {/* Already-accepted paused windows summary */}
      {pausedWindows.length > 0 && (
        <div style={{
          padding: "8px 12px",
          backgroundColor: `${C.success}0a`,
          border: `1px solid ${C.success}30`,
          borderRadius: 2,
          display: "flex", alignItems: "center", gap: 8,
          fontSize: 12, fontFamily: FG, color: C.textMuted,
        }}>
          <CheckCircle2 size={12} color={C.success} />
          <span>
            <strong style={{ color: C.success }}>Partial approval applied:</strong>
            {" "}paused {pausedWindows.map((w) =>
              `${fmtClock(w.startMin)}–${fmtClock(w.endMin)}`
            ).join(", ")}
          </span>
        </div>
      )}
    </div>
  );
}

/* =========================================================================
   PHASE 3 — UAS PREVIEW (read-only summary before submit)
   ========================================================================= */
function UASPreview({ d, conflicts, getMitigations, onApplyMitigation, onAcceptPartial, onEdit }: {
  d: BuildDraft;
  conflicts: AirspaceConflict[];
  getMitigations: (c: AirspaceConflict) => Mitigation[];
  onApplyMitigation: (m: Mitigation) => void;
  onAcceptPartial?: (startMin: number, endMin: number) => void;
  onEdit?: () => void;
}) {
  const totals = routeTotals(d.waypoints);
  const ua = uasAssets.find((a) => a.name === d.aircraft);
  const tubeKey = detectTubePreset(d.tubeMinM, d.tubeMidM, d.tubeMaxM);
  return (
    <div style={{ padding: "var(--space-5)", display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
      <ConflictPreviewBanner
        conflicts={conflicts}
        getMitigations={getMitigations}
        onApplyMitigation={onApplyMitigation}
        onEdit={onEdit}
        draftStartMin={timeToMin(d.spawnTime)}
        draftEndMin={timeToMin(d.endTime)}
        onAcceptPartial={onAcceptPartial}
        pausedWindows={d.pausedWindows ?? []}
      />
      <DetailSection label="Info">
        <DetailRow label="Task name"      value={d.name || "—"} />
        <DetailRow label="Task Objective" value={d.kind} />
        <DetailRow label="Assignee"       value={d.assignee} />
        <DetailRow label="Approver"       value={d.approver} />
        <DetailRow label="Callsign"       value={d.callsign} />
        <DetailRow label="Priority"       value={d.priority} last />
      </DetailSection>

      <DetailSection label="Date &amp; time">
        <DetailRow label="Date"       value={d.spawnDate || "—"} />
        <DetailRow label="Start time" value={d.spawnTime} />
        <DetailRow label="End time"   value={d.endTime} />
        <DetailRow label="Total time" value={fmtMin(totals.totalMin)} last />
      </DetailSection>

      <DetailSection label="Asset">
        <DetailRow label="Asset ID"  value={ua?.assetId ?? "—"} />
        <DetailRow label="UAV"       value={d.aircraft} />
        <DetailRow label="Class"     value={ua?.assetClass ?? "—"} />
        <DetailRow label="Endurance" value={ua ? `${ua.enduranceMin} min` : "—"} />
        <DetailRow label="Range"     value={ua ? `${(ua.rangeM / 1000).toFixed(0)} km` : "—"} />
        <DetailRow label="Sensors"   value={ua?.sensors ?? "—"} />
        <DetailRow last label="Control link" valueNode={
          <span style={{
            padding: "4px 8px", backgroundColor: `${C.primary}15`,
            border: `1px solid ${C.primary}40`, borderRadius: "var(--radius-tag)",
            fontSize: 12, fontWeight: 700, color: C.primary, letterSpacing: 0.3,
          }}>{deriveControlBand(d.aircraft)}</span>
        } />
      </DetailSection>

      <DetailSection label="Flight path">
        <DetailRow label="Distance"   value={`${totals.nm.toFixed(0)} NM`} />
        <DetailRow label="Transit"    value={fmtMin(totals.transitMin)} />
        <DetailRow label="Hold"       value={fmtMin(totals.holdMin)} />
        <DetailRow label="Waypoints"  value={String(d.waypoints.length)} />
        <DetailRow label="Return path"
          value={d.returnPathMode === "custom" ? "Custom" : "Mirrored from forward"} />
        <DetailRow last label="Sequence" valueNode={
          <div style={{ display: "flex", flexDirection: "column", gap: 4, width: "100%" }}>
            {d.waypoints.map((w) => {
              const Icon = WP_ICON[w.kind];
              return (
                <div key={w.id} style={{
                  display: "flex", alignItems: "center", gap: 8,
                  padding: "8px 12px",
                  backgroundColor: "var(--muted)", borderRadius: 2,
                  fontSize: "var(--text-xs)", fontFamily: FG,
                }}>
                  <Icon size={11} color="var(--primary)" />
                  <div style={{ flex: 1, minWidth: 0, textAlign: "left" }}>
                    <div style={{ fontWeight: 600, color: "var(--foreground)",
                      whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                      [{WP_PREFIX[w.kind]}] {w.name}
                    </div>
                    <div style={{ fontSize: 12, color: "var(--muted-foreground)", marginTop: 0, fontWeight: 400 }}>
                      {w.eta ?? "—"}{w.etaEnd ? ` → ${w.etaEnd}` : ""} · {w.altFt.toLocaleString()} ft AGL · {w.tasKt} kt
                      {w.holdingReason && <> · {w.holdingReason}</>}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        } />
      </DetailSection>

      <DetailSection label="Deconfliction">
        <DetailRow label="Type" value={TUBE_PRESETS[tubeKey].label} />
        <DetailRow label="Min (no-fly)"   value={`${d.tubeMinM.toLocaleString()} m`} />
        <DetailRow label="Mid (caution)"  value={`${d.tubeMidM.toLocaleString()} m`} />
        <DetailRow label="Max (awareness)" value={`${d.tubeMaxM.toLocaleString()} m`} last />
      </DetailSection>

      {d.objective && (
        <DetailSection label="Description">
          <DetailRow last label="Notes" valueNode={
            <span style={{ fontWeight: 400, lineHeight: "20px" }}>{d.objective}</span>
          } />
        </DetailSection>
      )}
    </div>
  );
}

/* =========================================================================
   PHASE 2 — FLIGHT PATH PANEL
   ========================================================================= */
function PathPanel({
  d, patch,
  waypoints, selectedWpId, setSelectedWpId,
  updateWp, removeWp,
  placeMode, setPlaceMode,
}: {
  d: BuildDraft;
  patch: (p: Partial<BuildDraft>) => void;
  waypoints: Waypoint[];
  selectedWpId: string | null;
  setSelectedWpId: (id: string | null) => void;
  updateWp: (id: string, p: Partial<Waypoint>) => void;
  removeWp: (id: string) => void;
  placeMode: PlaceMode;
  setPlaceMode: (m: PlaceMode) => void;
}) {
  const totals = useMemo(() => routeTotals(waypoints), [waypoints]);
  const sel = waypoints.find((w) => w.id === selectedWpId);
  const hasStart = !!waypoints.find((w) => w.kind === "Start");
  const hasEnd   = !!waypoints.find((w) => w.kind === "End");

  return (
    <div>
      <div style={{ padding: "12px 16px", backgroundColor: placeMode ? `${C.primary}10` : "transparent",
        borderBottom: `1px solid ${C.border}` }}>
        <div style={{ fontSize: 12, color: placeMode ? C.primary : C.textMuted,
          display: "flex", alignItems: "center", gap: 8, fontFamily: FG }}>
          <Crosshair size={12} />
          {placeMode
            ? `Click on the map to drop ${placeMode === "Waypoint"
                ? `Waypoint #${waypoints.filter((w) => w.kind === "Waypoint").length + 1}`
                : placeMode === "Start" ? "Start point" : "End point"}`
            : "Pick a mode below, then click the map to place a point."}
        </div>
        <div style={{ marginTop: 8, display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
          <PlaceBtn label={hasStart ? "Start set" : "Place start"} Icon={Plane}
            active={placeMode === "Start"} done={hasStart}
            onClick={() => setPlaceMode(placeMode === "Start" ? null : "Start")} />
          <PlaceBtn label="Add Waypoint" Icon={CircleDot}
            active={placeMode === "Waypoint"}
            onClick={() => setPlaceMode(placeMode === "Waypoint" ? null : "Waypoint")} />
          <PlaceBtn label={hasEnd ? "End set" : "Place end"} Icon={Home}
            active={placeMode === "End"} done={hasEnd}
            onClick={() => setPlaceMode(placeMode === "End" ? null : "End")} />
        </div>
      </div>

      <FormSection title={`Waypoints (${waypoints.length})`}>
        {waypoints.length === 0 ? (
          <div style={{ padding: "16px 12px", textAlign: "center", color: C.textDim, fontSize: 12, fontFamily: FG }}>
            No waypoints yet. Pick <strong>Place takeoff</strong> and click the map.
          </div>
        ) : (
          <div style={{ border: `1px solid ${C.border}`, borderRadius: 2, overflow: "hidden" }}>
            {waypoints.map((w, i) => {
              const Icon = WP_ICON[w.kind];
              const isSel = selectedWpId === w.id;
              return (
                <div key={w.id}
                  onClick={() => setSelectedWpId(w.id)}
                  style={{
                    display: "flex", alignItems: "center", gap: 8,
                    padding: "8px 12px",
                    borderTop: i === 0 ? "none" : `1px solid ${C.border}`,
                    borderLeft: `3px solid ${isSel ? C.primary : "transparent"}`,
                    backgroundColor: isSel ? `${C.primary}10` : "transparent",
                    cursor: "pointer", fontSize: 12, fontFamily: FG,
                  }}>
                  <Icon size={11} color={C.primary} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, color: C.text,
                      whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                      [{WP_PREFIX[w.kind]}] {w.name}
                    </div>
                    <div style={{ fontSize: 12, color: C.textMuted, marginTop: 0, fontFamily: FG }}>
                      {w.lat.toFixed(3)}, {w.lng.toFixed(3)} · {w.altFt.toLocaleString()} ft
                    </div>
                  </div>
                  <button onClick={(e) => { e.stopPropagation(); removeWp(w.id); }} style={{
                    width: 22, height: 22,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    border: "none", background: "transparent", color: C.textDim,
                    borderRadius: 2, cursor: "pointer",
                  }}>
                    <X size={12} />
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {sel && (
          <div style={{ marginTop: 12, padding: 12, backgroundColor: C.surfaceAlt, borderRadius: 2, fontFamily: FG }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: C.textMuted,
              textTransform: "uppercase", letterSpacing: 0.4, marginBottom: 8 }}>
              Edit waypoint
            </div>
            <KV label="Name"><Input compact value={sel.name} onChange={(v) => updateWp(sel.id, { name: v })} placeholder="e.g. Ingress Point Bravo" /></KV>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 8 }}>
              <KV label="Lat (°)">
                <Input compact type="number" value={String(sel.lat.toFixed(4))}
                  onChange={(v) => updateWp(sel.id, { lat: parseFloat(v) || 0 })} placeholder="e.g. 32.7400" />
              </KV>
              <KV label="Lng (°)">
                <Input compact type="number" value={String(sel.lng.toFixed(4))}
                  onChange={(v) => updateWp(sel.id, { lng: parseFloat(v) || 0 })} placeholder="e.g. 74.8760" />
              </KV>
            </div>
            <KV label="Alt (ft AGL)">
              <Input compact type="number" value={String(sel.altFt)}
                onChange={(v) => updateWp(sel.id, { altFt: parseInt(v) || 0, agl: true })} placeholder="e.g. 400 ft AGL" />
            </KV>
            <KV label="Speed (kt)"><Input compact type="number" value={String(sel.tasKt)} onChange={(v) => updateWp(sel.id, { tasKt: parseInt(v) || 0 })} placeholder="e.g. 80 kt" /></KV>
            <KV label="Sphere R (m)">
              <Input compact type="number" value={String(sel.holdingRadiusM ?? 0)}
                onChange={(v) => updateWp(sel.id, { holdingRadiusM: parseInt(v) || 0 })} placeholder="e.g. 250 m" />
            </KV>
            {sel.kind === "Waypoint" && (
              <>
                <KV label="Loiter (min)"><Input compact type="number" value={String(sel.activityMin)} placeholder="e.g. 10 min"
                  onChange={(v) => {
                    const mins = parseInt(v) || 0;
                    const startMin = sel.eta ? timeToMin(sel.eta) : timeToMin(d.spawnTime);
                    updateWp(sel.id, { activityMin: mins, etaEnd: fmtClock(startMin + mins) + ":00" });
                  }} />
                </KV>
                <KV label="Holding reason">
                  <Select compact value={sel.holdingReason ?? "Surveillance"}
                    onChange={(v) => updateWp(sel.id, { holdingReason: v as HoldingReason })}
                    options={["Surveillance", "Loiter", "Sensor Sweep", "Refuel", "Standoff", "Hand-off", "Wait"]} />
                </KV>
              </>
            )}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              <KV label="Start (ETA)">
                <Input compact value={sel.eta ?? ""} onChange={(v) => updateWp(sel.id, { eta: v })} placeholder="hh:mm:ss" />
              </KV>
              <KV label="End (depart)">
                <Input compact value={sel.etaEnd ?? ""} onChange={(v) => updateWp(sel.id, { etaEnd: v })} placeholder="hh:mm:ss" />
              </KV>
            </div>
            {(() => {
              const ua = uasAssets.find((a) => a.name === d.aircraft);
              const enduranceMin = ua?.enduranceMin ?? 0;
              if (totals.totalMin > enduranceMin && enduranceMin > 0) {
                return (
                  <div style={{
                    marginTop: 8, padding: "8px 8px",
                    backgroundColor: `${C.warning}15`, borderRadius: 2,
                    color: C.warning, fontSize: 12, fontWeight: 600, fontFamily: FG,
                    display: "flex", alignItems: "center", gap: 8,
                  }}>
                    <AlertTriangle size={11} />
                    Total {fmtMin(totals.totalMin)} exceeds aircraft endurance ({enduranceMin} min)
                  </div>
                );
              }
              return null;
            })()}
          </div>
        )}

        <div style={{
          marginTop: 12,
          display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8,
        }}>
          <Stat k="Distance" v={`${totals.nm.toFixed(0)} NM`} />
          <Stat k="Transit" v={fmtMin(totals.transitMin)} />
          <Stat k="Total" v={fmtMin(totals.totalMin)} />
        </div>
      </FormSection>

      <FormSection title="Return path">
        <FormField label="Return path mode">
          <Select
            value={d.returnPathMode === "mirrored" ? "Same as forward (auto-reverse)" : "Custom return path"}
            onChange={(v) => patch({ returnPathMode: v.startsWith("Same") ? "mirrored" : "custom" })}
            options={["Same as forward (auto-reverse)", "Custom return path"]} />
        </FormField>
        {d.returnPathMode === "custom" && (
          <div style={{
            marginTop: 8, padding: "8px 12px",
            backgroundColor: `${C.warning}10`, borderRadius: 2,
            fontSize: 12, color: C.warning, fontFamily: FG, lineHeight: 1.45,
          }}>
            <AlertTriangle size={11} style={{ display: "inline", verticalAlign: "-1px", marginRight: 4 }} />
            Custom return path will reuse this list with manually placed return waypoints — drop more waypoints after the End point on the map.
          </div>
        )}
      </FormSection>

      <FormSection title="Deconfliction">
        <div style={{ fontSize: 12, color: C.textMuted, marginBottom: 8, fontFamily: FG, lineHeight: 1.5 }}>
          Wraps your route in three nested envelopes. Min = no-fly · Mid = caution · Max = awareness.
        </div>
        <FormField label="Deconfliction type">
          {(() => {
            const current = detectTubePreset(d.tubeMinM, d.tubeMidM, d.tubeMaxM);
            const options = TUBE_PRESET_KEYS.map((k) => TUBE_PRESETS[k].label);
            return (
              <Select
                value={TUBE_PRESETS[current].label}
                onChange={(v) => {
                  const k = TUBE_PRESET_KEYS.find((kk) => TUBE_PRESETS[kk].label === v);
                  if (k) {
                    const p = TUBE_PRESETS[k];
                    patch({ tubeMinM: p.min, tubeMidM: p.mid, tubeMaxM: p.max });
                  }
                }}
                options={options}
              />
            );
          })()}
        </FormField>
        <div style={{
          marginTop: 8, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8,
        }}>
          <TubeChip color={C.tubeMin} label="Min" value={d.tubeMinM} />
          <TubeChip color={C.tubeMid} label="Mid" value={d.tubeMidM} />
          <TubeChip color={C.tubeMax} label="Max" value={d.tubeMaxM} />
        </div>
      </FormSection>

    </div>
  );
}

function TubeChip({ color, label, value }: { color: string; label: string; value: number }) {
  return (
    <div style={{
      padding: "8px 12px",
      backgroundColor: C.surfaceAlt, borderRadius: 2,
      borderLeft: `3px solid ${color}`,
      fontFamily: FG,
    }}>
      <div style={{ fontSize: 12, fontWeight: 700, color: C.textMuted, textTransform: "uppercase", letterSpacing: 0.4 }}>{label}</div>
      <div style={{ fontSize: 14, fontWeight: 700, color: C.text, marginTop: 4 }}>
        {value.toLocaleString()} m
      </div>
    </div>
  );
}

/* =========================================================================
   BUILD MAP  —  satellite tiles, no floating UI on map (controls live in side panel)
   ========================================================================= */
function BuildMap({
  waypoints, tubeMinM, tubeMidM, tubeMaxM,
  placeMode, mapView, setMapView,
  onMapPick,
  selectedWpId, onSelectWp,
  onUpdateWp,
  existing,
  rightPanelW = 0,
}: {
  waypoints: Waypoint[];
  tubeMinM: number; tubeMidM: number; tubeMaxM: number;
  placeMode: PlaceMode;
  mapView: MapView;
  setMapView: (v: MapView) => void;
  onMapPick: (lat: number, lng: number) => void;
  selectedWpId: string | null;
  onSelectWp: (id: string) => void;
  onUpdateWp: (id: string, p: Partial<Waypoint>) => void;
  existing: FlightTask[];
  rightPanelW?: number;
}) {
  const W = 1200, H = 800;
  function project(lat: number, lng: number) {
    const { xN, yN } = projectNorm(lat, lng);
    return { x: xN * W, y: yN * H };
  }
  const pxPerNM = ((H) / (TILE_BOUNDS.maxLat - TILE_BOUNDS.minLat)) / 60.0;
  const route = waypoints;
  const segs = useMemo(() => legSegments(waypoints), [waypoints]);

  /* ---------- drag-to-move waypoint nodes ---------- */
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [draggingWpId, setDraggingWpId] = useState<string | null>(null);
  const dragMovedRef = useRef(false);

  useEffect(() => {
    if (!draggingWpId) return;
    function handleMove(e: MouseEvent) {
      if (!svgRef.current) return;
      dragMovedRef.current = true;
      const rect = svgRef.current.getBoundingClientRect();
      const xN = clamp01((e.clientX - rect.left) / rect.width);
      const yN = clamp01((e.clientY - rect.top)  / rect.height);
      const { lat, lng } = unprojectNorm(xN, yN);
      onUpdateWp(draggingWpId!, { lat, lng });
    }
    function handleUp() {
      setDraggingWpId(null);
      // dragMovedRef is reset on the next mousedown — kept true here so the
      // synthetic onClick that fires after mouseup is suppressed once.
    }
    document.addEventListener("mousemove", handleMove);
    document.addEventListener("mouseup",   handleUp);
    return () => {
      document.removeEventListener("mousemove", handleMove);
      document.removeEventListener("mouseup",   handleUp);
    };
  }, [draggingWpId, onUpdateWp]);

  function handleSvgClick(evt: React.MouseEvent<SVGSVGElement>) {
    // Suppress the click that fires at the end of a node drag
    if (dragMovedRef.current) {
      dragMovedRef.current = false;
      return;
    }
    if (!placeMode || mapView === "3D") return;
    const svg = evt.currentTarget;
    const rect = svg.getBoundingClientRect();
    const xN = (evt.clientX - rect.left) / rect.width;
    const yN = (evt.clientY - rect.top) / rect.height;
    const { lat, lng } = unprojectNorm(xN, yN);
    onMapPick(lat, lng);
  }

  function handleNodeMouseDown(id: string, e: React.MouseEvent) {
    if (mapView === "3D") return; // no drag in 3D (CSS transform breaks math)
    e.stopPropagation();
    e.preventDefault();
    dragMovedRef.current = false;
    setDraggingWpId(id);
    onSelectWp(id);
  }

  return (
    <div style={{
      position: "absolute", inset: 0,
      backgroundColor: "#0b1020",
      overflow: "hidden",
      cursor: placeMode && mapView === "2D" ? "crosshair" : "default",
    }}>
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <div style={{
          position: "absolute", inset: 0,
          transform: mapView === "3D" ? "perspective(1500px) rotateX(50deg)" : "none",
          transformOrigin: "50% 100%",
          transition: "transform 400ms ease",
        }}>
          <SatelliteTiles />
          <div style={{ position: "absolute", inset: 0, backgroundColor: "rgba(0,0,0,0.55)" }} />
        </div>
      </div>

      <div style={{
        position: "absolute", inset: 0,
        transform: mapView === "3D" ? "perspective(1500px) rotateX(50deg)" : "none",
        transformOrigin: "50% 100%",
        transition: "transform 400ms ease",
      }}>
        <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid meet"
          onClick={handleSvgClick}
          style={{ width: "100%", height: "100%", display: "block" }}>

          {existing.filter((t) => t.state === "Active" || t.state === "Scheduled").map((t) => {
            const otherRoute = t.waypoints;
            if (otherRoute.length < 2) return null;
            const dPath = otherRoute.map((w, i) => {
              const p = project(w.lat, w.lng);
              return `${i === 0 ? "M" : "L"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
            }).join(" ");
            return (
              <g key={t.id} opacity={0.4}>
                <path d={dPath} fill="none" stroke="#ffffff" strokeWidth={1.4} strokeDasharray="4 3" />
              </g>
            );
          })}

          <RoutePolyline route={route} project={project} stroke={C.tubeMax}
            width={Math.max(8, tubeMaxM * pxPerNM * 0.0006)} opacity={0.22} />
          <RoutePolyline route={route} project={project} stroke={C.tubeMid}
            width={Math.max(5, tubeMidM * pxPerNM * 0.0006)} opacity={0.32} />
          <RoutePolyline route={route} project={project} stroke={C.tubeMin}
            width={Math.max(2, tubeMinM * pxPerNM * 0.0006)} opacity={0.46} />

          <RoutePolyline route={route} project={project} stroke="#ffffff" width={3.0} opacity={0.95} />
          <RoutePolyline route={route} project={project} stroke={C.primary} width={2.0} />

          {waypoints.map((w) => {
            const p = project(w.lat, w.lng);
            const r = (w.holdingRadiusM ?? 0) * pxPerNM * 0.0006;
            if (!r) return null;
            return (
              <circle key={`sph-${w.id}`} cx={p.x} cy={p.y} r={Math.max(8, r)}
                fill={C.sphere} fillOpacity={0.10}
                stroke={C.sphere} strokeOpacity={0.5} strokeDasharray="3 3" />
            );
          })}

          {mapView === "3D" && waypoints.map((w) => {
            const p = project(w.lat, w.lng);
            const h = Math.min(120, w.altFt * 0.012);
            return (
              <line key={`stalk-${w.id}`}
                x1={p.x} y1={p.y} x2={p.x} y2={p.y - h}
                stroke={"#ffffff"}
                strokeWidth={1.6} strokeOpacity={0.85} />
            );
          })}

          {waypoints.map((w, i) => {
            const p = project(w.lat, w.lng);
            const isSel = w.id === selectedWpId;
            const isDrag = w.id === draggingWpId;
            const fill = C.primary;
            const spIndex = w.kind === "Waypoint"
              ? waypoints.filter((x, j) => x.kind === "Waypoint" && j <= i).length
              : 0;
            return (
              <g key={w.id}
                style={{ cursor: mapView === "3D" ? "pointer" : isDrag ? "grabbing" : "grab" }}
                onMouseDown={(e) => handleNodeMouseDown(w.id, e)}
                onClick={(e) => { e.stopPropagation(); onSelectWp(w.id); }}>
                {/* invisible larger hit-zone for easier grabbing */}
                <circle cx={p.x} cy={p.y} r={14} fill="transparent" />
                <circle cx={p.x} cy={p.y} r={isSel || isDrag ? 9 : 6}
                  fill={fill} stroke="#ffffff" strokeWidth={2.5} />
                {(isSel || isDrag) && (
                  <circle cx={p.x} cy={p.y} r={16} fill="none"
                    stroke="#ffffff" strokeOpacity={isDrag ? 0.85 : 0.65} strokeWidth={1.8} />
                )}
                {w.kind === "Waypoint" && (
                  <text x={p.x} y={p.y + 3.5} textAnchor="middle"
                    fontSize="9" fontWeight="700" fill="#ffffff"
                    fontFamily="Figtree, sans-serif" style={{ pointerEvents: "none" }}>
                    {spIndex}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {mapView === "2D" && (
        <div style={{ position: "absolute", inset: 0, pointerEvents: "none",
          paddingRight: rightPanelW }}>
          {waypoints.map((w) => {
            const p = project(w.lat, w.lng);
            const xPct = (p.x / W) * 100;
            const yPct = (p.y / H) * 100;
            const Icon = WP_ICON[w.kind];
            return (
              <div key={`lbl-${w.id}`} style={{
                position: "absolute",
                left: `${xPct}%`, top: `${yPct}%`,
                transform: "translate(14px, -50%)",
                display: "flex", alignItems: "center", gap: 4,
                padding: "4px 8px",
                backgroundColor: "rgba(15,23,42,0.85)",
                color: "#ffffff",
                border: `1px solid ${w.id === selectedWpId ? "#ffffff" : "rgba(255,255,255,0.35)"}`,
                borderRadius: 2,
                fontSize: 12, fontWeight: 600, fontFamily: FG,
                whiteSpace: "nowrap",
                boxShadow: "0 2px 4px rgba(0,0,0,0.25)",
              }}>
                <Icon size={9} color={"#ffffff"} />
                [{WP_PREFIX[w.kind]}] {w.name}
              </div>
            );
          })}

          {segs.map((s, i) => {
            const a = project(s.from.lat, s.from.lng);
            const b = project(s.to.lat, s.to.lng);
            const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
            return (
              <div key={`leg-${i}`} style={{
                position: "absolute",
                left: `${(mx / W) * 100}%`, top: `${(my / H) * 100}%`,
                transform: "translate(-50%, -50%)",
                backgroundColor: "rgba(15,23,42,0.9)",
                color: "#dbeafe",
                border: `1px solid rgba(255,255,255,0.25)`,
                borderRadius: 2, padding: "4px 8px",
                fontSize: 12, fontWeight: 700, fontFamily: FG,
                lineHeight: 1.35, whiteSpace: "nowrap",
                letterSpacing: 0.3,
              }}>
                <div>{s.hdg.toFixed(0).padStart(3, "0")}°M</div>
                <div>{s.nm.toFixed(0)} NM</div>
                <div>{fmtMin(s.eteMin)}</div>
              </div>
            );
          })}
        </div>
      )}

      <div style={{
        position: "absolute", bottom: 16, left: 16,
        padding: "4px 12px",
        backgroundColor: "rgba(15,23,42,0.85)",
        color: "#ffffff",
        border: "1px solid rgba(255,255,255,0.2)",
        borderRadius: 2,
        fontSize: 12, fontWeight: 600, fontFamily: FG,
        display: "flex", alignItems: "center", gap: 8,
      }}>
        <Crosshair size={11} />
        Nagrota Cantonment · Kashmir Sector
      </div>

      {/* 2D/3D toggle — lives ON the map (lower-left, next to area chip) */}
      <div style={{
        position: "absolute", bottom: 16, left: 16 + 220,
        display: "flex", gap: 0,
        backgroundColor: "rgba(15,23,42,0.85)",
        border: "1px solid rgba(255,255,255,0.2)",
        borderRadius: 2,
        overflow: "hidden",
      }}>
        {(["2D", "3D"] as MapView[]).map((v) => {
          const active = mapView === v;
          return (
            <button key={v} onClick={() => setMapView(v)} style={{
              padding: "4px 16px",
              backgroundColor: active ? "#ffffff" : "transparent",
              color: active ? "#0f172a" : "#ffffff",
              border: "none", fontSize: 12, fontWeight: 700, fontFamily: FG, cursor: "pointer",
            }}>
              {v}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* =========================================================================
   VERIFY OVERLAY
   ========================================================================= */
function VerifyOverlay({
  stage, conflicts, onEdit, onForceDraft,
  onApplyMitigation, getMitigations,
}: {
  stage: BuildStage;
  conflicts: AirspaceConflict[];
  onEdit: () => void;
  onForceDraft: () => void;
  onApplyMitigation?: (m: Mitigation) => void;
  getMitigations?: (c: AirspaceConflict) => Mitigation[];
}) {
  return (
    <div style={{
      position: "absolute", inset: 0, zIndex: 5,
      backgroundColor: "rgba(15,23,42,0.55)",
      display: "flex", alignItems: "center", justifyContent: "center",
      padding: 24,
    }}>
      <div style={{
        width: "100%", maxWidth: 640,
        backgroundColor: C.surface,
        borderRadius: "var(--radius-card)",
        boxShadow: "0 24px 48px rgba(0,0,0,0.35)",
        overflow: "hidden",
        fontFamily: FG,
      }}>
        {stage === "VERIFYING" && (
          <div style={{ padding: 32, textAlign: "center" }}>
            <div style={{
              width: 64, height: 64, margin: "0 auto 16px",
              borderRadius: "50%",
              border: `4px solid ${C.surfaceAlt}`,
              borderTopColor: C.primary,
              animation: "tfp-spin 0.9s linear infinite",
            }} />
            <div style={{ fontSize: 16, fontWeight: 700, color: C.text }}>
              Verifying airspace…
            </div>
            <div style={{ fontSize: 12, color: C.textMuted, marginTop: 8 }}>
              Comparing your corridor + window against every Active and Planned task.
            </div>
            <style>{`@keyframes tfp-spin { to { transform: rotate(360deg); } }`}</style>
          </div>
        )}

        {stage === "ACCEPTED" && (
          <div style={{ padding: 32, textAlign: "center" }}>
            <div style={{
              width: 64, height: 64, margin: "0 auto 16px",
              borderRadius: "50%",
              backgroundColor: `${C.success}1a`,
              display: "flex", alignItems: "center", justifyContent: "center",
              animation: "tfp-pop 400ms ease-out",
            }}>
              <CheckCircle2 size={32} color={C.success} />
            </div>
            <div style={{ fontSize: 20, fontWeight: 700, color: C.success }}>Mission accepted</div>
            <div style={{ fontSize: 12, color: C.textMuted, marginTop: 8 }}>
              No critical conflicts. Publishing to the board…
            </div>
            <style>{`@keyframes tfp-pop { 0% { transform: scale(0.5); opacity: 0; } 100% { transform: scale(1); opacity: 1; } }`}</style>
          </div>
        )}

        {stage === "CONFLICTS" && (
          <div>
            <div style={{
              padding: "16px 20px",
              borderBottom: `1px solid ${C.border}`,
              backgroundColor: `${C.danger}10`,
              display: "flex", alignItems: "center", gap: 12,
            }}>
              <AlertCircle size={20} color={C.danger} />
              <div>
                <div style={{ fontSize: 14, fontWeight: 700, color: C.danger }}>
                  Mission requires editing
                </div>
                <div style={{ fontSize: 12, color: C.textMuted, marginTop: 4 }}>
                  {conflicts.filter((c) => c.severity === "Critical").length} critical and{" "}
                  {conflicts.filter((c) => c.severity === "Caution").length} caution conflict(s) detected.
                </div>
              </div>
            </div>
            <div style={{ padding: 16, maxHeight: 420, overflow: "auto" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {conflicts.map((c, i) => {
                  const sevColor = c.severity === "Critical" ? C.danger : c.severity === "Caution" ? C.warning : C.primary;
                  const reasonLabel: Record<ConflictReason, string> = {
                    "spatial":        "Spatial proximity",
                    "frequency":      "Frequency overlap",
                    "friendly-jam":   "Friendly-fire jam",
                    "sector-overlap": "Coverage overlap",
                  };
                  const mitigations = getMitigations?.(c) ?? [];
                  return (
                    <div key={i} style={{
                      border: `1px solid ${C.border}`, borderRadius: 2,
                      padding: "12px 12px",
                    }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8, flexWrap: "wrap" }}>
                        <span style={{
                          padding: "4px 8px", borderRadius: 2,
                          fontSize: 12, fontWeight: 700,
                          backgroundColor: `${sevColor}1a`, color: sevColor,
                        }}>{c.severity.toUpperCase()}</span>
                        <span style={{
                          padding: "4px 8px", borderRadius: 2,
                          fontSize: 12, fontWeight: 600,
                          backgroundColor: C.surfaceAlt, color: C.textMuted,
                          textTransform: "uppercase", letterSpacing: 0.4,
                        }}>{reasonLabel[c.reason]}</span>
                        <span style={{
                          padding: "4px 8px", borderRadius: 2,
                          fontSize: 12, fontWeight: 700,
                          backgroundColor: c.other.cat === "UAS" ? `${C.primary}15` : `${C.warning}15`,
                          color:           c.other.cat === "UAS" ? C.primary       : C.warning,
                        }}>{c.other.cat}</span>
                        <span style={{ fontWeight: 700, color: C.text, fontSize: 14 }}>{c.other.name}</span>
                        <span style={{ fontSize: 12, color: C.textMuted, fontFamily: FG }}>{c.other.taskId}</span>
                      </div>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, fontSize: 12 }}>
                        <KVInline k="Time overlap" v={`${fmtClock(c.overlapStart)} → ${fmtClock(c.overlapEnd)}`} />
                        <KVInline k="Closest" v={`${(c.minDistM / 1000).toFixed(1)} km`} />
                        <KVInline k="Near" v={`${c.nearAName} ↔ ${c.nearBName}`} />
                      </div>
                      {c.bandsOverlap && c.bandsOverlap.length > 0 && (
                        <div style={{ marginTop: 8, fontSize: 12, color: C.textMuted }}>
                          Affected bands: <strong style={{ color: C.text }}>{c.bandsOverlap.join(", ")}</strong>
                        </div>
                      )}
                      {mitigations.length > 0 && (
                        <div style={{ marginTop: 8, paddingTop: 8, borderTop: `1px solid ${C.border}` }}>
                          <div style={{ fontSize: 12, fontWeight: 700, color: C.textMuted,
                            textTransform: "uppercase", letterSpacing: 0.4, marginBottom: 8 }}>
                            Suggested mitigations
                          </div>
                          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                            {mitigations.map((m, j) => (
                              <button key={j}
                                onClick={() => onApplyMitigation?.(m)}
                                style={{
                                  display: "flex", alignItems: "center", gap: 8,
                                  padding: "8px 12px",
                                  border: `1px solid ${C.border}`,
                                  backgroundColor: C.surface,
                                  borderRadius: 2,
                                  fontSize: 12, fontFamily: FG, color: C.text,
                                  cursor: "pointer", textAlign: "left", width: "100%",
                                }}>
                                {m.kind === "time" && <Clock size={12} color={C.primary} />}
                                {m.kind === "freq" && <Radio size={12} color={C.warning} />}
                                {m.kind === "location" && <MapPin size={12} color={C.success} />}
                                {m.kind === "tube-preset" && <ShieldCheck size={12} color={C.tubeMid} />}
                                <span style={{ flex: 1 }}>{m.label}</span>
                                <span style={{ fontSize: 12, fontWeight: 700, color: C.primary,
                                  textTransform: "uppercase", letterSpacing: 0.4 }}>Apply</span>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
            <div style={{
              padding: "12px 20px",
              borderTop: `1px solid ${C.border}`,
              backgroundColor: C.surfaceAlt,
              display: "flex", gap: 8, justifyContent: "flex-end",
            }}>
              <button onClick={onForceDraft} style={ghostBtn}>Save as Draft anyway</button>
              <button onClick={onEdit} style={primaryBtn}>
                <Pencil size={13} style={{ marginRight: 4 }} /> Edit task
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* =========================================================================
   CREATE CUAS WORKSPACE  —  full-screen overlay
   Single-phase form (CUAS doesn't have a flight path; it's deployed at one
   point with a coverage sector + RF bands). Map shows the sector cone.
   ========================================================================= */
const CUAS_METHODS: CUASMethod[] = [
  "RF Jamming", "GPS Spoofing", "Net Capture",
  "Kinetic Interceptor", "Laser DEW", "Cyber Takeover",
];

/** Sector preset options — sliders converted to labelled dropdowns. */
const RANGE_OPTIONS: Array<{ value: number; label: string }> = [
  { value: 500,   label: "0.5 km — Close-in" },
  { value: 1000,  label: "1 km — Short" },
  { value: 2000,  label: "2 km — Tactical" },
  { value: 3000,  label: "3 km — Standard" },
  { value: 5000,  label: "5 km — Extended" },
  { value: 7500,  label: "7.5 km — Wide" },
  { value: 10000, label: "10 km — Maximum" },
];
const SECTOR_WIDTH_OPTIONS: Array<{ value: number; label: string }> = [
  { value: 30,  label: "30° — Narrow beam" },
  { value: 60,  label: "60° — Beam" },
  { value: 90,  label: "90° — Quarter sector" },
  { value: 120, label: "120° — Wide sector" },
  { value: 180, label: "180° — Half-dome" },
  { value: 270, label: "270° — Three-quarter" },
  { value: 360, label: "360° — Omnidirectional" },
];
const BEARING_OPTIONS: Array<{ value: number; label: string }> = [
  { value: 0,   label: "0° — North (N)" },
  { value: 45,  label: "45° — North-East (NE)" },
  { value: 90,  label: "90° — East (E)" },
  { value: 135, label: "135° — South-East (SE)" },
  { value: 180, label: "180° — South (S)" },
  { value: 225, label: "225° — South-West (SW)" },
  { value: 270, label: "270° — West (W)" },
  { value: 315, label: "315° — North-West (NW)" },
];
function kmLabel(rangeM: number): string {
  const exact = RANGE_OPTIONS.find((o) => o.value === rangeM);
  if (exact) return exact.label;
  // closest preset by absolute delta — keeps selection visually meaningful when
  // a non-preset value snuck in from the catalogue auto-fill
  let best = RANGE_OPTIONS[0];
  let bestDelta = Infinity;
  for (const o of RANGE_OPTIONS) {
    const d = Math.abs(o.value - rangeM);
    if (d < bestDelta) { bestDelta = d; best = o; }
  }
  return best.label;
}

interface CuasDraft {
  name: string;
  assignee: string;
  approver: string;
  priority: TaskPriority;
  assetTypeId: string;
  assetName: string;
  method: CUASMethod;
  lat: number;
  lng: number;
  altFt: number;
  altAgl: boolean;
  rangeM: number;
  coverageAzDeg: number;
  bearing: number;
  elevationDeg: number;
  bands: RFBand[];
  powerOutputW: number;
  distribution: CUASDistribution;
  geometry: CUASGeometry;
  behaviour: CUASBehaviour;
  spawnDate: string;
  spawnTime: string;
  endTime: string;
  objective: string;
  pausedWindows?: Array<{ startMin: number; endMin: number }>;
}

function CreateCUASWorkspace({
  existingUas, existingCuas,
  currentType, onTypeChange,
  onClose, onCreate,
}: {
  existingUas: FlightTask[];
  existingCuas: CUASTask[];
  currentType: TaskCategory;
  onTypeChange: (t: TaskCategory) => void;
  onClose: () => void;
  onCreate: (t: CUASTask) => void;
}) {
  const [stage, setStage] = useState<BuildStage>("DRAFTING");
  const [mapView, setMapView] = useState<MapView>("2D");
  const [pickingDeploy, setPickingDeploy] = useState(false);
  const [cuasPhase, setCuasPhase] = useState<"FORM" | "LOCATION" | "PREVIEW">("FORM");

  const [d, setD] = useState<CuasDraft>(() => {
    const seed = cuasAssets[0];
    return {
      name: "",
      assignee: OPERATORS[0],
      approver: OPERATORS[1] ?? OPERATORS[0],
      priority: "Medium",
      assetTypeId: seed?.assetTypeId ?? "CD 1",
      assetName: seed?.name ?? "CUAS asset",
      method: "RF Jamming",
      lat: NAGROTA_CENTER.lat, lng: NAGROTA_CENTER.lng, altFt: 1500,
      altAgl: true,
      rangeM: 3000,
      coverageAzDeg: 360, bearing: 0, elevationDeg: 0,
      bands: ["ISM 2.4 GHz", "ISM 5.8 GHz"],
      powerOutputW: parseInt(seed?.powerOutputW || "0") || 100,
      distribution: "Equal",
      geometry: (seed?.geometry as CUASGeometry) || "Hemisphere",
      behaviour: "Continuous",
      spawnDate: new Date().toISOString().slice(0, 10),
      spawnTime: "12:00", endTime: "14:00",
      objective: "",
    };
  });

  const [conflicts, setConflicts] = useState<AirspaceConflict[]>([]);
  const criticalCount = conflicts.filter((c) => c.severity === "Critical").length;
  const cautionCount  = conflicts.filter((c) => c.severity === "Caution").length;

  // Live conflict scan for preview
  const previewConflicts = useMemo(() =>
    findConflicts({
      cat: "CUAS",
      spawnTime: d.spawnTime, endTime: d.endTime,
      lat: d.lat, lng: d.lng, rangeM: d.rangeM,
      coverageAzDeg: d.coverageAzDeg, bearing: d.bearing,
      bands: d.bands,
      pausedWindows: d.pausedWindows,
    }, existingUas, existingCuas),
    [d.spawnTime, d.endTime, d.lat, d.lng, d.rangeM, d.coverageAzDeg, d.bearing, d.bands, d.pausedWindows] // eslint-disable-line
  );

  function patch(p: Partial<CuasDraft>) { setD((prev) => ({ ...prev, ...p })); }
  function setAsset(typeId: string) {
    const a = cuasAssets.find((x) => x.assetTypeId === typeId);
    if (!a) return;
    // auto-fill operating defaults from the catalogue spec
    const az = parseInt(a.coverageAz) || 360;
    const range = a.rangeM || 2000;
    const method: CUASMethod =
      a.method.toLowerCase().includes("jam")     ? "RF Jamming"
      : a.method.toLowerCase().includes("spoof") ? "GPS Spoofing"
      : a.method.toLowerCase().includes("dew")   ? "Laser DEW"
      : a.method.toLowerCase().includes("kinetic") ? "Kinetic Interceptor"
      : "RF Jamming";
    const bands: RFBand[] = method === "GPS Spoofing"
      ? ["GPS L1 (1.575 GHz)", "GPS L2 (1.227 GHz)"]
      : method === "RF Jamming"
        ? ["ISM 2.4 GHz", "ISM 5.8 GHz"]
        : [];
    const geom: CUASGeometry =
      a.geometry === "Sector" || a.geometry === "Cone" || a.geometry === "Beam" || a.geometry === "Hemisphere"
        ? a.geometry as CUASGeometry
        : az >= 360 ? "Hemisphere" : "Sector";
    patch({
      assetTypeId: a.assetTypeId, assetName: a.name, method,
      rangeM: range, coverageAzDeg: az, bands,
      geometry: geom,
      powerOutputW: parseInt(a.powerOutputW || "0") || 100,
    });
  }

  function formMissing(): string | null {
    if (!d.name.trim()) return "Task name is required";
    if (!d.assignee.trim()) return "Assignee is required";
    if (timeToMin(d.endTime) <= timeToMin(d.spawnTime)) return "End time must be after start";
    if (d.rangeM <= 0) return "Engagement range must be > 0";
    return null;
  }
  const missing = formMissing();

  function submit() {
    if (missing) return;
    setStage("VERIFYING");
    setTimeout(() => {
      const cs = findConflicts({
        cat: "CUAS",
        spawnTime: d.spawnTime, endTime: d.endTime,
        lat: d.lat, lng: d.lng, rangeM: d.rangeM,
        coverageAzDeg: d.coverageAzDeg, bearing: d.bearing,
        bands: d.bands,
      }, existingUas, existingCuas);
      setConflicts(cs);
      const hasCritical = cs.some((c) => c.severity === "Critical");
      setStage(hasCritical ? "CONFLICTS" : "ACCEPTED");
      if (!hasCritical) setTimeout(() => publish(cs.some((c) => c.severity === "Caution")), 1000);
    }, 1300);
  }
  function publish(saveAsDraft: boolean) {
    const task: CUASTask = {
      id: `CT_${Math.random().toString(36).slice(2, 8)}`,
      taskId: `CT-${2100 + Math.floor(Math.random() * 900)}`,
      name: d.name.trim(),
      state: saveAsDraft ? "Draft" : "Pending",
      priority: d.priority,
      assignee: d.assignee,
      approver: d.approver,
      package: "Nagrota Air Def.",
      assetTypeId: d.assetTypeId, assetName: d.assetName,
      method: d.method,
      lat: d.lat, lng: d.lng, altFt: d.altFt,
      altAgl: d.altAgl,
      rangeM: d.rangeM, coverageAzDeg: d.coverageAzDeg, bearing: d.bearing,
      bands: d.bands,
      powerOutputW: d.powerOutputW,
      distribution: d.distribution,
      geometry: d.geometry,
      behaviour: d.behaviour,
      spawnDate: d.spawnDate,
      spawnTime: d.spawnTime, endTime: d.endTime,
      objective: d.objective.trim() || undefined,
      createdAt: new Date().toISOString(),
    };
    onCreate(task);
  }

  return (
    <div role="dialog" aria-modal="true" style={{
      position: "fixed", inset: 0, zIndex: 50,
      backgroundColor: "#0b1020",
      fontFamily: FG, color: C.text, overflow: "hidden",
    }}>
      <CUASMap
        cuas={d}
        otherUas={existingUas}
        otherCuas={existingCuas}
        mapView={mapView}
        setMapView={setMapView}
        pickingDeploy={pickingDeploy}
        onMapPick={(lat, lng) => { patch({ lat, lng }); setPickingDeploy(false); }}
        onUpdate={(p) => patch(p)}
        rightPanelW={460}
      />

      <aside style={{
        position: "absolute", top: 0, right: 0, bottom: 0,
        width: 460,
        backgroundColor: C.surface,
        borderLeft: `1px solid ${C.border}`,
        boxShadow: "-12px 0 30px rgba(0,0,0,0.25)",
        display: "flex", flexDirection: "column",
        fontFamily: FG, color: C.text,
        zIndex: 2,
      }}>
        <div style={{ padding: "16px 16px", borderBottom: `1px solid ${C.border}`, flexShrink: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
            <button onClick={onClose} aria-label="Close" style={{
              width: 28, height: 28,
              display: "flex", alignItems: "center", justifyContent: "center",
              border: `1px solid ${C.border}`, backgroundColor: C.surface,
              borderRadius: 2, cursor: "pointer",
            }}>
              <X size={14} />
            </button>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 20, fontWeight: 700, color: C.text, fontFamily: FG }}>
                New CUAS Task
              </div>
              <div style={{ fontSize: 12, color: C.textMuted, marginTop: 4, fontFamily: FG }}>
                {cuasPhase === "FORM" ? "Step 1/3"
                  : cuasPhase === "LOCATION" ? "Step 2/3"
                  : "Step 3/3"}
              </div>
            </div>
            <StageChip stage={stage} criticalCount={criticalCount} cautionCount={cautionCount} />
          </div>
          {cuasPhase === "FORM" && <TaskTypeSelect value={currentType} onChange={onTypeChange} />}
        </div>

        <div style={{ flex: 1, overflow: "auto" }}>
          {cuasPhase === "PREVIEW" ? (
            <CUASPreview
              d={d}
              conflicts={previewConflicts}
              getMitigations={(c) => suggestMitigations(c, {
                cat: "CUAS",
                spawnTime: d.spawnTime, endTime: d.endTime,
                lat: d.lat, lng: d.lng, rangeM: d.rangeM,
                coverageAzDeg: d.coverageAzDeg, bearing: d.bearing,
                bands: d.bands,
              }, existingUas, existingCuas)}
              onApplyMitigation={(m) => {
                if (m.kind === "time") patch({ spawnTime: fmtClock(timeToMin(d.spawnTime) + m.deltaMin), endTime: fmtClock(timeToMin(d.endTime) + m.deltaMin) });
              }}
              onAcceptPartial={(s, e) =>
                patch({ pausedWindows: [...(d.pausedWindows ?? []), { startMin: s, endMin: e }] })
              }
              onEdit={() => setCuasPhase("LOCATION")}
            />
          ) : cuasPhase === "LOCATION" ? (
            /* ── PARAMETERS STEP — shape-aware single accordion ── */
            <ShapeParamsCard
              d={d}
              patch={patch}
              pickingDeploy={pickingDeploy}
              setPickingDeploy={setPickingDeploy}
            />
          ) : (<>
          <FormSection title="Info">
            <FormField label="Task name *">
              <Input value={d.name} onChange={(v) => patch({ name: v })}
                placeholder="e.g. Awantipur Perimeter RF Shield" />
            </FormField>
            <FormField label="Task Objective *">
              <Select value={d.method}
                onChange={(v) => patch({ method: v as CUASMethod })}
                options={CUAS_METHODS} />
            </FormField>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <FormField label="Assignee *">
                <Select value={d.assignee} onChange={(v) => patch({ assignee: v })} options={OPERATORS} />
              </FormField>
              <FormField label="Approver">
                <Select value={d.approver} onChange={(v) => patch({ approver: v })} options={OPERATORS} />
              </FormField>
            </div>
            <FormField label="Priority">
              <Select value={d.priority}
                onChange={(v) => patch({ priority: v as TaskPriority })}
                options={["Low", "Medium", "High", "Critical"]} />
            </FormField>
          </FormSection>

          <FormSection title="Date &amp; time">
            <FormField label="Date">
              <Input type="date" value={d.spawnDate} onChange={(v) => patch({ spawnDate: v })} />
            </FormField>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <FormField label="Start time"><Input value={d.spawnTime} onChange={(v) => patch({ spawnTime: v })} placeholder="hh:mm" /></FormField>
              <FormField label="End time"><Input value={d.endTime} onChange={(v) => patch({ endTime: v })} placeholder="hh:mm" /></FormField>
            </div>
          </FormSection>

          <FormSection title="Asset">
            <FormField label="CUAS asset *">
              <Select
                value={d.assetTypeId}
                onChange={setAsset}
                options={cuasAssets.map((a) => a.assetTypeId)}
              />
            </FormField>
          </FormSection>

          <FormSection title="Coverage envelope">
            {/* Geometry picker — visual cards */}
            <FormField label="Geometry">
              <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 8 }}>
                {(["Hemisphere", "Sector", "Cone", "Beam", "Omnidirectional"] as CUASGeometry[]).map((g) => {
                  const on = d.geometry === g;
                  const presets: Record<CUASGeometry, Partial<CuasDraft>> = {
                    Hemisphere:      { coverageAzDeg: 360, bearing: 0,   elevationDeg: 0  },
                    Sector:          { coverageAzDeg: 90,  bearing: 0,   elevationDeg: 0  },
                    Cone:            { coverageAzDeg: 45,  bearing: 0,   elevationDeg: 30 },
                    Beam:            { coverageAzDeg: 10,  bearing: 0,   elevationDeg: 45 },
                    Omnidirectional: { coverageAzDeg: 360, bearing: 0,   elevationDeg: 0  },
                  };
                  return (
                    <button key={g}
                      onClick={() => patch({ geometry: g, ...presets[g] })}
                      style={{
                        display: "flex", flexDirection: "column", alignItems: "center", gap: 4,
                        padding: "8px 4px",
                        border: `1px solid ${on ? C.primary : C.border}`,
                        backgroundColor: on ? `${C.primary}10` : C.surface,
                        color: on ? C.primary : C.text,
                        borderRadius: 2, cursor: "pointer", fontFamily: FG,
                      }}>
                      <GeometryGlyph kind={g} active={on} />
                      <span style={{ fontSize: 12, fontWeight: 600 }}>{g}</span>
                    </button>
                  );
                })}
              </div>
            </FormField>

            {/* Shared: range */}
            <FormField label="Engagement range / radius (km)">
              <Select
                value={kmLabel(d.rangeM)}
                onChange={(v) => {
                  const m = RANGE_OPTIONS.find((o) => o.label === v);
                  if (m) patch({ rangeM: m.value });
                }}
                options={RANGE_OPTIONS.map((o) => o.label)} />
            </FormField>

            {/* Shape-specific parameters */}
            {d.geometry === "Sector" && (
              <>
                <FormField label="Sector width (°)">
                  <Select
                    value={SECTOR_WIDTH_OPTIONS.find((o) => o.value === d.coverageAzDeg)?.label
                      ?? `${d.coverageAzDeg}°`}
                    onChange={(v) => {
                      const m = SECTOR_WIDTH_OPTIONS.find((o) => o.label === v);
                      if (m) patch({ coverageAzDeg: m.value });
                    }}
                    options={SECTOR_WIDTH_OPTIONS.filter((o) => o.value < 360).map((o) => o.label)} />
                </FormField>
                <FormField label="Bearing (sector centre) (°)">
                  <Select
                    value={BEARING_OPTIONS.find((o) => o.value === d.bearing)?.label
                      ?? `${d.bearing}°`}
                    onChange={(v) => {
                      const m = BEARING_OPTIONS.find((o) => o.label === v);
                      if (m) patch({ bearing: m.value });
                    }}
                    options={BEARING_OPTIONS.map((o) => o.label)} />
                </FormField>
              </>
            )}

            {(d.geometry === "Cone" || d.geometry === "Beam") && (
              <>
                <FormField label="Direction (Degrees)">
                  <Select
                    value={BEARING_OPTIONS.find((o) => o.value === d.bearing)?.label ?? `${d.bearing}°`}
                    onChange={(v) => {
                      const m = BEARING_OPTIONS.find((o) => o.label === v);
                      if (m) patch({ bearing: m.value });
                    }}
                    options={BEARING_OPTIONS.map((o) => o.label)} />
                </FormField>
                <FormField label="Elevation (Degrees)">
                  <Select
                    value={`${d.elevationDeg}°`}
                    onChange={(v) => patch({ elevationDeg: parseInt(v) || 0 })}
                    options={["0°", "10°", "20°", "30°", "45°", "60°", "75°", "90°"]} />
                </FormField>
                {d.geometry === "Cone" && (
                  <FormField label="Azimuth angle (Degrees)">
                    <Select
                      value={`${d.coverageAzDeg}°`}
                      onChange={(v) => patch({ coverageAzDeg: parseInt(v) || 0 })}
                      options={["15°", "30°", "45°", "60°", "90°", "120°"]} />
                  </FormField>
                )}
              </>
            )}

            {(d.geometry === "Hemisphere" || d.geometry === "Omnidirectional") && (
              <div style={{
                padding: "8px 12px",
                backgroundColor: C.surfaceAlt,
                border: `1px solid ${C.border}`,
                borderRadius: 2,
                fontSize: 12, color: C.textMuted, fontFamily: FG,
                display: "flex", alignItems: "center", gap: 8,
              }}>
                <Info size={12} color={C.textDim} />
                {d.geometry === "Hemisphere"
                  ? "Dome covers full 360° azimuth and up to zenith — only range is required."
                  : "Radiates equally in all directions on a horizontal plane — only range is required."}
              </div>
            )}
          </FormSection>

          <FormSection title="Frequency &amp; power">
            {(() => {
              const isNonRF = d.method === "Net Capture" || d.method === "Kinetic Interceptor" || d.method === "Laser DEW";

              const FREQ_RANGES: Array<{ label: string; hint: string; bands: RFBand[] }> = [
                { label: "None — non-RF",              hint: "",                             bands: [] },
                { label: "UHF (433 – 915 MHz)",        hint: "Long-range UAS control links", bands: ["433 MHz", "915 MHz"] },
                { label: "L-band GPS (1.2 – 1.6 GHz)", hint: "GPS navigation disruption",    bands: ["GPS L1 (1.575 GHz)", "GPS L2 (1.227 GHz)"] },
                { label: "ISM 2.4 GHz",                hint: "Hobby & commercial drones",    bands: ["ISM 2.4 GHz"] },
                { label: "ISM 5.8 GHz",                hint: "FPV video links",              bands: ["ISM 5.8 GHz"] },
                { label: "ISM Band (2.4 – 5.8 GHz)",   hint: "All hobby & FPV drones",       bands: ["ISM 2.4 GHz", "ISM 5.8 GHz"] },
                { label: "C-band (4 – 8 GHz)",         hint: "Tactical datalinks",           bands: ["C-band 5 GHz"] },
                { label: "X-band (8 – 12 GHz)",        hint: "Military platforms",           bands: ["X-band 8–12 GHz"] },
                { label: "Ku-band SATCOM (12 – 18 GHz)",hint: "Satellite comms",             bands: ["SATCOM Ku"] },
                { label: "Full spectrum",              hint: "All bands — maximum disruption", bands: ["433 MHz", "915 MHz", "GPS L1 (1.575 GHz)", "GPS L2 (1.227 GHz)", "ISM 2.4 GHz", "ISM 5.8 GHz", "C-band 5 GHz", "X-band 8–12 GHz", "SATCOM Ku"] },
              ];

              const POWER_OPTIONS: Array<{ label: string; value: number; levelColor: string; rangeHint: string }> = [
                { label: "0 W — Off",        value: 0,    levelColor: C.textDim,  rangeHint: "" },
                { label: "100 W",            value: 100,  levelColor: C.success,  rangeHint: "< 200 m" },
                { label: "250 W",            value: 250,  levelColor: C.success,  rangeHint: "< 350 m" },
                { label: "500 W",            value: 500,  levelColor: C.success,  rangeHint: "< 500 m" },
                { label: "750 W",            value: 750,  levelColor: C.warning,  rangeHint: "≈ 500 m – 1 km" },
                { label: "1,000 W",          value: 1000, levelColor: C.warning,  rangeHint: "≈ 750 m – 1.5 km" },
                { label: "2,000 W",          value: 2000, levelColor: C.warning,  rangeHint: "≈ 1 – 2 km" },
                { label: "3,000 W",          value: 3000, levelColor: "#f97316",  rangeHint: "≈ 2 – 3 km" },
                { label: "4,000 W",          value: 4000, levelColor: "#f97316",  rangeHint: "≈ 3 – 4 km" },
                { label: "5,000 W — Maximum",value: 5000, levelColor: C.danger,   rangeHint: "3 – 5 km+" },
              ];

              // match current bands to a range option
              const currentRange = FREQ_RANGES.find((r) =>
                r.bands.length === d.bands.length && r.bands.every((b) => d.bands.includes(b))
              ) ?? FREQ_RANGES[0];

              const selectedPower = POWER_OPTIONS.find((o) => o.value === d.powerOutputW) ?? POWER_OPTIONS[1];

              return (
                <>
                  <FormField label="Frequency range">
                    <Select
                      value={currentRange.label}
                      onChange={(v) => {
                        const r = FREQ_RANGES.find((o) => o.label === v);
                        if (r) patch({ bands: r.bands });
                      }}
                      options={FREQ_RANGES.map((r) => r.label)}
                    />
                  </FormField>

                  {!isNonRF && currentRange.bands.length > 0 && (
                    <FormField label="RF power output (W)">
                      <Select
                        value={selectedPower.label}
                        onChange={(v) => {
                          const opt = POWER_OPTIONS.find((o) => o.label === v);
                          if (opt) patch({ powerOutputW: opt.value });
                        }}
                        options={POWER_OPTIONS.map((o) => o.label)}
                      />
                    </FormField>
                  )}
                </>
              );
            })()}
          </FormSection>

          <FormSection title="Beam profile">
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <FormField label="Distribution">
                <Select value={d.distribution}
                  onChange={(v) => patch({ distribution: v as CUASDistribution })}
                  options={["Equal", "Tapered", "Concentrated", "Lobed"]} />
              </FormField>
              <FormField label="Behaviour">
                <Select value={d.behaviour}
                  onChange={(v) => patch({ behaviour: v as CUASBehaviour })}
                  options={["Continuous", "Pulsed", "Conditional", "Standby", "Reactive"]} />
              </FormField>
            </div>
          </FormSection>

          <FormSection title="Description">
            <Textarea value={d.objective} onChange={(v) => patch({ objective: v })}
              placeholder="What is this CUAS deployment defending? Notes for the approver." rows={4} />
          </FormSection>
          </>)}
        </div>

        <div style={{
          padding: "12px 16px",
          borderTop: `1px solid ${C.border}`,
          backgroundColor: C.surfaceAlt, flexShrink: 0,
        }}>
          {cuasPhase === "FORM" && (
            <>
              <div style={{ fontSize: 12, color: missing ? C.warning : C.textMuted, marginBottom: 8, fontFamily: FG }}>
                {missing ?? "All set — continue to set the deployment location."}
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button onClick={onClose} style={{ ...ghostBtn, flex: 1, justifyContent: "center" }}>Cancel</button>
                <button disabled={!!missing} onClick={() => setCuasPhase("LOCATION")}
                  style={{ ...primaryBtn, flex: 2, justifyContent: "center", opacity: missing ? 0.5 : 1, cursor: missing ? "not-allowed" : "pointer" }}>
                  Set location <ArrowRight size={13} style={{ marginLeft: 4 }} />
                </button>
              </div>
            </>
          )}
          {cuasPhase === "LOCATION" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <button onClick={() => { setPickingDeploy(false); setCuasPhase("PREVIEW"); }}
                style={{
                  width: "100%",
                  padding: "16px 0",
                  border: "none",
                  borderRadius: "var(--radius-button)",
                  backgroundColor: "var(--primary)",
                  color: "var(--primary-foreground)",
                  fontFamily: FG, fontSize: 14, fontWeight: 700,
                  cursor: "pointer",
                }}>
                Next
              </button>
              <button onClick={() => setCuasPhase("FORM")}
                style={{
                  width: "100%",
                  padding: "16px 0",
                  border: `1px solid ${C.borderHi}`,
                  borderRadius: 2,
                  backgroundColor: "#ffffff",
                  color: "#0f172a",
                  fontFamily: FG, fontSize: 14, fontWeight: 700,
                  cursor: "pointer",
                }}>
                Back
              </button>
            </div>
          )}
          {cuasPhase === "PREVIEW" && (
            <>
              <div style={{ fontSize: 12, color: C.textMuted, marginBottom: 8, fontFamily: FG }}>
                Review everything, then submit for airspace verification.
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button onClick={() => setCuasPhase("LOCATION")} style={{ ...ghostBtn, flex: 1, justifyContent: "center" }}>
                  <ArrowLeft size={13} style={{ marginRight: 4 }} /> Back
                </button>
                <button disabled={stage !== "DRAFTING"} onClick={submit}
                  style={{ ...primaryBtn, flex: 2, justifyContent: "center", opacity: stage !== "DRAFTING" ? 0.5 : 1, cursor: stage !== "DRAFTING" ? "not-allowed" : "pointer" }}>
                  <ShieldCheck size={13} style={{ marginRight: 4 }} /> Submit for verification
                </button>
              </div>
            </>
          )}
        </div>
      </aside>

      {stage !== "DRAFTING" && (
        <VerifyOverlay
          stage={stage}
          conflicts={conflicts}
          onEdit={() => setStage("DRAFTING")}
          onForceDraft={() => publish(true)}
          getMitigations={(c) => suggestMitigations(c, {
            cat: "CUAS",
            spawnTime: d.spawnTime, endTime: d.endTime,
            lat: d.lat, lng: d.lng, rangeM: d.rangeM,
            coverageAzDeg: d.coverageAzDeg, bearing: d.bearing,
            bands: d.bands,
          }, existingUas, existingCuas)}
          onApplyMitigation={(m) => {
            if (m.kind === "time") {
              patch({
                spawnTime: fmtClock(timeToMin(d.spawnTime) + m.deltaMin),
                endTime:   fmtClock(timeToMin(d.endTime)   + m.deltaMin),
              });
            } else if (m.kind === "freq") {
              // for CUAS, swap one of the conflicting bands for the suggested one
              patch({ bands: [...new Set([...d.bands.filter((b) => !c0(conflicts).includes(b)), m.band])] });
            }
            setStage("DRAFTING");
          }}
        />
      )}
    </div>
  );
}
function c0(cs: AirspaceConflict[]): RFBand[] { return cs.flatMap((c) => c.bandsOverlap ?? []); }

/* =========================================================================
   CUAS PREVIEW (read-only summary before submit)
   ========================================================================= */
function CUASPreview({ d, conflicts, getMitigations, onApplyMitigation, onAcceptPartial, onEdit }: {
  d: CuasDraft;
  conflicts: AirspaceConflict[];
  getMitigations: (c: AirspaceConflict) => Mitigation[];
  onApplyMitigation: (m: Mitigation) => void;
  onAcceptPartial?: (startMin: number, endMin: number) => void;
  onEdit?: () => void;
}) {
  const ca = cuasAssets.find((a) => a.assetTypeId === d.assetTypeId);
  return (
    <div style={{ padding: "var(--space-5)", display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
      <ConflictPreviewBanner
        conflicts={conflicts}
        getMitigations={getMitigations}
        onApplyMitigation={onApplyMitigation}
        onEdit={onEdit}
        draftStartMin={timeToMin(d.spawnTime)}
        draftEndMin={timeToMin(d.endTime)}
        onAcceptPartial={onAcceptPartial}
        pausedWindows={d.pausedWindows ?? []}
      />
      <DetailSection label="Info">
        <DetailRow label="Task name"      value={d.name || "—"} />
        <DetailRow label="Task Objective" value={d.method} />
        <DetailRow label="Assignee"       value={d.assignee} />
        <DetailRow label="Approver"       value={d.approver} />
        <DetailRow label="Priority"       value={d.priority} last />
      </DetailSection>

      <DetailSection label="Date &amp; time">
        <DetailRow label="Date"       value={d.spawnDate || "—"} />
        <DetailRow label="Start time" value={d.spawnTime} />
        <DetailRow label="End time"   value={d.endTime} last />
      </DetailSection>

      <DetailSection label="Asset">
        <DetailRow label="Asset ID"    value={d.assetTypeId} />
        <DetailRow label="Asset"       value={d.assetName} />
        <DetailRow label="Class"       value={ca?.assetClass ?? "—"} />
        <DetailRow label="Power source" value={ca?.powerSource ?? "—"} last />
      </DetailSection>

      <DetailSection label="Deployment">
        <DetailRow label="Lat / Lng" value={`${d.lat.toFixed(4)}, ${d.lng.toFixed(4)}`} />
        <DetailRow label="Altitude"
          value={`${d.altFt.toLocaleString()} ft ${d.altAgl ? "AGL" : "MSL"}`} last />
      </DetailSection>

      <DetailSection label="Coverage">
        <DetailRow label="Range / radius" value={`${(d.rangeM / 1000).toFixed(1)} km`} />
        <DetailRow label="Sector width"   value={`${d.coverageAzDeg}°`} />
        <DetailRow label="Bearing"        value={d.coverageAzDeg >= 360 ? "—" : `${d.bearing}°`} />
        <DetailRow label="Geometry"       value={d.geometry} last />
      </DetailSection>

      <DetailSection label="Frequency &amp; power">
        <DetailRow label="Power output" value={`${d.powerOutputW.toLocaleString()} W`} />
        <DetailRow last label="Active bands" valueNode={
          d.bands.length === 0 ? <span style={{ fontWeight: 400, color: "var(--muted-foreground)" }}>None — non-RF method</span>
          : <div style={{ display: "flex", flexWrap: "wrap", gap: 4, justifyContent: "flex-end" }}>
            {d.bands.map((b) => (
              <span key={b} style={{
                padding: "4px 8px", backgroundColor: `${C.warning}15`,
                color: C.warning, borderRadius: 2,
                fontSize: 12, fontWeight: 600, fontFamily: FG,
              }}>{b}</span>
            ))}
          </div>
        } />
      </DetailSection>

      <DetailSection label="Beam profile">
        <DetailRow label="Distribution" value={d.distribution} />
        <DetailRow label="Behaviour"    value={d.behaviour} last />
      </DetailSection>

      {d.objective && (
        <DetailSection label="Description">
          <DetailRow last label="Notes" valueNode={
            <span style={{ fontWeight: 400, lineHeight: "20px" }}>{d.objective}</span>
          } />
        </DetailSection>
      )}
    </div>
  );
}

/* =========================================================================
   SHAPE PARAMS CARD — single accordion shown in CUAS LOCATION step.
   Title matches the selected geometry. Fields adapt to shape.
   ========================================================================= */
function ShapeParamsCard({
  d, patch, pickingDeploy, setPickingDeploy,
}: {
  d: CuasDraft;
  patch: (p: Partial<CuasDraft>) => void;
  pickingDeploy: boolean;
  setPickingDeploy: (v: boolean | ((p: boolean) => boolean)) => void;
}) {
  const [open, setOpen] = useState(true);

  const SHAPE_LABEL: Record<CUASGeometry, string> = {
    Hemisphere:      "Hemisphere Dome",
    Sector:          "Sector Fan",
    Cone:            "Cone Path",
    Beam:            "Electro-Magnetic Field Path",
    Omnidirectional: "Omnidirectional Plane",
  };

  const showDirection = d.geometry === "Sector" || d.geometry === "Cone" || d.geometry === "Beam";
  const showElevation = d.geometry === "Cone" || d.geometry === "Beam";
  const showAzimuth   = d.geometry === "Cone";          // Beam width is hardware-fixed
  const showSectorWidth = d.geometry === "Sector";

  const bearingLabel = (deg: number) => {
    const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
    const idx = Math.round(((deg % 360) / 45)) % 8;
    return `${deg}° ${dirs[idx]}`;
  };

  return (
    <div style={{ padding: "16px" }}>
      <div style={{
        border: `1px solid ${C.border}`,
        borderRadius: 2,
        backgroundColor: C.surface,
        overflow: "hidden",
      }}>
        {/* accordion header */}
        <button
          onClick={() => setOpen((o) => !o)}
          style={{
            width: "100%",
            display: "flex", alignItems: "center", justifyContent: "space-between",
            padding: "16px",
            border: "none", backgroundColor: "transparent",
            cursor: "pointer", fontFamily: FG, color: C.text,
            fontSize: 14, fontWeight: 700,
          }}>
          {SHAPE_LABEL[d.geometry]}
          {open ? <ChevronUp size={16} color={C.textMuted} /> : <ChevronDown size={16} color={C.textMuted} />}
        </button>

        {open && (
          <div style={{
            padding: "0 16px 16px",
            borderTop: `1px solid ${C.border}`,
            paddingTop: 16,
            display: "flex", flexDirection: "column", gap: 16,
          }}>
            {/* Location */}
            <div>
              <div style={{
                fontSize: 14, fontWeight: 500, color: C.textMuted,
                marginBottom: 8, fontFamily: FG,
              }}>Location</div>
              <div style={{
                display: "flex", alignItems: "center", gap: 8,
              }}>
                <div style={{
                  flex: 1,
                  padding: "12px 12px",
                  border: `1px solid ${C.border}`,
                  borderRadius: 2,
                  fontSize: 14, fontFamily: FG, color: C.text,
                  fontVariantNumeric: "tabular-nums",
                }}>
                  {d.lat.toFixed(6)}, {d.lng.toFixed(6)}
                </div>
                <button
                  onClick={() => setPickingDeploy((v) => !v)}
                  title="Re-pick on map"
                  style={{
                    width: 36, height: 36, flexShrink: 0,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    border: `1px solid ${pickingDeploy ? C.primary : C.border}`,
                    borderRadius: 2,
                    backgroundColor: pickingDeploy ? `${C.primary}10` : C.surface,
                    color: pickingDeploy ? C.primary : C.text,
                    cursor: "pointer",
                  }}>
                  <Crosshair size={14} />
                </button>
              </div>
            </div>

            {/* Altitude */}
            <div>
              <div style={{
                fontSize: 14, fontWeight: 500, color: C.textMuted,
                marginBottom: 8, fontFamily: FG,
              }}>Altitude ({d.altAgl ? "m AGL" : "m MSL"})</div>
              <Input type="number" value={String(d.altFt)}
                onChange={(v) => patch({ altFt: parseInt(v) || 0 })} placeholder="e.g. 120 m" />
            </div>

            {/* Direction (Sector / Cone / Beam) */}
            {showDirection && (
              <div>
                <div style={{
                  fontSize: 14, fontWeight: 500, color: C.textMuted,
                  marginBottom: 8, fontFamily: FG,
                }}>Direction (Degrees)</div>
                <div style={{
                  padding: "12px 12px",
                  border: `1px solid ${C.border}`,
                  borderRadius: 2,
                  fontSize: 14, fontFamily: FG, color: C.text,
                  fontVariantNumeric: "tabular-nums",
                }}>
                  {bearingLabel(d.bearing)}
                </div>
              </div>
            )}

            {/* Elevation (Cone / Beam) */}
            {showElevation && (
              <div>
                <div style={{
                  fontSize: 14, fontWeight: 500, color: C.textMuted,
                  marginBottom: 8, fontFamily: FG,
                }}>Elevation (Degrees)</div>
                <div style={{
                  padding: "12px 12px",
                  border: `1px solid ${C.border}`,
                  borderRadius: 2,
                  fontSize: 14, fontFamily: FG, color: C.text,
                  fontVariantNumeric: "tabular-nums",
                }}>
                  {d.elevationDeg}°
                </div>
              </div>
            )}

            {/* Azimuth angle (Cone / Beam) — cone aperture */}
            {showAzimuth && (
              <div>
                <div style={{
                  fontSize: 14, fontWeight: 500, color: C.textMuted,
                  marginBottom: 8, fontFamily: FG,
                }}>{d.geometry === "Beam" ? "Beam Width (Degrees)" : "Azimuth Angle (Degrees)"}</div>
                <div style={{
                  padding: "12px 12px",
                  border: `1px solid ${C.border}`,
                  borderRadius: 2,
                  fontSize: 14, fontFamily: FG, color: C.text,
                  fontVariantNumeric: "tabular-nums",
                }}>
                  {d.coverageAzDeg}°
                </div>
              </div>
            )}

            {/* Sector width */}
            {showSectorWidth && (
              <div>
                <div style={{
                  fontSize: 14, fontWeight: 500, color: C.textMuted,
                  marginBottom: 8, fontFamily: FG,
                }}>Sector Width (Degrees)</div>
                <div style={{
                  padding: "12px 12px",
                  border: `1px solid ${C.border}`,
                  borderRadius: 2,
                  fontSize: 14, fontFamily: FG, color: C.text,
                  fontVariantNumeric: "tabular-nums",
                }}>
                  {d.coverageAzDeg}°
                </div>
              </div>
            )}

            {/* Range — always shown */}
            <div>
              <div style={{
                fontSize: 14, fontWeight: 500, color: C.textMuted,
                marginBottom: 8, fontFamily: FG,
              }}>Range (km)</div>
              <div style={{
                padding: "12px 12px",
                border: `1px solid ${C.border}`,
                borderRadius: 2,
                fontSize: 14, fontFamily: FG, color: C.text,
                fontVariantNumeric: "tabular-nums",
              }}>
                {(d.rangeM / 1000).toFixed(1)} km
              </div>
            </div>

            {/* Hint — adjust on the map */}
            <div style={{
              marginTop: 4,
              padding: "8px 12px",
              backgroundColor: `${C.primary}08`,
              border: `1px solid ${C.primary}30`,
              borderRadius: 2,
              fontSize: 12, color: C.primary,
              fontFamily: FG,
              display: "flex", alignItems: "flex-start", gap: 8,
            }}>
              <Info size={12} style={{ flexShrink: 0, marginTop: 4 }} />
              <span style={{ lineHeight: 1.5, color: C.textMuted }}>
                Drag the handles on the map to adjust range
                {showDirection ? ", direction" : ""}
                {showElevation ? ", elevation" : ""}
                {(showAzimuth || showSectorWidth) ? " and width" : ""}
                {d.geometry === "Beam" ? ". Beam width is fixed by the asset." : "."}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* =========================================================================
   CUAS MAP — satellite tiles + sector cone visualization
   ========================================================================= */
function CUASMap({
  cuas, otherUas, otherCuas, mapView, setMapView, pickingDeploy, onMapPick, onUpdate, rightPanelW = 0,
}: {
  cuas: CuasDraft;
  otherUas: FlightTask[];
  otherCuas: CUASTask[];
  mapView: MapView;
  setMapView: (v: MapView) => void;
  pickingDeploy: boolean;
  onMapPick: (lat: number, lng: number) => void;
  onUpdate?: (p: Partial<CuasDraft>) => void;
  rightPanelW?: number;
}) {
  const svgRef = useRef<SVGSVGElement>(null);
  type DragKind = null | "range" | "bearing" | "width" | "elevation";
  const [dragging, setDragging] = useState<DragKind>(null);
  const W = 1200, H = 800;
  function project(lat: number, lng: number) {
    const { xN, yN } = projectNorm(lat, lng);
    return { x: xN * W, y: yN * H };
  }
  const pxPerMeter = (W / (TILE_BOUNDS.maxLng - TILE_BOUNDS.minLng)) / 111000;

  function handleSvgClick(evt: React.MouseEvent<SVGSVGElement>) {
    if (!pickingDeploy || mapView === "3D") return;
    const svg = evt.currentTarget;
    const rect = svg.getBoundingClientRect();
    const xN = (evt.clientX - rect.left) / rect.width;
    const yN = (evt.clientY - rect.top)  / rect.height;
    const { lat, lng } = unprojectNorm(xN, yN);
    onMapPick(lat, lng);
  }

  function sectorPath(cx: number, cy: number, rPx: number, az: number, width: number) {
    if (width >= 360) {
      return `M ${cx - rPx} ${cy} A ${rPx} ${rPx} 0 1 1 ${cx + rPx} ${cy} A ${rPx} ${rPx} 0 1 1 ${cx - rPx} ${cy} Z`;
    }
    const start = az - width / 2;
    const end   = az + width / 2;
    const sRad = (start - 90) * Math.PI / 180;
    const eRad = (end   - 90) * Math.PI / 180;
    const sx = cx + rPx * Math.cos(sRad), sy = cy + rPx * Math.sin(sRad);
    const ex = cx + rPx * Math.cos(eRad), ey = cy + rPx * Math.sin(eRad);
    const large = width > 180 ? 1 : 0;
    return `M ${cx} ${cy} L ${sx} ${sy} A ${rPx} ${rPx} 0 ${large} 1 ${ex} ${ey} Z`;
  }

  const dep = project(cuas.lat, cuas.lng);
  const rPx = cuas.rangeM * pxPerMeter;

  // Drag handlers — convert pointer events to map updates
  useEffect(() => {
    if (!dragging || !onUpdate) return;
    function move(e: PointerEvent) {
      const svg = svgRef.current;
      if (!svg) return;
      const rect = svg.getBoundingClientRect();
      const vx = ((e.clientX - rect.left) / rect.width)  * W;
      const vy = ((e.clientY - rect.top)  / rect.height) * H;
      const dx = vx - dep.x;
      const dy = vy - dep.y;
      const dist = Math.hypot(dx, dy);
      const ang = ((Math.atan2(dx, -dy) * 180 / Math.PI) + 360) % 360;
      if (dragging === "range") {
        const meters = Math.max(500, Math.min(20000, dist / pxPerMeter));
        onUpdate({ rangeM: Math.round(meters / 100) * 100 });
      } else if (dragging === "bearing") {
        onUpdate({ bearing: Math.round(ang / 5) * 5 });
      } else if (dragging === "width") {
        let off = ((ang - cuas.bearing + 540) % 360) - 180;
        const half = Math.abs(off);
        const w = Math.max(5, Math.min(360, Math.round((half * 2) / 5) * 5));
        onUpdate({ coverageAzDeg: w });
      } else if (dragging === "elevation") {
        // Vertical slider on the right edge — map mouseY into 0–90°
        const r = svg.getBoundingClientRect();
        const ratio = 1 - Math.max(0, Math.min(1, (e.clientY - r.top - 80) / (r.height - 160)));
        onUpdate({ elevationDeg: Math.round(ratio * 90 / 5) * 5 });
      }
    }
    function up() { setDragging(null); }
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup",   up);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup",   up);
    };
  }, [dragging, dep.x, dep.y, pxPerMeter, cuas.bearing, onUpdate]);

  // Handle anchor positions
  const bearingRad = ((cuas.bearing - 90) * Math.PI) / 180;
  const rangeHandle   = { x: dep.x + rPx * Math.cos(bearingRad), y: dep.y + rPx * Math.sin(bearingRad) };
  const bearingHandle = { x: dep.x + (rPx * 0.55) * Math.cos(bearingRad), y: dep.y + (rPx * 0.55) * Math.sin(bearingRad) };
  // Width handle at clockwise edge of sector
  const widthAng = ((cuas.bearing + cuas.coverageAzDeg / 2) - 90) * Math.PI / 180;
  const widthHandle = { x: dep.x + rPx * Math.cos(widthAng), y: dep.y + rPx * Math.sin(widthAng) };

  const showDirection = cuas.geometry === "Sector" || cuas.geometry === "Cone" || cuas.geometry === "Beam";
  const showWidth     = cuas.geometry === "Sector" || cuas.geometry === "Cone"; // Beam width is fixed
  const showElevation = cuas.geometry === "Cone" || cuas.geometry === "Beam";

  return (
    <div style={{
      position: "absolute", inset: 0, backgroundColor: "#0b1020",
      cursor: pickingDeploy && mapView === "2D" ? "crosshair" : "default",
    }}>
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <div style={{
          position: "absolute", inset: 0,
          transform: mapView === "3D" ? "perspective(1500px) rotateX(50deg)" : "none",
          transformOrigin: "50% 100%", transition: "transform 400ms ease",
        }}>
          <SatelliteTiles />
          <div style={{ position: "absolute", inset: 0, backgroundColor: "rgba(0,0,0,0.55)" }} />
        </div>
      </div>

      <div style={{
        position: "absolute", inset: 0,
        transform: mapView === "3D" ? "perspective(1500px) rotateX(50deg)" : "none",
        transformOrigin: "50% 100%", transition: "transform 400ms ease",
      }}>
        <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid meet"
          onClick={handleSvgClick}
          style={{ width: "100%", height: "100%", display: "block" }}>

          {/* faint other tasks for context */}
          {otherUas.filter((t) => t.state === "Active" || t.state === "Scheduled").map((t) => {
            const r = t.waypoints;
            if (r.length < 2) return null;
            const dPath = r.map((w, i) => {
              const p = project(w.lat, w.lng);
              return `${i === 0 ? "M" : "L"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
            }).join(" ");
            return <path key={t.id} d={dPath} fill="none" stroke="#ffffff" strokeWidth={1.4} strokeDasharray="4 3" opacity={0.35} />;
          })}
          {otherCuas.filter((t) => t.state === "Active" || t.state === "Scheduled").map((t) => {
            const p = project(t.lat, t.lng);
            const r = t.rangeM * pxPerMeter;
            return (
              <g key={t.id} opacity={0.35}>
                <path d={sectorPath(p.x, p.y, r, t.bearing, t.coverageAzDeg)}
                  fill={C.warning} fillOpacity={0.08}
                  stroke={C.warning} strokeWidth={1.2} strokeDasharray="4 3" />
                <circle cx={p.x} cy={p.y} r={4} fill={C.warning} stroke="#ffffff" strokeWidth={1.5} />
              </g>
            );
          })}

          {/* draft sector */}
          <path d={sectorPath(dep.x, dep.y, rPx, cuas.bearing, cuas.coverageAzDeg)}
            fill={C.warning} fillOpacity={0.2}
            stroke={C.warning} strokeWidth={2.2} strokeDasharray="6 3" />

          {/* Bearing direction stem (for sector/cone/beam) */}
          {showDirection && (
            <line
              x1={dep.x} y1={dep.y}
              x2={rangeHandle.x} y2={rangeHandle.y}
              stroke="#ffffff" strokeOpacity={0.7} strokeWidth={1.5}
              strokeDasharray="3 3"
              pointerEvents="none"
            />
          )}

          {/* Deployment marker */}
          <circle cx={dep.x} cy={dep.y} r={9} fill={C.warning} stroke="#ffffff" strokeWidth={2.5} />
          <circle cx={dep.x} cy={dep.y} r={16} fill="none" stroke="#ffffff" strokeOpacity={0.6} strokeWidth={1.5} />

          {/* === INTERACTIVE HANDLES === */}
          {onUpdate && mapView === "2D" && (
            <>
              {/* Range handle — outer edge along bearing */}
              <g
                onPointerDown={(e) => { e.stopPropagation(); setDragging("range"); }}
                style={{ cursor: "ew-resize" }}
              >
                <circle cx={rangeHandle.x} cy={rangeHandle.y} r={14}
                  fill="rgba(15,23,42,0)" />
                <circle cx={rangeHandle.x} cy={rangeHandle.y} r={9}
                  fill="#ffffff" stroke={C.warning} strokeWidth={2.5} />
                <circle cx={rangeHandle.x} cy={rangeHandle.y} r={3.5}
                  fill={C.warning} />
              </g>
              {/* Range value badge */}
              <foreignObject x={rangeHandle.x - 30} y={rangeHandle.y - 36} width={60} height={20}
                style={{ pointerEvents: "none" }}>
                <div style={{
                  textAlign: "center",
                  padding: "0px 8px",
                  backgroundColor: "rgba(15,23,42,0.9)",
                  color: "#fff",
                  fontSize: 12, fontWeight: 700, fontFamily: FG,
                  borderRadius: 2,
                  border: `1px solid ${C.warning}`,
                  whiteSpace: "nowrap",
                }}>
                  {(cuas.rangeM / 1000).toFixed(1)} km
                </div>
              </foreignObject>

              {/* Bearing handle — midpoint stem (only when direction matters) */}
              {showDirection && (
                <>
                  <g
                    onPointerDown={(e) => { e.stopPropagation(); setDragging("bearing"); }}
                    style={{ cursor: "grab" }}
                  >
                    <circle cx={bearingHandle.x} cy={bearingHandle.y} r={12}
                      fill="rgba(15,23,42,0)" />
                    <circle cx={bearingHandle.x} cy={bearingHandle.y} r={7}
                      fill={C.primary} stroke="#ffffff" strokeWidth={2} />
                  </g>
                  <foreignObject x={bearingHandle.x - 30} y={bearingHandle.y + 10} width={60} height={20}
                    style={{ pointerEvents: "none" }}>
                    <div style={{
                      textAlign: "center",
                      padding: "0px 8px",
                      backgroundColor: "rgba(15,23,42,0.9)",
                      color: "#fff",
                      fontSize: 12, fontWeight: 700, fontFamily: FG,
                      borderRadius: 2,
                      border: `1px solid ${C.primary}`,
                      whiteSpace: "nowrap",
                    }}>
                      {cuas.bearing}°
                    </div>
                  </foreignObject>
                </>
              )}

              {/* Width handle — at the clockwise edge of the sector */}
              {showWidth && cuas.coverageAzDeg < 360 && (
                <>
                  <g
                    onPointerDown={(e) => { e.stopPropagation(); setDragging("width"); }}
                    style={{ cursor: "crosshair" }}
                  >
                    <circle cx={widthHandle.x} cy={widthHandle.y} r={14}
                      fill="rgba(15,23,42,0)" />
                    <rect x={widthHandle.x - 7} y={widthHandle.y - 7} width={14} height={14}
                      fill="#ffffff" stroke={C.warning} strokeWidth={2}
                      transform={`rotate(45 ${widthHandle.x} ${widthHandle.y})`} />
                  </g>
                  <foreignObject x={widthHandle.x - 30} y={widthHandle.y - 36} width={60} height={20}
                    style={{ pointerEvents: "none" }}>
                    <div style={{
                      textAlign: "center",
                      padding: "0px 8px",
                      backgroundColor: "rgba(15,23,42,0.9)",
                      color: "#fff",
                      fontSize: 12, fontWeight: 700, fontFamily: FG,
                      borderRadius: 2,
                      border: `1px solid ${C.warning}`,
                      whiteSpace: "nowrap",
                    }}>
                      {cuas.coverageAzDeg}°
                    </div>
                  </foreignObject>
                </>
              )}
            </>
          )}
        </svg>
      </div>

      {mapView === "2D" && (
        <div style={{ position: "absolute", inset: 0, pointerEvents: "none", paddingRight: rightPanelW }}>
          <div style={{
            position: "absolute",
            left: `${(dep.x / W) * 100}%`, top: `${(dep.y / H) * 100}%`,
            transform: "translate(14px, -50%)",
            display: "flex", alignItems: "center", gap: 4,
            padding: "4px 8px",
            backgroundColor: "rgba(15,23,42,0.85)", color: "#ffffff",
            border: `1px solid ${C.warning}`, borderRadius: 2,
            fontSize: 12, fontWeight: 600, fontFamily: FG,
            whiteSpace: "nowrap", boxShadow: "0 2px 4px rgba(0,0,0,0.25)",
          }}>
            <ShieldCheck size={10} color={C.warning} />
            {cuas.assetName} · {cuas.method}
          </div>
        </div>
      )}

      {/* Elevation slider — vertical scale on right (Cone / Beam only) */}
      {showElevation && mapView === "2D" && onUpdate && (
        <div style={{
          position: "absolute",
          right: rightPanelW + 16, top: 80, bottom: 80,
          width: 44, zIndex: 5,
          display: "flex", flexDirection: "column", alignItems: "center",
          fontFamily: FG, color: "#fff",
        }}>
          <div style={{
            fontSize: 12, fontWeight: 700, letterSpacing: 0.4,
            textTransform: "uppercase", marginBottom: 8, color: "#cbd5e1",
            textAlign: "center", lineHeight: 1.2,
          }}>
            Elevation
          </div>
          <div style={{
            flex: 1, width: 24,
            backgroundColor: "rgba(15,23,42,0.85)",
            border: "1px solid rgba(255,255,255,0.2)",
            borderRadius: 2,
            position: "relative",
            cursor: "ns-resize",
            pointerEvents: "auto",
          }}
            onPointerDown={(e) => { e.stopPropagation(); setDragging("elevation"); }}
          >
            {/* track ticks */}
            {[0, 30, 45, 60, 90].map((deg) => (
              <div key={deg} style={{
                position: "absolute",
                left: -3, right: -3,
                top: `${(1 - deg/90) * 100}%`,
                height: 1, backgroundColor: "rgba(255,255,255,0.25)",
              }} />
            ))}
            {/* current value indicator */}
            <div style={{
              position: "absolute",
              left: -3, right: -3,
              top: `calc(${(1 - cuas.elevationDeg/90) * 100}% - 2px)`,
              height: 4,
              backgroundColor: C.primary,
              borderRadius: 2,
              boxShadow: `0 0 6px ${C.primary}`,
            }} />
          </div>
          <div style={{
            marginTop: 8, padding: "4px 8px",
            backgroundColor: "rgba(15,23,42,0.9)",
            border: `1px solid ${C.primary}`,
            borderRadius: 2,
            fontSize: 12, fontWeight: 700,
            fontVariantNumeric: "tabular-nums",
            color: "#fff",
          }}>
            {cuas.elevationDeg}°
          </div>
        </div>
      )}

      <div style={{
        position: "absolute", bottom: 16, left: 16,
        padding: "4px 12px",
        backgroundColor: "rgba(15,23,42,0.85)", color: "#ffffff",
        border: "1px solid rgba(255,255,255,0.2)", borderRadius: 2,
        fontSize: 12, fontWeight: 600, fontFamily: FG,
        display: "flex", alignItems: "center", gap: 8,
      }}>
        <Crosshair size={11} /> Nagrota Cantonment · Kashmir Sector
      </div>
      <div style={{
        position: "absolute", bottom: 16, left: 16 + 220,
        display: "flex", gap: 0,
        backgroundColor: "rgba(15,23,42,0.85)",
        border: "1px solid rgba(255,255,255,0.2)", borderRadius: 2, overflow: "hidden",
      }}>
        {(["2D", "3D"] as MapView[]).map((v) => {
          const active = mapView === v;
          return (
            <button key={v} onClick={() => setMapView(v)} style={{
              padding: "4px 16px",
              backgroundColor: active ? "#ffffff" : "transparent",
              color: active ? "#0f172a" : "#ffffff",
              border: "none", fontSize: 12, fontWeight: 700, fontFamily: FG, cursor: "pointer",
            }}>
              {v}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* =========================================================================
   CUAS DETAIL SIDE PANEL  —  matches the UAS-catalogue layout
   ========================================================================= */
function CUASDetailSidePanel({
  task, onClose, onTransition,
}: {
  task: CUASTask;
  onClose: () => void;
  onTransition: (next: FlightTaskState) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const ca = cuasAssets.find((a) => a.assetTypeId === task.assetTypeId);

  const transitions: Array<{ to: FlightTaskState; label: string; Icon: React.ComponentType<{ size?: number }>; danger?: boolean }> = [];
  if (task.state === "Draft")     transitions.push({ to: "Pending",   label: "Submit for approval", Icon: CheckSquare });
  if (task.state === "Pending")   transitions.push({ to: "Scheduled", label: "Approve",             Icon: CheckCircle2 });
  if (task.state === "Pending")   transitions.push({ to: "Aborted",   label: "Reject",              Icon: Ban, danger: true });
  if (task.state === "Scheduled") transitions.push({ to: "Active",    label: "Activate now",        Icon: Play });
  if (task.state === "Scheduled") transitions.push({ to: "Aborted",   label: "Cancel",              Icon: Ban, danger: true });
  if (task.state === "Active")    transitions.push({ to: "Completed", label: "Mark complete",       Icon: CheckCircle2 });
  if (task.state === "Active")    transitions.push({ to: "Aborted",   label: "Abort task",          Icon: Ban, danger: true });

  return (
    <div style={{
      flexShrink: 0, width: expanded ? "75vw" : 360, minWidth: 360,
      height: "100%",
      display: "flex", flexDirection: "column",
      backgroundColor: "var(--card)",
      borderLeft: "1px solid var(--border)",
      boxShadow: "var(--elevation-md)",
      transition: "width 220ms ease", fontFamily: FG,
    }}>
      <div style={{
        flexShrink: 0,
        borderBottom: "1px solid var(--border)",
        display: "flex", alignItems: "flex-start", gap: "var(--space-2)",
        padding: "var(--space-5) var(--space-5) var(--space-4)",
      }}>
        <div style={{ flex: "1 1 0%", minWidth: 0,
          display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
          <span style={{
            fontSize: "var(--text-title)", fontFamily: FG, fontWeight: 600,
            lineHeight: "28px", color: "var(--foreground)", wordBreak: "break-word",
          }}>{task.name}</span>
          <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)", flexWrap: "wrap" }}>
            <span style={{
              fontSize: "var(--text-xs)", fontFamily: FG, fontWeight: 500,
              padding: "4px 8px", borderRadius: 2,
              backgroundColor: `${C.warning}15`, color: C.warning,
              whiteSpace: "nowrap",
            }}>
              CUAS · {task.method}
            </span>
            <span style={{ fontSize: "var(--text-xs)", fontFamily: FG, fontWeight: 400,
              color: "var(--muted-foreground)" }}>
              {task.taskId} · {task.assetTypeId} · {task.assetName}
            </span>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 4, flexShrink: 0 }}>
          <button onClick={() => setExpanded((e) => !e)} title={expanded ? "Collapse" : "Expand"}
            style={{ width: 32, height: 32, borderRadius: 2, border: "none", background: "none",
              cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
            {expanded
              ? <Minimize2 style={{ width: 16, height: 16, color: "var(--muted-foreground)" }} />
              : <Maximize2 style={{ width: 16, height: 16, color: "var(--muted-foreground)" }} />}
          </button>
          <button onClick={onClose} title="Close"
            style={{ width: 32, height: 32, borderRadius: 2, border: "none", background: "none",
              cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <X style={{ width: 16, height: 16, color: "var(--muted-foreground)" }} />
          </button>
        </div>
      </div>

      <div style={{
        flex: 1, overflowY: "auto",
        padding: "var(--space-5)",
        display: "flex", flexDirection: "column", gap: "var(--space-4)",
      }}>
        {/* ── 1 · INFO ── */}
        <DetailSection label="Info">
          <DetailRow label="Task name"      value={task.name} />
          <DetailRow label="Task Objective" value={task.method} />
          <DetailRow label="Assignee"       value={task.assignee} />
          <DetailRow label="Approver"       value={task.approver ?? "—"} />
          <DetailRow label="Priority"       value={task.priority} last />
        </DetailSection>

        {/* ── 2 · DATE & TIME ── */}
        <DetailSection label="Date &amp; time">
          <DetailRow label="Date"       value={task.spawnDate ?? "—"} />
          <DetailRow label="Start time" value={task.spawnTime} />
          <DetailRow label="End time"   value={task.endTime} last />
        </DetailSection>

        {/* ── 3 · ASSET ── */}
        <DetailSection label="Asset">
          <DetailRow label="Asset ID"     value={task.assetTypeId} />
          <DetailRow label="Asset"        value={task.assetName} />
          <DetailRow label="Class"        value={ca?.assetClass ?? "—"} />
          <DetailRow label="Manufacturer" value={ca?.manufacturer ?? "—"} />
          <DetailRow label="Deployment"   value={ca?.deployment ?? "—"} />
          <DetailRow label="Power source" value={ca?.powerSource ?? "—"} />
          <DetailRow label="Endurance"    value={ca?.endurance ?? "—"} last />
        </DetailSection>

        {/* ── 4 · DESCRIPTION ── */}
        {task.objective && (
          <DetailSection label="Description">
            <DetailRow last label="Notes" valueNode={
              <span style={{ fontWeight: 400, lineHeight: "20px" }}>{task.objective}</span>
            } />
          </DetailSection>
        )}

        {/* ── 5 · DEPLOYMENT ── */}
        <DetailSection label="Deployment">
          <DetailRow label="Lat / Lng" value={`${task.lat.toFixed(4)}, ${task.lng.toFixed(4)}`} />
          <DetailRow label="Altitude"
            value={`${task.altFt.toLocaleString()} ft ${task.altAgl ? "AGL" : "MSL"}`} last />
        </DetailSection>

        {/* ── 6 · COVERAGE ── */}
        <DetailSection label="Coverage envelope">
          <DetailRow label="Range / radius" value={`${(task.rangeM / 1000).toFixed(1)} km`} />
          <DetailRow label="Sector width"   value={`${task.coverageAzDeg}°`} />
          <DetailRow label="Bearing"        value={task.coverageAzDeg >= 360 ? "—" : `${task.bearing}°`} />
          <DetailRow label="Geometry"       value={task.geometry ?? "—"} last />
        </DetailSection>

        {/* ── 7 · FREQUENCY & POWER ── */}
        <DetailSection label="Frequency &amp; power">
          <DetailRow label="Power output"
            value={task.powerOutputW != null ? `${task.powerOutputW.toLocaleString()} W` : "—"} />
          <DetailRow last label="Active bands" valueNode={
            task.bands.length === 0 ? <span style={{ fontWeight: 400, color: "var(--muted-foreground)" }}>None — non-RF method</span>
            : <div style={{ display: "flex", flexWrap: "wrap", gap: 4, justifyContent: "flex-end" }}>
              {task.bands.map((b) => (
                <span key={b} style={{
                  padding: "4px 8px",
                  backgroundColor: "var(--muted)", color: "var(--foreground)",
                  border: `1px solid var(--border)`,
                  borderRadius: 2,
                  fontSize: 12, fontWeight: 600, fontFamily: FG,
                }}>{b}</span>
              ))}
            </div>
          } />
        </DetailSection>

        {/* ── 8 · BEAM PROFILE ── */}
        <DetailSection label="Beam profile">
          <DetailRow label="Distribution" value={task.distribution ?? "—"} />
          <DetailRow label="Behaviour"    value={task.behaviour ?? "—"} last />
        </DetailSection>

        {task.notes && (
          <DetailSection label="Notes">
            <DetailRow last label="Operator notes" valueNode={
              <span style={{ fontWeight: 400, lineHeight: "20px",
                fontStyle: "italic", color: "var(--muted-foreground)" }}>{task.notes}</span>
            } />
          </DetailSection>
        )}
      </div>

      <div style={{
        flexShrink: 0,
        padding: "var(--space-4) var(--space-5)",
        borderTop: "1px solid var(--border)",
        backgroundColor: "var(--card)",
        display: "flex", flexDirection: "column", gap: 8,
      }}>
        {transitions.map((t) => (
          <button key={t.to} onClick={() => onTransition(t.to)}
            style={t.danger ? {
              ...baseBtn, padding: "8px 16px",
              backgroundColor: "var(--card)",
              border: `1px solid ${C.danger}`, color: C.danger,
              borderRadius: 2, fontSize: 12,
              justifyContent: "center", width: "100%",
            } : {
              ...primaryBtn, padding: "8px 16px",
              fontSize: 12, justifyContent: "center", width: "100%",
            }}>
            <t.Icon size={13} /> {t.label}
          </button>
        ))}
        <button onClick={() => { /* placeholder */ }}
          style={{ ...ghostBtn, width: "100%", justifyContent: "center", padding: "8px 12px" }}>
          <MapIconLucide size={13} /> View on map
        </button>
      </div>
    </div>
  );
}

/* =========================================================================
   FORM SHARED PRIMITIVES
   ========================================================================= */
function FormSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{
      margin: "12px 16px",
      border: `1px solid ${C.border}`,
      borderRadius: 2,
      backgroundColor: C.surface,
      overflow: "hidden",
    }}>
      <div style={{
        padding: "12px 16px",
        backgroundColor: C.surfaceAlt,
        borderBottom: `1px solid ${C.border}`,
        fontSize: 12, fontWeight: 700, color: C.textMuted,
        textTransform: "uppercase", letterSpacing: 0.5,
        fontFamily: FG,
      }}>{title}</div>
      <div style={{ padding: "16px" }}>
        {children}
      </div>
    </div>
  );
}
function FormField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 12 }}>
      <div style={{ fontSize: 12, color: C.textMuted, fontWeight: 500, marginBottom: 4, fontFamily: FG }}>{label}</div>
      {children}
    </div>
  );
}
function PlaceBtn({
  label, Icon, active, done, onClick,
}: { label: string; Icon: React.ComponentType<{ size?: number; color?: string }>; active?: boolean; done?: boolean; onClick: () => void }) {
  return (
    <button onClick={onClick}
      style={{
        padding: "8px 12px",
        border: `1px solid ${active ? C.primary : done ? C.success : C.borderHi}`,
        backgroundColor: active ? `${C.primary}15` : done ? `${C.success}10` : C.surface,
        color: active ? C.primary : done ? C.success : C.text,
        borderRadius: 2, fontSize: 12, fontWeight: 600, fontFamily: FG,
        cursor: "pointer",
        display: "flex", alignItems: "center", justifyContent: "center", gap: 4,
      }}>
      <Icon size={12} /> {label}
      {done && !active && <CheckCircle2 size={11} color={C.success} />}
    </button>
  );
}

/* =========================================================================
   PRIMITIVES  (kept after wizard removal)
   ========================================================================= */
function makeWp(kind: WaypointKind, name: string, lat: number, lng: number, altFt: number): Waypoint {
  return {
    id: newId(), kind, name, lat, lng, altFt,
    agl: false, tasKt: 100,
    etaLocked: false, activityMin: 0,
  };
}

function Textarea({
  value, onChange, placeholder, rows = 3,
}: { value: string; onChange: (v: string) => void; placeholder?: string; rows?: number }) {
  return (
    <textarea
      value={value} onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder} rows={rows}
      style={{
        width: "100%", padding: "8px 12px",
        border: `1px solid ${C.border}`, borderRadius: 2,
        fontSize: 14, fontFamily: FG, color: C.text, backgroundColor: C.surface,
        outline: "none", resize: "vertical", boxSizing: "border-box",
      }}
    />
  );
}

function Stat({ k, v }: { k: string; v: string }) {
  return (
    <div style={{ padding: "8px 12px", backgroundColor: C.surfaceAlt, borderRadius: 2 }}>
      <div style={{ fontSize: 12, fontWeight: 700, color: C.textMuted, textTransform: "uppercase", letterSpacing: 0.3 }}>{k}</div>
      <div style={{ fontSize: 14, fontWeight: 700, color: C.text, fontFamily: FG, marginTop: 4 }}>{v}</div>
    </div>
  );
}

function KVInline({ k, v }: { k: string; v: string }) {
  return (
    <div>
      <div style={{ fontSize: 12, fontWeight: 700, color: C.textMuted, textTransform: "uppercase", letterSpacing: 0.3 }}>{k}</div>
      <div style={{ fontFamily: FG, fontWeight: 600, color: C.text, marginTop: 0 }}>{v}</div>
    </div>
  );
}

function Slider({
  label, color, value, min, max, step, unit, onChange,
}: { label: string; color: string; value: number; min: number; max: number; step: number; unit: string; onChange: (v: number) => void }) {
  return (
    <div style={{ marginBottom: 8 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 4 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
          <span style={{ width: 8, height: 8, borderRadius: "50%", backgroundColor: color }} />
          <span style={{ fontSize: 12, fontWeight: 600, color: C.text }}>{label}</span>
        </div>
        <span style={{ fontFamily: FG, fontSize: 12, color: C.text, fontWeight: 700 }}>{value} {unit}</span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value}
        onChange={(e) => onChange(parseInt(e.target.value))}
        style={{ width: "100%", accentColor: color }} />
    </div>
  );
}

function defaultConfig(payload: string): AircraftConfig {
  const isStrike = /Mk-|AGM|LAU/.test(payload);
  return isStrike
    ? {
        pylons: [
          { station: 1, load: "ALQ-131 ECM" },
          { station: 2, load: "Mk-82" },
          { station: 3, load: "LAU-117, AGM-65" },
          { station: 4, load: "Mk-82" },
          { station: 5, load: "Mk-82" },
          { station: 6, load: "LAU-105 · 2× AIM-9" },
        ],
        chaffs: 240, flares: 120, internalFuelPct: 100,
        totalWeightLbs: 18250, maxTOWeightLbs: 21000,
        gunAmmoPct: 100, gunAmmoType: "CM Combat Mix",
        skill: "High",
      }
    : {
        pylons: [
          { station: 1, load: "EO/IR Turret" },
          { station: 2, load: "Datalink" },
          { station: 3, load: "Empty" },
          { station: 4, load: "Empty" },
        ],
        chaffs: 30, flares: 30, internalFuelPct: 100,
        totalWeightLbs: 1180, maxTOWeightLbs: 1450,
        gunAmmoPct: 0, gunAmmoType: "TP Target Practice",
        skill: "Good",
      };
}

function RoutePolyline({
  route, project, stroke, width, opacity = 1,
}: {
  route: Waypoint[];
  project: (lat: number, lng: number) => { x: number; y: number };
  stroke: string; width: number; opacity?: number;
}) {
  if (route.length < 2) return null;
  const d = route.map((w, i) => {
    const p = project(w.lat, w.lng);
    return `${i === 0 ? "M" : "L"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
  }).join(" ");
  return (
    <path d={d} fill="none" stroke={stroke} strokeWidth={width} strokeOpacity={opacity}
      strokeLinejoin="round" strokeLinecap="round" />
  );
}
/* =========================================================================
   PRIMITIVES
   ========================================================================= */
function PanelSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{
      borderBottom: `1px solid ${C.border}`,
      padding: "16px 16px",
    }}>
      <div style={{
        fontSize: 12, fontWeight: 700, letterSpacing: 0.6,
        color: C.textMuted, textTransform: "uppercase",
        marginBottom: 12,
      }}>{title}</div>
      {children}
    </div>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div style={{
      fontSize: 12, fontWeight: 700, letterSpacing: 0.5,
      color: C.textMuted, textTransform: "uppercase",
      marginBottom: 8,
    }}>{children}</div>
  );
}

function KV({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
      <div style={{ width: 80, fontSize: 12, color: C.textMuted, fontWeight: 500 }}>{label}</div>
      <div style={{ flex: 1, minWidth: 0 }}>{children}</div>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string | number }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 4 }}>
      <span style={{ color: C.textMuted }}>{k}</span>
      <span style={{ fontFamily: FG, color: C.text, fontWeight: 600 }}>{v}</span>
    </div>
  );
}

function Toggle({
  label, checked, onChange, icon,
}: { label: string; checked: boolean; onChange: (v: boolean) => void; icon?: React.ReactNode }) {
  return (
    <label style={{
      display: "flex", alignItems: "center", gap: 4, cursor: "pointer",
      fontSize: 12, fontWeight: 500, color: C.text,
    }}>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)}
        style={{ accentColor: C.primary, cursor: "pointer" }} />
      {icon}
      {label}
    </label>
  );
}

function Input({
  value, onChange, type = "text", placeholder, compact = false,
}: {
  value: string; onChange: (v: string) => void;
  type?: string; placeholder?: string; compact?: boolean;
}) {
  return (
    <input
      value={value}
      type={type}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      style={{
        width: "100%",
        padding: compact ? "6px 10px" : "9px 12px",
        border: `1px solid ${C.border}`,
        borderRadius: 2,
        fontSize: 14, fontFamily: FG,
        color: C.text, backgroundColor: C.surface,
        outline: "none",
        boxSizing: "border-box",
      }}
      onFocus={(e) => (e.currentTarget.style.borderColor = C.primary)}
      onBlur={(e) => (e.currentTarget.style.borderColor = C.border)}
    />
  );
}

function Select({
  value, onChange, options, compact = false,
}: {
  value: string; onChange: (v: string) => void; options: string[]; compact?: boolean;
}) {
  return (
    <EdgeSelect
      value={value}
      onChange={onChange}
      options={options}
      height={compact ? 34 : 44}
    />
  );
}

function ColumnList({
  label, items, selected, onSelect,
}: {
  label: string; items: string[]; selected: string; onSelect: (v: string) => void;
}) {
  return (
    <div>
      <SectionLabel>{label}</SectionLabel>
      <div style={{
        height: 196, overflow: "auto",
        border: `1px solid ${C.border}`,
        borderRadius: 2, backgroundColor: C.surface,
      }}>
        {items.map((it) => {
          const active = it === selected;
          return (
            <button key={it} onClick={() => onSelect(it)} style={{
              display: "block", width: "100%", textAlign: "left",
              padding: "8px 12px",
              backgroundColor: active ? `${C.primary}15` : "transparent",
              color: active ? C.primary : C.text,
              fontWeight: active ? 600 : 500,
              border: "none",
              fontSize: 12, fontFamily: FG,
              cursor: "pointer",
              borderBottom: `1px solid ${C.border}`,
            }}>
              {it}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Modal({
  title, onClose, width = 720, children,
}: { title: string; onClose: () => void; width?: number; children: React.ReactNode }) {
  return (
    <div
      role="dialog" aria-modal="true"
      style={{
        position: "fixed", inset: 0, zIndex: 60,
        backgroundColor: "rgba(15,23,42,0.55)",
        display: "flex", alignItems: "center", justifyContent: "center",
        padding: 24,
        fontFamily: FG,
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "100%", maxWidth: width, maxHeight: "92vh",
          backgroundColor: C.surface,
          borderRadius: 2,
          boxShadow: "0 24px 48px rgba(0,0,0,0.25)",
          overflow: "auto",
        }}
      >
        <div style={{
          padding: "16px 20px",
          borderBottom: `1px solid ${C.border}`,
          display: "flex", alignItems: "center", justifyContent: "space-between",
          backgroundColor: C.surfaceAlt,
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Plane size={14} color={C.primary} />
            <div style={{ fontWeight: 700, fontSize: 14 }}>{title}</div>
          </div>
          <button onClick={onClose} style={{
            width: 28, height: 28, display: "flex", alignItems: "center", justifyContent: "center",
            border: "none", backgroundColor: "transparent",
            borderRadius: 2, cursor: "pointer",
          }}>
            <X size={14} />
          </button>
        </div>
        <div style={{ padding: 20 }}>{children}</div>
      </div>
    </div>
  );
}

const baseBtn: React.CSSProperties = {
  padding: "8px 16px",
  border: "none",
  borderRadius: "var(--radius-button)",
  fontSize: 12, fontWeight: 600, fontFamily: FG,
  cursor: "pointer",
  display: "inline-flex", alignItems: "center", gap: 4,
};
const primaryBtn: React.CSSProperties = {
  ...baseBtn,
  backgroundColor: "var(--primary)", // EDGE primary CTA
  color: "var(--primary-foreground)",
};
const ghostBtn: React.CSSProperties = {
  ...baseBtn,
  backgroundColor: "transparent",
  border: `1px solid ${C.border}`,
  color: C.text,
};

/* =========================================================================
   NEW TASK CHOOSER (popover)
   ========================================================================= */
function NewTaskChooser({
  onPick, onClose,
}: {
  onPick: (mode: "UAS" | "UAS_QUICK" | "CUAS") => void;
  onClose: () => void;
}) {
  // Two-step: pick task type → if UAS, pick scheduled vs start-now.
  const [step, setStep] = useState<"type" | "uasMode">("type");
  return (
    <>
      <div onClick={onClose} style={{
        position: "fixed", inset: 0, zIndex: 50,
      }} />
      <div style={{
        position: "absolute", top: "calc(100% + 6px)", right: 0,
        width: 360, zIndex: 60,
        backgroundColor: "#ffffff",
        border: `1px solid ${C.border}`,
        borderRadius: 2,
        boxShadow: "0 12px 32px rgba(15,23,42,0.18), 0 2px 6px rgba(15,23,42,0.08)",
        padding: 8, fontFamily: FG,
      }}>
        {step === "type" ? (
          <>
            <div style={{
              fontSize: 12, fontWeight: 700, letterSpacing: 0.4,
              textTransform: "uppercase", color: C.textMuted,
              padding: "8px 12px 8px",
            }}>New task</div>
            <ChooserItem
              icon={<Plane size={16} color="#0f172a" />}
              title="UAS task"
              subtitle="Friendly drone mission — scheduled flight plan or immediate launch"
              onClick={() => setStep("uasMode")}
              chevron
            />
            <ChooserItem
              icon={<ShieldCheck size={16} color="#0f172a" />}
              title="CUAS task"
              subtitle="Deploy counter-UAS asset — coverage + RF bands"
              onClick={() => onPick("CUAS")}
            />
          </>
        ) : (
          <>
            <button onClick={() => setStep("type")} style={{
              display: "inline-flex", alignItems: "center", gap: 8,
              padding: "8px 12px 8px",
              border: "none", background: "transparent",
              fontFamily: FG, fontSize: 12, fontWeight: 700,
              letterSpacing: 0.4, textTransform: "uppercase",
              color: C.textMuted, cursor: "pointer",
            }}>
              <ArrowLeft size={11} /> UAS task
            </button>
            <ChooserItem
              icon={<CalendarClock size={16} color="#0f172a" />}
              title="Scheduled task"
              subtitle="Full flight plan — waypoints, deconfliction, approval"
              onClick={() => onPick("UAS")}
            />
            <ChooserItem
              icon={<Zap size={16} color="#0f172a" />}
              title="Start Now"
              subtitle="Quick basics — aircraft, callsign, duration. Activates immediately."
              onClick={() => onPick("UAS_QUICK")}
            />
          </>
        )}
      </div>
    </>
  );
}

function ChooserItem({
  icon, title, subtitle, onClick, chevron,
}: {
  icon: React.ReactNode; title: string; subtitle: string;
  onClick: () => void; chevron?: boolean;
}) {
  return (
    <button onClick={onClick} style={{
      display: "flex", alignItems: "flex-start", gap: 12,
      width: "100%", padding: "12px 12px",
      border: "none", backgroundColor: "transparent",
      textAlign: "left", cursor: "pointer", borderRadius: 2,
      fontFamily: FG,
    }}
      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = C.surfaceAlt)}
      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
    >
      <div style={{
        width: 28, height: 28, flexShrink: 0,
        borderRadius: 2,
        backgroundColor: "#f1f5f9",
        display: "flex", alignItems: "center", justifyContent: "center",
        marginTop: 0,
      }}>{icon}</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 14, fontWeight: 700, color: C.text }}>{title}</div>
        <div style={{ fontSize: 12, color: C.textMuted, marginTop: 4, lineHeight: 1.35 }}>{subtitle}</div>
      </div>
      {chevron && <ChevronRight size={14} color={C.textMuted} style={{ marginTop: 4, flexShrink: 0 }} />}
    </button>
  );
}

/* =========================================================================
   QUICK-START UAS TASK DRAWER — minimal info, immediate Active state
   ========================================================================= */
/* QuickStartUasDrawer — EMERGENCY launch.
 *
 * Designed for the case where a UAS has to get airborne immediately and
 * there is no time to fill in a form. The operator picks the aircraft,
 * the area to patrol and the bearing to head, then taps the big red
 * Launch button. Everything else gets a sensible default.
 */
function QuickStartUasDrawer({
  onClose, onCreate,
}: {
  onClose: () => void;
  onCreate: (t: FlightTask) => void;
}) {
  const [aircraft, setAircraft] = useState(uasAssets[0]?.name ?? "Switch UAV");
  const [area, setArea] = useState<string>(
    vulnerableAreas[0]?.id ?? "AOR"
  );
  const COMPASS = ["N","NE","E","SE","S","SW","W","NW"] as const;
  const [direction, setDirection] = useState<typeof COMPASS[number]>("N");

  function pad(n: number) { return n.toString().padStart(2, "0"); }
  function fmtHm(d: Date) { return `${pad(d.getHours())}:${pad(d.getMinutes())}`; }

  function handleLaunch() {
    const now = new Date();
    const end = new Date(now.getTime() + 60 * 60_000);
    const ua = uasAssets.find((a) => a.name === aircraft);
    const areaObj = vulnerableAreas.find((v) => v.id === area);
    const areaLabel = areaObj?.name ?? area;
    const autoName  = `Quick · ${aircraft} · ${areaLabel} · ${direction}`;
    const task: FlightTask = {
      id: `FT_${Math.random().toString(36).slice(2, 8)}`,
      taskId: `FT-${1100 + Math.floor(Math.random() * 900)}`,
      name: autoName,
      side: "BLUE",
      country: "IND",
      kind: "Patrol",
      aircraft,
      callsign: "Quick-1",      // auto-default, can be edited post-launch
      flightNumber: 1,
      package: "Quick-Launch",
      isPackageLeader: true,
      isMissionCommander: false,
      msn: String(18000 + Math.floor(Math.random() * 1000)),
      payloadPreset: ua?.sensors,
      targetSiteId: areaObj?.id,
      controlBand: deriveControlBand(aircraft),
      config: defaultConfig(""),
      waypoints: [],
      state: "Active",
      createdAt: now.toISOString(),
      assignee: OPERATORS[0],
      priority: "Critical",
      spawnDate: now.toISOString().slice(0, 10),
      spawnTime: fmtHm(now),
      endTime: fmtHm(end),
      objective: `Patrol ${areaLabel} · heading ${direction}`,
      returnPathMode: "mirrored",
      tubeMinM: 100, tubeMidM: 200, tubeMaxM: 500,
      blockedFrom: fmtHm(now),
      blockedUntil: fmtHm(end),
    };
    onCreate(task);
  }

  const labelSty: React.CSSProperties = {
    fontSize: 12, fontWeight: 600, color: C.textMuted,
    marginBottom: 8, display: "block",
    letterSpacing: 0.4, textTransform: "uppercase",
  };

  return (
    <div onClick={onClose} style={{
      position: "fixed", inset: 0, zIndex: 80,
      backgroundColor: "rgba(15,23,42,0.55)",
      display: "flex", justifyContent: "center", alignItems: "center", fontFamily: FG,
    }}>
      <div onClick={(e) => e.stopPropagation()} style={{
        width: 380, maxWidth: "calc(100% - 24px)",
        backgroundColor: "#ffffff",
        boxShadow: "0 24px 56px rgba(0,0,0,0.30), 0 4px 12px rgba(0,0,0,0.18)",
        borderRadius: "var(--radius-card)",
        display: "flex", flexDirection: "column",
        overflow: "hidden",
      }}>
        {/* Header — emergency banner */}
        <div style={{
          padding: "16px 20px",
          backgroundColor: "#fef2f2",
          borderBottom: "1px solid #fecaca",
          display: "flex", alignItems: "center", gap: 12,
        }}>
          <div style={{
            width: 32, height: 32, borderRadius: "var(--radius-tag)", flexShrink: 0,
            backgroundColor: "#fee2e2", border: "1px solid #fecaca",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}><Zap size={16} color="#b91c1c" /></div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{
              fontSize: 12, fontWeight: 700, color: "#b91c1c",
              letterSpacing: 0.6, textTransform: "uppercase",
            }}>Emergency launch</div>
            <div style={{ fontSize: 14, fontWeight: 700, color: "#7f1d1d", marginTop: 0 }}>
              Send a UAS up right now
            </div>
          </div>
          <button onClick={onClose} aria-label="Cancel" style={{
            width: 28, height: 28, display: "flex",
            alignItems: "center", justifyContent: "center",
            border: "1px solid #fecaca", borderRadius: "var(--radius-button)",
            backgroundColor: "#fff", color: "#b91c1c", cursor: "pointer",
          }}><X size={14} /></button>
        </div>

        {/* Body — aircraft + area + direction */}
        <div style={{
          padding: "16px 20px",
          display: "flex", flexDirection: "column", gap: 16,
          backgroundColor: "#ffffff",
        }}>
          <div>
            <label style={labelSty}>Aircraft</label>
            <EdgeSelect
              value={aircraft}
              onChange={(v) => setAircraft(v)}
              options={uasAssets.map((a) => ({
                label: `${a.name} · ${a.assetClass}`,
                value: a.name,
              }))}
            />
          </div>

          <div>
            <label style={labelSty}>Area</label>
            <EdgeSelect
              value={area}
              onChange={(v) => setArea(v)}
              options={vulnerableAreas.map((v) => ({ label: v.name, value: v.id }))}
            />
          </div>

          <div>
            <label style={labelSty}>Direction</label>
            <div style={{
              display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8,
            }}>
              {COMPASS.map((d) => {
                const active = direction === d;
                return (
                  <button key={d}
                    type="button"
                    onClick={() => setDirection(d)}
                    style={{
                      height: 40, padding: "0 8px", borderRadius: "var(--radius-button)", cursor: "pointer",
                      border: `1px solid ${active ? "#0f172a" : C.border}`,
                      backgroundColor: active ? "var(--primary)" : "#ffffff",
                      color: active ? "#ffffff" : C.text,
                      fontFamily: FG, fontSize: 14, fontWeight: 600,
                    }}>{d}</button>
                );
              })}
            </div>
          </div>

          <div style={{
            fontSize: 12, color: C.textMuted, lineHeight: 1.45,
            paddingTop: 4,
          }}>
            Activates immediately as <strong style={{ color: C.text }}>Critical priority</strong>,
            60-minute window, no flight plan. Other fields can be edited from the task panel after launch.
          </div>
        </div>

        {/* Footer — big red CTA */}
        <div style={{
          padding: "12px 20px 16px",
          backgroundColor: "#ffffff",
          borderTop: `1px solid ${C.border}`,
          display: "flex", gap: 8,
        }}>
          <button onClick={onClose} style={{
            height: 48, padding: "0 16px", borderRadius: "var(--radius-button)",
            border: `1px solid ${C.border}`,
            backgroundColor: "#fff", color: C.text,
            fontFamily: FG, fontSize: 14, fontWeight: 600, cursor: "pointer",
            flexShrink: 0,
          }}>Cancel</button>
          <button onClick={handleLaunch}
            style={{
              flex: 1, height: 48, borderRadius: "var(--radius-button)", border: "none",
              backgroundColor: "#dc2626", color: "#fff",
              fontFamily: FG, fontSize: 14, fontWeight: 700,
              letterSpacing: 0.4, textTransform: "uppercase",
              cursor: "pointer",
              display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8,
              boxShadow: "0 4px 12px rgba(220,38,38,0.30)",
            }}>
            <Play size={16} /> Launch now
          </button>
        </div>
      </div>
    </div>
  );
}

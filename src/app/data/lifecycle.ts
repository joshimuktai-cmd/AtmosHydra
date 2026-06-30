/**
 * Lifecycle controller — drives the natural threat story on the Map.
 *
 *   Stage 1  detecting   pulsing grey-white sensor-ping dots
 *   Stage 2  unknown     dots resolve into a white "Unknown" drone marker
 *   Stage 3  classified  marker turns green (Friendly) or red (Foe)
 *   Stage 4  engaged     for Foe — assigned C-UAS pulses + envelope flares
 *                        and an engagement directive (alert) is created
 *
 * Continuous spawning:
 *   The pool is replenished automatically. A synthetic spawner targets
 *   a steady-state queue of ~5 Pending + 1 Acknowledged directives so
 *   the operator always sees alerts coming in. When a directive closes,
 *   the synthetic track that owned it is cleaned up and a fresh one is
 *   spawned shortly after.
 */

import {
  tracks as staticTracks, cuasInventory, vulnerablePoints,
  type UASTrack, type CUASInventoryItem,
} from "./edge-atmos-pilot";
import {
  getDirectives, subscribeDirectives, createDirective, updateDirective,
  registerExternalTrack, unregisterExternalTrack,
} from "./engagement";

export type LifecyclePhase =
  | "detecting"
  | "unknown"
  | "classified"
  | "engaged";

export interface LifecycleState {
  trackId: string;
  phase: LifecyclePhase;
  phaseStartedAtMs: number;
  engagedCuasId?: string;
}

/* =====================================================================
   STORES
   ===================================================================== */
const _states = new Map<string, LifecycleState>();
/** Synthetic foe tracks created at runtime (in addition to the static seed). */
const _dynamicTracks = new Map<string, UASTrack>();
const _subs = new Set<() => void>();
let _started = false;

function notify() { _subs.forEach((fn) => fn()); }

export function subscribeLifecycle(fn: () => void): () => void {
  _subs.add(fn);
  return () => { _subs.delete(fn); };
}

export function getLifecycleState(trackId: string): LifecycleState | undefined {
  return _states.get(trackId);
}
export function getAllLifecycleStates(): LifecycleState[] {
  return Array.from(_states.values());
}
export function getDynamicTracks(): UASTrack[] {
  return Array.from(_dynamicTracks.values());
}

/* =====================================================================
   QUEUE TARGETS — drive the spawner
   ===================================================================== */
// Steady-state targets. Tasks are scarce + actionable; alerts are FYI and
// pile up so the operator has things to triage.
const TARGET_TASKS  = 2;   // pending+acknowledged tasks visible
const TARGET_ALERTS = 8;   // FYI alerts visible
let _nextSpawnKind: "alert" | "task" = "task";
function spawnAs(kind: "alert" | "task") {
  _nextSpawnKind = kind;
  spawnOne();
}
const SPAWN_INTERVAL_MS  = 4500;    // tick interval for the queue maintainer
const STAGE_DETECT_MS    = 2200;
const STAGE_UNKNOWN_MS   = 2300;
const STAGE_CLASSIFY_MS  = 2700;    // foe-only: time from classified → engaged

/* =====================================================================
   HELPERS
   ===================================================================== */
function setPhase(trackId: string, phase: LifecyclePhase, engagedCuasId?: string) {
  _states.set(trackId, {
    trackId, phase,
    phaseStartedAtMs: Date.now(),
    engagedCuasId,
  });
  notify();
}

function haversineKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const la1 = (a.lat * Math.PI) / 180;
  const la2 = (b.lat * Math.PI) / 180;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(la1) * Math.cos(la2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Distinct UAS-type names cycled when generating synthetic threats. */
const SYNTHETIC_THREAT_TYPES = [
  "Bayraktar TB2",
  "Wing Loong II",
  "Shahed-136",
  "Mojo Quadcopter",
  "Wasp III",
  "Heron TP",
  "ScanEagle",
  "Iranian Mohajer-6",
  "DJI Matrice 300",
  "Skywalker X8",
];

function pickWeightedVP(): { lat: number; lng: number; name: string } {
  // Prefer Critical / High VPs as targets so the demo feels threatening
  const weighted = vulnerablePoints.flatMap((vp) => {
    const w = vp.criticality === "Critical" ? 4 : vp.criticality === "High" ? 2 : 1;
    return Array(w).fill(vp);
  });
  const vp = weighted[Math.floor(Math.random() * weighted.length)];
  return { lat: vp.lat, lng: vp.lng, name: vp.name };
}

/**
 * Generate a synthetic foe track approaching a (weighted) VP.
 * The threat sits 18–28 km out at a random bearing, heading toward the VP.
 */
function makeSyntheticFoe(): UASTrack {
  const target = pickWeightedVP();
  const distanceKm = 18 + Math.random() * 10;            // 18–28 km
  const bearingFromVpDeg = Math.random() * 360;
  const bearingRad = (bearingFromVpDeg * Math.PI) / 180;
  // Approx 1 km ≈ 0.009 deg
  const dLat = (distanceKm / 111) * Math.cos(bearingRad);
  const dLng = (distanceKm / 111) * Math.sin(bearingRad) / Math.cos((target.lat * Math.PI) / 180);
  const lat = target.lat + dLat;
  const lng = target.lng + dLng;
  const headingDeg = (bearingFromVpDeg + 180) % 360;     // pointing back toward VP

  // Build a short forecast line ~12 km long pointing at the VP
  const steps = 6;
  const forecast = Array.from({ length: steps }, (_, i) => {
    const f = (i + 1) / steps;
    return { lat: lat + (target.lat - lat) * f * 0.55, lng: lng + (target.lng - lng) * f * 0.55 };
  });

  const id = `DYN-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
  const uasType = SYNTHETIC_THREAT_TYPES[Math.floor(Math.random() * SYNTHETIC_THREAT_TYPES.length)];
  return {
    id,
    lat, lng,
    altM: 250 + Math.floor(Math.random() * 1200),
    speedKmh: 90 + Math.floor(Math.random() * 80),
    headingDeg: Math.round(headingDeg),
    sources: ["RADAR", Math.random() > 0.5 ? "RF" : "EO/IR"] as any,
    classification: "Foe",
    confidence: 0.78 + Math.random() * 0.2,
    uasType,
    rangeKm: 80 + Math.floor(Math.random() * 200),
    payloadKg: 30 + Math.floor(Math.random() * 200),
    firstSeenMs: Date.now(),
    lastSeenMs: Date.now(),
    forecast,
  };
}

/** Phase 4 — engage: pick the closest eligible C-UAS, create a directive. */
function engage(track: UASTrack) {
  // Don't double-engage if an active directive already exists for this track
  if (getDirectives().some((d) => d.threatTrackId === track.id
        && d.state !== "Completed" && d.state !== "Aborted")) {
    return;
  }
  const ranked = cuasInventory
    .filter((c) => c.status === "Online")
    .map((c) => ({ c, d: haversineKm(c, track) }))
    .sort((a, b) => a.d - b.d);
  const pick = ranked.find((r) => r.d <= r.c.rangeKm) ?? ranked[0];
  if (!pick) return;
  try {
    const directive = createDirective({
      threatTrackId:     track.id,
      assignedCuasId:    pick.c.id,
      recommendedCuasId: pick.c.id,
      method:            pick.c.method,
      weaponMode:        "Weapon Tight",
    });
    // Caller decides kind (default = task). Alerts are FYI · no TOT.
    const isAlert = _nextSpawnKind === "alert";
    const totSec = (haversineKm(pick.c, track) / Math.max(track.speedKmh ?? 90, 1)) * 3600;
    updateDirective(directive.id, {
      kind: isAlert ? "alert" : "task",
      snapshot: {
        ...directive.snapshot,
        totSec: isAlert ? 0 : Math.round(totSec),
      },
    });
    _nextSpawnKind = "task";
  } catch { /* ignored */ }
  setPhase(track.id, "engaged", pick.c.id);
}

/**
 * Run a single track through the four-stage lifecycle.
 * For Foe tracks the engage stage creates an engagement directive.
 */
function runLifecycle(track: UASTrack, baseDelayMs: number = 0) {
  setTimeout(() => setPhase(track.id, "detecting"),                                                              baseDelayMs);
  setTimeout(() => setPhase(track.id, "unknown"),                                                                baseDelayMs + STAGE_DETECT_MS);
  setTimeout(() => setPhase(track.id, "classified"),                                                             baseDelayMs + STAGE_DETECT_MS + STAGE_UNKNOWN_MS);
  if (track.classification === "Foe") {
    setTimeout(() => engage(track),                                                                              baseDelayMs + STAGE_DETECT_MS + STAGE_UNKNOWN_MS + STAGE_CLASSIFY_MS);
  }
}

/* =====================================================================
   SPAWNER — the continuous engine
   ===================================================================== */
function activeAlertCounts() {
  const ds = getDirectives();
  const live = ds.filter((d) => d.state !== "Completed" && d.state !== "Aborted");
  return {
    tasks:  live.filter((d) => (d.kind ?? "task") === "task").length,
    alerts: live.filter((d) => d.kind === "alert").length,
    pending:      ds.filter((d) => d.state === "Dispatched").length,
    acknowledged: ds.filter((d) => d.state === "Upcoming").length,
    engaging:     ds.filter((d) => d.state === "Active").length,
    closed:       ds.filter((d) => d.state === "Completed" || d.state === "Aborted").length,
  };
}

/** Spawn one synthetic foe + start its lifecycle. */
function spawnOne() {
  const t = makeSyntheticFoe();
  _dynamicTracks.set(t.id, t);
  // Register with the directive store so createDirective can resolve this id.
  registerExternalTrack(t);
  notify();
  runLifecycle(t);
}

/**
 * Steady-state maintenance:
 *   - keep `Pending` near TARGET_PENDING by spawning when low
 *   - keep at least TARGET_ACKNOWLEDGED accepted by auto-accepting the
 *     oldest pending so the demo always shows 1 in-progress task
 *   - clean up dynamic tracks whose directive has closed
 */
function maintainQueue() {
  const ds = getDirectives();
  const counts = activeAlertCounts();

  // 1) Top up tasks first (they're the actionable items)
  if (counts.tasks < TARGET_TASKS) {
    spawnAs("task");
  } else if (counts.alerts < TARGET_ALERTS) {
    // 2) Then top up alerts so the panel has plenty of FYI items
    spawnAs("alert");
  }

  // 3) Clean up dynamic tracks whose directive has closed
  ds.forEach((d) => {
    if ((d.state === "Completed" || d.state === "Aborted") && _dynamicTracks.has(d.threatTrackId)) {
      _dynamicTracks.delete(d.threatTrackId);
      _states.delete(d.threatTrackId);
      unregisterExternalTrack(d.threatTrackId);
      notify();
    }
  });
}

/* =====================================================================
   PUBLIC LIFECYCLE
   ===================================================================== */

/**
 * Idempotently start the autoplay. Called from MapViewPage on mount.
 *
 *  - Static seed tracks: each runs through the lifecycle once on load.
 *  - Synthetic spawner: keeps the alert queue topped up indefinitely.
 *  - Directive subscription: triggers cleanup when a directive closes.
 */
export function startLifecycle() {
  if (_started) return;
  _started = true;

  // Seed: friendly tracks classified immediately; existing foes run the full
  // lifecycle staggered out a little
  staticTracks.forEach((track, idx) => {
    if (track.classification === "Friendly") {
      setPhase(track.id, "classified");
      return;
    }
    runLifecycle(track, idx * 900);
  });

  // Cold-start the queue with two immediate spawns so the operator sees
  // alerts almost instantly without waiting for the first tick.
  setTimeout(() => spawnOne(),  600);
  setTimeout(() => spawnOne(), 2400);
  setTimeout(() => spawnOne(), 4200);

  // Heartbeat — spawn / auto-accept / cleanup
  setInterval(maintainQueue, SPAWN_INTERVAL_MS);

  // Cleanup eagerly when directives close
  subscribeDirectives(() => {
    // Use a tiny debounce: the directive store fires for every change,
    // we only care about closures here.
    queueMicrotask(() => {
      const ds = getDirectives();
      ds.forEach((d) => {
        if ((d.state === "Completed" || d.state === "Aborted")
            && _dynamicTracks.has(d.threatTrackId)) {
          _dynamicTracks.delete(d.threatTrackId);
          _states.delete(d.threatTrackId);
          unregisterExternalTrack(d.threatTrackId);
          notify();
        }
      });
    });
  });
}

/** Dev / hot-reload helper. */
export function resetLifecycle() {
  _started = false;
  _states.clear();
  _dynamicTracks.clear();
  notify();
  startLifecycle();
}

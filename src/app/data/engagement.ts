/**
 * Engagement model — scalable C-UAS dispatch.
 *
 * Flow:
 *   1. Command operator sees a threat in the Threat Evaluation panel.
 *   2. Clicking Engage opens a CUAS recommender that ranks all C-UAS by:
 *        • Reachability  — range covers distance to threat
 *        • Distance       — closer = better (faster intercept)
 *        • Capability     — method effective vs threat type
 *        • Band match     — for Soft-Kill methods, jam bands must include
 *                            UAS control band(s) (proxied here by UAS type)
 *        • Readiness      — High > Medium > Low
 *        • Status         — Online only is eligible
 *   3. Command picks one. An EngagementDirective is created, state="Pending",
 *      assignedCuasId set.
 *   4. The CUAS operator at that asset sees an incoming directive,
 *      Acknowledges → Engages → Completes (records AAR).
 *
 * Roles:
 *   • COMMAND          — sees full RASP, dispatches directives.
 *   • CUAS_OPERATOR    — pinned to one C-UAS asset, only sees directives
 *                         routed to that asset.
 */

import {
  cuasInventory, tracks,
  vulnerablePoints, vulnerableAreas,
  type UASTrack, type CUASInventoryItem,
} from "./edge-atmos-pilot";
import { logAudit } from "./audit-log";

/* ===================================================================
   ROLES — Atmos Web pilot personas + field operator
   =================================================================== */
export type OperatorRole =
  | "DUTY_OPERATOR"     // on-shift, monitors RASP, opens alerts, accepts tasks
  | "SUPERVISOR"        // oversight, reviews everything Duty Operator does
  | "PILOT_ADMIN"       // managed-data + configuration changes
  | "CUAS_OPERATOR"     // C-UAS field operator pinned to a single asset
  // Legacy alias — older code still imports "COMMAND"
  | "COMMAND";

/** Actions guarded by the permission helper. */
export type PermissionAction =
  | "catalogue.edit"
  | "inventory.create"     | "inventory.edit"     | "inventory.override"
  | "vpva.create"          | "vpva.edit"          | "vpva.remove"
  | "sensor.create"        | "sensor.edit"        | "sensor.remove"
  | "task.accept"          | "task.progress"      | "task.reassign"
  | "task.submitAar"
  | "audit.export"
  | "alert.acknowledge";

const PERMISSION_MATRIX: Record<OperatorRole, PermissionAction[]> = {
  DUTY_OPERATOR: [
    "task.accept", "task.progress", "task.submitAar",
    "alert.acknowledge",
  ],
  SUPERVISOR: [
    "task.accept", "task.progress", "task.submitAar",
    "alert.acknowledge",
    "audit.export",
  ],
  PILOT_ADMIN: [
    "catalogue.edit",
    "inventory.create", "inventory.edit", "inventory.override",
    "vpva.create", "vpva.edit", "vpva.remove",
    "sensor.create", "sensor.edit", "sensor.remove",
    "task.accept", "task.progress", "task.submitAar", "task.reassign",
    "alert.acknowledge",
    "audit.export",
  ],
  CUAS_OPERATOR: [
    "task.accept", "task.progress", "task.submitAar",
  ],
  COMMAND: [
    // Legacy bucket — treat as Supervisor for now (pre-spec demos used this).
    "catalogue.edit",
    "inventory.create", "inventory.edit", "inventory.override",
    "vpva.create", "vpva.edit", "vpva.remove",
    "sensor.create", "sensor.edit", "sensor.remove",
    "task.accept", "task.progress", "task.submitAar", "task.reassign",
    "alert.acknowledge",
    "audit.export",
  ],
};

export function roleCan(role: OperatorRole, action: PermissionAction): boolean {
  return PERMISSION_MATRIX[role]?.includes(action) ?? false;
}

export interface OperatorIdentity {
  role: OperatorRole;
  name: string;
  rank?: string;
  assignedCuasId?: string;     // only meaningful for CUAS_OPERATOR
}

/* ===================================================================
   DIRECTIVES — what Command issues to a specific C-UAS
   =================================================================== */
/**
 * Task lifecycle — 8 states shared by C-UAS and UAS tasks.
 *
 *   Draft       — created, not yet dispatched.
 *   Dispatched  — sent to the operator, before accepting (was "Pending").
 *   Upcoming    — accepted, not yet started (was "Acknowledged").
 *   Active      — engagement in progress (was "Engaging").
 *   Rejected    — declined before accepting (decline from Dispatched).
 *   Aborted     — stopped after starting (abort from Upcoming / Active).
 *   AARPending  — engagement ended, AAR not yet submitted.
 *   Completed   — AAR submitted (terminal, was "Complete").
 */
export type DirectiveState =
  | "Draft"
  | "Dispatched"
  | "Upcoming"
  | "Active"
  | "Rejected"
  | "Aborted"
  | "AARPending"
  | "Completed";

export type WeaponMode = "Weapon Free" | "Weapon Tight";

/**
 * Two flavours of inbound item:
 *   • "alert" — FYI only. No action required, no timer, no Accept button.
 *               Shown so the operator is aware (Early Warning).
 *   • "task"  — Action required. Timer counts down to TOT. Operator must
 *               Start task → End task → Submit AAR.
 *
 * Field is optional for backward-compat with existing seed data; absent
 * values are treated as "task" by readers.
 */
export type DirectiveKind = "alert" | "task";

export interface EngagementDirective {
  id: string;
  kind?: DirectiveKind;
  createdAtMs: number;
  ackAtMs?: number;
  engagedAtMs?: number;
  completedAtMs?: number;

  threatTrackId: string;
  assignedCuasId: string;
  recommendedCuasId: string;    // top recommendation at dispatch time
  method: CUASInventoryItem["method"];
  weaponMode: WeaponMode;

  // Snapshot at dispatch time (so the C-UAS operator sees what Command saw)
  snapshot: {
    distanceKm: number;
    bearingDeg: number;          // bearing from CUAS to threat
    threatHeadingDeg: number;
    threatSpeedKmh: number;
    threatAltM: number;
    threatUasType: string;
    totSec: number;              // TOT to nearest VP/VA at dispatch
    targetName: string;          // VP/VA being protected
  };

  state: DirectiveState;
  outcome?: "Neutralised" | "Escaped" | "Aborted" | "Lost";
  notes?: string;
}

/* ===================================================================
   RECOMMENDATION SCORING
   =================================================================== */

/**
 * Pick the closest protected asset (VP or VA) for a threat track and return
 * a human label. Format: "<name> · VP" or "<name> · VA".
 * Falls back to "Unassigned target" if neither store has any items.
 */
function resolveTarget(track: UASTrack): string {
  type Cand = { name: string; kind: "VP" | "VA"; lat: number; lng: number };
  const cands: Cand[] = [
    ...vulnerablePoints.map<Cand>((p) => ({ name: p.name, kind: "VP", lat: p.lat, lng: p.lng })),
    ...vulnerableAreas.map<Cand>((a) => {
      const c = polygonCentroid(a.polygon);
      return { name: a.name, kind: "VA", lat: c.lat, lng: c.lng };
    }),
  ];
  if (cands.length === 0) return "Unassigned target";
  let best = cands[0];
  let bestD = haversineKm(track, best);
  for (let i = 1; i < cands.length; i++) {
    const d = haversineKm(track, cands[i]);
    if (d < bestD) { best = cands[i]; bestD = d; }
  }
  return `${best.name} · ${best.kind}`;
}

function polygonCentroid(poly: Array<{ lat: number; lng: number }>): { lat: number; lng: number } {
  const n = poly.length || 1;
  const lat = poly.reduce((s, p) => s + p.lat, 0) / n;
  const lng = poly.reduce((s, p) => s + p.lng, 0) / n;
  return { lat, lng };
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

function bearingDeg(from: { lat: number; lng: number }, to: { lat: number; lng: number }): number {
  const φ1 = (from.lat * Math.PI) / 180;
  const φ2 = (to.lat   * Math.PI) / 180;
  const Δλ = ((to.lng - from.lng) * Math.PI) / 180;
  const y = Math.sin(Δλ) * Math.cos(φ2);
  const x = Math.cos(φ1) * Math.sin(φ2) - Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ);
  return (((Math.atan2(y, x) * 180) / Math.PI) + 360) % 360;
}

const READINESS_SCORE = { High: 1, Medium: 0.6, Low: 0.25 } as const;

/** Heuristic — small / fast UAS suits soft-kill, larger / longer-range suits hard-kill. */
function capabilityMatch(track: UASTrack, item: CUASInventoryItem): number {
  const payload = track.payloadKg ?? 50;
  // Soft Kill: best vs small/medium UAS (< 250 kg payload)
  if (item.type === "Soft Kill") {
    return payload < 250 ? 1.0 : 0.55;
  }
  // Hard Kill: best vs medium/large (> 100 kg) — overkill on tiny UAS but still effective
  if (item.type === "Hard Kill") {
    return payload >= 100 ? 1.0 : 0.7;
  }
  // Hybrid handles both
  return 0.85;
}

export interface CuasRanking {
  cuas: CUASInventoryItem;
  distanceKm: number;
  reachable: boolean;
  score: number;
  rationale: string[];
  eligible: boolean;       // online + reachable
}

export function recommendCuas(track: UASTrack): CuasRanking[] {
  return cuasInventory
    .map((c) => {
      const distanceKm = haversineKm({ lat: c.lat, lng: c.lng }, { lat: track.lat, lng: track.lng });
      const reachable = distanceKm <= c.rangeKm;
      const isOnline = c.status === "Online";

      const proxN = 1 - Math.min(1, distanceKm / 30);
      const capN  = capabilityMatch(track, c);
      const readN = READINESS_SCORE[c.readiness];
      const reachN = reachable ? 1 : 0;

      const score =
        Math.round(
          (proxN  * 0.35 +
           capN   * 0.25 +
           readN  * 0.25 +
           reachN * 0.15) * 100
        );

      const rationale: string[] = [];
      if (reachable) {
        rationale.push(`In range (${distanceKm.toFixed(1)} km of ${c.rangeKm} km)`);
      } else {
        rationale.push(`Out of range — ${distanceKm.toFixed(1)} km > ${c.rangeKm} km`);
      }
      if (capN >= 0.85) rationale.push(`Capability match (${c.type})`);
      else              rationale.push(`Partial capability (${c.type})`);
      rationale.push(`Readiness ${c.readiness}`);
      if (!isOnline)    rationale.push(`Status: ${c.status}`);

      return {
        cuas: c, distanceKm, reachable, score, rationale,
        eligible: reachable && isOnline,
      };
    })
    // Eligible first, then by score desc
    .sort((a, b) => {
      if (a.eligible !== b.eligible) return a.eligible ? -1 : 1;
      return b.score - a.score;
    });
}

/* ===================================================================
   IN-MEMORY DIRECTIVE STORE (subscribable)
   =================================================================== */
let _directives: EngagementDirective[] = [];
const _listeners = new Set<() => void>();
function notify() { _listeners.forEach((fn) => fn()); }

export function getDirectives(): EngagementDirective[] {
  return _directives;
}
export function subscribeDirectives(fn: () => void): () => void {
  _listeners.add(fn);
  return () => { _listeners.delete(fn); };
}
/**
 * Side-registry for tracks that originate outside the static seed
 * (e.g. dynamic synthetic foes spawned by the lifecycle controller).
 * Keeps `engagement.ts` free of a hard dependency on `lifecycle.ts`.
 */
const _externalTracks = new Map<string, UASTrack>();
export function registerExternalTrack(track: UASTrack): void {
  _externalTracks.set(track.id, track);
}
export function unregisterExternalTrack(trackId: string): void {
  _externalTracks.delete(trackId);
}
function resolveTrack(id: string): UASTrack | undefined {
  return tracks.find((t) => t.id === id) ?? _externalTracks.get(id);
}

export function createDirective(input: {
  threatTrackId: string;
  assignedCuasId: string;
  recommendedCuasId: string;
  method: CUASInventoryItem["method"];
  weaponMode: WeaponMode;
}): EngagementDirective {
  const track = resolveTrack(input.threatTrackId);
  const cuas  = cuasInventory.find((c) => c.id === input.assignedCuasId);
  if (!track || !cuas) throw new Error("invalid threat or cuas");

  const distanceKm = haversineKm({ lat: cuas.lat, lng: cuas.lng }, { lat: track.lat, lng: track.lng });
  const brg = bearingDeg({ lat: cuas.lat, lng: cuas.lng }, { lat: track.lat, lng: track.lng });

  const d: EngagementDirective = {
    id: `DIR-${Date.now().toString(36).toUpperCase()}`,
    createdAtMs: Date.now(),
    threatTrackId: input.threatTrackId,
    assignedCuasId: input.assignedCuasId,
    recommendedCuasId: input.recommendedCuasId,
    method: input.method,
    weaponMode: input.weaponMode,
    snapshot: {
      distanceKm,
      bearingDeg: Math.round(brg),
      threatHeadingDeg: track.headingDeg,
      threatSpeedKmh: track.speedKmh,
      threatAltM: track.altM,
      threatUasType: track.uasType,
      totSec: 0,  // filled at use site
      targetName: resolveTarget(track),
    },
    state: "Dispatched",
  };
  _directives = [d, ..._directives];
  notify();
  // Spec §10.1 — creating a directive emits an Early Warning + a C-UAS Task alert.
  // Log all three surfaces (recommendation, alert, task creation) for audit.
  const systemActor = { actorId: "system", actorName: "System", actorRole: "System" };
  logAudit({
    product: "Atmos Web", category: "recommendation",
    action: "C-UAS recommendation generated",
    ...systemActor,
    subjectId: d.id, subjectLabel: `${track.uasType} → ${cuas.name}`,
    details: `Top: ${cuas.name} · method=${cuas.method} · range=${cuas.rangeKm} km`,
  });
  logAudit({
    product: "Atmos Web", category: "alert",
    action: "Early Warning generated",
    ...systemActor,
    subjectId: `EW-${d.id}`, subjectLabel: `${track.uasType} on track ${track.id}`,
  });
  logAudit({
    product: "Atmos Web", category: "task",
    action: "C-UAS Task dispatched",
    ...systemActor,
    subjectId: d.id, subjectLabel: d.id,
    after: { state: "Dispatched", assignedCuasId: cuas.id, mode: input.weaponMode },
  });
  return d;
}
export function updateDirective(id: string, patch: Partial<EngagementDirective>): void {
  _directives = _directives.map((d) => (d.id === id ? { ...d, ...patch } : d));
  notify();
}

/* ===================================================================
   SEED — one Acknowledged directive so the demo isn't empty
   =================================================================== */
(function seed() {
  if (_directives.length > 0) return;

  // Optional Acknowledged seed — only if a live Foe track exists in the
  // static pilot dataset. (Synthetic foes spawned by lifecycle.ts cover the
  // demo when no static Foe is present.)
  const foe = tracks.find((t) => t.classification === "Foe");
  if (foe) {
    const ranking = recommendCuas(foe);
    const top = ranking.find((r) => r.eligible) ?? ranking[0];
    if (top) {
      const distanceKm = haversineKm({ lat: top.cuas.lat, lng: top.cuas.lng }, { lat: foe.lat, lng: foe.lng });
      const brg = bearingDeg({ lat: top.cuas.lat, lng: top.cuas.lng }, { lat: foe.lat, lng: foe.lng });
      _directives.push({
        id: "DR0001",
        createdAtMs: Date.now() - 60_000,
        ackAtMs: Date.now() - 45_000,
        threatTrackId: foe.id,
        assignedCuasId: top.cuas.id,
        recommendedCuasId: top.cuas.id,
        method: top.cuas.method,
        weaponMode: "Weapon Tight",
        snapshot: {
          distanceKm,
          bearingDeg: Math.round(brg),
          threatHeadingDeg: foe.headingDeg,
          threatSpeedKmh: foe.speedKmh,
          threatAltM: foe.altM,
          threatUasType: foe.uasType,
          totSec: 0,
          targetName: "Pathankot AB",
        },
        state: "Upcoming",
      });
    }
  }

  // Historical Complete + Aborted records — self-contained, always seeded
  // so the C-UAS Tasks page has Past rows out of the box.
  const HOUR = 60 * 60 * 1000;
  _directives.push({
    id: "DR2402",
    createdAtMs: Date.now() - 4 * HOUR - 12 * 60_000,
    ackAtMs:     Date.now() - 4 * HOUR - 11 * 60_000,
    engagedAtMs: Date.now() - 4 * HOUR - 10 * 60_000,
    completedAtMs: Date.now() - 4 * HOUR - 6 * 60_000,
    threatTrackId: "FO0001",
    assignedCuasId: "CU0001",
    recommendedCuasId: "CU0001",
    method: "RF Jamming",
    weaponMode: "Weapon Free",
    snapshot: {
      distanceKm: 4.8, bearingDeg: 290,
      threatHeadingDeg: 110, threatSpeedKmh: 145, threatAltM: 750,
      threatUasType: "Bayraktar TB2 (probable)",
      totSec: 320, targetName: "Pathankot AB",
    },
    state: "Completed", outcome: "Neutralised",
    notes: "Lost link confirmed. Drone descended and ditched 1.2 km north of asset perimeter.",
  });
  _directives.push({
    id: "DR2403",
    createdAtMs: Date.now() - 8 * HOUR - 5 * 60_000,
    ackAtMs:     Date.now() - 8 * HOUR - 4 * 60_000,
    engagedAtMs: Date.now() - 8 * HOUR - 3 * 60_000,
    completedAtMs: Date.now() - 8 * HOUR + 1 * 60_000,
    threatTrackId: "FO0002",
    assignedCuasId: "CU0002",
    recommendedCuasId: "CU0003",
    method: "Net Capture",
    weaponMode: "Weapon Tight",
    snapshot: {
      distanceKm: 2.1, bearingDeg: 45,
      threatHeadingDeg: 225, threatSpeedKmh: 95, threatAltM: 320,
      threatUasType: "Unknown MALE",
      totSec: 180, targetName: "Jalandhar Cantt",
    },
    state: "AARPending", outcome: "Escaped",
    notes: "Target broke contact at low altitude. Net deployed too late — recovery debrief required.",
  });
  _directives.push({
    id: "DR2401",
    createdAtMs: Date.now() - 26 * HOUR,
    ackAtMs:     Date.now() - 26 * HOUR + 60_000,
    engagedAtMs: Date.now() - 26 * HOUR + 2 * 60_000,
    completedAtMs: Date.now() - 26 * HOUR + 5 * 60_000,
    threatTrackId: "FO0003",
    assignedCuasId: "CU0003",
    recommendedCuasId: "CU0003",
    method: "GPS Spoofing",
    weaponMode: "Weapon Free",
    snapshot: {
      distanceKm: 9.3, bearingDeg: 200,
      threatHeadingDeg: 20, threatSpeedKmh: 160, threatAltM: 1200,
      threatUasType: "Shahed-129 (probable)",
      totSec: 240, targetName: "Adampur AB",
    },
    state: "Completed", outcome: "Neutralised",
    notes: "GPS spoof redirected target 18 km north of intended VP. Forensic recovery in progress.",
  });

  // Live (Engaging) — currently in progress
  _directives.push({
    id: "DR0010",
    createdAtMs: Date.now() - 6 * 60_000,
    ackAtMs:     Date.now() - 5 * 60_000,
    engagedAtMs: Date.now() - 3 * 60_000,
    threatTrackId: "FO0010",
    assignedCuasId: "CU0001",
    recommendedCuasId: "CU0001",
    method: "RF Jamming",
    weaponMode: "Weapon Tight",
    snapshot: {
      distanceKm: 3.4, bearingDeg: 78,
      threatHeadingDeg: 250, threatSpeedKmh: 110, threatAltM: 420,
      threatUasType: "DJI Matrice 300",
      totSec: 96, targetName: "Pathankot AB · VP",
    },
    state: "Active",
  });

  // Two more Past entries (variety: Aborted, Lost)
  _directives.push({
    id: "DR2404",
    createdAtMs: Date.now() - 18 * HOUR,
    ackAtMs:     Date.now() - 18 * HOUR + 60_000,
    engagedAtMs: Date.now() - 18 * HOUR + 90_000,
    completedAtMs: Date.now() - 18 * HOUR + 3 * 60_000,
    threatTrackId: "FO0004",
    assignedCuasId: "CU0002",
    recommendedCuasId: "CU0002",
    method: "Kinetic",
    weaponMode: "Weapon Free",
    snapshot: {
      distanceKm: 1.6, bearingDeg: 312,
      threatHeadingDeg: 132, threatSpeedKmh: 85, threatAltM: 240,
      threatUasType: "Quadcopter (small)",
      totSec: 60, targetName: "Mukerian Power · VP",
    },
    state: "Aborted", outcome: "Aborted",  // stopped after starting
    notes: "Cleared by Bofors before C-UAS engagement window opened.",
  });
  _directives.push({
    id: "DR2405",
    createdAtMs: Date.now() - 36 * HOUR,
    ackAtMs:     Date.now() - 36 * HOUR + 45_000,
    engagedAtMs: Date.now() - 36 * HOUR + 80_000,
    completedAtMs: Date.now() - 36 * HOUR + 4 * 60_000,
    threatTrackId: "FO0005",
    assignedCuasId: "CU0004",
    recommendedCuasId: "CU0004",
    method: "RF Jamming",
    weaponMode: "Weapon Tight",
    snapshot: {
      distanceKm: 6.8, bearingDeg: 95,
      threatHeadingDeg: 275, threatSpeedKmh: 140, threatAltM: 880,
      threatUasType: "Fixed-Wing UAV (unknown)",
      totSec: 210, targetName: "Adampur AB · VP",
    },
    state: "Completed", outcome: "Lost",
    notes: "Target evaded across border before lock could be confirmed.",
  });

  // Early-lifecycle variety — Draft, Dispatched and Rejected so the list
  // shows the full 8-state spread out of the box.
  _directives.push({
    id: "DR0020",
    createdAtMs: Date.now() - 2 * 60_000,
    threatTrackId: "FO0020",
    assignedCuasId: "CU0002",
    recommendedCuasId: "CU0002",
    method: "RF Jamming",
    weaponMode: "Weapon Tight",
    snapshot: {
      distanceKm: 7.2, bearingDeg: 140,
      threatHeadingDeg: 320, threatSpeedKmh: 120, threatAltM: 540,
      threatUasType: "Orlan-10 (probable)",
      totSec: 280, targetName: "Jalandhar Cantt · VP",
    },
    state: "Draft",
  });
  _directives.push({
    id: "DR0030",
    createdAtMs: Date.now() - 90_000,
    threatTrackId: "FO0030",
    assignedCuasId: "CU0003",
    recommendedCuasId: "CU0003",
    method: "Net Capture",
    weaponMode: "Weapon Tight",
    snapshot: {
      distanceKm: 5.1, bearingDeg: 60,
      threatHeadingDeg: 240, threatSpeedKmh: 105, threatAltM: 380,
      threatUasType: "DJI Mavic 3",
      totSec: 150, targetName: "Pathankot AB · VP",
    },
    state: "Dispatched",
  });
  _directives.push({
    id: "DR0040",
    createdAtMs: Date.now() - 12 * HOUR,
    threatTrackId: "FO0040",
    assignedCuasId: "CU0004",
    recommendedCuasId: "CU0004",
    method: "Kinetic",
    weaponMode: "Weapon Free",
    snapshot: {
      distanceKm: 9.9, bearingDeg: 210,
      threatHeadingDeg: 30, threatSpeedKmh: 150, threatAltM: 1100,
      threatUasType: "Fixed-Wing UAV (unknown)",
      totSec: 360, targetName: "Adampur AB · VP",
    },
    state: "Rejected",  // declined before accepting
    notes: "Declined — asset committed to a higher-priority track.",
  });

  /* Pad the demo with more historical task records so the C-UAS Tasks
   * table always shows ≥15 entries. Each clone is a shifted copy of one
   * of the hand-written templates above. */
  const SEED_PAST_TEMPLATES = _directives.filter(
    (d) => d.state === "Completed" || d.state === "Aborted" || d.state === "AARPending",
  );
  const SEED_TARGET = 15;
  let i = 1;
  while (_directives.filter((d) => d.state !== "Draft" && d.state !== "Dispatched" && d.state !== "Upcoming" && d.state !== "Rejected").length < SEED_TARGET) {
    const t = SEED_PAST_TEMPLATES[i % SEED_PAST_TEMPLATES.length];
    const shift = (i + 4) * HOUR;
    _directives.push({
      ...t,
      id: `${t.id}-${i.toString().padStart(2, "0")}`,
      threatTrackId: `${t.threatTrackId}-${i}`,
      createdAtMs:   (t.createdAtMs   ?? Date.now()) - shift,
      ackAtMs:       t.ackAtMs       ? t.ackAtMs       - shift : undefined,
      engagedAtMs:   t.engagedAtMs   ? t.engagedAtMs   - shift : undefined,
      completedAtMs: t.completedAtMs ? t.completedAtMs - shift : undefined,
    });
    i++;
  }
})();

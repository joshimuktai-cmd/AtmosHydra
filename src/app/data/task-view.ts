/**
 * task-view — unified `Task` view-model projecting BOTH task sources into one
 * shape the Tasks page + detail panel consume:
 *   • engagement.ts directives  → "assigned" C-UAS tasks (Map dispatch)
 *   • task-store.ts records      → user-created "now" / "scheduled" tasks
 *
 * Each Task carries an `applyPatch` closure so the lifecycle transition engine
 * stays source-agnostic (directive → updateDirective, store → updateStoreTask).
 */

import {
  getDirectives, updateDirective,
  type EngagementDirective, type DirectiveState,
} from "./engagement";
import {
  getStoreTasks, updateStoreTask,
  type StoreTask, type TaskType, type TaskOutcome,
  type Preference, type AssetCuas, type AssetUas, type General, type EmPath, type FlightPath,
} from "./task-store";
import { cuasInventory } from "./edge-atmos-pilot";
import type { BadgeColorFamily } from "../components/shared/StatusBadge";

export type { TaskType, TaskOutcome, Preference, AssetCuas, AssetUas, General, EmPath, FlightPath } from "./task-store";

/* ── Lifecycle state metadata (shared by table pill + panel pill) ── */
export const SPEC_STATE: Record<DirectiveState, string> = {
  Draft: "Draft", Dispatched: "Dispatched", Upcoming: "Upcoming", Active: "Active",
  Rejected: "Rejected", Aborted: "Aborted", AARPending: "AAR pending", Completed: "Completed",
};
export const STATE_COLOR: Record<DirectiveState, string> = {
  Draft: "#64748b", Dispatched: "#6366f1", Upcoming: "#6366f1", Active: "#10b981",
  Rejected: "#dc2626", Aborted: "#dc2626", AARPending: "#eab308", Completed: "#10b981",
};
export const STATE_FAMILY: Record<DirectiveState, BadgeColorFamily> = {
  Draft: "gray", Dispatched: "indigo", Upcoming: "indigo", Active: "success",
  Rejected: "error", Aborted: "error", AARPending: "warning", Completed: "success",
};
export const TASK_STATES: DirectiveState[] = [
  "Draft", "Dispatched", "Upcoming", "Active", "Rejected", "Aborted", "AARPending", "Completed",
];
export type { DirectiveState } from "./engagement";
export const PRIORITY_FAMILY: Record<Priority, BadgeColorFamily> = { P1: "error", P2: "warning", P3: "gray" };
export const ORIGIN_LABEL: Record<TaskVariant, string> = { assigned: "Assigned", now: "Start now", scheduled: "Scheduled" };
export type TaskVariant = "assigned" | "now" | "scheduled";
export type Priority = "P1" | "P2" | "P3";

export interface ThreatInfo {
  uasType: string;
  track: string;       // "geo · alt · speed · heading"
  priority: Priority;
  targetName: string;
  method: string;
  ingressAz: number;
  totSec: number;
}
export interface OperatorCard { name: string; rank: string; unit: string }
export interface CuasCard { id: string; name: string; location: string }

export interface Task {
  id: string;
  type: TaskType;
  variant: TaskVariant;
  state: DirectiveState;
  source: "directive" | "store";

  createdAtMs: number;
  ackAtMs?: number;
  engagedAtMs?: number;
  completedAtMs?: number;
  outcome?: TaskOutcome;
  notes?: string;

  // Denormalised for table columns
  title: string;
  assetName: string;
  operatorName: string;
  priority?: Priority;
  method?: string;
  startMs?: number;
  startLocation?: string;

  // Variant payloads / resolved cards
  threat?: ThreatInfo;
  operator?: OperatorCard;
  cuas?: CuasCard;
  preference?: Preference;
  assetCuas?: AssetCuas;
  assetUas?: AssetUas;
  general?: General;
  emPath?: EmPath;
  flightPath?: FlightPath;

  /** Source-agnostic writer used by the transition engine. */
  applyPatch: (patch: Record<string, unknown>) => void;
}

/* ===================================================================
   SHARED DERIVATIONS (assigned C-UAS, from the directive snapshot)
   =================================================================== */
const CUAS_OPERATORS: OperatorCard[] = [
  { name: "Maj S. Jadhav",    rank: "Maj",     unit: "14 Sqn" },
  { name: "Capt R. Nair",     rank: "Capt",    unit: "9 Air Def Regt" },
  { name: "Sqn Ldr V. Reddy", rank: "Sqn Ldr", unit: "22 Sqn" },
  { name: "Lt A. Bose",       rank: "Lt",      unit: "7 Air Def Regt" },
];
function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}
export function cuasOperator(d: EngagementDirective): OperatorCard {
  return CUAS_OPERATORS[hash(d.assignedCuasId + d.id) % CUAS_OPERATORS.length];
}
export function cuasPriority(d: EngagementDirective): Priority {
  const s = d.snapshot;
  const score = (s.threatSpeedKmh >= 140 ? 2 : s.threatSpeedKmh >= 100 ? 1 : 0)
    + (s.threatAltM >= 800 ? 1 : 0)
    + (s.totSec > 0 && s.totSec <= 120 ? 1 : 0);
  return score >= 3 ? "P1" : score >= 1 ? "P2" : "P3";
}
function cuasName(d: EngagementDirective): string {
  const c = cuasInventory.find((x) => x.id === d.assignedCuasId);
  return c?.name.split(" · ")[0] ?? d.assignedCuasId;
}
function cuasLocation(d: EngagementDirective): string {
  const c = cuasInventory.find((x) => x.id === d.assignedCuasId);
  const site = c?.name.split(" · ")[1];
  if (site) return site;
  if (c) return `${c.lat.toFixed(3)}N ${c.lng.toFixed(3)}E`;
  return d.snapshot.targetName.split(" · ")[0];
}
/** Stable geo string from a track id (dummy-but-relevant). */
function trackGeo(trackId: string): string {
  const h = hash(trackId);
  const lat = 31.3 + (h % 120) / 100;
  const lng = 74.7 + ((h >> 7) % 180) / 100;
  return `${lat.toFixed(2)}N ${lng.toFixed(2)}E`;
}

/* ===================================================================
   ADAPTERS → Task
   =================================================================== */
function fromDirective(d: EngagementDirective): Task {
  const c = cuasInventory.find((x) => x.id === d.assignedCuasId);
  const op = cuasOperator(d);
  const s = d.snapshot;
  return {
    id: d.id,
    type: "cuas",
    variant: "assigned",
    state: d.state,
    source: "directive",
    createdAtMs: d.createdAtMs,
    ackAtMs: d.ackAtMs,
    engagedAtMs: d.engagedAtMs,
    completedAtMs: d.completedAtMs,
    outcome: d.outcome,
    notes: d.notes,
    title: `${s.threatUasType} → ${s.targetName}`,
    assetName: cuasName(d),
    operatorName: op.name,
    priority: cuasPriority(d),
    method: d.method,
    startMs: d.createdAtMs,
    threat: {
      uasType: s.threatUasType,
      track: `${trackGeo(d.threatTrackId)} · ${s.threatAltM} m · ${s.threatSpeedKmh} km/h · ${s.threatHeadingDeg}°`,
      priority: cuasPriority(d),
      targetName: s.targetName,
      method: d.method,
      ingressAz: s.bearingDeg,
      totSec: s.totSec,
    },
    operator: op,
    cuas: { id: d.assignedCuasId, name: c?.name ?? d.assignedCuasId, location: cuasLocation(d) },
    method: d.method,
    applyPatch: (patch) => updateDirective(d.id, patch as Partial<EngagementDirective>),
  };
}

function fromStore(t: StoreTask): Task {
  const op: OperatorCard = { name: t.general.operator, rank: t.general.operatorRank, unit: t.general.operatorUnit };
  return {
    id: t.id,
    type: t.type,
    variant: t.variant,
    state: t.state,
    source: "store",
    createdAtMs: t.createdAtMs,
    ackAtMs: t.ackAtMs,
    engagedAtMs: t.engagedAtMs,
    completedAtMs: t.completedAtMs,
    outcome: t.outcome,
    notes: t.notes,
    title: t.title,
    assetName: t.assetName,
    operatorName: t.general.operator,
    priority: t.general.priority,
    method: t.assetCuas?.method,
    startMs: t.startMs,
    startLocation: t.startLocation,
    operator: op,
    preference: t.preference,
    assetCuas: t.assetCuas,
    assetUas: t.assetUas,
    general: t.general,
    emPath: t.emPath,
    flightPath: t.flightPath,
    applyPatch: (patch) => updateStoreTask(t.id, patch as Partial<StoreTask>),
  };
}

/** Project both sources into the unified Task list. */
export function toTasks(): Task[] {
  return [
    ...getDirectives().map(fromDirective),
    ...getStoreTasks().map(fromStore),
  ];
}

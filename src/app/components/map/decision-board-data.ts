/**
 * decision-board-data.ts — Column definitions, bucketing helpers, icon/color
 * mappings, autonomy, source-filter, and widget pre-fill helpers for the
 * Decision Board kanban + Live Command Console.
 */

import {
  Radio, Activity, Sparkles, AlertTriangle, Target, Zap, Shield,
} from "lucide-react";
import type { Observation, Trace, OperationalTask } from "../../data/mock-data";
import {
  observations, traces, operationalTasks,
  allIntelObjects, threats, missions, assets,
} from "../../data/mock-data";

/* ================================================================== */
/*  Autonomy mode (internal — UI uses policy indicator + pause)        */
/* ================================================================== */
export type AutonomyMode = "auto" | "assisted" | "manual";

export const AUTONOMY_LABELS: Record<AutonomyMode, { label: string; description: string }> = {
  auto: { label: "Auto", description: "AI executes after thresholds unless stopped" },
  assisted: { label: "Assisted", description: "AI recommends, human confirms" },
  manual: { label: "Manual", description: "Every action requires human approval" },
};

/* ================================================================== */
/*  Policy text (spec section 3)                                       */
/* ================================================================== */
export const POLICY_TEXT = {
  autoProceed:
    "Auto-proceed allowed when: Threat confidence ≥ threshold AND Severity ≥ threshold AND predicted P(neutralize) ≥ threshold AND collateral risk ≤ threshold AND rules satisfied.",
  humanGates:
    "Human gates: At any stage, user can Review / Accept / Reject to override.",
  abortRule:
    "Abort rule: Any AI-created mission must have a clear Abort capability available during the abortable window.",
  auditRule:
    "Audit rule: Every Accept / Reject / Review must log: actor, timestamp, reason (reason required for Reject; optional for Accept; Review creates 'under review' state + notes).",
  thresholds: "Policy thresholds (configured)",
};

/* ================================================================== */
/*  Source filter                                                       */
/* ================================================================== */
export const SOURCE_TYPES = [
  "All", "Radar", "RF", "SITREP", "Optical", "Acoustic", "Fused",
] as const;
export type SourceFilter = (typeof SOURCE_TYPES)[number];

/* ================================================================== */
/*  Status filter                                                      */
/* ================================================================== */
export const STATUS_FILTERS = [
  "All", "Pending review", "Auto-proceeding", "Terminal",
] as const;
export type StatusFilter = (typeof STATUS_FILTERS)[number];

/* ================================================================== */
/*  Column definitions per lane                                        */
/* ================================================================== */
export interface ColumnDef {
  key: string;
  label: string;
  color?: string; // accent color for header
}

/* ---- Intel Stream sub-sections ---- */
export const OBS_COLUMNS: ColumnDef[] = [
  { key: "CREATED", label: "Created" },
  { key: "PROMOTED", label: "Promoted", color: "var(--chart-green)" },
  { key: "FLAGGED_INVALID", label: "Flagged Invalid", color: "var(--chart-red)" },
  { key: "ARCHIVED", label: "Archived", color: "var(--chart-slate)" },
  { key: "SPAM", label: "Spam", color: "var(--chart-slate)" },
];

export const TRACE_COLUMNS: ColumnDef[] = [
  { key: "PROMOTED", label: "Promoted", color: "var(--chart-green)" },
  { key: "DROPPED", label: "Dropped", color: "var(--chart-slate)" },
  { key: "TRACKING", label: "Tracking", color: "var(--chart-indigo)" },
  { key: "MODIFIED", label: "Modified", color: "var(--chart-amber)" },
  { key: "CREATED", label: "Created" },
  { key: "LINKED", label: "Linked", color: "var(--chart-cyan)" },
  { key: "ARCHIVED", label: "Archived", color: "var(--chart-slate)" },
];

export const INTEL_COLUMNS: ColumnDef[] = [
  { key: "CREATED", label: "Created" },
  { key: "AWAITING_CORRELATION", label: "Awaiting Correlation", color: "var(--chart-amber)" },
  { key: "CORRELATED", label: "Correlated", color: "var(--chart-indigo)" },
  { key: "ATTACHED_TO_THREAT", label: "Linked to Threat", color: "var(--chart-cyan)" },
  { key: "FLAGGED_INVALID", label: "Flagged Invalid", color: "var(--chart-red)" },
  { key: "REJECTED_LOW_CONFIDENCE", label: "Low Confidence", color: "var(--chart-slate)" },
  { key: "ARCHIVED", label: "Archived", color: "var(--chart-slate)" },
];

/* Merged Intel Stream (all three) */
export const INTEL_STREAM_ALL_COLUMNS: ColumnDef[] = [
  ...OBS_COLUMNS,
  ...TRACE_COLUMNS.filter(c => !OBS_COLUMNS.find(o => o.key === c.key)),
  ...INTEL_COLUMNS.filter(c => !OBS_COLUMNS.find(o => o.key === c.key) && !TRACE_COLUMNS.find(t => t.key === c.key)),
];

/* ---- Threat lane ---- */
export const THREAT_COLUMNS: ColumnDef[] = [
  { key: "DETECTED", label: "Detected" },
  { key: "EVALUATED", label: "Evaluated", color: "var(--chart-amber)" },
  { key: "TRACKED", label: "Tracked", color: "var(--chart-indigo)" },
  { key: "CLASSIFIED", label: "Classified", color: "var(--chart-violet)" },
  { key: "HIGH_CONFIDENCE_THREAT", label: "High Conf.", color: "var(--chart-red)" },
  { key: "UNDER_ENGAGEMENT", label: "Engaged", color: "var(--chart-red)" },
  { key: "DISRUPTED", label: "Disrupted", color: "var(--chart-green)" },
  { key: "NEUTRALIZED", label: "Neutralised", color: "var(--chart-green)" },
  { key: "ESCAPED", label: "Escaped", color: "var(--chart-amber)" },
  { key: "LOST", label: "Lost", color: "var(--chart-slate)" },
  { key: "CLOSED", label: "Archived", color: "var(--chart-slate)" },
];

/* ---- Mission lane ---- */
export const MISSION_COLUMNS: ColumnDef[] = [
  { key: "PLANNED", label: "Declared" },
  { key: "QUEUED", label: "Approved", color: "var(--chart-indigo)" },
  { key: "DISPATCHED", label: "Dispatched", color: "var(--chart-cyan)" },
  { key: "ACTIVE", label: "Active", color: "var(--chart-green)" },
  { key: "COMPLETED", label: "Completed", color: "var(--chart-green)" },
  { key: "ABORTED", label: "Aborted", color: "var(--chart-red)" },
];

/* ---- Task lane ---- */
export const TASK_COLUMNS: ColumnDef[] = [
  { key: "DISPATCHED", label: "Dispatched" },
  { key: "PENDING_ACCEPTANCE", label: "Pending Accept.", color: "var(--chart-amber)" },
  { key: "ACCEPTED", label: "Accepted", color: "var(--chart-indigo)" },
  { key: "IN_PROGRESS", label: "In Progress", color: "var(--chart-cyan)" },
  { key: "COMPLETED", label: "Completed", color: "var(--chart-green)" },
  { key: "INTERRUPTED", label: "Interrupted", color: "var(--chart-red)" },
  { key: "EXPIRED", label: "Expired", color: "var(--chart-slate)" },
];

/* ---- Resources (embedded in missions, not a standalone lane) ---- */
export const READINESS_BUCKETS: ColumnDef[] = [
  { key: "Patrolling", label: "Patrolling", color: "var(--chart-green)" },
  { key: "Deploying", label: "Deploying", color: "var(--chart-amber)" },
  { key: "Deployed", label: "Deployed", color: "var(--chart-cyan)" },
  { key: "Inactive", label: "Inactive", color: "var(--chart-slate)" },
];

/* ================================================================== */
/*  Generic bucketing function                                         */
/* ================================================================== */
export function bucketByState<T extends Record<string, any>>(
  items: T[],
  stateField: string,
  columns: ColumnDef[],
): Record<string, T[]> {
  const result: Record<string, T[]> = {};
  columns.forEach(c => { result[c.key] = []; });
  items.forEach(item => {
    const state = String(item[stateField] ?? "");
    if (result[state]) result[state].push(item);
  });
  return result;
}

/* ================================================================== */
/*  Object-type -> icon / tint mapping                                 */
/* ================================================================== */
export type BoardObjectType = "OBS" | "TRC" | "INT" | "THR" | "MSN" | "TSK" | "ASSET";

export const TYPE_ICON: Record<BoardObjectType, React.ElementType> = {
  OBS: Radio,
  TRC: Activity,
  INT: Sparkles,
  THR: AlertTriangle,
  MSN: Target,
  TSK: Zap,
  ASSET: Shield,
};

export const TYPE_TINT: Record<BoardObjectType, string> = {
  OBS: "var(--card-tint-neutral)",
  TRC: "var(--card-tint-neutral)",
  INT: "var(--card-tint-intel)",
  THR: "var(--card-tint-threat)",
  MSN: "var(--card-tint-strike)",
  TSK: "var(--card-tint-strike)",
  ASSET: "var(--card-tint-success)",
};

export const TYPE_TINT_BORDER: Record<BoardObjectType, string> = {
  OBS: "var(--card-tint-neutral-border)",
  TRC: "var(--card-tint-neutral-border)",
  INT: "var(--card-tint-intel-border)",
  THR: "var(--card-tint-threat-border)",
  MSN: "var(--card-tint-strike-border)",
  TSK: "var(--card-tint-strike-border)",
  ASSET: "var(--card-tint-success-border)",
};

/* ================================================================== */
/*  Severity / Priority helpers                                        */
/* ================================================================== */
export function severityColor(s: string): string {
  switch (s) {
    case "Critical": return "var(--chart-red)";
    case "High": return "var(--chart-amber)";
    case "Medium": return "var(--chart-indigo)";
    default: return "var(--chart-slate)";
  }
}

/* ================================================================== */
/*  Decision window timer — how long before AI auto-proceeds           */
/* ================================================================== */
const BASE_WINDOW: Record<string, number> = {
  OBS: 60, TRC: 90, INT: 120, THR: 180, MSN: 240, TSK: 150, ASSET: 75,
};

/** Deterministic decision-window timer per card based on type, severity, and ID hash. */
export function getDecisionWindow(type: string, id: string, severity?: string): number {
  const base = BASE_WINDOW[type] || 120;
  const sevMod = severity === "Critical" ? 0.6 : severity === "High" ? 0.8 : 1.0;
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = ((hash << 5) - hash) + id.charCodeAt(i);
  const variance = (Math.abs(hash) % 40) - 20; // -20 to +20
  return Math.max(30, Math.round(base * sevMod + variance));
}

/* ================================================================== */
/*  Counter badge data                                                 */
/* ================================================================== */
export interface CounterBadge {
  key: string;
  label: string;
  count: number;
  color: string;
}

export function getCounterBadges(): CounterBadge[] {
  const obsNew = observations.filter(o => o.state === "CREATED").length;
  const trcTracking = traces.filter(t => t.state === "TRACKING" || t.state === "MODIFIED").length;
  const intAwaiting = allIntelObjects.filter((i: any) => i.correlation_status === "AWAITING_CORRELATION").length;
  const thrActive = threats.filter(t =>
    !["CLOSED", "NEUTRALIZED", "LOST"].includes(t.lifecycle_state)
  ).length;
  const msnPending = missions.filter(m =>
    m.strike_state === "PLANNED" || m.strike_state === "QUEUED"
  ).length;
  const tskPending = operationalTasks.filter(t =>
    t.state === "PENDING_ACCEPTANCE" || t.state === "DISPATCHED"
  ).length;

  return [
    { key: "OBS", label: "Observations", count: obsNew, color: "var(--chart-slate)" },
    { key: "TRC", label: "Traces", count: trcTracking, color: "var(--chart-indigo)" },
    { key: "INT", label: "Intel", count: intAwaiting, color: "var(--chart-violet, #8b5cf6)" },
    { key: "THR", label: "Threats", count: thrActive, color: "var(--chart-red)" },
    { key: "MSN", label: "Missions", count: msnPending, color: "var(--chart-cyan)" },
    { key: "TSK", label: "Tasks", count: tskPending, color: "var(--chart-amber)" },
  ];
}

/* ================================================================== */
/*  Summary data for Live Command Console                              */
/* ================================================================== */
export interface PipelineSummary {
  intelStreamTotal: number;
  intelPendingCorrelation: number;
  threatsActive: number;
  threatsCritical: number;
  missionsActive: number;
  missionsAutoCreated: number;
  tasksInProgress: number;
  autoActionsQueued: number;
}

export function getPipelineSummary(): PipelineSummary {
  const intelStreamTotal = observations.length + traces.length + allIntelObjects.length;
  const intelPendingCorrelation = allIntelObjects.filter(
    (i: any) => i.correlation_status === "AWAITING_CORRELATION"
  ).length;
  const threatsActive = threats.filter(
    t => !["CLOSED", "NEUTRALIZED", "LOST"].includes(t.lifecycle_state)
  ).length;
  const threatsCritical = threats.filter(
    t => t.priorityTier === "Critical" && !["CLOSED", "NEUTRALIZED", "LOST"].includes(t.lifecycle_state)
  ).length;
  const missionsActive = missions.filter(
    m => m.strike_state === "ACTIVE" || m.strike_state === "DISPATCHED"
  ).length;
  const missionsAutoCreated = missions.filter(
    m => m.engagementMode === "Auto" || m.engagementMode === "Assisted"
  ).length;
  const tasksInProgress = operationalTasks.filter(
    t => t.state === "IN_PROGRESS" || t.state === "PENDING_ACCEPTANCE"
  ).length;
  const autoActionsQueued = observations.filter(o => o.state === "CREATED").length
    + allIntelObjects.filter((i: any) => i.correlation_status === "AWAITING_CORRELATION").length;

  return {
    intelStreamTotal, intelPendingCorrelation,
    threatsActive, threatsCritical,
    missionsActive, missionsAutoCreated,
    tasksInProgress, autoActionsQueued,
  };
}

/* ================================================================== */
/*  Widget stack — pre-fill items for Live Command Console             */
/* ================================================================== */
export interface WidgetCardItem {
  id: string;
  type: BoardObjectType;
  title: string;
  subtitle: string;
  severity?: string;
  state: string;
  timerSec?: number;
  timerLabel?: string;
  linkedCount?: number;
  linkedItems?: { id: string; label: string }[];
  confidence?: number;
  location?: string;
  whatHappensNext?: string;
  isAutoCreated?: boolean;
  engagementMode?: string;
  sourceType?: string;
  classification?: string;
  pNeutralize?: number;
  attribution?: string;
  assignee?: string;
}

/* ================================================================== */
/*  Planning Gates (Mission cards)                                     */
/* ================================================================== */
export type GateStatus = "not_started" | "suggested" | "allocated" | "allocated_override" | "reserved" | "assigned" | "accepted" | "planned" | "dispatched" | "active" | "completed" | "aborted";

export interface PlanningGate {
  key: "asset_allocation" | "operator_assignment" | "dispatch";
  label: string;
  status: GateStatus;
}

/* ================================================================== */
/*  Asset Allocation Gate data (Mission detail panel)                   */
/* ================================================================== */
export interface AssetSuggestion {
  id: string;
  name: string;
  assetType: string;       // Jammer / Interceptor / Dome
  readiness: "Inactive" | "Patrolling" | "Deploying" | "Deployed" | "Engaging";
  distance: string;
  engagementType: string;
  timeToEngage: string;
  pNeutralizeContribution: number;
  rangeSuitability: "suitable" | "marginal" | "out_of_range";
  isPrimary: boolean;
  constraints?: string[];
  currentAssignment?: string;
}

export interface FeasibilityCheck {
  label: string;
  status: "pass" | "fail" | "warning";
  detail?: string;
}

export interface OperatorSuggestion {
  name: string;
  role: string;
  status: "suggested" | "assigned" | "accepted";
  currentLoad?: string;
}

/* ================================================================== */
/*  Strike Readiness (Threat cards)                                    */
/* ================================================================== */
export type StrikeReadiness = "not_ready" | "ready" | "needs_review";

/* Widget stack subtitles follow the same badge/description system:
 *  Badges handle: state, severity, source, mode, classification
 *  Subtitle = unique narrative only (no repeating badge info)
 */
export function getWidgetStack(): WidgetCardItem[] {
  return [
    {
      id: "T_2322", type: "THR",
      title: "Threat T_2322",
      subtitle: "High-confidence drone swarm",
      severity: "Critical", state: "HIGH_CONFIDENCE_THREAT",
      classification: "Hostile",
      linkedCount: 3, confidence: 82,
      linkedItems: [{ id: "INT_013", label: "Intel" }, { id: "INT_011", label: "Intel" }, { id: "INT_009", label: "Intel" }],
      location: "31.331°N, 75.577°E",
      whatHappensNext: "Auto mission in 01:33",
      sourceType: "Fused",
      attribution: "Fused from 3 Intel sources",
    },
    {
      id: "T_2319", type: "THR",
      title: "Threat T_2319",
      subtitle: "Heading 225°, alt 120m",
      severity: "High", state: "TRACKED",
      linkedCount: 3, confidence: 78,
      linkedItems: [{ id: "INT_001", label: "Intel" }],
      location: "31.331°N, 75.577°E",
      whatHappensNext: "Classification review pending",
      sourceType: "Radar",
      attribution: "RADAR via Sentinel AI",
    },
    {
      id: "M_1006", type: "MSN",
      title: "Mission Bhairav",
      subtitle: "Mission Bhairav · Counter-UAS",
      severity: "Critical", state: "DISPATCHED",
      isAutoCreated: true, engagementMode: "Assisted",
      pNeutralize: 88,
      linkedItems: [{ id: "T_2322", label: "Threat" }, { id: "CD_JAMMER_02", label: "Asset" }],
      whatHappensNext: "Active engagement — Abort available",
      timerSec: 118, timerLabel: "Auto-activates in",
      attribution: "Strike AI · Lt. Vikram Nair",
    },
    {
      id: "INT_011", type: "INT",
      title: "Intel INT_011",
      subtitle: "Ground observer report",
      state: "AWAITING_CORRELATION", confidence: 88,
      whatHappensNext: "Auto-correlate in 01:25",
      sourceType: "SITREP",
      attribution: "SITREP from Col. Arjun Mehta",
    },
    {
      id: "TSK_5003", type: "TSK",
      title: "Task TSK_5003",
      subtitle: "Jamming deployment",
      severity: "High", state: "PENDING_ACCEPTANCE",
      timerSec: 150, timerLabel: "Expiry in",
      linkedItems: [{ id: "M_1003", label: "Mission" }],
      whatHappensNext: "Expires if not accepted",
      assignee: "Op. Rajan Kumar",
    },
    {
      id: "M_1004", type: "MSN",
      title: "Mission Trishul",
      subtitle: "Mission Trishul · Counter-UAS",
      severity: "High", state: "PLANNED",
      isAutoCreated: true, engagementMode: "Auto",
      pNeutralize: 78,
      linkedItems: [{ id: "T_2319", label: "Threat" }],
      whatHappensNext: "Auto-approve in 02:48",
      attribution: "Strike AI · Auto-generated",
    },
  ];
}

/* ================================================================== */
/*  Count by state (for section header pills)                          */
/* ================================================================== */
export function countByState(items: { state: string }[], columns: ColumnDef[]): Record<string, number> {
  const counts: Record<string, number> = {};
  columns.forEach(c => { counts[c.key] = 0; });
  items.forEach(item => { if (counts[item.state] !== undefined) counts[item.state]++; });
  return counts;
}

/* ================================================================== */
/*  Bucket classification (spec section 2)                             */
/*  Every card falls into exactly one of three buckets:                */
/*    needs_review  — actionable, waiting for human or AI              */
/*    auto_proceeding — has a timer and is counting down               */
/*    terminal — reached an end state, no further transitions          */
/* ================================================================== */
export type BucketKey = "needs_review" | "auto_proceeding" | "terminal";

export const BUCKET_META: Record<BucketKey, { label: string; color: string }> = {
  needs_review: { label: "Needs Review", color: "var(--chart-amber)" },
  auto_proceeding: { label: "Auto-Proceeding", color: "var(--chart-indigo)" },
  terminal: { label: "Terminal", color: "var(--chart-slate)" },
};

/** States that represent an end state — no further AI or human transitions. */
export const TERMINAL_STATES = new Set([
  // OBS
  "FLAGGED_INVALID", "ARCHIVED", "SPAM",
  // TRC
  "DROPPED",
  // INT
  "REJECTED_LOW_CONFIDENCE", "ATTACHED_TO_THREAT",
  // THR
  "NEUTRALIZED", "DISRUPTED", "ESCAPED", "LOST", "CLOSED",
  // MSN
  "COMPLETED", "ABORTED",
  // TSK
  "COMPLETED", "INTERRUPTED", "EXPIRED",
]);

/** Classify a single card into one of three buckets. */
export function classifyBucket(card: {
  state: string; type?: string; timerSec?: number; held?: boolean;
}, elapsed: number): BucketKey {
  if (TERMINAL_STATES.has(card.state)) return "terminal";
  // Has an active timer and not held → auto-proceeding
  if (card.timerSec != null && !card.held) {
    const rem = Math.max(0, card.timerSec - elapsed);
    if (rem > 0) return "auto_proceeding";
  }
  return "needs_review";
}

/** Group an array of cards into the three buckets, preserving order. */
export function bucketCards<T extends { state: string; timerSec?: number; held?: boolean; type?: string }>(
  cards: T[], elapsed: number,
): Record<BucketKey, T[]> {
  const result: Record<BucketKey, T[]> = {
    needs_review: [], auto_proceeding: [], terminal: [],
  };
  cards.forEach(c => {
    result[classifyBucket(c, elapsed)].push(c);
  });
  return result;
}

/* ================================================================== */
/*  Urgency sort (Critical/expiring first)                             */
/* ================================================================== */
export function sortByUrgency(cards: { state: string; severity?: string; timerSec?: number; confidence?: number }[], elapsed: number): typeof cards {
  return [...cards].sort((a, b) => urgencyScore(b, elapsed) - urgencyScore(a, elapsed));
}

function urgencyScore(card: { state: string; severity?: string; timerSec?: number; confidence?: number }, elapsed: number): number {
  let score = 0;
  if (card.severity === "Critical") score += 4000;
  else if (card.severity === "High") score += 3000;
  else if (card.severity === "Medium") score += 2000;
  else if (card.severity === "Low") score += 1000;
  if (card.timerSec !== undefined) {
    const rem = Math.max(0, card.timerSec - elapsed);
    score += rem <= 30 ? 500 : rem <= 120 ? 300 : 100;
  }
  const actionable = ["PENDING_ACCEPTANCE", "AWAITING_CORRELATION", "PLANNED", "CREATED", "EVALUATED", "DETECTED"];
  if (actionable.includes(card.state)) score += 200;
  if (card.confidence) score += card.confidence;
  return score;
}

/* ================================================================== */
/*  Pending decision count                                             */
/* ================================================================== */
export function getPendingDecisionCount(): number {
  const badges = getCounterBadges();
  return badges.reduce((sum, b) => sum + b.count, 0);
}

/* ================================================================== */
/*  "What happens next" generator                                      */
/* ================================================================== */
export function getWhatHappensNext(type: string, state: string, timerSec?: number, elapsed?: number): string {
  const rem = timerSec != null && elapsed != null ? Math.max(0, timerSec - elapsed) : null;
  const timeStr = rem != null ? `${String(Math.floor(rem / 60)).padStart(2, "0")}:${String(rem % 60).padStart(2, "0")}` : "";

  switch (`${type}:${state}`) {
    case "OBS:CREATED": return rem ? `AI next: Auto-promote in ${timeStr}` : "Waiting for decision";
    case "TRC:CREATED": return rem ? `AI next: Continuity check in ${timeStr}` : "Waiting for decision";
    case "TRC:TRACKING": return rem ? `AI next: Auto-promote in ${timeStr}` : "Tracking — waiting for decision";
    case "TRC:MODIFIED": return rem ? `AI next: Re-evaluate in ${timeStr}` : "Modified — waiting for decision";
    case "INT:AWAITING_CORRELATION": return rem ? `AI next: Auto-correlate in ${timeStr}` : "Waiting for correlation review";
    case "INT:CREATED": return rem ? `AI next: Auto-process in ${timeStr}` : "Waiting for decision";
    case "THR:DETECTED": return rem ? `AI next: Auto-evaluate in ${timeStr}` : "Waiting for decision";
    case "THR:EVALUATED": return rem ? `AI next: Auto-track in ${timeStr}` : "Waiting for decision";
    case "THR:TRACKED": return rem ? `AI next: Auto-classify in ${timeStr}` : "Waiting for decision";
    case "THR:CLASSIFIED": return rem ? `AI next: Propose Mission in ${timeStr}` : "Escalation candidate";
    case "THR:HIGH_CONFIDENCE_THREAT": return rem ? `AI next: Propose Mission in ${timeStr}` : "Strike ready — awaiting decision";
    case "MSN:PLANNED": return rem ? `AI next: Auto-approve in ${timeStr}` : "Awaiting approval";
    case "MSN:QUEUED": return rem ? `AI next: Auto-dispatch in ${timeStr} (human allocation required)` : "Approved — dispatch pending";
    case "MSN:DISPATCHED": return rem ? `AI next: Auto-activate in ${timeStr}` : "En route to engagement";
    case "TSK:PENDING_ACCEPTANCE": return rem ? `Expires in ${timeStr}` : "Pending operator acceptance";
    case "TSK:DISPATCHED": return rem ? `AI next: Auto-assign in ${timeStr}` : "Dispatched to operator";
    case "TSK:IN_PROGRESS": return rem ? `SLA in ${timeStr}` : "In progress";
    default: return "";
  }
}

export function gateStatusColor(status: GateStatus): string {
  switch (status) {
    case "reserved": case "accepted": case "active": case "completed": return "var(--chart-green)";
    case "allocated": case "allocated_override": case "assigned": case "dispatched": case "planned": return "var(--chart-amber)";
    case "suggested": return "var(--chart-indigo)";
    default: return "var(--chart-slate)";
  }
}

export function gateStatusLabel(status: GateStatus): string {
  switch (status) {
    case "not_started": return "—";
    case "allocated_override": return "Overridden";
    default: return status.charAt(0).toUpperCase() + status.slice(1);
  }
}

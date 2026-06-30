/**
 * DecisionBoardCard — ActionCard for the Action Panel.
 *
 * Card surface spec: 3-row P0 information model per entity type.
 * Goal: split-second operational readability (< 2 seconds).
 *
 * Structure:
 *   Header: Type | ID | State (1-word)
 *   Body:   3 fixed rows (entity-specific)
 *   Footer: Review | Accept | Reject (universal)
 *           + optional mission timer chip
 *
 * Decision model:
 *   Review  = opens detail panel (no side effects)
 *   Accept  = Primary action from spec state table
 *   Reject  = safe negative action per entity/state
 *   All other actions live in the detail panel only.
 */

import React from "react";
import { Pause } from "lucide-react";
import type { BoardObjectType } from "./decision-board-data";

const FG = "'Figtree', sans-serif";

/* ================================================================== */
/*  DATA TYPES                                                         */
/* ================================================================== */
export interface BoardCardData {
  id: string;
  type: BoardObjectType;
  title: string;
  state: string;
  severity?: string;
  summary: string;
  confidence?: number;
  location?: string;
  timerSec?: number;
  timerLabel?: string;
  linkedCount?: number;
  linkedItems?: { id: string; label: string }[];
  auditTrail?: { time: string; action: string }[];
  aiHint?: string;
  sourceType?: string;
  whatHappensNext?: string;
  candidateLinks?: { id: string; confidence: number; label: string }[];
  missionReadiness?: "strike_ready" | "needs_review" | "blocked";
  engagementMode?: string;
  isAutoCreated?: boolean;
  assignee?: string;
  pNeutralize?: number;
  classification?: string;
  sourceMix?: string[];
  held?: boolean;
  subType?: "observation" | "trace" | "intel";
  attribution?: string;
  isPausedForReview?: boolean;
  createdAt?: number;
  planningGates?: { key: string; label: string; status: string }[];
  strikeReadiness?: "not_ready" | "ready" | "needs_review";
  assetHint?: string;
  /* -- Spec-specific fields -- */
  altitude?: number;
  areaName?: string;
  traceDirection?: string;
  traceMovement?: string;
  traceSpeed?: number;
  traceAltitude?: number;
  missionType?: string;
  taskType?: string;
  directive?: string;
  operatorType?: string;
  assetName?: string;
  taskCount?: string;
  upstreamIds?: string[];
}

export type AnimPhase = "exiting" | "entering" | "settled" | null;
export type ActionType = "accept" | "reject" | "expire" | "abort" | "hold" | null;

/* ================================================================== */
/*  ENTITY SYSTEM                                                      */
/* ================================================================== */
export const ENTITY_COLOR: Record<string, string> = {
  OBS: "#3B82F6", TRC: "#8B5CF6", INT: "#F59E0B",
  THR: "#F97316", MSN: "#6172F3", TSK: "#06B6D4",
};

export const ENTITY_LABEL: Record<string, string> = {
  OBS: "OBSERVATION", TRC: "TRACE", INT: "INTEL",
  THR: "THREAT", MSN: "MISSION", TSK: "TASK",
};

const TYPE_LABEL: Record<string, string> = {
  OBS: "Observation", TRC: "Trace", INT: "Intel",
  THR: "Threat", MSN: "Mission", TSK: "Task",
};

/* ================================================================== */
/*  STATE -> 1-WORD DISPLAY (spec normalization)                       */
/*  Every raw backend state must map to exactly 1 word.                */
/* ================================================================== */
const STATE_DISPLAY: Record<string, Record<string, string>> = {
  OBS: {
    CREATED: "New", QUEUED: "Queued",
    PROMOTED: "Linked", SPAM: "Invalid", ARCHIVED: "Archived",
    FLAGGED_INVALID: "Invalid",
  },
  TRC: {
    CREATED: "Init", TRACKING: "Active", MODIFIED: "Active",
    STALE: "Stale",
    PROMOTED: "Fused", DROPPED: "Dropped", ARCHIVED: "Archived",
  },
  INT: {
    CREATED: "New", AWAITING_CORRELATION: "Analyzing",
    CORRELATED: "Classified", MONITORING: "Monitor",
    ATTACHED_TO_THREAT: "Elevated",
    FLAGGED_INVALID: "Dismissed", REJECTED_LOW_CONFIDENCE: "Dismissed",
    ARCHIVED: "Archived",
  },
  THR: {
    DETECTED: "Detected", EVALUATED: "Detected", TRACKED: "Detected",
    CLASSIFIED: "Detected", HIGH_CONFIDENCE_THREAT: "Engaging",
    UNDER_ENGAGEMENT: "Engaging", DISRUPTED: "Disrupted",
    NEUTRALIZED: "Neutralized", ESCAPED: "Escaped",
    LOST: "Archived", CLOSED: "Archived",
  },
  MSN: {
    PLANNED: "Draft", EVALUATED: "Evaluated",
    QUEUED: "Approved", DISPATCHED: "Declared",
    ACTIVE: "Active", COMPLETED: "Completed", ABORTED: "Aborted",
    ARCHIVED: "Archived",
  },
  TSK: {
    DISPATCHED: "Dispatched", PENDING_ACCEPTANCE: "Pending",
    ACCEPTED: "Accepted", IN_PROGRESS: "Active",
    COMPLETED: "Completed", INTERRUPTED: "Interrupted", EXPIRED: "Expired",
  },
};

function getStateWord(type: string, state: string): string {
  const mapped = STATE_DISPLAY[type]?.[state];
  if (mapped) return mapped;
  /* Fallback: take first word only (enforce 1-word rule) */
  const words = state.replace(/_/g, " ").split(" ");
  return words[0].charAt(0).toUpperCase() + words[0].slice(1).toLowerCase();
}

/* State display color — 4 colors only: yellow, green, red, grey */
function stateColor(word: string): string {
  switch (word) {
    case "New": case "Init": case "Detected": case "Dispatched": case "Queued":
      return "#F59E0B";
    case "Active": case "Engaging": case "Analyzing": case "Pending": case "Evaluated":
    case "Linked": case "Fused": case "Classified": case "Approved": case "Declared": case "Accepted": case "Monitor":
    case "Elevated": case "Completed": case "Disrupted": case "Neutralized":
      return "#17B26A";
    case "Invalid": case "Dropped": case "Dismissed": case "Aborted": case "Interrupted": case "Expired": case "Escaped": case "Stale":
      return "#F04438";
    case "Draft": case "Archived":
      return "#6B7280";
    default:
      return "#6B7280";
  }
}

/* ================================================================== */
/*  ACTIONABLE STATES — includes ARCHIVED for all (spec has actions)   */
/* ================================================================== */
const ACTIONABLE_STATES: Record<string, Set<string>> = {
  OBS: new Set(["CREATED", "QUEUED", "PROMOTED", "SPAM", "FLAGGED_INVALID", "ARCHIVED"]),
  TRC: new Set(["CREATED", "TRACKING", "MODIFIED", "STALE", "PROMOTED", "DROPPED", "ARCHIVED"]),
  INT: new Set(["CREATED", "AWAITING_CORRELATION", "CORRELATED", "MONITORING", "ATTACHED_TO_THREAT", "FLAGGED_INVALID", "REJECTED_LOW_CONFIDENCE", "ARCHIVED"]),
  THR: new Set(["DETECTED", "EVALUATED", "TRACKED", "CLASSIFIED", "HIGH_CONFIDENCE_THREAT", "UNDER_ENGAGEMENT", "DISRUPTED", "NEUTRALIZED", "ESCAPED", "LOST", "CLOSED"]),
  MSN: new Set(["PLANNED", "EVALUATED", "QUEUED", "DISPATCHED", "ACTIVE", "COMPLETED", "ABORTED", "ARCHIVED"]),
  TSK: new Set(["DISPATCHED", "PENDING_ACCEPTANCE", "ACCEPTED", "IN_PROGRESS", "COMPLETED", "INTERRUPTED", "EXPIRED"]),
};

/* ================================================================== */
/*  3-ROW P0 DATA MODEL (per entity type)                              */
/* ================================================================== */
interface RowData { label: string; value: string; }

function getP0Rows(data: BoardCardData): RowData[] {
  switch (data.type) {
    case "OBS": {
      const conf = data.confidence !== undefined ? `${data.confidence}%` : "\u2014";
      const src = data.sourceType || "\u2014";
      const loc = data.areaName
        ? `${data.areaName}${data.altitude ? ` \u2022 ${data.altitude} m` : ""}`
        : data.location
          ? data.location.split(",")[0].trim() + (data.altitude ? ` \u2022 ${data.altitude} m` : "")
          : "\u2014";
      return [
        { label: "Confidence", value: conf },
        { label: "Source", value: src },
        { label: "Location", value: loc },
      ];
    }
    case "TRC": {
      const conf = data.confidence !== undefined ? `${data.confidence}%` : "\u2014";
      const obsIds = data.upstreamIds || [];
      const obsStr = obsIds.length > 0
        ? `${obsIds.length} \u2022 ${obsIds.slice(0, 3).join(", ")}${obsIds.length > 3 ? "\u2026" : ""}`
        : data.linkedCount ? `${data.linkedCount}` : "\u2014";
      const dir = data.traceDirection || "UNK";
      const mov = data.traceMovement || "\u2014";
      const spd = data.traceSpeed !== undefined ? `${data.traceSpeed} m/s` : "\u2014";
      const alt = data.traceAltitude !== undefined ? `${data.traceAltitude} m` : "";
      const motion = alt ? `${spd} / ${alt}` : spd;
      const traceStr = data.traceDirection ? `${dir} \u2022 ${mov} \u2022 ${motion}` : mov;
      return [
        { label: "Confidence", value: conf },
        { label: "Observations", value: obsStr },
        { label: "Trace", value: traceStr },
      ];
    }
    case "INT": {
      const conf = data.confidence !== undefined ? `${data.confidence}%` : "\u2014";
      const traceIds = data.upstreamIds || [];
      const trStr = traceIds.length > 0
        ? `${traceIds.length} \u2022 ${traceIds.slice(0, 3).join(", ")}${traceIds.length > 3 ? "\u2026" : ""}`
        : data.linkedCount ? `${data.linkedCount}` : "\u2014";
      const cls = data.classification || "\u2014";
      return [
        { label: "Confidence", value: conf },
        { label: "Traces", value: trStr },
        { label: "Classification", value: cls },
      ];
    }
    case "THR": {
      const conf = data.confidence !== undefined ? `${data.confidence}%` : "\u2014";
      const intelIds = data.upstreamIds || data.linkedItems?.map(li => li.id) || [];
      const intStr = intelIds.length > 0
        ? `${intelIds.length} \u2022 ${intelIds.slice(0, 3).join(", ")}${intelIds.length > 3 ? "\u2026" : ""}`
        : data.linkedCount ? `${data.linkedCount}` : "\u2014";
      const crit = data.severity || "\u2014";
      return [
        { label: "Confidence", value: conf },
        { label: "Intels", value: intStr },
        { label: "Criticality", value: crit },
      ];
    }
    case "MSN": {
      const mType = data.missionType || data.summary?.split("\u00B7")[1]?.trim() || "\u2014";
      const threatIds = data.linkedItems?.filter(li => li.label === "Threat").map(li => li.id) || [];
      const thrStr = threatIds.length > 0
        ? `${threatIds.length} \u2022 ${threatIds.slice(0, 3).join(", ")}`
        : "\u2014";
      const tc = data.taskCount || "\u2014";
      return [
        { label: "Type", value: mType },
        { label: "Threats", value: thrStr },
        { label: "Tasks", value: tc },
      ];
    }
    case "TSK": {
      const tt = data.taskType || "";
      const dir = data.directive || "";
      const directiveStr = tt && dir ? `${tt} \u2022 ${dir}` : tt || dir || data.summary || "\u2014";
      const msnId = data.linkedItems?.find(li => li.label === "Mission")?.id || "\u2014";
      const opAsset = [data.assignee, data.assetName].filter(Boolean).join(" \u2022 ") || "\u2014";
      return [
        { label: "Directive", value: directiveStr },
        { label: "Mission", value: msnId },
        { label: "Operator", value: opAsset },
      ];
    }
    default:
      return [];
  }
}

/* ================================================================== */
/*  SPEC BUTTON SYSTEM (kept for detail panel + label derivation)      */
/* ================================================================== */
interface ActionDef {
  primary: string;
  secondaryA?: string;
  secondaryB?: string;
}

function getSpecActions(type: string, state: string, classification?: string): ActionDef {
  const stateWord = getStateWord(type, state);

  switch (type) {
    case "OBS":
      switch (stateWord) {
        case "New": case "Queued": return { primary: "Assign", secondaryA: "Create Trace", secondaryB: "Invalidate" };
        case "Linked": return { primary: "Open Trace", secondaryA: "Reassign", secondaryB: "Invalidate" };
        case "Invalid": return { primary: "Restore", secondaryA: "Archive" };
        case "Archived": return { primary: "History", secondaryA: "Reopen" };
        default: return { primary: "Assign" };
      }
    case "TRC":
      switch (stateWord) {
        case "Init": return { primary: "Confirm", secondaryA: "Merge", secondaryB: "Drop" };
        case "Active": return { primary: "Fuse", secondaryA: "Merge", secondaryB: "Drop" };
        case "Stale": return { primary: "Resume", secondaryA: "Fuse", secondaryB: "Drop" };
        case "Fused": return { primary: "Open Intel", secondaryA: "Reopen", secondaryB: "Archive" };
        case "Dropped": return { primary: "Restore", secondaryA: "Archive" };
        case "Archived": return { primary: "History", secondaryA: "Reopen" };
        default: return { primary: "Confirm" };
      }
    case "INT": {
      const cls = (classification || "").toLowerCase();
      switch (stateWord) {
        case "New": return { primary: "Analyze", secondaryA: "Dismiss" };
        case "Analyzing": return { primary: "Classify", secondaryA: "Dismiss" };
        case "Classified":
          if (cls === "hostile") return { primary: "Elevate", secondaryA: "Reclassify", secondaryB: "Dismiss" };
          if (cls === "friendly") return { primary: "Monitor", secondaryA: "Reclassify", secondaryB: "Dismiss" };
          return { primary: "Monitor", secondaryA: "Elevate", secondaryB: "Reclassify" };
        case "Monitor": return { primary: "Monitor", secondaryA: "Elevate", secondaryB: "Dismiss" };
        case "Elevated": return { primary: "Open Threat", secondaryA: "Downgrade", secondaryB: "Archive" };
        case "Dismissed": return { primary: "Restore", secondaryA: "Archive" };
        default: return { primary: "Analyze" };
      }
    }
    case "THR":
      switch (stateWord) {
        case "Detected": return { primary: "Create Mission", secondaryA: "Friendly", secondaryB: "Dismiss" };
        case "Engaging": return { primary: "Open Mission", secondaryA: "Escalate", secondaryB: "Stand Down" };
        case "Disrupted": return { primary: "Follow-up", secondaryA: "Monitor", secondaryB: "Close" };
        case "Neutralized": return { primary: "Close", secondaryA: "Archive" };
        case "Escaped": return { primary: "Follow-up", secondaryA: "Close" };
        case "Archived": return { primary: "Reopen" };
        default: return { primary: "Create Mission" };
      }
    case "MSN":
      switch (stateWord) {
        case "Draft": return { primary: "Review", secondaryA: "Regenerate", secondaryB: "Reject" };
        case "Evaluated": return { primary: "Declare", secondaryA: "Regenerate", secondaryB: "Reject" };
        case "Declared": return { primary: "Approve", secondaryA: "Regenerate", secondaryB: "Abort" };
        case "Approved": return { primary: "Dispatch", secondaryA: "Hold", secondaryB: "Abort" };
        case "Active": return { primary: "Open Tasks", secondaryA: "Reassign", secondaryB: "Abort" };
        case "Completed": return { primary: "Outcome", secondaryA: "Archive" };
        case "Aborted": return { primary: "Replan", secondaryA: "Archive" };
        case "Archived": return { primary: "Record", secondaryA: "Clone" };
        default: return { primary: "Review" };
      }
    case "TSK":
      // Task lifecycle CTAs — Review is always primary; one state-driven action.
      // AAR is never offered on the map (done from the Tasks table).
      switch (stateWord) {
        case "Dispatched": return { primary: "Review", secondaryA: "Accept task" };
        case "Pending": return { primary: "Review", secondaryA: "Accept task" };
        case "Upcoming":
        case "Accepted": return { primary: "Review", secondaryA: "Start Task" };
        case "Active":
        case "Running": return { primary: "Review", secondaryA: "End Task" };
        // Terminal / over states → Review only (no AAR on the map).
        case "AARPending":
        case "Completed":
        case "Aborted":
        case "Rejected":
        case "Interrupted":
        case "Expired": return { primary: "Review" };
        default: return { primary: "Review" };
      }
    default:
      return { primary: "Accept" };
  }
}

/* Export for DecisionBoard.tsx compatibility */
export function getCardActionLabels(type: string, state: string): { accept: string; reject: string } {
  const actions = getSpecActions(type, state);
  return { accept: actions.primary, reject: actions.secondaryB || actions.secondaryA || "Reject" };
}

/* What AI will do next */
function getAINextAction(type: string, state: string): string {
  const labels: Record<string, Record<string, string>> = {
    OBS: { CREATED: "Promote to Trace", QUEUED: "Promote to Trace" },
    TRC: { CREATED: "Promote to Intel", TRACKING: "Promote to Intel", MODIFIED: "Promote to Intel" },
    INT: { CREATED: "Auto-correlate", AWAITING_CORRELATION: "Escalate to Threat" },
    THR: { DETECTED: "Evaluate threat", EVALUATED: "Begin tracking", TRACKED: "Classify contact", CLASSIFIED: "Confirm as HCT", HIGH_CONFIDENCE_THREAT: "Initiate engagement" },
    MSN: { PLANNED: "Queue for dispatch", EVALUATED: "Declare mission", QUEUED: "Dispatch mission", DISPATCHED: "Activate mission" },
    TSK: { DISPATCHED: "Send to operator", PENDING_ACCEPTANCE: "Auto-accept", ACCEPTED: "Start execution", IN_PROGRESS: "Mark complete" },
  };
  return labels[type]?.[state] || "AI processing";
}

/* ================================================================== */
/*  ACTION CARD                                                        */
/*  Footer: Review / Accept / Reject (universal 3-button model)        */
/*  - Review = opens detail panel (no side effects)                    */
/*  - Accept = Primary action from spec state table                    */
/*  - Reject = safe negative action per entity/state                   */
/* ================================================================== */
export function ActionCard({
  data, animPhase, actionType,
  onHighlight, onViewDetails, onAction, elapsed,
}: {
  data: BoardCardData;
  animPhase?: AnimPhase;
  actionType?: ActionType;
  onHighlight: () => void;
  onViewDetails: () => void;
  onAction: (action: string) => void;
  elapsed: number;
}) {
  const ec = ENTITY_COLOR[data.type] || "#6B7280";
  const stateWord = getStateWord(data.type, data.state);
  const sc = stateColor(stateWord);
  const rows = getP0Rows(data);
  const isActionable = ACTIONABLE_STATES[data.type]?.has(data.state) || false;
  const rem = data.timerSec != null ? Math.max(0, data.timerSec - elapsed) : null;
  const isUrgent = rem !== null && rem <= 30;
  const specActions = getSpecActions(data.type, data.state, data.classification);

  /* Derive labels for the universal 3-button model */
  const acceptLabel = specActions.primary;
  const rejectLabel = specActions.secondaryB || specActions.secondaryA || "Reject";

  /* Only color values that carry semantic meaning */
  const needsColor = (label: string, value: string): string | undefined => {
    if (label === "Criticality") {
      if (value === "Critical") return "var(--chart-red)";
      if (value === "High") return "var(--chart-amber)";
    }
    if (label === "Classification" && value === "Hostile") return "var(--chart-red)";
    return undefined;
  };

  const animClass =
    animPhase === "exiting" ? "db-card-exit"
      : animPhase === "entering"
        ? actionType === "reject" || actionType === "expire" || actionType === "abort"
          ? "db-card-enter db-card-pulse-red"
          : "db-card-enter db-card-pulse-green"
        : "";

  /* Timer label — universal "AI Approving in" */
  const timerDisplayLabel = "AI Approving in";

  /* Timer color: green → amber → red as time decreases */
  const timerPct = rem !== null && data.timerSec ? rem / data.timerSec : 1;
  const timerColor = timerPct > 0.5 ? "#17B26A" : timerPct > 0.2 ? "#F59E0B" : "#F04438";
  const hasTimer = rem !== null && data.timerSec != null && !data.held && isActionable;

  /* Consistent spacing */
  const P = 16;

  return (
    <div
      className={animClass}
      role="article"
      aria-label={`${data.type} ${data.id}`}
      style={{
        borderRadius: 4,
        backgroundColor: "var(--card)",
        border: isUrgent ? "1px solid rgba(240,68,56,0.4)" : "1px solid #EAECF0",
        boxShadow: isUrgent
          ? "0 0 0 1px rgba(240,68,56,0.08), 0 1px 3px rgba(0,0,0,0.06)"
          : "0 1px 3px rgba(0,0,0,0.04), 0 0 0 0.5px rgba(0,0,0,0.03)",
        position: "relative",
        overflow: "hidden",
        fontFamily: FG,
        transition: "box-shadow 200ms, border-color 200ms, transform 150ms",
      }}
      onMouseEnter={e => {
        e.currentTarget.style.boxShadow = "0 4px 16px rgba(0,0,0,0.08), 0 0 0 0.5px rgba(0,0,0,0.04)";
        e.currentTarget.style.transform = "translateY(-1px)";
        if (!isUrgent) e.currentTarget.style.borderColor = "#D0D5DD";
      }}
      onMouseLeave={e => {
        e.currentTarget.style.boxShadow = isUrgent
          ? "0 0 0 1px rgba(240,68,56,0.08), 0 1px 3px rgba(0,0,0,0.06)"
          : "0 1px 3px rgba(0,0,0,0.04), 0 0 0 0.5px rgba(0,0,0,0.03)";
        e.currentTarget.style.transform = "translateY(0)";
        e.currentTarget.style.borderColor = isUrgent ? "rgba(240,68,56,0.4)" : "#EAECF0";
      }}
    >
      {/* ── HEADER: entity pill + state badge with dot ── */}
      <div
        onClick={onViewDetails}
        style={{
          padding: `${P}px ${P}px 12px`,
          display: "flex", alignItems: "center", gap: 8,
          cursor: "pointer",
        }}
      >
        <span style={{
          display: "inline-flex", alignItems: "center",
          padding: "4px 12px", borderRadius: 4,
          backgroundColor: `color-mix(in srgb, ${ec} 12%, transparent)`,
          border: `1px solid color-mix(in srgb, ${ec} 18%, transparent)`,
          fontFamily: FG, lineHeight: 1,
        }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: ec }}>{TYPE_LABEL[data.type] || data.type}</span>
          <span style={{ fontSize: 12, fontWeight: 600, color: ec, opacity: 0.45, margin: "0 4px" }}>/</span>
          <span style={{ fontSize: 12, fontWeight: 600, color: "var(--foreground)" }}>{data.id}</span>
        </span>

        <div style={{ flex: 1 }} />

        {/* State badge — uses state color, with blinking dot */}
        <span style={{
          display: "inline-flex", alignItems: "center", gap: 4,
          padding: "4px 12px", borderRadius: 4,
          backgroundColor: `color-mix(in srgb, ${sc} 8%, transparent)`,
          border: `1px solid color-mix(in srgb, ${sc} 18%, transparent)`,
          fontSize: 12, fontWeight: 600, color: sc,
          fontFamily: FG, lineHeight: 1,
        }}>
          <span
            className="status-dot-blink"
            style={{
              width: 6, height: 6, borderRadius: "50%",
              backgroundColor: sc, flexShrink: 0,
            }}
          />
          {stateWord}
        </span>
      </div>

      {/* ── BODY: 3 P0 rows ── */}
      <div
        onClick={onViewDetails}
        style={{
          padding: `10px ${P}px 0`,
          display: "flex", flexDirection: "column",
          cursor: "pointer",
          borderTop: "1px solid #EAECF0",
        }}
      >
        {rows.map(row => (
          <div key={row.label} style={{
            display: "flex", alignItems: "baseline", justifyContent: "space-between",
            padding: "8px 0", gap: 16,
          }}>
            <span style={{
              fontSize: 12, fontWeight: 500, color: "var(--muted-foreground)",
              fontFamily: FG, flexShrink: 0,
            }}>{row.label}</span>
            <span style={{
              fontSize: 12, fontWeight: 600,
              color: needsColor(row.label, row.value) || "var(--foreground)",
              fontFamily: FG, textAlign: "right",
              overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
              minWidth: 0,
            }}>{row.value}</span>
          </div>
        ))}
      </div>

      {/* ── AI Timer — minimal gray outline ── */}
      {hasTimer && (
        <div style={{ padding: `8px ${P}px 0` }}>
          <div style={{
            borderRadius: 4,
            backgroundColor: "transparent",
            border: "1px solid #EAECF0",
            padding: "12px 12px",
            display: "flex", flexDirection: "column", gap: 8,
          }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span style={{
                fontSize: 12, fontWeight: 600, color: timerColor,
                fontFamily: FG, letterSpacing: "0.01em",
              }}>{timerDisplayLabel}</span>
              <span style={{
                fontSize: 12, fontWeight: 700, fontVariantNumeric: "tabular-nums",
                color: timerColor, fontFamily: FG,
              }}>{fmtCountdown(rem)}</span>
            </div>
            <div style={{
              height: 4, borderRadius: 2, overflow: "hidden",
              backgroundColor: "#EAECF0",
            }}>
              <div style={{
                height: "100%", borderRadius: 2,
                backgroundColor: timerColor,
                width: `${Math.max(0, timerPct * 100)}%`,
                transition: "width 1s linear, background-color 500ms",
              }} />
            </div>
          </div>
        </div>
      )}

      {/* ── Held state ── */}
      {data.held && (
        <div style={{
          margin: `8px ${P}px 0`, padding: "8px 12px",
          borderRadius: 4,
          backgroundColor: "rgba(245,158,11,0.06)",
          border: "1px solid rgba(245,158,11,0.15)",
          display: "flex", alignItems: "center", gap: 4,
        }}>
          <Pause style={{ width: 9, height: 9, color: "#F59E0B" }} />
          <span style={{
            fontSize: 12, fontWeight: 600, color: "#F59E0B",
            fontFamily: FG,
          }}>Held — auto-proceed paused</span>
        </div>
      )}

      {/* ── Separator when no timer ── */}
      {!hasTimer && !data.held && (
        <div style={{ margin: `8px ${P}px 0`, borderTop: "1px solid #EAECF0" }} />
      )}

      {/* ── FOOTER: Review / Accept / Reject ── */}
      <div style={{
        display: "flex", alignItems: "center", gap: 8,
        padding: `${!hasTimer && !data.held ? "8px" : "12px"} ${P}px ${P}px`,
      }}>
        <button
          onClick={e => { e.stopPropagation(); onViewDetails(); }}
          style={btnBase}
          onMouseEnter={e => {
            e.currentTarget.style.backgroundColor = "var(--secondary)";
            e.currentTarget.style.borderColor = "var(--border)";
          }}
          onMouseLeave={e => {
            e.currentTarget.style.backgroundColor = "transparent";
            e.currentTarget.style.borderColor = "#EAECF0";
          }}
        >Review</button>

        {isActionable && (
          <button
            onClick={e => { e.stopPropagation(); onAction("accept"); }}
            style={{ ...btnBase, color: "#17B26A", borderColor: "rgba(23,178,106,0.3)" }}
            onMouseEnter={e => {
              e.currentTarget.style.backgroundColor = "rgba(23,178,106,0.06)";
              e.currentTarget.style.borderColor = "rgba(23,178,106,0.45)";
            }}
            onMouseLeave={e => {
              e.currentTarget.style.backgroundColor = "transparent";
              e.currentTarget.style.borderColor = "rgba(23,178,106,0.3)";
            }}
          >{acceptLabel}</button>
        )}

        {isActionable && (
          <button
            onClick={e => { e.stopPropagation(); onAction("reject"); }}
            style={{ ...btnBase, color: "var(--muted-foreground)" }}
            onMouseEnter={e => {
              e.currentTarget.style.backgroundColor = "rgba(240,68,56,0.04)";
              e.currentTarget.style.color = "#F04438";
              e.currentTarget.style.borderColor = "rgba(240,68,56,0.3)";
            }}
            onMouseLeave={e => {
              e.currentTarget.style.backgroundColor = "transparent";
              e.currentTarget.style.color = "var(--muted-foreground)";
              e.currentTarget.style.borderColor = "#EAECF0";
            }}
          >{rejectLabel}</button>
        )}
      </div>
    </div>
  );
}

/* Shared button base */
const btnBase: React.CSSProperties = {
  height: 28, padding: "0 12px", borderRadius: 4,
  border: "1px solid #EAECF0",
  backgroundColor: "transparent",
  color: "var(--foreground)",
  fontSize: 12, fontWeight: 500, fontFamily: FG, cursor: "pointer",
  transition: "all 140ms ease",
  whiteSpace: "nowrap",
};

/* ================================================================== */
/*  TIMER FORMAT                                                       */
/* ================================================================== */
export function fmtCountdown(sec: number): string {
  const s = Math.max(0, sec);
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

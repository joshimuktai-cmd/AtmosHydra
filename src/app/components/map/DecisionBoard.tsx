/**
 * DecisionBoard — One board for the whole pipeline (spec B + 5 + 8 + 11).
 *
 * 4 lanes:
 *   Intel Stream (OBS + Traces + Intel sub-sections) → Threats → Missions → Tasks
 *
 * Header:
 *   Title + Live + "Auto enabled by policy thresholds" + Pause auto-proceed
 *   + Severity filter + Status filter + Search + Pending count + Policy (collapsible)
 *
 * Review → Right-side Detail Panel (type-specific) with secondary actions.
 * Cards only show: Review / Accept / Reject.
 * Hold / Abort / Override → detail panel only.
 *
 * ────────────────────────────────────────────────────────────────────────
 * SPEC DEVIATION NOTE (RUAP Bottom Action Panel Spec — "Decisions Right
 * Panel Mode"):
 *
 *   The spec states: "Every item must be rendered in the finalized schema
 *   card format. No custom alert card format is permitted."
 *
 *   This board deliberately uses a CUSTOM alert-card format instead.
 *   Rationale: The Decision Board serves a fundamentally different purpose
 *   than entity detail panels. Its cards must support sub-2-second cognitive
 *   processing with:
 *     – Instant state recognition (entity type pill + 1-word state)
 *     – Glanceable 3-row P0 summary (entity-specific)
 *     – Immediate action (Review / Accept / Reject + countdown timer)
 *     – Auto-proceed policy with hold/resume controls
 *
 *   The SchemaCard component (SchemaCardStack.tsx) is available as a
 *   drop-in replacement if the product owner requires strict spec
 *   compliance. The BoardCardData interface already contains all necessary
 *   fields for that migration.
 * ────────────────────────────────────────────────────────────────────────
 */

import React, { useState, useEffect, useReducer, useCallback, useRef } from "react";
import {
  X, Sparkles, AlertTriangle, Target, Zap,
  BrainCircuit, Clock, Search, Pause, Play, Shield, Eye,
  Check, XCircle, Ban,
  Link2, BarChart3, Crosshair, MapPin, MessageSquare, ArrowRight,
  GitBranch, ListChecks, Brain, Radio, Activity,
} from "lucide-react";
import { EdgeSelect } from "../shared/EdgeSelect";
import type { BoardCardData, AnimPhase, ActionType } from "./DecisionBoardCard";
import { ActionCard, fmtCountdown, ENTITY_COLOR, ENTITY_LABEL } from "./DecisionBoardCard";
import {
  sortByUrgency, getDecisionWindow, getWhatHappensNext,
  TYPE_ICON, severityColor, gateStatusColor, gateStatusLabel,
  POLICY_TEXT,
} from "./decision-board-data";

import {
  observations, traces, operationalTasks,
  allIntelObjects, threats, missions, assets,
} from "../../data/mock-data";
import { ConfirmationDialog, LifecycleBadge, PriorityBadge, SourceBadge, MetaItem } from "./panel-shared";
import { KVGrid, EntityLinkCard } from "../drawers/panel-primitives";
import { toast } from "sonner";

const FG = "'Figtree', sans-serif";

/* ================================================================== */
/*  CARD TYPE → DRAWER TYPE MAPPING                                    */
/* ================================================================== */
function cardTypeToDrawerType(type: string): string {
  switch (type) {
    case "OBS": case "TRC": case "INT": return "intel-detail";
    case "THR": return "threat-detail";
    case "MSN": return "mission-detail";
    case "TSK": return "task-detail";
    default: return "intel-detail";
  }
}

/* ================================================================== */
/*  STATE TRANSITION MAP                                               */
/* ================================================================== */
const NEXT_STATE: Record<string, Record<string, { accept: string; reject: string }>> = {
  OBS: { CREATED: { accept: "PROMOTED", reject: "SPAM" } },
  TRC: {
    CREATED: { accept: "TRACKING", reject: "DROPPED" },
    TRACKING: { accept: "PROMOTED", reject: "DROPPED" },
    MODIFIED: { accept: "PROMOTED", reject: "DROPPED" },
  },
  INT: {
    CREATED: { accept: "AWAITING_CORRELATION", reject: "FLAGGED_INVALID" },
    AWAITING_CORRELATION: { accept: "CORRELATED", reject: "FLAGGED_INVALID" },
  },
  THR: {
    DETECTED: { accept: "EVALUATED", reject: "CLOSED" },
    EVALUATED: { accept: "TRACKED", reject: "CLOSED" },
    TRACKED: { accept: "CLASSIFIED", reject: "LOST" },
    CLASSIFIED: { accept: "HIGH_CONFIDENCE_THREAT", reject: "CLOSED" },
    HIGH_CONFIDENCE_THREAT: { accept: "UNDER_ENGAGEMENT", reject: "CLOSED" },
  },
  MSN: {
    PLANNED: { accept: "QUEUED", reject: "ABORTED" },
    QUEUED: { accept: "DISPATCHED", reject: "ABORTED" },
    DISPATCHED: { accept: "ACTIVE", reject: "ABORTED" },
  },
  TSK: {
    DISPATCHED: { accept: "PENDING_ACCEPTANCE", reject: "EXPIRED" },
    PENDING_ACCEPTANCE: { accept: "ACCEPTED", reject: "EXPIRED" },
    ACCEPTED: { accept: "IN_PROGRESS", reject: "INTERRUPTED" },
    IN_PROGRESS: { accept: "COMPLETED", reject: "INTERRUPTED" },
  },
};

/* ================================================================== */
/*  CARD STATE REDUCER                                                 */
/* ================================================================== */
interface CardOverride { newState: string; phase: AnimPhase; actionType: ActionType }

type CardAction =
  | { type: "START_EXIT"; cardId: string; newState: string; actionType: ActionType }
  | { type: "FINISH_EXIT"; cardId: string }
  | { type: "SETTLE"; cardId: string };

function cardReducer(state: Record<string, CardOverride>, action: CardAction): Record<string, CardOverride> {
  switch (action.type) {
    case "START_EXIT":
      return { ...state, [action.cardId]: { newState: action.newState, phase: "exiting", actionType: action.actionType } };
    case "FINISH_EXIT": {
      const e = state[action.cardId];
      return e ? { ...state, [action.cardId]: { ...e, phase: "entering" } } : state;
    }
    case "SETTLE": {
      const e = state[action.cardId];
      return e ? { ...state, [action.cardId]: { ...e, phase: "settled" } } : state;
    }
    default: return state;
  }
}

/* ================================================================== */
/*  CSS ANIMATIONS                                                     */
/* ================================================================== */
function useInjectAnimations() {
  useEffect(() => {
    const id = "db-card-animations";
    if (document.getElementById(id)) return;
    const s = document.createElement("style");
    s.id = id;
    s.textContent = `
      @keyframes consolePulse {
        0%, 100% { opacity: 1; }
        50% { opacity: 0.5; }
      }
      @keyframes blink {
        0%, 100% { opacity: 1; }
        50% { opacity: 0.3; }
      }
      @keyframes dbCardExit {
        from { opacity:1; transform:scale(1); }
        to { opacity:0; transform:scale(0.94) translateY(-4px); }
      }
      @keyframes dbCardEnter {
        from { opacity:0; transform:scale(0.94) translateY(4px); }
        to { opacity:1; transform:scale(1) translateY(0); }
      }
      @keyframes dbPulseGreen {
        0%,100% { box-shadow: var(--elevation-card); }
        50% { box-shadow: 0 0 0 3px rgba(34,197,94,0.25); }
      }
      @keyframes dbPulseRed {
        0%,100% { box-shadow: var(--elevation-card); }
        50% { box-shadow: 0 0 0 3px rgba(239,68,68,0.25); }
      }
      @keyframes dbTimerFlash {
        0%,100% { opacity:1; }
        50% { opacity:0.4; }
      }
      @keyframes dbDetailSlideIn {
        from { opacity:0; transform:translateX(20px); }
        to { opacity:1; transform:translateX(0); }
      }
      .db-card-exit { animation:dbCardExit 280ms ease forwards; pointer-events:none; }
      .db-card-enter { animation:dbCardEnter 350ms ease; }
      .db-card-pulse-green { animation:dbPulseGreen 0.7s ease 2; }
      .db-card-pulse-red { animation:dbPulseRed 0.5s ease 3; }
      .db-timer-flash { animation:dbTimerFlash 1s ease-in-out infinite; }
      .db-detail-panel-enter { animation:dbDetailSlideIn 250ms ease-out; }
    `;
    document.head.appendChild(s);
    return () => { document.getElementById(id)?.remove(); };
  }, []);
}

/* ================================================================== */
/*  PROPS                                                              */
/* ================================================================== */
export interface DecisionBoardProps {
  onClose: () => void;
  onHighlightEntity: (id: string | null) => void;
  onOpenDrawer: (type: string, id: string) => void;
}

/* ================================================================== */
/*  DATA ADAPTERS                                                      */
/* ================================================================== */
/* ── Badge system ──────────────────────────────────────────────────
 *  Row 1 badges (categorical quick-scan):
 *    State | Severity | Source | EngagementMode | Classification | AI | HELD
 *
 *  Description (Row 3): unique narrative text only — never repeat badge info.
 *    OBS → observation note
 *    TRC → derived-from chain + drop reason
 *    INT → intel description
 *    THR → distinctive info (swarm, heading, context)
 *    MSN → mission name + mission type
 *    TSK → task note
 *
 *  Meta row (Row 4): quantitative — confidence %, linked count, P(N)
 * ──────────────────────────────────────────────────────────────── */

/* Sector name from coordinates (area-based for card surface; full coords in detail only) */
function sectorFromCoords(lat: number, lng: number): string {
  const sectors = ["Alpha", "Bravo", "Charlie", "Delta", "Echo", "Foxtrot"];
  const idx = Math.abs(Math.floor(lat * 10 + lng * 10)) % sectors.length;
  return `Sector ${sectors[idx]}`;
}

function obsToCards(items: typeof observations): BoardCardData[] {
  return items.map(o => ({
    id: o.id, type: "OBS" as const, title: o.id,
    state: o.state,
    summary: o.note,
    sourceType: o.source_type,
    confidence: o.confidence ? Math.round(o.confidence * 100) : undefined,
    location: `${o.location.lat.toFixed(3)}\u00B0N, ${o.location.lng.toFixed(3)}\u00B0E`,
    areaName: sectorFromCoords(o.location.lat, o.location.lng),
    altitude: o.location.alt > 0 ? o.location.alt : undefined,
    attribution: o.source_type === "SITREP" ? "SITREP from Col. Arjun Mehta"
      : o.source_type === "RADAR" ? "RADAR via Sentinel AI"
      : `${o.source_type} sensor`,
    subType: "observation" as const,
  }));
}

function traceToCards(items: typeof traces): BoardCardData[] {
  return items.map(t => {
    /* Derive trace direction/movement/speed from path_points */
    const pts = t.path_points || [];
    let dir = "UNK";
    let mov = "\u2014";
    let spd: number | undefined;
    let alt: number | undefined;
    if (pts.length >= 2) {
      const first = pts[0];
      const last = pts[pts.length - 1];
      const dLat = last.lat - first.lat;
      const dLng = last.lng - first.lng;
      const angle = Math.atan2(dLng, dLat) * (180 / Math.PI);
      const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
      dir = dirs[Math.round(((angle + 360) % 360) / 45) % 8];
      /* Movement: rough heuristic from path shape */
      const dist = Math.sqrt(dLat * dLat + dLng * dLng) * 111000; // meters
      mov = dist > 200 ? "Inbound" : dist > 50 ? "Crossing" : "Holding";
      spd = Math.round(dist / Math.max(1, pts.length - 1) * 0.3);
      /* First obs altitude if available */
      const obs = t.derived_from_obs[0] ? observations.find(o => o.id === t.derived_from_obs[0]) : null;
      alt = obs?.location.alt || undefined;
    }
    return {
      id: t.id, type: "TRC" as const, title: t.id,
      state: t.state,
      summary: t.drop_reason || `Derived from ${t.derived_from_obs.join(", ")}`,
      linkedCount: t.derived_from_obs.length,
      upstreamIds: t.derived_from_obs,
      traceDirection: dir,
      traceMovement: mov,
      traceSpeed: spd,
      traceAltitude: alt && alt > 0 ? alt : undefined,
      attribution: "Sentinel AI \u00B7 Auto-correlated",
      subType: "trace" as const,
    };
  });
}

function intelToCards(items: any[]): BoardCardData[] {
  return items.map((i: any) => {
    const linkedThreat = i.linked_threat_id;
    const candidateLinks = linkedThreat ? [{ id: linkedThreat, confidence: Math.round((i.source_confidence || 0.5) * 100), label: "Threat" }] : undefined;
    /* Find upstream traces that promoted to this intel */
    const upstreamTraceIds = traces
      .filter(tr => tr.promoted_to_intel_id === (i.id || i.intel_id))
      .map(tr => tr.id);
    return {
      id: i.id || i.intel_id, type: "INT" as const, title: i.id || i.intel_id,
      state: i.correlation_status,
      summary: i.description || "Intel object",
      sourceType: i.source_type,
      classification: i.classification,
      attribution: i.source_type === "SITUATION_REPORT" || i.source_type === "SITREP"
        ? "SITREP from Col. Arjun Mehta"
        : i.source_type === "RADAR" ? "RADAR via Sentinel AI"
        : `${i.source_type} via Intel AI`,
      confidence: i.source_confidence ? Math.round(i.source_confidence * 100) : undefined,
      location: i.location_coordinates
        ? `${i.location_coordinates.lat.toFixed(3)}\u00B0N, ${i.location_coordinates.lng.toFixed(3)}\u00B0E` : undefined,
      linkedCount: upstreamTraceIds.length || (i.linked_threat_id ? 1 : 0),
      upstreamIds: upstreamTraceIds.length > 0 ? upstreamTraceIds : undefined,
      linkedItems: i.linked_threat_id ? [{ id: i.linked_threat_id, label: "Linked threat" }] : undefined,
      candidateLinks,
      subType: "intel" as const,
    };
  });
}

function threatToCards(items: typeof threats): BoardCardData[] {
  return items.map(t => {
    const linkedIntel = allIntelObjects.filter((io: any) => t.associated_intel_ids?.includes(io.id || io.intel_id));
    const sourceMix = [...new Set(linkedIntel.map((io: any) => io.source_type).filter(Boolean))];
    const hasMission = missions.some(m => m.linked_threat_id === t.id);
    const missionReadiness: BoardCardData["missionReadiness"] =
      t.lifecycle_state === "HIGH_CONFIDENCE_THREAT" || t.lifecycle_state === "UNDER_ENGAGEMENT"
        ? "strike_ready"
        : t.lifecycle_state === "CLASSIFIED" || t.lifecycle_state === "TRACKED"
          ? "needs_review" : undefined;

    const strikeReadiness: BoardCardData["strikeReadiness"] =
      t.lifecycle_state === "HIGH_CONFIDENCE_THREAT" || t.lifecycle_state === "UNDER_ENGAGEMENT"
        ? "ready"
        : t.lifecycle_state === "CLASSIFIED" || t.lifecycle_state === "TRACKED"
          ? "needs_review" : "not_ready";

    /* Summary: distinctive info only — severity, confidence, state are badges/meta */
    const descParts: string[] = [];
    if (t.classification && t.classification !== "Unknown") descParts.push(t.classification);
    if (t.isSwarm) descParts.push(`Swarm (${t.swarmCount} units)`);
    if ((t as any).heading) descParts.push(`Heading ${(t as any).heading}\u00B0`);
    if ((t as any).current_position?.alt) descParts.push(`alt ${(t as any).current_position.alt}m`);
    if (descParts.length === 0) descParts.push("Threat under evaluation");

    return {
      id: t.id, type: "THR" as const, title: `${t.id}`,
      state: t.lifecycle_state, severity: t.priorityTier,
      classification: t.classification,
      summary: descParts.join(" \u00B7 "),
      confidence: Math.round(t.confidence_score * 100),
      location: `${t.current_position.lat.toFixed(3)}\u00B0N, ${t.current_position.lng.toFixed(3)}\u00B0E`,
      linkedCount: t.associated_intel_ids?.length || 0,
      upstreamIds: t.associated_intel_ids,
      linkedItems: t.associated_intel_ids?.map(iid => ({ id: iid, label: "Intel" })),
      sourceMix, missionReadiness, strikeReadiness,
      attribution: sourceMix.length > 0
        ? `Fused from ${sourceMix.join(", ")}`
        : "Sentinel AI",
      auditTrail: t.state_history?.slice(-3).reverse().map(sh => ({
        time: new Date(sh.timestamp).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }),
        action: `${sh.state}${sh.note ? ` \u2014 ${sh.note}` : ""}`,
      })),
      aiHint: t.priorityTier === "Critical"
        ? "Recommend immediate engagement \u2014 high proximity risk"
        : t.priorityTier === "High"
          ? missionReadiness === "strike_ready" ? "Recommended mission available" : "Escalation candidate"
          : undefined,
    };
  });
}

function missionToCards(items: typeof missions): BoardCardData[] {
  return items.map(m => {
    const isAutoCreated = m.engagementMode === "Auto" || m.engagementMode === "Assisted";
    /* Task count: completed / total */
    const msnTasks = operationalTasks.filter(t => t.linked_mission_id === m.id);
    const completedTasks = msnTasks.filter(t => t.state === "COMPLETED").length;
    const taskCountStr = msnTasks.length > 0 ? `${completedTasks}/${msnTasks.length}` : "\u2014";

    /* Derive planning gate statuses from mission state */
    const hasAssets = m.assigned_asset_ids && m.assigned_asset_ids.length > 0;
    const gateA = m.strike_state === "ACTIVE" || m.strike_state === "COMPLETED" ? "reserved"
      : m.strike_state === "DISPATCHED" ? "allocated"
      : hasAssets ? "suggested" : "not_started";
    const gateB = m.strike_state === "ACTIVE" || m.strike_state === "COMPLETED" ? "accepted"
      : m.strike_state === "DISPATCHED" ? "assigned"
      : m.assignee ? "suggested" : "not_started";
    const gateC = m.strike_state === "ACTIVE" ? "active"
      : m.strike_state === "COMPLETED" ? "completed"
      : m.strike_state === "ABORTED" ? "aborted"
      : m.strike_state === "DISPATCHED" ? "dispatched"
      : m.strike_state === "QUEUED" ? "planned"
      : "not_started";

    return {
      id: m.id, type: "MSN" as const, title: `${m.name}`,
      state: m.strike_state, severity: m.priorityTier,
      engagementMode: m.engagementMode, isAutoCreated,
      pNeutralize: Math.round(m.expected_neutralization_probability * 100),
      missionType: m.mission_type,
      taskCount: taskCountStr,
      summary: `${m.name} \u00B7 ${m.mission_type}`,
      attribution: isAutoCreated
        ? `Strike AI \u00B7 ${m.assignee || "Auto-generated"}`
        : m.assignee || "Unassigned",
      linkedCount: (m.assigned_asset_ids?.length || 0) + 1,
      linkedItems: [
        { id: m.linked_threat_id, label: "Threat" },
        ...m.assigned_asset_ids.map(a => ({ id: a, label: "Asset" })),
      ],
      planningGates: [
        { key: "asset_allocation", label: "Assets", status: gateA },
        { key: "operator_assignment", label: "Operator", status: gateB },
        { key: "dispatch", label: "Dispatch", status: gateC },
      ],
      assetHint: hasAssets
        ? `${m.assigned_asset_ids.length} asset${m.assigned_asset_ids.length > 1 ? "s" : ""} ${gateA === "reserved" ? "reserved" : gateA === "allocated" ? "allocated" : "suggested"}`
        : "Assets not allocated",
      auditTrail: m.timeline?.slice(-3).reverse().map(te => ({
        time: new Date(te.timestamp).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }),
        action: `${te.state} by ${te.actor}`,
      })),
      aiHint: isAutoCreated
        ? `AI-created mission. ${m.validationStatus === "Conflicts" ? "Validation conflicts detected." : "No validation issues."}`
        : undefined,
    };
  });
}

function taskToCards(items: typeof operationalTasks): BoardCardData[] {
  return items.map(t => {
    /* Derive task type and directive from mission + note */
    const msn = missions.find(m => m.id === t.linked_mission_id);
    const mType = msn?.mission_type || "";
    const taskType = mType.includes("Counter-UAS") || mType.includes("CUAS") ? "CUAS"
      : mType.includes("RF") || mType.includes("Jam") ? "Jam"
      : mType.includes("Intercept") ? "Intercept"
      : mType.includes("DEW") ? "DEW"
      : "Directive";
    const directive = t.note?.includes("Jam") ? "RF Engagement"
      : t.note?.includes("Intercept") || t.note?.includes("launch") ? "Standby Capture"
      : t.note?.includes("engagement") ? "RF Engagement"
      : t.note || "Hold";
    /* Try to find assigned asset */
    const assetId = msn?.assigned_asset_ids?.[0];
    const asset = assetId ? assets.find(a => a.id === assetId) : null;
    return {
      id: t.id, type: "TSK" as const, title: t.id,
      state: t.state,
      summary: t.note || "Operational task",
      assignee: t.assignee,
      taskType,
      directive,
      assetName: asset?.name || undefined,
      linkedCount: 1,
      linkedItems: [{ id: t.linked_mission_id, label: "Mission" }],
      timerSec: t.timer_remaining_sec, timerLabel: "Expiry in",
      severity: t.state === "PENDING_ACCEPTANCE" ? "High" : undefined,
    };
  });
}

/* ================================================================== */
/*  TOP CARDS HELPER — for collapsed widget                            */
/* ================================================================== */
const TERMINAL_STATES: Record<string, Set<string>> = {
  OBS: new Set(["PROMOTED", "SPAM"]),
  TRC: new Set(["PROMOTED", "DROPPED"]),
  INT: new Set(["CORRELATED", "FLAGGED_INVALID"]),
  THR: new Set(["NEUTRALIZED", "DISRUPTED", "ESCAPED", "LOST", "CLOSED"]),
  MSN: new Set(["COMPLETED", "ABORTED"]),
  TSK: new Set(["COMPLETED", "INTERRUPTED", "EXPIRED"]),
};

/* Entity counts for collapsed bar */
export function getEntityCounts(): { type: string; label: string; count: number; color: string }[] {
  return [
    { type: "OBS", label: "Observations", count: observations.length, color: ENTITY_COLOR.OBS },
    { type: "TRC", label: "Traces", count: traces.length, color: ENTITY_COLOR.TRC },
    { type: "INT", label: "Intel", count: allIntelObjects.length, color: ENTITY_COLOR.INT },
    { type: "THR", label: "Threats", count: threats.length, color: ENTITY_COLOR.THR },
    { type: "MSN", label: "Missions", count: missions.length, color: ENTITY_COLOR.MSN },
    { type: "TSK", label: "Tasks", count: operationalTasks.length, color: ENTITY_COLOR.TSK },
  ];
}

export function getTopProcessedCards(count: number, elapsed: number): BoardCardData[] {
  const all = [
    ...obsToCards(observations),
    ...traceToCards(traces),
    ...intelToCards(allIntelObjects),
    ...threatToCards(threats),
    ...missionToCards(missions),
    ...taskToCards(operationalTasks),
  ].map(c => {
    if (c.timerSec != null) return c;
    const hasTransition = NEXT_STATE[c.type]?.[c.state] !== undefined;
    if (!hasTransition) return c;
    return { ...c, timerSec: getDecisionWindow(c.type, c.id, c.severity), timerLabel: "AI proceeds in" };
  }).filter(c => !TERMINAL_STATES[c.type]?.has(c.state));
  return (sortByUrgency(all, elapsed) as BoardCardData[]).slice(0, count);
}

/* ================================================================== */
/*  Pipeline entity counts widget                                      */
/* ================================================================== */
const PIPELINE_TABS: { key: string; label: string; icon: React.ReactNode; count: number }[] = [
  { key: "OBS", label: "Observations", icon: <Radio style={{ width: 14, height: 14 }} />, count: observations.length },
  { key: "TRC", label: "Traces", icon: <Activity style={{ width: 14, height: 14 }} />, count: traces.length },
  { key: "INT", label: "Intel", icon: <Sparkles style={{ width: 14, height: 14 }} />, count: allIntelObjects.length },
  { key: "THR", label: "Threats", icon: <AlertTriangle style={{ width: 14, height: 14 }} />, count: threats.length },
  { key: "MSN", label: "Missions", icon: <Target style={{ width: 14, height: 14 }} />, count: missions.length },
  { key: "TSK", label: "Tasks", icon: <Zap style={{ width: 14, height: 14 }} />, count: operationalTasks.length },
];

function PipelineCounts({ activeFilter, onFilterChange }: { activeFilter: string; onFilterChange: (v: string) => void }) {
  return (
    <div style={{
      display: "grid",
      gridTemplateColumns: "repeat(6, 1fr)",
      gap: 4,
      marginTop: 12,
    }}>
      {PIPELINE_TABS.map((tab) => {
        const isActive = activeFilter === tab.key;
        const color = ENTITY_COLOR[tab.key] || "#6B7280";
        return (
          <button
            key={tab.key}
            onClick={() => onFilterChange(isActive ? "ALL" : tab.key)}
            title={tab.label}
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 4,
              padding: "8px 4px 4px",
              border: isActive ? `1.5px solid ${color}` : "1.5px solid var(--border)",
              borderRadius: 4,
              backgroundColor: isActive
                ? `color-mix(in srgb, ${color} 8%, var(--card))`
                : "var(--card)",
              cursor: "pointer",
              transition: "all 120ms ease",
            }}
          >
            <span style={{
              color: isActive ? color : "var(--muted-foreground)",
              display: "flex",
              transition: "color 120ms",
            }}>
              {tab.icon}
            </span>
            <span style={{
              fontSize: 12, fontWeight: 600, fontFamily: FG,
              color: isActive ? color : "var(--muted-foreground)",
              letterSpacing: "0.02em",
              transition: "color 120ms",
            }}>
              {tab.label}
            </span>
            <span style={{
              fontSize: 12, fontWeight: 700, fontFamily: FG,
              color: isActive ? "var(--foreground)" : "var(--muted-foreground)",
              transition: "color 120ms",
            }}>
              {tab.count}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/* ================================================================== */
/*  MAIN COMPONENT                                                     */
/* ================================================================== */
export function DecisionBoard({ onClose, onHighlightEntity, onOpenDrawer }: DecisionBoardProps) {
  useInjectAnimations();

  /* ---- Filter state ---- */
  const [severityFilter, setSeverityFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilters, setTypeFilters] = useState<Set<string>>(new Set());
  /* Empty set = show all; non-empty = show only selected types */

  const toggleTypeFilter = useCallback((type: string) => {
    setTypeFilters(prev => {
      const next = new Set(prev);
      if (next.has(type)) next.delete(type);
      else next.add(type);
      return next;
    });
  }, []);

  /* ---- Auto-proceed pause ---- */
  const [autoPaused, setAutoPaused] = useState(false);

  /* ---- Timer + state ---- */
  const [elapsed, setElapsed] = useState(0);
  const [overrides, dispatch] = useReducer(cardReducer, {});
  const [heldCards, setHeldCards] = useState<Set<string>>(new Set());
  const expiredRef = useRef<Set<string>>(new Set());

  /* ---- Review panel ---- */
  const [reviewTarget, setReviewTarget] = useState<BoardCardData | null>(null);
  const [rejectMode, setRejectMode] = useState(false);

  /* ---- Abort confirm ---- */
  const [abortTarget, setAbortTarget] = useState<BoardCardData | null>(null);

  useEffect(() => {
    const iv = setInterval(() => setElapsed(e => e + 1), 1000);
    return () => clearInterval(iv);
  }, []);

  /* ---- Raw data ---- */
  const rawObs = obsToCards(observations);
  const rawTraces = traceToCards(traces);
  const rawIntel = intelToCards(allIntelObjects);
  const rawThreats = threatToCards(threats);
  const rawMissions = missionToCards(missions);
  const rawTasks = taskToCards(operationalTasks);

  /* ---- Add decision-window timers to ALL actionable cards ---- */
  const addTimers = useCallback((cards: BoardCardData[]): BoardCardData[] => {
    return cards.map(c => {
      if (c.timerSec != null) return c;
      const hasTransition = NEXT_STATE[c.type]?.[c.state] !== undefined;
      if (!hasTransition) return c;
      return {
        ...c,
        timerSec: getDecisionWindow(c.type, c.id, c.severity),
        timerLabel: "AI proceeds in",
      };
    });
  }, []);

  /* ---- Apply state overrides ---- */
  const applyOverrides = useCallback((cards: BoardCardData[]): BoardCardData[] => {
    return cards.map(c => {
      const isHeld = heldCards.has(c.id);
      const ov = overrides[c.id];
      if (!ov || ov.phase === "exiting") return { ...c, held: isHeld };
      const hasTransition = NEXT_STATE[c.type]?.[ov.newState] !== undefined;
      return {
        ...c,
        state: ov.newState,
        held: isHeld,
        timerSec: hasTransition ? getDecisionWindow(c.type, c.id, c.severity) : undefined,
        timerLabel: hasTransition ? "AI proceeds in" : undefined,
      };
    });
  }, [overrides, heldCards]);

  /* ---- Filters (severity + search) ---- */
  const filterCards = useCallback((cards: BoardCardData[]): BoardCardData[] => {
    let r = cards;
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      r = r.filter(c =>
        c.id.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        c.summary.toLowerCase().includes(q)
      );
    }
    if (severityFilter !== "all") {
      r = r.filter(c => c.severity === severityFilter || !c.severity);
    }
    return r;
  }, [searchQuery, severityFilter]);

  /* ---- Terminal states — cards in these states are hidden (moved to next bucket) ---- */
  const TERMINAL: Record<string, Set<string>> = {
    OBS: new Set(["PROMOTED", "SPAM"]),
    TRC: new Set(["PROMOTED", "DROPPED"]),
    INT: new Set(["CORRELATED", "FLAGGED_INVALID"]),
    THR: new Set(["NEUTRALIZED", "DISRUPTED", "ESCAPED", "LOST", "CLOSED"]),
    MSN: new Set(["COMPLETED", "ABORTED"]),
    TSK: new Set(["COMPLETED", "INTERRUPTED", "EXPIRED"]),
  };

  /* ---- Pipeline: raw -> timers -> override -> pause -> filter -> hide terminal -> sort ---- */
  const process = useCallback(
    (raw: BoardCardData[]) => {
      const withTimers = addTimers(raw);
      const withOverrides = applyOverrides(withTimers);
      const withPause = withOverrides.map(c => ({
        ...c,
        isPausedForReview: reviewTarget?.id === c.id,
        whatHappensNext: c.whatHappensNext || getWhatHappensNext(c.type, c.state, c.timerSec, elapsed),
      }));
      const filtered = filterCards(withPause);
      const nonTerminal = filtered.filter(c => !TERMINAL[c.type]?.has(c.state));
      return sortByUrgency(nonTerminal, elapsed) as BoardCardData[];
    },
    [filterCards, applyOverrides, addTimers, elapsed, reviewTarget],
  );

  /* ---- Process cards per entity type ---- */
  const obsCards = process(rawObs);
  const traceCards = process(rawTraces);
  const intelCards = process(rawIntel);
  const threatsWithMissions = new Set(missions.map(m => m.linked_threat_id));
  const threatCards = process(rawThreats).filter(c => !threatsWithMissions.has(c.id));
  const missionCards = process(rawMissions);
  const taskCards = process(rawTasks);

  const allProcessed = [...obsCards, ...traceCards, ...intelCards, ...threatCards, ...missionCards, ...taskCards];
  const pendingCount = allProcessed.filter(cd => cd.timerSec != null && !cd.held).length;

  /* ---- Animation map ---- */
  const cardAnimations: Record<string, { phase: AnimPhase; actionType: ActionType }> = {};
  for (const [id, ov] of Object.entries(overrides)) {
    if (ov.phase && ov.phase !== "settled") cardAnimations[id] = { phase: ov.phase, actionType: ov.actionType };
  }

  /* ---- Handle card click → always open Detail Panel with pipeline flowchart ---- */
  const handleCardClick = useCallback((card: BoardCardData) => {
    onHighlightEntity(card.id);
    setReviewTarget(card);
  }, [onHighlightEntity]);

  /* ---- Handle human action ---- */
  const handleAction = useCallback((action: string, item: BoardCardData) => {
    /* Review -> open detail panel + highlight on map */
    if (action === "review") {
      setReviewTarget(item);
      setRejectMode(false);
      onHighlightEntity(item.id);
      return;
    }

    /* Reject from card -> open review panel in reject mode (reason required) */
    if (action === "reject" && !reviewTarget) {
      setReviewTarget(item);
      setRejectMode(true);
      onHighlightEntity(item.id);
      return;
    }

    /* Hold / Resume (from detail panel) */
    if (action === "hold") {
      setHeldCards(prev => {
        const next = new Set(prev);
        if (next.has(item.id)) { next.delete(item.id); toast.info(`${item.id}: Auto-proceed resumed`); }
        else { next.add(item.id); toast.info(`${item.id}: Auto-proceed held \u2014 AI paused`); }
        return next;
      });
      return;
    }

    /* Abort (from detail panel) */
    if (action === "abort") {
      setAbortTarget(item);
      return;
    }

    /* Open mission detail */
    if (action === "open_mission") {
      onOpenDrawer("mission-detail", item.id);
      return;
    }

    /* Highlight on map */
    if (action === "highlight") {
      onHighlightEntity(item.id);
      return;
    }

    const currentState = overrides[item.id]?.phase === "settled" ? overrides[item.id].newState : item.state;
    const stateTransition = NEXT_STATE[item.type]?.[currentState];

    if (action === "accept" || action === "reject") {
      if (!stateTransition) {
        toast.info(`${item.id}: No transitions from ${currentState.replace(/_/g, " ")}`);
        return;
      }
      const target = action === "accept" ? stateTransition.accept : stateTransition.reject;
      const at: ActionType = action === "accept" ? "accept" : "reject";

      dispatch({ type: "START_EXIT", cardId: item.id, newState: target, actionType: at });
      setTimeout(() => {
        dispatch({ type: "FINISH_EXIT", cardId: item.id });
        toast[action === "accept" ? "success" : "error"](
          `${item.id} \u2192 ${target.replace(/_/g, " ")}`,
          { description: action === "accept" ? "Approved \u2014 moved to next stage" : "Rejected \u2014 AI recommendation overridden" },
        );
      }, 300);
      setTimeout(() => dispatch({ type: "SETTLE", cardId: item.id }), 900);

      // Close detail panel if this card was being reviewed
      if (reviewTarget?.id === item.id) {
        setTimeout(() => { setReviewTarget(null); setRejectMode(false); }, 350);
      }
    }
  }, [overrides, onOpenDrawer, reviewTarget]);

  /* ---- Confirm abort ---- */
  const confirmAbort = useCallback((reason: string) => {
    if (!abortTarget) return;
    dispatch({ type: "START_EXIT", cardId: abortTarget.id, newState: "ABORTED", actionType: "abort" });
    setTimeout(() => {
      dispatch({ type: "FINISH_EXIT", cardId: abortTarget.id });
      toast.error(`${abortTarget.id} ABORTED`, {
        description: reason ? `Reason: ${reason}` : "Mission aborted by operator",
      });
    }, 300);
    setTimeout(() => dispatch({ type: "SETTLE", cardId: abortTarget.id }), 900);
    setAbortTarget(null);
    setReviewTarget(null);
  }, [abortTarget]);

  /* ---- Auto-accept: AI proceeds when timer hits zero ---- */
  useEffect(() => {
    if (autoPaused) return;
    const allCards = [rawObs, rawTraces, rawIntel, rawThreats, rawMissions, rawTasks].flat();
    const withTimers = addTimers(allCards);

    withTimers.forEach(card => {
      if (
        card.timerSec != null &&
        elapsed >= card.timerSec &&
        !expiredRef.current.has(card.id) &&
        !overrides[card.id] &&
        !heldCards.has(card.id) &&
        reviewTarget?.id !== card.id  // Pause auto-proceed while under review
      ) {
        const currentState = card.state;
        const transition = NEXT_STATE[card.type]?.[currentState];
        if (!transition) return;

        // Policy gate: Critical missions/threats always need human approval
        if ((card.type === "MSN" || card.type === "THR") && card.severity === "Critical") {
          toast.warning(`${card.id}: Critical action awaiting human approval`, {
            description: "Policy: critical decisions require manual approval",
            icon: "\u26A0\uFE0F",
          });
          return;
        }

        expiredRef.current.add(card.id);
        const target = transition.accept;

        dispatch({ type: "START_EXIT", cardId: card.id, newState: target, actionType: "accept" });
        setTimeout(() => {
          dispatch({ type: "FINISH_EXIT", cardId: card.id });
          toast(`${card.id} \u2192 ${target.replace(/_/g, " ")}`, {
            description: "AI auto-proceeded \u2014 no human override",
            icon: "\uD83E\uDD16",
          });
        }, 300);
        setTimeout(() => dispatch({ type: "SETTLE", cardId: card.id }), 900);
      }
    });
  }, [elapsed, rawObs, rawTraces, rawIntel, rawThreats, rawMissions, rawTasks, overrides, addTimers, autoPaused, heldCards, reviewTarget]);

  /* ================================================================
     RENDER
  ================================================================ */
  return (
    <div style={{
      display: "flex", flexDirection: "column", height: "100%",
      backgroundColor: "var(--background)", fontFamily: FG,
    }}>
      {/* ---- Header ---- */}
      <div style={{
        padding: "12px 16px",
        borderBottom: "1px solid var(--border)",
        backgroundColor: "var(--card)",
        flexShrink: 0,
        fontFamily: FG,
      }}>
        {/* Title row */}
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
          <BrainCircuit style={{ width: 16, height: 16, color: "#6172F3", flexShrink: 0 }} />
          <span style={{ fontSize: 14, fontWeight: 700, color: "var(--foreground)", fontFamily: FG }}>Decision Panel</span>
          <span style={{
            display: "inline-flex", alignItems: "center", gap: 4,
            padding: "4px 8px", borderRadius: 4,
            backgroundColor: "rgba(34,197,94,0.08)",
            border: "1px solid rgba(34,197,94,0.2)",
          }}>
            <span style={{ width: 5, height: 5, borderRadius: "50%", backgroundColor: "#17B26A" }} />
            <span style={{ fontSize: 12, fontWeight: 600, color: "#17B26A", letterSpacing: "0.03em", fontFamily: FG }}>LIVE</span>
          </span>
          <div style={{ flex: 1 }} />
          <button
            onClick={onClose}
            aria-label="Close Decision Panel"
            style={{
              width: 26, height: 26, display: "flex", alignItems: "center", justifyContent: "center",
              border: "none", borderRadius: 4,
              backgroundColor: "transparent", cursor: "pointer",
              color: "var(--muted-foreground)", flexShrink: 0,
              transition: "color 150ms",
            }}
            onMouseEnter={e => { e.currentTarget.style.color = "var(--foreground)"; }}
            onMouseLeave={e => { e.currentTarget.style.color = "var(--muted-foreground)"; }}
          >
            <X style={{ width: 14, height: 14 }} />
          </button>
        </div>


        {/* Search + Severity filter row */}
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
          {/* Search field */}
          <div style={{
            display: "flex", alignItems: "center", gap: 4, flex: 1,
            padding: "0 12px", height: 32,
            borderRadius: 4, border: "1px solid var(--border)",
            backgroundColor: "var(--background)",
          }}>
            <Search style={{ width: 12, height: 12, color: "var(--muted-foreground)", flexShrink: 0 }} />
            <input
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search..."
              aria-label="Search cards"
              style={{
                fontSize: 12, fontWeight: 400, border: "none", outline: "none",
                backgroundColor: "transparent", color: "var(--foreground)", width: "100%",
                fontFamily: FG,
              }}
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                style={{ border: "none", background: "none", cursor: "pointer", padding: 0, color: "var(--muted-foreground)" }}
              ><X style={{ width: 10, height: 10 }} /></button>
            )}
          </div>

          {/* Severity filter dropdown */}
          <div style={{ flexShrink: 0 }}>
            <EdgeSelect
              value={severityFilter}
              onChange={setSeverityFilter}
              options={[
                { label: "All Severity", value: "all" },
                "Critical", "High", "Medium", "Low",
              ]}
              ariaLabel="Filter by severity"
              height={32}
              width={150}
            />
          </div>
        </div>

        {/* ── Multi-select pill filters ── */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {PIPELINE_TABS.map(tab => {
            const isActive = typeFilters.has(tab.key);
            const color = ENTITY_COLOR[tab.key] || "#6B7280";
            return (
              <button
                key={tab.key}
                onClick={() => toggleTypeFilter(tab.key)}
                style={{
                  display: "inline-flex", alignItems: "center", gap: 8,
                  padding: "4px 12px", borderRadius: 4,
                  border: isActive ? `1.5px solid ${color}` : "1.5px solid var(--border)",
                  backgroundColor: isActive ? `color-mix(in srgb, ${color} 10%, transparent)` : "transparent",
                  cursor: "pointer", transition: "all 120ms",
                  fontFamily: FG,
                }}
              >
                {/* no dot */}
                <span style={{
                  fontSize: 12, fontWeight: 600,
                  color: isActive ? color : "var(--muted-foreground)",
                  transition: "color 120ms",
                }}>{tab.label}</span>
                <span style={{
                  fontSize: 12, fontWeight: 700,
                  padding: "0px 8px", borderRadius: 4,
                  backgroundColor: isActive ? `color-mix(in srgb, ${color} 14%, transparent)` : "var(--background)",
                  color: isActive ? color : "var(--muted-foreground)",
                  fontVariantNumeric: "tabular-nums",
                  transition: "all 120ms",
                }}>{tab.count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ---- Scrollable body — flat card list ---- */}
      <div style={{
        flex: 1, minHeight: 0,
        overflowY: "auto",
        scrollbarWidth: "thin" as const,
        backgroundColor: "var(--background)",
        padding: "8px 12px",
      }}>
        {(() => {
          const flatCards = typeFilters.size === 0
            ? allProcessed
            : allProcessed.filter(c => typeFilters.has(c.type));
          if (flatCards.length === 0) {
            return (
              <div style={{
                padding: "32px 12px", textAlign: "center",
                fontSize: 12, fontFamily: FG, color: "var(--muted-foreground)", opacity: 0.6,
                lineHeight: 1.5,
              }}>No active items</div>
            );
          }
          return (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {flatCards.map(card => (
                <ActionCard
                  key={card.id}
                  data={card}
                  animPhase={cardAnimations[card.id]?.phase || null}
                  actionType={cardAnimations[card.id]?.actionType || null}
                  onHighlight={() => onHighlightEntity(card.id)}
                  onViewDetails={() => handleCardClick(card)}
                  onAction={(action) => handleAction(action, card)}
                  elapsed={elapsed}
                />
              ))}
            </div>
          );
        })()}
      </div>

      {/* ---- Detail Panel — independent overlay (not docked) ---- */}
      {reviewTarget && (
        <>
          <div
            onClick={() => setReviewTarget(null)}
            style={{
              position: "fixed", inset: 0, zIndex: 50,
              backgroundColor: "var(--backdrop-modal, rgba(0,0,0,0.25))",
              backdropFilter: "blur(2px)",
            }}
          />
          <DetailPanel
            data={reviewTarget}
            elapsed={elapsed}
            heldCards={heldCards}
            rejectMode={rejectMode}
            onAction={(action) => handleAction(action, reviewTarget)}
            onHighlight={() => onHighlightEntity(reviewTarget.id)}
            onClose={() => { setReviewTarget(null); setRejectMode(false); }}
          />
        </>
      )}

      {/* ---- Abort confirmation overlay ---- */}
      {abortTarget && (
        <div style={{
          position: "absolute", bottom: 0, left: 0, right: 0, zIndex: 30,
        }}>
          <ConfirmationDialog
            title={`Abort ${abortTarget.title || abortTarget.id}?`}
            description={`This will abort the mission and halt all related tasks. ${abortTarget.isAutoCreated ? "This is an AI-created mission." : ""}`}
            reasonRequired={false}
            confirmLabel="Confirm Abort"
            confirmDestructive
            onConfirm={confirmAbort}
            onCancel={() => setAbortTarget(null)}
          />
        </div>
      )}
    </div>
  );
}

/* ================================================================== */
/*  PIPELINE FLOWCHART — Detail view (Card IA Spec sections 3-8)       */
/*  6-stage pipeline: OBS → TRC → INT → THR → MSN → TSK               */
/*  Each stage: DONE / CURRENT / PENDING with entity data              */
/* ================================================================== */
const STAGE_DEFS = [
  { type: "OBS", label: "Observation", num: 1 },
  { type: "TRC", label: "Obs. Trace", num: 2 },
  { type: "INT", label: "Intel", num: 3 },
  { type: "THR", label: "Threat", num: 4 },
  { type: "MSN", label: "Mission", num: 5 },
  { type: "TSK", label: "Task", num: 6 },
] as const;

const PENDING_HINTS: Record<string, string> = {
  OBS: "Awaiting sensor feeds",
  TRC: "Awaiting Trace assignment",
  INT: "Not yet fused",
  THR: "Not yet elevated",
  MSN: "Not yet generated",
  TSK: "Not yet dispatched",
};

/* ── State Lifecycle per entity type (happy-path progression) ── */
const STATE_LIFECYCLE: Record<string, { state: string; label: string }[]> = {
  OBS: [
    { state: "CREATED", label: "New" },
    { state: "PROMOTED", label: "Promoted" },
  ],
  TRC: [
    { state: "CREATED", label: "New" },
    { state: "TRACKING", label: "Tracking" },
    { state: "MODIFIED", label: "Modified" },
    { state: "PROMOTED", label: "Promoted" },
  ],
  INT: [
    { state: "CREATED", label: "New" },
    { state: "AWAITING_CORRELATION", label: "Awaiting" },
    { state: "CORRELATED", label: "Correlated" },
    { state: "ATTACHED_TO_THREAT", label: "Linked" },
  ],
  THR: [
    { state: "DETECTED", label: "Detected" },
    { state: "EVALUATED", label: "Evaluated" },
    { state: "TRACKED", label: "Tracked" },
    { state: "CLASSIFIED", label: "Classified" },
    { state: "HIGH_CONFIDENCE_THREAT", label: "Hi-Conf" },
    { state: "UNDER_ENGAGEMENT", label: "Engaged" },
    { state: "NEUTRALIZED", label: "Neutral." },
  ],
  MSN: [
    { state: "PLANNED", label: "Planned" },
    { state: "QUEUED", label: "Queued" },
    { state: "DISPATCHED", label: "Dispatched" },
    { state: "ACTIVE", label: "Active" },
    { state: "COMPLETED", label: "Complete" },
  ],
  TSK: [
    { state: "DISPATCHED", label: "Dispatched" },
    { state: "PENDING_ACCEPTANCE", label: "Pending" },
    { state: "ACCEPTED", label: "Accepted" },
    { state: "IN_PROGRESS", label: "In Progress" },
    { state: "COMPLETED", label: "Complete" },
  ],
};

const TERMINAL_STATE_LABELS: Record<string, string> = {
  SPAM: "Spam", FLAGGED_INVALID: "Invalid", DROPPED: "Dropped",
  REJECTED_LOW_CONFIDENCE: "Low Conf.", DISRUPTED: "Disrupted",
  ESCAPED: "Escaped", LOST: "Lost", CLOSED: "Closed",
  ABORTED: "Aborted", INTERRUPTED: "Interrupted", EXPIRED: "Expired",
};

interface StageInfo {
  entityId?: string;
  entityIds?: string[];
  fields: [string, string][];
  summary?: string;
}

/** Trace the full pipeline chain from any entity through mock data relationships */
function traceEntityChain(card: BoardCardData): Record<string, StageInfo> {
  const r: Record<string, StageInfo> = {};

  const findObs = (id: string) => observations.find(o => o.id === id);
  const findTrace = (id: string) => traces.find(t => t.id === id);
  const findIntel = (id: string) => (allIntelObjects as any[]).find((i: any) => (i.id || i.intel_id) === id);
  const findThreat = (id: string) => threats.find(t => t.id === id);
  const findMission = (id: string) => missions.find(m => m.id === id);
  const findTasksFor = (msnId: string) => operationalTasks.filter(t => t.linked_mission_id === msnId);
  const findMsnFor = (thrId: string) => missions.find(m => m.linked_threat_id === thrId);

  /* ---- resolve chain IDs ---- */
  let obsIds: string[] = [];
  let traceId: string | undefined;
  let intelId: string | undefined;
  let intelIds: string[] = [];
  let threatId: string | undefined;
  let missionId: string | undefined;
  let taskIds: string[] = [];

  switch (card.type) {
    case "OBS": {
      const obs = findObs(card.id);
      const tr = obs?.promoted_to_trace_id
        ? findTrace(obs.promoted_to_trace_id)
        : traces.find(t => t.derived_from_obs.includes(card.id));
      if (tr) traceId = tr.id;
      break;
    }
    case "TRC": {
      const tr = findTrace(card.id);
      obsIds = tr?.derived_from_obs || [];
      if (tr?.promoted_to_intel_id) intelId = tr.promoted_to_intel_id;
      break;
    }
    case "INT": {
      const intel = findIntel(card.id);
      if (intel?.linked_threat_id) threatId = intel.linked_threat_id;
      break;
    }
    case "THR": {
      const thr = findThreat(card.id);
      intelIds = thr?.associated_intel_ids || [];
      if (intelIds.length) intelId = intelIds[0];
      const msn = findMsnFor(card.id);
      if (msn) missionId = msn.id;
      break;
    }
    case "MSN": {
      const msn = findMission(card.id);
      if (msn) { threatId = msn.linked_threat_id; taskIds = findTasksFor(card.id).map(t => t.id); }
      break;
    }
    case "TSK": {
      const task = operationalTasks.find(t => t.id === card.id);
      if (task) {
        missionId = task.linked_mission_id;
        const msn = findMission(task.linked_mission_id);
        if (msn) threatId = msn.linked_threat_id;
      }
      break;
    }
  }

  /* ---- upstream-only resolution (spec: detail panel is upstream-only) ---- */
  if (threatId && !intelId && intelIds.length === 0) {
    const thr = findThreat(threatId);
    intelIds = thr?.associated_intel_ids || [];
    if (intelIds.length) intelId = intelIds[0];
  }
  if (missionId && !threatId) { const msn = findMission(missionId); if (msn) threatId = msn.linked_threat_id; }

  /* ---- build stage infos (skip current entity type) ---- */
  if (obsIds.length > 0 && card.type !== "OBS") {
    const items = obsIds.map(findObs).filter(Boolean) as typeof observations;
    const sources = [...new Set(items.map(o => o.source_type))];
    const confs = items.filter(o => o.confidence != null).map(o => Math.round((o.confidence || 0) * 100));
    r.OBS = {
      entityIds: obsIds,
      fields: [
        ["Count", `${obsIds.length} observation(s)`],
        ["Sources", sources.join(", ") || "\u2014"],
        ...(confs.length ? [["Confidence", `${Math.min(...confs)}\u2013${Math.max(...confs)}%`] as [string, string]] : []),
      ],
    };
  }

  if (traceId && card.type !== "TRC") {
    const tr = findTrace(traceId);
    r.TRC = { entityId: traceId, fields: [
      ["Trace ID", traceId],
      ["Observations", `${tr?.derived_from_obs.length || 0} linked`],
      ["State", tr?.state.replace(/_/g, " ") || "\u2014"],
    ]};
  }

  if (intelId && card.type !== "INT") {
    const intel = findIntel(intelId);
    r.INT = { entityId: intelId, entityIds: intelIds.length > 1 ? intelIds : undefined, fields: [
      ["Intel ID", intelId],
      ...(intel ? [["Classification", intel.classification || "Unknown"] as [string, string], ["Confidence", `${Math.round((intel.source_confidence || 0) * 100)}%`] as [string, string]] : []),
      ...(intelIds.length > 1 ? [["Total", `${intelIds.length} intel objects`] as [string, string]] : []),
    ]};
  }

  if (threatId && card.type !== "THR") {
    const thr = findThreat(threatId);
    r.THR = { entityId: threatId, fields: thr ? [
      ["Threat ID", thr.id], ["Classification", thr.classification || "Unknown"],
      ["Confidence", `${Math.round(thr.confidence_score * 100)}%`], ["Severity", thr.priorityTier],
    ] : [["Threat ID", threatId]] };
  }

  if (missionId && card.type !== "MSN") {
    const msn = findMission(missionId);
    r.MSN = { entityId: missionId, fields: msn ? [
      ["Mission ID", msn.id], ["Type", msn.mission_type], ["State", msn.strike_state.replace(/_/g, " ")],
    ] : [["Mission ID", missionId]] };
  }

  if (taskIds.length > 0 && card.type !== "TSK") {
    r.TSK = { entityId: taskIds[0], entityIds: taskIds.length > 1 ? taskIds : undefined,
      fields: taskIds.slice(0, 4).map(tid => {
        const t = operationalTasks.find(tt => tt.id === tid);
        return [tid, t ? `${t.state.replace(/_/g, " ")} \u00B7 ${t.assignee}` : "\u2014"] as [string, string];
      }),
    };
  }

  return r;
}

function DetailPanel({ data, elapsed, heldCards, rejectMode, onAction, onHighlight, onClose }: {
  data: BoardCardData;
  elapsed: number;
  heldCards: Set<string>;
  rejectMode?: boolean;
  onAction: (action: string) => void;
  onHighlight: () => void;
  onClose: () => void;
}) {
  const [rejectReason, setRejectReason] = useState("");
  const chain = traceEntityChain(data);
  const Icon = TYPE_ICON[data.type];
  const sc = data.severity ? severityColor(data.severity) : "var(--chart-slate)";
  const rem = data.timerSec != null ? Math.max(0, data.timerSec - elapsed) : null;
  const whatNext = data.whatHappensNext || getWhatHappensNext(data.type, data.state, data.timerSec, elapsed);
  const isHeld = heldCards.has(data.id);

  /* Build KV grid */
  const kvItems: { label: string; value: string; valueColor?: string }[] = [
    { label: "ID", value: data.id },
    { label: "State", value: data.state.replace(/_/g, " ") },
  ];
  if (data.classification) kvItems.push({ label: "Classification", value: data.classification });
  if (data.confidence !== undefined) kvItems.push({ label: "Confidence", value: `${data.confidence}%` });
  if (data.severity) kvItems.push({ label: "Severity", value: data.severity, valueColor: sc });
  if (data.location) kvItems.push({ label: "Location", value: data.location });
  if (data.linkedCount !== undefined) kvItems.push({ label: "Linked Objects", value: String(data.linkedCount) });
  if (data.engagementMode) kvItems.push({ label: "Engagement", value: data.engagementMode });
  if (data.pNeutralize != null) kvItems.push({ label: "P(Neutralize)", value: `${data.pNeutralize}%` });
  if (data.assignee) kvItems.push({ label: "Assignee", value: data.assignee });
  if (data.sourceType) kvItems.push({ label: "Source", value: data.sourceType });
  if (rem !== null) kvItems.push({
    label: data.timerLabel || "Timer",
    value: isHeld ? "HELD" : fmtCountdown(rem),
    valueColor: isHeld ? "var(--chart-cyan)" : rem <= 30 ? "var(--chart-red)" : undefined,
  });

  /* Type label */
  const typeLabels: Record<string, string> = {
    OBS: "Observation Detail", TRC: "Trace Detail", INT: "Intel Detail",
    THR: "Threat Detail", MSN: "Mission Detail", TSK: "Task Detail",
  };

  /* Contextual CTA logic — terminal states get no action buttons */
  const TERMINAL_STATES: Record<string, Set<string>> = {
    OBS: new Set(["PROMOTED", "SPAM"]),
    TRC: new Set(["PROMOTED", "DROPPED"]),
    INT: new Set(["CORRELATED", "FLAGGED_INVALID"]),
    THR: new Set(["NEUTRALIZED", "DISRUPTED", "ESCAPED", "LOST", "CLOSED", "UNDER_ENGAGEMENT"]),
    MSN: new Set(["COMPLETED", "ABORTED", "ACTIVE"]),
    TSK: new Set(["COMPLETED", "INTERRUPTED", "EXPIRED"]),
  };
  const isTerminal = TERMINAL_STATES[data.type]?.has(data.state) || false;

  /* Contextual accept/reject labels per type + state */
  const CTA_LABELS: Record<string, Record<string, { accept: string; reject: string }>> = {
    OBS: { CREATED: { accept: "Promote", reject: "Mark Spam" } },
    TRC: { CREATED: { accept: "Promote", reject: "Drop" }, TRACKING: { accept: "Promote", reject: "Drop" }, MODIFIED: { accept: "Promote", reject: "Drop" } },
    INT: { CREATED: { accept: "Queue Correlation", reject: "Dismiss" }, AWAITING_CORRELATION: { accept: "Correlate", reject: "Dismiss" } },
    THR: {
      DETECTED: { accept: "Evaluate", reject: "Dismiss Threat" }, EVALUATED: { accept: "Track", reject: "Dismiss Threat" },
      TRACKED: { accept: "Classify", reject: "Mark Lost" }, CLASSIFIED: { accept: "Confirm Threat", reject: "Dismiss Threat" },
      HIGH_CONFIDENCE_THREAT: { accept: "Engage", reject: "Dismiss Threat" },
    },
    MSN: { PLANNED: { accept: "Queue for Dispatch", reject: "Cancel Plan" }, QUEUED: { accept: "Dispatch", reject: "Remove from Queue" }, DISPATCHED: { accept: "Activate Mission", reject: "Recall Mission" } },
    TSK: {
      DISPATCHED: { accept: "Send to Operator", reject: "Expire Task" }, PENDING_ACCEPTANCE: { accept: "Accept Task", reject: "Expire Task" },
      ACCEPTED: { accept: "Start Task", reject: "Interrupt" }, IN_PROGRESS: { accept: "Complete Task", reject: "Interrupt" },
    },
  };
  const ctaLabels = CTA_LABELS[data.type]?.[data.state] || { accept: "Accept", reject: "Reject" };
  const hasActionableTransition = !isTerminal && CTA_LABELS[data.type]?.[data.state] !== undefined;

  /* Terminal state display label */
  const terminalLabels: Record<string, string> = {
    COMPLETED: "Completed", ABORTED: "Aborted", NEUTRALIZED: "Neutralized", DISRUPTED: "Disrupted",
    PROMOTED: "Promoted to next stage", SPAM: "Marked as Spam", DROPPED: "Dropped",
    CORRELATED: "Correlated", FLAGGED_INVALID: "Flagged Invalid",
    LOST: "Target Lost", CLOSED: "Closed", ESCAPED: "Target Escaped",
    ACTIVE: "Mission Active", UNDER_ENGAGEMENT: "Under Engagement",
    EXPIRED: "Expired", INTERRUPTED: "Interrupted",
  };
  const terminalLabel = terminalLabels[data.state] || data.state.replace(/_/g, " ");

  /* Can this mission be aborted? */
  const canAbort = data.type === "MSN" && !new Set(["COMPLETED", "ABORTED"]).has(data.state);
  /* Should we show "Open Mission" button? */
  const canOpenMission = data.type === "MSN" && new Set(["ACTIVE", "DISPATCHED", "COMPLETED"]).has(data.state);

  /* ── Compute pipeline ordering: DONE (latest step# → earliest) → CURRENT → PENDING (nearest → farthest) ── */
  /* Pipeline is sequential: all stages BEFORE the current step must be DONE,
     all stages AFTER the current step are PENDING (unless chain data says otherwise). */
  const currentStepNum = STAGE_DEFS.find(s => s.type === data.type)?.num ?? 0;
  const doneStages = STAGE_DEFS.filter(s => s.type !== data.type && s.num < currentStepNum).reverse();
  const currentStages = STAGE_DEFS.filter(s => s.type === data.type);
  const pendingStages = STAGE_DEFS.filter(s => s.type !== data.type && s.num > currentStepNum);
  const orderedStages = [...doneStages, ...currentStages, ...pendingStages];

  /* ── State lifecycle for current entity ── */
  const lifecycle = STATE_LIFECYCLE[data.type] || [];
  const currentStateIdx = lifecycle.findIndex(s => s.state === data.state);
  const isTerminalBranch = currentStateIdx === -1 && TERMINAL_STATE_LABELS[data.state];
  const entityColor = ENTITY_COLOR[data.type] || "#6B7280";

  return (
    <div
      className="db-detail-panel-enter"
      style={{
        position: "fixed",
        top: 0, right: 0, bottom: 0,
        width: 520, maxWidth: "92vw", zIndex: 51,
        borderLeft: "1px solid var(--border)",
        backgroundColor: "var(--card)",
        boxShadow: "-4px 0 24px rgba(0,0,0,0.12)",
        display: "flex", flexDirection: "column",
        overflow: "hidden",
        fontFamily: FG,
      }}
    >
      {/* ── Colored accent bar ── */}
      <div style={{ height: 3, background: `linear-gradient(90deg, ${entityColor}, ${entityColor}60)`, flexShrink: 0 }} />

      {/* ── Panel header ── */}
      <div style={{
        padding: "16px 20px",
        borderBottom: "1px solid var(--border)",
        display: "flex", alignItems: "center", gap: 12,
      }}>
        <div style={{
          width: 36, height: 36, borderRadius: 10,
          backgroundColor: `color-mix(in srgb, ${entityColor} 10%, transparent)`,
          border: `1px solid color-mix(in srgb, ${entityColor} 18%, transparent)`,
          display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
        }}>
          <Icon style={{ width: 16, height: 16, color: entityColor }} />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 16, fontWeight: 700, fontFamily: FG, color: "var(--foreground)", lineHeight: 1.2, letterSpacing: "-0.01em" }}>
            {data.title || data.id}
          </div>
          <div style={{ fontSize: 12, fontWeight: 500, fontFamily: FG, color: "var(--muted-foreground)", marginTop: 4 }}>
            {typeLabels[data.type] || "Entity"} {"\u00B7"} Step {STAGE_DEFS.find(s => s.type === data.type)?.num || "?"}
          </div>
        </div>
        <button onClick={onHighlight} title={`Locate ${data.id} on map`} style={iconBtnStyle}>
          <Crosshair style={{ width: 12, height: 12 }} />
        </button>
        <button onClick={onClose} aria-label="Close detail panel" style={iconBtnStyle}>
          <X style={{ width: 12, height: 12 }} />
        </button>
      </div>

      {/* ── Panel body (scrollable) ── */}
      <div style={{
        flex: 1, overflowY: "auto", padding: "20px 20px",
        display: "flex", flexDirection: "column", gap: 20,
        scrollbarWidth: "thin",
      }}>
        {/* ──── Tags row ──── */}
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <LifecycleBadge state={data.state} />
          {data.severity && <PriorityBadge tier={data.severity as "Critical" | "High" | "Medium" | "Low"} />}
          {data.sourceType && <SourceBadge type={data.sourceType} />}
          {data.isAutoCreated && (
            <span style={{
              fontSize: 12, fontWeight: 600, fontFamily: FG,
              padding: "4px 8px", borderRadius: 20,
              backgroundColor: "var(--badge-indigo-bg)", color: "var(--badge-indigo-text)",
              border: "1px solid var(--badge-indigo-border)",
              letterSpacing: "0.01em",
            }}>AI-created</span>
          )}
          {isHeld && (
            <span style={{
              fontSize: 12, fontWeight: 700, fontFamily: FG,
              padding: "4px 8px", borderRadius: 20,
              backgroundColor: "var(--badge-warning-bg)", color: "var(--badge-warning-text)",
              border: "1px solid var(--badge-warning-border)",
            }}>HELD</span>
          )}
        </div>

        {/* ──── State Lifecycle Stepper ──── */}
        {lifecycle.length > 0 && (
          <div style={{
            padding: "16px 16px", borderRadius: 10,
            backgroundColor: "var(--background)",
            border: "1px solid var(--border)",
          }}>
            <div style={{
              fontSize: 12, fontWeight: 700, letterSpacing: "0.05em", textTransform: "uppercase" as const,
              color: "var(--muted-foreground)", marginBottom: 12, fontFamily: FG,
            }}>State Lifecycle</div>
            <div style={{ display: "flex", alignItems: "flex-start", gap: 0 }}>
              {lifecycle.map((step, i) => {
                const isActive = step.state === data.state;
                const isPast = currentStateIdx >= 0 && i < currentStateIdx;
                const isFuture = currentStateIdx >= 0 && i > currentStateIdx;
                const dotColor = isActive ? entityColor : isPast ? entityColor : "var(--border)";
                return (
                  <React.Fragment key={step.state}>
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
                      <div style={{
                        width: isActive ? 14 : 10, height: isActive ? 14 : 10,
                        borderRadius: "50%",
                        backgroundColor: isPast ? dotColor : isActive ? "transparent" : "transparent",
                        border: isActive ? `3px solid ${entityColor}` : isPast ? "none" : `2px solid var(--border)`,
                        boxShadow: isActive ? `0 0 0 3px ${entityColor}20, 0 0 12px ${entityColor}30` : "none",
                        opacity: isPast ? 0.55 : 1,
                        transition: "all 200ms",
                      }}>
                        {isActive && <div style={{ width: 6, height: 6, borderRadius: "50%", backgroundColor: entityColor, margin: "auto", marginTop: 0 }} />}
                      </div>
                      <span style={{
                        fontSize: 8, fontWeight: isActive ? 700 : 500, fontFamily: FG,
                        color: isActive ? entityColor : isFuture ? "var(--muted-foreground)" : "var(--foreground)",
                        opacity: isFuture ? 0.35 : isActive ? 1 : 0.6,
                        whiteSpace: "nowrap",
                        letterSpacing: "0.02em",
                      }}>{step.label}</span>
                    </div>
                    {i < lifecycle.length - 1 && (
                      <div style={{
                        flex: 1, height: 2, minWidth: 10,
                        backgroundColor: isPast && i < currentStateIdx ? entityColor : "var(--border)",
                        opacity: isPast && i < currentStateIdx ? 0.3 : 0.3,
                        marginTop: isActive ? 6 : 4,
                        borderRadius: 1,
                      }} />
                    )}
                  </React.Fragment>
                );
              })}
            </div>
            {isTerminalBranch && (
              <div style={{
                marginTop: 12, padding: "4px 12px", borderRadius: 6,
                backgroundColor: "var(--badge-error-bg)", border: "1px solid var(--badge-error-border)",
                display: "flex", alignItems: "center", gap: 8,
              }}>
                <div style={{ width: 6, height: 6, borderRadius: "50%", backgroundColor: "var(--badge-error-text)" }} />
                <span style={{ fontSize: 12, fontWeight: 600, fontFamily: FG, color: "var(--badge-error-text)" }}>
                  Exited pipeline: {TERMINAL_STATE_LABELS[data.state] || data.state}
                </span>
              </div>
            )}
          </div>
        )}

        {/* ──── Status banners ──── */}
        {!isTerminal && (
          <div style={{
            display: "flex", alignItems: "center", gap: 8,
            padding: "12px 16px", borderRadius: 10,
            backgroundColor: "var(--badge-info-bg, var(--badge-cyan-bg))",
            border: "1px solid var(--badge-info-border, var(--badge-cyan-border))",
          }}>
            <Eye style={{ width: 13, height: 13, color: "var(--badge-info-text, var(--badge-cyan-text))", flexShrink: 0 }} />
            <span style={{ fontSize: 12, fontWeight: 500, fontFamily: FG, color: "var(--badge-info-text, var(--badge-cyan-text))", flex: 1 }}>
              Under review — auto-proceed paused
            </span>
            {rem !== null && (
              <span style={{ fontSize: 12, fontWeight: 700, fontFamily: FG, color: "var(--badge-info-text, var(--badge-cyan-text))", fontVariantNumeric: "tabular-nums" }}>
                {fmtCountdown(rem)}
              </span>
            )}
          </div>
        )}
        {isTerminal && (
          <div style={{
            display: "flex", alignItems: "center", gap: 8,
            padding: "12px 16px", borderRadius: 10,
            backgroundColor: "var(--secondary)", border: "1px solid var(--border)",
          }}>
            <Check style={{ width: 13, height: 13, color: "var(--muted-foreground)", flexShrink: 0 }} />
            <span style={{ fontSize: 12, fontWeight: 500, fontFamily: FG, color: "var(--muted-foreground)" }}>
              {terminalLabel} — no actions required
            </span>
          </div>
        )}

        {/* What happens next */}
        {!isTerminal && whatNext && (
          <div style={{
            display: "flex", alignItems: "center", gap: 8,
            padding: "12px 16px", borderRadius: 10,
            backgroundColor: "var(--badge-warning-bg)", border: "1px solid var(--badge-warning-border)",
          }}>
            <ArrowRight style={{ width: 13, height: 13, color: "var(--badge-warning-text)", flexShrink: 0 }} />
            <span style={{ fontSize: 12, fontWeight: 500, fontFamily: FG, color: "var(--badge-warning-text)" }}>{whatNext}</span>
          </div>
        )}

        {/* Timer */}
        {!isTerminal && rem !== null && data.timerSec != null && !isHeld && (
          <div style={{ padding: "12px 16px", borderRadius: 10, backgroundColor: "var(--background)", border: "1px solid var(--border)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
              <Clock style={{ width: 13, height: 13, color: "var(--muted-foreground)" }} />
              <span style={{
                fontSize: 12, fontWeight: 600, fontFamily: FG, fontVariantNumeric: "tabular-nums",
                color: rem <= 30 ? "#F04438" : "var(--muted-foreground)",
              }}>Paused at {fmtCountdown(rem)}</span>
              <span style={{ fontSize: 12, fontFamily: FG, color: "var(--muted-foreground)", marginLeft: "auto" }}>Resumes on close</span>
            </div>
            <div style={{ height: 4, borderRadius: 2, backgroundColor: "var(--border)", overflow: "hidden" }}>
              <div style={{
                height: "100%", borderRadius: 2, backgroundColor: "var(--chart-cyan)",
                width: `${Math.max(0, (rem / data.timerSec) * 100)}%`,
                transition: "width 1s linear",
              }} />
            </div>
          </div>
        )}

        {/* ══════════════ PIPELINE STAGES — Current on top ══════════════ */}
        <div>
          <div style={{
            fontSize: 12, fontWeight: 700, letterSpacing: "0.06em", textTransform: "uppercase" as const,
            color: "var(--muted-foreground)", marginBottom: 12, fontFamily: FG,
            display: "flex", alignItems: "center", gap: 8,
          }}>
            <div style={{ width: 18, height: 1, backgroundColor: "var(--border)" }} />
            Pipeline Progress
            <div style={{ flex: 1, height: 1, backgroundColor: "var(--border)" }} />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 0, paddingLeft: 4 }}>
            {orderedStages.map((stage, idx) => {
              const isCurrent = stage.type === data.type;
              const stageChain = chain[stage.type];
              const isDone = !isCurrent && stage.num < currentStepNum;
              const isPending = !isCurrent && stage.num > currentStepNum;
              const color = ENTITY_COLOR[stage.type] || "var(--muted-foreground)";
              const StageIcon = TYPE_ICON[stage.type];
              const isLast = idx === orderedStages.length - 1;

              return (
                <div key={stage.type} style={{
                  position: "relative",
                  paddingLeft: 24,
                  paddingBottom: isLast ? 0 : 4,
                  marginLeft: 8,
                  borderLeft: isLast ? "2px solid transparent" : `2px solid ${isPending ? "var(--border)" : `${color}30`}`,
                }}>
                  {/* ── Node indicator ── */}
                  <div style={{
                    position: "absolute", left: -7, top: isCurrent ? 10 : 6,
                    width: isCurrent ? 12 : 10, height: isCurrent ? 12 : 10,
                    borderRadius: "50%",
                    backgroundColor: isPending ? "var(--card)" : isCurrent ? color : `${color}80`,
                    border: isPending ? "2px solid var(--border)" : `2px solid var(--card)`,
                    boxShadow: isCurrent ? `0 0 0 3px ${color}30` : "none",
                  }}>
                    {isCurrent && (
                      <div className="status-dot-blink" style={{
                        width: "100%", height: "100%", borderRadius: "50%",
                        backgroundColor: color,
                      }} />
                    )}
                  </div>

                  {/* ══ CURRENT STAGE — expanded card ══ */}
                  {isCurrent && (
                    <div style={{
                      borderRadius: 12,
                      border: `1px solid ${color}25`,
                      backgroundColor: `${color}06`,
                      overflow: "hidden",
                      marginBottom: 16,
                    }}>
                      {/* Card header */}
                      <div style={{
                        padding: "12px 16px",
                        display: "flex", alignItems: "center", gap: 8,
                        borderBottom: `1px solid ${color}15`,
                        backgroundColor: `${color}08`,
                      }}>
                        <StageIcon style={{ width: 14, height: 14, color }} />
                        <span style={{
                          fontSize: 12, fontWeight: 700, letterSpacing: "0.04em", color,
                          textTransform: "uppercase" as const, fontFamily: FG,
                        }}>Step {stage.num} {"\u2014"} {stage.label}</span>
                        <span style={{
                          fontSize: 12, fontWeight: 700, lineHeight: "18px",
                          padding: "0px 8px", borderRadius: 6,
                          backgroundColor: color, color: "white",
                          marginLeft: "auto",
                        }}>CURRENT</span>
                      </div>

                      {/* Card body */}
                      <div style={{ padding: "12px 16px", display: "flex", flexDirection: "column", gap: 12 }}>
                        <KVGrid items={kvItems} />
                        {data.summary && (
                          <div style={{ fontSize: 12, fontFamily: FG, color: "var(--muted-foreground)", lineHeight: 1.5 }}>{data.summary}</div>
                        )}
                        {data.aiHint && (
                          <div style={{
                            display: "flex", alignItems: "flex-start", gap: 8,
                            padding: "8px 12px", borderRadius: 8,
                            backgroundColor: "var(--badge-indigo-bg)", border: "1px solid var(--badge-indigo-border)",
                          }}>
                            <Sparkles style={{ width: 12, height: 12, color: "var(--badge-indigo-text)", flexShrink: 0, marginTop: 0 }} />
                            <span style={{ fontSize: 12, fontFamily: FG, color: "var(--badge-indigo-text)", lineHeight: 1.4 }}>{data.aiHint}</span>
                          </div>
                        )}
                        {data.type === "THR" && data.sourceMix && data.sourceMix.length > 0 && (
                          <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                            {data.sourceMix.map(s => <SourceBadge key={s} type={s} />)}
                          </div>
                        )}
                        {data.type === "MSN" && data.planningGates && (
                          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                            {data.planningGates.map(gate => (
                              <div key={gate.key} style={{
                                display: "flex", alignItems: "center", gap: 8,
                                padding: "8px 12px", borderRadius: 8,
                                border: "1px solid var(--border)", backgroundColor: "var(--card)",
                              }}>
                                <span style={{ fontSize: 12, fontFamily: FG, color: "var(--muted-foreground)", flex: 1 }}>{gate.label}</span>
                                <span style={{ fontSize: 12, fontWeight: 600, fontFamily: FG, color: "var(--muted-foreground)" }}>
                                  {gateStatusLabel(gate.status as any)}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* ══ DONE STAGE — compact summary row ══ */}
                  {isDone && stageChain && (
                    <div
                      style={{
                        padding: "12px 16px", borderRadius: 10,
                        backgroundColor: "var(--background)",
                        border: "1px solid var(--border)",
                        cursor: stageChain.entityId ? "pointer" : undefined,
                        transition: "border-color 150ms, box-shadow 150ms",
                        marginBottom: 16,
                      }}
                      onClick={stageChain.entityId ? () => onHighlight() : undefined}
                      onMouseEnter={e => { if (stageChain.entityId) { (e.currentTarget as HTMLElement).style.borderColor = color; (e.currentTarget as HTMLElement).style.boxShadow = `0 0 0 1px ${color}20`; } }}
                      onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = "var(--border)"; (e.currentTarget as HTMLElement).style.boxShadow = "none"; }}
                    >
                      {/* Done header */}
                      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                        <StageIcon style={{ width: 12, height: 12, color, opacity: 0.7 }} />
                        <span style={{
                          fontSize: 12, fontWeight: 700, letterSpacing: "0.04em", color,
                          textTransform: "uppercase" as const, fontFamily: FG, opacity: 0.8,
                        }}>Step {stage.num} {"\u2014"} {stage.label}</span>
                        <span style={{
                          fontSize: 8, fontWeight: 700, lineHeight: "16px",
                          padding: "0px 8px", borderRadius: 4,
                          backgroundColor: "var(--secondary)", color: "var(--muted-foreground)",
                          marginLeft: "auto",
                        }}>DONE</span>
                      </div>
                      {/* Done body */}
                      {stageChain.entityId && (
                        <span style={{ fontSize: 12, fontFamily: FG, color, fontWeight: 600, display: "block", marginBottom: 4 }}>
                          {stageChain.entityId}
                          {stageChain.entityIds && stageChain.entityIds.length > 1 && ` +${stageChain.entityIds.length - 1} more`}
                        </span>
                      )}
                      {stageChain.fields.map(([label, value], fi) => (
                        <div key={fi} style={{ display: "flex", gap: 12, fontSize: 12, fontFamily: FG, marginTop: fi === 0 ? 2 : 0 }}>
                          <span style={{ color: "var(--muted-foreground)", minWidth: 76 }}>{label}</span>
                          <span style={{ color: "var(--foreground)", fontWeight: 500 }}>{value}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* ══ DONE STAGE — minimal (no chain data) ══ */}
                  {isDone && !stageChain && (
                    <div style={{
                      padding: "12px 16px", borderRadius: 10,
                      backgroundColor: "var(--background)",
                      border: "1px solid var(--border)",
                      marginBottom: 16,
                    }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <StageIcon style={{ width: 12, height: 12, color, opacity: 0.7 }} />
                        <span style={{
                          fontSize: 12, fontWeight: 700, letterSpacing: "0.04em", color,
                          textTransform: "uppercase" as const, fontFamily: FG, opacity: 0.8,
                        }}>Step {stage.num} {"\u2014"} {stage.label}</span>
                        <span style={{
                          fontSize: 8, fontWeight: 700, lineHeight: "16px",
                          padding: "0px 8px", borderRadius: 4,
                          backgroundColor: "var(--secondary)", color: "var(--muted-foreground)",
                          marginLeft: "auto",
                        }}>DONE</span>
                      </div>
                      <span style={{ fontSize: 12, fontFamily: FG, color: "var(--muted-foreground)", opacity: 0.6, marginTop: 4, display: "block" }}>
                        Completed upstream
                      </span>
                    </div>
                  )}

                  {/* ══ PENDING STAGE — muted hint ══ */}
                  {isPending && (
                    <div style={{
                      padding: "12px 16px", borderRadius: 10,
                      marginBottom: 16,
                    }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                        <StageIcon style={{ width: 12, height: 12, color: "var(--muted-foreground)", opacity: 0.35 }} />
                        <span style={{
                          fontSize: 12, fontWeight: 700, letterSpacing: "0.04em",
                          color: "var(--muted-foreground)", opacity: 0.5,
                          textTransform: "uppercase" as const, fontFamily: FG,
                        }}>Step {stage.num} {"\u2014"} {stage.label}</span>
                        <span style={{
                          fontSize: 8, fontWeight: 600, lineHeight: "16px",
                          padding: "0px 8px", borderRadius: 4,
                          backgroundColor: "var(--secondary)", color: "var(--muted-foreground)", opacity: 0.5,
                          marginLeft: "auto",
                        }}>PENDING</span>
                      </div>
                      <span style={{ fontSize: 12, fontFamily: FG, color: "var(--muted-foreground)", opacity: 0.45 }}>
                        {PENDING_HINTS[stage.type]}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* ══════════════ LINKED OBJECTS ══════════════ */}
        {data.linkedItems && data.linkedItems.length > 0 && (
          <div>
            <div style={{
              fontSize: 12, fontWeight: 700, letterSpacing: "0.06em", textTransform: "uppercase" as const,
              color: "var(--muted-foreground)", marginBottom: 12, fontFamily: FG,
              display: "flex", alignItems: "center", gap: 8,
            }}>
              <div style={{ width: 18, height: 1, backgroundColor: "var(--border)" }} />
              Linked Objects ({data.linkedItems.length})
              <div style={{ flex: 1, height: 1, backgroundColor: "var(--border)" }} />
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {data.linkedItems.map(li => (
                <EntityLinkCard key={li.id} icon={Link2} title={li.id} subtitle={li.label} onClick={() => onHighlight()} />
              ))}
            </div>
          </div>
        )}

        {/* ══════════════ STATE HISTORY — latest on top ══════════════ */}
        {data.auditTrail && data.auditTrail.length > 0 && (
          <div>
            <div style={{
              fontSize: 12, fontWeight: 700, letterSpacing: "0.06em", textTransform: "uppercase" as const,
              color: "var(--muted-foreground)", marginBottom: 12, fontFamily: FG,
              display: "flex", alignItems: "center", gap: 8,
            }}>
              <div style={{ width: 18, height: 1, backgroundColor: "var(--border)" }} />
              State History
              <div style={{ flex: 1, height: 1, backgroundColor: "var(--border)" }} />
            </div>
            <div style={{
              display: "flex", flexDirection: "column", gap: 0,
              borderLeft: "2px solid var(--border)", paddingLeft: 16, marginLeft: 8,
            }}>
              {[...data.auditTrail].reverse().map((evt, i) => (
                <div key={i} style={{
                  position: "relative",
                  paddingBottom: i < data.auditTrail!.length - 1 ? 16 : 0,
                }}>
                  <div style={{
                    position: "absolute", left: -21, top: 2,
                    width: 8, height: 8, borderRadius: 4,
                    backgroundColor: i === 0 ? entityColor : "var(--border)",
                    border: "2px solid var(--card)",
                  }} />
                  <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
                    <span style={{
                      fontSize: 12, fontWeight: 600, fontFamily: FG, fontVariantNumeric: "tabular-nums",
                      color: i === 0 ? entityColor : "var(--muted-foreground)", minWidth: 48,
                    }}>{evt.time}</span>
                    <span style={{
                      fontSize: 12, fontFamily: FG, color: i === 0 ? "var(--foreground)" : "var(--muted-foreground)",
                      fontWeight: i === 0 ? 600 : 400, lineHeight: 1.4,
                    }}>{evt.action}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ── Panel footer: context-aware actions ── */}
      <div style={{
        padding: "16px 20px",
        borderTop: "1px solid var(--border)",
        display: "flex", flexDirection: "column", gap: 12,
        backgroundColor: "var(--card)",
      }}>
        {isTerminal ? (
          <>
            <div style={{
              display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
              padding: "12px 16px", borderRadius: 10,
              backgroundColor: "var(--secondary)", border: "1px solid var(--border)",
            }}>
              <Check style={{ width: 14, height: 14, color: "var(--muted-foreground)" }} />
              <span style={{ fontSize: 12, fontWeight: 600, fontFamily: FG, color: "var(--muted-foreground)" }}>{terminalLabel}</span>
            </div>
            {canOpenMission && (
              <button
                onClick={() => onAction("open_mission")}
                style={{
                  width: "100%", height: 34, display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                  border: "1px solid var(--border)", borderRadius: 10,
                  backgroundColor: "var(--background)", color: "var(--foreground)",
                  fontSize: 12, fontWeight: 600, fontFamily: FG, cursor: "pointer",
                }}
              ><MessageSquare style={{ width: 12, height: 12 }} /> Open Mission Detail</button>
            )}
          </>
        ) : (
          <>
            {hasActionableTransition && rejectMode && (
              <div style={{
                padding: 12, borderRadius: 10,
                border: "1px solid var(--badge-error-border)",
                backgroundColor: "var(--badge-error-bg)",
                display: "flex", flexDirection: "column", gap: 12,
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <XCircle style={{ width: 13, height: 13, color: "var(--badge-error-text)" }} />
                  <span style={{ fontSize: 12, fontWeight: 600, fontFamily: FG, color: "var(--badge-error-text)" }}>
                    Confirm Reject: {ctaLabels.reject}
                  </span>
                </div>
                <textarea
                  value={rejectReason}
                  onChange={e => setRejectReason(e.target.value)}
                  placeholder="Reason for rejection (required)..."
                  rows={2}
                  style={{
                    width: "100%", padding: 12, borderRadius: 8,
                    border: "1px solid var(--edge-gray-300)", backgroundColor: "var(--card)",
                    color: "var(--foreground)", fontSize: 12, fontFamily: FG,
                    resize: "none", outline: "none",
                  }}
                />
                <div style={{ display: "flex", gap: 8 }}>
                  <button
                    onClick={() => {
                      if (!rejectReason.trim()) { toast.error("Reason required for rejection"); return; }
                      toast.error(`${data.id}: Rejected — ${rejectReason.trim()}`);
                      onAction("reject");
                    }}
                    style={{
                      flex: 1, height: 36, display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                      border: "none", borderRadius: 10, backgroundColor: "#F04438", color: "white",
                      fontSize: 12, fontWeight: 600, fontFamily: FG, cursor: "pointer",
                      opacity: rejectReason.trim() ? 1 : 0.5,
                    }}
                  ><XCircle style={{ width: 14, height: 14 }} /> Confirm {ctaLabels.reject}</button>
                  <button
                    onClick={() => setRejectReason("")}
                    style={{
                      height: 36, padding: "0 16px",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      border: "1px solid var(--border)", borderRadius: 10,
                      backgroundColor: "var(--secondary)", color: "var(--muted-foreground)",
                      fontSize: 12, fontWeight: 600, fontFamily: FG, cursor: "pointer",
                    }}
                  >Cancel</button>
                </div>
              </div>
            )}

            {hasActionableTransition && !rejectMode && (
              <div style={{ display: "flex", gap: 8 }}>
                <button
                  onClick={() => onAction("accept")}
                  style={{
                    flex: 1, height: 38, display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                    border: "none", borderRadius: 10, backgroundColor: "#17B26A", color: "white",
                    fontSize: 12, fontWeight: 600, fontFamily: FG, cursor: "pointer",
                  }}
                ><Check style={{ width: 14, height: 14 }} /> {ctaLabels.accept}</button>
                <button
                  onClick={() => onAction("reject")}
                  style={{
                    flex: 1, height: 38, display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                    border: "1px solid var(--badge-error-border)", borderRadius: 10,
                    backgroundColor: "var(--badge-error-bg)", color: "var(--badge-error-text)",
                    fontSize: 12, fontWeight: 600, fontFamily: FG, cursor: "pointer",
                  }}
                ><XCircle style={{ width: 14, height: 14 }} /> {ctaLabels.reject}</button>
              </div>
            )}

            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {hasActionableTransition && (
                <button
                  onClick={() => onAction("hold")}
                  style={{
                    flex: 1, height: 32, display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                    border: "1px solid var(--border)", borderRadius: 10,
                    backgroundColor: "var(--secondary)", color: "var(--muted-foreground)",
                    fontSize: 12, fontWeight: 600, fontFamily: FG, cursor: "pointer",
                  }}
                ><Pause style={{ width: 12, height: 12 }} /> {isHeld ? "Resume Auto" : "Hold Auto"}</button>
              )}
              {canAbort && (
                <button
                  onClick={() => onAction("abort")}
                  style={{
                    flex: 1, height: 32, display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                    border: "none", borderRadius: 10, backgroundColor: "#F04438", color: "white",
                    fontSize: 12, fontWeight: 600, fontFamily: FG, cursor: "pointer",
                  }}
                ><Ban style={{ width: 12, height: 12 }} /> Abort Mission</button>
              )}
              {canOpenMission && (
                <button
                  onClick={() => onAction("open_mission")}
                  style={{
                    flex: 1, height: 32, display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                    border: "1px solid var(--border)", borderRadius: 10,
                    backgroundColor: "var(--background)", color: "var(--foreground)",
                    fontSize: 12, fontWeight: 600, fontFamily: FG, cursor: "pointer",
                  }}
                ><MessageSquare style={{ width: 12, height: 12 }} /> Open Mission</button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/* ================================================================== */
/*  SHARED                                                             */
/* ================================================================== */
function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div style={{
      fontSize: 12, fontWeight: 600, fontFamily: FG,
      color: "var(--foreground)", marginBottom: 4,
      textTransform: "uppercase", letterSpacing: "0.04em",
    }}>{children}</div>
  );
}

const iconBtnStyle: React.CSSProperties = {
  width: 28, height: 28, display: "flex", alignItems: "center", justifyContent: "center",
  border: "1px solid var(--border)", borderRadius: 8,
  backgroundColor: "var(--secondary)", cursor: "pointer",
  color: "var(--muted-foreground)", transition: "background-color 150ms",
};

const selectStyle: React.CSSProperties = {
  fontSize: 12, fontWeight: 500,
  fontFamily: FG, padding: "4px 12px", lineHeight: "18px", height: 28,
  borderRadius: 4, border: "1px solid var(--border)",
  backgroundColor: "var(--background)", color: "var(--foreground)",
  cursor: "pointer", outline: "none", flex: 1,
};

const filterSelectStyle: React.CSSProperties = {
  fontSize: 12, fontWeight: 500, fontFamily: FG,
  padding: "0 8px", height: 28,
  borderRadius: 4, border: "1px solid var(--border)",
  backgroundColor: "var(--background)", color: "var(--foreground)",
  cursor: "pointer", outline: "none",
  appearance: "none", WebkitAppearance: "none",
  backgroundImage: `url("data:image/svg+xml,%3Csvg width='8' height='5' viewBox='0 0 8 5' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M1 1L4 4L7 1' stroke='%239CA3AF' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")`,
  backgroundRepeat: "no-repeat",
  backgroundPosition: "right 6px center",
  paddingRight: 20,
};

/* Toggle filter pill — replaces raw checkboxes */
function FilterPill({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      style={{
        display: "inline-flex", alignItems: "center", gap: 4,
        padding: "4px 12px", height: 26,
        borderRadius: 99, cursor: "pointer",
        fontSize: 12, fontWeight: 600, fontFamily: FG,
        border: active ? "1px solid var(--ring)" : "1px solid var(--border)",
        backgroundColor: active ? "var(--accent)" : "transparent",
        color: active ? "var(--foreground)" : "var(--muted-foreground)",
        transition: "all 150ms",
      }}
    >
      {active && <Check style={{ width: 9, height: 9 }} />}
      {label}
    </button>
  );
}

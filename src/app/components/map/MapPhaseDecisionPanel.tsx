/**
 * MapPhaseDecisionPanel — right-docked map panel with two sections.
 *
 * Per Atmos Hydra Card Schema Reference v1.0:
 *   • Phase Panel    — cards for ALL entity types (Observation, Trace, Intel,
 *                      Threat, Mission, Task) at P0 surface, **no timer**.
 *   • Decision Panel — Task Decision Card variant only (TK-*), with a live
 *                      acceptance / abort countdown timer chip on each card.
 *
 * Card surface follows §2.* of the schema:
 *   Header: Type · ID · State (1 word)
 *   Body  : 3–4 fixed rows per entity type, derived display values
 *   Footer: Review / primary / negative actions (Decision panel only)
 */

import React, { useEffect, useState } from "react";
import {
  Eye, Activity, Brain, AlertTriangle, Target, ListChecks,
  Clock, ChevronRight, MoreHorizontal, Layers,
} from "lucide-react";

const FG = "'Figtree', sans-serif";

/* =========================================================================
   COLOUR PALETTE — dark tactical, low-glare
   ========================================================================= */
const C = {
  bg:         "rgba(12,17,23,0.92)",
  surface:    "rgba(22,29,39,0.96)",
  surfaceAlt: "rgba(28,36,48,0.96)",
  border:     "rgba(255,255,255,0.08)",
  borderHi:   "rgba(255,255,255,0.18)",
  text:       "#e3e8ef",
  textMuted:  "#8a96a7",
  textDim:    "#5e6878",

  primary:    "#60a5fa",
  obs:        "#94a3b8",
  trc:        "#06b6d4",
  intel:      "#a78bfa",
  threat:     "#f87171",
  mission:    "#facc15",
  task:       "#34d399",

  ok:         "#22c55e",
  warn:       "#f59e0b",
  danger:     "#ef4444",
};

/* =========================================================================
   ENTITY TYPES
   ========================================================================= */
type EntityType = "Observation" | "Trace" | "Intel" | "Threat" | "Mission" | "Task";

interface BaseCard {
  type: EntityType;
  id: string;
  state: string;
  confidence?: number;
}

interface ObservationCard extends BaseCard {
  type: "Observation";
  source: string;     // DISCIPLINE | SUBTYPE
  location: string;   // AREA • ALTITUDE
}
interface TraceCard extends BaseCard {
  type: "Trace";
  observations: string;   // [count] • [ids…]
  track: string;          // DIR • MOV • MOTION
}
interface IntelCard extends BaseCard {
  type: "Intel";
  traces: string;
  classification: "Hostile" | "Unknown" | "Friendly";
}
interface ThreatCard extends BaseCard {
  type: "Threat";
  intels: string;
  criticality: "Severe" | "High" | "Medium" | "Low";
}
interface MissionCard extends BaseCard {
  type: "Mission";
  operation: string;     // FAMILY | OBJECTIVE
  target: string;        // TYPE | SCALE
  threats: string;       // [count] • [ids…]
}
interface TaskCard extends BaseCard {
  type: "Task";
  action: string;        // method
  mission: string;
  assignee: string;      // operator • asset
}
interface TaskDecisionCard extends BaseCard {
  type: "Task";
  isDecisionVariant: true;
  operation: string;     // FAMILY • OBJECTIVE
  enemy: string;         // THREAT-ID • ASSET TYPE
  site: string;          // SITE • CONFIDENCE
  assignee: string;      // operator • asset
  /** Acceptance/abort timer: seconds remaining */
  timerSec: number;
  timerLabel: "Accept by" | "Abort window" | "Elapsed";
}

type PhaseCardData =
  | ObservationCard | TraceCard | IntelCard | ThreatCard | MissionCard | TaskCard;

/* =========================================================================
   SEED — sample data covering every entity type per schema §2.*
   ========================================================================= */
const SEED_PHASE_CARDS: PhaseCardData[] = [
  {
    type: "Observation", id: "OB-001", state: "Linked", confidence: 0.82,
    source: "MASINT | Radar Track",
    location: "Sector 4 • 140 m",
  },
  {
    type: "Trace", id: "TR-001", state: "Active", confidence: 0.88,
    observations: "2 • OB-001, OB-002",
    track: "NE • Inbound • 13 m/s / 140 m",
  },
  {
    type: "Intel", id: "IN-055", state: "Classified", confidence: 0.93,
    traces: "2 • TR-001, TR-003",
    classification: "Hostile",
  },
  {
    type: "Threat", id: "T-104", state: "Engaging", confidence: 0.93,
    intels: "3 • IN-055, IN-056, IN-057",
    criticality: "Severe",
  },
  {
    type: "Mission", id: "M-884", state: "Active",
    operation: "Counter-UAS | DISRUPT",
    target: "DRONE | SINGLE",
    threats: "1 • T-104",
  },
  {
    type: "Task", id: "TK-221", state: "Accepted", confidence: 0.93,
    action: "RF Jam",
    mission: "M-884",
    assignee: "Aarav Singh • DroneGun-02",
  },
];

const SEED_DECISION_CARDS: TaskDecisionCard[] = [
  {
    type: "Task", id: "TK-221", state: "Pending", confidence: 0.93,
    isDecisionVariant: true,
    operation: "Counter-UAS • DISRUPT",
    enemy: "T-104 • DJI Mavic 3",
    site: "SMHS Hospital • 93%",
    assignee: "Aarav Singh • DroneGun-02",
    timerSec: 48,
    timerLabel: "Accept by",
  },
  {
    type: "Task", id: "TK-222", state: "Pending", confidence: 0.86,
    isDecisionVariant: true,
    operation: "Air Defense • INTERCEPT",
    enemy: "T-105 • Unknown UAV",
    site: "Hazratbal Shrine • 86%",
    assignee: "Vikram Nair • Anvil-01",
    timerSec: 124,
    timerLabel: "Accept by",
  },
  {
    type: "Task", id: "TK-223", state: "Active", confidence: 0.91,
    isDecisionVariant: true,
    operation: "Counter-UAS • CONTAIN",
    enemy: "T-103 • Group of 3",
    site: "Srinagar Airport • 91%",
    assignee: "Rajan Kumar • Jammer-04",
    timerSec: 312,
    timerLabel: "Elapsed",
  },
];

/* =========================================================================
   ENTITY COLOUR + ICON HELPERS
   ========================================================================= */
function entityColor(t: EntityType) {
  return t === "Observation" ? C.obs
       : t === "Trace"       ? C.trc
       : t === "Intel"       ? C.intel
       : t === "Threat"      ? C.threat
       : t === "Mission"     ? C.mission
       : C.task;
}
function EntityIcon({ t, size = 12 }: { t: EntityType; size?: number }) {
  const s = { width: size, height: size, color: entityColor(t) };
  if (t === "Observation") return <Eye style={s} />;
  if (t === "Trace")       return <Activity style={s} />;
  if (t === "Intel")       return <Brain style={s} />;
  if (t === "Threat")      return <AlertTriangle style={s} />;
  if (t === "Mission")     return <Target style={s} />;
  return <ListChecks style={s} />;
}
function clsColor(c: string) {
  return c === "Hostile" || c === "Severe" ? C.danger
       : c === "Unknown" || c === "High"   ? C.warn
       : c === "Medium"                    ? C.primary
       : C.ok;
}
function fmtTimer(sec: number) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

/* =========================================================================
   PRIMITIVES
   ========================================================================= */
function CardShell({ children, accent }: { children: React.ReactNode; accent: string }) {
  return (
    <div style={{
      backgroundColor: C.surface,
      border: `1px solid ${C.border}`,
      borderLeft: `2px solid ${accent}`,
      borderRadius: 6,
      fontFamily: FG,
      overflow: "hidden",
    }}>
      {children}
    </div>
  );
}

function CardHeader({
  type, id, state, accent,
}: { type: EntityType; id: string; state: string; accent: string }) {
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 8,
      padding: "8px 12px",
      borderBottom: `1px solid ${C.border}`,
      backgroundColor: "rgba(255,255,255,0.02)",
    }}>
      <EntityIcon t={type} size={12} />
      <span style={{ fontSize: 12, fontWeight: 700, color: C.text, letterSpacing: "0.02em" }}>
        {type}
      </span>
      <span style={{ fontSize: 12, color: C.textDim }}>·</span>
      <span style={{ fontSize: 12, fontWeight: 600, color: C.textMuted, fontVariantNumeric: "tabular-nums" }}>
        {id}
      </span>
      <span style={{ flex: 1 }} />
      <StatePill state={state} accent={accent} />
    </div>
  );
}

function StatePill({ state, accent }: { state: string; accent: string }) {
  return (
    <span style={{
      fontSize: 12, fontWeight: 700, fontFamily: FG,
      padding: "4px 8px", borderRadius: 999,
      color: accent,
      backgroundColor: `color-mix(in srgb, ${accent} 14%, transparent)`,
      border: `1px solid color-mix(in srgb, ${accent} 35%, transparent)`,
      letterSpacing: "0.02em",
      whiteSpace: "nowrap",
    }}>
      {state}
    </span>
  );
}

function Row({
  label, value, valueColor,
}: { label: string; value: React.ReactNode; valueColor?: string }) {
  return (
    <div style={{
      display: "flex", justifyContent: "space-between", alignItems: "center",
      padding: "4px 12px",
      borderTop: `1px solid ${C.border}`,
    }}>
      <span style={{ fontSize: 12, color: C.textMuted, fontFamily: FG, letterSpacing: "0.01em" }}>
        {label}
      </span>
      <span style={{
        fontSize: 12, fontWeight: 600, fontFamily: FG,
        color: valueColor ?? C.text,
        whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
        maxWidth: "65%", textAlign: "right",
      }}>
        {value}
      </span>
    </div>
  );
}

function ConfidenceRow({ value }: { value: number }) {
  const pct = Math.round(value * 100);
  return <Row label="Confidence" value={`${pct}%`} valueColor={
    pct >= 80 ? C.ok : pct >= 60 ? C.primary : C.warn
  } />;
}

/* =========================================================================
   PHASE CARD — schema-driven, NO timer
   ========================================================================= */
function PhaseCard({ data }: { data: PhaseCardData }) {
  const accent = entityColor(data.type);
  return (
    <CardShell accent={accent}>
      <CardHeader type={data.type} id={data.id} state={data.state} accent={accent} />
      {data.type === "Observation" && (
        <>
          <ConfidenceRow value={data.confidence ?? 0} />
          <Row label="Source"   value={data.source} />
          <Row label="Location" value={data.location} />
        </>
      )}
      {data.type === "Trace" && (
        <>
          <ConfidenceRow value={data.confidence ?? 0} />
          <Row label="Observations" value={data.observations} />
          <Row label="Track"        value={data.track} />
        </>
      )}
      {data.type === "Intel" && (
        <>
          <ConfidenceRow value={data.confidence ?? 0} />
          <Row label="Traces"         value={data.traces} />
          <Row label="Classification" value={data.classification} valueColor={clsColor(data.classification)} />
        </>
      )}
      {data.type === "Threat" && (
        <>
          <ConfidenceRow value={data.confidence ?? 0} />
          <Row label="Intels"      value={data.intels} />
          <Row label="Criticality" value={data.criticality} valueColor={clsColor(data.criticality)} />
        </>
      )}
      {data.type === "Mission" && (
        <>
          <Row label="Operation" value={data.operation} />
          <Row label="Target"    value={data.target} />
          <Row label="Threats"   value={data.threats} />
          {/* No timer chip per request */}
        </>
      )}
      {data.type === "Task" && (
        <>
          <Row label="Action"    value={data.action} />
          <Row label="Mission"   value={data.mission} />
          <Row label="Assignee"  value={data.assignee} />
        </>
      )}
    </CardShell>
  );
}

/* =========================================================================
   TASK DECISION CARD — Task variant WITH live timer
   ========================================================================= */
function TaskDecisionCardView({
  data, nowSec,
}: { data: TaskDecisionCard; nowSec: number }) {
  const accent = C.task;
  const remaining = Math.max(0, data.timerSec - nowSec);
  const ticking = data.timerLabel !== "Elapsed";
  const elapsed = data.timerLabel === "Elapsed" ? data.timerSec + nowSec : null;

  const display = ticking ? remaining : (elapsed ?? data.timerSec);
  const isDanger = ticking && remaining <= 30;

  return (
    <CardShell accent={accent}>
      {/* Header — same as Task */}
      <div style={{
        display: "flex", alignItems: "center", gap: 8,
        padding: "8px 12px",
        borderBottom: `1px solid ${C.border}`,
        backgroundColor: "rgba(255,255,255,0.02)",
      }}>
        <EntityIcon t="Task" size={12} />
        <span style={{ fontSize: 12, fontWeight: 700, color: C.text }}>Task</span>
        <span style={{ fontSize: 12, color: C.textDim }}>·</span>
        <span style={{ fontSize: 12, fontWeight: 600, color: C.textMuted, fontVariantNumeric: "tabular-nums" }}>
          {data.id}
        </span>
        <span style={{ flex: 1 }} />
        <StatePill state={data.state} accent={accent} />
      </div>

      {/* Timer chip — only on decision card */}
      <div style={{
        display: "flex", alignItems: "center", gap: 8,
        padding: "8px 12px",
        backgroundColor: isDanger
          ? "color-mix(in srgb, #ef4444 12%, transparent)"
          : "color-mix(in srgb, #f59e0b 8%, transparent)",
      }}>
        <Clock style={{ width: 11, height: 11, color: isDanger ? C.danger : C.warn }} />
        <span style={{
          fontSize: 12, fontWeight: 600,
          color: isDanger ? C.danger : C.warn,
          textTransform: "uppercase", letterSpacing: "0.06em",
        }}>
          {data.timerLabel}
        </span>
        <span style={{ flex: 1 }} />
        <span style={{
          fontSize: 14, fontWeight: 700,
          color: isDanger ? C.danger : C.text,
          fontVariantNumeric: "tabular-nums",
          fontFamily: FG,
        }}>
          {fmtTimer(display)}
        </span>
      </div>

      {/* 4 derived rows per §2.7 */}
      <Row label="Operation" value={data.operation} />
      <Row label="Enemy"     value={data.enemy} />
      <Row label="Site"      value={data.site} />
      <Row label="Assignee"  value={data.assignee} />

      {/* Decision actions */}
      <div style={{
        display: "flex", gap: 8,
        padding: 8,
        borderTop: `1px solid ${C.border}`,
      }}>
        <button style={ghostBtn}>Review</button>
        <button style={primaryBtn}>Accept</button>
        <button style={dangerBtn}>Reject</button>
      </div>
    </CardShell>
  );
}

/* =========================================================================
   PANEL SHELL — collapsible section
   ========================================================================= */
function Section({
  icon, title, count, hint, children, defaultOpen = true,
}: {
  icon: React.ReactNode;
  title: string;
  count: number;
  hint?: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: 0 }}>
      <button
        onClick={() => setOpen((v) => !v)}
        style={{
          display: "flex", alignItems: "center", gap: 8,
          padding: "12px 16px",
          border: "none",
          backgroundColor: "transparent",
          cursor: "pointer",
          fontFamily: FG,
          width: "100%",
          textAlign: "left",
        }}
      >
        {icon}
        <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: "0.04em", color: C.text, textTransform: "uppercase" }}>
          {title}
        </span>
        <span style={{
          fontSize: 12, fontWeight: 700, fontFamily: FG,
          padding: "0px 8px", borderRadius: 999,
          backgroundColor: "rgba(255,255,255,0.08)",
          color: C.text,
          fontVariantNumeric: "tabular-nums",
        }}>
          {count}
        </span>
        {hint && (
          <span style={{ fontSize: 12, color: C.textMuted, marginLeft: "auto" }}>
            {hint}
          </span>
        )}
        <ChevronRight style={{
          width: 13, height: 13, color: C.textDim, marginLeft: hint ? 8 : "auto",
          transform: open ? "rotate(90deg)" : "rotate(0deg)",
          transition: "transform 150ms",
        }} />
      </button>
      {open && (
        <div style={{
          flex: 1, minHeight: 0,
          padding: "0 12px 12px",
          display: "flex", flexDirection: "column", gap: 8,
          overflowY: "auto",
        }}>
          {children}
        </div>
      )}
    </div>
  );
}

/* =========================================================================
   PUBLIC PANEL
   ========================================================================= */
export function MapPhaseDecisionPanel() {
  /* Tick once per second so decision-card timers count down live */
  const [nowSec, setNowSec] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setNowSec((n) => n + 1), 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div style={{
      position: "absolute",
      right: 14, top: 14, bottom: 240,
      width: 360,
      backgroundColor: C.bg,
      border: `1px solid ${C.border}`,
      borderRadius: 8,
      boxShadow: "0 10px 30px rgba(0,0,0,0.45)",
      display: "flex", flexDirection: "column",
      backdropFilter: "blur(10px)",
      fontFamily: FG,
      zIndex: 6,
      overflow: "hidden",
    }}>
      {/* Header */}
      <div style={{
        padding: "12px 16px",
        borderBottom: `1px solid ${C.border}`,
        display: "flex", alignItems: "center", gap: 8,
      }}>
        <Layers style={{ width: 14, height: 14, color: C.text }} />
        <span style={{ fontSize: 12, fontWeight: 700, color: C.text, letterSpacing: "0.02em" }}>
          Phases & Decisions
        </span>
        <span style={{ flex: 1 }} />
        <button style={{
          width: 26, height: 26,
          display: "inline-flex", alignItems: "center", justifyContent: "center",
          borderRadius: 4,
          border: `1px solid ${C.border}`,
          backgroundColor: "transparent",
          color: C.textMuted,
          cursor: "pointer",
        }}>
          <MoreHorizontal style={{ width: 13, height: 13 }} />
        </button>
      </div>

      {/* PHASE PANEL — every entity, no timer */}
      <Section
        icon={<Layers style={{ width: 12, height: 12, color: C.primary }} />}
        title="Phase Panel"
        count={SEED_PHASE_CARDS.length}
        hint="all phases"
      >
        {SEED_PHASE_CARDS.map((c) => (
          <PhaseCard key={`${c.type}-${c.id}`} data={c} />
        ))}
      </Section>

      {/* divider */}
      <div style={{ height: 1, backgroundColor: C.border, margin: "0 16px" }} />

      {/* DECISION PANEL — task decision variant only, with timer */}
      <Section
        icon={<ListChecks style={{ width: 12, height: 12, color: C.task }} />}
        title="Decision Panel"
        count={SEED_DECISION_CARDS.length}
        hint="tasks · live timer"
      >
        {SEED_DECISION_CARDS.map((c) => (
          <TaskDecisionCardView key={c.id} data={c} nowSec={nowSec} />
        ))}
      </Section>
    </div>
  );
}

/* =========================================================================
   BUTTON STYLES
   ========================================================================= */
const baseBtn: React.CSSProperties = {
  flex: 1,
  height: 28,
  fontSize: 12, fontWeight: 700, fontFamily: FG, letterSpacing: "0.02em",
  borderRadius: 4,
  cursor: "pointer",
  display: "inline-flex", alignItems: "center", justifyContent: "center",
};
const ghostBtn: React.CSSProperties = {
  ...baseBtn,
  border: `1px solid ${C.border}`,
  backgroundColor: "transparent",
  color: C.text,
};
const primaryBtn: React.CSSProperties = {
  ...baseBtn,
  border: `1px solid color-mix(in srgb, ${C.task} 60%, transparent)`,
  backgroundColor: `color-mix(in srgb, ${C.task} 18%, transparent)`,
  color: C.task,
};
const dangerBtn: React.CSSProperties = {
  ...baseBtn,
  border: `1px solid color-mix(in srgb, ${C.danger} 50%, transparent)`,
  backgroundColor: `color-mix(in srgb, ${C.danger} 12%, transparent)`,
  color: C.danger,
};

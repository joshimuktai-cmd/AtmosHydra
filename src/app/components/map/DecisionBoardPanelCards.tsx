/**
 * DecisionBoardPanelCards — Pure nested card-inside-card system
 * for the Decision Board detail panel.
 *
 * Design:
 *   Mission card → contains Threat cards (expandable)
 *     Threat card → contains Intel cards (expandable)
 *       Intel card → contains Trace cards (expandable)
 *         Trace card → contains 2-3 Observation cards (leaf)
 *
 * Special case — Task panel:
 *   Parent Mission card (with full state lifecycle) + separate Task card
 *
 * ALL levels are expanded by default so the operator sees the
 * full evidence chain at a glance. Each card is clickable to
 * collapse/expand.
 */

import React, { useState } from "react";
import {
  ChevronRight, ChevronDown, Layers, Target,
} from "lucide-react";
import {
  ENTITY_COLOR,
  getStateWord, stateColor,
  type BoardCardData,
} from "./DecisionBoardCard";
import type { BoardObjectType } from "./decision-board-data";
import {
  observations, traces, allIntelObjects, threats, missions, operationalTasks,
} from "../../data/mock-data";

const FG = "'Figtree', sans-serif";
const BORDER = "#EAECF0";

const TYPE_LABEL: Record<string, string> = {
  OBS: "Observation", TRC: "Trace", INT: "Intel",
  THR: "Threat", MSN: "Mission", TSK: "Task",
};

/* STATE_LIFECYCLE removed — horizontal timeline no longer shown in side panels */

/* ================================================================== */
/*  MOCK DATA ACCESSORS                                                */
/* ================================================================== */
const fObs = (id: string) => observations.find(o => o.id === id);
const fTrc = (id: string) => traces.find(t => t.id === id);
const fInt = (id: string) => (allIntelObjects as any[]).find((i: any) => (i.id || i.intel_id) === id);
const fThr = (id: string) => threats.find(t => t.id === id);
const fMsn = (id: string) => missions.find(m => m.id === id);

/* ================================================================== */
/*  P0 ROWS — 3 entity-specific rows per card                         */
/* ================================================================== */
interface RowData { label: string; value: string; valueColor?: string }

export function getP0Rows(type: string, id: string): RowData[] {
  switch (type) {
    case "OBS": {
      const o = fObs(id);
      const conf = o?.confidence != null ? `${Math.round((o.confidence as number) * 100)}%` : "\u2014";
      const src = o?.source_type || "\u2014";
      const loc = o?.location
        ? `${o.location.lat.toFixed(3)}\u00B0, ${o.location.lng.toFixed(3)}\u00B0${(o.location as any).alt ? ` \u2022 ${(o.location as any).alt}m` : ""}`
        : "\u2014";
      return [
        { label: "Confidence", value: conf },
        { label: "Source", value: src },
        { label: "Location", value: loc },
      ];
    }
    case "TRC": {
      const t = fTrc(id);
      const obs = t?.derived_from_obs || [];
      const obsStr = obs.length > 0
        ? `${obs.length} \u2022 ${obs.slice(0, 2).join(", ")}${obs.length > 2 ? "\u2026" : ""}`
        : "\u2014";
      const pts = t?.path_points?.length || 0;
      const dir = t?.path_points && t.path_points.length >= 2
        ? (() => { const f = t.path_points[0], l = t.path_points[t.path_points.length - 1]; const dy = l.lat - f.lat, dx = l.lng - f.lng; return dx > 0 && dy > 0 ? "NE" : dx < 0 && dy > 0 ? "NW" : dx > 0 ? "SE" : "SW"; })()
        : "\u2014";
      return [
        { label: "Observations", value: obsStr },
        { label: "Direction", value: dir },
        { label: "Path", value: `${pts} points` },
      ];
    }
    case "INT": {
      const i = fInt(id);
      const conf = i?.source_confidence != null ? `${Math.round(i.source_confidence * 100)}%` : "\u2014";
      const trCount = traces.filter(t => t.promoted_to_intel_id === id).length;
      const cls = i?.classification || "\u2014";
      return [
        { label: "Confidence", value: conf },
        { label: "Traces", value: `${trCount}` },
        { label: "Classification", value: cls, valueColor: cls === "Hostile" ? "#F04438" : undefined },
      ];
    }
    case "THR": {
      const t = fThr(id);
      const conf = t?.confidence_score != null ? `${Math.round(t.confidence_score * 100)}%` : "\u2014";
      const intels = (t as any)?.associated_intel_ids?.length || 0;
      const sevScore = t?.severity_score ?? 0;
      const sev = sevScore >= 80 ? "Critical" : sevScore >= 60 ? "High" : sevScore >= 40 ? "Medium" : "Low";
      return [
        { label: "Confidence", value: conf },
        { label: "Intels", value: `${intels}` },
        { label: "Criticality", value: sev, valueColor: sev === "Critical" ? "#F04438" : sev === "High" ? "#F59E0B" : undefined },
      ];
    }
    case "MSN": {
      const m = fMsn(id);
      const mType = m?.mission_type || (m as any)?.prdMissionType || "\u2014";
      const thrId = m?.linked_threat_id;
      const thrStr = thrId ? `1 \u2022 ${thrId}` : "\u2014";
      const tasks = operationalTasks.filter(t => t.linked_mission_id === id);
      return [
        { label: "Type", value: mType },
        { label: "Threats", value: thrStr },
        { label: "Tasks", value: tasks.length > 0 ? `${tasks.length}` : "\u2014" },
      ];
    }
    case "TSK": {
      const t = operationalTasks.find(tk => tk.id === id);
      const directive = (t as any)?.note || (t as any)?.directive || "\u2014";
      return [
        { label: "Directive", value: directive },
        { label: "Mission", value: t?.linked_mission_id || "\u2014" },
        { label: "Operator", value: t?.assignee || "\u2014" },
      ];
    }
    default:
      return [];
  }
}

/* LifecycleBar removed — horizontal timeline no longer shown in side panels */

/* ================================================================== */
/*  NESTED ENTITY CARD — recursive, collapsible, ALL levels clickable  */
/* ================================================================== */
export function NestedCard({ type, id, state, childCount, children, defaultOpen = true, depth = 0 }: {
  type: string; id: string; state: string;
  childCount: number;              /* explicit child count for reliable expand/collapse */
  children?: React.ReactNode;
  defaultOpen?: boolean;
  depth?: number;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const ec = ENTITY_COLOR[type] || "#6B7280";
  const stateWord = getStateWord(type, state);
  const sc = stateColor(stateWord);
  const rows = getP0Rows(type, id);
  const hasKids = childCount > 0;
  const P = 12;

  const toggleOpen = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (hasKids) setOpen(prev => !prev);
  };

  return (
    <div
      style={{
        borderRadius: 6,
        backgroundColor: depth === 0
          ? `color-mix(in srgb, ${ec} 2%, var(--card))`
          : "var(--card)",
        border: `1px solid ${BORDER}`,
        fontFamily: FG,
        transition: "border-color 200ms, box-shadow 200ms",
        cursor: hasKids ? "pointer" : "default",
      }}
      onClick={toggleOpen}
      onMouseEnter={e => {
        if (hasKids) {
          e.currentTarget.style.borderColor = `color-mix(in srgb, ${ec} 18%, ${BORDER})`;
          e.currentTarget.style.boxShadow = `0 2px 8px rgba(0,0,0,0.06)`;
        }
      }}
      onMouseLeave={e => {
        e.currentTarget.style.borderColor = BORDER;
        e.currentTarget.style.boxShadow = "none";
      }}
    >
      {/* ── HEADER: entity pill + state badge + chevron ── */}
      <div style={{
        padding: `${P}px ${P}px ${hasKids ? "8px" : `${P}px`}`,
        display: "flex", alignItems: "center", gap: 8,
      }}>
        {/* Entity pill: Type / ID */}
        <span style={{
          display: "inline-flex", alignItems: "center",
          padding: "4px 8px", borderRadius: 4,
          backgroundColor: `color-mix(in srgb, ${ec} 12%, transparent)`,
          border: `1px solid color-mix(in srgb, ${ec} 18%, transparent)`,
          fontFamily: FG, lineHeight: 1,
        }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: ec }}>
            {TYPE_LABEL[type] || type}
          </span>
          <span style={{ fontSize: 12, fontWeight: 600, color: ec, opacity: 0.4, margin: "0 4px" }}>/</span>
          <span style={{ fontSize: 12, fontWeight: 600, color: "var(--foreground)" }}>{id}</span>
        </span>

        <div style={{ flex: 1 }} />

        {/* State badge with blinking dot */}
        <span style={{
          display: "inline-flex", alignItems: "center", gap: 4,
          padding: "4px 8px", borderRadius: 4,
          backgroundColor: `color-mix(in srgb, ${sc} 8%, transparent)`,
          border: `1px solid color-mix(in srgb, ${sc} 18%, transparent)`,
          fontSize: 8, fontWeight: 600, color: sc,
          fontFamily: FG, lineHeight: 1,
        }}>
          <span
            className="status-dot-blink"
            style={{
              width: 5, height: 5, borderRadius: "50%",
              backgroundColor: sc, flexShrink: 0,
            }}
          />
          {stateWord}
        </span>

        {/* Chevron — only for cards with children */}
        {hasKids && (
          open
            ? <ChevronDown style={{ width: 14, height: 14, color: "var(--muted-foreground)", flexShrink: 0 }} />
            : <ChevronRight style={{ width: 14, height: 14, color: "var(--muted-foreground)", flexShrink: 0 }} />
        )}
      </div>

      {/* ── P0 ROWS ── */}
      <div style={{
        padding: `6px ${P}px ${open && hasKids ? "6px" : `${P}px`}`,
        display: "flex", flexDirection: "column",
        borderTop: `1px solid ${BORDER}`,
      }}>
        {rows.map(row => (
          <div key={row.label} style={{
            display: "flex", alignItems: "baseline", justifyContent: "space-between",
            padding: "4px 0", gap: 12,
          }}>
            <span style={{
              fontSize: 12, fontWeight: 500, color: "var(--muted-foreground)",
              fontFamily: FG, flexShrink: 0,
            }}>{row.label}</span>
            <span style={{
              fontSize: 12, fontWeight: 600,
              color: row.valueColor || "var(--foreground)",
              fontFamily: FG, textAlign: "right",
              overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" as const,
              minWidth: 0,
            }}>{row.value}</span>
          </div>
        ))}
      </div>

      {/* ── NESTED CHILDREN (collapsible) ── */}
      {open && hasKids && (
        <div
          onClick={e => e.stopPropagation()}   /* prevent child clicks from toggling parent */
          style={{
            padding: `6px ${P}px ${P}px`,
            borderTop: `1px solid ${BORDER}`,
            display: "flex", flexDirection: "column", gap: 8,
          }}
        >
          {children}
        </div>
      )}
    </div>
  );
}

/* ================================================================== */
/*  SECTION LABEL — divider between card groups inside a nest          */
/* ================================================================== */
export function NestLabel({ label, count, color }: { label: string; count: number; color: string }) {
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 8,
      padding: "8px 0 4px",
    }}>
      <div style={{
        width: 4, height: 4, borderRadius: "50%",
        backgroundColor: color, opacity: 0.5, flexShrink: 0,
      }} />
      <span style={{
        fontSize: 8, fontWeight: 700, fontFamily: FG,
        color: "var(--muted-foreground)",
        textTransform: "uppercase" as const, letterSpacing: "0.06em",
      }}>
        {label}
      </span>
      <span style={{
        fontSize: 8, fontWeight: 600, fontFamily: FG,
        color, opacity: 0.6,
      }}>
        {count}
      </span>
      <div style={{ flex: 1, height: 1, backgroundColor: BORDER, opacity: 0.6 }} />
    </div>
  );
}

/* ================================================================== */
/*  BUILDERS — resolve children for each entity type                   */
/*  Every Nest component computes its own childCount and passes it     */
/*  to NestedCard so expand/collapse detection is 100% reliable.       */
/* ================================================================== */

function ObservationNest({ id, depth }: { id: string; depth: number }) {
  const o = fObs(id);
  return (
    <NestedCard
      type="OBS" id={id}
      state={o?.state || "CREATED"}
      childCount={0}
      depth={depth}
    />
  );
}

function TraceNest({ id, depth }: { id: string; depth: number }) {
  const t = fTrc(id);
  const obsIds = t?.derived_from_obs || [];

  return (
    <NestedCard
      type="TRC" id={id}
      state={t?.state || "CREATED"}
      childCount={obsIds.length}
      depth={depth}
      defaultOpen={true}
    >
      {obsIds.length > 0 && (
        <>
          <NestLabel label="Observations" count={obsIds.length} color={ENTITY_COLOR.OBS} />
          {obsIds.map(oid => (
            <ObservationNest key={oid} id={oid} depth={depth + 1} />
          ))}
        </>
      )}
    </NestedCard>
  );
}

function IntelNest({ id, depth }: { id: string; depth: number }) {
  const traceIds = traces.filter(t => t.promoted_to_intel_id === id).map(t => t.id);

  /* Also find observations that belong to traces feeding this intel,
     even if the trace itself isn't in the traces array */
  const intel = fInt(id);

  return (
    <NestedCard
      type="INT" id={id}
      state={intel?.correlation_status || "CREATED"}
      childCount={traceIds.length}
      depth={depth}
      defaultOpen={true}
    >
      {traceIds.length > 0 && (
        <>
          <NestLabel label="Traces" count={traceIds.length} color={ENTITY_COLOR.TRC} />
          {traceIds.map(tid => (
            <TraceNest key={tid} id={tid} depth={depth + 1} />
          ))}
        </>
      )}
    </NestedCard>
  );
}

export function ThreatNest({ id, depth }: { id: string; depth: number }) {
  const t = fThr(id);
  const intelIds: string[] = (t as any)?.associated_intel_ids || [];

  return (
    <NestedCard
      type="THR" id={id}
      state={t?.lifecycle_state || (t as any)?.status || "DETECTED"}
      childCount={intelIds.length}
      depth={depth}
      defaultOpen={true}
    >
      {intelIds.length > 0 && (
        <>
          <NestLabel label="Intels" count={intelIds.length} color={ENTITY_COLOR.INT} />
          {intelIds.map((iid: string) => (
            <IntelNest key={iid} id={iid} depth={depth + 1} />
          ))}
        </>
      )}
    </NestedCard>
  );
}

/* ================================================================== */
/*  PRIMARY ENTITY CARD — the selected entity, rendered larger         */
/*  Shows: entity pill, state badge, lifecycle bar, P0 rows,           */
/*         then all nested children FULLY EXPANDED by default          */
/* ================================================================== */
function PrimaryEntityCard({ data }: {
  data: BoardCardData;
}) {
  const ec = ENTITY_COLOR[data.type] || "#6B7280";
  const stateWord = getStateWord(data.type, data.state);
  const sc = stateColor(stateWord);
  const rows = getP0Rows(data.type, data.id);
  const P = 16;

  const children = resolveChildren(data);

  return (
    <div style={{
      borderRadius: 8,
      backgroundColor: `color-mix(in srgb, ${ec} 2%, var(--card))`,
      border: `1px solid ${BORDER}`,
      boxShadow: `0 1px 4px rgba(0,0,0,0.04)`,
      fontFamily: FG,
    }}>
      {/* ── Color accent top ── */}
      <div style={{ height: 2, backgroundColor: ec, opacity: 0.3 }} />

      {/* ── HEADER: entity pill + state badge ── */}
      <div style={{
        padding: `${P}px ${P}px 10px`,
        display: "flex", alignItems: "center", gap: 8,
      }}>
        <span style={{
          display: "inline-flex", alignItems: "center",
          padding: "4px 12px", borderRadius: 4,
          backgroundColor: `color-mix(in srgb, ${ec} 12%, transparent)`,
          border: `1px solid color-mix(in srgb, ${ec} 18%, transparent)`,
          fontFamily: FG, lineHeight: 1,
        }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: ec }}>
            {TYPE_LABEL[data.type] || data.type}
          </span>
          <span style={{ fontSize: 12, fontWeight: 600, color: ec, opacity: 0.45, margin: "0 4px" }}>/</span>
          <span style={{ fontSize: 12, fontWeight: 600, color: "var(--foreground)" }}>{data.id}</span>
        </span>

        <div style={{ flex: 1 }} />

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

      {/* ── P0 ROWS ── */}
      <div style={{
        padding: `8px ${P}px`,
        display: "flex", flexDirection: "column",
        borderTop: `1px solid ${BORDER}`,
      }}>
        {rows.map(row => (
          <div key={row.label} style={{
            display: "flex", alignItems: "baseline", justifyContent: "space-between",
            padding: "4px 0", gap: 16,
          }}>
            <span style={{
              fontSize: 12, fontWeight: 500, color: "var(--muted-foreground)",
              fontFamily: FG, flexShrink: 0,
            }}>{row.label}</span>
            <span style={{
              fontSize: 12, fontWeight: 600,
              color: row.valueColor || "var(--foreground)",
              fontFamily: FG, textAlign: "right",
              overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" as const,
              minWidth: 0,
            }}>{row.value}</span>
          </div>
        ))}
      </div>

      {/* ── NESTED CHILDREN ── */}
      {children && (
        <div style={{
          padding: `8px ${P}px ${P}px`,
          borderTop: `1px solid ${BORDER}`,
          display: "flex", flexDirection: "column", gap: 8,
        }}>
          {children}
        </div>
      )}
    </div>
  );
}

/* ================================================================== */
/*  RESOLVE CHILDREN — build nested cards for the primary entity       */
/* ================================================================== */
function resolveChildren(data: BoardCardData): React.ReactNode {
  switch (data.type) {
    case "MSN": {
      const m = fMsn(data.id);
      const thrId = m?.linked_threat_id;
      if (!thrId) return null;
      return (
        <>
          <NestLabel label="Threats" count={1} color={ENTITY_COLOR.THR} />
          <ThreatNest id={thrId} depth={1} />
        </>
      );
    }
    case "THR": {
      const t = fThr(data.id);
      const intelIds: string[] = (t as any)?.associated_intel_ids || [];
      if (intelIds.length === 0) return null;
      return (
        <>
          <NestLabel label="Intels" count={intelIds.length} color={ENTITY_COLOR.INT} />
          {intelIds.map((iid: string) => (
            <IntelNest key={iid} id={iid} depth={1} />
          ))}
        </>
      );
    }
    case "INT": {
      const traceIds = traces.filter(t => t.promoted_to_intel_id === data.id).map(t => t.id);
      if (traceIds.length === 0) return null;
      return (
        <>
          <NestLabel label="Traces" count={traceIds.length} color={ENTITY_COLOR.TRC} />
          {traceIds.map(tid => (
            <TraceNest key={tid} id={tid} depth={1} />
          ))}
        </>
      );
    }
    case "TRC": {
      const t = fTrc(data.id);
      const obsIds = t?.derived_from_obs || [];
      if (obsIds.length === 0) return null;
      return (
        <>
          <NestLabel label="Observations" count={obsIds.length} color={ENTITY_COLOR.OBS} />
          {obsIds.map(oid => (
            <ObservationNest key={oid} id={oid} depth={1} />
          ))}
        </>
      );
    }
    case "OBS":
      return null;
    case "TSK":
      return null;
    default:
      return null;
  }
}

/* ================================================================== */
/*  PRIMARY CARD — main export for the detail panel                    */
/* ================================================================== */
export interface PrimaryCardProps {
  data: BoardCardData;
}

export function PrimaryCard({ data }: PrimaryCardProps) {
  if (data.type === "TSK") {
    return <TaskPrimaryLayout data={data} />;
  }
  return <PrimaryEntityCard data={data} />;
}

/* ================================================================== */
/*  TASK LAYOUT — Parent Mission + separate Task card                  */
/* ================================================================== */
function TaskPrimaryLayout({ data }: { data: BoardCardData }) {
  const task = operationalTasks.find(t => t.id === data.id);
  const parentMission = task?.linked_mission_id ? fMsn(task.linked_mission_id) : null;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {parentMission && (
        <>
          <div style={{
            display: "flex", alignItems: "center", gap: 8,
            padding: "0 4px",
          }}>
            <Layers style={{ width: 11, height: 11, color: "var(--muted-foreground)" }} />
            <span style={{
              fontSize: 8, fontWeight: 700, fontFamily: FG,
              color: "var(--muted-foreground)",
              textTransform: "uppercase" as const, letterSpacing: "0.06em",
            }}>
              Parent Mission
            </span>
          </div>
          <PrimaryEntityCard
            data={{
              id: parentMission.id,
              type: "MSN" as BoardObjectType,
              title: parentMission.name || parentMission.id,
              state: parentMission.strike_state || "PLANNED",
              summary: parentMission.rationale_summary || "",
            }}
          />
        </>
      )}

      <div style={{
        display: "flex", alignItems: "center", gap: 8,
        padding: "0 4px",
      }}>
        <Target style={{ width: 11, height: 11, color: ENTITY_COLOR.TSK }} />
        <span style={{
          fontSize: 8, fontWeight: 700, fontFamily: FG,
          color: ENTITY_COLOR.TSK,
          textTransform: "uppercase" as const, letterSpacing: "0.06em",
        }}>
          Current Task
        </span>
      </div>
      <PrimaryEntityCard data={data} />
    </div>
  );
}

/* ================================================================== */
/*  PANEL SECTION — horizontal divider with label (for Activity, etc.) */
/* ================================================================== */
export function PanelSection({ label, count, children }: {
  label: string; count?: number; children: React.ReactNode;
}) {
  return (
    <div style={{ marginTop: 4 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{
          fontSize: 8, fontWeight: 700, fontFamily: FG,
          color: "var(--muted-foreground)",
          textTransform: "uppercase" as const, letterSpacing: "0.06em",
          whiteSpace: "nowrap" as const,
        }}>{label}</span>
        {count !== undefined && count > 0 && (
          <span style={{
            fontSize: 8, fontWeight: 600, fontFamily: FG,
            padding: "0px 8px", borderRadius: 9999,
            backgroundColor: "var(--secondary)", border: "1px solid var(--border)",
          }}>{count}</span>
        )}
      </div>
      <div style={{ marginTop: 8, display: "flex", flexDirection: "column", gap: 8 }}>
        {children}
      </div>
    </div>
  );
}

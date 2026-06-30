/**
 * DecisionCardShowcasePage — Shows every entity type card in every state.
 * Useful as a design reference / component library view.
 * Route: /decision-cards
 */

import React, { useState, useEffect } from "react";
import { ActionCard, ENTITY_COLOR } from "../map/DecisionBoardCard";
import type { BoardCardData } from "../map/DecisionBoardCard";

const FG = "'Figtree', sans-serif";

/* ================================================================== */
/*  ALL STATES PER ENTITY TYPE                                         */
/* ================================================================== */
const ENTITY_STATES: {
  type: string;
  label: string;
  states: { raw: string; display: string }[];
}[] = [
  {
    type: "OBS", label: "Observations",
    states: [
      { raw: "CREATED", display: "New" },
      { raw: "QUEUED", display: "Queued" },
      { raw: "PROMOTED", display: "Linked" },
      { raw: "SPAM", display: "Invalid" },
      { raw: "ARCHIVED", display: "Archived" },
    ],
  },
  {
    type: "TRC", label: "Traces",
    states: [
      { raw: "CREATED", display: "Init" },
      { raw: "TRACKING", display: "Active" },
      { raw: "STALE", display: "Stale" },
      { raw: "PROMOTED", display: "Fused" },
      { raw: "DROPPED", display: "Dropped" },
      { raw: "ARCHIVED", display: "Archived" },
    ],
  },
  {
    type: "INT", label: "Intel",
    states: [
      { raw: "CREATED", display: "New" },
      { raw: "AWAITING_CORRELATION", display: "Analyzing" },
      { raw: "CORRELATED", display: "Classified" },
      { raw: "MONITORING", display: "Monitor" },
      { raw: "ATTACHED_TO_THREAT", display: "Elevated" },
      { raw: "FLAGGED_INVALID", display: "Dismissed" },
      { raw: "ARCHIVED", display: "Archived" },
    ],
  },
  {
    type: "THR", label: "Threats",
    states: [
      { raw: "DETECTED", display: "Detected" },
      { raw: "HIGH_CONFIDENCE_THREAT", display: "Engaging" },
      { raw: "UNDER_ENGAGEMENT", display: "Engaging" },
      { raw: "DISRUPTED", display: "Disrupted" },
      { raw: "NEUTRALIZED", display: "Neutralized" },
      { raw: "ESCAPED", display: "Escaped" },
      { raw: "CLOSED", display: "Archived" },
    ],
  },
  {
    type: "MSN", label: "Missions",
    states: [
      { raw: "PLANNED", display: "Draft" },
      { raw: "EVALUATED", display: "Evaluated" },
      { raw: "QUEUED", display: "Approved" },
      { raw: "DISPATCHED", display: "Declared" },
      { raw: "ACTIVE", display: "Active" },
      { raw: "COMPLETED", display: "Completed" },
      { raw: "ABORTED", display: "Aborted" },
      { raw: "ARCHIVED", display: "Archived" },
    ],
  },
  {
    type: "TSK", label: "Tasks",
    states: [
      { raw: "DISPATCHED", display: "Dispatched" },
      { raw: "PENDING_ACCEPTANCE", display: "Pending" },
      { raw: "ACCEPTED", display: "Accepted" },
      { raw: "IN_PROGRESS", display: "Active" },
      { raw: "COMPLETED", display: "Completed" },
      { raw: "INTERRUPTED", display: "Interrupted" },
      { raw: "EXPIRED", display: "Expired" },
    ],
  },
];

/* ================================================================== */
/*  MOCK DATA GENERATORS                                               */
/* ================================================================== */
function mockObs(state: string, idx: number): BoardCardData {
  return {
    id: `OBS_${100 + idx}`, type: "OBS", title: `OBS_${100 + idx}`,
    state,
    summary: "Radar contact detected in sector",
    sourceType: "RADAR",
    confidence: 72,
    location: "24.621\u00B0N, 75.834\u00B0E",
    areaName: "Sector Bravo",
    altitude: 120,
    timerSec: state === "CREATED" || state === "QUEUED" ? 90 : undefined,
    timerLabel: "AI proceeds in",
  };
}

function mockTrace(state: string, idx: number): BoardCardData {
  return {
    id: `TRC_${200 + idx}`, type: "TRC", title: `TRC_${200 + idx}`,
    state,
    summary: "Derived from OBS_101, OBS_102",
    linkedCount: 2,
    upstreamIds: ["OBS_101", "OBS_102"],
    traceDirection: "NE",
    traceMovement: "Inbound",
    traceSpeed: 14,
    traceAltitude: 85,
    confidence: 68,
    timerSec: state === "CREATED" || state === "TRACKING" ? 120 : undefined,
    timerLabel: "AI proceeds in",
  };
}

function mockIntel(state: string, idx: number): BoardCardData {
  const cls = state === "CORRELATED" || state === "ATTACHED_TO_THREAT" ? "Hostile"
    : state === "FLAGGED_INVALID" ? "Rejected"
    : "Unclassified";
  return {
    id: `INT_${300 + idx}`, type: "INT", title: `INT_${300 + idx}`,
    state,
    summary: "Fused intel object",
    sourceType: "MULTI_INT",
    classification: cls,
    confidence: 88,
    linkedCount: 1,
    upstreamIds: ["TRC_201"],
    timerSec: state === "CREATED" || state === "AWAITING_CORRELATION" ? 150 : undefined,
    timerLabel: "AI proceeds in",
  };
}

function mockThreat(state: string, idx: number): BoardCardData {
  return {
    id: `T_${400 + idx}`, type: "THR", title: `T_${400 + idx}`,
    state,
    summary: "Hostile UAS swarm",
    severity: state === "HIGH_CONFIDENCE_THREAT" || state === "UNDER_ENGAGEMENT" ? "Critical" : "High",
    classification: "Hostile",
    confidence: 91,
    location: "24.588\u00B0N, 75.901\u00B0E",
    linkedCount: 2,
    upstreamIds: ["INT_301", "INT_302"],
    linkedItems: [{ id: "INT_301", label: "Intel" }, { id: "INT_302", label: "Intel" }],
    timerSec: state === "DETECTED" || state === "HIGH_CONFIDENCE_THREAT" ? 180 : undefined,
    timerLabel: "AI proceeds in",
  };
}

function mockMission(state: string, idx: number): BoardCardData {
  return {
    id: `M_${500 + idx}`, type: "MSN", title: `M_${500 + idx}`,
    state,
    summary: `Strike Alpha \u00B7 Counter-UAS`,
    missionType: "Counter-UAS",
    linkedItems: [
      { id: "T_401", label: "Threat" },
      { id: "CD_JAMMER_01", label: "Asset" },
    ],
    taskCount: state === "ACTIVE" ? "1/3" : state === "COMPLETED" ? "3/3" : "0/3",
    timerSec: state === "PLANNED" || state === "QUEUED" || state === "DISPATCHED" ? 200 : state === "ACTIVE" ? 300 : undefined,
    timerLabel: state === "ACTIVE" ? "Elapsed" : "Abort window",
  };
}

function mockTask(state: string, idx: number): BoardCardData {
  return {
    id: `TSK_${600 + idx}`, type: "TSK", title: `TSK_${600 + idx}`,
    state,
    summary: "RF engagement directive",
    taskType: "CUAS",
    directive: "RF Engagement",
    assignee: "Op. Rajan Kumar",
    assetName: "Jammer Alpha",
    linkedItems: [{ id: "M_501", label: "Mission" }],
    timerSec: state === "DISPATCHED" || state === "PENDING_ACCEPTANCE" || state === "IN_PROGRESS" ? 160 : undefined,
    timerLabel: "Expiry in",
  };
}

const MOCK_GENERATORS: Record<string, (state: string, idx: number) => BoardCardData> = {
  OBS: mockObs, TRC: mockTrace, INT: mockIntel,
  THR: mockThreat, MSN: mockMission, TSK: mockTask,
};

/* ================================================================== */
/*  PAGE COMPONENT                                                     */
/* ================================================================== */
export function DecisionCardShowcasePage() {
  const [elapsed, setElapsed] = useState(0);
  const [activeType, setActiveType] = useState<string | null>(null);

  useEffect(() => {
    const iv = setInterval(() => setElapsed(e => e + 1), 1000);
    return () => clearInterval(iv);
  }, []);

  const visibleGroups = activeType
    ? ENTITY_STATES.filter(g => g.type === activeType)
    : ENTITY_STATES;

  return (
    <div style={{
      height: "100%", overflow: "auto", scrollbarWidth: "thin" as const,
      backgroundColor: "var(--background)", fontFamily: FG,
    }}>
      {/* ── Header ── */}
      <div style={{
        padding: "24px 32px 16px",
        borderBottom: "1px solid var(--border)",
        backgroundColor: "var(--card)",
        position: "sticky", top: 0, zIndex: 10,
      }}>
        <h1 style={{
          fontSize: 16, fontWeight: 700, color: "var(--foreground)",
          fontFamily: FG, margin: 0,
        }}>Decision Card Reference</h1>
        <p style={{
          fontSize: 12, color: "var(--muted-foreground)", fontFamily: FG,
          margin: "4px 0 16px",
        }}>Every entity type in every lifecycle state</p>

        {/* Type filter pills */}
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button
            onClick={() => setActiveType(null)}
            style={{
              padding: "4px 12px", borderRadius: 4, fontSize: 12, fontWeight: 600,
              fontFamily: FG, cursor: "pointer", transition: "all 120ms",
              border: !activeType ? "1.5px solid var(--foreground)" : "1.5px solid var(--border)",
              backgroundColor: !activeType ? "var(--secondary)" : "transparent",
              color: !activeType ? "var(--foreground)" : "var(--muted-foreground)",
            }}
          >All</button>
          {ENTITY_STATES.map(g => {
            const isActive = activeType === g.type;
            const color = ENTITY_COLOR[g.type];
            return (
              <button
                key={g.type}
                onClick={() => setActiveType(isActive ? null : g.type)}
                style={{
                  padding: "4px 12px", borderRadius: 4, fontSize: 12, fontWeight: 600,
                  fontFamily: FG, cursor: "pointer", transition: "all 120ms",
                  border: isActive ? `1.5px solid ${color}` : "1.5px solid var(--border)",
                  backgroundColor: isActive ? `color-mix(in srgb, ${color} 8%, transparent)` : "transparent",
                  color: isActive ? color : "var(--muted-foreground)",
                }}
              >{g.label}</button>
            );
          })}
        </div>
      </div>

      {/* ── Card grid per entity type ── */}
      <div style={{ padding: "24px 32px 48px" }}>
        {visibleGroups.map(group => {
          const color = ENTITY_COLOR[group.type];
          const gen = MOCK_GENERATORS[group.type];
          return (
            <div key={group.type} style={{ marginBottom: 36 }}>
              {/* Section title */}
              <div style={{
                display: "flex", alignItems: "center", gap: 12,
                marginBottom: 16,
              }}>
                <span style={{
                  fontSize: 12, fontWeight: 700, fontFamily: FG,
                  color, letterSpacing: "0.03em",
                }}>{group.label}</span>
                <span style={{
                  fontSize: 12, fontWeight: 600, fontFamily: FG,
                  color: "var(--muted-foreground)",
                }}>{group.states.length} states</span>
                <div style={{ flex: 1, height: 1, backgroundColor: "var(--border)" }} />
              </div>

              {/* Cards grid */}
              <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(310px, 1fr))",
                gap: 16,
              }}>
                {group.states.map((s, i) => (
                  <div key={s.raw}>
                    {/* State label above card */}
                    <div style={{
                      fontSize: 12, fontWeight: 600, fontFamily: FG,
                      color: "var(--muted-foreground)",
                      letterSpacing: "0.05em",
                      textTransform: "uppercase" as const,
                      marginBottom: 8,
                      padding: "0 4px",
                    }}>{s.raw} {"\u2192"} {s.display}</div>
                    <ActionCard
                      data={gen(s.raw, i)}
                      onHighlight={() => {}}
                      onViewDetails={() => {}}
                      onAction={() => {}}
                      elapsed={elapsed}
                    />
                  </div>
                ))}
              </div>
            </div>
          );
        })}

        {/* ══════════════════════════════════════════════════════════ */}
        {/*  MINIMAL CARDS — no CTA, no timer, no state badge         */}
        {/* ══════════════════════════════════════════════════════════ */}
        <div style={{ marginTop: 48, borderTop: "1px solid var(--border)", paddingTop: 24 }}>
          <h2 style={{ fontSize: 16, fontWeight: 700, color: "var(--foreground)", fontFamily: FG, margin: "0 0 4px" }}>
            Minimal Cards
          </h2>
          <p style={{ fontSize: 12, color: "var(--muted-foreground)", fontFamily: FG, margin: "0 0 20px" }}>
            Entity pill + KV rows only — no CTA, no timer, no state badge
          </p>

          {visibleGroups.map(group => {
            const color = ENTITY_COLOR[group.type];
            const gen = MOCK_GENERATORS[group.type];
            return (
              <div key={`min-${group.type}`} style={{ marginBottom: 36 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
                  <span style={{ fontSize: 12, fontWeight: 700, fontFamily: FG, color, letterSpacing: "0.03em" }}>{group.label}</span>
                  <span style={{ fontSize: 12, fontWeight: 600, fontFamily: FG, color: "var(--muted-foreground)" }}>minimal</span>
                  <div style={{ flex: 1, height: 1, backgroundColor: "var(--border)" }} />
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(310px, 1fr))", gap: 16 }}>
                  {group.states.map((s, i) => {
                    const d = gen(s.raw, i);
                    const ec = ENTITY_COLOR[d.type] || "#6B7280";
                    const rows = getMinimalRows(d);
                    return (
                      <div key={`min-${s.raw}`}>
                        <div style={{ fontSize: 8, fontWeight: 600, fontFamily: FG, color: "var(--muted-foreground)", letterSpacing: "0.05em", textTransform: "uppercase" as const, marginBottom: 8 }}>
                          {s.raw}
                        </div>
                        <div style={{
                          width: 336, borderRadius: 4,
                          backgroundColor: "var(--card)",
                          border: "1px solid #EAECF0",
                          boxShadow: "0 1px 3px rgba(0,0,0,0.04), 0 0 0 0.5px rgba(0,0,0,0.03)",
                          overflow: "hidden", fontFamily: FG,
                        }}>
                          {/* Header: entity pill — 16px padding */}
                          <div style={{ padding: "12px 16px 12px", display: "flex", alignItems: "center" }}>
                            <span style={{
                              display: "inline-flex", alignItems: "center",
                              padding: "4px 12px", borderRadius: 4,
                              backgroundColor: `color-mix(in srgb, ${ec} 12%, transparent)`,
                              border: `1px solid color-mix(in srgb, ${ec} 18%, transparent)`,
                              fontFamily: FG, lineHeight: 1,
                            }}>
                              <span style={{ fontSize: 12, fontWeight: 700, color: ec }}>{TYPE_LABELS[d.type] || d.type}</span>
                              <span style={{ fontSize: 12, fontWeight: 600, color: ec, opacity: 0.45, margin: "0 4px" }}>/</span>
                              <span style={{ fontSize: 12, fontWeight: 600, color: "var(--foreground)" }}>{d.id}</span>
                            </span>
                          </div>
                          {/* KV rows — 16px horizontal padding, 6px vertical per row */}
                          <div style={{ padding: "8px 16px 12px", borderTop: "1px solid #EAECF0" }}>
                            {rows.map(row => (
                              <div key={row.label} style={{
                                display: "flex", alignItems: "baseline", justifyContent: "space-between",
                                padding: "8px 0", gap: 16,
                              }}>
                                <span style={{ fontSize: 12, fontWeight: 500, color: "var(--muted-foreground)", fontFamily: FG, flexShrink: 0 }}>{row.label}</span>
                                <span style={{ fontSize: 12, fontWeight: 600, color: "var(--foreground)", fontFamily: FG, textAlign: "right", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", minWidth: 0 }}>{row.value}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
        {/* ══════════════════════════════════════════════════════════ */}
        {/*  MISSION HIERARCHY — full tree with 2 intel, 2 obs each  */}
        {/* ══════════════════════════════════════════════════════════ */}
        <div style={{ marginTop: 48, borderTop: "1px solid var(--border)", paddingTop: 24 }}>
          <h2 style={{ fontSize: 16, fontWeight: 700, color: "var(--foreground)", fontFamily: FG, margin: "0 0 4px" }}>
            Mission Hierarchy
          </h2>
          <p style={{ fontSize: 12, color: "var(--muted-foreground)", fontFamily: FG, margin: "0 0 20px" }}>
            Mission → Threat → 2 Intel → 2 Observations each — full kill chain tree
          </p>
          <MissionHierarchyTree />
        </div>
      </div>
    </div>
  );
}

/* ================================================================== */
/*  MISSION HIERARCHY TREE — hardcoded demo                            */
/* ================================================================== */

interface TreeNode {
  type: string;
  id: string;
  rows: { label: string; value: string }[];
  children?: TreeNode[];
}

const HIERARCHY: TreeNode = {
  type: "MSN", id: "M_1001",
  rows: [{ label: "Type", value: "Counter-UAS" }, { label: "Threats", value: "1 · T_2318" }, { label: "Tasks", value: "2/3" }],
  children: [
    {
      type: "THR", id: "T_2318",
      rows: [{ label: "Classification", value: "Hostile" }, { label: "Confidence", value: "95%" }, { label: "Severity", value: "Critical" }],
      children: [
        {
          type: "INT", id: "INT_013",
          rows: [{ label: "Source", value: "RADAR" }, { label: "Confidence", value: "94%" }, { label: "Classification", value: "Hostile" }],
          children: [
            { type: "OBS", id: "OBS_101", rows: [{ label: "Source", value: "RADAR" }, { label: "Confidence", value: "91%" }, { label: "Location", value: "Sector Alpha · 180m" }] },
            { type: "OBS", id: "OBS_102", rows: [{ label: "Source", value: "OPTICAL" }, { label: "Confidence", value: "87%" }, { label: "Location", value: "Sector Alpha · 175m" }] },
          ],
        },
        {
          type: "INT", id: "INT_003",
          rows: [{ label: "Source", value: "SITREP" }, { label: "Confidence", value: "91%" }, { label: "Classification", value: "Hostile" }],
          children: [
            { type: "OBS", id: "OBS_111", rows: [{ label: "Source", value: "SITREP" }, { label: "Confidence", value: "88%" }, { label: "Location", value: "Sector Bravo · 120m" }] },
            { type: "OBS", id: "OBS_112", rows: [{ label: "Source", value: "ACOUSTIC" }, { label: "Confidence", value: "72%" }, { label: "Location", value: "Sector Bravo · 110m" }] },
          ],
        },
      ],
    },
  ],
};

const TREE_TYPE_LABELS: Record<string, string> = {
  OBS: "Observation", TRC: "Trace", INT: "Intel", THR: "Threat", MSN: "Mission", TSK: "Task",
};
const TREE_STEP = 28;
const TREE_BORDER = "#EAECF0";

function MissionHierarchyTree() {
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  const toggle = (key: string) => setCollapsed(prev => {
    const n = new Set(prev);
    if (n.has(key)) n.delete(key); else n.add(key);
    return n;
  });

  const renderNode = (node: TreeNode, depth: number, isLast: boolean): React.ReactNode => {
    const ec = ENTITY_COLOR[node.type] || "#6B7280";
    const key = `${node.type}-${node.id}`;
    const isOpen = !collapsed.has(key);
    const hasKids = (node.children?.length || 0) > 0;

    return (
      <div key={key}>
        {/* This node */}
        <div style={{ position: "relative" }}>

          {/* Vertical line from parent */}
          {depth > 0 && (
            <div style={{
              position: "absolute",
              left: depth * TREE_STEP - 10,
              top: 0, width: 1.5, height: 18,
              backgroundColor: TREE_BORDER,
            }} />
          )}

          {/* +/- toggle */}
          {depth > 0 && (
            <button
              onClick={() => hasKids && toggle(key)}
              style={{
                position: "absolute",
                left: depth * TREE_STEP - 18,
                top: 14,
                width: 18, height: 18, borderRadius: "50%",
                backgroundColor: "var(--card)",
                border: `1.5px solid ${TREE_BORDER}`,
                display: "flex", alignItems: "center", justifyContent: "center",
                cursor: hasKids ? "pointer" : "default",
                zIndex: 2, padding: 0,
                fontSize: 12, fontWeight: 700, fontFamily: FG,
                color: "#98A2B3", lineHeight: 1,
              }}
            >
              {hasKids ? (isOpen ? "\u2212" : "+") : "\u2022"}
            </button>
          )}

          {/* Horizontal connector */}
          {depth > 0 && (
            <div style={{
              position: "absolute",
              left: depth * TREE_STEP,
              top: 22, width: 12,
              height: 1.5, backgroundColor: TREE_BORDER,
            }} />
          )}

          {/* Card */}
          <div style={{ marginLeft: depth > 0 ? depth * TREE_STEP + 12 : 0, paddingTop: depth > 0 ? 6 : 0, paddingBottom: 8 }}>
            <div style={{
              width: 336, borderRadius: 4,
              backgroundColor: "var(--card)",
              border: `1px solid ${TREE_BORDER}`,
              boxShadow: "0 1px 3px rgba(0,0,0,0.04), 0 0 0 0.5px rgba(0,0,0,0.03)",
              fontFamily: FG, overflow: "hidden",
            }}>
              <div style={{ padding: "12px 16px 12px", display: "flex", alignItems: "center" }}>
                <span style={{
                  display: "inline-flex", alignItems: "center",
                  padding: "4px 12px", borderRadius: 4,
                  backgroundColor: `color-mix(in srgb, ${ec} 12%, transparent)`,
                  border: `1px solid color-mix(in srgb, ${ec} 18%, transparent)`,
                  fontSize: 12, fontWeight: 700, color: ec, fontFamily: FG, lineHeight: 1,
                }}>
                  {TREE_TYPE_LABELS[node.type] || node.type}
                  <span style={{ opacity: 0.45, margin: "0 4px" }}>/</span>
                  <span style={{ color: "var(--foreground)" }}>{node.id}</span>
                </span>
                {depth === 0 && hasKids && (
                  <button onClick={() => toggle(key)} style={{
                    marginLeft: "auto", border: "none", background: "none",
                    cursor: "pointer", fontSize: 12, color: "var(--muted-foreground)",
                  }}>{isOpen ? "▾" : "▸"}</button>
                )}
              </div>
              <div style={{ padding: "8px 16px 12px", borderTop: `1px solid ${TREE_BORDER}` }}>
                {node.rows.map(r => (
                  <div key={r.label} style={{
                    display: "flex", alignItems: "baseline", justifyContent: "space-between",
                    padding: "8px 0", gap: 16,
                  }}>
                    <span style={{ fontSize: 12, fontWeight: 500, color: "var(--muted-foreground)", fontFamily: FG, flexShrink: 0 }}>{r.label}</span>
                    <span style={{ fontSize: 12, fontWeight: 600, color: "var(--foreground)", fontFamily: FG, textAlign: "right" }}>{r.value}</span>
                  </div>
                ))}
              </div>
              {depth === 0 && (
                <div style={{ padding: "8px 16px 12px", borderTop: `1px solid ${TREE_BORDER}`, display: "flex", gap: 8 }}>
                  <button style={{ padding: "4px 12px", borderRadius: 4, border: `1px solid ${TREE_BORDER}`, backgroundColor: "transparent", fontSize: 12, fontWeight: 500, fontFamily: FG, color: "var(--foreground)", cursor: "pointer" }}>Discard</button>
                  <button style={{ padding: "4px 12px", borderRadius: 4, border: `1px solid ${TREE_BORDER}`, backgroundColor: "transparent", fontSize: 12, fontWeight: 500, fontFamily: FG, color: "var(--foreground)", cursor: "pointer" }}>Review</button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Children */}
        {isOpen && hasKids && (
          <div style={{ position: "relative" }}>
            {/* Vertical trunk for children */}
            <div style={{
              position: "absolute",
              left: (depth + 1) * TREE_STEP + 18,
              top: 0, width: 1.5,
              bottom: 20,
              backgroundColor: TREE_BORDER,
            }} />
            {node.children!.map((child, ci) => renderNode(child, depth + 1, ci === node.children!.length - 1))}
          </div>
        )}
      </div>
    );
  };

  return <div>{renderNode(HIERARCHY, 0, true)}</div>;
}

/* Type labels for minimal cards */
const TYPE_LABELS: Record<string, string> = {
  OBS: "Observation", TRC: "Trace", INT: "Intel",
  THR: "Threat", MSN: "Mission", TSK: "Task",
};

/* Get KV rows for minimal card (reuses same logic as ActionCard) */
function getMinimalRows(data: BoardCardData): { label: string; value: string }[] {
  switch (data.type) {
    case "OBS": return [
      { label: "Confidence", value: data.confidence !== undefined ? `${data.confidence}%` : "N/A" },
      { label: "Source", value: data.sourceType || "Unknown" },
      { label: "Location", value: data.areaName ? `${data.areaName}${data.altitude ? ` \u2022 ${data.altitude} m` : ""}` : "Unknown" },
    ];
    case "TRC": return [
      { label: "Confidence", value: data.confidence !== undefined ? `${data.confidence}%` : "N/A" },
      { label: "Observations", value: data.upstreamIds?.length ? `${data.upstreamIds.length} \u2022 ${data.upstreamIds.slice(0, 2).join(", ")}` : "None" },
      { label: "Trace", value: data.traceDirection ? `${data.traceDirection} \u2022 ${data.traceMovement || ""} \u2022 ${data.traceSpeed || 0} m/s` : "Unknown" },
    ];
    case "INT": return [
      { label: "Confidence", value: data.confidence !== undefined ? `${data.confidence}%` : "N/A" },
      { label: "Traces", value: data.upstreamIds?.length ? `${data.upstreamIds.length} \u2022 ${data.upstreamIds[0]}` : "1" },
      { label: "Classification", value: data.classification || "Unclassified" },
    ];
    case "THR": return [
      { label: "Confidence", value: data.confidence !== undefined ? `${data.confidence}%` : "N/A" },
      { label: "Intels", value: data.linkedItems?.length ? `${data.linkedItems.length} \u2022 ${data.linkedItems[0].id}` : "None" },
      { label: "Criticality", value: data.severity || "Medium" },
    ];
    case "MSN": return [
      { label: "Type", value: data.missionType || "Counter-UAS" },
      { label: "Threats", value: data.linkedItems?.filter(li => li.label === "Threat").length ? `1 \u2022 ${data.linkedItems.find(li => li.label === "Threat")?.id}` : "None" },
      { label: "Tasks", value: data.taskCount || "0/3" },
    ];
    case "TSK": return [
      { label: "Directive", value: data.directive || data.summary || "RF Engagement" },
      { label: "Mission", value: data.linkedItems?.find(li => li.label === "Mission")?.id || "M_501" },
      { label: "Operator", value: [data.assignee, data.assetName].filter(Boolean).join(" \u2022 ") || "Unassigned" },
    ];
    default: return [];
  }
}

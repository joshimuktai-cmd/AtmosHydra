/**
 * FocusModeDetailPanel — Right-side panel (356px) showing detail for
 * the selected Focus Mode timeline node, plus engagement event log.
 */

import React from "react";
import {
  X, Radio, AlertTriangle, Sparkles, Target,
  ArrowUpFromLine, Zap, Shield, FileText,
  ExternalLink, Clock, User,
} from "lucide-react";
import { StatusBadge } from "../shared/StatusBadge";
import type { FocusModeData, FocusNode, FocusNodeType } from "./useFocusMode";
import type { BadgeColorFamily } from "../shared/StatusBadge";
import { operationalTimelineEvents } from "../../data/mock-data";

const FG = "'Figtree', sans-serif";

/* ================================================================== */
/*  Props                                                              */
/* ================================================================== */
export interface FocusModeDetailPanelProps {
  data: FocusModeData;
  selectedNode: FocusNodeType | null;
  onClose: () => void;
  onOpenDrawer: (type: string, id: string) => void;
}

/* ================================================================== */
/*  Node icons                                                         */
/* ================================================================== */
const NODE_ICONS: Record<FocusNodeType, React.ElementType> = {
  "detected": Radio,
  "classified": AlertTriangle,
  "ai-recommendation": Sparkles,
  "mission-created": Target,
  "dispatched": ArrowUpFromLine,
  "engaged": Zap,
  "outcome": Shield,
  "aar-filed": FileText,
};

/* ================================================================== */
/*  Phase → color map (for event log)                                  */
/* ================================================================== */
function eventTypeToPhase(eventType: string): { label: string; color: string } {
  if (eventType.startsWith("INTEL")) return { label: "Intel", color: "var(--chart-amber)" };
  if (eventType.startsWith("THREAT")) return { label: "Threat", color: "var(--chart-red)" };
  if (eventType.startsWith("MISSION")) return { label: "Mission", color: "var(--chart-indigo)" };
  if (eventType.startsWith("ASSET")) return { label: "Asset", color: "var(--chart-cyan)" };
  if (eventType.startsWith("DRONE") || eventType.startsWith("SWARM")) return { label: "Engagement", color: "var(--chart-violet)" };
  if (eventType.startsWith("AAR")) return { label: "AAR", color: "var(--chart-green)" };
  if (eventType.startsWith("COMMS")) return { label: "Comms", color: "var(--chart-slate)" };
  return { label: "System", color: "var(--muted-foreground)" };
}

function formatTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

function formatTimeFull(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
    + " · "
    + d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
}

/* ================================================================== */
/*  Component                                                          */
/* ================================================================== */
export function FocusModeDetailPanel({
  data,
  selectedNode,
  onClose,
  onOpenDrawer,
}: FocusModeDetailPanelProps) {
  const { threat, nodes, linkedMission, linkedAAR } = data;

  // Get the selected node data
  const node = selectedNode ? nodes.find((n) => n.type === selectedNode) : null;
  const Icon = node ? NODE_ICONS[node.type] : Radio;

  // Collect all related timeline events for this threat
  const threatEvents = operationalTimelineEvents.filter(
    (e) =>
      e.linked_entity_id === threat.id ||
      (linkedMission && e.linked_entity_id === linkedMission.id) ||
      (linkedMission && e.linked_entity_id === linkedMission.id)
  );
  // Also include neutralization events that mention the threat
  const allEvents = [
    ...threatEvents,
    ...operationalTimelineEvents.filter(
      (e) =>
        e.summary.includes(threat.id) &&
        !threatEvents.some((te) => te.event_id === e.event_id)
    ),
  ].sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

  return (
    <div
      className="flex flex-col h-full"
      style={{
        width: 360,
        fontFamily: FG,
        borderLeft: "1px solid var(--border)",
        backgroundColor: "var(--card)",
      }}
    >
      {/* Header */}
      <div
        className="flex items-center shrink-0"
        style={{
          padding: "var(--space-3) var(--space-4)",
          borderBottom: "1px solid var(--border)",
          gap: "var(--space-3)",
        }}
      >
        <div
          style={{
            width: 28,
            height: 28,
            borderRadius: "var(--radius)",
            backgroundColor: "var(--secondary)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <Target style={{ width: 14, height: 14, color: "var(--foreground)" }} />
        </div>
        <div className="flex-1" style={{ minWidth: 0 }}>
          <div style={{ fontSize: "var(--text-sm)", fontWeight: 600, color: "var(--foreground)" }}>
            {threat.id}
          </div>
          <div style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)" }}>
            {threat.classification} {threat.isSwarm ? `· Swarm (${threat.swarmCount ?? "?"})` : ""} · {threat.priorityTier}
          </div>
        </div>
        <button
          onClick={onClose}
          style={{
            width: 28,
            height: 28,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            border: "1px solid var(--border)",
            backgroundColor: "var(--card)",
            cursor: "pointer",
            borderRadius: "var(--radius)",
          }}
        >
          <X style={{ width: 14, height: 14, color: "var(--muted-foreground)" }} />
        </button>
      </div>

      {/* Scrollable body */}
      <div
        className="flex-1 overflow-y-auto"
        style={{ padding: "var(--space-4)", display: "flex", flexDirection: "column", gap: "var(--space-4)" }}
      >
        {/* Selected node detail */}
        {node && (
          <div
            style={{
              padding: "var(--space-3)",
              borderRadius: "var(--radius)",
              border: "1px solid var(--border)",
              backgroundColor: "var(--card)",
              display: "flex",
              flexDirection: "column",
              gap: "var(--space-2)",
            }}
          >
            <div className="flex items-center" style={{ gap: "var(--space-2)" }}>
              <div
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: "50%",
                  backgroundColor: node.status === "completed"
                    ? "color-mix(in srgb, var(--chart-green) 12%, var(--card))"
                    : node.status === "active"
                    ? "color-mix(in srgb, var(--chart-amber) 12%, var(--card))"
                    : "var(--secondary)",
                  border: node.status === "completed"
                    ? "2px solid var(--chart-green)"
                    : node.status === "active"
                    ? "2px solid var(--chart-amber)"
                    : "2px dashed var(--border)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <Icon style={{ width: 10, height: 10, color: node.status === "completed" ? "var(--chart-green)" : node.status === "active" ? "var(--chart-amber)" : "var(--muted-foreground)" }} />
              </div>
              <span style={{ fontSize: "var(--text-xs)", fontWeight: 600, color: "var(--foreground)", flex: 1 }}>
                {node.label}
              </span>
              <StatusBadge
                label={node.status === "completed" ? "Done" : node.status === "active" ? "Active" : "Pending"}
                color={node.status === "completed" ? "success" : node.status === "active" ? "warning" : "gray"}
              />
            </div>

            {/* Node-specific KV pairs */}
            <NodeDetail node={node} />

            {/* Drawer link */}
            {node.entityId && node.status !== "pending" && (
              <DrawerLink node={node} onOpenDrawer={onOpenDrawer} />
            )}
          </div>
        )}

        {/* Linked entities */}
        {(linkedMission || linkedAAR) && (
          <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
            <span style={{ fontSize: "var(--text-2xs)", fontWeight: 600, color: "var(--muted-foreground)", textTransform: "uppercase", letterSpacing: "0.04em" }}>
              Linked Entities
            </span>
            {linkedMission && (
              <EntityCard
                icon={<Target style={{ width: 12, height: 12, color: "var(--chart-indigo)" }} />}
                label={linkedMission.name}
                sublabel={`${linkedMission.id} · ${linkedMission.status}`}
                onClick={() => onOpenDrawer("mission-detail", linkedMission.id)}
              />
            )}
            {linkedAAR && (
              <EntityCard
                icon={<FileText style={{ width: 12, height: 12, color: "var(--chart-green)" }} />}
                label={`AAR ${linkedAAR.id}`}
                sublabel={`${linkedAAR.status} · ${linkedAAR.missionName}`}
                onClick={() => onOpenDrawer("aar-detail", linkedAAR.id)}
              />
            )}
          </div>
        )}

        {/* Engagement event log */}
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
          <span style={{ fontSize: "var(--text-2xs)", fontWeight: 600, color: "var(--muted-foreground)", textTransform: "uppercase", letterSpacing: "0.04em" }}>
            Engagement History ({allEvents.length} events)
          </span>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 0,
              borderRadius: "var(--radius)",
              border: "1px solid var(--border)",
              overflow: "hidden",
            }}
          >
            {allEvents.map((evt, idx) => {
              const phase = eventTypeToPhase(evt.event_type);
              // Highlight the event that corresponds to the selected node
              const isHighlighted = isEventForNode(evt, selectedNode, data);

              return (
                <div
                  key={evt.event_id}
                  style={{
                    padding: "var(--space-2) var(--space-3)",
                    borderBottom: idx < allEvents.length - 1 ? "1px solid var(--border)" : "none",
                    backgroundColor: isHighlighted
                      ? "color-mix(in srgb, var(--chart-blue) 6%, var(--card))"
                      : idx % 2 === 0
                      ? "var(--card)"
                      : "var(--secondary)",
                    borderLeft: isHighlighted ? "3px solid var(--chart-blue)" : "3px solid transparent",
                    display: "flex",
                    flexDirection: "column",
                    gap: 4,
                    transition: "background-color 150ms",
                  }}
                >
                  {/* Time + phase badge */}
                  <div className="flex items-center" style={{ gap: "var(--space-2)" }}>
                    <Clock style={{ width: 10, height: 10, color: "var(--muted-foreground)", flexShrink: 0 }} />
                    <span style={{ fontSize: 12, fontFamily: FG, fontWeight: 600, color: "var(--foreground)", minWidth: 52 }}>
                      {formatTime(evt.timestamp)}
                    </span>
                    <span
                      style={{
                        fontSize: 12,
                        fontFamily: FG,
                        fontWeight: 600,
                        color: phase.color,
                        backgroundColor: `color-mix(in srgb, ${phase.color} 10%, transparent)`,
                        padding: "0px 4px",
                        borderRadius: "var(--radius-button)",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {phase.label}
                    </span>
                    <div style={{ flex: 1 }} />
                    <span style={{ fontSize: 12, fontFamily: FG, color: "var(--muted-foreground)" }}>
                      {evt.actor?.length > 20 ? evt.actor.substring(0, 18) + "…" : evt.actor}
                    </span>
                  </div>

                  {/* Summary */}
                  <span
                    style={{
                      fontSize: "var(--text-2xs)",
                      fontFamily: FG,
                      color: "var(--muted-foreground)",
                      lineHeight: "14px",
                      paddingLeft: 20,
                    }}
                  >
                    {evt.summary}
                  </span>
                </div>
              );
            })}

            {allEvents.length === 0 && (
              <div style={{ padding: "var(--space-6)", textAlign: "center", color: "var(--muted-foreground)", fontSize: "var(--text-xs)", fontFamily: FG }}>
                No engagement events recorded yet.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ================================================================== */
/*  Node Detail Content                                                */
/* ================================================================== */
function NodeDetail({ node }: { node: FocusNode }) {
  const d = node.detail;

  if (node.status === "pending") {
    return <EmptyLine text="Awaiting this step." />;
  }

  switch (node.type) {
    case "detected":
      return (
        <KVGrid items={[
          { label: "Source", value: d.source ?? "—" },
          { label: "Confidence", value: d.confidence ? `${Math.round(d.confidence * 100)}%` : "—" },
          { label: "Classification", value: d.classification ?? "—" },
          { label: "Timestamp", value: node.timestamp ? formatTimeFull(node.timestamp) : "—" },
        ]} />
      );

    case "classified":
      return (
        <KVGrid items={[
          { label: "Classification", value: d.classification ?? "—" },
          { label: "Risk Score", value: d.riskScore ?? "—", valueColor: d.riskScore >= 80 ? "var(--chart-red)" : undefined },
          { label: "Priority", value: d.priorityTier ?? "—" },
          { label: "Severity", value: d.severity ?? "—" },
        ]} />
      );

    case "ai-recommendation":
      if (!d.riskScore) return <EmptyLine text="No AI recommendation generated." />;
      return (
        <>
          <KVGrid items={[
            { label: "Risk Score", value: d.riskScore, valueColor: "var(--chart-red)" },
            { label: "P(Neutralise)", value: d.probability ? `${Math.round(d.probability * 100)}%` : "—", valueColor: "var(--chart-green)" },
            { label: "Dispatch", value: d.dispatchMode?.replace(/_/g, " ") ?? "—" },
            { label: "Collateral", value: d.collateralRisk ?? "—" },
          ]} />
          {d.rationale && <SummaryBox text={d.rationale} />}
        </>
      );

    case "mission-created":
      if (!d.name) return <EmptyLine text="No mission created." />;
      return (
        <KVGrid items={[
          { label: "Mission", value: d.name },
          { label: "Type", value: d.type ?? "—" },
          { label: "Priority", value: d.priority ?? "—" },
          { label: "Assets", value: d.assets?.length ? `${d.assets.length} assigned` : "—" },
        ]} />
      );

    case "dispatched":
      if (!d.operator && !d.summary) return <EmptyLine text="Not dispatched yet." />;
      return (
        <>
          <KVGrid items={[
            { label: "Operator", value: d.operator ?? "—" },
            { label: "Timestamp", value: node.timestamp ? formatTimeFull(node.timestamp) : "—" },
          ]} />
          {d.summary && <SummaryBox text={d.summary} />}
        </>
      );

    case "engaged":
      if (!d.summary) return <EmptyLine text="Engagement pending." />;
      return (
        <>
          {d.score != null && <KVGrid items={[{ label: "Score", value: d.score }]} />}
          {d.summary && <SummaryBox text={d.summary} />}
        </>
      );

    case "outcome":
      if (!d.outcome) return <EmptyLine text="Awaiting outcome." />;
      return (
        <KVGrid items={[
          { label: "Result", value: d.outcome, valueColor: d.outcome === "Neutralised" ? "var(--chart-green)" : "var(--chart-amber)" },
          ...(d.score != null ? [{ label: "Final Score", value: String(d.score) }] : []),
        ]} />
      );

    case "aar-filed":
      if (!d.status) return <EmptyLine text="AAR not yet generated." />;
      return (
        <KVGrid items={[
          { label: "Status", value: d.status },
          { label: "Detection", value: d.detection ?? "—" },
          { label: "Neutralisation", value: d.neutralization ?? "—" },
          { label: "Duration", value: d.totalDuration ?? "—" },
        ]} />
      );

    default:
      return null;
  }
}

/* ================================================================== */
/*  Event-to-node matching                                             */
/* ================================================================== */
function isEventForNode(
  evt: { event_type: string },
  selectedNode: FocusNodeType | null,
  _data: FocusModeData,
): boolean {
  if (!selectedNode) return false;
  const map: Record<FocusNodeType, string[]> = {
    "detected": ["THREAT_CREATED", "INTEL_CREATED"],
    "classified": ["THREAT_CLASSIFIED"],
    "ai-recommendation": ["MISSION_PLANNED"],
    "mission-created": ["MISSION_CREATED"],
    "dispatched": ["MISSION_DISPATCHED", "MISSION_APPROVED", "ASSET_DEPLOYED"],
    "engaged": ["DRONE_ENGAGED", "DRONE_DISRUPTED", "MISSION_STARTED"],
    "outcome": ["DRONE_NEUTRALIZED", "THREAT_CLOSED", "THREAT_LOST", "MISSION_COMPLETED", "SWARM_NEUTRALISED"],
    "aar-filed": ["AAR_CREATED", "AAR_GENERATED"],
  };
  return (map[selectedNode] || []).includes(evt.event_type);
}

/* ================================================================== */
/*  Primitives                                                         */
/* ================================================================== */
function KVGrid({ items }: { items: { label: string; value: string | number; valueColor?: string }[] }) {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: "var(--space-1) var(--space-3)",
        padding: "var(--space-2) 0",
      }}
    >
      {items.map((item, i) => (
        <div key={i} style={{ display: "flex", flexDirection: "column", gap: 0 }}>
          <span style={{ fontSize: 12, fontFamily: FG, color: "var(--muted-foreground)", textTransform: "uppercase", letterSpacing: "0.04em" }}>
            {item.label}
          </span>
          <span style={{ fontSize: "var(--text-xs)", fontFamily: FG, fontWeight: 600, color: item.valueColor || "var(--foreground)" }}>
            {item.value}
          </span>
        </div>
      ))}
    </div>
  );
}

function SummaryBox({ text }: { text: string }) {
  return (
    <div
      style={{
        fontSize: "var(--text-2xs)",
        fontFamily: FG,
        color: "var(--muted-foreground)",
        lineHeight: "14px",
        padding: "var(--space-2)",
        backgroundColor: "var(--secondary)",
        borderRadius: "var(--radius)",
      }}
    >
      {text}
    </div>
  );
}

function EmptyLine({ text }: { text: string }) {
  return (
    <span style={{ fontSize: "var(--text-2xs)", fontFamily: FG, color: "var(--muted-foreground)", fontStyle: "italic", padding: "var(--space-1) 0" }}>
      {text}
    </span>
  );
}

function EntityCard({ icon, label, sublabel, onClick }: { icon: React.ReactNode; label: string; sublabel: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      style={{
        display: "flex",
        alignItems: "center",
        gap: "var(--space-2)",
        padding: "var(--space-2) var(--space-3)",
        borderRadius: "var(--radius)",
        border: "1px solid var(--border)",
        backgroundColor: "var(--card)",
        cursor: "pointer",
        fontFamily: FG,
        textAlign: "left",
        width: "100%",
        transition: "border-color 150ms",
      }}
      onMouseEnter={(e) => { e.currentTarget.style.borderColor = "var(--primary)"; }}
      onMouseLeave={(e) => { e.currentTarget.style.borderColor = "var(--border)"; }}
    >
      <div style={{ width: 24, height: 24, borderRadius: "var(--radius)", backgroundColor: "var(--secondary)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        {icon}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: "var(--text-xs)", fontWeight: 600, color: "var(--foreground)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{label}</div>
        <div style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)" }}>{sublabel}</div>
      </div>
      <ExternalLink style={{ width: 12, height: 12, color: "var(--muted-foreground)", flexShrink: 0 }} />
    </button>
  );
}

function DrawerLink({ node, onOpenDrawer }: { node: FocusNode; onOpenDrawer: (type: string, id: string) => void }) {
  let type = "";
  let label = "";
  if (node.entityType === "threat" && node.entityId) { type = "threat-detail"; label = "View Threat Detail"; }
  else if (node.entityType === "mission" && node.entityId) { type = "mission-detail"; label = "View Mission Detail"; }
  else if (node.entityType === "aar" && node.entityId) { type = "aar-detail"; label = "View AAR Detail"; }
  else return null;

  return (
    <button
      onClick={() => onOpenDrawer(type, node.entityId!)}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "var(--space-1)",
        border: "none",
        background: "none",
        cursor: "pointer",
        fontSize: "var(--text-2xs)",
        fontFamily: FG,
        fontWeight: 600,
        color: "var(--chart-blue)",
        padding: "4px 0",
      }}
    >
      {label}
      <ExternalLink style={{ width: 10, height: 10 }} />
    </button>
  );
}

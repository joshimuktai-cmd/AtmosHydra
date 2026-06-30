/**
 * FocusModeTimeline — Horizontal timeline strip pinned above the map toolbar.
 * Shows the full lifecycle of a focused threat as connected nodes.
 */

import React from "react";
import {
  X, Radio, AlertTriangle, Sparkles, Target,
  ArrowUpFromLine, Zap, Shield, FileText,
} from "lucide-react";
import { StatusBadge } from "../shared/StatusBadge";
import type { FocusModeData, FocusNode, FocusNodeType } from "./useFocusMode";
import type { BadgeColorFamily } from "../shared/StatusBadge";

const FG = "'Figtree', sans-serif";

/* ================================================================== */
/*  Node icon map                                                      */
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
/*  Props                                                              */
/* ================================================================== */
export interface FocusModeTimelineProps {
  data: FocusModeData;
  activeNode: FocusNodeType | null;
  onNodeClick: (nodeType: FocusNodeType) => void;
  onClose: () => void;
  onOpenDrawer: (type: string, id: string) => void;
  panelOpen: boolean;
}

/* ================================================================== */
/*  Helpers                                                            */
/* ================================================================== */
function formatTime(iso: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  return d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
}

function priorityToColor(tier: string): BadgeColorFamily {
  switch (tier) {
    case "Critical": return "error";
    case "High": return "error";
    case "Medium": return "warning";
    case "Low": return "info";
    default: return "gray";
  }
}

/* ================================================================== */
/*  Component                                                          */
/* ================================================================== */
export function FocusModeTimeline({
  data,
  activeNode,
  onNodeClick,
  onClose,
  onOpenDrawer,
  panelOpen,
}: FocusModeTimelineProps) {
  const { threat, nodes } = data;

  return (
    <div
      style={{
        position: "absolute",
        bottom: "calc(var(--space-6) + 60px)",
        left: "var(--space-4)",
        right: panelOpen ? "calc(356px + var(--space-2) + var(--space-4))" : "var(--space-4)",
        zIndex: 17,
        backgroundColor: "var(--card)",
        borderRadius: "var(--radius)",
        boxShadow: "var(--elevation-sm), 0px 0px 0px 4px rgba(152,162,179,0.14)",
        padding: "var(--space-3) var(--space-4)",
        fontFamily: FG,
        transition: "right 200ms ease",
      }}
    >
      {/* Header row */}
      <div
        className="flex items-center"
        style={{ gap: "var(--space-3)", marginBottom: "var(--space-3)" }}
      >
        {/* Threat info */}
        <div
          style={{
            width: 6,
            height: 6,
            borderRadius: "50%",
            backgroundColor: threat.priorityTier === "Critical" || threat.priorityTier === "High"
              ? "var(--chart-red)"
              : threat.priorityTier === "Medium"
              ? "var(--chart-amber)"
              : "var(--chart-blue)",
            flexShrink: 0,
          }}
        />
        <span style={{ fontSize: "var(--text-xs)", fontWeight: 600, color: "var(--foreground)" }}>
          {threat.id}
        </span>
        <StatusBadge label={threat.priorityTier} color={priorityToColor(threat.priorityTier)} />
        <span style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)" }}>
          {threat.classification} {threat.isSwarm ? `· Swarm (${threat.swarmCount ?? threat.swarmMembers?.length ?? "?"})` : ""}
        </span>

        <div style={{ flex: 1 }} />

        {/* View full detail link */}
        <button
          onClick={() => onOpenDrawer("threat-detail", threat.id)}
          style={{
            border: "none",
            background: "none",
            cursor: "pointer",
            fontSize: "var(--text-2xs)",
            fontFamily: FG,
            fontWeight: 600,
            color: "var(--chart-blue)",
            padding: "4px 8px",
            borderRadius: "var(--radius-button)",
          }}
        >
          Full Detail
        </button>

        {/* Close */}
        <button
          onClick={onClose}
          style={{
            width: 28,
            height: 28,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            border: "1px solid var(--border)",
            borderRadius: "var(--radius)",
            backgroundColor: "var(--card)",
            cursor: "pointer",
            flexShrink: 0,
          }}
        >
          <X style={{ width: 12, height: 12, color: "var(--muted-foreground)" }} />
        </button>
      </div>

      {/* Timeline nodes */}
      <div
        className="flex items-center"
        style={{
          gap: 0,
          overflowX: "auto",
          paddingBottom: "var(--space-1)",
        }}
      >
        {nodes.map((node, idx) => (
          <React.Fragment key={node.type}>
            <TimelineNode
              node={node}
              isActive={activeNode === node.type}
              onClick={() => onNodeClick(node.type)}
            />
            {idx < nodes.length - 1 && (
              <Connector
                completed={node.status === "completed" && nodes[idx + 1].status !== "pending"}
                active={node.status === "completed" && nodes[idx + 1].status === "active"}
              />
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}

/* ================================================================== */
/*  Timeline Node                                                      */
/* ================================================================== */
function TimelineNode({
  node,
  isActive,
  onClick,
}: {
  node: FocusNode;
  isActive: boolean;
  onClick: () => void;
}) {
  const Icon = NODE_ICONS[node.type];

  const isPending = node.status === "pending";
  const isNodeActive = node.status === "active";
  const isCompleted = node.status === "completed";

  // Circle styles
  let circleBg = "var(--secondary)";
  let circleBorder = "2px dashed var(--border)";
  let iconColor = "var(--muted-foreground)";
  let labelColor = "var(--muted-foreground)";

  if (isCompleted) {
    circleBg = "color-mix(in srgb, var(--chart-green) 12%, var(--card))";
    circleBorder = "2px solid var(--chart-green)";
    iconColor = "var(--chart-green)";
    labelColor = "var(--foreground)";
  } else if (isNodeActive) {
    circleBg = "color-mix(in srgb, var(--chart-amber) 12%, var(--card))";
    circleBorder = "2px solid var(--chart-amber)";
    iconColor = "var(--chart-amber)";
    labelColor = "var(--foreground)";
  }

  return (
    <button
      onClick={() => onClick()}
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 4,
        padding: "4px 4px",
        border: "none",
        background: isActive ? "color-mix(in srgb, var(--foreground) 4%, transparent)" : "transparent",
        borderRadius: "var(--radius)",
        cursor: isPending ? "default" : "pointer",
        opacity: isPending ? 0.45 : 1,
        minWidth: 56,
        transition: "background 150ms",
        flexShrink: 0,
      }}
    >
      {/* Circle */}
      <div
        style={{
          width: 28,
          height: 28,
          borderRadius: "50%",
          backgroundColor: circleBg,
          border: circleBorder,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transition: "all 150ms",
          ...(isNodeActive
            ? { animation: "focusPulse 2s ease-in-out infinite" }
            : {}),
        }}
      >
        <Icon style={{ width: 12, height: 12, color: iconColor }} />
      </div>

      {/* Label */}
      <span
        style={{
          fontSize: 12,
          fontFamily: FG,
          fontWeight: isCompleted || isNodeActive ? 600 : 400,
          color: labelColor,
          lineHeight: "12px",
          textAlign: "center",
          whiteSpace: "nowrap",
        }}
      >
        {node.label}
      </span>

      {/* Time */}
      <span
        style={{
          fontSize: 12,
          fontFamily: FG,
          color: "var(--muted-foreground)",
          lineHeight: "10px",
        }}
      >
        {formatTime(node.timestamp)}
      </span>

      {/* Pulse animation */}
      {isNodeActive && (
        <style>{`
          @keyframes focusPulse {
            0%, 100% { box-shadow: 0 0 0 0 color-mix(in srgb, var(--chart-amber) 30%, transparent); }
            50% { box-shadow: 0 0 0 6px transparent; }
          }
        `}</style>
      )}
    </button>
  );
}

/* ================================================================== */
/*  Connector line                                                     */
/* ================================================================== */
function Connector({ completed, active }: { completed: boolean; active: boolean }) {
  return (
    <div
      style={{
        flex: "1 1 12px",
        minWidth: 12,
        maxWidth: 48,
        height: 2,
        borderRadius: 1,
        backgroundColor: completed
          ? "var(--chart-green)"
          : active
          ? "var(--chart-amber)"
          : "var(--border)",
        opacity: completed || active ? 1 : 0.4,
        transition: "all 150ms",
        ...(active
          ? { background: "repeating-linear-gradient(90deg, var(--chart-amber) 0px, var(--chart-amber) 4px, transparent 4px, transparent 8px)" }
          : {}),
      }}
    />
  );
}

/**
 * SchemaCardStack — Read-only pipeline entity reference cards for
 * Section 6 of the Universal Right Panel IA.
 *
 * Renders upstream (source) and downstream (dependent) cards with
 * entity type pill, ID, state badge, key fields, and click-to-navigate.
 */

import React from "react";
import { ChevronRight } from "lucide-react";
import { ENTITY_COLOR, ENTITY_LABEL } from "../map/DecisionBoardCard";
import { SubSectionLabel } from "./panel-primitives";
import {
  observations, traces, allIntelObjects, threats, missions,
  type Observation, type Trace,
} from "../../data/mock-data";

const FG = "'Figtree', sans-serif";

/* ================================================================== */
/*  TYPES                                                              */
/* ================================================================== */

export type PipelineEntityType = "OBS" | "TRC" | "INT" | "THR" | "MSN" | "TSK";

export interface SchemaCardData {
  type: PipelineEntityType;
  id: string;
  state: string;
  fields: { label: string; value: string }[];
}

/* ================================================================== */
/*  PIPELINE CONTEXT UTILITY                                           */
/* ================================================================== */

/**
 * Traverses mock data relationships to build upstream/downstream cards
 * for a given entity. Pipeline: OBS → TRC → INT → THR → MSN → TSK
 */
export function getPipelineContext(
  entityType: PipelineEntityType,
  entityId: string,
): { upstream: SchemaCardData[]; downstream: SchemaCardData[] } {
  const upstream: SchemaCardData[] = [];
  const downstream: SchemaCardData[] = [];

  // ---- Helpers ----
  const obsCard = (obs: Observation): SchemaCardData => ({
    type: "OBS", id: obs.id, state: obs.state,
    fields: [
      { label: "Source", value: obs.source_type },
      { label: "Confidence", value: obs.confidence ? `${Math.round(obs.confidence * 100)}%` : "\u2014" },
    ],
  });

  const trcCard = (trc: Trace): SchemaCardData => ({
    type: "TRC", id: trc.id, state: trc.state,
    fields: [
      { label: "Observations", value: String(trc.derived_from_obs.length) },
      { label: "State", value: trc.state },
    ],
  });

  const intCard = (intel: any): SchemaCardData => ({
    type: "INT", id: intel.intel_id, state: intel.correlation_status ?? "\u2014",
    fields: [
      { label: "Source", value: intel.source_type },
      { label: "Confidence", value: intel.source_confidence ? `${Math.round(intel.source_confidence * 100)}%` : "\u2014" },
    ],
  });

  const thrCard = (thr: any): SchemaCardData => ({
    type: "THR", id: thr.threat_id ?? thr.id, state: thr.lifecycle_state ?? thr.status,
    fields: [
      { label: "Classification", value: thr.classification },
      { label: "Severity", value: thr.severity_score != null ? String(thr.severity_score) : "\u2014" },
    ],
  });

  const msnCard = (msn: any): SchemaCardData => ({
    type: "MSN", id: msn.id, state: msn.strike_state,
    fields: [
      { label: "Type", value: msn.prdMissionType ?? msn.mission_type },
      { label: "Priority", value: msn.priorityTier },
    ],
  });

  // ---- Build by entity type ----
  if (entityType === "OBS") {
    const obs = observations.find((o) => o.id === entityId);
    if (obs?.promoted_to_trace_id) {
      const trc = traces.find((t) => t.id === obs.promoted_to_trace_id);
      if (trc) {
        downstream.push(trcCard(trc));
        if (trc.promoted_to_intel_id) {
          const intel = allIntelObjects.find((i) => i.intel_id === trc.promoted_to_intel_id);
          if (intel) downstream.push(intCard(intel));
        }
      }
    }
  }

  if (entityType === "TRC") {
    const trc = traces.find((t) => t.id === entityId);
    if (trc) {
      trc.derived_from_obs.forEach((obsId) => {
        const obs = observations.find((o) => o.id === obsId);
        if (obs) upstream.push(obsCard(obs));
      });
      if (trc.promoted_to_intel_id) {
        const intel = allIntelObjects.find((i) => i.intel_id === trc.promoted_to_intel_id);
        if (intel) {
          downstream.push(intCard(intel));
          if (intel.linked_threat_id) {
            const thr = threats.find((t) => (t as any).threat_id === intel.linked_threat_id || t.id === intel.linked_threat_id);
            if (thr) downstream.push(thrCard(thr));
          }
        }
      }
    }
  }

  if (entityType === "INT") {
    const intel = allIntelObjects.find((i) => i.intel_id === entityId);
    if (intel) {
      // Upstream: find traces that promoted to this intel
      traces.filter((t) => t.promoted_to_intel_id === entityId).forEach((trc) => {
        upstream.push(trcCard(trc));
        trc.derived_from_obs.forEach((obsId) => {
          const obs = observations.find((o) => o.id === obsId);
          if (obs) upstream.push(obsCard(obs));
        });
      });
      // Downstream: linked threat
      if (intel.linked_threat_id) {
        const thr = threats.find((t) => (t as any).threat_id === intel.linked_threat_id || t.id === intel.linked_threat_id);
        if (thr) {
          downstream.push(thrCard(thr));
          // And mission for that threat
          missions.filter((m) => m.linked_threat_id === (thr as any).threat_id || m.linked_threat_id === thr.id || m.threatId === thr.id).forEach((msn) => {
            downstream.push(msnCard(msn));
          });
        }
      }
    }
  }

  if (entityType === "THR") {
    const thr = threats.find((t) => t.id === entityId || (t as any).threat_id === entityId);
    if (thr) {
      // Upstream: associated intels
      ((thr as any).associated_intel_ids ?? []).forEach((iid: string) => {
        const intel = allIntelObjects.find((i) => i.intel_id === iid);
        if (intel) upstream.push(intCard(intel));
      });
      // Also find traces that link to those intels
      upstream.filter((c) => c.type === "INT").forEach((ic) => {
        traces.filter((t) => t.promoted_to_intel_id === ic.id).forEach((trc) => {
          upstream.push(trcCard(trc));
        });
      });
      // Downstream: missions targeting this threat
      missions.filter((m) => m.linked_threat_id === entityId || m.threatId === entityId).forEach((msn) => {
        downstream.push(msnCard(msn));
      });
    }
  }

  if (entityType === "MSN") {
    const msn = missions.find((m) => m.id === entityId);
    if (msn) {
      // Upstream: linked threat
      const thrId = msn.linked_threat_id || msn.threatId;
      if (thrId) {
        const thr = threats.find((t) => t.id === thrId || (t as any).threat_id === thrId);
        if (thr) upstream.push(thrCard(thr));
      }
      // Downstream: assigned assets (could add asset cards here)
    }
  }

  return { upstream, downstream };
}

/* ================================================================== */
/*  SCHEMA CARD COMPONENT                                              */
/* ================================================================== */

function SchemaCard({
  card, onClick,
}: {
  card: SchemaCardData;
  onClick?: () => void;
}) {
  const color = ENTITY_COLOR[card.type] ?? "var(--muted-foreground)";
  const label = ENTITY_LABEL[card.type] ?? card.type;

  return (
    <button
      onClick={onClick}
      style={{
        display: "flex", alignItems: "center", gap: "var(--space-3)",
        padding: "var(--space-3)", borderRadius: "var(--radius)",
        border: "1px solid var(--border)", backgroundColor: "var(--background)",
        cursor: onClick ? "pointer" : "default", width: "100%", textAlign: "left",
        transition: "box-shadow 150ms",
      }}
      onMouseEnter={(e) => { if (onClick) e.currentTarget.style.boxShadow = "var(--elevation-sm)"; }}
      onMouseLeave={(e) => { e.currentTarget.style.boxShadow = "none"; }}
    >
      {/* Entity type pill */}
      <span
        style={{
          display: "inline-block", padding: "0px 8px", borderRadius: 4,
          backgroundColor: color, color: "#fff",
          fontSize: 12, fontWeight: 700, fontFamily: FG, letterSpacing: "0.5px",
          flexShrink: 0,
        }}
      >
        {label}
      </span>

      {/* ID + state */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: "var(--text-sm)", fontWeight: 600, fontFamily: FG, color: "var(--foreground)" }}>
          {card.id}
        </div>
        <div style={{ fontSize: "var(--text-2xs)", fontFamily: FG, color: "var(--muted-foreground)" }}>
          {card.state}
        </div>
      </div>

      {/* Key fields */}
      <div style={{ display: "flex", gap: "var(--space-3)", flexShrink: 0 }}>
        {card.fields.map((f) => (
          <div key={f.label} style={{ textAlign: "right" }}>
            <div style={{ fontSize: 12, fontFamily: FG, color: "var(--muted-foreground)" }}>{f.label}</div>
            <div style={{ fontSize: "var(--text-xs)", fontFamily: FG, fontWeight: 600, color: "var(--foreground)" }}>{f.value}</div>
          </div>
        ))}
      </div>

      {onClick && <ChevronRight style={{ width: 14, height: 14, color: "var(--muted-foreground)", flexShrink: 0 }} />}
    </button>
  );
}

/* ================================================================== */
/*  SCHEMA CARD STACK                                                  */
/* ================================================================== */

export function SchemaCardStack({
  upstream, downstream, onCardClick,
}: {
  upstream: SchemaCardData[];
  downstream: SchemaCardData[];
  onCardClick?: (type: PipelineEntityType, id: string) => void;
}) {
  if (upstream.length === 0 && downstream.length === 0) {
    return (
      <div style={{ fontSize: "var(--text-xs)", fontFamily: FG, color: "var(--muted-foreground)", textAlign: "center", padding: "var(--space-4) 0" }}>
        No linked pipeline entities.
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
      {upstream.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
          <SubSectionLabel title="Upstream Sources" />
          {upstream.map((card) => (
            <SchemaCard
              key={`${card.type}-${card.id}`}
              card={card}
              onClick={onCardClick ? () => onCardClick(card.type, card.id) : undefined}
            />
          ))}
        </div>
      )}
      {downstream.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
          <SubSectionLabel title="Downstream Entities" />
          {downstream.map((card) => (
            <SchemaCard
              key={`${card.type}-${card.id}`}
              card={card}
              onClick={onCardClick ? () => onCardClick(card.type, card.id) : undefined}
            />
          ))}
        </div>
      )}
    </div>
  );
}

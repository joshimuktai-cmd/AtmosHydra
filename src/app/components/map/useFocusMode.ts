/**
 * useFocusMode — assembles the full lifecycle node chain for a threat
 * by cross-referencing threats, missions, AARs, AI suggestions, and timeline events.
 */

import { useMemo } from "react";
import {
  threats,
  missions,
  aars,
  aiSuggestions,
  operationalTimelineEvents,
  type Threat,
  type Mission,
  type AAR,
  type AISuggestion,
  type OperationalTimelineEvent,
} from "../../data/mock-data";

/* ================================================================== */
/*  Types                                                              */
/* ================================================================== */
export type FocusNodeType =
  | "detected"
  | "classified"
  | "ai-recommendation"
  | "mission-created"
  | "dispatched"
  | "engaged"
  | "outcome"
  | "aar-filed";

export type FocusNodeStatus = "completed" | "active" | "pending";

export interface FocusNode {
  type: FocusNodeType;
  label: string;
  timestamp: string | null;
  status: FocusNodeStatus;
  entityId: string | null;
  entityType: "threat" | "mission" | "aar" | "suggestion" | null;
  detail: Record<string, any>;
}

export interface FocusModeData {
  threat: Threat;
  nodes: FocusNode[];
  linkedMission: Mission | null;
  linkedAAR: AAR | null;
  linkedSuggestion: AISuggestion | null;
}

/* ================================================================== */
/*  Hook                                                               */
/* ================================================================== */
export function useFocusMode(threatId: string | null): FocusModeData | null {
  return useMemo(() => {
    if (!threatId) return null;

    const threat = threats.find((t) => t.id === threatId);
    if (!threat) return null;

    // Find linked entities
    const linkedMission = missions.find((m) => m.threatId === threatId || m.linked_threat_id === threatId) ?? null;
    const linkedAAR = linkedMission ? aars.find((a) => a.missionId === linkedMission.id && a.threatId === threatId) ?? null : null;
    const linkedSuggestion = aiSuggestions.find((s) => s.threatId === threatId) ?? null;

    // Get relevant timeline events
    const threatEvents = operationalTimelineEvents.filter(
      (e) => e.linked_entity_id === threatId
    );
    const missionEvents = linkedMission
      ? operationalTimelineEvents.filter((e) => e.linked_entity_id === linkedMission.id)
      : [];
    const allEvents = [...threatEvents, ...missionEvents].sort(
      (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    );

    // Helper to find event by type
    const findEvent = (types: string[]): OperationalTimelineEvent | undefined =>
      allEvents.find((e) => types.includes(e.event_type));

    // Build lifecycle state flags
    const stateHistory = threat.state_history || [];
    const hasClassified = stateHistory.some(
      (s) => s.state === "CLASSIFIED" || s.state === "HIGH_CONFIDENCE_THREAT"
    );
    const hasEngaged = stateHistory.some((s) => s.state === "CLOSED" || s.state === "UNDER_ENGAGEMENT" || s.state === "DISRUPTED" || s.state === "NEUTRALIZED") ||
      threat.status === "UNDER_ENGAGEMENT" || threat.status === "Neutralized";
    const hasClosed = stateHistory.some((s) => s.state === "CLOSED") ||
      threat.status === "Neutralized";

    const nodes: FocusNode[] = [];

    // 1. DETECTED
    const detectedEvent = findEvent(["THREAT_CREATED"]);
    const detectedState = stateHistory.find((s) => s.state === "DETECTED" || s.state === "TRACKED");
    nodes.push({
      type: "detected",
      label: "Detected",
      timestamp: detectedEvent?.timestamp ?? detectedState?.timestamp ?? threat.firstDetected,
      status: "completed",
      entityId: threatId,
      entityType: "threat",
      detail: {
        source: detectedEvent?.actor ?? "System",
        summary: detectedEvent?.summary ?? `Threat ${threatId} detected`,
        confidence: threat.confidence_score,
        classification: threat.classification,
      },
    });

    // 2. CLASSIFIED
    const classifiedEvent = findEvent(["THREAT_CLASSIFIED"]);
    const classifiedState = stateHistory.find(
      (s) => s.state === "CLASSIFIED" || s.state === "HIGH_CONFIDENCE_THREAT"
    );
    nodes.push({
      type: "classified",
      label: "Classified",
      timestamp: classifiedEvent?.timestamp ?? classifiedState?.timestamp ?? null,
      status: hasClassified ? "completed" : threat.lifecycle_state === "TRACKED" ? "active" : "pending",
      entityId: threatId,
      entityType: "threat",
      detail: {
        classification: threat.classification,
        severity: threat.severity_score,
        riskScore: threat.riskScore,
        priorityTier: threat.priorityTier,
        summary: classifiedEvent?.summary ?? "",
      },
    });

    // 3. AI RECOMMENDATION
    nodes.push({
      type: "ai-recommendation",
      label: "AI Rec",
      timestamp: linkedSuggestion?.timestamp ?? null,
      status: linkedSuggestion ? "completed" : hasClassified ? "active" : "pending",
      entityId: linkedSuggestion?.id ?? null,
      entityType: "suggestion",
      detail: linkedSuggestion
        ? {
            riskScore: linkedSuggestion.riskScore,
            assets: linkedSuggestion.recommendedAssets,
            probability: linkedSuggestion.expected_neutralization_probability,
            dispatchMode: linkedSuggestion.dispatch_mode,
            rationale: linkedSuggestion.rationale_summary,
            collateralRisk: linkedSuggestion.collateral_risk,
          }
        : {},
    });

    // 4. MISSION CREATED
    const missionCreatedEvent = findEvent(["MISSION_CREATED"]);
    nodes.push({
      type: "mission-created",
      label: "Mission Created",
      timestamp: missionCreatedEvent?.timestamp ?? linkedMission?.start_time ?? null,
      status: linkedMission ? "completed" : linkedSuggestion ? "active" : "pending",
      entityId: linkedMission?.id ?? null,
      entityType: "mission",
      detail: linkedMission
        ? {
            name: linkedMission.name,
            type: linkedMission.mission_type,
            priority: linkedMission.priorityTier,
            assets: linkedMission.assigned_asset_ids,
            summary: missionCreatedEvent?.summary ?? "",
          }
        : {},
    });

    // 5. DISPATCHED
    const dispatchedEvent = findEvent(["MISSION_DISPATCHED"]);
    const isDispatched = linkedMission && ["DISPATCHED", "ACTIVE", "COMPLETED"].includes(linkedMission.strike_state);
    nodes.push({
      type: "dispatched",
      label: "Dispatched",
      timestamp: dispatchedEvent?.timestamp ?? null,
      status: isDispatched ? "completed" : linkedMission ? "active" : "pending",
      entityId: linkedMission?.id ?? null,
      entityType: "mission",
      detail: {
        operator: linkedMission?.assignee ?? "",
        summary: dispatchedEvent?.summary ?? "",
      },
    });

    // 6. ENGAGED
    const engagedEvent = findEvent(["DRONE_ENGAGED"]);
    nodes.push({
      type: "engaged",
      label: "Engaged",
      timestamp: engagedEvent?.timestamp ?? null,
      status: hasEngaged ? "completed" : isDispatched ? "active" : "pending",
      entityId: linkedMission?.id ?? null,
      entityType: "mission",
      detail: {
        summary: engagedEvent?.summary ?? "",
        score: (engagedEvent as any)?.metadata?.score ?? null,
      },
    });

    // 7. OUTCOME
    const neutralizedEvent = findEvent(["DRONE_NEUTRALIZED", "THREAT_CLOSED", "THREAT_LOST"]);
    const outcome = linkedMission?.outcome ?? (hasClosed ? "Neutralised" : null);
    nodes.push({
      type: "outcome",
      label: outcome ?? "Outcome",
      timestamp: neutralizedEvent?.timestamp ?? null,
      status: hasClosed ? "completed" : hasEngaged ? "active" : "pending",
      entityId: linkedMission?.id ?? null,
      entityType: "mission",
      detail: {
        outcome,
        summary: neutralizedEvent?.summary ?? "",
        score: (neutralizedEvent as any)?.metadata?.score ?? null,
      },
    });

    // 8. AAR FILED
    const aarEvent = findEvent(["AAR_CREATED", "AAR_GENERATED"]);
    nodes.push({
      type: "aar-filed",
      label: "AAR Filed",
      timestamp: aarEvent?.timestamp ?? null,
      status: linkedAAR ? "completed" : hasClosed ? "active" : "pending",
      entityId: linkedAAR?.id ?? null,
      entityType: "aar",
      detail: linkedAAR
        ? {
            status: linkedAAR.status,
            summary: aarEvent?.summary ?? "",
            detection: linkedAAR.engagementSummary.detectionTime,
            neutralization: linkedAAR.engagementSummary.neutralizationTime,
            totalDuration: linkedAAR.engagementSummary.totalDuration,
          }
        : {},
    });

    return { threat, nodes, linkedMission, linkedAAR, linkedSuggestion };
  }, [threatId]);
}

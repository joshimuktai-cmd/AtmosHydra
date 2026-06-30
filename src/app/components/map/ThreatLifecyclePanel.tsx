/**
 * ThreatLifecyclePanel — Unified right-side panel (356px) showing the
 * complete lifecycle of a focused threat in a single scrollable view.
 *
 * Redesigned to match the drawer design system (SectionHeader, ContentCard,
 * KVRow/KVField patterns) from panel-primitives.tsx.
 *
 * All threat details are inline — no external links for threat data.
 * Mission and AAR links still open drawers (separate entities).
 */

import React, { useState } from "react";
import {
  X, Radio, AlertTriangle, Sparkles, Target,
  ArrowUpFromLine, Zap, Shield, FileText,
  ExternalLink, Clock, ChevronDown, ChevronRight,
  Eye, Activity, RefreshCw, ShieldCheck, Trash2,
  Flag, XCircle, Check, Maximize2, Minimize2,
  Link2, ScrollText,
} from "lucide-react";
import { StatusBadge } from "../shared/StatusBadge";
import type { FocusModeData, FocusNode, FocusNodeType } from "./useFocusMode";
import { operationalTimelineEvents, assets, allIntelObjects, aiSuggestions } from "../../data/mock-data";
import { toast } from "sonner";

const FG = "'Figtree', sans-serif";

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
/*  Helpers                                                            */
/* ================================================================== */
function fmtTime(iso: string | null): string {
  if (!iso) return "\u2014";
  return new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
}
function fmtFull(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
    + " · "
    + new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
}
function priorityColor(t: string) {
  if (t === "Critical" || t === "High") return "var(--chart-red)";
  if (t === "Medium") return "var(--chart-amber)";
  return "var(--chart-blue)";
}
function scoreColor(pct: number) {
  if (pct >= 70) return "var(--chart-red)";
  if (pct >= 40) return "var(--chart-amber)";
  return "var(--chart-green)";
}

/* collapsible section IDs */
type SectionId = "details" | "sentinel" | "state-history" | "lifecycle" | "strike" | "linked" | "eventlog";

/* Section icon background colors */
const SECTION_BG: Record<string, string> = {
  details: "color-mix(in srgb, var(--chart-amber) 12%, var(--card))",
  sentinel: "var(--badge-indigo-bg)",
  "state-history": "color-mix(in srgb, var(--chart-indigo) 12%, var(--card))",
  lifecycle: "color-mix(in srgb, var(--chart-green) 12%, var(--card))",
  strike: "color-mix(in srgb, var(--chart-cyan) 12%, var(--card))",
  linked: "var(--badge-indigo-bg)",
  eventlog: "var(--secondary)",
};
const SECTION_ICON_COLOR: Record<string, string> = {
  details: "var(--chart-amber)",
  sentinel: "var(--badge-indigo-text)",
  "state-history": "var(--chart-indigo)",
  lifecycle: "var(--chart-green)",
  strike: "var(--chart-cyan)",
  linked: "var(--badge-indigo-text)",
  eventlog: "var(--muted-foreground)",
};

/* ================================================================== */
/*  Main Component                                                     */
/* ================================================================== */
export interface ThreatLifecyclePanelProps {
  data: FocusModeData;
  onClose: () => void;
  onOpenDrawer: (type: string, id: string) => void;
}

export function ThreatLifecyclePanel({ data, onClose, onOpenDrawer }: ThreatLifecyclePanelProps) {
  const { threat, nodes, linkedMission, linkedAAR, linkedSuggestion } = data;
  const [expandedNode, setExpandedNode] = useState<FocusNodeType | null>(null);
  const [openSections, setOpenSections] = useState<Set<SectionId>>(
    new Set(["details", "lifecycle", "sentinel", "strike", "linked", "eventlog", "state-history"])
  );
  const [actionFeedback, setActionFeedback] = useState<string | null>(null);

  const toggleSection = (id: SectionId) =>
    setOpenSections((p) => { const n = new Set(p); n.has(id) ? n.delete(id) : n.add(id); return n; });

  // Engagement events
  const allEvents = operationalTimelineEvents
    .filter((e) =>
      e.linked_entity_id === threat.id ||
      (linkedMission && e.linked_entity_id === linkedMission.id) ||
      e.summary.includes(threat.id)
    )
    .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
    .filter((e, i, arr) => arr.findIndex((x) => x.event_id === e.event_id) === i);

  const sp = threat.sentinel_processing;

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", fontFamily: FG }}>

      {/* ── HEADER ── */}
      <div
        style={{
          position: "relative",
          padding: "24px 16px 16px 16px",
          borderBottom: "1px solid var(--border)",
          backgroundColor: "var(--card)",
          flexShrink: 0,
        }}
      >
        {/* Close + expand buttons */}
        <div style={{ position: "absolute", top: 16, right: 16, display: "flex", gap: "var(--space-2)" }}>
          <button
            onClick={onClose}
            style={{
              width: 40, height: 40, display: "flex", alignItems: "center", justifyContent: "center",
              border: "1px solid var(--border)", backgroundColor: "var(--card)",
              cursor: "pointer", borderRadius: 4,
            }}
          >
            <X style={{ width: 16, height: 16, color: "var(--muted-foreground)" }} />
          </button>
        </div>

        {/* Title row */}
        <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)", paddingRight: 96 }}>
          <div style={{ width: 10, height: 10, borderRadius: "50%", backgroundColor: priorityColor(threat.priorityTier), flexShrink: 0 }} />
          <span style={{ fontSize: 20, fontWeight: 600, color: "var(--foreground)", lineHeight: "28px" }}>
            {threat.id}
          </span>
          <StatusBadge
            label={threat.priorityTier}
            color={threat.priorityTier === "Critical" || threat.priorityTier === "High" ? "error" : threat.priorityTier === "Medium" ? "warning" : "info"}
          />
          <StatusBadge
            label={threat.lifecycle_state?.replace(/_/g, " ") ?? threat.status}
            color={threat.status === "Tracking" ? "warning" : threat.status === "Neutralized" || threat.status === "NEUTRALIZED" ? "success" : threat.status === "UNDER_ENGAGEMENT" ? "indigo" : "slate"}
          />
        </div>

        {/* Subtitle */}
        <div style={{ fontSize: 14, color: "var(--muted-foreground)", lineHeight: "20px", marginTop: "var(--space-1)" }}>
          {threat.classification}{threat.isSwarm ? ` \u00B7 Swarm (${threat.swarmCount ?? "?"})` : ""}
        </div>
      </div>

      {/* ── SCROLLABLE BODY ── */}
      <div
        style={{
          flex: 1,
          overflowY: "auto",
          backgroundColor: "var(--background)",
          padding: "var(--space-6)",
          display: "flex",
          flexDirection: "column",
          gap: "var(--space-6)",
        }}
      >

        {/* ─────────────────── THREAT DETAILS ─────────────────── */}
        <CollapsibleSection
          id="details"
          icon={Eye}
          label="Threat Details"
          open={openSections.has("details")}
          onToggle={() => toggleSection("details")}
        >
          <ContentCard>
            {/* Row 1: Position */}
            <KVRow>
              <KVField label="Latitude" value={threat.current_position?.lat?.toFixed(4) ?? "\u2014"} />
              <KVField label="Longitude" value={threat.current_position?.lng?.toFixed(4) ?? "\u2014"} />
              <KVField label="Altitude" value={`${threat.current_position?.alt ?? "\u2014"} m`} />
            </KVRow>
            {/* Row 2: Movement */}
            <KVRow>
              <KVField label="Speed" value={`${threat.speed ?? "\u2014"} m/s`} />
              <KVField label="Heading" value={`${threat.heading ?? "\u2014"}\u00B0`} />
              <KVField label="Classification" value={threat.classification} />
            </KVRow>
            {/* Row 3: Scores */}
            <KVRow>
              <KVField
                label="Confidence"
                value={`${Math.round(threat.confidence_score * 100)}%`}
                valueColor={scoreColor(threat.confidence_score * 100)}
              />
              <KVField
                label="Severity"
                value={`${threat.severity_score}/100`}
                valueColor={scoreColor(threat.severity_score)}
              />
              <KVField
                label="Risk"
                value={`${threat.riskScore}/100`}
                valueColor={scoreColor(threat.riskScore)}
              />
            </KVRow>
            {/* Row 4: Timestamps */}
            <KVRow noBorder>
              <KVField label="First Detected" value={fmtFull(threat.firstDetected)} />
              <KVField label="Last Updated" value={fmtFull(threat.lastUpdated)} />
              <KVField label="Lifecycle State" value={threat.lifecycle_state?.replace(/_/g, " ") ?? "\u2014"} />
            </KVRow>

            {/* Score Indicators — wider bar format */}
            <SubSectionLabel title="Score Indicators" />
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
              <ScoreIndicator label="Confidence" value={threat.confidence_score} />
              <ScoreIndicator label="Severity" value={threat.severity_score / 100} />
              <ScoreIndicator label="Risk" value={threat.riskScore / 100} />
            </div>

            {/* Uncertainty Envelope */}
            {threat.covariance_envelope && (
              <>
                <SubSectionLabel title="Uncertainty Envelope" />
                <KVRow noBorder>
                  <KVField label="Ellipse Major" value={`${threat.covariance_envelope.semi_major} m`} />
                  <KVField label="Ellipse Minor" value={`${threat.covariance_envelope.semi_minor} m`} />
                  <KVField label="Orientation" value={`${threat.covariance_envelope.orientation}\u00B0`} />
                </KVRow>
              </>
            )}

            {/* Swarm Members */}
            {threat.isSwarm && threat.swarmMembers && threat.swarmMembers.length > 0 && (
              <>
                <SubSectionLabel title={`Swarm Members (${threat.swarmCount ?? threat.swarmMembers.length})`} />
                <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-2)" }}>
                  {threat.swarmMembers.map((m) => (
                    <span key={m} style={{
                      fontSize: "var(--text-xs)", fontFamily: FG, fontWeight: 500,
                      padding: "var(--space-1) var(--space-3)", borderRadius: 99,
                      border: "1px solid var(--border)", backgroundColor: "var(--card)", color: "var(--foreground)",
                      lineHeight: "18px",
                    }}>{m}</span>
                  ))}
                </div>
              </>
            )}

            {/* Associated Intel Objects */}
            {threat.associated_intel_ids && threat.associated_intel_ids.length > 0 && (
              <>
                <SubSectionLabel title={`Source Intel (${threat.associated_intel_ids.length})`} />
                <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
                  {threat.associated_intel_ids.map((intelId) => {
                    const intel = allIntelObjects.find((io) => io.id === intelId || io.intel_id === intelId);
                    return (
                      <div
                        key={intelId}
                        style={{
                          display: "flex", alignItems: "center", gap: "var(--space-2)",
                          padding: "var(--space-2) var(--space-3)",
                          borderRadius: "var(--radius)", border: "1px solid var(--border)",
                          backgroundColor: "var(--background)", cursor: "pointer",
                        }}
                        onClick={() => onOpenDrawer("intel-detail", intelId)}
                      >
                        <Radio style={{ width: 12, height: 12, color: "var(--chart-blue)", flexShrink: 0 }} />
                        <span style={{ fontSize: "var(--text-xs)", fontWeight: 600, color: "var(--chart-blue)", fontFamily: FG, textDecoration: "underline", textDecorationColor: "rgba(97,114,243,0.3)" }}>
                          {intel?.intel_id ?? intelId}
                        </span>
                        {intel && (
                          <>
                            <span style={{ fontSize: 12, fontWeight: 500, padding: "0px 4px", borderRadius: "var(--radius)", backgroundColor: "var(--badge-gray-bg)", color: "var(--badge-gray-text)", fontFamily: FG }}>
                              {intel.source_type}
                            </span>
                            <span style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", fontFamily: FG, marginLeft: "auto" }}>
                              {intel.correlation_status}
                            </span>
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </ContentCard>
        </CollapsibleSection>

        {/* ─────────────────── SENTINEL AI ─────────────────── */}
        {sp && (
          <CollapsibleSection
            id="sentinel"
            icon={Sparkles}
            label="Intel AI"
            open={openSections.has("sentinel")}
            onToggle={() => toggleSection("sentinel")}
          >
            <ContentCard>
              {/* Severity Drivers */}
              <SubSectionLabel title="Severity Drivers" />
              <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
                {Object.entries(sp.severity_drivers).map(([key, val]) => {
                  const v = val as number;
                  return (
                    <ScoreIndicator
                      key={key}
                      label={key.replace(/_/g, " ")}
                      value={v}
                    />
                  );
                })}
              </div>

              {/* Confidence Factors */}
              {sp.confidence_factors?.length > 0 && (
                <>
                  <SubSectionLabel title="Confidence Factors" />
                  <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
                    {sp.confidence_factors.map((f: any, i: number) => (
                      <div key={i} style={{ display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
                        <span style={{ fontSize: "var(--text-sm)", fontFamily: FG, color: "var(--foreground)", flex: 1, lineHeight: "20px" }}>{f.factor}</span>
                        <span style={{ fontSize: "var(--text-xs)", fontFamily: FG, fontWeight: 600, color: "var(--muted-foreground)", minWidth: 36, textAlign: "right" }}>\u00D7{f.weight.toFixed(1)}</span>
                        <span style={{ fontSize: "var(--text-xs)", fontFamily: FG, color: "var(--chart-green)", fontWeight: 600, minWidth: 60, textAlign: "right" }}>{f.contribution}</span>
                      </div>
                    ))}
                  </div>
                </>
              )}

              {/* Association Trace */}
              {sp.association_trace && (
                <>
                  <SubSectionLabel title="Association Trace" />
                  <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)", marginBottom: "var(--space-2)" }}>
                    <span style={{ fontSize: "var(--text-sm)", fontFamily: FG, color: "var(--foreground)", flex: 1 }}>{sp.association_trace.latest_result}</span>
                    <span style={{
                      fontSize: "var(--text-sm)", fontFamily: FG, fontWeight: 700,
                      color: sp.association_trace.association_score >= 0.7 ? "var(--chart-green)" : "var(--chart-amber)",
                    }}>
                      {Math.round(sp.association_trace.association_score * 100)}%
                    </span>
                  </div>
                  {sp.association_trace.contributors?.map((c: any, i: number) => (
                    <div key={i} style={{ display: "flex", alignItems: "center", gap: "var(--space-3)", marginBottom: "var(--space-1)" }}>
                      <span style={{ fontSize: "var(--text-xs)", fontFamily: FG, color: "var(--muted-foreground)", flex: 1 }}>{c.name}</span>
                      <span style={{ fontSize: "var(--text-xs)", fontFamily: FG, fontWeight: 600, color: "var(--foreground)" }}>{c.value}</span>
                    </div>
                  ))}
                </>
              )}
            </ContentCard>
          </CollapsibleSection>
        )}

        {/* ─────────────────── STATE HISTORY ─────────────────── */}
        {threat.state_history?.length > 0 && (
          <CollapsibleSection
            id="state-history"
            icon={Activity}
            label={`State History (${threat.state_history.length})`}
            open={openSections.has("state-history")}
            onToggle={() => toggleSection("state-history")}
          >
            <ContentCard>
              <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
                {threat.state_history.map((sh: any, i: number) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
                    <Clock style={{ width: 14, height: 14, color: "var(--muted-foreground)", flexShrink: 0 }} />
                    <span style={{ fontSize: "var(--text-xs)", fontFamily: FG, fontWeight: 600, color: "var(--foreground)", minWidth: 44 }}>
                      {fmtTime(sh.timestamp)}
                    </span>
                    <span style={{
                      fontSize: "var(--text-xs)", fontFamily: FG, fontWeight: 600,
                      padding: "var(--space-1) var(--space-2)", borderRadius: "var(--radius-button)",
                      backgroundColor: "color-mix(in srgb, var(--chart-indigo) 10%, transparent)",
                      color: "var(--chart-indigo)", whiteSpace: "nowrap" as const, lineHeight: "18px",
                    }}>
                      {sh.state.replace(/_/g, " ")}
                    </span>
                    {sh.note && (
                      <span style={{ fontSize: "var(--text-xs)", fontFamily: FG, color: "var(--muted-foreground)", flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" as const }}>
                        {sh.note}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </ContentCard>
          </CollapsibleSection>
        )}

        {/* ─────────────────── LIFECYCLE TIMELINE ─────────────────── */}
        <CollapsibleSection
          id="lifecycle"
          icon={Radio}
          label="Lifecycle"
          open={openSections.has("lifecycle")}
          onToggle={() => toggleSection("lifecycle")}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)", position: "relative" }}>
            {nodes.map((node, idx) => {
              const Icon = NODE_ICONS[node.type];
              const done = node.status === "completed";
              const active = node.status === "active";
              const pending = node.status === "pending";
              const isOpen = expandedNode === node.type;
              const last = idx === nodes.length - 1;

              const barColor = done ? "var(--chart-green)" : active ? "var(--chart-amber)" : "var(--border)";
              const iconBg = done
                ? "color-mix(in srgb, var(--chart-green) 12%, var(--card))"
                : active
                ? "color-mix(in srgb, var(--chart-amber) 12%, var(--card))"
                : "var(--secondary)";
              const iconColor = done ? "var(--chart-green)" : active ? "var(--chart-amber)" : "var(--muted-foreground)";

              return (
                <div key={node.type} style={{ display: "flex", gap: 0, position: "relative" }}>
                  {/* Left vertical bar + connector */}
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 20, flexShrink: 0, position: "relative" }}>
                    {/* Connector line above */}
                    {idx > 0 && (
                      <div style={{
                        position: "absolute", top: -6, left: "50%", transform: "translateX(-50%)",
                        width: 2, height: 6,
                        backgroundColor: done || active ? "var(--chart-green)" : "var(--border)",
                        opacity: pending ? 0.3 : 1,
                      }} />
                    )}
                    {/* The card-height bar */}
                    <div style={{
                      width: 4, flex: 1, borderRadius: 2,
                      backgroundColor: barColor,
                      opacity: pending ? 0.3 : 1,
                      ...(pending ? { backgroundImage: "repeating-linear-gradient(180deg, var(--border) 0, var(--border) 4px, transparent 4px, transparent 8px)", backgroundColor: "transparent" } : {}),
                    }} />
                    {/* Connector line below */}
                    {!last && (
                      <div style={{
                        position: "absolute", bottom: -6, left: "50%", transform: "translateX(-50%)",
                        width: 2, height: 6,
                        backgroundColor: done && nodes[idx + 1]?.status !== "pending" ? "var(--chart-green)" : "var(--border)",
                        opacity: pending ? 0.3 : 1,
                      }} />
                    )}
                  </div>

                  {/* Card */}
                  <div
                    style={{
                      flex: 1, minWidth: 0, marginLeft: "var(--space-3)",
                      backgroundColor: "var(--card)",
                      borderRadius: "var(--radius-card)",
                      border: active
                        ? "1px solid color-mix(in srgb, var(--chart-amber) 40%, var(--border))"
                        : pending
                        ? "1px dashed var(--border)"
                        : "1px solid var(--border)",
                      opacity: pending ? 0.5 : 1,
                      cursor: pending ? "default" : "pointer",
                      transition: "box-shadow 150ms, border-color 150ms",
                      ...(active ? { boxShadow: "0 0 0 3px color-mix(in srgb, var(--chart-amber) 12%, transparent)" } : {}),
                    }}
                    onClick={() => !pending && setExpandedNode(isOpen ? null : node.type)}
                    onMouseEnter={(e) => {
                      if (!pending) e.currentTarget.style.boxShadow = active
                        ? "0 0 0 3px color-mix(in srgb, var(--chart-amber) 12%, transparent), var(--elevation-xs)"
                        : "var(--elevation-xs)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.boxShadow = active
                        ? "0 0 0 3px color-mix(in srgb, var(--chart-amber) 12%, transparent)"
                        : "none";
                    }}
                  >
                    {/* Card header row */}
                    <div style={{
                      display: "flex", alignItems: "center", gap: "var(--space-3)",
                      padding: "var(--space-3) var(--space-4)",
                    }}>
                      {/* Icon circle */}
                      <div style={{
                        width: 28, height: 28, borderRadius: "50%",
                        backgroundColor: iconBg,
                        display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                        ...(active ? { animation: "lcPulse 2s ease-in-out infinite" } : {}),
                      }}>
                        <Icon style={{ width: 14, height: 14, color: iconColor }} />
                      </div>
                      {/* Label */}
                      <span style={{
                        fontSize: "var(--text-sm)", fontWeight: done || active ? 600 : 400,
                        color: pending ? "var(--muted-foreground)" : "var(--foreground)",
                        flex: 1, lineHeight: "20px",
                      }}>
                        {node.label}
                      </span>
                      {/* Timestamp */}
                      <span style={{ fontSize: "var(--text-xs)", color: "var(--muted-foreground)", fontFamily: FG, whiteSpace: "nowrap" as const }}>
                        {fmtTime(node.timestamp)}
                      </span>
                      {/* Chevron */}
                      {!pending && (isOpen
                        ? <ChevronDown style={{ width: 16, height: 16, color: "var(--muted-foreground)", flexShrink: 0 }} />
                        : <ChevronRight style={{ width: 16, height: 16, color: "var(--muted-foreground)", flexShrink: 0 }} />
                      )}
                    </div>

                    {/* Expanded detail */}
                    {isOpen && !pending && (
                      <div style={{
                        padding: "0 var(--space-4) var(--space-4) var(--space-4)",
                        borderTop: "1px solid var(--border)",
                      }}>
                        <div style={{ paddingTop: "var(--space-3)" }}>
                          <NodeDetail node={node} />
                          {node.entityId && node.entityType !== "threat" && node.status !== "pending" && (
                            <DrawerLink node={node} onOpenDrawer={onOpenDrawer} />
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </CollapsibleSection>

        {/* ─────────────────── STRIKE AI SUGGESTION ─────────────────── */}
        {linkedSuggestion && (
          <CollapsibleSection
            id="strike"
            icon={Zap}
            label="Strike AI Suggestion"
            open={openSections.has("strike")}
            onToggle={() => toggleSection("strike")}
          >
            <ContentCard tintBg="color-mix(in srgb, var(--chart-indigo) 3%, var(--card))">
              {/* Key metrics — 3-col */}
              <KVRow>
                <KVField
                  label="P(Neutralise)"
                  value={`${Math.round(linkedSuggestion.expected_neutralization_probability * 100)}%`}
                  valueColor={linkedSuggestion.expected_neutralization_probability > 0.8 ? "var(--chart-green)" : "var(--chart-amber)"}
                />
                <KVField
                  label="Collateral"
                  value={linkedSuggestion.collateral_risk}
                  valueColor={linkedSuggestion.collateral_risk === "Low" ? "var(--chart-green)" : linkedSuggestion.collateral_risk === "High" ? "var(--chart-red)" : "var(--chart-amber)"}
                />
                <KVField
                  label="Dispatch"
                  value={linkedSuggestion.dispatch_mode === "AUTO_DISPATCH_ELIGIBLE" ? "Auto" : "Review"}
                  valueColor={linkedSuggestion.dispatch_mode === "AUTO_DISPATCH_ELIGIBLE" ? "var(--chart-green)" : "var(--chart-amber)"}
                />
              </KVRow>

              {/* Recommended assets */}
              <SubSectionLabel title="Recommended Assets" />
              <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-2)" }}>
                {linkedSuggestion.recommendedAssets.map((aId: string) => {
                  const asset = assets.find((a) => a.id === aId);
                  return (
                    <span key={aId} style={{
                      fontSize: "var(--text-xs)", fontFamily: FG, fontWeight: 500,
                      padding: "var(--space-1) var(--space-3)", borderRadius: 99,
                      border: "1px solid var(--border)", backgroundColor: "var(--card)", color: "var(--foreground)",
                      lineHeight: "18px",
                    }}>{asset?.name ?? aId}</span>
                  );
                })}
              </div>

              {/* Rationale */}
              {linkedSuggestion.rationale_summary && (
                <>
                  <SubSectionLabel title="Rationale" />
                  <div style={{
                    fontSize: "var(--text-sm)", fontFamily: FG, color: "var(--muted-foreground)", lineHeight: "20px",
                    padding: "var(--space-3) var(--space-4)",
                    backgroundColor: "var(--secondary)", borderRadius: "var(--radius-card)",
                  }}>
                    {linkedSuggestion.rationale_summary}
                  </div>
                </>
              )}

              {/* Feasibility checks — 2x2 grid */}
              <SubSectionLabel title="Feasibility Checks" />
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-3)" }}>
                {([
                  { label: "Range", status: linkedSuggestion.feasibility_summary.range_check },
                  { label: "Altitude", status: linkedSuggestion.feasibility_summary.altitude_check },
                  { label: "Mode Ready", status: linkedSuggestion.feasibility_summary.mode_readiness },
                  { label: "Theatre Rules", status: linkedSuggestion.feasibility_summary.theatre_rules },
                ] as { label: string; status: "PASS" | "FAIL" }[]).map((fc) => (
                  <div key={fc.label} style={{
                    display: "flex", alignItems: "center", gap: "var(--space-2)",
                    padding: "var(--space-3) var(--space-4)",
                    borderRadius: "var(--radius-card)",
                    border: "1px solid var(--border)",
                    backgroundColor: fc.status === "PASS"
                      ? "color-mix(in srgb, var(--chart-green) 4%, var(--card))"
                      : "color-mix(in srgb, var(--chart-red) 4%, var(--card))",
                  }}>
                    <div style={{
                      width: 8, height: 8, borderRadius: "50%",
                      backgroundColor: fc.status === "PASS" ? "var(--chart-green)" : "var(--chart-red)",
                      flexShrink: 0,
                    }} />
                    <span style={{ fontSize: "var(--text-sm)", fontFamily: FG, color: "var(--foreground)", flex: 1, lineHeight: "20px" }}>{fc.label}</span>
                    <span style={{ fontSize: "var(--text-xs)", fontFamily: FG, fontWeight: 600, color: fc.status === "PASS" ? "var(--chart-green)" : "var(--chart-red)" }}>{fc.status}</span>
                  </div>
                ))}
              </div>

              {/* Action buttons */}
              <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)", paddingTop: "var(--space-2)" }}>
                <button style={actionBtn} onClick={() => setActionFeedback("Suggestion held \u2014 audit logged")}>
                  <Flag style={{ width: 14, height: 14 }} /> Hold
                </button>
                <button style={actionBtn} onClick={() => onOpenDrawer("mission-detail", linkedMission?.id ?? linkedSuggestion.id)}>
                  <Target style={{ width: 14, height: 14 }} /> Review
                </button>
                <button
                  style={{ ...actionBtn, color: "var(--chart-red)", borderColor: "var(--chart-red)" }}
                  onClick={() => setActionFeedback("Mission aborted")}
                >
                  <XCircle style={{ width: 14, height: 14 }} /> Abort
                </button>
              </div>
            </ContentCard>
          </CollapsibleSection>
        )}

        {/* ─────────────────── LINKED ENTITIES ─────────────────── */}
        {(linkedMission || linkedAAR) && (
          <CollapsibleSection
            id="linked"
            icon={Link2}
            label="Linked Entities"
            open={openSections.has("linked")}
            onToggle={() => toggleSection("linked")}
          >
            <ContentCard>
              <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
                {linkedMission && (
                  <EntityLinkCard
                    icon={Target}
                    title={linkedMission.name}
                    subtitle={`${linkedMission.id} \u00B7 ${linkedMission.status}`}
                    onClick={() => onOpenDrawer("mission-detail", linkedMission.id)}
                  />
                )}
                {linkedAAR && (
                  <EntityLinkCard
                    icon={FileText}
                    title={`AAR ${linkedAAR.id}`}
                    subtitle={`${linkedAAR.status} \u00B7 ${linkedAAR.missionName}`}
                    onClick={() => onOpenDrawer("aar-detail", linkedAAR.id)}
                  />
                )}
              </div>
            </ContentCard>
          </CollapsibleSection>
        )}

        {/* ─────────────────── EVENT LOG ─────────────────── */}
        {allEvents.length > 0 && (
          <CollapsibleSection
            id="eventlog"
            icon={ScrollText}
            label={`Event Log (${allEvents.length})`}
            open={openSections.has("eventlog")}
            onToggle={() => toggleSection("eventlog")}
          >
            <ContentCard noPadding>
              {allEvents.map((evt, idx) => {
                const ph = phaseOf(evt.event_type);
                return (
                  <div key={evt.event_id} style={{
                    padding: "var(--space-3) var(--space-4)",
                    borderBottom: idx < allEvents.length - 1 ? "1px solid var(--border)" : "none",
                    backgroundColor: idx % 2 === 0 ? "var(--card)" : "var(--secondary)",
                    display: "flex", alignItems: "flex-start", gap: "var(--space-3)",
                  }}>
                    {/* Time */}
                    <span style={{ fontSize: "var(--text-xs)", fontFamily: FG, fontWeight: 600, color: "var(--foreground)", minWidth: 48, flexShrink: 0, lineHeight: "20px" }}>
                      {fmtTime(evt.timestamp)}
                    </span>
                    {/* Phase badge */}
                    <span style={{
                      fontSize: "var(--text-xs)", fontFamily: FG, fontWeight: 600, color: ph.color,
                      backgroundColor: `color-mix(in srgb, ${ph.color} 10%, transparent)`,
                      padding: "var(--space-1) var(--space-2)", borderRadius: "var(--radius-button)",
                      whiteSpace: "nowrap" as const, lineHeight: "18px", flexShrink: 0,
                    }}>{ph.label}</span>
                    {/* Summary + Actor */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: "var(--text-sm)", fontFamily: FG, color: "var(--foreground)", lineHeight: "20px" }}>
                        {evt.summary}
                      </div>
                      <div style={{ fontSize: "var(--text-xs)", fontFamily: FG, color: "var(--muted-foreground)", lineHeight: "18px", marginTop: 4 }}>
                        {evt.actor}
                      </div>
                    </div>
                  </div>
                );
              })}
            </ContentCard>
          </CollapsibleSection>
        )}
      </div>

      {/* ── ACTION FEEDBACK TOAST ── */}
      {actionFeedback && (
        <div
          style={{
            padding: "var(--space-3) var(--space-4)",
            backgroundColor: "color-mix(in srgb, var(--chart-green) 10%, var(--card))",
            borderTop: "1px solid color-mix(in srgb, var(--chart-green) 20%, var(--border))",
            display: "flex", alignItems: "center", gap: "var(--space-3)",
            fontSize: "var(--text-sm)", fontFamily: FG, color: "var(--chart-green)", fontWeight: 600,
            flexShrink: 0,
          }}
        >
          <Check style={{ width: 16, height: 16 }} />
          {actionFeedback}
          <div style={{ flex: 1 }} />
          <button onClick={() => setActionFeedback(null)} style={{ border: "none", background: "none", cursor: "pointer", color: "var(--muted-foreground)", padding: 0 }}>
            <X style={{ width: 14, height: 14 }} />
          </button>
        </div>
      )}

      {/* ── STICKY FOOTER — THREAT ACTIONS ── */}
      <div
        style={{
          display: "flex", alignItems: "center", flexShrink: 0,
          padding: "var(--space-3) var(--space-4)",
          borderTop: "1px solid var(--border)",
          backgroundColor: "var(--card)",
          gap: "var(--space-2)",
        }}
      >
        <button style={actionBtn} onClick={() => setActionFeedback(`${threat.id} queued for reclassification`)}>
          <RefreshCw style={{ width: 14, height: 14 }} /> Reclassify
        </button>
        <button style={actionBtn} onClick={() => setActionFeedback(`${threat.id} marked Friendly`)}>
          <ShieldCheck style={{ width: 14, height: 14 }} /> Mark Friendly
        </button>
        {!linkedMission && (
          <button
            style={{ ...actionBtn, color: "#6172F3", borderColor: "#6172F3", fontWeight: 600 }}
            onClick={() => {
              toast.success("Sent to Strike AI", { description: `${threat.threat_id} queued for mission generation.` });
              setActionFeedback(`${threat.threat_id} sent to Strike AI for mission generation`);
            }}
          >
            <Zap style={{ width: 14, height: 14 }} /> Send to Strike
          </button>
        )}
        <div style={{ flex: 1 }} />
        <button
          style={{ ...actionBtn, color: "var(--chart-red)", borderColor: "var(--chart-red)" }}
          onClick={() => setActionFeedback(`${threat.id} dismissed`)}
        >
          <Trash2 style={{ width: 14, height: 14 }} /> Dismiss
        </button>
      </div>

      <style>{`
        @keyframes lcPulse {
          0%, 100% { box-shadow: 0 0 0 0 color-mix(in srgb, var(--chart-amber) 30%, transparent); }
          50% { box-shadow: 0 0 0 5px transparent; }
        }
      `}</style>
    </div>
  );
}

/* ================================================================== */
/*  Shared action button style                                         */
/* ================================================================== */
const actionBtn: React.CSSProperties = {
  height: 36, padding: "0 var(--space-4)", borderRadius: "var(--radius-button)",
  border: "1px solid var(--border)", backgroundColor: "var(--card)",
  fontSize: "var(--text-sm)", fontFamily: FG, fontWeight: 500,
  cursor: "pointer", color: "var(--foreground)",
  display: "inline-flex", alignItems: "center", gap: "var(--space-2)",
  lineHeight: "20px",
};

/* ================================================================== */
/*  Collapsible Section Wrapper                                        */
/* ================================================================== */
function CollapsibleSection({ id, icon: Icon, label, open, onToggle, children }: {
  id: string; icon: React.ElementType; label: string; open: boolean; onToggle: () => void; children: React.ReactNode;
}) {
  const bg = SECTION_BG[id] ?? "var(--secondary)";
  const iconColor = SECTION_ICON_COLOR[id] ?? "var(--muted-foreground)";

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
      {/* Section Header */}
      <button
        onClick={onToggle}
        style={{
          display: "flex", alignItems: "center", gap: "var(--space-3)",
          background: "none", border: "none", cursor: "pointer", padding: 0,
          width: "100%", textAlign: "left" as const,
        }}
      >
        <div style={{
          width: 32, height: 32, borderRadius: "var(--radius)",
          backgroundColor: bg,
          display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
        }}>
          <Icon style={{ width: 16, height: 16, color: iconColor }} />
        </div>
        <span style={{
          fontSize: "var(--text-base)", fontFamily: FG, fontWeight: 600,
          lineHeight: "24px", color: "var(--foreground)", flex: 1,
        }}>
          {label}
        </span>
        {open
          ? <ChevronDown style={{ width: 20, height: 20, color: "var(--muted-foreground)", flexShrink: 0 }} />
          : <ChevronRight style={{ width: 20, height: 20, color: "var(--muted-foreground)", flexShrink: 0 }} />
        }
      </button>

      {/* Section Body */}
      {open && children}
    </div>
  );
}

/* ================================================================== */
/*  ContentCard                                                        */
/* ================================================================== */
function ContentCard({ children, noPadding, tintBg }: { children: React.ReactNode; noPadding?: boolean; tintBg?: string }) {
  return (
    <div style={{
      backgroundColor: tintBg ?? "var(--card)",
      borderRadius: "var(--radius-card)",
      border: "1px solid var(--border)",
      padding: noPadding ? 0 : "var(--space-8) var(--space-6)",
      display: "flex", flexDirection: "column",
      gap: noPadding ? 0 : "var(--space-8)",
      width: "100%",
      overflow: "hidden",
    }}>
      {children}
    </div>
  );
}

/* ================================================================== */
/*  SubSectionLabel                                                    */
/* ================================================================== */
function SubSectionLabel({ title }: { title: string }) {
  return (
    <div style={{ position: "relative", paddingBottom: "var(--space-2)", width: "100%" }}>
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 1, backgroundColor: "var(--border)" }} />
      <span style={{
        fontSize: "var(--text-xs)", fontFamily: FG, fontWeight: 600,
        lineHeight: "18px", color: "var(--card-foreground)",
      }}>
        {title}
      </span>
    </div>
  );
}

/* ================================================================== */
/*  KVField                                                            */
/* ================================================================== */
function KVField({ label, value, valueColor }: { label: string; value: string; valueColor?: string }) {
  return (
    <div style={{ flex: "1 0 0", minWidth: 0, display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
      <span style={{
        fontSize: "var(--text-xs)", fontFamily: FG, fontWeight: 400,
        lineHeight: "16px", color: "var(--muted-foreground)",
      }}>
        {label}
      </span>
      <span style={{
        fontSize: "var(--text-sm)", fontFamily: FG, fontWeight: 500,
        lineHeight: "20px", color: valueColor || "var(--foreground)",
        wordBreak: "break-word" as const,
      }}>
        {value}
      </span>
    </div>
  );
}

/* ================================================================== */
/*  KVRow                                                              */
/* ================================================================== */
function KVRow({ children, noBorder }: { children: React.ReactNode; noBorder?: boolean }) {
  return (
    <div style={{
      display: "flex", alignItems: "flex-start",
      gap: "var(--space-8)",
      paddingBottom: noBorder ? 0 : "var(--space-4)",
      position: "relative", width: "100%",
    }}>
      {!noBorder && (
        <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 1, backgroundColor: "var(--border)" }} />
      )}
      {children}
    </div>
  );
}

/* ================================================================== */
/*  Score Indicator — wider horizontal bar format                      */
/* ================================================================== */
function ScoreIndicator({ label, value }: { label: string; value: number }) {
  const pct = Math.round(value * 100);
  const c = scoreColor(pct);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
      <span style={{
        fontSize: "var(--text-xs)", fontFamily: FG, color: "var(--muted-foreground)",
        minWidth: 80, textTransform: "capitalize" as const, lineHeight: "18px",
      }}>
        {label.replace(/_/g, " ")}
      </span>
      <div style={{ flex: 1, height: 6, borderRadius: 3, backgroundColor: "var(--muted)", overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${pct}%`, borderRadius: 3, backgroundColor: c, transition: "width 300ms ease" }} />
      </div>
      <span style={{ fontSize: "var(--text-xs)", fontFamily: FG, fontWeight: 600, color: c, minWidth: 32, textAlign: "right" as const }}>
        {pct}%
      </span>
    </div>
  );
}

/* ================================================================== */
/*  Entity Link Card                                                   */
/* ================================================================== */
function EntityLinkCard({ icon: Icon, title, subtitle, onClick }: {
  icon: React.ElementType; title: string; subtitle: string; onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      style={{
        display: "flex", alignItems: "center", width: "100%",
        textAlign: "left" as const, border: "1px solid var(--border)",
        borderRadius: "var(--radius)",
        padding: "var(--space-3) var(--space-4)",
        gap: "var(--space-3)", background: "none", cursor: "pointer",
      }}
      onMouseEnter={(e) => { e.currentTarget.style.borderColor = "var(--primary)"; }}
      onMouseLeave={(e) => { e.currentTarget.style.borderColor = "var(--border)"; }}
    >
      <div style={{
        width: 32, height: 32, borderRadius: "var(--radius)",
        backgroundColor: "var(--secondary)",
        display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
      }}>
        <Icon style={{ width: 16, height: 16, color: "var(--badge-indigo-text)" }} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontSize: "var(--text-sm)", fontFamily: FG, fontWeight: 500,
          color: "var(--foreground)", lineHeight: "20px",
        }}>
          {title}
        </div>
        <div style={{
          fontSize: "var(--text-xs)", fontFamily: FG, fontWeight: 400,
          color: "var(--muted-foreground)", lineHeight: "18px",
        }}>
          {subtitle}
        </div>
      </div>
      <ChevronRight style={{ width: 20, height: 20, color: "var(--muted-foreground)", flexShrink: 0 }} />
    </button>
  );
}

/* ================================================================== */
/*  DrawerLink (inline link inside timeline node detail)               */
/* ================================================================== */
function DrawerLink({ node, onOpenDrawer }: { node: FocusNode; onOpenDrawer: (type: string, id: string) => void }) {
  let type = "", label = "";
  if (node.entityType === "mission" && node.entityId) { type = "mission-detail"; label = "View Mission"; }
  else if (node.entityType === "aar" && node.entityId) { type = "aar-detail"; label = "View AAR"; }
  else return null;
  return (
    <button
      onClick={(e) => { e.stopPropagation(); onOpenDrawer(type, node.entityId!); }}
      style={{
        display: "inline-flex", alignItems: "center", gap: "var(--space-2)",
        border: "none", background: "none", cursor: "pointer",
        fontSize: "var(--text-sm)", fontFamily: FG, fontWeight: 600,
        color: "var(--chart-blue)", padding: "var(--space-2) 0", marginTop: "var(--space-2)",
      }}
    >
      {label} <ExternalLink style={{ width: 14, height: 14 }} />
    </button>
  );
}

/* ================================================================== */
/*  Node Detail (timeline accordion content)                           */
/* ================================================================== */
function NodeDetail({ node }: { node: FocusNode }) {
  const d = node.detail;
  if (node.status === "pending") return <Muted text="Awaiting this step." />;
  switch (node.type) {
    case "detected":
      return <MiniGrid items={[
        ["Source", d.source ?? "\u2014"], ["Confidence", d.confidence ? `${Math.round(d.confidence * 100)}%` : "\u2014"], ["Classification", d.classification ?? "\u2014"],
      ]} />;
    case "classified":
      return <MiniGrid items={[
        ["Classification", d.classification ?? "\u2014"], ["Risk Score", d.riskScore ?? "\u2014"], ["Priority", d.priorityTier ?? "\u2014"],
      ]} />;
    case "ai-recommendation":
      if (!d.riskScore) return <Muted text="No AI recommendation generated." />;
      return <>
        <MiniGrid items={[
          ["Risk", d.riskScore], ["P(Neutralise)", d.probability ? `${Math.round(d.probability * 100)}%` : "\u2014"],
          ["Dispatch", d.dispatchMode?.replace(/_/g, " ") ?? "\u2014"], ["Collateral", d.collateralRisk ?? "\u2014"],
        ]} />
        {d.rationale && <SummaryBox text={d.rationale} />}
      </>;
    case "mission-created":
      if (!d.name) return <Muted text="No mission created." />;
      return <MiniGrid items={[
        ["Mission", d.name], ["Type", d.type ?? "\u2014"], ["Priority", d.priority ?? "\u2014"], ["Assets", d.assets?.length ? `${d.assets.length} assigned` : "\u2014"],
      ]} />;
    case "dispatched":
      if (!d.operator && !d.summary) return <Muted text="Not dispatched yet." />;
      return <><MiniGrid items={[["Operator", d.operator ?? "\u2014"]]} />{d.summary && <SummaryBox text={d.summary} />}</>;
    case "engaged":
      if (!d.summary) return <Muted text="Engagement pending." />;
      return <>{d.score != null && <MiniGrid items={[["Score", d.score]]} />}{d.summary && <SummaryBox text={d.summary} />}</>;
    case "outcome":
      if (!d.outcome) return <Muted text="Awaiting outcome." />;
      return <MiniGrid items={[["Result", d.outcome], ...(d.score != null ? [["Score", String(d.score)]] : [])]} />;
    case "aar-filed":
      if (!d.status) return <Muted text="AAR not yet generated." />;
      return <MiniGrid items={[
        ["Status", d.status], ["Detection", d.detection ?? "\u2014"], ["Neutralisation", d.neutralization ?? "\u2014"], ["Duration", d.totalDuration ?? "\u2014"],
      ]} />;
    default: return null;
  }
}

/* ================================================================== */
/*  MiniGrid — KV pairs in detail expansions                           */
/* ================================================================== */
function MiniGrid({ items }: { items: [string, string | number][] }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-2) var(--space-6)" }}>
      {items.map(([label, value], i) => (
        <div key={i} style={{ display: "flex", flexDirection: "column", gap: "var(--space-1)" }}>
          <span style={{ fontSize: "var(--text-xs)", fontFamily: FG, color: "var(--muted-foreground)", lineHeight: "16px" }}>{label}</span>
          <span style={{ fontSize: "var(--text-sm)", fontFamily: FG, fontWeight: 600, color: "var(--foreground)", lineHeight: "20px" }}>{value}</span>
        </div>
      ))}
    </div>
  );
}

/* ================================================================== */
/*  SummaryBox                                                         */
/* ================================================================== */
function SummaryBox({ text }: { text: string }) {
  return (
    <div style={{
      fontSize: "var(--text-sm)", fontFamily: FG, color: "var(--muted-foreground)", lineHeight: "20px",
      padding: "var(--space-3) var(--space-4)", backgroundColor: "var(--secondary)",
      borderRadius: "var(--radius-card)", marginTop: "var(--space-2)",
    }}>
      {text}
    </div>
  );
}

/* ================================================================== */
/*  Muted                                                              */
/* ================================================================== */
function Muted({ text }: { text: string }) {
  return <span style={{ fontSize: "var(--text-sm)", fontFamily: FG, color: "var(--muted-foreground)", fontStyle: "italic", padding: "var(--space-2) 0", lineHeight: "20px" }}>{text}</span>;
}

/* ================================================================== */
/*  phaseOf                                                            */
/* ================================================================== */
function phaseOf(t: string) {
  if (t.startsWith("INTEL")) return { label: "Intel", color: "var(--chart-amber)" };
  if (t.startsWith("THREAT")) return { label: "Threat", color: "var(--chart-red)" };
  if (t.startsWith("MISSION")) return { label: "Mission", color: "var(--chart-indigo)" };
  if (t.startsWith("ASSET")) return { label: "Asset", color: "var(--chart-cyan)" };
  if (t.startsWith("DRONE") || t.startsWith("SWARM")) return { label: "Engagement", color: "var(--chart-violet)" };
  if (t.startsWith("AAR")) return { label: "AAR", color: "var(--chart-green)" };
  return { label: "System", color: "var(--muted-foreground)" };
}

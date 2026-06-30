/**
 * SentinelPanel — Threats / Intel AI panel for the Atmos Hydra map.
 *
 * Replaces the old ThreatsPanel + ThreatLifecyclePanel.
 * Supports LIST view + in-panel DETAIL view with full threat inspection.
 */

import { confidenceBand } from "../../data/confidence";
import React, { useState, useMemo, useEffect } from "react";
import {
  Shield, AlertTriangle, Radio, MapPin, Clock, Activity,
  Zap, Target, ChevronRight, ExternalLink, Crosshair,
  Sparkles, RefreshCw, ShieldCheck, Trash2, ArrowRight,
} from "lucide-react";
import { toast } from "sonner";
import {
  PanelShell, PanelFilterBar, LifecycleBadge, PriorityBadge, MetaItem,
  EmptyState, FocusMapButton, ConfirmationDialog, getLifecycleColor, formatTimestamp,
} from "./panel-shared";
import {
  threats, missions, allIntelObjects, aiSuggestions, operationalTimelineEvents,
  formatTimeOnly,
  type Threat, type Mission,
} from "../../data/mock-data";

const FG = "'Figtree', sans-serif";

/* ================================================================== */
/*  Props                                                              */
/* ================================================================== */

export interface SentinelPanelProps {
  onClose: () => void;
  initialThreatId?: string | null;
  onFocusMap: (id: string) => void;
  onOpenIntelFiltered: (intelIds: string[]) => void;
  onSendToStrike: (threatId: string) => void;
}

/* ================================================================== */
/*  Micro-components                                                   */
/* ================================================================== */

function KV({ label, value, valueColor }: { label: string; value: string; valueColor?: string }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4, flex: "1 0 0", minWidth: 0 }}>
      <span style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", fontFamily: FG }}>{label}</span>
      <span style={{ fontSize: "var(--text-sm)", fontWeight: 500, color: valueColor || "var(--foreground)", fontFamily: FG }}>{value}</span>
    </div>
  );
}

function SectionCard({ title, icon: Icon, children, action }: { title: string; icon: React.ElementType; children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div style={{ padding: "var(--space-4)", borderRadius: "var(--radius-card)", border: "1px solid var(--border)", backgroundColor: "var(--card)" }}>
      <div className="flex items-center" style={{ gap: "var(--space-2)", marginBottom: "var(--space-3)" }}>
        <Icon style={{ width: 14, height: 14, color: "var(--muted-foreground)" }} />
        <span style={{ fontSize: "var(--text-xs)", fontWeight: 600, color: "var(--foreground)", fontFamily: FG, flex: 1 }}>{title}</span>
        {action}
      </div>
      {children}
    </div>
  );
}

/* ================================================================== */
/*  Helpers                                                            */
/* ================================================================== */

const FILTER_MAP: Record<string, string> = {
  "All": "All",
  "TRACKED": "TRACKED",
  "CLASSIFIED": "CLASSIFIED",
  "High Conf": "HIGH_CONFIDENCE",
  "LOST": "LOST",
};

function matchesFilter(t: Threat, filter: string): boolean {
  if (filter === "All") return true;
  if (filter === "TRACKED") return t.lifecycle_state === "TRACKED";
  if (filter === "CLASSIFIED") return t.lifecycle_state === "CLASSIFIED";
  if (filter === "HIGH_CONFIDENCE") return t.lifecycle_state === "HIGH_CONFIDENCE_THREAT";
  if (filter === "LOST") return t.lifecycle_state === "LOST";
  return true;
}

function sortThreats(list: Threat[], sort: string): Threat[] {
  const sorted = [...list];
  switch (sort) {
    case "severity":
      return sorted.sort((a, b) => b.severity_score - a.severity_score);
    case "confidence":
      return sorted.sort((a, b) => b.confidence_score - a.confidence_score);
    case "recent":
      return sorted.sort((a, b) => new Date(b.lastUpdated).getTime() - new Date(a.lastUpdated).getTime());
    default:
      return sorted;
  }
}

function severityBar(value: number, max: number = 100): React.ReactNode {
  const pct = Math.round((value / max) * 100);
  const filled = Math.round(pct / 10);
  const empty = 10 - filled;
  const bar = "\u2588".repeat(filled) + "\u2591".repeat(empty);
  return (
    <span style={{ fontFamily: "monospace", fontSize: 12, letterSpacing: 1 }}>{bar}</span>
  );
}

/* ================================================================== */
/*  ThreatCard — list item                                             */
/* ================================================================== */

function ThreatCard({
  threat,
  onSelect,
  onFocusMap,
}: {
  threat: Threat;
  onSelect: () => void;
  onFocusMap: () => void;
}) {
  const linkedMission = missions.find(m => m.linked_threat_id === threat.id);
  const intelCount = threat.associated_intel_ids.length;

  const lcColor = getLifecycleColor(threat.lifecycle_state);

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onSelect}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onSelect(); } }}
      className="flex items-center"
      style={{
        width: "100%",
        padding: "var(--space-3)",
        borderRadius: "var(--radius-card)",
        border: "1px solid var(--border)",
        borderLeft: `3px solid ${lcColor}`,
        backgroundColor: "var(--card)",
        cursor: "pointer",
        gap: "var(--space-3)",
        transition: "box-shadow 100ms ease",
      }}
      onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.boxShadow = "var(--elevation-card)"; }}
      onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.boxShadow = "none"; }}
    >
      {/* Left: icon */}
      <AlertTriangle style={{ width: 16, height: 16, color: lcColor, flexShrink: 0 }} />

      {/* Middle: two rows */}
      <div className="flex flex-col flex-1" style={{ minWidth: 0, gap: 4 }}>
        {/* Row 1: ID + badges */}
        <div className="flex items-center" style={{ gap: "var(--space-1)", flexWrap: "wrap" }}>
          <span style={{ fontSize: "var(--text-xs)", fontWeight: 600, color: "var(--foreground)", fontFamily: FG }}>
            {threat.threat_id}
          </span>
          <LifecycleBadge state={threat.lifecycle_state} />
          <PriorityBadge tier={threat.priorityTier} />
          {intelCount > 0 && (
            <span style={{
              fontSize: 12, fontFamily: FG, fontWeight: 500,
              padding: "0px 4px", borderRadius: "var(--radius)",
              border: "1px solid var(--border)", color: "var(--muted-foreground)",
              backgroundColor: "var(--secondary)",
            }}>
              {intelCount} intel
            </span>
          )}
        </div>
        {/* Row 2: compact meta */}
        <span style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", fontFamily: FG }}>
          {threat.classification} · {Math.round(threat.confidence_score * 100)}% conf · {threat.current_position.alt}m · {threat.heading}°
          {linkedMission
            ? ` · ${linkedMission.name} (${linkedMission.strike_state})`
            : " · No mission"
          }
        </span>
      </div>

      {/* Right: chevron */}
      <ChevronRight style={{ width: 14, height: 14, color: "var(--muted-foreground)", flexShrink: 0 }} />
    </div>
  );
}

/* ================================================================== */
/*  ThreatDetail — detail view                                         */
/* ================================================================== */

function ThreatDetail({
  threat,
  onBack,
  onClose,
  onFocusMap,
  onOpenIntelFiltered,
  onSendToStrike,
}: {
  threat: Threat;
  onBack: () => void;
  onClose: () => void;
  onFocusMap: (id: string) => void;
  onOpenIntelFiltered: (ids: string[]) => void;
  onSendToStrike: (id: string) => void;
}) {
  const [confirmAction, setConfirmAction] = useState<null | { type: "reclassify" | "friendly" | "dismiss"; threatId: string }>(null);

  const linkedMission = missions.find(m => m.linked_threat_id === threat.id);
  const linkedIntel = allIntelObjects.filter(io => threat.associated_intel_ids.includes(io.id));
  const sp = threat.sentinel_processing;

  const driverEntries: { label: string; key: keyof typeof sp.severity_drivers }[] = [
    { label: "Intent", key: "intent" },
    { label: "Capability", key: "capability" },
    { label: "Proximity", key: "proximity" },
    { label: "Protected Zone Risk", key: "protected_zone_risk" },
    { label: "Trajectory Risk", key: "trajectory_risk" },
  ];

  function handleConfirm(reason: string) {
    if (!confirmAction) return;
    const labels: Record<string, string> = {
      reclassify: "Threat reclassified",
      friendly: "Threat marked as friendly",
      dismiss: "Threat dismissed",
    };
    toast.success(`${labels[confirmAction.type]}${reason ? ` — ${reason}` : ""}`);
    setConfirmAction(null);
  }

  const canSendToStrike = threat.confidence_score >= 0.5;

  return (
    <PanelShell
      title={threat.threat_id}
      subtitle={threat.classification}
      onClose={onClose}
      onBack={onBack}
    >
      <div className="flex flex-col" style={{ gap: "var(--space-3)", padding: "var(--space-4)" }}>

        {/* Section 1: Threat Summary */}
        <SectionCard title="Threat Summary" icon={Shield}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-3)" }}>
            <KV label="Threat ID" value={threat.threat_id} />
            <KV label="Classification" value={threat.classification} />
            <KV label="Confidence" value={`${confidenceBand(threat.confidence_score)}`} />
            <KV label="Severity Score" value={String(threat.severity_score)} />
            <KV label="Priority Tier" value={threat.priorityTier} valueColor={
              threat.priorityTier === "Critical" ? "var(--chart-red)" :
              threat.priorityTier === "High" ? "var(--chart-amber)" :
              "var(--foreground)"
            } />
            <KV label="Lifecycle State" value={threat.lifecycle_state.replace(/_/g, " ")} valueColor={getLifecycleColor(threat.lifecycle_state)} />
          </div>
        </SectionCard>

        {/* Section 2: Current Track */}
        <SectionCard title="Current Track" icon={Crosshair}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-3)" }}>
            <KV label="Latitude" value={String(threat.current_position.lat)} />
            <KV label="Longitude" value={String(threat.current_position.lng)} />
            <KV label="Altitude" value={`${threat.current_position.alt}m`} />
            <KV label="Heading" value={`${threat.heading}°`} />
            <KV label="Speed" value={`${threat.speed} m/s`} />
            <KV label="Last Updated" value={formatTimestamp(threat.lastUpdated)} />
          </div>
          {threat.isSwarm && (
            <div className="flex items-center" style={{ gap: "var(--space-2)", marginTop: "var(--space-3)" }}>
              <span style={{
                fontSize: 12, fontFamily: FG, fontWeight: 600,
                padding: "4px 8px", borderRadius: "var(--radius)",
                backgroundColor: "var(--badge-error-bg)", color: "var(--badge-error-text)",
              }}>
                SWARM
              </span>
              <span style={{ fontSize: "var(--text-xs)", color: "var(--muted-foreground)", fontFamily: FG }}>
                {threat.swarmCount ?? threat.swarmMembers?.length ?? 0} members
              </span>
            </div>
          )}
        </SectionCard>

        {/* Section 3: Linked Intel Objects */}
        <SectionCard
          title={`Source Intel (${linkedIntel.length})`}
          icon={Radio}
          action={
            linkedIntel.length > 0 ? (
              <button
                onClick={() => onOpenIntelFiltered(threat.associated_intel_ids)}
                className="flex items-center"
                style={{
                  gap: 4, border: "none", background: "none", cursor: "pointer", padding: 0,
                  fontSize: "var(--text-2xs)", fontFamily: FG, fontWeight: 500, color: "var(--chart-indigo)",
                }}
              >
                Open filtered Intel Stream <ExternalLink style={{ width: 10, height: 10 }} />
              </button>
            ) : undefined
          }
        >
          {linkedIntel.length === 0 ? (
            <span style={{ fontSize: "var(--text-xs)", color: "var(--muted-foreground)", fontFamily: FG }}>No linked intel objects</span>
          ) : (
            <div className="flex flex-col" style={{ gap: "var(--space-2)" }}>
              {linkedIntel.map((io) => (
                <div
                  key={io.id}
                  className="flex items-center"
                  style={{
                    gap: "var(--space-2)", padding: "var(--space-2)",
                    borderRadius: "var(--radius)", border: "1px solid var(--border)",
                    backgroundColor: "var(--background)",
                  }}
                >
                  <Radio style={{ width: 12, height: 12, color: "var(--muted-foreground)", flexShrink: 0 }} />
                  <span style={{ fontSize: "var(--text-xs)", fontWeight: 500, color: "var(--foreground)", fontFamily: FG, flex: 1 }}>
                    {io.intel_id}
                  </span>
                  <span style={{
                    fontSize: 8, fontFamily: FG, fontWeight: 500,
                    padding: "0px var(--space-1)", borderRadius: "var(--radius)",
                    border: "1px solid var(--border)", color: "var(--muted-foreground)",
                    backgroundColor: "var(--secondary)", letterSpacing: "0.04em",
                  }}>
                    {io.source_type === "SITUATION_REPORT" ? "SITREP" : io.source_type}
                  </span>
                  <span style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", fontFamily: FG }}>
                    {Math.round(io.source_confidence * 100)}%
                  </span>
                  <span style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", fontFamily: FG }}>
                    {formatTimestamp(io.observation_timestamp)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </SectionCard>

        {/* Section 4: Intel AI Explanation */}
        <SectionCard title="Intel AI Explanation" icon={Sparkles}>
          {/* Severity Drivers */}
          <div style={{ marginBottom: "var(--space-4)" }}>
            <span style={{ fontSize: "var(--text-2xs)", fontWeight: 600, color: "var(--muted-foreground)", fontFamily: FG, letterSpacing: "0.05em" }}>
              Severity Drivers
            </span>
            <div className="flex flex-col" style={{ gap: "var(--space-2)", marginTop: "var(--space-2)" }}>
              {driverEntries.map(({ label, key }) => {
                const val = sp.severity_drivers[key];
                const filled = Math.round(val / 10);
                const empty = 10 - filled;
                return (
                  <div key={key} className="flex items-center" style={{ gap: "var(--space-3)" }}>
                    <span style={{ fontSize: "var(--text-xs)", color: "var(--foreground)", fontFamily: FG, width: 130, flexShrink: 0 }}>
                      {label}
                    </span>
                    <span style={{
                      fontFamily: "monospace", fontSize: 12, letterSpacing: 1,
                      color: val >= 70 ? "var(--chart-red)" : val >= 40 ? "var(--chart-amber)" : "var(--chart-green)",
                    }}>
                      {"\u2588".repeat(filled)}{"\u2591".repeat(empty)}
                    </span>
                    <span style={{ fontSize: "var(--text-xs)", fontWeight: 500, color: "var(--foreground)", fontFamily: FG, width: 28, textAlign: "right" }}>
                      {val}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Confidence Factors */}
          <div style={{ marginBottom: "var(--space-4)" }}>
            <span style={{ fontSize: "var(--text-2xs)", fontWeight: 600, color: "var(--muted-foreground)", fontFamily: FG, letterSpacing: "0.05em" }}>
              Confidence Factors
            </span>
            <div style={{ marginTop: "var(--space-2)" }}>
              <div className="flex items-center" style={{
                gap: "var(--space-3)", padding: "var(--space-1) 0",
                borderBottom: "1px solid var(--border)",
              }}>
                <span style={{ fontSize: "var(--text-2xs)", fontWeight: 600, color: "var(--muted-foreground)", fontFamily: FG, flex: 1 }}>Factor</span>
                <span style={{ fontSize: "var(--text-2xs)", fontWeight: 600, color: "var(--muted-foreground)", fontFamily: FG, width: 50, textAlign: "right" }}>Weight</span>
                <span style={{ fontSize: "var(--text-2xs)", fontWeight: 600, color: "var(--muted-foreground)", fontFamily: FG, width: 90, textAlign: "right" }}>Contribution</span>
              </div>
              {sp.confidence_factors.map((cf, i) => (
                <div key={i} className="flex items-center" style={{
                  gap: "var(--space-3)", padding: "var(--space-1) 0",
                  borderBottom: "1px solid var(--border)",
                }}>
                  <span style={{ fontSize: "var(--text-xs)", color: "var(--foreground)", fontFamily: FG, flex: 1 }}>{cf.factor}</span>
                  <span style={{ fontSize: "var(--text-xs)", color: "var(--muted-foreground)", fontFamily: FG, width: 50, textAlign: "right" }}>{cf.weight}</span>
                  <span style={{ fontSize: "var(--text-xs)", fontWeight: 500, color: "var(--chart-green)", fontFamily: FG, width: 90, textAlign: "right" }}>{cf.contribution}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Association Trace */}
          <div>
            <span style={{ fontSize: "var(--text-2xs)", fontWeight: 600, color: "var(--muted-foreground)", fontFamily: FG, letterSpacing: "0.05em" }}>
              Association Trace
            </span>
            <div className="flex flex-col" style={{ gap: "var(--space-2)", marginTop: "var(--space-2)" }}>
              <div className="flex items-center" style={{ gap: "var(--space-2)" }}>
                <span style={{ fontSize: "var(--text-xs)", color: "var(--muted-foreground)", fontFamily: FG }}>Latest result:</span>
                <span style={{ fontSize: "var(--text-xs)", fontWeight: 500, color: "var(--foreground)", fontFamily: FG }}>{sp.association_trace.latest_result}</span>
              </div>
              <div className="flex items-center" style={{ gap: "var(--space-2)" }}>
                <span style={{ fontSize: "var(--text-xs)", color: "var(--muted-foreground)", fontFamily: FG }}>Association score:</span>
                <span style={{ fontSize: "var(--text-xs)", fontWeight: 500, color: "var(--foreground)", fontFamily: FG }}>{sp.association_trace.association_score}</span>
              </div>
              <div className="flex flex-col" style={{ gap: "var(--space-1)", marginTop: "var(--space-1)" }}>
                <span style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", fontFamily: FG }}>Contributors:</span>
                {sp.association_trace.contributors.map((c, i) => (
                  <div key={i} className="flex items-center" style={{ gap: "var(--space-2)", paddingLeft: "var(--space-2)" }}>
                    <span style={{ fontSize: "var(--text-xs)", color: "var(--foreground)", fontFamily: FG, flex: 1 }}>{c.name}</span>
                    <span style={{ fontSize: "var(--text-xs)", fontWeight: 500, color: "var(--chart-indigo)", fontFamily: FG }}>{c.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </SectionCard>

        {/* Section 5: State History */}
        <SectionCard title="State History" icon={Activity}>
          <div className="flex flex-col" style={{ gap: 0 }}>
            {threat.state_history.map((sh, i) => (
              <div key={i} className="flex" style={{ gap: "var(--space-3)", position: "relative" }}>
                {/* Timeline line */}
                {i < threat.state_history.length - 1 && (
                  <div style={{
                    position: "absolute", left: 24, top: 18, bottom: 0, width: 1,
                    backgroundColor: "var(--border)",
                  }} />
                )}
                {/* Time */}
                <span style={{
                  fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", fontFamily: FG,
                  width: 40, flexShrink: 0, paddingTop: 4,
                }}>
                  {formatTimestamp(sh.timestamp)}
                </span>
                {/* Dot */}
                <div style={{
                  width: 8, height: 8, borderRadius: "50%",
                  backgroundColor: getLifecycleColor(sh.state),
                  flexShrink: 0, marginTop: 4,
                }} />
                {/* Content */}
                <div className="flex flex-col" style={{ gap: 0, paddingBottom: "var(--space-3)", flex: 1, minWidth: 0 }}>
                  <span style={{ fontSize: "var(--text-xs)", fontWeight: 600, color: getLifecycleColor(sh.state), fontFamily: FG }}>
                    {sh.state.replace(/_/g, " ")}
                  </span>
                  {sh.note && (
                    <span style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", fontFamily: FG }}>
                      {sh.note}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </SectionCard>

        {/* Section 6: Strike Status */}
        <SectionCard title="Strike Status" icon={Zap}>
          {linkedMission ? (
            <div className="flex flex-col" style={{ gap: "var(--space-2)" }}>
              <div className="flex items-center" style={{ gap: "var(--space-2)" }}>
                <span style={{ fontSize: "var(--text-sm)", fontWeight: 600, color: "var(--foreground)", fontFamily: FG }}>
                  {linkedMission.name}
                </span>
                <span style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", fontFamily: FG }}>
                  {linkedMission.id}
                </span>
              </div>
              <div className="flex items-center" style={{ gap: "var(--space-2)" }}>
                <span style={{
                  fontSize: 12, fontFamily: FG, fontWeight: 500,
                  padding: "0px 8px", borderRadius: "var(--radius)",
                  border: "1px solid var(--border)", color:
                    linkedMission.strike_state === "ACTIVE" ? "var(--chart-green)" :
                    linkedMission.strike_state === "COMPLETED" ? "var(--muted-foreground)" :
                    "var(--chart-amber)",
                  backgroundColor: "var(--secondary)",
                }}>
                  {linkedMission.strike_state}
                </span>
                <span style={{ fontSize: "var(--text-xs)", color: "var(--muted-foreground)", fontFamily: FG }}>
                  P(N) {Math.round(linkedMission.expected_neutralization_probability * 100)}%
                </span>
              </div>
              <span style={{ fontSize: "var(--text-2xs)", color: "var(--chart-indigo)", fontFamily: FG, fontWeight: 500, marginTop: "var(--space-1)" }}>
                Open in Strike panel
              </span>
            </div>
          ) : (
            <div className="flex flex-col" style={{ gap: "var(--space-2)" }}>
              <span style={{ fontSize: "var(--text-xs)", color: "var(--muted-foreground)", fontFamily: FG }}>
                No mission linked
              </span>
              <button
                onClick={() => onSendToStrike(threat.id)}
                disabled={!canSendToStrike}
                title={!canSendToStrike ? "Confidence too low for mission generation" : undefined}
                className="flex items-center"
                style={{
                  gap: "var(--space-2)", border: "1px solid var(--border)", borderRadius: "var(--radius)",
                  padding: "var(--space-2) var(--space-3)", cursor: canSendToStrike ? "pointer" : "not-allowed",
                  backgroundColor: canSendToStrike ? "var(--foreground)" : "var(--secondary)",
                  color: canSendToStrike ? "var(--background)" : "var(--muted-foreground)",
                  fontSize: "var(--text-xs)", fontFamily: FG, fontWeight: 500, width: "fit-content",
                  opacity: canSendToStrike ? 1 : 0.5,
                }}
              >
                <Zap style={{ width: 12, height: 12 }} />
                Send to Strike
              </button>
            </div>
          )}
        </SectionCard>
      </div>

      {/* Actions Footer */}
      <div
        className="shrink-0 flex items-center"
        style={{
          gap: "var(--space-2)", padding: "var(--space-3) var(--space-4)",
          borderTop: "1px solid var(--border)", backgroundColor: "var(--card)",
        }}
      >
        <button
          onClick={() => onFocusMap(threat.id)}
          className="flex items-center"
          style={{
            gap: "var(--space-1)", height: 30, padding: "0 var(--space-3)",
            border: "1px solid var(--border)", borderRadius: "var(--radius-button)",
            backgroundColor: "var(--card)", cursor: "pointer",
            fontSize: "var(--text-xs)", fontFamily: FG, fontWeight: 500, color: "var(--card-foreground)",
          }}
        >
          <Crosshair style={{ width: 12, height: 12 }} />
          Focus on Map
        </button>
        <button
          onClick={() => setConfirmAction({ type: "reclassify", threatId: threat.id })}
          className="flex items-center"
          style={{
            gap: "var(--space-1)", height: 30, padding: "0 var(--space-3)",
            border: "1px solid var(--border)", borderRadius: "var(--radius-button)",
            backgroundColor: "var(--card)", cursor: "pointer",
            fontSize: "var(--text-xs)", fontFamily: FG, fontWeight: 500, color: "var(--card-foreground)",
          }}
        >
          <RefreshCw style={{ width: 12, height: 12 }} />
          Reclassify
        </button>
        <button
          onClick={() => setConfirmAction({ type: "friendly", threatId: threat.id })}
          className="flex items-center"
          style={{
            gap: "var(--space-1)", height: 30, padding: "0 var(--space-3)",
            border: "1px solid var(--border)", borderRadius: "var(--radius-button)",
            backgroundColor: "var(--card)", cursor: "pointer",
            fontSize: "var(--text-xs)", fontFamily: FG, fontWeight: 500, color: "var(--card-foreground)",
          }}
        >
          <ShieldCheck style={{ width: 12, height: 12 }} />
          Mark Friendly
        </button>
        <div style={{ flex: 1 }} />
        <button
          onClick={() => setConfirmAction({ type: "dismiss", threatId: threat.id })}
          className="flex items-center"
          style={{
            gap: "var(--space-1)", height: 30, padding: "0 var(--space-3)",
            border: "1px solid var(--border)", borderRadius: "var(--radius-button)",
            backgroundColor: "var(--card)", cursor: "pointer",
            fontSize: "var(--text-xs)", fontFamily: FG, fontWeight: 500, color: "var(--destructive)",
          }}
        >
          <Trash2 style={{ width: 12, height: 12 }} />
          Dismiss
        </button>
      </div>

      {/* Confirmation Dialog */}
      {confirmAction?.type === "reclassify" && (
        <ConfirmationDialog
          title="Reclassify Threat"
          reasonRequired
          confirmLabel="Confirm"
          onConfirm={handleConfirm}
          onCancel={() => setConfirmAction(null)}
        />
      )}
      {confirmAction?.type === "friendly" && (
        <ConfirmationDialog
          title="Mark as Friendly"
          description="This will downgrade the threat."
          reasonRequired
          confirmLabel="Confirm"
          onConfirm={handleConfirm}
          onCancel={() => setConfirmAction(null)}
        />
      )}
      {confirmAction?.type === "dismiss" && (
        <ConfirmationDialog
          title="Dismiss Threat"
          reasonRequired
          confirmLabel="Dismiss"
          confirmDestructive
          onConfirm={handleConfirm}
          onCancel={() => setConfirmAction(null)}
        />
      )}
    </PanelShell>
  );
}

/* ================================================================== */
/*  SentinelPanel — main export                                        */
/* ================================================================== */

export function SentinelPanel({
  onClose,
  initialThreatId,
  onFocusMap,
  onOpenIntelFiltered,
  onSendToStrike,
}: SentinelPanelProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("severity");

  /* Sync with initialThreatId prop */
  useEffect(() => {
    if (initialThreatId) {
      setSelectedId(initialThreatId);
    }
  }, [initialThreatId]);

  /* Derive chip label from internal filter value */
  const activeChip = useMemo(() => {
    const entry = Object.entries(FILTER_MAP).find(([, v]) => v === filter);
    return entry ? entry[0] : "All";
  }, [filter]);

  /* Filtered + sorted threats */
  const filteredThreats = useMemo(() => {
    let list = threats.filter(t => matchesFilter(t, filter));
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(t =>
        t.threat_id.toLowerCase().includes(q) ||
        t.classification.toLowerCase().includes(q) ||
        t.lifecycle_state.toLowerCase().includes(q)
      );
    }
    return sortThreats(list, sort);
  }, [filter, search, sort]);

  /* Detail view */
  if (selectedId) {
    const threat = threats.find(t => t.id === selectedId);
    if (!threat) {
      return (
        <PanelShell title="Threat not found" onClose={onClose} onBack={() => setSelectedId(null)}>
          <EmptyState text="The selected threat could not be found." />
        </PanelShell>
      );
    }
    return (
      <ThreatDetail
        threat={threat}
        onBack={() => setSelectedId(null)}
        onClose={onClose}
        onFocusMap={onFocusMap}
        onOpenIntelFiltered={onOpenIntelFiltered}
        onSendToStrike={onSendToStrike}
      />
    );
  }

  /* List view */
  return (
    <PanelShell
      title="Threats — Intel AI"
      subtitle="Fused tracks and classifications"
      onClose={onClose}
      liveIndicator
    >
      <PanelFilterBar
        chips={["All", "TRACKED", "CLASSIFIED", "High Conf", "LOST"]}
        activeChip={activeChip}
        onChipChange={(chip) => setFilter(FILTER_MAP[chip] || "All")}
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search threats..."
        sortOptions={[
          { label: "Severity", value: "severity" },
          { label: "Confidence", value: "confidence" },
          { label: "Recent", value: "recent" },
        ]}
        activeSort={sort}
        onSortChange={setSort}
      />
      <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)", padding: "var(--space-3) var(--space-4)" }}>
        {filteredThreats.length === 0 ? (
          <EmptyState text="No threats match the current filters." />
        ) : (
          filteredThreats.map((t) => (
            <ThreatCard
              key={t.id}
              threat={t}
              onSelect={() => setSelectedId(t.id)}
              onFocusMap={() => onFocusMap(t.id)}
            />
          ))
        )}
      </div>
    </PanelShell>
  );
}

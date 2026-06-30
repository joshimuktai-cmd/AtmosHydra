/**
 * MissionReportPage — After-Action Report (AAR) for completed missions.
 *
 * Pixel-perfect layout: 960px centred, 4px spacing grid, Figtree only,
 * all colour via CSS vars from theme.css, radius capped at 4px, black CTAs.
 *
 * Tables use compact 8px/12px cell padding. Each section is visually distinct
 * with a subtle card-like background or bordered container.
 */
import React, { useState } from "react";
import { useParams, useNavigate } from "react-router";
import {
  Target, Clock, Zap, Bot, Play, CheckCircle2, Shield, BarChart3, Brain,
  ChevronLeft, Download,
} from "lucide-react";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "../ui/table";
import {
  missions, assets, aars,
  neutralizationEvents,
  formatTimestamp, formatTimeOnly,
} from "../../data/mock-data";
import { PageHeader, PrimaryCTAButton, OutlineActionButton } from "../shared/PageHeader";
import { StatusBadge, statusToColor } from "../shared/StatusBadge";
import { useRBAC } from "../shared/RBACContext";

const FG = "'Figtree', sans-serif";

/* ------------------------------------------------------------------ */
/*  Compact table cell overrides (merge with Table component defaults) */
/* ------------------------------------------------------------------ */
const thCompact: React.CSSProperties = {
  padding: "var(--space-2) var(--space-3)",
  fontSize: "var(--text-2xs)",
  fontWeight: "var(--font-weight-medium)" as any,
  color: "var(--muted-foreground)",
  lineHeight: "16px",
};

const tdCompact: React.CSSProperties = {
  padding: "var(--space-2) var(--space-3)",
  fontSize: "var(--text-xs)",
  lineHeight: "18px",
  color: "var(--foreground)",
};

const tdCompactMuted: React.CSSProperties = {
  ...tdCompact,
  color: "var(--muted-foreground)",
  fontSize: "var(--text-2xs)",
};

const tdCompactMedium: React.CSSProperties = {
  ...tdCompact,
  fontWeight: "var(--font-weight-medium)" as any,
};

/* ================================================================== */
/*  Component                                                          */
/* ================================================================== */
export function MissionReportPage() {
  const { missionId } = useParams();
  const navigate = useNavigate();
  const { canAddRemarks, canFinalize, roleGateTooltip } = useRBAC() as any;
  const mission = missions.find((m) => m.id === missionId);
  const aar = aars.find((a) => a.missionId === missionId);
  const [remarks, setRemarks] = useState(aar?.commandRemarks || "");
  const isFinalized = aar?.status === "Finalized" || aar?.status === "Archived";

  /* ---- Empty state ---- */
  if (!mission || !aar) {
    return (
      <div className="flex items-center justify-center h-full" style={{ fontFamily: FG }}>
        <div style={{ textAlign: "center", maxWidth: 360 }}>
          <div
            className="flex items-center justify-center"
            style={{
              width: 48, height: 48, borderRadius: "var(--radius)",
              backgroundColor: "var(--muted)", margin: "0 auto var(--space-4)",
            }}
          >
            <ChevronLeft style={{ width: 20, height: 20, color: "var(--muted-foreground)" }} />
          </div>
          <span style={{ fontSize: "var(--text-base)", fontWeight: 600, color: "var(--foreground)", fontFamily: FG, display: "block", marginBottom: "var(--space-1)" }}>
            Mission Report Not Available
          </span>
          <span style={{ fontSize: "var(--text-xs)", color: "var(--muted-foreground)", fontFamily: FG, display: "block", marginBottom: "var(--space-4)" }}>
            No AAR has been generated for this mission yet.
          </span>
          <button
            onClick={() => navigate(missionId ? `/missions/${missionId}` : "/missions")}
            style={{
              display: "inline-flex", alignItems: "center", gap: "var(--space-1)",
              height: 36, padding: "0 var(--space-4)", borderRadius: "var(--radius-button)",
              border: "1px solid var(--border)", backgroundColor: "var(--card)",
              fontSize: "var(--text-xs)", fontFamily: FG, fontWeight: 500,
              color: "var(--foreground)", cursor: "pointer",
            }}
          >
            <ChevronLeft style={{ width: 14, height: 14 }} />
            Back to Mission
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full" style={{ fontFamily: FG }}>
      {/* ── Header ──────────────────────────────────────────────── */}
      <PageHeader
        breadcrumbs={[
          { label: "Missions", href: "/missions" },
          { label: mission.name, href: `/missions/${mission.id}` },
          { label: "Mission Report" },
        ]}
        title="Mission Report"
        subtitle={`${aar.id} · ${mission.name} (${mission.id}) · Threat: ${aar.threatId} · ${aar.date}`}
        showAvatar={false}
        showIconButtons={false}
        rightActions={
          <div className="flex items-center" style={{ gap: "var(--space-2)" }}>
            <OutlineActionButton
              icon={<Download style={{ width: 14, height: 14 }} />}
              label="Export PDF"
            />
            {aar.status === "Draft" && (
              <div className="flex items-center" style={{ gap: "var(--space-2)" }}>
                <OutlineActionButton
                  icon={<CheckCircle2 style={{ width: 14, height: 14 }} />}
                  label="Finalize"
                />
                <PrimaryCTAButton
                  icon={<Shield style={{ width: 14, height: 14 }} />}
                  label="Archive Mission"
                />
              </div>
            )}
          </div>
        }
      />

      {/* ── Scrollable body ─────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto" style={{ backgroundColor: "var(--background)" }}>
        <div style={{
          maxWidth: 960,
          margin: "0 auto",
          padding: "var(--space-6) var(--space-6) var(--space-12)",
          display: "flex",
          flexDirection: "column",
          gap: "var(--space-8)",
        }}>

          {/* ══════════════════════════════════════════════════════ */}
          {/* A. ENGAGEMENT SUMMARY                                  */}
          {/* ══════════════════════════════════════════════════════ */}
          <ReportSection
            index="A"
            icon={<Clock style={{ width: 14, height: 14 }} />}
            title="Engagement Summary"
          >
            {/* Timing metrics — 5-col */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: "var(--space-2)" }}>
              <KPICard label="Detection" value={aar.engagementSummary.detectionTime} />
              <KPICard label="Approval" value={aar.engagementSummary.approvalTime} />
              <KPICard label="Activation" value={aar.engagementSummary.activationTime} />
              <KPICard label="Neutralization" value={aar.engagementSummary.neutralizationTime} />
              <KPICard label="Total Duration" value={aar.engagementSummary.totalDuration} accent />
            </div>

            {/* Mission context — 4-col */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "var(--space-2)", marginTop: "var(--space-2)" }}>
              <KPICard label="Mission" value={mission.name} />
              <KPICard label="Threat ID" value={mission.threatId} />
              <KPICard label="Priority" value={mission.priorityTier} />
              <KPICard label="Engagement Mode" value={mission.engagementMode} />
            </div>
          </ReportSection>

          {/* ══════════════════════════════════════════════════════ */}
          {/* B. TIMELINE REPLAY                                     */}
          {/* ══════════════════════════════════════════════════════ */}
          <ReportSection
            index="B"
            icon={<Play style={{ width: 14, height: 14 }} />}
            title="Timeline Replay"
          >
            {/* Scrubber bar */}
            <div
              className="flex items-center"
              style={{
                height: 40,
                backgroundColor: "var(--secondary)",
                borderRadius: "var(--radius)",
                border: "1px solid var(--border)",
                padding: "0 var(--space-3)",
                gap: "var(--space-3)",
              }}
            >
              <span style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", fontFamily: FG, whiteSpace: "nowrap", flexShrink: 0 }}>
                {aar.engagementSummary.detectionTime}
              </span>
              <div className="flex-1 relative" style={{ height: 3, backgroundColor: "var(--border)", borderRadius: 9999 }}>
                <div style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", borderRadius: 9999, background: "linear-gradient(90deg, var(--chart-indigo), var(--chart-violet))" }} />
                {[10, 30, 35, 65, 90, 100].map((p, i) => (
                  <div
                    key={i}
                    className="absolute"
                    style={{
                      top: "50%", transform: "translateY(-50%)",
                      width: 8, height: 8, borderRadius: "50%",
                      backgroundColor: "var(--background)",
                      border: "2px solid var(--chart-indigo)",
                      left: `${p}%`, marginLeft: -4,
                    }}
                  />
                ))}
              </div>
              <span style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", fontFamily: FG, whiteSpace: "nowrap", flexShrink: 0 }}>
                {aar.engagementSummary.neutralizationTime}
              </span>
            </div>

            {/* Event log table */}
            <CompactTableWrap>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead style={thCompact}>Time</TableHead>
                    <TableHead style={thCompact}>State</TableHead>
                    <TableHead style={thCompact}>Actor</TableHead>
                    <TableHead style={{ ...thCompact, width: "40%" }}>Notes</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {mission.timeline.map((t, i) => (
                    <TableRow key={i}>
                      <TableCell style={tdCompactMuted}>{formatTimeOnly(t.timestamp)}</TableCell>
                      <TableCell style={tdCompact}>
                        <StatusBadge label={t.state} color={statusToColor(t.state)} />
                      </TableCell>
                      <TableCell style={tdCompact}>{t.actor}</TableCell>
                      <TableCell style={{ ...tdCompactMuted, whiteSpace: "normal", lineHeight: "16px" }}>
                        {t.notes || "—"}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CompactTableWrap>
          </ReportSection>

          {/* ══════════════════════════════════════════════════════ */}
          {/* C. TRACK PLAYBACK — KEY SNAPSHOTS                      */}
          {/* ══════════════════════════════════════════════════════ */}
          <ReportSection
            index="C"
            icon={<Target style={{ width: 14, height: 14 }} />}
            title="Track Playback — Key Snapshots"
          >
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "var(--space-3)" }}>
              {[
                { time: aar.engagementSummary.detectionTime, label: "Initial Detection", desc: "Unknown track at NW-7" },
                { time: aar.engagementSummary.approvalTime, label: "Engagement Auth", desc: "MFA verified, assets locked" },
                { time: "06:50 IST", label: "Peak Engagement", desc: "Dual-asset jamming active" },
                { time: aar.engagementSummary.neutralizationTime, label: "Neutralization", desc: "Threat signal lost" },
              ].map((snap, i) => (
                <div key={i} style={{ border: "1px solid var(--border)", borderRadius: "var(--radius-card)", backgroundColor: "var(--card)", overflow: "hidden" }}>
                  {/* Placeholder map thumbnail */}
                  <div
                    className="flex items-center justify-center"
                    style={{
                      height: 72,
                      backgroundColor: "var(--secondary)",
                      borderBottom: "1px solid var(--border)",
                      position: "relative",
                    }}
                  >
                    {/* Grid pattern hint */}
                    <div style={{
                      position: "absolute", inset: 0, opacity: 0.35,
                      backgroundImage: "linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px)",
                      backgroundSize: "16px 16px",
                    }} />
                    <Target style={{ width: 16, height: 16, color: "var(--muted-foreground)", position: "relative", zIndex: 1 }} />
                  </div>
                  {/* Info */}
                  <div style={{ padding: "var(--space-2) var(--space-3)", display: "flex", flexDirection: "column", gap: 4 }}>
                    <span style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", fontFamily: FG, lineHeight: "14px" }}>{snap.time}</span>
                    <span style={{ fontSize: "var(--text-xs)", fontWeight: "var(--font-weight-medium)" as any, color: "var(--foreground)", fontFamily: FG, lineHeight: "16px" }}>{snap.label}</span>
                    <span style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", fontFamily: FG, lineHeight: "14px" }}>{snap.desc}</span>
                  </div>
                </div>
              ))}
            </div>
          </ReportSection>

          {/* ══════════════════════════════════════════════════════ */}
          {/* D. NEUTRALIZATION EVENTS                                */}
          {/* ══════════════════════════════════════════════════════ */}
          {(() => {
            const missionNeutEvents = neutralizationEvents.filter((ne) => ne.mission_id === mission.id);
            if (missionNeutEvents.length === 0) return null;
            return (
              <ReportSection
                index="D"
                icon={<Zap style={{ width: 14, height: 14 }} />}
                title="Neutralization Events"
              >
                <CompactTableWrap>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead style={thCompact}>Event ID</TableHead>
                        <TableHead style={thCompact}>Time</TableHead>
                        <TableHead style={thCompact}>Counter Asset</TableHead>
                        <TableHead style={thCompact}>State</TableHead>
                        <TableHead style={thCompact}>Score</TableHead>
                        <TableHead style={thCompact}>EM Intensity</TableHead>
                        <TableHead style={thCompact}>Exposure</TableHead>
                        <TableHead style={thCompact}>Position</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {missionNeutEvents.map((ne) => (
                        <TableRow key={ne.event_id}>
                          <TableCell style={tdCompactMuted}>{ne.event_id}</TableCell>
                          <TableCell style={tdCompact}>{formatTimeOnly(ne.timestamp)}</TableCell>
                          <TableCell style={tdCompact}>{ne.counter_asset_name || ne.counter_asset_id}</TableCell>
                          <TableCell style={tdCompact}>
                            <StatusBadge
                              label={ne.engagement_state}
                              color={ne.engagement_state === "NEUTRALIZED" ? "success" : "gray"}
                            />
                          </TableCell>
                          <TableCell style={tdCompactMedium}>{ne.neutralization_score.toFixed(1)}</TableCell>
                          <TableCell style={tdCompact}>{ne.em_intensity} W/m²</TableCell>
                          <TableCell style={tdCompact}>{ne.exposure_duration}s</TableCell>
                          <TableCell style={tdCompactMuted}>{ne.drone_position.lat.toFixed(3)}°N, {ne.drone_position.lng.toFixed(3)}°E, {ne.drone_position.alt}m</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CompactTableWrap>
              </ReportSection>
            );
          })()}

          {/* ══════════════════════════════════════════════════════ */}
          {/* E. ASSET UTILIZATION                                    */}
          {/* ══════════════════════════════════════════════════════ */}
          <ReportSection
            index="E"
            icon={<Zap style={{ width: 14, height: 14 }} />}
            title="Asset Utilization"
          >
            <CompactTableWrap>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead style={thCompact}>Asset ID</TableHead>
                    <TableHead style={thCompact}>Name</TableHead>
                    <TableHead style={thCompact}>Energy Consumed</TableHead>
                    <TableHead style={thCompact}>Freq. Occupancy</TableHead>
                    <TableHead style={thCompact}>Lobe Duration</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {aar.assetUtilization.map((u) => {
                    const asset = assets.find(a => a.id === u.assetId);
                    return (
                      <TableRow key={u.assetId}>
                        <TableCell style={tdCompactMuted}>{u.assetId}</TableCell>
                        <TableCell style={tdCompactMedium}>{asset?.name || u.assetId}</TableCell>
                        <TableCell style={tdCompact}>{u.energyConsumed}</TableCell>
                        <TableCell style={tdCompact}>{u.frequencyOccupancy}</TableCell>
                        <TableCell style={tdCompact}>{u.lobeActivationDuration}</TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CompactTableWrap>
          </ReportSection>

          {/* ══════════════════════════════════════════════════════ */}
          {/* F. PERFORMANCE METRICS                                  */}
          {/* ══════════════════════════════════════════════════════ */}
          <ReportSection
            index="F"
            icon={<BarChart3 style={{ width: 14, height: 14 }} />}
            title="Performance Metrics"
          >
            <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: "var(--space-2)" }}>
              <KPICard label="Detect → Decision" value={aar.performanceMetrics.detectionToDecision} />
              <KPICard label="Decision → Activation" value={aar.performanceMetrics.decisionToActivation} />
              <KPICard label="Time → Neutralize" value={aar.performanceMetrics.timeToNeutralize} />
              <KPICard label="Success Rate" value={aar.performanceMetrics.successRate} accent />
              <KPICard label="Deviations" value={aar.performanceMetrics.deviations.toString()} />
            </div>
          </ReportSection>

          {/* ══════════════════════════════════════════════════════ */}
          {/* G. PREDICTED vs ACTUAL                                   */}
          {/* ══════════════════════════════════════════════════════ */}
          <ReportSection
            index="G"
            icon={<Target style={{ width: 14, height: 14 }} />}
            title="Predicted vs Actual"
          >
            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "var(--space-3)" }}>
              {/* Predicted column */}
              <div style={{ border: "1px solid var(--border)", borderRadius: "var(--radius-card)", overflow: "hidden" }}>
                <div style={{ padding: "var(--space-2) var(--space-3)", backgroundColor: "var(--secondary)", borderBottom: "1px solid var(--border)" }}>
                  <span style={{ fontSize: "var(--text-2xs)", fontWeight: 600, color: "var(--muted-foreground)", fontFamily: FG, textTransform: "uppercase", letterSpacing: "0.03em" }}>
                    Predicted (Strike AI)
                  </span>
                </div>
                <div style={{ padding: "var(--space-3)", display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
                  <div className="flex items-center justify-between">
                    <span style={{ fontSize: "var(--text-xs)", fontFamily: FG, color: "var(--muted-foreground)" }}>P(Neutralize)</span>
                    <span style={{ fontSize: "var(--text-xs)", fontFamily: FG, fontWeight: 600, color: "var(--chart-indigo)" }}>{(aar.predicted_vs_actual.expected_neutralization_probability * 100).toFixed(0)}%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span style={{ fontSize: "var(--text-xs)", fontFamily: FG, color: "var(--muted-foreground)" }}>Time to Neutralize</span>
                    <span style={{ fontSize: "var(--text-xs)", fontFamily: FG, fontWeight: 600, color: "var(--chart-indigo)" }}>{aar.predicted_vs_actual.time_to_neutralize_predicted}</span>
                  </div>
                </div>
              </div>
              {/* Actual column */}
              <div style={{ border: "1px solid var(--border)", borderRadius: "var(--radius-card)", overflow: "hidden" }}>
                <div style={{ padding: "var(--space-2) var(--space-3)", backgroundColor: "var(--secondary)", borderBottom: "1px solid var(--border)" }}>
                  <span style={{ fontSize: "var(--text-2xs)", fontWeight: 600, color: "var(--muted-foreground)", fontFamily: FG, textTransform: "uppercase", letterSpacing: "0.03em" }}>
                    Actual (Observed)
                  </span>
                </div>
                <div style={{ padding: "var(--space-3)", display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
                  <div className="flex items-center justify-between">
                    <span style={{ fontSize: "var(--text-xs)", fontFamily: FG, color: "var(--muted-foreground)" }}>Outcome</span>
                    <span style={{
                      fontSize: "var(--text-xs)", fontFamily: FG, fontWeight: 600,
                      color: aar.predicted_vs_actual.actual_outcome_state === "NEUTRALIZED" ? "var(--chart-green)" : "var(--chart-amber)",
                    }}>{aar.predicted_vs_actual.actual_outcome_state}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span style={{ fontSize: "var(--text-xs)", fontFamily: FG, color: "var(--muted-foreground)" }}>Time to Neutralize</span>
                    <span style={{ fontSize: "var(--text-xs)", fontFamily: FG, fontWeight: 600, color: "var(--foreground)" }}>{aar.predicted_vs_actual.time_to_neutralize_actual}</span>
                  </div>
                </div>
              </div>
            </div>
          </ReportSection>

          {/* ══════════════════════════════════════════════════════ */}
          {/* H. LEARNING SIGNALS                                     */}
          {/* ══════════════════════════════════════════════════════ */}
          <ReportSection
            index="H"
            icon={<Zap style={{ width: 14, height: 14 }} />}
            title="Learning Signals"
          >
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "var(--space-2)" }}>
                <KPICard label="Strike AI Accuracy" value={aar.learning_signals.strike_accuracy} />
                <KPICard label="Intel AI Accuracy" value={aar.learning_signals.sentinel_accuracy} />
              </div>
              {/* Operator Feedback */}
              <div style={{
                border: "1px solid var(--border)", borderRadius: "var(--radius-card)",
                padding: "var(--space-3)", display: "flex", flexDirection: "column", gap: "var(--space-2)",
              }}>
                <span style={{ fontSize: "var(--text-2xs)", fontWeight: 600, color: "var(--muted-foreground)", fontFamily: FG, textTransform: "uppercase", letterSpacing: "0.03em" }}>
                  Operator Feedback
                </span>
                <div className="flex items-center" style={{ gap: "var(--space-3)" }}>
                  <div className="flex items-center" style={{ gap: "var(--space-1)" }}>
                    <div style={{
                      width: 8, height: 8, borderRadius: "50%",
                      backgroundColor: aar.learning_signals.operator_feedback.false_positive_flag ? "var(--chart-red)" : "var(--chart-green)",
                    }} />
                    <span style={{ fontSize: "var(--text-xs)", fontFamily: FG, color: "var(--foreground)" }}>
                      False Positive: {aar.learning_signals.operator_feedback.false_positive_flag ? "Yes" : "No"}
                    </span>
                  </div>
                  <div className="flex items-center" style={{ gap: "var(--space-1)" }}>
                    <div style={{
                      width: 8, height: 8, borderRadius: "50%",
                      backgroundColor: aar.learning_signals.operator_feedback.false_negative_flag ? "var(--chart-red)" : "var(--chart-green)",
                    }} />
                    <span style={{ fontSize: "var(--text-xs)", fontFamily: FG, color: "var(--foreground)" }}>
                      False Negative: {aar.learning_signals.operator_feedback.false_negative_flag ? "Yes" : "No"}
                    </span>
                  </div>
                </div>
                <span style={{ fontSize: "var(--text-xs)", fontFamily: FG, color: "var(--muted-foreground)", fontStyle: "italic", lineHeight: "18px" }}>
                  "{aar.learning_signals.operator_feedback.feedback_text}"
                </span>
              </div>
            </div>
          </ReportSection>

          {/* ══════════════════════════════════════════════════════ */}
          {/* I. AI EVALUATION                                        */}
          {/* ══════════════════════════════════════════════════════ */}
          <ReportSection
            index="I"
            icon={<Brain style={{ width: 14, height: 14 }} />}
            title="AI Evaluation"
          >
            <div style={{
              border: "1px solid var(--badge-info-border)",
              backgroundColor: "var(--badge-info-bg)",
              borderRadius: "var(--radius-card)",
              padding: "var(--space-4)",
            }}>
              <div className="flex items-start" style={{ gap: "var(--space-3)" }}>
                <div
                  className="flex items-center justify-center shrink-0"
                  style={{
                    width: 28, height: 28, borderRadius: "var(--radius)",
                    backgroundColor: "color-mix(in srgb, var(--badge-info-border) 50%, transparent)",
                  }}
                >
                  <Bot style={{ width: 14, height: 14, color: "var(--badge-info-text)" }} />
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)", flex: 1, minWidth: 0 }}>
                  <AIRow label="Recommendation Accuracy" value={aar.aiEvaluation.recommendationAccuracy} />
                  <AIRow label="Alternate Configuration" value={aar.aiEvaluation.alternateConfig} />
                  <AIRow label="Learning Annotation" value={aar.aiEvaluation.modelAnnotation} />
                </div>
              </div>
            </div>
          </ReportSection>

          {/* ══════════════════════════════════════════════════════ */}
          {/* J. COMMAND REMARKS & FINALIZE                           */}
          {/* ══════════════════════════════════════════════════════ */}
          <ReportSection
            index="J"
            icon={<Shield style={{ width: 14, height: 14 }} />}
            title="Command Remarks & Finalize"
          >
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
              <div>
                <label style={{ fontSize: "var(--text-xs)", fontWeight: "var(--font-weight-medium)" as any, color: "var(--foreground)", display: "block", marginBottom: "var(--space-1)", fontFamily: FG }}>
                  Command Remarks
                </label>
                <textarea
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  disabled={!canAddRemarks || isFinalized}
                  rows={4}
                  placeholder={isFinalized ? "Report finalized — remarks locked." : !canAddRemarks ? "Requires Command Planner or Authority role." : "Add command remarks for this engagement..."}
                  style={{
                    width: "100%", resize: "none",
                    padding: "var(--space-2) var(--space-3)",
                    borderRadius: "var(--radius)",
                    border: "1px solid var(--border)",
                    backgroundColor: "var(--input-background)",
                    fontSize: "var(--text-xs)", fontFamily: FG,
                    color: "var(--foreground)", outline: "none",
                    lineHeight: "18px",
                  }}
                />
              </div>

              {aar.status === "Draft" && (
                <div className="flex items-center" style={{ gap: "var(--space-2)", paddingTop: "var(--space-1)" }}>
                  <ActionBtn variant="outline" label="Save Remarks" />
                  <ActionBtn variant="outline" label="Finalize Report" icon={<CheckCircle2 style={{ width: 13, height: 13 }} />} />
                  <ActionBtn variant="primary" label="Archive Mission" icon={<Shield style={{ width: 13, height: 13 }} />} />
                </div>
              )}

              {aar.status === "Archived" && aar.finalizedBy && (
                <div
                  className="flex items-center"
                  style={{
                    gap: "var(--space-2)",
                    padding: "var(--space-2) var(--space-3)",
                    borderRadius: "var(--radius)",
                    backgroundColor: "var(--badge-success-bg)",
                    border: "1px solid var(--badge-success-border)",
                  }}
                >
                  <CheckCircle2 style={{ width: 14, height: 14, color: "var(--badge-success-text)" }} />
                  <span style={{ fontSize: "var(--text-xs)", color: "var(--badge-success-text)", fontFamily: FG }}>
                    Finalized by {aar.finalizedBy}
                  </span>
                </div>
              )}
            </div>
          </ReportSection>

        </div>
      </div>
    </div>
  );
}

/* ================================================================== */
/*  Sub-components                                                      */
/* ================================================================== */

/** Section wrapper — index label, icon, title, thin top separator */
function ReportSection({
  index, icon, title, children,
}: {
  index: string;
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
      {/* Header row */}
      <div className="flex items-center" style={{ gap: "var(--space-2)" }}>
        <span
          className="flex items-center justify-center shrink-0"
          style={{
            width: 22, height: 22, borderRadius: "var(--radius)",
            backgroundColor: "var(--secondary)", border: "1px solid var(--border)",
            fontSize: "var(--text-2xs)", fontWeight: 600, color: "var(--foreground)", fontFamily: FG,
          }}
        >
          {index}
        </span>
        <span style={{ color: "var(--primary)", display: "flex", alignItems: "center" }}>{icon}</span>
        <span style={{ fontSize: "var(--text-sm)", fontWeight: 600, color: "var(--foreground)", fontFamily: FG }}>
          {title}
        </span>
      </div>
      {/* Content */}
      {children}
      {/* Bottom rule */}
      <div style={{ height: 1, backgroundColor: "var(--border)", marginTop: "var(--space-2)" }} />
    </section>
  );
}

/** KPI metric card — compact, with optional accent highlight */
function KPICard({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div
      style={{
        padding: "var(--space-2) var(--space-3)",
        borderRadius: "var(--radius)",
        border: accent
          ? "1px solid color-mix(in srgb, var(--primary) 40%, transparent)"
          : "1px solid var(--border)",
        backgroundColor: accent
          ? "color-mix(in srgb, var(--primary) 4%, var(--background))"
          : "var(--secondary)",
        overflow: "hidden",
      }}
    >
      <span style={{
        fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", fontFamily: FG,
        display: "block", lineHeight: "14px", marginBottom: 4,
        whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
      }}>
        {label}
      </span>
      <span style={{
        fontSize: "var(--text-xs)", fontWeight: 600,
        color: accent ? "var(--primary)" : "var(--foreground)",
        fontFamily: FG, display: "block", lineHeight: "18px",
        whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
      }}>
        {value}
      </span>
    </div>
  );
}

/** Bordered table wrapper with 4px radius and hidden overflow */
function CompactTableWrap({ children }: { children: React.ReactNode }) {
  return (
    <div style={{
      border: "1px solid var(--border)",
      borderRadius: "var(--radius)",
      overflow: "hidden",
    }}>
      {children}
    </div>
  );
}

/** AI evaluation row — label + value on two lines */
function AIRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <span style={{
        fontSize: "var(--text-2xs)", fontWeight: "var(--font-weight-medium)" as any,
        color: "var(--badge-info-text)", fontFamily: FG,
        display: "block", lineHeight: "14px", marginBottom: 4,
        textTransform: "uppercase", letterSpacing: "0.03em",
      }}>
        {label}
      </span>
      <span style={{
        fontSize: "var(--text-xs)", color: "var(--badge-info-text)", fontFamily: FG,
        lineHeight: "18px", display: "block",
      }}>
        {value}
      </span>
    </div>
  );
}

/** Action button — outline or primary (black) */
function ActionBtn({
  variant, label, icon, onClick,
}: {
  variant: "outline" | "primary";
  label: string;
  icon?: React.ReactNode;
  onClick?: () => void;
}) {
  const isPrimary = variant === "primary";
  return (
    <button
      onClick={onClick}
      className="cursor-pointer transition-colors"
      style={{
        display: "inline-flex", alignItems: "center", gap: "var(--space-1)",
        height: 32, padding: "0 var(--space-3)",
        borderRadius: "var(--radius-button)",
        border: isPrimary ? "none" : "1px solid var(--border)",
        backgroundColor: isPrimary ? "var(--foreground)" : "var(--card)",
        color: isPrimary ? "var(--background)" : "var(--foreground)",
        fontSize: "var(--text-xs)", fontFamily: FG, fontWeight: "var(--font-weight-medium)" as any,
      }}
    >
      {icon}
      {label}
    </button>
  );
}
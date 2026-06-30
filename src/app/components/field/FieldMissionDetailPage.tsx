import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router";
import {
  ArrowLeft, Shield, Clock, Crosshair, Target, MapPin,
  AlertTriangle, ChevronRight, Navigation, Radio, Zap,
  CheckCircle2, Send, Camera, Sparkles, Brain, Activity,
  AlertCircle, TrendingUp,
} from "lucide-react";
import {
  missions, threats, assets, aiSuggestions, formatTimestamp,
} from "../../data/mock-data";

const FG = "'Figtree', sans-serif";

const TASK_STATES = ["Acknowledge", "En Route", "Engaged", "Complete"] as const;
type TaskState = (typeof TASK_STATES)[number];

const labelStyle: React.CSSProperties = {
  fontSize: 12, color: "var(--muted-foreground)", fontWeight: 500,
  lineHeight: "14px", fontFamily: FG,
  textTransform: "uppercase", letterSpacing: "0.04em",
  display: "block", marginBottom: 4,
};

const valueStyle: React.CSSProperties = {
  fontSize: 14, fontWeight: 600, color: "var(--foreground)",
  fontFamily: FG, lineHeight: "18px",
};

const cardStyle: React.CSSProperties = {
  backgroundColor: "var(--card)",
  border: "1px solid var(--border)",
  borderRadius: 4,
  padding: 0,
  display: "flex", flexDirection: "column",
  boxShadow: "var(--elevation-card)",
  overflow: "hidden",
};

/* Card header strip — distinct from body */
const cardHeaderStyle: React.CSSProperties = {
  padding: "16px 16px",
  display: "flex", alignItems: "center", gap: 12,
  borderBottom: "1px solid var(--card-header-border)",
  backgroundColor: "var(--card-header-bg)",
};

/* Card body — content area */
const cardBodyStyle: React.CSSProperties = {
  padding: 16,
  display: "flex", flexDirection: "column", gap: 12,
};

/* ---- AI Card Styles ---- */
const AI_CSS = `
@keyframes aiEdgeGlow {
  0%, 100% { opacity: 0.5; }
  50% { opacity: 1; }
}
@keyframes aiFadeUp {
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: translateY(0); }
}
@keyframes aiSweep {
  0% { transform: translateX(-100%); }
  100% { transform: translateX(200%); }
}
`;

const aiCard: React.CSSProperties = {
  position: "relative",
  backgroundColor: "var(--card)",
  borderRadius: 4,
  border: "1px solid var(--border)",
  padding: 0,
  display: "flex",
  flexDirection: "column",
  overflow: "hidden",
  animation: "aiFadeUp 0.4s ease-out",
  boxShadow: "var(--elevation-card)",
};

/* Subtle top-edge gradient line — the only hint of color on the card */
function AIEdgeLine({ from, to }: { from: string; to: string }) {
  return (
    <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, overflow: "hidden" }}>
      <div style={{
        position: "absolute", inset: 0,
        background: `linear-gradient(90deg, ${from}, ${to})`,
        opacity: 0.85,
      }} />
      <div style={{
        position: "absolute", top: 0, left: 0, width: "40%", height: "100%",
        background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.5), transparent)",
        animation: "aiSweep 4s ease-in-out infinite",
      }} />
    </div>
  );
}

/* Monochrome metric block */
function MetricBlock({ value, label }: { value: string; label: string }) {
  return (
    <div style={{ flex: 1, textAlign: "center", padding: "12px 8px" }}>
      <div style={{ fontSize: 20, fontWeight: 700, color: "var(--foreground)", fontFamily: FG, lineHeight: "22px", letterSpacing: "-0.02em" }}>{value}</div>
      <div style={{ fontSize: 12, color: "var(--muted-foreground)", marginTop: 4, fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.04em" }}>{label}</div>
    </div>
  );
}

/* Consideration — clean, borderless */
function ConsiderationItem({ text }: { text: string }) {
  return (
    <div style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
      <div style={{ width: 3, minHeight: 16, borderRadius: 1.5, backgroundColor: "var(--muted-foreground)", opacity: 0.25, flexShrink: 0, marginTop: 4 }} />
      <span style={{ fontSize: 12, color: "var(--muted-foreground)", lineHeight: "16px", fontFamily: FG }}>{text}</span>
    </div>
  );
}

function getTimelineStateColor(state: string): string {
  switch (state) {
    case "Completed": case "Neutralized": return "var(--badge-success-text, #067647)";
    case "Approved": case "Dispatched": case "Active": return "var(--badge-info-text, #175cd3)";
    case "Rejected": case "Aborted": case "Escalated": return "var(--badge-error-text, #b42318)";
    case "Detected": case "Evaluated": return "var(--badge-warning-text, #b54708)";
    default: return "var(--badge-gray-text, #344054)";
  }
}

function getStatusColor(status: string): { color: string; bg: string; border: string } {
  switch (status) {
    case "Active": return { color: "var(--badge-success-text, #067647)", bg: "var(--badge-success-bg, #ecfdf3)", border: "var(--badge-success-border, #abefc6)" };
    case "Completed": case "Neutralized": return { color: "var(--badge-success-text, #067647)", bg: "var(--badge-success-bg, #ecfdf3)", border: "var(--badge-success-border, #abefc6)" };
    case "Aborted": case "Rejected": return { color: "var(--badge-error-text, #b42318)", bg: "var(--badge-error-bg, #fef3f2)", border: "var(--badge-error-border, #fecdca)" };
    default: return { color: "var(--badge-warning-text, #b54708)", bg: "var(--badge-warning-bg, #fffaeb)", border: "var(--badge-warning-border, #fedf89)" };
  }
}

export function FieldMissionDetailPage() {
  const { missionId } = useParams<{ missionId: string }>();
  const navigate = useNavigate();
  const [missionStarted, setMissionStarted] = useState(false);
  const [taskState, setTaskState] = useState<TaskState>("Acknowledge");
  const [showOutcomeForm, setShowOutcomeForm] = useState(false);
  const [outcomeType, setOutcomeType] = useState("CONTAINED");
  const [outcomeRemarks, setOutcomeRemarks] = useState("");
  const [outcomeSubmitted, setOutcomeSubmitted] = useState(false);
  const [readinessChecks, setReadinessChecks] = useState({
    intelReviewed: false,
    assetsConfirmed: false,
    commsVerified: false,
    ropUnderstood: false,
  });

  const mission = missions.find((m) => m.id === missionId);
  if (!mission) {
    return (
      <div style={{ padding: 32, textAlign: "center", fontFamily: FG }}>
        <div style={{ fontSize: 14, fontWeight: 600, color: "var(--foreground)" }}>Mission Not Found</div>
        <button onClick={() => navigate("/field")} style={{ marginTop: 16, background: "none", border: "none", color: "var(--primary)", fontFamily: FG, cursor: "pointer", fontSize: 14, fontWeight: 600 }}>
          ← Back to Missions
        </button>
      </div>
    );
  }

  const linkedThreat = threats.find((t) => t.id === mission.linked_threat_id);
  const missionAssets = (mission.assignedAssets || []).map((id) => assets.find((a) => a.id === id)).filter(Boolean);
  const { color: statusColor, bg: statusBg, border: statusBorder } = getStatusColor(mission.status);
  const isActive = mission.status === "Active" || mission.strike_state === "ACTIVE";
  const isCompleted = ["Completed", "Neutralized", "Archived"].includes(mission.status);

  // AI data
  const aiSuggestion = aiSuggestions.find((s) => s.threatId === mission.linked_threat_id);
  const sentinelData = linkedThreat?.sentinel_processing;

  // Intel AI considerations (contextual cons)
  const intelAICons: { text: string; severity: "warn" | "info" }[] = [];
  if (linkedThreat) {
    const factors = sentinelData?.confidence_factors || [];
    const hasMultiSource = factors.some((f: any) => f.factor.toLowerCase().includes("multi-source"));
    if (!hasMultiSource) intelAICons.push({ text: "Single-source detection — no corroborating sensor data. Confidence may not hold under contested EM conditions.", severity: "warn" });
    if (linkedThreat.confidence_score < 0.7) intelAICons.push({ text: `Confidence at ${Math.round(linkedThreat.confidence_score * 100)}% — below the 70% high-confidence threshold. Manual verification recommended before engagement.`, severity: "warn" });
    if ((sentinelData?.severity_drivers as any)?.proximity > 0.8) intelAICons.push({ text: "Threat proximity to protected zone is critical. Engagement window narrows with each second of delay.", severity: "warn" });
    if (linkedThreat.classification === "Unknown") intelAICons.push({ text: "Classification remains Unknown — could be civilian or friendly. Positive ID not yet confirmed by any sensor.", severity: "warn" });
  }
  // Ensure exactly 2
  const finalIntelAICons = intelAICons.slice(0, 2);
  if (finalIntelAICons.length < 2) finalIntelAICons.push({ text: "Threat trajectory prediction relies on last 3 data points. Evasive manoeuvres will invalidate the current model.", severity: "info" });

  // Strike AI considerations
  const strikeCons: { text: string; severity: "warn" | "info" }[] = [];
  if (aiSuggestion) {
    if (aiSuggestion.expected_neutralization_probability < 0.8) strikeCons.push({ text: `P(Neutralize) at ${Math.round(aiSuggestion.expected_neutralization_probability * 100)}% — below 80% optimal threshold. Consider adding a secondary asset for layered engagement.`, severity: "warn" });
    if (aiSuggestion.collateral_risk !== "Low") strikeCons.push({ text: `Collateral risk rated ${aiSuggestion.collateral_risk}. Engagement may affect nearby friendly infrastructure or personnel.`, severity: "warn" });
    if (aiSuggestion.dispatch_mode === "REQUIRES_REVIEW") strikeCons.push({ text: "Auto-dispatch not eligible — this mission requires manual command authority approval before execution.", severity: "info" });
    if (aiSuggestion.probability_model_inputs?.distance_penalty > 0.2) strikeCons.push({ text: `High distance penalty (${Math.round(aiSuggestion.probability_model_inputs.distance_penalty * 100)}%) — asset is far from optimal engagement range. Effectiveness degrades with range.`, severity: "warn" });
  }
  const finalStrikeCons = strikeCons.slice(0, 2);
  if (finalStrikeCons.length < 2) finalStrikeCons.push({ text: "Time window is fixed. Delayed engagement reduces cumulative exposure time, lowering P(Neutralize) by ~3% per minute.", severity: "info" });

  const allChecksComplete = Object.values(readinessChecks).every(Boolean);

  const handleStartMission = () => {
    setMissionStarted(true);
  };

  const toggleCheck = (key: keyof typeof readinessChecks) => {
    setReadinessChecks(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const advanceState = () => {
    const idx = TASK_STATES.indexOf(taskState);
    if (idx < TASK_STATES.length - 1) setTaskState(TASK_STATES[idx + 1]);
  };

  const handleSubmitOutcome = () => {
    setOutcomeSubmitted(true);
    setShowOutcomeForm(false);
  };

  return (
    <>
    <style>{AI_CSS}</style>
    <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 16, fontFamily: FG, paddingBottom: 100 }}>
      {/* === Header === */}
      <div style={{ ...cardStyle, borderLeft: `3px solid ${statusColor}` }}>
        <div style={{ padding: "16px 16px 12px 16px", display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <div>
            <div style={{ fontSize: 20, fontWeight: 700, color: "var(--foreground)", letterSpacing: "-0.02em", lineHeight: "22px" }}>{mission.name}</div>
            <div style={{ fontSize: 12, color: "var(--muted-foreground)", marginTop: 4, fontWeight: 500, fontFamily: "monospace", letterSpacing: "0.02em" }}>{mission.id}</div>
          </div>
          <span style={{ fontSize: 12, fontWeight: 600, padding: "4px 12px", borderRadius: 4, color: statusColor, backgroundColor: statusBg, border: `1px solid ${statusBorder}`, letterSpacing: "0.03em" }}>
            {mission.status.toUpperCase()}
          </span>
        </div>
        {mission.strike_state && (
          <div style={{ padding: "0 16px 16px 16px", display: "flex", alignItems: "center", gap: 8, borderTop: "1px solid var(--card-header-border)", paddingTop: 12 }}>
            <span style={{ fontSize: 12, color: "var(--muted-foreground)", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.04em" }}>Strike State</span>
            <span style={{ fontSize: 12, fontWeight: 600, color: "var(--foreground)", padding: "4px 8px", backgroundColor: "var(--card-inset-bg)", borderRadius: 4, border: "1px solid var(--card-inset-border)" }}>{mission.strike_state}</span>
          </div>
        )}
      </div>

      {/* === Threat Summary === */}
      {linkedThreat && (
        <div style={{ ...cardStyle, backgroundColor: "var(--card-tint-threat)", borderColor: "var(--card-tint-threat-border)" }}>
          <div style={{ ...cardHeaderStyle, backgroundColor: "transparent", borderBottomColor: "var(--card-tint-threat-border)" }}>
            <div style={{ width: 30, height: 30, borderRadius: 4, backgroundColor: "var(--badge-error-bg, #fef3f2)", display: "flex", alignItems: "center", justifyContent: "center", border: "1px solid var(--badge-error-border, #fecdca)" }}>
              <Shield style={{ width: 14, height: 14, color: "var(--badge-error-text, #b42318)" }} />
            </div>
            <div style={{ flex: 1 }}>
              <span style={{ fontSize: 14, fontWeight: 600, color: "var(--foreground)", letterSpacing: "-0.01em" }}>Threat Object</span>
            </div>
            <span style={{ fontSize: 12, fontWeight: 600, padding: "4px 8px", borderRadius: 4, backgroundColor: "var(--badge-error-bg, #fef3f2)", color: "var(--badge-error-text, #b42318)", border: "1px solid var(--badge-error-border, #fecdca)", letterSpacing: "0.02em" }}>{linkedThreat.lifecycle_state}</span>
          </div>
          <div style={cardBodyStyle}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <div><span style={labelStyle}>Threat ID</span><div style={{ ...valueStyle, color: "var(--badge-error-text, #b42318)", fontFamily: "monospace", fontSize: 12 }}>{linkedThreat.threat_id}</div></div>
              <div><span style={labelStyle}>Classification</span><div style={valueStyle}>{linkedThreat.classification}</div></div>
              <div><span style={labelStyle}>Confidence</span><div style={{ ...valueStyle, fontSize: 16 }}>{Math.round(linkedThreat.confidence_score * 100)}%</div></div>
              <div><span style={labelStyle}>Severity</span><div style={{ ...valueStyle, fontSize: 16 }}>{linkedThreat.severity_score <= 1 ? (linkedThreat.severity_score * 100).toFixed(0) : linkedThreat.severity_score}%</div></div>
              <div><span style={labelStyle}>Priority</span><div style={valueStyle}>{linkedThreat.priorityTier}</div></div>
            </div>
          </div>
        </div>
      )}

      {/* === Intel AI === */}
      {linkedThreat && sentinelData && (
        <div style={{ ...aiCard, borderColor: "var(--card-tint-intel-border)" }}>
          <AIEdgeLine from="#6172F3" to="#818CF8" />

          {/* Header */}
          <div style={{ ...cardHeaderStyle, backgroundColor: "var(--card-tint-intel)", borderBottomColor: "var(--card-tint-intel-border)" }}>
            <div style={{ width: 30, height: 30, borderRadius: 4, backgroundColor: "var(--badge-indigo-bg, #eef1fe)", display: "flex", alignItems: "center", justifyContent: "center", border: "1px solid var(--badge-indigo-border, #c5cdfb)" }}>
              <Sparkles style={{ width: 14, height: 14, color: "var(--badge-indigo-text, #3b4ec0)" }} />
            </div>
            <div style={{ flex: 1 }}>
              <span style={{ fontSize: 14, fontWeight: 600, color: "var(--foreground)", letterSpacing: "-0.01em" }}>Intel AI</span>
            </div>
            <span style={{ fontSize: 12, fontWeight: 500, color: "var(--muted-foreground)", fontFamily: FG }}>
              {linkedThreat.associated_intel_ids?.length || 1} source{(linkedThreat.associated_intel_ids?.length || 1) > 1 ? "s" : ""} processed
            </span>
          </div>

          <div style={cardBodyStyle}>
            {/* Pipeline — horizontal compact */}
            <div style={{ display: "flex", alignItems: "center", gap: 0, padding: "4px 0" }}>
              {["Ingest", "Correlate", "Classify", "Score"].map((step, i, arr) => (
                <React.Fragment key={step}>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4, flex: 1 }}>
                    <div style={{ width: 7, height: 7, borderRadius: "50%", backgroundColor: "#6172F3", opacity: 0.8 }} />
                    <span style={{ fontSize: 8, fontWeight: 600, color: "var(--muted-foreground)", textAlign: "center", textTransform: "uppercase", letterSpacing: "0.04em" }}>{step}</span>
                  </div>
                  {i < arr.length - 1 && <div style={{ flex: 0.6, height: 1, backgroundColor: "var(--card-tint-intel-border)" }} />}
                </React.Fragment>
              ))}
            </div>

            {/* Key outputs — inset data grid */}
            <div style={{ display: "flex", gap: 0, backgroundColor: "var(--card-inset-border)", borderRadius: 4, overflow: "hidden" }}>
              <div style={{ flex: 1, padding: "12px 12px", backgroundColor: "var(--card-inset-bg)" }}>
                <div style={{ fontSize: 12, color: "var(--muted-foreground)", fontWeight: 500, marginBottom: 4, textTransform: "uppercase", letterSpacing: "0.04em" }}>Classification</div>
                <div style={{ fontSize: 16, fontWeight: 700, color: "var(--foreground)", letterSpacing: "-0.02em" }}>{linkedThreat.classification}</div>
              </div>
              <div style={{ flex: 1, padding: "12px 12px", backgroundColor: "var(--card-inset-bg)" }}>
                <div style={{ fontSize: 12, color: "var(--muted-foreground)", fontWeight: 500, marginBottom: 4, textTransform: "uppercase", letterSpacing: "0.04em" }}>Confidence</div>
                <div style={{ fontSize: 16, fontWeight: 700, color: "var(--foreground)", letterSpacing: "-0.02em" }}>{Math.round(linkedThreat.confidence_score * 100)}%</div>
              </div>
              <div style={{ flex: 1, padding: "12px 12px", backgroundColor: "var(--card-inset-bg)" }}>
                <div style={{ fontSize: 12, color: "var(--muted-foreground)", fontWeight: 500, marginBottom: 4, textTransform: "uppercase", letterSpacing: "0.04em" }}>Severity</div>
                <div style={{ fontSize: 16, fontWeight: 700, color: "var(--foreground)", letterSpacing: "-0.02em" }}>{linkedThreat.severity_score <= 1 ? (linkedThreat.severity_score * 100).toFixed(0) : linkedThreat.severity_score}</div>
              </div>
            </div>

            {/* Confidence factors — refined bar style */}
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {sentinelData.confidence_factors?.map((f: any, i: number) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <span style={{ fontSize: 12, color: "var(--muted-foreground)", fontWeight: 500, width: 90, flexShrink: 0 }}>{f.factor}</span>
                  <div style={{ flex: 1, height: 4, backgroundColor: "var(--card-inset-bg)", borderRadius: 2, overflow: "hidden", border: "1px solid var(--card-inset-border)" }}>
                    <div style={{ width: `${Math.round(f.weight * 100)}%`, height: "100%", backgroundColor: "#6172F3", borderRadius: 2, opacity: 0.5 }} />
                  </div>
                  <span style={{ fontSize: 12, color: "var(--foreground)", fontWeight: 600, width: 30, textAlign: "right", fontFamily: "monospace" }}>{Math.round(f.weight * 100)}%</span>
                </div>
              ))}
            </div>

            {/* Divider */}
            <div style={{ height: 1, backgroundColor: "var(--border)" }} />

            {/* Considerations */}
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {finalIntelAICons.map((c, i) => <ConsiderationItem key={i} text={c.text} />)}
            </div>
          </div>
        </div>
      )}

      {/* === Strike AI === */}
      {aiSuggestion && (
        <div style={{ ...aiCard, borderColor: "var(--card-tint-strike-border)" }}>
          <AIEdgeLine from="#06b6d4" to="#6172F3" />

          {/* Header */}
          <div style={{ ...cardHeaderStyle, backgroundColor: "var(--card-tint-strike)", borderBottomColor: "var(--card-tint-strike-border)" }}>
            <div style={{ width: 30, height: 30, borderRadius: 4, backgroundColor: "var(--badge-cyan-bg, #ecfeff)", display: "flex", alignItems: "center", justifyContent: "center", border: "1px solid var(--badge-cyan-border, #a5f0fc)" }}>
              <Sparkles style={{ width: 14, height: 14, color: "var(--badge-cyan-text, #0e7490)" }} />
            </div>
            <div style={{ flex: 1 }}>
              <span style={{ fontSize: 14, fontWeight: 600, color: "var(--foreground)", letterSpacing: "-0.01em" }}>Strike AI</span>
            </div>
            <span style={{ fontSize: 12, fontWeight: 500, color: "var(--muted-foreground)", fontFamily: FG }}>
              {aiSuggestion.confidence}% model confidence
            </span>
          </div>

          <div style={cardBodyStyle}>
            {/* Rationale */}
            <div style={{ fontSize: 12, color: "var(--muted-foreground)", lineHeight: "18px" }}>
              {aiSuggestion.rationale_summary}
            </div>

            {/* Metrics — inset with dividers */}
            <div style={{ display: "flex", alignItems: "center", backgroundColor: "var(--card-inset-bg)", borderRadius: 4, border: "1px solid var(--card-inset-border)" }}>
              <MetricBlock value={`${Math.round(aiSuggestion.expected_neutralization_probability * 100)}%`} label="P(Neutralize)" />
              <div style={{ width: 1, height: 32, backgroundColor: "var(--card-inset-border)" }} />
              <MetricBlock value={aiSuggestion.projectedNeutralizationTime} label="Est. Time" />
              <div style={{ width: 1, height: 32, backgroundColor: "var(--card-inset-border)" }} />
              <MetricBlock value={aiSuggestion.collateral_risk} label="Collateral" />
            </div>

            {/* Feasibility — pill-style */}
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {Object.entries(aiSuggestion.feasibility_summary).map(([key, val]) => (
                <span key={key} style={{
                  fontSize: 12, fontWeight: 600, fontFamily: FG,
                  color: val === "PASS" ? "var(--badge-success-text, #067647)" : "var(--badge-error-text, #b42318)",
                  display: "inline-flex", alignItems: "center", gap: 4,
                  padding: "4px 8px", borderRadius: 4,
                  backgroundColor: val === "PASS" ? "var(--badge-success-bg, #ecfdf3)" : "var(--badge-error-bg, #fef3f2)",
                  border: `1px solid ${val === "PASS" ? "var(--badge-success-border, #abefc6)" : "var(--badge-error-border, #fecdca)"}`,
                }}>
                  <span style={{ fontSize: 12 }}>{val === "PASS" ? "✓" : "✕"}</span>
                  {key.replace(/_/g, " ")}
                </span>
              ))}
            </div>

            {/* Model inputs — refined bar */}
            {aiSuggestion.probability_model_inputs && (
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <div style={{ display: "flex", gap: 0, height: 5, borderRadius: 3, overflow: "hidden", backgroundColor: "var(--card-inset-bg)", border: "1px solid var(--card-inset-border)" }}>
                  {Object.entries(aiSuggestion.probability_model_inputs).map(([key, val]) => (
                    <div key={key} style={{ flex: val as number, backgroundColor: "#06b6d4", opacity: 0.2 + (val as number) * 0.35, borderRadius: 1 }} />
                  ))}
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  {Object.entries(aiSuggestion.probability_model_inputs).map(([key, val]) => (
                    <span key={key} style={{ fontSize: 8, color: "var(--muted-foreground)", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.02em" }}>
                      {key.replace(/_/g, " ")}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Divider */}
            <div style={{ height: 1, backgroundColor: "var(--border)" }} />

            {/* Considerations */}
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {finalStrikeCons.map((c, i) => <ConsiderationItem key={i} text={c.text} />)}
            </div>
          </div>
        </div>
      )}

      {/* === Constraints === */}
      <div style={cardStyle}>
        <div style={cardHeaderStyle}>
          <div style={{ width: 30, height: 30, borderRadius: 4, backgroundColor: "var(--badge-indigo-bg, #eef2ff)", display: "flex", alignItems: "center", justifyContent: "center", border: "1px solid var(--badge-indigo-border, #c5cdfb)" }}>
            <Target style={{ width: 14, height: 14, color: "var(--badge-indigo-text, #3730a3)" }} />
          </div>
          <span style={{ fontSize: 14, fontWeight: 600, color: "var(--foreground)", letterSpacing: "-0.01em" }}>Constraints</span>
        </div>
        <div style={cardBodyStyle}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            <div><span style={labelStyle}>Time Window</span><div style={valueStyle}>{formatTimestamp(mission.timeWindow.start)}</div></div>
            <div><span style={labelStyle}>Altitude Band</span><div style={valueStyle}>{mission.altitudeBand.min}–{mission.altitudeBand.max}m AGL</div></div>
            <div><span style={labelStyle}>Engagement</span><div style={valueStyle}>{mission.engagementMode}</div></div>
            <div><span style={labelStyle}>P(Neutralize)</span><div style={{ ...valueStyle, color: "var(--badge-success-text, #067647)", fontSize: 16 }}>{Math.round(mission.expected_neutralization_probability * 100)}%</div></div>
          </div>
        </div>
      </div>

      {/* === Mini Map Preview === */}
      <div style={{ ...cardStyle, height: 160, position: "relative" }}>
        <div style={{ width: "100%", height: "100%", backgroundColor: "#1a2332", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <svg viewBox="0 0 100 60" style={{ width: "100%", height: "100%" }} preserveAspectRatio="xMidYMid meet">
            <rect width="100" height="60" fill="#1a2332" />
            <line x1="0" y1="20" x2="100" y2="20" stroke="rgba(255,255,255,0.06)" strokeWidth="0.2" />
            <line x1="0" y1="40" x2="100" y2="40" stroke="rgba(255,255,255,0.06)" strokeWidth="0.2" />
            <line x1="25" y1="0" x2="25" y2="60" stroke="rgba(255,255,255,0.06)" strokeWidth="0.2" />
            <line x1="50" y1="0" x2="50" y2="60" stroke="rgba(255,255,255,0.06)" strokeWidth="0.2" />
            <line x1="75" y1="0" x2="75" y2="60" stroke="rgba(255,255,255,0.06)" strokeWidth="0.2" />
            {mission.engagement_area && mission.engagement_area.length >= 3 && (
              <polygon points="30,15 70,15 75,45 25,45" fill="rgba(97,114,243,0.12)" stroke="var(--primary, #6172F3)" strokeWidth="0.4" strokeDasharray="2 1" />
            )}
            {linkedThreat && <circle cx="55" cy="28" r="2" fill="var(--chart-red)" />}
            <circle cx="40" cy="38" r="1.5" fill="var(--primary, #6172F3)" />
            <text x="42" y="39" fill="rgba(255,255,255,0.7)" fontSize="2.5" fontWeight="700">ASSET</text>
            {linkedThreat && <text x="57" y="27" fill="rgba(255,255,255,0.7)" fontSize="2.5" fontWeight="700">THREAT</text>}
          </svg>
        </div>
        <button onClick={() => navigate("/field/map")} style={{ position: "absolute", bottom: 10, right: 10, padding: "8px 12px", borderRadius: 4, border: "none", backgroundColor: "rgba(255,255,255,0.95)", color: "var(--foreground)", fontSize: 12, fontWeight: 600, fontFamily: FG, cursor: "pointer", display: "flex", alignItems: "center", gap: 4, boxShadow: "0 2px 8px rgba(0,0,0,0.3)" }}>
          <MapPin style={{ width: 11, height: 11 }} /> Full Map
        </button>
      </div>

      {/* === Mission Timeline === */}
      {mission.timeline && mission.timeline.length > 0 && (
        <div style={cardStyle}>
          <div style={cardHeaderStyle}>
            <div style={{ width: 30, height: 30, borderRadius: 4, backgroundColor: "var(--badge-gray-bg, #f9fafb)", display: "flex", alignItems: "center", justifyContent: "center", border: "1px solid var(--badge-gray-border, #eaecf0)" }}>
              <Clock style={{ width: 14, height: 14, color: "var(--badge-gray-text, #344054)" }} />
            </div>
            <span style={{ fontSize: 14, fontWeight: 600, color: "var(--foreground)", letterSpacing: "-0.01em" }}>Mission Timeline</span>
          </div>
          <div style={{ ...cardBodyStyle, gap: 0 }}>
            {mission.timeline.map((entry: any, i: number) => {
              const isFirst = i === 0;
              const c = getTimelineStateColor(entry.state);
              return (
                <div key={i} style={{ display: "flex", gap: 12 }}>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 16 }}>
                    <div style={{ width: 9, height: 9, borderRadius: "50%", backgroundColor: isFirst ? c : "var(--border)", flexShrink: 0, marginTop: 8, border: isFirst ? `2px solid color-mix(in srgb, ${c} 25%, transparent)` : "none", boxSizing: "content-box" as const }} />
                    {i < mission.timeline.length - 1 && <div style={{ width: 1, flex: 1, backgroundColor: "var(--border)", minHeight: 24 }} />}
                  </div>
                  <div style={{ paddingBottom: 16, flex: 1 }}>
                    <div style={{ fontSize: 14, fontWeight: 600, color: "var(--foreground)", lineHeight: "20px" }}>{entry.state}</div>
                    <div style={{ fontSize: 12, color: "var(--muted-foreground)", marginTop: 4, lineHeight: "18px" }}>{formatTimestamp(entry.timestamp)}{entry.actor ? ` · ${entry.actor}` : ""}</div>
                    {entry.notes && <div style={{ fontSize: 12, color: "var(--muted-foreground)", marginTop: 4, lineHeight: "18px", fontStyle: "italic" }}>{entry.notes}</div>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* === Execution Steps === */}
      {mission.execution_steps && mission.execution_steps.length > 0 && (
        <div style={cardStyle}>
          <div style={cardHeaderStyle}>
            <div style={{ width: 30, height: 30, borderRadius: 4, backgroundColor: "var(--badge-info-bg, #eff8ff)", display: "flex", alignItems: "center", justifyContent: "center", border: "1px solid var(--badge-info-border, #b2ddff)" }}>
              <CheckCircle2 style={{ width: 14, height: 14, color: "var(--badge-info-text, #175cd3)" }} />
            </div>
            <span style={{ fontSize: 14, fontWeight: 600, color: "var(--foreground)", letterSpacing: "-0.01em" }}>Execution Steps</span>
          </div>
          <div style={cardBodyStyle}>
            {mission.execution_steps.map((step: any, idx: number) => {
              const sc = step.status === "DONE" ? "var(--badge-success-text, #067647)"
                : step.status === "IN_PROGRESS" ? "var(--badge-warning-text, #b54708)"
                : step.status === "FAILED" ? "var(--badge-error-text, #b42318)"
                : "var(--muted-foreground)";
              const scBg = step.status === "DONE" ? "var(--badge-success-bg, #ecfdf3)"
                : step.status === "IN_PROGRESS" ? "var(--badge-warning-bg, #fffaeb)"
                : step.status === "FAILED" ? "var(--badge-error-bg, #fef3f2)"
                : "var(--badge-gray-bg, #f9fafb)";
              const scBorder = step.status === "DONE" ? "var(--badge-success-border, #abefc6)"
                : step.status === "IN_PROGRESS" ? "var(--badge-warning-border, #fedf89)"
                : step.status === "FAILED" ? "var(--badge-error-border, #fecdca)"
                : "var(--badge-gray-border, #eaecf0)";
              return (
                <div key={step.step_id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 12px", borderRadius: 4, backgroundColor: step.status === "IN_PROGRESS" ? "var(--badge-warning-bg, #fffaeb)" : "transparent", border: step.status === "IN_PROGRESS" ? "1px solid var(--badge-warning-border, #fedf89)" : idx < mission.execution_steps.length - 1 ? "none" : "none", borderBottom: idx < mission.execution_steps.length - 1 && step.status !== "IN_PROGRESS" ? "1px solid var(--card-header-border)" : "none", marginBottom: step.status === "IN_PROGRESS" ? 4 : 0 }}>
                  <div style={{ width: 26, height: 26, borderRadius: 4, border: `1px solid ${scBorder}`, backgroundColor: scBg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700, color: sc, flexShrink: 0 }}>
                    {step.status === "DONE" ? "✓" : step.status === "FAILED" ? "✕" : idx + 1}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 14, fontWeight: 600, color: "var(--foreground)", lineHeight: "20px" }}>{step.label}</div>
                    {step.assigned_operator && <div style={{ fontSize: 12, color: "var(--muted-foreground)", lineHeight: "16px", marginTop: 0 }}>{step.assigned_operator}</div>}
                  </div>
                  <span style={{ fontSize: 12, fontWeight: 600, padding: "4px 8px", borderRadius: 4, color: sc, backgroundColor: scBg, border: `1px solid ${scBorder}`, letterSpacing: "0.02em" }}>
                    {step.status.replace(/_/g, " ")}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* === Pre-Mission: Start Mission Card === */}
      {isActive && !missionStarted && !outcomeSubmitted && (
        <div style={{
          ...cardStyle,
          border: "1px solid var(--badge-indigo-border, #c7d7fe)",
          boxShadow: "var(--elevation-md), 0 0 0 1px var(--badge-indigo-border, #c7d7fe)",
        }}>
          <div style={{ ...cardHeaderStyle, backgroundColor: "var(--badge-indigo-bg, #eef2ff)", borderBottomColor: "var(--badge-indigo-border, #c7d7fe)" }}>
            <div style={{ width: 30, height: 30, borderRadius: 4, backgroundColor: "var(--badge-indigo-bg, #eef2ff)", display: "flex", alignItems: "center", justifyContent: "center", border: "1px solid var(--badge-indigo-border, #c7d7fe)" }}>
              <Zap style={{ width: 14, height: 14, color: "var(--badge-indigo-text, #3730a3)" }} />
            </div>
            <div>
              <span style={{ fontSize: 14, fontWeight: 700, color: "var(--foreground)", display: "block", letterSpacing: "-0.01em" }}>Mission Accepted</span>
              <span style={{ fontSize: 12, color: "var(--muted-foreground)" }}>Review briefing below and start when ready</span>
            </div>
          </div>

          <div style={cardBodyStyle}>
            {/* Readiness checklist */}
            <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: "var(--foreground)", marginBottom: 12, letterSpacing: "0.04em", textTransform: "uppercase" }}>
                PRE-MISSION CHECKLIST
              </span>
              {([
                { key: "intelReviewed" as const, label: "Intel briefing reviewed", desc: "Threat data, classification & trajectory" },
                { key: "assetsConfirmed" as const, label: "Assets confirmed ready", desc: "Primary & secondary assets operational" },
                { key: "commsVerified" as const, label: "Comms channel verified", desc: "PTT link to command confirmed" },
                { key: "ropUnderstood" as const, label: "Rules of engagement understood", desc: "Engagement mode & constraints acknowledged" },
              ]).map((item) => (
                <button
                  key={item.key}
                  onClick={() => toggleCheck(item.key)}
                  style={{
                    display: "flex", alignItems: "center", gap: 12,
                    padding: "12px 16px", minHeight: 48,
                    backgroundColor: readinessChecks[item.key] ? "var(--badge-success-bg, #ecfdf3)" : "var(--card)",
                    border: readinessChecks[item.key] ? "1px solid var(--badge-success-border, #abefc6)" : "1px solid var(--border)",
                    borderRadius: 4,
                    cursor: "pointer", textAlign: "left", fontFamily: FG,
                    marginBottom: 8,
                    transition: "all 150ms ease",
                    boxShadow: readinessChecks[item.key] ? "inset 0 1px 2px rgba(6,118,71,0.08)" : "var(--elevation-xs)",
                  }}
                >
                  <div style={{
                    width: 24, height: 24, borderRadius: 4,
                    border: readinessChecks[item.key] ? "none" : "1.5px solid var(--border)",
                    backgroundColor: readinessChecks[item.key] ? "var(--badge-success-text, #067647)" : "var(--background)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    flexShrink: 0, transition: "all 150ms ease",
                  }}>
                    {readinessChecks[item.key] && (
                      <CheckCircle2 style={{ width: 14, height: 14, color: "#fff" }} />
                    )}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{
                      fontSize: 14, fontWeight: readinessChecks[item.key] ? 600 : 500,
                      color: readinessChecks[item.key] ? "var(--badge-success-text, #067647)" : "var(--foreground)",
                      transition: "color 150ms ease",
                    }}>
                      {item.label}
                    </div>
                    <div style={{ fontSize: 12, color: "var(--muted-foreground)", marginTop: 4 }}>{item.desc}</div>
                  </div>
                </button>
              ))}
            </div>

            {/* Progress indicator */}
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ flex: 1, height: 5, borderRadius: 3, backgroundColor: "var(--card-inset-bg)", overflow: "hidden", border: "1px solid var(--card-inset-border)" }}>
                <div style={{
                  width: `${(Object.values(readinessChecks).filter(Boolean).length / 4) * 100}%`,
                  height: "100%",
                  backgroundColor: allChecksComplete ? "var(--badge-success-text, #067647)" : "#6172F3",
                  borderRadius: 2,
                  transition: "width 250ms ease",
                }} />
              </div>
              <span style={{ fontSize: 12, fontWeight: 700, color: "var(--foreground)", fontFamily: "monospace" }}>
                {Object.values(readinessChecks).filter(Boolean).length}/4
              </span>
            </div>

            {/* Start Mission CTA */}
            <button
              onClick={handleStartMission}
              disabled={!allChecksComplete}
              style={{
                height: 52, border: "none", borderRadius: 4,
                backgroundColor: allChecksComplete ? "var(--foreground)" : "var(--muted)",
                color: allChecksComplete ? "var(--background)" : "var(--muted-foreground)",
                fontSize: 16, fontWeight: 700, fontFamily: FG,
                cursor: allChecksComplete ? "pointer" : "not-allowed",
                width: "100%",
                display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                transition: "all 200ms ease",
                boxShadow: allChecksComplete ? "0 2px 8px rgba(16,24,40,0.15)" : "none",
                letterSpacing: "-0.01em",
              }}
            >
              <Zap style={{ width: 16, height: 16 }} />
              Start Mission
            </button>

            {!allChecksComplete && (
              <div style={{ fontSize: 12, color: "var(--badge-warning-text, #b54708)", textAlign: "center", fontWeight: 500 }}>
                Complete all checklist items to enable mission start
              </div>
            )}
          </div>
        </div>
      )}

      {/* === Active Mission: Task State Machine === */}
      {isActive && missionStarted && !outcomeSubmitted && (
        <div style={{ ...cardStyle, border: "1px solid var(--badge-warning-border, #fedf89)", boxShadow: "var(--elevation-md), 0 0 0 1px var(--badge-warning-border, #fedf89)" }}>
          <div style={{ ...cardHeaderStyle, backgroundColor: "var(--badge-warning-bg, #fffaeb)", borderBottomColor: "var(--badge-warning-border, #fedf89)" }}>
            <div style={{ width: 30, height: 30, borderRadius: 4, backgroundColor: "var(--badge-warning-bg, #fffaeb)", display: "flex", alignItems: "center", justifyContent: "center", border: "1px solid var(--badge-warning-border, #fedf89)" }}>
              <Navigation style={{ width: 14, height: 14, color: "var(--badge-warning-text, #b54708)" }} />
            </div>
            <span style={{ fontSize: 14, fontWeight: 700, color: "var(--foreground)", letterSpacing: "-0.01em" }}>Active Task</span>
            <span style={{ fontSize: 12, fontWeight: 700, padding: "4px 8px", borderRadius: 4, backgroundColor: "var(--badge-success-bg, #ecfdf3)", color: "var(--badge-success-text, #067647)", border: "1px solid var(--badge-success-border, #abefc6)", letterSpacing: "0.04em" }}>LIVE</span>
          </div>

          <div style={cardBodyStyle}>
            {/* State progress bar */}
            <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
              {TASK_STATES.map((s, i) => {
                const isCurrentOrPast = TASK_STATES.indexOf(taskState) >= i;
                const isCurrent = taskState === s;
                return (
                  <React.Fragment key={s}>
                    <div style={{
                      width: 28, height: 28, borderRadius: 4,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: 12, fontWeight: 700, fontFamily: FG,
                      backgroundColor: isCurrentOrPast ? (isCurrent ? "var(--foreground)" : "var(--badge-success-bg, #ecfdf3)") : "var(--card-inset-bg)",
                      color: isCurrentOrPast ? (isCurrent ? "var(--background)" : "var(--badge-success-text, #067647)") : "var(--muted-foreground)",
                      border: `1.5px solid ${isCurrentOrPast ? (isCurrent ? "var(--foreground)" : "var(--badge-success-border, #abefc6)") : "var(--card-inset-border)"}`,
                      transition: "all 200ms ease",
                    }}>
                      {TASK_STATES.indexOf(taskState) > i ? "✓" : i + 1}
                    </div>
                    {i < TASK_STATES.length - 1 && <div style={{ flex: 1, height: 2, backgroundColor: TASK_STATES.indexOf(taskState) > i ? "var(--badge-success-border, #abefc6)" : "var(--card-inset-border)", borderRadius: 1, transition: "background-color 200ms ease" }} />}
                  </React.Fragment>
                );
              })}
            </div>
            <div style={{ fontSize: 14, fontWeight: 700, color: "var(--foreground)", textAlign: "center", letterSpacing: "-0.01em" }}>{taskState}</div>

            {taskState !== "Complete" ? (
              <button onClick={advanceState} style={{ height: 52, border: "none", borderRadius: 4, backgroundColor: "var(--foreground)", color: "var(--background)", fontSize: 14, fontWeight: 700, fontFamily: FG, cursor: "pointer", width: "100%", boxShadow: "0 2px 8px rgba(16,24,40,0.15)", transition: "all 150ms ease", letterSpacing: "-0.01em" }}>
                {taskState === "Acknowledge" && "Acknowledge"}
                {taskState === "En Route" && "Mark Engaged"}
                {taskState === "Engaged" && "Mark Complete"}
              </button>
            ) : (
              <button onClick={() => setShowOutcomeForm(true)} style={{ height: 52, border: "none", borderRadius: 4, backgroundColor: "var(--foreground)", color: "var(--background)", fontSize: 14, fontWeight: 700, fontFamily: FG, cursor: "pointer", width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, boxShadow: "0 2px 8px rgba(16,24,40,0.15)", letterSpacing: "-0.01em" }}>
                <Send style={{ width: 14, height: 14 }} /> Submit Outcome
              </button>
            )}
          </div>
        </div>
      )}

      {/* === Outcome Submit Form === */}
      {showOutcomeForm && (
        <div style={cardStyle}>
          <div style={cardHeaderStyle}>
            <div style={{ width: 30, height: 30, borderRadius: 4, backgroundColor: "var(--badge-success-bg, #ecfdf3)", display: "flex", alignItems: "center", justifyContent: "center", border: "1px solid var(--badge-success-border, #abefc6)" }}>
              <Send style={{ width: 14, height: 14, color: "var(--badge-success-text, #067647)" }} />
            </div>
            <span style={{ fontSize: 14, fontWeight: 600, color: "var(--foreground)", letterSpacing: "-0.01em" }}>Submit Outcome</span>
          </div>
          <div style={cardBodyStyle}>
            <div><span style={labelStyle}>Resolution</span>
              <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 8 }}>
                {([
                  { key: "CONTAINED", label: "Contained", desc: "Threat diverted or held off the target line." },
                  { key: "NEUTRALIZED", label: "Neutralized", desc: "Threat was fully stopped." },
                  { key: "PARTIAL", label: "Partial", desc: "Effect achieved, but not cleanly finished." },
                  { key: "ESCAPED", label: "Escaped", desc: "Threat broke through or withdrew unresolved." },
                ] as const).map((o) => (
                  <button key={o.key} onClick={() => setOutcomeType(o.key)} style={{
                    width: "100%", padding: "12px 16px", minHeight: 48,
                    border: outcomeType === o.key ? "1.5px solid #6172F3" : "1px solid var(--border)",
                    borderRadius: 4, backgroundColor: outcomeType === o.key ? "var(--badge-indigo-bg, #eef2ff)" : "var(--card)",
                    color: "var(--foreground)", textAlign: "left", cursor: "pointer", fontFamily: FG,
                    display: "flex", flexDirection: "column", gap: 4,
                    boxShadow: outcomeType === o.key ? "0 0 0 3px rgba(97,114,243,0.1)" : "var(--elevation-xs)",
                    transition: "all 150ms ease",
                  }}>
                    <span style={{ fontSize: 14, fontWeight: 600 }}>{o.label}</span>
                    <span style={{ fontSize: 12, color: "var(--muted-foreground)", fontWeight: 400 }}>{o.desc}</span>
                  </button>
                ))}
              </div>
            </div>
            <div><span style={labelStyle}>Operator Summary</span><textarea value={outcomeRemarks} onChange={(e) => setOutcomeRemarks(e.target.value)} rows={3} placeholder="Summarize what the asset did and what happened next." style={{ width: "100%", padding: 12, backgroundColor: "var(--card-inset-bg)", border: "1px solid var(--card-inset-border)", borderRadius: 4, color: "var(--foreground)", fontSize: 14, fontFamily: FG, outline: "none", resize: "none", marginTop: 8 }} /></div>
            <div style={{ display: "flex", gap: 8 }}>
              <button style={{ flex: 1, height: 44, border: "1.5px dashed var(--border)", borderRadius: 4, backgroundColor: "var(--card-inset-bg)", color: "var(--muted-foreground)", fontSize: 12, fontWeight: 500, fontFamily: FG, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 4 }}>
                <Camera style={{ width: 13, height: 13 }} /> Attach Evidence
              </button>
            </div>
            <div style={{ fontSize: 12, color: "var(--badge-warning-text, #b54708)", fontWeight: 500, padding: "8px 12px", borderRadius: 4, backgroundColor: "var(--badge-warning-bg, #fffaeb)", border: "1px solid var(--badge-warning-border, #fedf89)" }}>
              Operator-reported outcome. System-computed neutralisation data is recorded separately.
            </div>
            <button onClick={handleSubmitOutcome} style={{ height: 52, border: "none", borderRadius: 4, backgroundColor: "var(--foreground)", color: "var(--background)", fontSize: 14, fontWeight: 700, fontFamily: FG, cursor: "pointer", boxShadow: "0 2px 8px rgba(16,24,40,0.15)", letterSpacing: "-0.01em" }}>
              Confirm & Submit
            </button>
          </div>
        </div>
      )}

      {/* Outcome submitted confirmation */}
      {outcomeSubmitted && (
        <div style={{ ...cardStyle, borderColor: "var(--badge-success-border, #abefc6)", backgroundColor: "var(--card-tint-success)" }}>
          <div style={{ padding: 16, display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 30, height: 30, borderRadius: 4, backgroundColor: "var(--badge-success-bg, #ecfdf3)", display: "flex", alignItems: "center", justifyContent: "center", border: "1px solid var(--badge-success-border, #abefc6)" }}>
              <CheckCircle2 style={{ width: 15, height: 15, color: "var(--badge-success-text, #067647)" }} />
            </div>
            <div>
              <span style={{ fontSize: 14, fontWeight: 600, color: "var(--foreground)", display: "block", letterSpacing: "-0.01em" }}>Outcome Submitted</span>
              <span style={{ fontSize: 12, color: "var(--muted-foreground)" }}>
                {outcomeType} reported for {mission.name}. AAR will be generated from system and operator data.
              </span>
            </div>
          </div>
        </div>
      )}

      {/* === Assigned Assets === */}
      {missionAssets.length > 0 && (
        <div style={cardStyle}>
          <div style={cardHeaderStyle}>
            <div style={{ width: 30, height: 30, borderRadius: 4, backgroundColor: "var(--badge-cyan-bg, #ecfeff)", display: "flex", alignItems: "center", justifyContent: "center", border: "1px solid var(--badge-cyan-border, #a5f0fc)" }}>
              <Radio style={{ width: 14, height: 14, color: "var(--badge-cyan-text, #0e7490)" }} />
            </div>
            <span style={{ fontSize: 14, fontWeight: 600, color: "var(--foreground)", letterSpacing: "-0.01em" }}>Assigned Assets</span>
            <span style={{ fontSize: 12, fontWeight: 600, color: "var(--muted-foreground)", marginLeft: "auto", fontFamily: "monospace" }}>{missionAssets.length}</span>
          </div>
          <div style={cardBodyStyle}>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {missionAssets.map((a: any) => (
                <span key={a.id} style={{ fontSize: 12, fontWeight: 600, padding: "4px 12px", borderRadius: 4, backgroundColor: "var(--card-inset-bg)", color: "var(--foreground)", fontFamily: FG, border: "1px solid var(--card-inset-border)" }}>
                  {a.name}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Focus on Map button */}
      <button onClick={() => navigate("/field/map")} style={{ height: 48, border: "1px solid var(--border)", borderRadius: 4, backgroundColor: "var(--card)", color: "var(--foreground)", fontSize: 14, fontWeight: 600, fontFamily: FG, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, boxShadow: "var(--elevation-card)", transition: "all 150ms ease" }}>
        <MapPin style={{ width: 14, height: 14 }} /> Focus on Map
      </button>
    </div>
    </>
  );
}

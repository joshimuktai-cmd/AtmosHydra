import React, { useState } from "react";
import { useParams, useNavigate } from "react-router";
import { toast } from "sonner";
import {
  Target, Shield, AlertTriangle, CheckCircle2, XCircle, ChevronLeft,
  Clock, Zap, Radio, Crosshair, Lock, ArrowRight, Activity,
  FileText, ScrollText, Eye, Bot, ChevronRight, Play, Ban,
  MapPin, Wifi, WifiOff, TriangleAlert, ExternalLink,
  User, Send, Edit, Sparkles,
  Mic, MicOff, Volume2, PhoneCall, MessageSquare,
} from "lucide-react";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
import { Separator } from "../ui/separator";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "../ui/table";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "../ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import { Label } from "../ui/label";
import {
  missions, assets, notifications, aars, auditEvents, deviations, personnel,
  threats, aiSuggestions, commsSessions, commsTranscripts, type CommsTranscriptLine,
  formatTimestamp, formatTimeOnly,
  MISSION_STATES_CHAIN, MISSION_STATES_BRANCH,
  type Mission, type Deviation,
} from "../../data/mock-data";
import { PageHeader, PrimaryCTAButton, OutlineActionButton } from "../shared/PageHeader";
import { StatusBadge, statusToColor, priorityToColor, severityToColor } from "../shared/StatusBadge";
import { useRBAC } from "../shared/RBACContext";

const FG = "'Figtree', sans-serif";

/* ---- AI Card Styles ---- */
const AI_CSS = `
@keyframes aiEdgeGlow { 0%, 100% { opacity: 0.5; } 50% { opacity: 1; } }
@keyframes aiFadeUp { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
@keyframes aiSweep { 0% { transform: translateX(-100%); } 100% { transform: translateX(200%); } }
`;

function AIEdgeLine({ from, to }: { from: string; to: string }) {
  return (
    <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, background: `linear-gradient(90deg, ${from}, ${to})`, opacity: 0.7 }} />
      <div style={{ position: "absolute", top: 0, left: 0, width: "40%", height: "100%", background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.6), transparent)", animation: "aiSweep 4s ease-in-out infinite" }} />
    </div>
  );
}

function AIConsiderationItem({ text }: { text: string }) {
  return (
    <div style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
      <div style={{ width: 3, minHeight: 16, borderRadius: 1.5, backgroundColor: "var(--muted-foreground)", opacity: 0.25, flexShrink: 0, marginTop: 4 }} />
      <span style={{ fontSize: "var(--text-xs)", color: "var(--muted-foreground)", lineHeight: "18px", fontFamily: FG }}>{text}</span>
    </div>
  );
}

export function MissionDetailPage() {
  const { missionId } = useParams();
  const navigate = useNavigate();
  const mission = missions.find((m) => m.id === missionId);
  const [mfaStep, setMfaStep] = useState(0);
  const [mfaCode, setMfaCode] = useState("");
  const [missionApproved, setMissionApproved] = useState(false);
  const { canApprove, canSubmit: canSubmitRole, currentRole } = useRBAC();
  const [activeTab, setActiveTab] = useState("overview");
  const [selectedDeviation, setSelectedDeviation] = useState<Deviation | null>(null);
  const [ackFormOpen, setAckFormOpen] = useState(false);
  const [ackNote, setAckNote] = useState("");
  const [ackOwner, setAckOwner] = useState("");
  const [localDeviations, setLocalDeviations] = useState(deviations);
  const [devFilterSeverity, setDevFilterSeverity] = useState("all");
  const [devFilterStatus, setDevFilterStatus] = useState("all");

  if (!mission) {
    return (
      <div className="flex items-center justify-center h-full" style={{ fontFamily: FG }}>
        <div style={{ textAlign: "center" }}>
          <h2 style={{ color: "var(--foreground)", marginBottom: "var(--space-2)", fontFamily: FG }}>Mission Not Found</h2>
          <Button variant="outline" onClick={() => navigate("/missions")}>
            <ChevronLeft style={{ width: 16, height: 16, marginRight: "var(--space-1)" }} /> Back to Missions
          </Button>
        </div>
      </div>
    );
  }

  const missionNotifs = notifications.filter((n) => n.relatedMissionId === mission.id);
  const missionAAR = aars.find((a) => a.missionId === mission.id);
  const missionAudit = auditEvents.filter((e) => e.entityId === mission.id);
  const missionDeviations = localDeviations.filter((d) => d.missionId === mission.id);
  const timelineStates = mission.timeline.map((t) => t.state);

  const isCompleted = ["Completed", "Archived", "Neutralized"].includes(mission.status);
  const isActive = mission.status === "Active";
  const isDraft = ["Declared", "Detected", "Evaluated"].includes(mission.status);

  const newDeviationCount = missionDeviations.filter(d => d.status === "New").length;

  const filteredDeviations = missionDeviations
    .filter(d => devFilterSeverity === "all" || d.severity === devFilterSeverity)
    .filter(d => devFilterStatus === "all" || d.status === devFilterStatus);

  // AI data
  const linkedThreat = threats.find((t) => t.id === mission.linked_threat_id);
  const aiSuggestion = aiSuggestions.find((s) => s.threatId === mission.linked_threat_id);
  const sentinelData = linkedThreat?.sentinel_processing;

  // Intel AI considerations
  const intelAICons: string[] = [];
  if (linkedThreat) {
    const factors = sentinelData?.confidence_factors || [];
    const hasMultiSource = factors.some((f: any) => f.factor.toLowerCase().includes("multi-source"));
    if (!hasMultiSource) intelAICons.push("Single-source detection — no corroborating sensor data. Confidence may not hold under contested EM conditions.");
    if (linkedThreat.confidence_score < 0.7) intelAICons.push(`Confidence at ${Math.round(linkedThreat.confidence_score * 100)}% — below the 70% high-confidence threshold. Manual verification recommended before engagement.`);
    if ((sentinelData?.severity_drivers as any)?.proximity > 0.8) intelAICons.push("Threat proximity to protected zone is critical. Engagement window narrows with each second of delay.");
    if (linkedThreat.classification === "Unknown") intelAICons.push("Classification remains Unknown — could be civilian or friendly. Positive ID not yet confirmed by any sensor.");
  }
  const finalIntelAICons = intelAICons.slice(0, 2);
  if (finalIntelAICons.length < 2) finalIntelAICons.push("Threat trajectory prediction relies on last 3 data points. Evasive manoeuvres will invalidate the current model.");

  // Strike AI considerations
  const strikeCons: string[] = [];
  if (aiSuggestion) {
    if (aiSuggestion.expected_neutralization_probability < 0.8) strikeCons.push(`P(Neutralize) at ${Math.round(aiSuggestion.expected_neutralization_probability * 100)}% — below 80% optimal threshold. Consider adding a secondary asset for layered engagement.`);
    if (aiSuggestion.collateral_risk !== "Low") strikeCons.push(`Collateral risk rated ${aiSuggestion.collateral_risk}. Engagement may affect nearby friendly infrastructure or personnel.`);
    if (aiSuggestion.dispatch_mode === "REQUIRES_REVIEW") strikeCons.push("Auto-dispatch not eligible — this mission requires manual command authority approval before execution.");
    if (aiSuggestion.probability_model_inputs?.distance_penalty > 0.2) strikeCons.push(`High distance penalty (${Math.round(aiSuggestion.probability_model_inputs.distance_penalty * 100)}%) — asset is far from optimal engagement range. Effectiveness degrades with range.`);
  }
  const finalStrikeCons = strikeCons.slice(0, 2);
  if (finalStrikeCons.length < 2) finalStrikeCons.push("Time window is fixed. Delayed engagement reduces cumulative exposure time, lowering P(Neutralize) by ~3% per minute.");

  const handleAcknowledge = (dev: Deviation) => {
    setSelectedDeviation(dev);
    setAckFormOpen(true);
    setAckNote("");
    setAckOwner("");
  };

  const submitAcknowledge = () => {
    if (!selectedDeviation || !ackNote.trim()) return;
    const updated = localDeviations.map(d => {
      if (d.id === selectedDeviation.id) {
        return {
          ...d,
          status: "Acknowledged" as const,
          acknowledgedBy: "Col. Arjun Mehta",
          acknowledgedAt: new Date().toISOString(),
          acknowledgeNote: ackNote,
          owner: ackOwner || null,
          lastUpdated: new Date().toISOString(),
          auditTrail: [...d.auditTrail, {
            timestamp: new Date().toISOString(),
            actor: "Col. Arjun Mehta",
            action: "DEVIATION_ACKNOWLEDGED",
            note: ackNote,
          }],
        };
      }
      return d;
    });
    setLocalDeviations(updated);
    setAckFormOpen(false);
    setSelectedDeviation(null);
  };

  const markResolved = (devId: string) => {
    const updated = localDeviations.map(d => {
      if (d.id === devId) {
        return {
          ...d,
          status: "Resolved" as const,
          resolvedAt: new Date().toISOString(),
          lastUpdated: new Date().toISOString(),
          auditTrail: [...d.auditTrail, {
            timestamp: new Date().toISOString(),
            actor: "Col. Arjun Mehta",
            action: "DEVIATION_RESOLVED",
            note: "Marked resolved by operator.",
          }],
        };
      }
      return d;
    });
    setLocalDeviations(updated);
  };

  return (
    <div className="flex flex-col h-full" style={{ fontFamily: FG }}>
      {/* Sticky Header */}
      <PageHeader
        breadcrumbs={[
          { label: "Missions", href: "/missions" },
          { label: mission.name },
        ]}
        title={mission.name}
        subtitle={`${mission.id} · Threat: ${mission.threatId} · Assignee: ${mission.assignee} · Updated: ${formatTimestamp(mission.lastUpdated)}`}
        showAvatar={false}
        showIconButtons={false}
        rightActions={
          <div className="flex items-center" style={{ gap: "var(--space-2)" }}>
            {isDraft && (
              <div className="flex items-center" style={{ gap: "var(--space-2)" }}>
                <OutlineActionButton
                  icon={<Edit style={{ width: "14px", height: "14px" }} />}
                  label="Edit Draft"
                  onClick={() => toast.info("Mission parameters updated", { description: `${mission.name} edits submitted to Strike AI for re-validation.` })}
                />
                <OutlineActionButton
                  icon={<Zap style={{ width: "14px", height: "14px" }} />}
                  label="Run Validation"
                />
                {canSubmitRole && currentRole === "Command Planner" && (
                  <PrimaryCTAButton
                    icon={<Send style={{ width: "14px", height: "14px" }} />}
                    label="Submit for Approval"
                    onClick={() => toast.success("Mission submitted for approval", { description: `${mission.name} sent to Command Authority.` })}
                  />
                )}
              </div>
            )}
            {!missionApproved && mission.status === "Declared" && mission.validationStatus === "Valid" && canApprove && (
              <PrimaryCTAButton
                icon={<Shield style={{ width: "14px", height: "14px" }} />}
                label="Approve"
                onClick={() => setMfaStep(1)}
              />
            )}
            {missionApproved && (
              <StatusBadge label="Approved" color="success" />
            )}
            {isActive && newDeviationCount > 0 && (
              <PrimaryCTAButton
                icon={<AlertTriangle style={{ width: "14px", height: "14px" }} />}
                label={`Ack Deviations (${newDeviationCount})`}
                onClick={() => setActiveTab("deviations")}
              />
            )}
            {isCompleted && mission.status === "Completed" && (
              <PrimaryCTAButton
                icon={<FileText style={{ width: "14px", height: "14px" }} />}
                label="Open Mission Report"
                onClick={() => navigate(`/missions/${mission.id}/report`)}
              />
            )}
            <StatusBadge label={mission.status} color={statusToColor(mission.status)} />
            <StatusBadge label={mission.priorityTier} color={priorityToColor(mission.priorityTier)} />
            {mission.validationStatus === "Conflicts" && (
              <StatusBadge label="Conflicts" color="error" />
            )}
            {newDeviationCount > 0 && (
              <StatusBadge label={`${newDeviationCount} New Deviation${newDeviationCount > 1 ? "s" : ""}`} color="error" />
            )}
          </div>
        }
      />

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col overflow-hidden">
        <div className="shrink-0" style={{ padding: "var(--space-3) var(--space-6)" }}>
          <TabsList
            className="flex items-center"
            style={{
              borderRadius: "var(--radius)",
              border: "1px solid var(--border)",
              backgroundColor: "var(--muted)",
              overflow: "hidden",
              padding: "4px",
              gap: "4px",
              height: "auto",
              width: "fit-content",
            }}
          >
            {[
              { value: "overview", label: "Overview" },
              { value: "deviations", label: "Deviations", badge: newDeviationCount > 0 ? newDeviationCount.toString() : undefined },
              { value: "audit", label: "Audit Trail" },
              { value: "comms", label: "Comms" },
            ].map((tab) => (
              <TabsTrigger
                key={tab.value}
                value={tab.value}
                className="cursor-pointer border-0 relative"
                style={{
                  fontFamily: FG,
                  fontSize: "var(--text-sm)",
                  lineHeight: "20px",
                  padding: "var(--space-1) var(--space-3)",
                  borderRadius: "calc(var(--radius) - 2px)",
                  transition: "background-color 150ms, color 150ms, box-shadow 150ms",
                  backgroundColor: activeTab === tab.value ? "var(--card)" : "transparent",
                  fontWeight: activeTab === tab.value ? 600 : "var(--font-weight-normal)" as any,
                  color: activeTab === tab.value ? "var(--foreground)" : "var(--muted-foreground)",
                  boxShadow: activeTab === tab.value ? "var(--elevation-xs)" : "none",
                }}
              >
                {tab.label}
                {tab.badge && <StatusBadge label={tab.badge} color="error" className="ml-1" />}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>

        {/* Overview Tab */}
        <TabsContent value="overview" className="flex-1 overflow-y-auto mt-0">
          <div style={{ maxWidth: 1100, margin: "0 auto", padding: "var(--space-5) var(--space-6)", display: "flex", flexDirection: "column", gap: "var(--space-5)" }}>
            {/* Completed Mission Report CTA */}
            {isCompleted && mission.status === "Completed" && (
              <Card style={{ border: "2px solid color-mix(in srgb, var(--foreground) 20%, transparent)", backgroundColor: "color-mix(in srgb, var(--foreground) 5%, transparent)" }}>
                <CardContent className="flex items-center justify-between" style={{ padding: "var(--space-4)" }}>
                  <div className="flex items-center" style={{ gap: "var(--space-3)" }}>
                    <FileText style={{ width: 20, height: 20, color: "var(--foreground)" }} />
                    <div>
                      <span style={{ fontSize: "var(--text-sm)", fontWeight: 600, color: "var(--foreground)", fontFamily: FG }}>Mission Report Available</span>
                      <p style={{ fontSize: "var(--text-xs)", color: "var(--muted-foreground)", fontFamily: FG, margin: 0 }}>Full AAR with engagement summary, performance metrics, and AI evaluation.</p>
                    </div>
                  </div>
                  <OutlineActionButton
                    icon={<FileText style={{ width: 14, height: 14 }} />}
                    label="Open Mission Report"
                    onClick={() => navigate(`/missions/${mission.id}/report`)}
                  />
                </CardContent>
              </Card>
            )}

            {/* Active deviation banner */}
            {isActive && newDeviationCount > 0 && (
              <Card style={{ border: "1px solid var(--badge-error-border)", backgroundColor: "var(--badge-error-bg)" }}>
                <CardContent className="flex items-center justify-between" style={{ padding: "var(--space-3)" }}>
                  <div className="flex items-center" style={{ gap: "var(--space-2)" }}>
                    <AlertTriangle style={{ width: 16, height: 16, color: "var(--chart-red)" }} />
                    <span style={{ fontSize: "var(--text-xs)", color: "var(--badge-error-text)", fontWeight: "var(--font-weight-medium)" as any, fontFamily: FG }}>{newDeviationCount} new deviation(s) detected — acknowledgement required</span>
                  </div>
                  <OutlineActionButton
                    icon={<ArrowRight style={{ width: 14, height: 14 }} />}
                    label="View Deviations"
                    onClick={() => setActiveTab("deviations")}
                  />
                </CardContent>
              </Card>
            )}

            {/* Mission State Timeline */}
            <div>
              <span style={{ fontSize: "var(--text-sm)", fontWeight: 600, color: "var(--foreground)", display: "block", marginBottom: "var(--space-4)", fontFamily: FG }}>Mission State Timeline</span>
              <div style={{ border: "1px solid var(--border)", borderRadius: "var(--radius-card)", backgroundColor: "var(--card)", padding: "var(--space-5) var(--space-4)", boxShadow: "var(--elevation-xs)" }}>
                <div className="flex items-start" style={{ gap: 0 }}>
                  {MISSION_STATES_CHAIN.map((state, i) => {
                    const entry = mission.timeline.find((t) => t.state === state);
                    const reached = timelineStates.includes(state);
                    const isCurrent = mission.timeline[mission.timeline.length - 1]?.state === state;
                    return (
                      <div key={state} className="flex-1 flex flex-col items-center relative">
                        {i > 0 && (
                          <div
                            className="absolute"
                            style={{
                              top: 16,
                              right: "50%",
                              width: "100%",
                              height: 2,
                              backgroundColor: reached && timelineStates.includes(MISSION_STATES_CHAIN[i - 1]) ? "var(--chart-indigo)" : "var(--border)",
                              transition: "background-color 300ms",
                            }}
                          />
                        )}
                        <div
                          className="relative flex items-center justify-center shrink-0"
                          style={{
                            zIndex: 1,
                            width: 32,
                            height: 32,
                            borderRadius: "50%",
                            backgroundColor: isCurrent ? "var(--chart-indigo)" : reached ? "var(--foreground)" : "var(--muted)",
                            color: isCurrent || reached ? "var(--background)" : "var(--muted-foreground)",
                            boxShadow: isCurrent ? "0 0 0 4px color-mix(in srgb, var(--chart-indigo) 25%, transparent)" : reached ? "0 0 0 3px color-mix(in srgb, var(--foreground) 12%, transparent)" : "none",
                            transition: "all 300ms",
                          }}
                        >
                          {reached ? <CheckCircle2 style={{ width: 14, height: 14 }} /> : <span style={{ fontSize: "var(--text-xs)", fontFamily: FG, fontWeight: 600 }}>{i + 1}</span>}
                        </div>
                        <span style={{ fontSize: "var(--text-xs)", fontWeight: reached ? 600 : ("var(--font-weight-medium)" as any), marginTop: "var(--space-2)", textAlign: "center", color: isCurrent ? "var(--chart-indigo)" : reached ? "var(--foreground)" : "var(--muted-foreground)", fontFamily: FG }}>{state}</span>
                        {entry && (
                          <div style={{ textAlign: "center", marginTop: "var(--space-1)", padding: "var(--space-1) var(--space-2)", borderRadius: "var(--radius)", backgroundColor: isCurrent ? "color-mix(in srgb, var(--chart-indigo) 6%, transparent)" : "transparent" }}>
                            <span style={{ fontSize: "var(--text-2xs)", color: isCurrent ? "var(--chart-indigo)" : "var(--muted-foreground)", display: "block", fontFamily: FG, fontWeight: 500 }}>{formatTimeOnly(entry.timestamp)}</span>
                            <span style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", display: "block", fontFamily: FG }}>{entry.actor}</span>
                            {entry.notes && <p style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", maxWidth: 100, fontFamily: FG, margin: 0, overflow: "hidden", textOverflow: "ellipsis", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" as any, wordBreak: "break-word", marginTop: 4 }}>{entry.notes}</p>}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
                <div className="flex items-center" style={{ gap: "var(--space-2)", marginTop: "var(--space-4)", paddingTop: "var(--space-3)", borderTop: "1px solid var(--border)" }}>
                  <span style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", fontFamily: FG }}>Branch States:</span>
                  {MISSION_STATES_BRANCH.map((state) => (
                    <StatusBadge key={state} label={state} color="gray" />
                  ))}
                </div>
              </div>
            </div>

            <Separator />

            {/* Envelope & Constraints */}
            <div>
              <span style={{ fontSize: "var(--text-sm)", fontWeight: 600, color: "var(--foreground)", display: "block", marginBottom: "var(--space-3)", fontFamily: FG }}>Envelope & Constraints</span>
              <div className="grid" style={{ gridTemplateColumns: "repeat(3, 1fr)", gap: "var(--space-4)" }}>
                <Card className="border border-border">
                  <CardHeader style={{ paddingBottom: "var(--space-1)", padding: "var(--space-3)" }}>
                    <CardTitle style={{ fontSize: "var(--text-xs)", fontWeight: 600, color: "var(--foreground)", fontFamily: FG }}>4D Envelope</CardTitle>
                  </CardHeader>
                  <CardContent style={{ padding: "0 var(--space-3) var(--space-3) var(--space-3)" }}>
                    <div className="grid" style={{ gridTemplateColumns: "repeat(2, 1fr)", gap: "var(--space-2)" }}>
                      <InfoField label="Start" value={formatTimeOnly(mission.timeWindow.start)} />
                      <InfoField label="End" value={formatTimeOnly(mission.timeWindow.end)} />
                      <InfoField label="Alt Min" value={`${mission.altitudeBand.min}m`} />
                      <InfoField label="Alt Max" value={`${mission.altitudeBand.max}m`} />
                      <InfoField label="Geofence" value={`${mission.geofence.length} pts`} />
                      <InfoField label="Width" value="500m" />
                    </div>
                  </CardContent>
                </Card>
                <Card className="border border-border">
                  <CardHeader style={{ paddingBottom: "var(--space-1)", padding: "var(--space-3)" }}>
                    <CardTitle style={{ fontSize: "var(--text-xs)", fontWeight: 600, color: "var(--foreground)", fontFamily: FG }}>Kinematics</CardTitle>
                  </CardHeader>
                  <CardContent style={{ padding: "0 var(--space-3) var(--space-3) var(--space-3)" }}>
                    <div className="grid" style={{ gridTemplateColumns: "repeat(2, 1fr)", gap: "var(--space-2)" }}>
                      <InfoField label="Heading" value={mission.kinematicConstraints.heading} />
                      <InfoField label="Speed" value={mission.kinematicConstraints.speedRange} />
                      <InfoField label="Accel" value={mission.kinematicConstraints.accelerationLimits} />
                      <InfoField label="Turn Rate" value={mission.kinematicConstraints.turnRate} />
                    </div>
                  </CardContent>
                </Card>
                <Card className="border border-border">
                  <CardHeader style={{ paddingBottom: "var(--space-1)", padding: "var(--space-3)" }}>
                    <CardTitle style={{ fontSize: "var(--text-xs)", fontWeight: 600, color: "var(--foreground)", fontFamily: FG }}>EM Constraints</CardTitle>
                  </CardHeader>
                  <CardContent style={{ padding: "0 var(--space-3) var(--space-3) var(--space-3)" }}>
                    <div className="grid" style={{ gridTemplateColumns: "repeat(2, 1fr)", gap: "var(--space-2)" }}>
                      <InfoField label="Frequency" value={mission.emConstraints.frequencyAllocation} />
                      <InfoField label="BW Cap" value={mission.emConstraints.bandwidthCap} />
                      <InfoField label="Az Sector" value={mission.emConstraints.azimuthSector} />
                      <InfoField label="Elev Band" value={mission.emConstraints.elevationBand} />
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Assets */}
              <div style={{ marginTop: "var(--space-4)" }}>
                <span style={{ fontSize: "var(--text-xs)", fontWeight: 600, color: "var(--foreground)", display: "block", marginBottom: "var(--space-2)", fontFamily: FG }}>Assigned Assets</span>
                <div className="flex" style={{ gap: "var(--space-3)" }}>
                  {mission.assignedAssets.map((aid, i) => {
                    const asset = assets.find((a) => a.id === aid);
                    return (
                      <div key={aid} className="flex items-center flex-1" style={{ gap: "var(--space-2)", padding: "var(--space-3)", borderRadius: "var(--radius)", border: "1px solid var(--border)" }}>
                        <Crosshair style={{ width: 16, height: 16, color: "var(--chart-blue)", flexShrink: 0 }} />
                        <div className="flex-1 min-w-0">
                          <span style={{ fontSize: "var(--text-xs)", color: "var(--foreground)", fontWeight: "var(--font-weight-medium)" as any, fontFamily: FG }}>{asset?.name || aid}</span>
                          <span style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", display: "block", fontFamily: FG }}>{aid} | {asset?.frequencyBand}</span>
                        </div>
                        <div className="flex items-center" style={{ gap: "var(--space-1)" }}>
                          {i === 0 && <StatusBadge label="Primary" color="gray" />}
                          {asset && <StatusBadge label={asset.readiness} color={statusToColor(asset.readiness)} />}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* ROE */}
              <div style={{ marginTop: "var(--space-4)" }}>
                <span style={{ fontSize: "var(--text-xs)", fontWeight: 600, color: "var(--foreground)", display: "block", marginBottom: "var(--space-2)", fontFamily: FG }}>Rules of Engagement</span>
                <p style={{ fontSize: "var(--text-xs)", color: "var(--muted-foreground)", padding: "var(--space-3)", borderRadius: "var(--radius)", backgroundColor: "var(--secondary)", border: "1px solid var(--border)", fontFamily: FG, margin: 0 }}>
                  {mission.roe}
                </p>
              </div>
            </div>

            <Separator />

            {/* AI Analysis */}
            {(linkedThreat || aiSuggestion) && (
              <div>
                <style>{AI_CSS}</style>
                <span style={{ fontSize: "var(--text-sm)", fontWeight: 600, color: "var(--foreground)", display: "block", marginBottom: "var(--space-4)", fontFamily: FG }}>AI Analysis</span>
                <div className="grid" style={{ gridTemplateColumns: linkedThreat && sentinelData && aiSuggestion ? "1fr 1fr" : "1fr", gap: "var(--space-4)" }}>
                  {/* Intel AI Card */}
                  {linkedThreat && sentinelData && (
                    <Card style={{ position: "relative", overflow: "hidden", animation: "aiFadeUp 0.4s ease-out" }}>
                      <AIEdgeLine from="#6172F3" to="#6172F3" />
                      <CardContent style={{ padding: "var(--space-4)", display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
                        {/* Header */}
                        <div className="flex items-center justify-between">
                          <div className="flex items-center" style={{ gap: "var(--space-2)" }}>
                            <Sparkles style={{ width: 14, height: 14, color: "var(--muted-foreground)" }} />
                            <span style={{ fontSize: "var(--text-sm)", fontWeight: 600, color: "var(--foreground)", fontFamily: FG }}>Intel AI</span>
                          </div>
                          <span style={{ fontSize: "var(--text-2xs)", fontWeight: 500, color: "var(--muted-foreground)", fontFamily: FG }}>
                            {linkedThreat.associated_intel_ids?.length || 1} source{(linkedThreat.associated_intel_ids?.length || 1) > 1 ? "s" : ""} processed
                          </span>
                        </div>

                        {/* Pipeline */}
                        <div className="flex items-center" style={{ gap: 0 }}>
                          {["Ingest", "Correlate", "Classify", "Score"].map((step, i, arr) => (
                            <React.Fragment key={step}>
                              <div className="flex flex-col items-center" style={{ gap: 4, flex: 1 }}>
                                <div style={{ width: 6, height: 6, borderRadius: "50%", backgroundColor: "var(--foreground)", opacity: 0.7 }} />
                                <span style={{ fontSize: "var(--text-2xs)", fontWeight: 500, color: "var(--muted-foreground)" }}>{step}</span>
                              </div>
                              {i < arr.length - 1 && <div style={{ flex: 0.6, height: 1, backgroundColor: "var(--border)" }} />}
                            </React.Fragment>
                          ))}
                        </div>

                        {/* Key Outputs */}
                        <div className="flex" style={{ gap: 0, backgroundColor: "var(--secondary)", borderRadius: "var(--radius)", overflow: "hidden" }}>
                          {[
                            { label: "Classification", value: linkedThreat.classification },
                            { label: "Confidence", value: `${Math.round(linkedThreat.confidence_score * 100)}%` },
                            { label: "Severity", value: `${linkedThreat.severity_score <= 1 ? (linkedThreat.severity_score * 100).toFixed(0) : linkedThreat.severity_score}` },
                          ].map((item) => (
                            <div key={item.label} style={{ flex: 1, padding: "var(--space-2) var(--space-3)", backgroundColor: "var(--card)" }}>
                              <div style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", fontWeight: 500, marginBottom: 4, fontFamily: FG }}>{item.label}</div>
                              <div style={{ fontSize: "var(--text-sm)", fontWeight: 600, color: "var(--foreground)", fontFamily: FG }}>{item.value}</div>
                            </div>
                          ))}
                        </div>

                        {/* Confidence Factors */}
                        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
                          {sentinelData.confidence_factors?.map((f: any, i: number) => (
                            <div key={i} className="flex items-center" style={{ gap: "var(--space-2)" }}>
                              <span style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", fontWeight: 400, width: 100, flexShrink: 0, fontFamily: FG }}>{f.factor}</span>
                              <div style={{ flex: 1, height: 3, backgroundColor: "var(--border)", borderRadius: 2, overflow: "hidden" }}>
                                <div style={{ width: `${Math.round(f.weight * 100)}%`, height: "100%", backgroundColor: "var(--foreground)", borderRadius: 2, opacity: 0.35 }} />
                              </div>
                              <span style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", fontWeight: 500, width: 30, textAlign: "right", fontFamily: FG }}>{Math.round(f.weight * 100)}%</span>
                            </div>
                          ))}
                        </div>

                        <Separator />

                        {/* Considerations */}
                        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
                          {finalIntelAICons.map((text, i) => <AIConsiderationItem key={i} text={text} />)}
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  {/* Strike AI Card */}
                  {aiSuggestion && (
                    <Card style={{ position: "relative", overflow: "hidden", animation: "aiFadeUp 0.4s ease-out 0.1s both" }}>
                      <AIEdgeLine from="#06b6d4" to="#6172F3" />
                      <CardContent style={{ padding: "var(--space-4)", display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
                        {/* Header */}
                        <div className="flex items-center justify-between">
                          <div className="flex items-center" style={{ gap: "var(--space-2)" }}>
                            <Sparkles style={{ width: 14, height: 14, color: "var(--muted-foreground)" }} />
                            <span style={{ fontSize: "var(--text-sm)", fontWeight: 600, color: "var(--foreground)", fontFamily: FG }}>Strike AI</span>
                          </div>
                          <span style={{ fontSize: "var(--text-2xs)", fontWeight: 500, color: "var(--muted-foreground)", fontFamily: FG }}>
                            {aiSuggestion.confidence}% model confidence
                          </span>
                        </div>

                        {/* Rationale */}
                        <p style={{ fontSize: "var(--text-xs)", color: "var(--muted-foreground)", lineHeight: "18px", fontFamily: FG, margin: 0 }}>
                          {aiSuggestion.rationale_summary}
                        </p>

                        {/* Metrics */}
                        <div className="flex items-center" style={{ padding: "var(--space-3) 0", borderTop: "1px solid var(--border)", borderBottom: "1px solid var(--border)" }}>
                          {[
                            { value: `${Math.round(aiSuggestion.expected_neutralization_probability * 100)}%`, label: "P(Neutralize)" },
                            { value: aiSuggestion.projectedNeutralizationTime, label: "Est. Time" },
                            { value: aiSuggestion.collateral_risk, label: "Collateral" },
                          ].map((m, i) => (
                            <React.Fragment key={m.label}>
                              {i > 0 && <div style={{ width: 1, height: 28, backgroundColor: "var(--border)" }} />}
                              <div style={{ flex: 1, textAlign: "center" }}>
                                <div style={{ fontSize: "var(--text-base)", fontWeight: 700, color: "var(--foreground)", fontFamily: FG }}>{m.value}</div>
                                <div style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", marginTop: 4, fontWeight: 500, fontFamily: FG }}>{m.label}</div>
                              </div>
                            </React.Fragment>
                          ))}
                        </div>

                        {/* Feasibility */}
                        <div className="flex flex-wrap" style={{ gap: "var(--space-2)" }}>
                          {Object.entries(aiSuggestion.feasibility_summary).map(([key, val]) => (
                            <span key={key} style={{
                              fontSize: "var(--text-2xs)", fontWeight: 500, fontFamily: FG,
                              color: val === "PASS" ? "var(--foreground)" : "var(--badge-error-text, #b42318)",
                              display: "inline-flex", alignItems: "center", gap: 4,
                            }}>
                              <span style={{ opacity: val === "PASS" ? 0.4 : 1 }}>{val === "PASS" ? "✓" : "✕"}</span>
                              {key.replace(/_/g, " ")}
                            </span>
                          ))}
                        </div>

                        {/* Model Inputs Bar */}
                        {aiSuggestion.probability_model_inputs && (
                          <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-1)" }}>
                            <div className="flex" style={{ gap: 0, height: 4, borderRadius: 2, overflow: "hidden" }}>
                              {Object.entries(aiSuggestion.probability_model_inputs).map(([key, val]) => (
                                <div key={key} style={{ flex: val as number, backgroundColor: "var(--foreground)", opacity: 0.15 + (val as number) * 0.3, borderRadius: 1 }} />
                              ))}
                            </div>
                            <div className="flex justify-between">
                              {Object.entries(aiSuggestion.probability_model_inputs).map(([key]) => (
                                <span key={key} style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", fontWeight: 400, fontFamily: FG }}>
                                  {key.replace(/_/g, " ")}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        <Separator />

                        {/* Considerations */}
                        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
                          {finalStrikeCons.map((text, i) => <AIConsiderationItem key={i} text={text} />)}
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </div>
            )}

            <Separator />

            {/* Validation Results */}
            <div>
              <div className="flex items-center justify-between" style={{ marginBottom: "var(--space-3)" }}>
                <span style={{ fontSize: "var(--text-sm)", fontWeight: 600, color: "var(--foreground)", fontFamily: FG }}>Validation Results</span>
                <StatusBadge label={mission.validationStatus} color={statusToColor(mission.validationStatus)} />
              </div>
              {mission.validationStatus === "Valid" && (
                <div className="flex items-center" style={{ gap: "var(--space-2)", padding: "var(--space-3)", borderRadius: "var(--radius)", backgroundColor: "var(--badge-success-bg)", border: "1px solid var(--badge-success-border)", fontSize: "var(--text-xs)", color: "var(--badge-success-text)", fontFamily: FG }}>
                  <CheckCircle2 style={{ width: 16, height: 16 }} /> All validation checks passed
                </div>
              )}
              {mission.conflicts.length > 0 && (
                <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)", marginBottom: "var(--space-3)" }}>
                  {mission.conflicts.map((c, i) => (
                    <Card key={i} style={{ border: "1px solid var(--badge-error-border)", backgroundColor: "var(--badge-error-bg)" }}>
                      <CardContent style={{ padding: "var(--space-3)" }}>
                        <div className="flex items-start" style={{ gap: "var(--space-2)" }}>
                          <AlertTriangle style={{ width: 16, height: 16, color: "var(--chart-red)", flexShrink: 0, marginTop: "var(--space-1)" }} />
                          <div className="flex-1">
                            <span style={{ fontSize: "var(--text-xs)", color: "var(--badge-error-text)", fontWeight: "var(--font-weight-medium)" as any, display: "block", fontFamily: FG }}>{c}</span>
                            <div className="flex items-center" style={{ gap: "var(--space-2)", marginTop: "var(--space-2)" }}>
                              <StatusBadge label="High" color="gray" />
                              <Button variant="outline" size="sm" style={{ height: 20, fontSize: "var(--text-2xs)", padding: "0 var(--space-2)" }}>
                                <MapPin style={{ width: 10, height: 10, marginRight: 4 }} /> Locate on Map
                              </Button>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>

            <Separator />

            {/* Live Telemetry (Active only) */}
            {isActive && (
              <div>
                <div className="flex items-center" style={{ gap: "var(--space-2)", marginBottom: "var(--space-3)" }}>
                  <Activity style={{ width: 16, height: 16, color: "var(--chart-green)" }} />
                  <span style={{ fontSize: "var(--text-sm)", fontWeight: 600, color: "var(--foreground)", fontFamily: FG }}>Live Telemetry</span>
                  <StatusBadge label="Active" color="gray" />
                </div>
                <div className="grid" style={{ gridTemplateColumns: "repeat(3, 1fr)", gap: "var(--space-3)" }}>
                  <InfoField label="Track State" value="Jamming" />
                  <InfoField label="Target Position" value="31.298°N, 75.612°E" />
                  <InfoField label="EM Power Level" value="75W (nominal)" />
                  <InfoField label="Sector Angles" value="Az 160°–220°" />
                  <InfoField label="Effective Range" value="2,100m" />
                  <InfoField label="Deviation Count" value={missionDeviations.length.toString()} />
                </div>
              </div>
            )}

            {/* Outcomes Summary (Completed) */}
            {isCompleted && missionAAR && (
              <div>
                <Separator style={{ marginBottom: "var(--space-6)" }} />
                <span style={{ fontSize: "var(--text-sm)", fontWeight: 600, color: "var(--foreground)", display: "block", marginBottom: "var(--space-3)", fontFamily: FG }}>Outcomes Summary</span>
                <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(130px, 1fr))", gap: "var(--space-3)" }}>
                  <InfoField label="Detection" value={missionAAR.engagementSummary.detectionTime} />
                  <InfoField label="Approval" value={missionAAR.engagementSummary.approvalTime} />
                  <InfoField label="Activation" value={missionAAR.engagementSummary.activationTime} />
                  <InfoField label="Neutralization" value={missionAAR.engagementSummary.neutralizationTime} />
                  <InfoField label="Total Duration" value={missionAAR.engagementSummary.totalDuration} />
                </div>
              </div>
            )}

            {/* Mission Notifications */}
            <div>
              <Separator style={{ marginBottom: "var(--space-6)" }} />
              <div className="flex items-center" style={{ gap: "var(--space-2)", marginBottom: "var(--space-3)" }}>
                <span style={{ fontSize: "var(--text-sm)", fontWeight: 600, color: "var(--foreground)", fontFamily: FG }}>
                  Mission Notifications
                </span>
                {missionNotifs.length > 0 && (
                  <StatusBadge label={missionNotifs.length.toString()} color="gray" />
                )}
              </div>
              {missionNotifs.length === 0 ? (
                <p style={{ fontSize: "var(--text-xs)", color: "var(--muted-foreground)", fontFamily: FG, margin: 0 }}>No notifications for this mission.</p>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
                  {missionNotifs.map((n) => (
                    <Card key={n.id} style={{ border: !n.acknowledged ? "1px solid var(--badge-warning-border)" : "1px solid var(--border)", backgroundColor: !n.acknowledged ? "var(--badge-warning-bg)" : undefined }}>
                      <CardContent style={{ padding: "var(--space-3)" }}>
                        <div className="flex items-start" style={{ gap: "var(--space-2)" }}>
                          <div style={{
                            width: 8, height: 8, borderRadius: 9999, marginTop: 8, flexShrink: 0,
                            backgroundColor: n.severity === "Critical" ? "var(--chart-red)" : n.severity === "High" ? "var(--chart-amber)" : "var(--chart-slate)",
                          }} />
                          <div className="flex-1">
                            <div className="flex items-center" style={{ gap: "var(--space-2)" }}>
                              <span style={{ fontSize: "var(--text-xs)", fontWeight: "var(--font-weight-medium)" as any, color: "var(--foreground)", fontFamily: FG }}>{n.title}</span>
                              <StatusBadge label={n.type} color="gray" />
                            </div>
                            <p style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", fontFamily: FG, margin: 0 }}>{n.description}</p>
                          </div>
                          <span style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", flexShrink: 0, fontFamily: FG }}>{formatTimestamp(n.timestamp)}</span>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </div>
        </TabsContent>

        {/* Deviations Tab */}
        <TabsContent value="deviations" className="flex-1 overflow-hidden mt-0">
          <div className="flex h-full">
            {/* Deviations list */}
            <div className={`${selectedDeviation && !ackFormOpen ? "w-1/2" : "flex-1"} flex flex-col overflow-hidden`} style={{ borderRight: "1px solid var(--border)" }}>
              <div className="shrink-0" style={{ padding: "var(--space-3) var(--space-4)", borderBottom: "1px solid var(--border)" }}>
                <div className="flex items-center justify-between" style={{ marginBottom: "var(--space-2)" }}>
                  <span style={{ fontSize: "var(--text-sm)", fontWeight: 600, color: "var(--foreground)", fontFamily: FG }}>Deviations — {mission.name}</span>
                  <StatusBadge label={`${missionDeviations.length} total`} color="gray" />
                </div>
                <div className="flex items-center" style={{ gap: "var(--space-2)" }}>
                  <Select value={devFilterSeverity} onValueChange={setDevFilterSeverity}>
                    <SelectTrigger size="sm" style={{ width: 120, height: 28, fontSize: "var(--text-xs)", fontFamily: FG }}><SelectValue placeholder="Severity" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Severity</SelectItem>
                      <SelectItem value="Critical">Critical</SelectItem>
                      <SelectItem value="High">High</SelectItem>
                      <SelectItem value="Medium">Medium</SelectItem>
                      <SelectItem value="Low">Low</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={devFilterStatus} onValueChange={setDevFilterStatus}>
                    <SelectTrigger size="sm" style={{ width: 130, height: 28, fontSize: "var(--text-xs)", fontFamily: FG }}><SelectValue placeholder="Status" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="New">New</SelectItem>
                      <SelectItem value="Acknowledged">Acknowledged</SelectItem>
                      <SelectItem value="In Progress">In Progress</SelectItem>
                      <SelectItem value="Resolved">Resolved</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="flex-1 overflow-y-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      {["Severity", "Type", "Detected", "Status", "Owner", "Last Update", "Actions"].map(h => (
                        <TableHead key={h} style={{ fontSize: "var(--text-2xs)", fontFamily: FG }}>{h}</TableHead>
                      ))}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredDeviations.map((d) => (
                      <TableRow
                        key={d.id}
                        className="cursor-pointer"
                        style={{ backgroundColor: selectedDeviation?.id === d.id ? "color-mix(in srgb, var(--muted) 60%, transparent)" : undefined }}
                        onClick={() => { setSelectedDeviation(d); setAckFormOpen(false); }}
                        onMouseEnter={(e) => { if (selectedDeviation?.id !== d.id) e.currentTarget.style.backgroundColor = "color-mix(in srgb, var(--muted) 50%, transparent)"; }}
                        onMouseLeave={(e) => { if (selectedDeviation?.id !== d.id) e.currentTarget.style.backgroundColor = "transparent"; }}
                      >
                        <TableCell><StatusBadge label={d.severity} color={severityToColor(d.severity)} /></TableCell>
                        <TableCell style={{ fontSize: "var(--text-xs)", color: "var(--foreground)", fontFamily: FG }}>{d.type}</TableCell>
                        <TableCell style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", fontFamily: FG }}>{formatTimeOnly(d.detectedTime)}</TableCell>
                        <TableCell><StatusBadge label={d.status} color={statusToColor(d.status)} /></TableCell>
                        <TableCell style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", fontFamily: FG }}>{d.owner || "—"}</TableCell>
                        <TableCell style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", fontFamily: FG }}>{formatTimeOnly(d.lastUpdated)}</TableCell>
                        <TableCell>
                          <div className="flex items-center" style={{ gap: "var(--space-1)" }}>
                            {d.status === "New" && (
                              <Button variant="outline" size="sm" style={{ height: 20, fontSize: "var(--text-2xs)", padding: "0 var(--space-2)" }} onClick={(e) => { e.stopPropagation(); handleAcknowledge(d); }}>
                                Ack
                              </Button>
                            )}
                            {d.status === "Acknowledged" && (
                              <Button variant="outline" size="sm" style={{ height: 20, fontSize: "var(--text-2xs)", padding: "0 var(--space-2)" }} onClick={(e) => { e.stopPropagation(); markResolved(d.id); }}>
                                Resolve
                              </Button>
                            )}
                            <Button variant="ghost" size="sm" style={{ height: 20, fontSize: "var(--text-2xs)", padding: "0 var(--space-1)" }} onClick={(e) => { e.stopPropagation(); setSelectedDeviation(d); setAckFormOpen(false); }}>
                              <Eye style={{ width: 12, height: 12 }} />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                {filteredDeviations.length === 0 && (
                  <div style={{ padding: "var(--space-8)", textAlign: "center" }}>
                    <CheckCircle2 style={{ width: 24, height: 24, color: "var(--chart-green)", margin: "0 auto var(--space-2)" }} />
                    <p style={{ fontSize: "var(--text-xs)", color: "var(--muted-foreground)", fontFamily: FG, margin: 0 }}>No deviations matching filters</p>
                  </div>
                )}
              </div>
            </div>

            {/* Deviation Detail Panel */}
            {selectedDeviation && !ackFormOpen && (
              <div className="w-1/2 flex flex-col overflow-y-auto" style={{ padding: "var(--space-4)" }}>
                <div className="flex items-center justify-between" style={{ marginBottom: "var(--space-4)" }}>
                  <div>
                    <div className="flex items-center" style={{ gap: "var(--space-2)" }}>
                      <span style={{ fontSize: "var(--text-sm)", fontWeight: 600, color: "var(--foreground)", fontFamily: FG }}>{selectedDeviation.id}</span>
                      <StatusBadge label={selectedDeviation.severity} color={severityToColor(selectedDeviation.severity)} />
                      <StatusBadge label={selectedDeviation.status} color={statusToColor(selectedDeviation.status)} />
                    </div>
                    <p style={{ fontSize: "var(--text-xs)", color: "var(--muted-foreground)", fontFamily: FG, margin: 0 }}>{selectedDeviation.type} — {selectedDeviation.missionName}</p>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => setSelectedDeviation(null)}>
                    <XCircle style={{ width: 16, height: 16 }} />
                  </Button>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
                  <div className="grid" style={{ gridTemplateColumns: "repeat(2, 1fr)", gap: "var(--space-3)" }}>
                    <InfoField label="Expected" value={selectedDeviation.expected} />
                    <InfoField label="Actual" value={selectedDeviation.actual} />
                    <InfoField label="Confidence" value={`${selectedDeviation.confidence}%`} />
                    <InfoField label="Detected" value={formatTimestamp(selectedDeviation.detectedTime)} />
                    <InfoField label="Last Updated" value={formatTimestamp(selectedDeviation.lastUpdated)} />
                    <InfoField label="Owner" value={selectedDeviation.owner || "Unassigned"} />
                  </div>

                  {selectedDeviation.impactedAssets.length > 0 && (
                    <div>
                      <span style={{ fontSize: "var(--text-xs)", fontWeight: 600, color: "var(--foreground)", display: "block", marginBottom: "var(--space-1)", fontFamily: FG }}>Impacted Assets</span>
                      <div className="flex flex-wrap" style={{ gap: "var(--space-2)" }}>
                        {selectedDeviation.impactedAssets.map(a => (
                          <StatusBadge key={a} label={a} color="gray" />
                        ))}
                      </div>
                    </div>
                  )}

                  {selectedDeviation.impactedConstraints.length > 0 && (
                    <div>
                      <span style={{ fontSize: "var(--text-xs)", fontWeight: 600, color: "var(--foreground)", display: "block", marginBottom: "var(--space-1)", fontFamily: FG }}>Impacted Constraints</span>
                      <div className="flex flex-wrap" style={{ gap: "var(--space-2)" }}>
                        {selectedDeviation.impactedConstraints.map(c => (
                          <StatusBadge key={c} label={c} color="gray" />
                        ))}
                      </div>
                    </div>
                  )}

                  {selectedDeviation.acknowledgeNote && (
                    <div>
                      <span style={{ fontSize: "var(--text-xs)", fontWeight: 600, color: "var(--foreground)", display: "block", marginBottom: "var(--space-1)", fontFamily: FG }}>Acknowledgement Note</span>
                      <p style={{ fontSize: "var(--text-xs)", color: "var(--muted-foreground)", padding: "var(--space-2)", backgroundColor: "var(--secondary)", borderRadius: "var(--radius)", border: "1px solid var(--border)", fontFamily: FG, margin: 0 }}>{selectedDeviation.acknowledgeNote}</p>
                      <span style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", marginTop: "var(--space-1)", display: "block", fontFamily: FG }}>
                        By {selectedDeviation.acknowledgedBy} at {selectedDeviation.acknowledgedAt ? formatTimestamp(selectedDeviation.acknowledgedAt) : "—"}
                      </span>
                    </div>
                  )}

                  <Separator />

                  {/* Audit Timeline */}
                  <div>
                    <span style={{ fontSize: "var(--text-xs)", fontWeight: 600, color: "var(--foreground)", display: "block", marginBottom: "var(--space-2)", fontFamily: FG }}>Deviation Timeline</span>
                    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
                      {selectedDeviation.auditTrail.map((entry, i) => (
                        <div key={i} className="flex items-start" style={{ gap: "var(--space-2)" }}>
                          <div style={{ width: 6, height: 6, borderRadius: "50%", backgroundColor: "var(--foreground)", marginTop: 8, flexShrink: 0 }} />
                          <div>
                            <span style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", fontFamily: FG }}>{formatTimestamp(entry.timestamp)}</span>
                            <span style={{ fontSize: "var(--text-2xs)", color: "var(--foreground)", fontWeight: "var(--font-weight-medium)" as any, marginLeft: "var(--space-2)", fontFamily: FG }}>{entry.actor}</span>
                            <p style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", fontFamily: FG, margin: 0 }}>{entry.note}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <Separator />

                  {/* Actions */}
                  <div className="flex items-center flex-wrap" style={{ gap: "var(--space-2)" }}>
                    {selectedDeviation.status === "New" && (
                      <Button size="sm" onClick={() => handleAcknowledge(selectedDeviation)}>
                        <CheckCircle2 style={{ width: 14, height: 14, marginRight: "var(--space-1)" }} /> Acknowledge Deviation
                      </Button>
                    )}
                    {selectedDeviation.status === "Acknowledged" && (
                      <Button size="sm" onClick={() => markResolved(selectedDeviation.id)}>
                        <CheckCircle2 style={{ width: 14, height: 14, marginRight: "var(--space-1)" }} /> Mark Resolved
                      </Button>
                    )}
                    <Button variant="outline" size="sm">Re-plan Mission</Button>
                    <Button variant="outline" size="sm">Pause Mission</Button>
                    <Button variant="destructive" size="sm">Abort Mission</Button>
                  </div>
                </div>
              </div>
            )}

            {/* Acknowledge Form */}
            {ackFormOpen && selectedDeviation && (
              <div className="w-1/2 flex flex-col overflow-y-auto" style={{ padding: "var(--space-4)" }}>
                <div className="flex items-center justify-between" style={{ marginBottom: "var(--space-4)" }}>
                  <span style={{ fontSize: "var(--text-sm)", fontWeight: 600, color: "var(--foreground)", fontFamily: FG }}>Acknowledge Deviation</span>
                  <Button variant="ghost" size="sm" onClick={() => setAckFormOpen(false)}>
                    <XCircle style={{ width: 16, height: 16 }} />
                  </Button>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
                  <Card className="border border-border">
                    <CardContent style={{ padding: "var(--space-3)" }}>
                      <div className="flex items-center" style={{ gap: "var(--space-2)", marginBottom: "var(--space-1)" }}>
                        <StatusBadge label={selectedDeviation.severity} color={severityToColor(selectedDeviation.severity)} />
                        <span style={{ fontSize: "var(--text-xs)", fontWeight: "var(--font-weight-medium)" as any, color: "var(--foreground)", fontFamily: FG }}>{selectedDeviation.type}</span>
                      </div>
                      <p style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", fontFamily: FG, margin: 0 }}>Expected: {selectedDeviation.expected}</p>
                      <p style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", fontFamily: FG, margin: 0 }}>Actual: {selectedDeviation.actual}</p>
                    </CardContent>
                  </Card>

                  <div>
                    <Label>Acknowledgement Note (required)</Label>
                    <Textarea
                      rows={3}
                      value={ackNote}
                      onChange={(e) => setAckNote(e.target.value)}
                      placeholder="Describe your assessment and any immediate actions taken..."
                    />
                  </div>

                  <div>
                    <Label>Assign Owner (optional)</Label>
                    <Select value={ackOwner} onValueChange={setAckOwner}>
                      <SelectTrigger><SelectValue placeholder="Select operator..." /></SelectTrigger>
                      <SelectContent>
                        {personnel.filter(p => p.status !== "Offline").map(p => (
                          <SelectItem key={p.id} value={p.name}>{p.name} — {p.role}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex items-center" style={{ gap: "var(--space-2)" }}>
                    <Button
                      disabled={!ackNote.trim()}
                      onClick={submitAcknowledge}
                    >
                      <Send style={{ width: 14, height: 14, marginRight: "var(--space-1)" }} /> Submit Acknowledgement
                    </Button>
                    <Button variant="outline" onClick={() => setAckFormOpen(false)}>Cancel</Button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </TabsContent>

        {/* Audit Trail Tab */}
        <TabsContent value="audit" className="flex-1 overflow-y-auto mt-0">
          <div style={{ maxWidth: 1100, margin: "0 auto", padding: "var(--space-6)" }}>
            <div className="flex items-center justify-between" style={{ marginBottom: "var(--space-3)" }}>
              <span style={{ fontSize: "var(--text-sm)", fontWeight: 600, color: "var(--foreground)", fontFamily: FG }}>Immutable Audit Trail</span>
              <Button variant="outline" size="sm" style={{ fontSize: "var(--text-2xs)", height: 24 }}>Export</Button>
            </div>
            <AuditTable events={missionAudit} mission={mission} />
          </div>
        </TabsContent>

        {/* Comms Tab */}
        <TabsContent value="comms" className="flex-1 overflow-y-auto mt-0">
          <div style={{ maxWidth: 1100, margin: "0 auto", padding: "var(--space-5) var(--space-6)", display: "flex", flexDirection: "column", gap: "var(--space-5)" }}>
            <CommsTabContent missionId={mission.id} missionState={mission.status} />
          </div>
        </TabsContent>
      </Tabs>

      {/* MFA Modal overlay */}
      {mfaStep > 0 && (
        <div className="fixed inset-0 flex items-center justify-center" style={{ backgroundColor: "var(--backdrop-modal)", zIndex: 50 }}>
          <Card style={{ width: 380, border: "1px solid var(--border)" }}>
            <CardContent style={{ padding: "var(--space-6)", textAlign: "center" }}>
              {mfaStep === 1 && (
                <div>
                  <Lock style={{ width: 40, height: 40, color: "var(--foreground)", margin: "0 auto var(--space-3)" }} />
                  <h3 style={{ color: "var(--foreground)", marginBottom: "var(--space-1)", fontFamily: FG }}>MFA Verification Required</h3>
                  <p style={{ fontSize: "var(--text-xs)", color: "var(--muted-foreground)", marginBottom: "var(--space-4)", fontFamily: FG }}>Enter 6-digit authentication code to approve {mission.name}</p>
                  <Input
                    placeholder="000000"
                    maxLength={6}
                    value={mfaCode}
                    onChange={(e) => setMfaCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    style={{ textAlign: "center", letterSpacing: "0.15em", marginBottom: "var(--space-3)", fontSize: "var(--text-lg)" }}
                  />
                  <div className="flex" style={{ gap: "var(--space-2)" }}>
                    <Button variant="outline" className="flex-1" onClick={() => { setMfaStep(0); setMfaCode(""); }}>Cancel</Button>
                    <Button
                      className="flex-1"
                      disabled={mfaCode.length !== 6}
                      onClick={() => setMfaStep(2)}
                      style={mfaCode.length !== 6 ? { opacity: 0.5, cursor: "not-allowed" } : {}}
                    >
                      Verify & Approve
                    </Button>
                  </div>
                </div>
              )}
              {mfaStep === 2 && (
                <div>
                  <CheckCircle2 style={{ width: 40, height: 40, color: "var(--chart-green)", margin: "0 auto var(--space-3)" }} />
                  <h3 style={{ color: "var(--foreground)", marginBottom: "var(--space-1)", fontFamily: FG }}>Mission Approved</h3>
                  <p style={{ fontSize: "var(--text-xs)", color: "var(--muted-foreground)", marginBottom: "var(--space-4)", fontFamily: FG }}>
                    {mission.name} approved. Audit entry created.
                  </p>
                  <Button onClick={() => {
                    setMfaStep(0);
                    setMfaCode("");
                    setMissionApproved(true);
                    toast.success("Mission Approved", { description: "Audit entry created." });
                  }}>Close</Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

/* ---- Comms Tab Content ---- */
const commsRoleColor = (role: string) =>
  role === "Command" ? "var(--chart-blue)" : role === "C-UAS" ? "var(--chart-green)" : role === "Drone" ? "var(--chart-amber)" : "var(--muted-foreground)";

function CommsTabContent({ missionId, missionState }: { missionId: string; missionState: string }) {
  const [joined, setJoined] = useState<string | null>(null);
  const [muted, setMuted] = useState(false);

  const isActive = missionState === "Active";
  const isCompleted = missionState === "Completed" || missionState === "Neutralized";

  const missionComms = commsSessions.filter(s => s.mission_id === missionId);
  const activeSessions = missionComms.filter(s => s.state !== "Ended");
  const endedSessions = missionComms.filter(s => s.state === "Ended");

  const formatDuration = (seconds: number): string => {
    const m = Math.floor(seconds / 60);
    if (m >= 60) return `${Math.floor(m / 60)}h ${m % 60}m`;
    return `${m}m`;
  };

  const formatTime = (iso: string): string => {
    const d = new Date(iso);
    return `${d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })} · ${d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}`;
  };

  const fmtTranscriptTime = (iso: string) => new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit" });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-5)" }}>

      {/* ── Active Mission: Live Channels ── */}
      {isActive && activeSessions.length > 0 && (
        <div>
          <span style={{ fontSize: "var(--text-sm)", fontWeight: 600, color: "var(--foreground)", fontFamily: FG, display: "flex", alignItems: "center", gap: "var(--space-2)", marginBottom: "var(--space-3)" }}>
            <Radio style={{ width: 16, height: 16, color: "var(--chart-green)" }} />
            Active Channels
            <span style={{ width: 8, height: 8, borderRadius: "50%", backgroundColor: "var(--chart-green)", boxShadow: "0 0 6px var(--chart-green)", animation: "pulse 2s infinite" }} />
          </span>
          <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
            {activeSessions.map(ch => {
              const isJoined = joined === ch.session_id;
              const transcript = commsTranscripts[ch.session_id] || [];
              return (
                <Card key={ch.session_id} style={{
                  borderRadius: "var(--radius-card)",
                  border: isJoined ? "2px solid var(--chart-green)" : undefined,
                  backgroundColor: isJoined ? "color-mix(in srgb, var(--chart-green) 3%, var(--card))" : undefined,
                }}>
                  <CardContent style={{ padding: 0 }}>
                    {/* Channel header */}
                    <div style={{
                      padding: "var(--space-4)", display: "flex", alignItems: "center", gap: "var(--space-3)",
                      borderBottom: "1px solid var(--border)",
                      background: isJoined ? "color-mix(in srgb, var(--chart-green) 6%, var(--card))" : "var(--secondary)",
                    }}>
                      <div style={{
                        width: 36, height: 36, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
                        backgroundColor: isJoined ? "var(--chart-green)" : "var(--muted-foreground)",
                      }}>
                        <Volume2 style={{ width: 18, height: 18, color: "#fff" }} />
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: "var(--text-sm)", fontWeight: 600, color: "var(--foreground)", fontFamily: FG }}>
                          {ch.session_id} · {ch.channel_type}
                        </div>
                        <div style={{ fontSize: "var(--text-xs)", fontFamily: FG, color: "var(--muted-foreground)" }}>
                          {ch.participants.length} participants · {formatDuration(ch.duration_s)}
                        </div>
                      </div>
                      <div style={{ width: 10, height: 10, borderRadius: "50%", backgroundColor: "var(--chart-green)", boxShadow: "0 0 6px var(--chart-green)", animation: "pulse 2s infinite" }} />
                      <span style={{ fontSize: "var(--text-2xs)", fontFamily: FG, fontWeight: 600, color: "var(--chart-green)" }}>LIVE</span>
                    </div>

                    {/* Participants */}
                    <div style={{ padding: "var(--space-3) var(--space-4)", display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
                      {ch.participants.map((p, i) => (
                        <div key={i} style={{ display: "flex", alignItems: "center", gap: "var(--space-3)", padding: "var(--space-1) 0" }}>
                          <div style={{
                            width: 28, height: 28, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
                            backgroundColor: `color-mix(in srgb, ${commsRoleColor(p.role)} 15%, var(--card))`,
                            border: p.speaking ? `2px solid ${commsRoleColor(p.role)}` : "1px solid var(--border)",
                          }}>
                            <span style={{ fontSize: "var(--text-2xs)", fontFamily: FG, fontWeight: 600, color: commsRoleColor(p.role) }}>
                              {p.role.charAt(0)}
                            </span>
                          </div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontSize: "var(--text-xs)", fontFamily: FG, fontWeight: 500, color: "var(--foreground)" }}>{p.name}</div>
                            <div style={{ fontSize: "var(--text-2xs)", fontFamily: FG, color: "var(--muted-foreground)" }}>{p.callsign} · {p.role}</div>
                          </div>
                          {p.speaking && (
                            <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                              {[0, 1, 2].map(j => (
                                <div key={j} style={{ width: 3, borderRadius: 2, backgroundColor: commsRoleColor(p.role), animation: `commsAudioBar 0.8s ease-in-out ${j * 0.15}s infinite alternate`, height: j === 1 ? 14 : 8 }} />
                              ))}
                            </div>
                          )}
                          {p.muted && <MicOff style={{ width: 14, height: 14, color: "var(--chart-red)", flexShrink: 0 }} />}
                          {!p.muted && !p.speaking && <Mic style={{ width: 14, height: 14, color: "var(--muted-foreground)", flexShrink: 0 }} />}
                          {p.connection_quality === "poor" ? (
                            <WifiOff style={{ width: 12, height: 12, color: "var(--chart-red)", flexShrink: 0 }} />
                          ) : (
                            <Wifi style={{ width: 12, height: 12, color: p.connection_quality === "good" ? "var(--chart-green)" : "var(--chart-amber)", flexShrink: 0 }} />
                          )}
                        </div>
                      ))}
                    </div>

                    {/* Join / controls */}
                    <div style={{ padding: "var(--space-3) var(--space-4)", borderTop: "1px solid var(--border)", display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
                      {!isJoined ? (
                        <Button
                          variant="default" size="sm"
                          onClick={() => { setJoined(ch.session_id); setMuted(false); toast.success("Joined comms channel", { description: `Connected to ${ch.session_id}` }); }}
                          style={{ fontSize: "var(--text-xs)", height: 32, backgroundColor: "var(--chart-green)", color: "#fff", border: "none", flex: 1 }}
                        >
                          <PhoneCall style={{ width: 14, height: 14, marginRight: 4 }} /> Join Channel
                        </Button>
                      ) : (
                        <>
                          <Button variant="outline" size="sm" onClick={() => setMuted(m => !m)} style={{ fontSize: "var(--text-xs)", height: 32, ...(muted ? { color: "var(--chart-red)", borderColor: "var(--chart-red)" } : {}) }}>
                            {muted ? <MicOff style={{ width: 14, height: 14, marginRight: 4 }} /> : <Mic style={{ width: 14, height: 14, marginRight: 4 }} />}
                            {muted ? "Unmute" : "Mute"}
                          </Button>
                          <Button variant="outline" size="sm" style={{ fontSize: "var(--text-xs)", height: 32 }}>
                            <AlertTriangle style={{ width: 14, height: 14, marginRight: 4 }} /> Priority
                          </Button>
                          <div style={{ flex: 1 }} />
                          <Button variant="outline" size="sm" onClick={() => { setJoined(null); setMuted(false); toast("Left comms channel"); }} style={{ fontSize: "var(--text-xs)", height: 32, color: "var(--chart-red)", borderColor: "var(--chart-red)" }}>
                            Leave
                          </Button>
                        </>
                      )}
                    </div>

                    {/* Live transcript */}
                    {isJoined && transcript.length > 0 && (
                      <div style={{ borderTop: "1px solid var(--border)", padding: "var(--space-3) var(--space-4)" }}>
                        <div style={{ fontSize: "var(--text-xs)", fontWeight: 600, color: "var(--foreground)", fontFamily: FG, marginBottom: "var(--space-2)" }}>Live Transcript</div>
                        <div style={{ maxHeight: 200, overflowY: "auto", display: "flex", flexDirection: "column", gap: "var(--space-1)", border: "1px solid var(--border)", borderRadius: "var(--radius)", padding: "var(--space-2)" }}>
                          {transcript.slice(0, 8).map((line, i) => (
                            <div key={i} style={{
                              display: "flex", gap: "var(--space-2)", padding: "var(--space-1) 0",
                              borderLeft: `3px solid ${commsRoleColor(line.role)}`, paddingLeft: "var(--space-2)",
                              ...(line.is_priority ? { backgroundColor: "color-mix(in srgb, var(--chart-amber) 8%, transparent)", borderRadius: "var(--radius)" } : {}),
                            }}>
                              <span style={{ fontSize: "var(--text-2xs)", fontFamily: FG, color: "var(--muted-foreground)", minWidth: 52, fontVariantNumeric: "tabular-nums" }}>{fmtTranscriptTime(line.timestamp)}</span>
                              <span style={{ fontSize: "var(--text-2xs)", fontFamily: FG, fontWeight: 600, color: commsRoleColor(line.role), minWidth: 60 }}>{line.speaker.split(" ").pop()}</span>
                              <span style={{ fontSize: "var(--text-2xs)", fontFamily: FG, color: "var(--foreground)", flex: 1, lineHeight: "16px" }}>{line.text}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* ── Active mission but no channels ── */}
      {isActive && activeSessions.length === 0 && (
        <div style={{ padding: "var(--space-8)", textAlign: "center", borderRadius: "var(--radius-card)", border: "1px solid var(--border)" }}>
          <Radio style={{ width: 28, height: 28, color: "var(--muted-foreground)", margin: "0 auto var(--space-3)" }} />
          <div style={{ fontSize: "var(--text-sm)", fontFamily: FG, fontWeight: 500, color: "var(--foreground)", marginBottom: "var(--space-1)" }}>No active comms channels</div>
          <div style={{ fontSize: "var(--text-xs)", fontFamily: FG, color: "var(--muted-foreground)" }}>Open a channel to begin voice communication with operators.</div>
        </div>
      )}

      {/* ── Completed Mission: Historical Transcripts ── */}
      {isCompleted && (
        <div>
          <span style={{ fontSize: "var(--text-sm)", fontWeight: 600, color: "var(--foreground)", fontFamily: FG, display: "flex", alignItems: "center", gap: "var(--space-2)", marginBottom: "var(--space-3)" }}>
            <MessageSquare style={{ width: 16, height: 16, color: "var(--muted-foreground)" }} />
            Communication Transcripts
          </span>
          {endedSessions.length === 0 ? (
            <div style={{ padding: "var(--space-6)", borderRadius: "var(--radius-card)", border: "1px solid var(--border)", textAlign: "center", fontSize: "var(--text-sm)", fontFamily: FG, color: "var(--muted-foreground)" }}>
              No communication transcripts available for this mission.
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
              {endedSessions.map(session => {
                const lines = commsTranscripts[session.session_id] || [];
                return (
                  <Card key={session.session_id} style={{ borderRadius: "var(--radius-card)" }}>
                    <CardContent style={{ padding: 0 }}>
                      <div style={{
                        padding: "var(--space-3) var(--space-4)", display: "flex", alignItems: "center", gap: "var(--space-3)",
                        borderBottom: lines.length > 0 ? "1px solid var(--border)" : "none",
                        backgroundColor: "var(--secondary)",
                      }}>
                        <MessageSquare style={{ width: 16, height: 16, color: "var(--muted-foreground)", flexShrink: 0 }} />
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: "var(--text-sm)", fontFamily: FG, fontWeight: 600, color: "var(--foreground)" }}>
                            {session.session_id} · {session.channel_type}
                          </div>
                          <div style={{ fontSize: "var(--text-xs)", fontFamily: FG, color: "var(--muted-foreground)" }}>
                            {formatTime(session.start_time)} — {formatDuration(session.duration_s)} · {session.participants.length} participants
                            {session.priority_interrupts > 0 && ` · ${session.priority_interrupts} priority interrupt${session.priority_interrupts > 1 ? "s" : ""}`}
                          </div>
                        </div>
                        {session.transcript_available ? (
                          <StatusBadge label="Transcript" color="success" />
                        ) : (
                          <StatusBadge label="No transcript" color="gray" />
                        )}
                      </div>
                      {lines.length > 0 && (
                        <div style={{ maxHeight: 220, overflowY: "auto", padding: "var(--space-3) var(--space-4)" }}>
                          {lines.slice(0, 8).map((line, i) => (
                            <div key={i} style={{
                              display: "flex", gap: "var(--space-2)", padding: "var(--space-1) 0",
                              borderLeft: `3px solid ${commsRoleColor(line.role)}`, paddingLeft: "var(--space-2)",
                              ...(line.is_priority ? { backgroundColor: "color-mix(in srgb, var(--chart-amber) 8%, transparent)", borderRadius: "var(--radius)" } : {}),
                            }}>
                              <span style={{ fontSize: "var(--text-2xs)", fontFamily: FG, color: "var(--muted-foreground)", minWidth: 52, fontVariantNumeric: "tabular-nums" }}>{fmtTranscriptTime(line.timestamp)}</span>
                              <span style={{ fontSize: "var(--text-2xs)", fontFamily: FG, fontWeight: 600, color: commsRoleColor(line.role), minWidth: 60 }}>{line.speaker.split(" ").pop()}</span>
                              <span style={{ fontSize: "var(--text-2xs)", fontFamily: FG, color: "var(--foreground)", flex: 1, lineHeight: "16px" }}>{line.text}</span>
                            </div>
                          ))}
                          {lines.length > 8 && (
                            <div style={{ textAlign: "center", padding: "var(--space-2) 0", marginTop: "var(--space-1)" }}>
                              <span style={{ fontSize: "var(--text-2xs)", fontFamily: FG, fontWeight: 500, color: "var(--accent)", cursor: "pointer" }}>
                                View full transcript ({lines.length} messages) →
                              </span>
                            </div>
                          )}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ── Draft / other states ── */}
      {!isActive && !isCompleted && (
        <div style={{ padding: "var(--space-8)", textAlign: "center", borderRadius: "var(--radius-card)", border: "1px solid var(--border)" }}>
          <Radio style={{ width: 28, height: 28, color: "var(--muted-foreground)", margin: "0 auto var(--space-3)" }} />
          <div style={{ fontSize: "var(--text-sm)", fontFamily: FG, fontWeight: 500, color: "var(--foreground)", marginBottom: "var(--space-1)" }}>Comms not available</div>
          <div style={{ fontSize: "var(--text-xs)", fontFamily: FG, color: "var(--muted-foreground)" }}>Communication channels open when mission is active.</div>
        </div>
      )}

      <style>{`@keyframes commsAudioBar { 0% { height: 4px; } 100% { height: 16px; } }`}</style>
    </div>
  );
}

function AuditTable({ events, mission }: { events: typeof auditEvents; mission: Mission }) {
  const allEvents = [
    ...mission.timeline.map((t, i) => ({
      id: `tl_${i}`, timestamp: t.timestamp, userId: t.actor, role: "—" as const,
      action: t.state, entityType: "Mission" as const, entityId: mission.id,
      stateTransition: t.state, details: t.notes || "",
    })),
    ...events,
  ].sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

  return (
    <Table>
      <TableHeader>
        <TableRow>
          {["Time", "Actor", "Action", "Transition", "Details"].map(h => (
            <TableHead key={h} style={{ fontSize: "var(--text-2xs)", fontFamily: FG }}>{h}</TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {allEvents.map((e, i) => (
          <TableRow key={i}>
            <TableCell style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", whiteSpace: "nowrap", fontFamily: FG }}>{formatTimestamp(e.timestamp)}</TableCell>
            <TableCell style={{ fontSize: "var(--text-2xs)", color: "var(--foreground)", fontFamily: FG }}>{e.userId}</TableCell>
            <TableCell style={{ fontSize: "var(--text-2xs)", color: "var(--foreground)", fontFamily: FG }}>{e.action}</TableCell>
            <TableCell style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", fontFamily: FG }}>{e.stateTransition}</TableCell>
            <TableCell style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", maxWidth: 200, fontFamily: FG }}>{e.details}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

function InfoField({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ padding: "var(--space-2)", borderRadius: "var(--radius)", backgroundColor: "var(--secondary)", border: "1px solid var(--border)" }}>
      <span style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", display: "block", fontFamily: FG }}>{label}</span>
      <span style={{ fontSize: "var(--text-xs)", color: "var(--foreground)", fontWeight: "var(--font-weight-medium)" as any, fontFamily: FG }}>{value}</span>
    </div>
  );
}
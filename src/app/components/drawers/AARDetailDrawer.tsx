import React, { useEffect } from "react";
import { FileText, Target, ChevronRight, Eye, Crosshair, Zap, CheckCircle2, XCircle } from "lucide-react";
import { SidePanel } from "./SidePanel";
import { useDrawer } from "./DrawerContext";
import { useRBAC } from "../shared/RBACContext";
import { toast } from "sonner";
import { aarList, missions } from "../../data/mock-data";

const FG = "'Figtree', sans-serif";

/* ── Primitives ── */

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ border: "1px solid var(--border)", borderRadius: "var(--radius)", backgroundColor: "var(--card)", overflow: "hidden" }}>
      <div style={{ padding: "12px 16px", borderBottom: "1px solid var(--border)", backgroundColor: "var(--secondary)" }}>
        <span style={{ fontSize: 12, fontFamily: FG, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase" as const, color: "var(--card-foreground)" }}>{title}</span>
      </div>
      <div>{children}</div>
    </div>
  );
}

function Row({ label, value, last = false }: { label: string; value: React.ReactNode; last?: boolean }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, padding: "12px 16px", borderBottom: last ? "none" : "1px solid var(--border)", fontFamily: FG }}>
      <span style={{ fontSize: 12, fontWeight: 500, color: "var(--muted-foreground)", flexShrink: 0 }}>{label}</span>
      <span style={{ fontSize: 12, fontWeight: 600, color: "var(--foreground)", textAlign: "right" as const, wordBreak: "break-word" as const, minWidth: 0 }}>{value}</span>
    </div>
  );
}

function TrailRow({ icon: Icon, title, subtitle, onClick }: { icon: React.ElementType; title: string; subtitle?: string; onClick?: () => void }) {
  return (
    <button onClick={onClick} style={{ display: "flex", alignItems: "center", gap: 12, width: "100%", textAlign: "left" as const, padding: "12px 16px", border: "none", borderTop: "1px solid var(--border)", background: "var(--card)", cursor: "pointer", fontFamily: FG }}>
      <div style={{ width: 28, height: 28, borderRadius: "var(--radius)", backgroundColor: "var(--secondary)", border: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        <Icon style={{ width: 14, height: 14, color: "var(--muted-foreground)" }} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: "var(--foreground)", lineHeight: "18px" }}>{title}</div>
        {subtitle && <div style={{ fontSize: 12, fontWeight: 500, color: "var(--muted-foreground)", lineHeight: "16px", marginTop: 4 }}>{subtitle}</div>}
      </div>
      <ChevronRight style={{ width: 16, height: 16, color: "var(--muted-foreground)", flexShrink: 0 }} />
    </button>
  );
}

/* ── Lifecycle timeline (monochrome) ── */

type PhaseStep = { label: string; icon: React.ElementType; seconds: number | null; achieved: boolean };

function LifecycleTimeline({ steps }: { steps: PhaseStep[] }) {
  return (
    <div style={{ padding: "16px" }}>
      <div style={{ display: "flex", alignItems: "flex-start" }}>
        {steps.map((step, i) => {
          const isLast = i === steps.length - 1;
          const Icon = step.icon;
          return (
            <div key={step.label} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", position: "relative" }}>
              {i > 0 && <div style={{ position: "absolute", left: 0, top: 14, width: "50%", height: 2, backgroundColor: "var(--border)" }} />}
              {!isLast && <div style={{ position: "absolute", right: 0, top: 14, width: "50%", height: 2, backgroundColor: "var(--border)" }} />}
              <div style={{ width: 28, height: 28, borderRadius: "50%", backgroundColor: step.achieved ? "var(--secondary)" : "var(--card)", border: `2px solid ${step.achieved ? "var(--foreground)" : "var(--border)"}`, display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1, position: "relative" }}>
                <Icon style={{ width: 13, height: 13, color: step.achieved ? "var(--foreground)" : "var(--border)" }} />
              </div>
              <div style={{ marginTop: 8, fontSize: 12, fontFamily: FG, fontWeight: 700, color: step.achieved ? "var(--foreground)" : "var(--muted-foreground)", textAlign: "center", letterSpacing: "0.04em" }}>{step.label}</div>
              <div style={{ marginTop: 4, fontSize: 12, fontFamily: FG, fontWeight: 600, color: "var(--muted-foreground)", textAlign: "center" }}>
                {step.seconds === null ? "—" : step.seconds === 0 ? "Skipped" : `${step.seconds}s`}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ── Helpers ── */

function formatDateTime(iso: string): string {
  const d = new Date(iso);
  return `${d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })} · ${d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}`;
}

function formatDuration(s: number): string {
  if (s === 0) return "—";
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return rem > 0 ? `${m}m ${rem}s` : `${m}m`;
}

function contextualNotes(outcome: string, classification: string, phase: string): string {
  if (outcome === "Aborted") {
    return `Engagement aborted prior to active jamming. Confidence threshold not met for autonomous authorisation. Threat ${classification.toLowerCase()} classified as low-priority due to insufficient track data. No EW emissions recorded. Review detection sensor calibration for ${phase} deployment zone.`;
  }
  if (outcome === "Failure") {
    if (classification === "Loitering Munition") {
      return `Engagement failed to achieve neutralisation against loitering munition. Target exhibited frequency-hopping evasion beyond system's adaptive re-tune window. Recommend HPM_PULSE burst mode as ${phase} escalation protocol for this threat class.`;
    }
    if (classification === "Tactical UAV") {
      return `Tactical UAV exceeded effective range of assigned asset before neutralisation could be confirmed. DEW dwell time insufficient at engagement range. Hardware diagnostics scheduled.`;
    }
    return `Asset performance fell below expected threshold. Neutralisation score below disruption minimum. Recommend hardware diagnostics before next deployment and review ${phase} sector coverage gaps.`;
  }
  if (outcome === "Partial") {
    if (classification === "Tactical UAV") {
      return `Engagement achieved DISRUPTED state but not full neutralisation. Target speed exceeded effective jam window at stated range. Threat was diverted from protected zone but likely recovered beyond engagement boundary.`;
    }
    return `Engagement partially effective — threat disrupted but not fully neutralised. Review engagement parameters for ${phase}: consider extending azimuth coverage or using RF_COMPOSITE multi-band approach.`;
  }
  if (classification === "Loitering Munition") {
    return `Loitering munition neutralised within ${phase} operational parameters. RF_SECTOR coverage confirmed effective against this threat class at stated range.`;
  }
  if (classification === "Commercial Recon") {
    return `Commercial reconnaissance drone neutralised. Engagement duration within expected parameters. No collateral RF emissions detected in neighbouring zones.`;
  }
  return `Engagement completed within ${phase} operational parameters. No significant deviations from mission execution plan. Asset performance nominal — cleared for immediate redeployment.`;
}

/* ── Component ── */

export function AARDetailDrawer() {
  const { drawer, setSize, openDrawer } = useDrawer();
  const { canFinalize } = useRBAC();

  useEffect(() => {
    if (drawer.size !== "compact") setSize("compact");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const aar = aarList.find((a) => a.aar_id === drawer.entityId);

  if (!aar) {
    return (
      <SidePanel title="AAR Detail" empty emptyMessage="After Action Review not found." footer={null}>
        <div />
      </SidePanel>
    );
  }

  const linkedMission = missions.find((m) => m.id === aar.mission_id);

  // AAR has exactly two states everywhere it's shown: submitted or pending.
  // A record with a completion date has been submitted.
  const aarSubmitted = Boolean(aar.completion_date);
  const aarStatusLabel = aarSubmitted ? "AAR submitted" : "AAR pending";
  const aarStatusColor = aarSubmitted ? "#10b981" : "#eab308"; // green : yellow

  const scoreState =
    aar.neutralisation_score === null ? "N/A"
    : aar.neutralisation_score >= 16 ? "NEUTRALISED"
    : aar.neutralisation_score >= 8 ? "DISRUPTED"
    : "ENGAGED";

  const { detect_s, track_s, engage_s, neutralize_s } = aar.engagement_phases;
  const lifecycleSteps: PhaseStep[] = [
    { label: "DETECT",     icon: Eye,          seconds: detect_s,    achieved: detect_s > 0 },
    { label: "TRACK",      icon: Crosshair,    seconds: track_s,     achieved: track_s > 0 },
    { label: "ENGAGE",     icon: Zap,          seconds: engage_s,    achieved: engage_s > 0 },
    { label: "NEUTRALIZE", icon: neutralize_s !== null ? CheckCircle2 : XCircle, seconds: neutralize_s, achieved: neutralize_s !== null },
  ];

  const btnOutline: React.CSSProperties = {
    height: 34, padding: "0 16px", borderRadius: "var(--radius-button)",
    border: "1px solid var(--border)", backgroundColor: "var(--card)",
    fontSize: 12, fontFamily: FG, fontWeight: 500, cursor: "pointer",
    color: "var(--card-foreground)", display: "inline-flex", alignItems: "center", gap: 8,
  };

  const footer = (
    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
      <button style={{ ...btnOutline, flex: 1 }} onClick={() => toast.success("AAR exported", { description: `${aar.aar_id} exported as PDF.` })}>
        <FileText style={{ width: 14, height: 14 }} />
        Export AAR
      </button>
    </div>
  );

  return (
    <SidePanel
      title={`AAR ${aar.aar_id}`}
      subtitle={`${aar.task_id} · ${aar.mission_id}`}
      statusBadge={{ label: aarStatusLabel, color: aarStatusColor, bgColor: `${aarStatusColor}15` }}
      timestamp={`Completed ${formatDateTime(aar.completion_date)}`}
      footer={footer}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>

        {/* MISSION IDENTITY */}
        <Section title="Mission Identity">
          <Row label="AAR ID"        value={aar.aar_id} />
          <Row label="Mission"       value={aar.mission_id} />
          <Row label="Task"          value={aar.task_id} />
          <Row label="Phase"         value={aar.phase} />
          <Row label="Operator"      value={aar.operator_name} />
          <Row label="Operator Type" value={aar.operator_type} />
          <Row label="Zone"          value={aar.zone_at_engagement} />
          <Row label="Edit Status"   value={aar.edit_status} />
          <Row label="Completed"     value={formatDateTime(aar.completion_date)} last />
        </Section>

        {/* ENGAGEMENT LIFECYCLE */}
        <Section title="Engagement Lifecycle">
          <LifecycleTimeline steps={lifecycleSteps} />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", borderTop: "1px solid var(--border)" }}>
            <div style={{ padding: "12px 16px", borderRight: "1px solid var(--border)" }}>
              <div style={{ fontSize: 12, fontFamily: FG, fontWeight: 700, color: "var(--muted-foreground)", textTransform: "uppercase" as const, letterSpacing: "0.08em", marginBottom: 4 }}>Total Duration</div>
              <div style={{ fontSize: 16, fontFamily: FG, fontWeight: 700, color: "var(--foreground)" }}>{formatDuration(aar.engagement_duration_s)}</div>
            </div>
            <div style={{ padding: "12px 16px" }}>
              <div style={{ fontSize: 12, fontFamily: FG, fontWeight: 700, color: "var(--muted-foreground)", textTransform: "uppercase" as const, letterSpacing: "0.08em", marginBottom: 4 }}>Phase Outcome</div>
              <div style={{ fontSize: 14, fontFamily: FG, fontWeight: 700, color: "var(--foreground)" }}>{scoreState}</div>
            </div>
          </div>
        </Section>

        {/* OUTCOME */}
        <Section title="Outcome">
          <Row label="Result"               value={aar.outcome} />
          <Row label="Neutralisation Score" value={aar.neutralisation_score !== null ? String(aar.neutralisation_score) : "N/A"} />
          <Row label="Score State"          value={scoreState} />
          <Row label="Elevate AI Flag"      value={aar.elevate_flag ? "Flagged for Review" : "Not flagged"} last />
        </Section>

        {/* THREAT CONTEXT */}
        <Section title="Threat Context">
          <Row label="Threat ID"            value={aar.threat_id} />
          <Row label="Classification"       value={aar.threat_classification} />
          <Row label="Speed at Intercept"   value={aar.threat_speed_kmh > 0 ? `${aar.threat_speed_kmh} km/h` : "—"} />
          <Row label="Altitude at Intercept" value={aar.threat_altitude_m > 0 ? `${aar.threat_altitude_m} m AGL` : "—"} />
          <Row label="Confidence at Engage" value={`${Math.round(aar.confidence_at_engagement * 100)}%`} last />
        </Section>

        {/* EW PARAMETERS */}
        <Section title="EW Parameters">
          <Row label="Wave Type"      value={aar.ew_wave_type} />
          <Row label="Frequency Band" value={aar.frequency_band} />
          <Row label="Asset Used"     value={aar.asset_used} last />
        </Section>

        {/* LINKED MISSION */}
        {linkedMission && (
          <Section title="Linked Mission">
            <TrailRow
              icon={Target}
              title={linkedMission.name || linkedMission.id}
              subtitle={`${linkedMission.status} · ${linkedMission.mission_type}`}
              onClick={() => openDrawer("mission-detail", linkedMission.id)}
            />
          </Section>
        )}

        {/* NOTES */}
        <Section title="Engagement Notes">
          <div style={{ padding: "16px 16px", fontSize: 12, fontFamily: FG, color: "var(--foreground)", lineHeight: "1.7" }}>
            {contextualNotes(aar.outcome, aar.threat_classification, aar.phase)}
          </div>
        </Section>

      </div>
    </SidePanel>
  );
}

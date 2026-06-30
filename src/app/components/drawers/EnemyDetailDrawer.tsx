/**
 * EnemyDetailDrawer — Enemy (hostile/unknown/neutralised aerial system) detail panel.
 * Section/Row design system matching the Task panel style.
 */

import React from "react";
import { useNavigate } from "react-router";
import {
  AlertTriangle, Crosshair, MapPin, Target, FileText,
  GitBranch, ChevronRight,
} from "lucide-react";
import { toast } from "sonner";
import { SidePanel } from "./SidePanel";
import { useDrawer } from "./DrawerContext";
import {
  threats, missions, allIntelObjects, jurisdictionZones, formatTimestamp,
  traces, observations,
} from "../../data/mock-data";

const FG = "'Figtree', sans-serif";

function Section({ title, right, children }: { title: string; right?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div style={{ border: "1px solid var(--border)", borderRadius: "var(--radius)", backgroundColor: "var(--card)", overflow: "hidden" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 16px", borderBottom: "1px solid var(--border)", backgroundColor: "var(--secondary)" }}>
        <span style={{ fontSize: 12, fontFamily: FG, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase" as const, color: "var(--card-foreground)" }}>{title}</span>
        {right}
      </div>
      <div>{children}</div>
    </div>
  );
}

function Row({ label, value, last = false }: { label: string; value: React.ReactNode; last?: boolean }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, padding: "12px 16px", borderBottom: last ? "none" : "1px solid var(--border)", fontFamily: FG }}>
      <span style={{ fontSize: 12, fontWeight: 500, color: "var(--muted-foreground)", flexShrink: 0 }}>{label}</span>
      <span style={{ fontSize: 14, fontWeight: 600, color: "var(--foreground)", textAlign: "right" as const, wordBreak: "break-word" as const, minWidth: 0 }}>{value}</span>
    </div>
  );
}

function SectionDivider({ label }: { label: string }) {
  return (
    <div style={{ padding: "8px 16px 8px", borderBottom: "1px solid var(--border)", borderTop: "1px solid var(--border)", backgroundColor: "var(--secondary)" }}>
      <span style={{ fontSize: 12, fontFamily: FG, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase" as const, color: "var(--muted-foreground)" }}>{label}</span>
    </div>
  );
}

function ValuePill({ label, bg, color, border }: { label: string; bg: string; color: string; border: string }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", padding: "4px 12px", borderRadius: 20, border: `1.5px solid ${border}`, backgroundColor: bg, fontSize: 12, fontFamily: FG, fontWeight: 700, color, lineHeight: "18px", whiteSpace: "nowrap" as const }}>{label}</span>
  );
}

function ColoredValue({ label, color }: { label: string; color?: string }) {
  return <span style={{ fontSize: 14, fontFamily: FG, fontWeight: 600, color: color || "var(--foreground)" }}>{label}</span>;
}

function Tag({ label, color }: { label: string; color?: string }) {
  return (
    <span style={{ display: "inline-flex", padding: "4px 8px", borderRadius: 4, border: `1px solid ${color || "var(--border)"}`, backgroundColor: color ? `color-mix(in srgb, ${color} 12%, transparent)` : "var(--secondary)", fontSize: 12, fontFamily: FG, fontWeight: 600, color: color || "var(--foreground)", lineHeight: "16px", whiteSpace: "nowrap" as const }}>{label}</span>
  );
}

function TagsRow({ label, tags, last = false }: { label: string; tags: string[]; last?: boolean }) {
  return (
    <div style={{ padding: "12px 16px", borderBottom: last ? "none" : "1px solid var(--border)" }}>
      <div style={{ fontSize: 12, fontWeight: 700, color: "var(--muted-foreground)", textTransform: "uppercase" as const, letterSpacing: "0.08em", marginBottom: 8, fontFamily: FG }}>{label}</div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>{tags.map(t => <Tag key={t} label={t} />)}</div>
    </div>
  );
}

function TrailRow({ icon: Icon, title, subtitle, onClick }: { icon: React.ElementType; title: string; subtitle?: string; onClick?: () => void }) {
  return (
    <button onClick={onClick} style={{ display: "flex", alignItems: "center", gap: 12, width: "100%", textAlign: "left" as const, padding: "12px 16px", border: "none", borderTop: "1px solid var(--border)", background: "var(--card)", cursor: "pointer", fontFamily: FG }}>
      <div style={{ width: 28, height: 28, borderRadius: "var(--radius)", backgroundColor: "var(--badge-indigo-bg)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        <Icon style={{ width: 14, height: 14, color: "var(--badge-indigo-text)" }} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: "var(--foreground)", lineHeight: "18px" }}>{title}</div>
        {subtitle && <div style={{ fontSize: 12, fontWeight: 500, color: "var(--muted-foreground)", lineHeight: "16px", marginTop: 4 }}>{subtitle}</div>}
      </div>
      <ChevronRight style={{ width: 16, height: 16, color: "var(--muted-foreground)", flexShrink: 0 }} />
    </button>
  );
}

function MiniChain({ steps, current }: { steps: string[]; current: string }) {
  const idx = steps.indexOf(current);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 4, width: "100%", padding: "16px 16px" }}>
      {steps.map((step, i) => {
        const active = step === current;
        const past = idx >= 0 && i < idx;
        const color = active ? "var(--chart-blue)" : past ? "var(--chart-green)" : "var(--border)";
        return (
          <React.Fragment key={step}>
            <div style={{ width: active ? 8 : 6, height: active ? 8 : 6, borderRadius: "50%", backgroundColor: color, flexShrink: 0, boxShadow: active ? `0 0 0 2px color-mix(in srgb, ${color} 25%, transparent)` : "none" }} />
            {i < steps.length - 1 && <div style={{ flex: 1, height: 2, backgroundColor: past ? "var(--chart-green)" : "var(--border)" }} />}
          </React.Fragment>
        );
      })}
    </div>
  );
}

/* ── helpers ─────────────────────────────────────────────────────────── */

const LIFECYCLE_STEPS = [
  "DETECTED", "TRACKED", "CLASSIFIED", "HIGH_CONFIDENCE_THREAT",
  "UNDER_ENGAGEMENT", "DISRUPTED", "NEUTRALIZED",
];

function criticality(score: number) {
  if (score >= 85) return "Severe";
  if (score >= 65) return "High";
  if (score >= 45) return "Moderate";
  return "Low";
}

function critBadge(score: number): { bg: string; color: string; border: string } {
  if (score >= 85) return { bg: "var(--badge-error-bg)",   color: "var(--badge-error-text)",   border: "var(--badge-error-text)" };
  if (score >= 65) return { bg: "var(--badge-warning-bg)", color: "var(--badge-warning-text)", border: "var(--badge-warning-text)" };
  if (score >= 45) return { bg: "var(--badge-info-bg)",    color: "var(--badge-info-text)",    border: "var(--badge-info-text)" };
  return              { bg: "var(--badge-gray-bg)",    color: "var(--badge-gray-text)",    border: "var(--border)" };
}

/** Foe assessment Status — Tentative / Assessed / Confirmed (from confidence). */
function assessStatus(score: number): { label: string; bg: string; color: string; border: string } {
  if (score >= 0.85) return { label: "Confirmed", bg: "var(--badge-error-bg)",   color: "var(--badge-error-text)",   border: "var(--badge-error-text)" };
  if (score >= 0.65) return { label: "Assessed",  bg: "var(--badge-warning-bg)", color: "var(--badge-warning-text)", border: "var(--badge-warning-text)" };
  return                     { label: "Tentative", bg: "var(--badge-gray-bg)",    color: "var(--badge-gray-text)",    border: "var(--border)" };
}

function confBadge(score: number): { bg: string; color: string; border: string } {
  if (score > 0.8) return { bg: "var(--badge-success-bg)", color: "var(--badge-success-text)", border: "var(--badge-success-text)" };
  if (score > 0.65) return { bg: "var(--badge-warning-bg)", color: "var(--badge-warning-text)", border: "var(--badge-warning-text)" };
  return              { bg: "var(--badge-error-bg)",   color: "var(--badge-error-text)",   border: "var(--badge-error-text)" };
}

function statusBadge(status: string) {
  const m: Record<string, { bg: string; color: string }> = {
    UNDER_ENGAGEMENT:       { bg: "var(--badge-error-bg)",   color: "var(--badge-error-text)" },
    DISRUPTED:              { bg: "var(--badge-warning-bg)", color: "var(--badge-warning-text)" },
    NEUTRALIZED:            { bg: "var(--badge-success-bg)", color: "var(--badge-success-text)" },
    ESCAPED:                { bg: "var(--badge-error-bg)",   color: "var(--badge-error-text)" },
    HIGH_CONFIDENCE_THREAT: { bg: "var(--badge-error-bg)",   color: "var(--badge-error-text)" },
    DETECTED:               { bg: "var(--badge-warning-bg)", color: "var(--badge-warning-text)" },
    TRACKED:                { bg: "var(--badge-warning-bg)", color: "var(--badge-warning-text)" },
    CLASSIFIED:             { bg: "var(--badge-info-bg)",    color: "var(--badge-info-text)" },
    LOST:                   { bg: "var(--badge-gray-bg)",    color: "var(--badge-gray-text)" },
    CLOSED:                 { bg: "var(--badge-gray-bg)",    color: "var(--badge-gray-text)" },
  };
  return m[status] ?? { bg: "var(--badge-gray-bg)", color: "var(--badge-gray-text)" };
}

function fmtTime(iso?: string) {
  if (!iso) return "—";
  return new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit" }) + "Z";
}

function lifecycleColor(state: string): string {
  const m: Record<string, string> = {
    UNDER_ENGAGEMENT: "var(--badge-error-text)",
    DISRUPTED: "var(--badge-warning-text)",
    NEUTRALIZED: "var(--badge-success-text)",
    ESCAPED: "var(--badge-error-text)",
    HIGH_CONFIDENCE_THREAT: "var(--badge-error-text)",
    DETECTED: "var(--badge-warning-text)",
    TRACKED: "var(--badge-warning-text)",
    CLASSIFIED: "var(--badge-info-text)",
    LOST: "var(--muted-foreground)",
    CLOSED: "var(--muted-foreground)",
  };
  return m[state] || "var(--badge-gray-text)";
}

/* ── Component ─────────────────────────────────────────────────────── */

export function EnemyDetailDrawer() {
  const { drawer, openDrawer, closeDrawer } = useDrawer();
  const navigate = useNavigate();

  const threat = threats.find((t) => t.id === drawer.entityId);
  if (!threat) {
    return (
      <SidePanel title="Foe Detail" empty emptyMessage="Foe entity not found.">
        <div />
      </SidePanel>
    );
  }

  /* ── Derived data ── */
  const linkedIntelIds = [
    threat.intelId,
    ...threat.associated_intel_ids.filter((id: string) => id !== threat.intelId),
  ];
  const linkedMission = missions.find(
    (m) => m.threatId === threat.id || m.linked_threat_id === threat.threat_id,
  );
  const linkedTraces = traces.filter(
    (tr: any) => tr.promoted_to_intel_id && linkedIntelIds.includes(tr.promoted_to_intel_id),
  );
  const linkedObs = observations.filter(
    (ob: any) => ob.promoted_to_trace_id && linkedTraces.some((tr: any) => tr.id === ob.promoted_to_trace_id),
  );

  const sb  = statusBadge(threat.lifecycle_state);
  const as  = assessStatus(threat.confidence_score);
  const cb  = confBadge(threat.confidence_score);
  const crb = critBadge(threat.severity_score);

  const classColor =
    threat.classification === "Hostile"  ? "var(--badge-error-text)"
    : threat.classification === "Friendly" ? "var(--badge-success-text)"
    : "var(--muted-foreground)";

  const priorityColor =
    threat.priorityTier === "Critical" ? "var(--badge-error-text)"
    : threat.priorityTier === "High"   ? "var(--badge-warning-text)"
    : undefined;

  const btnOutline: React.CSSProperties = {
    height: 34, padding: "0 12px", borderRadius: "var(--radius-button)",
    border: "1px solid var(--border)", backgroundColor: "var(--card)",
    fontSize: 12, fontFamily: FG, fontWeight: 500, cursor: "pointer",
    color: "var(--card-foreground)",
  };
  const btnPrimary: React.CSSProperties = {
    ...btnOutline, flex: 1, border: "none",
    backgroundColor: "var(--chart-indigo)", color: "#fff",
  };

  const footer = (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      {linkedMission
        ? <button onClick={() => openDrawer("mission-detail", linkedMission.id)} style={btnPrimary}>Open Mission</button>
        : <button onClick={() => toast.info("Mission creation started", { description: `Creating mission for ${threat.id}` })} style={btnPrimary}>Create Mission</button>
      }
      <button
        onClick={() => { closeDrawer(true); navigate(`/map?focus=${threat.id}`); }}
        style={btnOutline}
      >
        Focus Map
      </button>
    </div>
  );

  return (
    <SidePanel
      title={`Foe ${threat.id}`}
      subtitle={`${threat.classification} Aerial System`}
      statusBadge={{
        label: threat.lifecycle_state.replace(/_/g, " "),
        color: sb.color,
        bgColor: sb.bg,
      }}
      timestamp={`Updated ${fmtTime(threat.lastUpdated)}`}
      footer={footer}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

        {/* ── SUMMARY ── */}
        <Section
          title="Summary"
          right={
            <ValuePill
              label={threat.classification}
              bg={threat.classification === "Hostile" ? "var(--badge-error-bg)" : threat.classification === "Friendly" ? "var(--badge-success-bg)" : "var(--badge-gray-bg)"}
              color={classColor}
              border={classColor}
            />
          }
        >
          <Row label="Threat ID"   value={threat.id} />
          <Row label="Status"      value={<ValuePill label={as.label} bg={as.bg} color={as.color} border={as.border} />} />
          <Row label="Category"    value={threat.classification === "Hostile" ? "Hostile UAS" : threat.classification === "Friendly" ? "Friendly UAS" : "Unknown UAS"} />
          <Row label="Confidence"  value={<ValuePill label={`${(threat.confidence_score * 100).toFixed(0)}%`} {...cb} />} />
          <Row label="Criticality" value={<ValuePill label={criticality(threat.severity_score)} {...crb} />} />
          <Row label="Priority Tier" value={<ColoredValue label={threat.priorityTier} color={priorityColor} />} />
          <Row label="Source type" value={threat.intelId ? "Fused intel" : "Sensor track"} />
          <Row label="Drone Type"  value={threat.droneType || "—"} last />
        </Section>

        {/* ── LIFECYCLE ── */}
        <Section title="Lifecycle">
          <MiniChain steps={LIFECYCLE_STEPS} current={threat.lifecycle_state} />
          <Row label="Current State"  value={<ColoredValue label={threat.lifecycle_state.replace(/_/g, " ")} color={lifecycleColor(threat.lifecycle_state)} />} />
          <Row label="First Detected" value={fmtTime(threat.firstDetected)} />
          <Row label="Last Updated"   value={fmtTime(threat.lastUpdated)} last />
        </Section>

        {/* ── POSITION ── */}
        <Section title="Position">
          <Row label="Latitude"  value={`${threat.location.lat.toFixed(4)}`} />
          <Row label="Longitude" value={`${threat.location.lng.toFixed(4)}`} />
          <Row label="Altitude"  value={`${threat.location.alt} m`} />
          <Row label="Heading"   value={`${threat.heading}°`} />
          <Row label="Speed"     value={`${threat.speed} km/h`} last />
        </Section>

        {/* ── EVIDENCE ── */}
        <Section title="Evidence">
          <Row label="Intel IDs"
            value={<ColoredValue label={linkedIntelIds.join(", ")} color="var(--chart-indigo)" />} />
          <Row label="Traces"
            value={linkedTraces.length ? linkedTraces.map((t: any) => t.id).join(", ") : "—"} />
          <Row label="Observations"
            value={linkedObs.length ? linkedObs.map((o: any) => o.id).join(", ") : "—"} />
          <Row label="Missions"
            value={<ColoredValue
              label={linkedMission ? linkedMission.id : "—"}
              color={linkedMission ? "var(--chart-indigo)" : undefined}
            />}
            last />
          <TrailRow
            icon={GitBranch}
            title="View Evidence Trail"
            subtitle="Threat → Intel → Trace → Observations"
            onClick={() => linkedMission
              ? openDrawer("mission-detail", linkedMission.id)
              : toast.info("No linked mission")}
          />
        </Section>

      </div>
    </SidePanel>
  );
}

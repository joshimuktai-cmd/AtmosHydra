/**
 * ThreatDetailDrawer — row-based layout matching the reference design.
 * Each section is a card with an uppercase header, then stacked label/value
 * rows separated by a fine divider. Selected values use a coloured pill.
 */

import React, { useEffect } from "react";
import { ChevronRight, GitBranch } from "lucide-react";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { SidePanel } from "./SidePanel";
import { useDrawer } from "./DrawerContext";
import { threats, missions, traces, observations } from "../../data/mock-data";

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

/* ── helpers ────────────────────────────────────────────────────────── */

const LIFECYCLE_STEPS = [
  "DETECTED", "TRACKED", "CLASSIFIED", "HIGH_CONFIDENCE_THREAT",
  "UNDER_ENGAGEMENT", "DISRUPTED", "NEUTRALIZED",
];

function statusBadge(status: string) {
  const m: Record<string, { bg: string; color: string }> = {
    UNDER_ENGAGEMENT:       { bg: "var(--badge-error-bg)",   color: "var(--badge-error-text)" },
    DISRUPTED:              { bg: "var(--badge-warning-bg)", color: "var(--badge-warning-text)" },
    NEUTRALIZED:            { bg: "var(--badge-success-bg)", color: "var(--badge-success-text)" },
    Neutralized:            { bg: "var(--badge-success-bg)", color: "var(--badge-success-text)" },
    ESCAPED:                { bg: "var(--badge-error-bg)",   color: "var(--badge-error-text)" },
    HIGH_CONFIDENCE_THREAT: { bg: "var(--badge-error-bg)",   color: "var(--badge-error-text)" },
    DETECTED:               { bg: "var(--badge-warning-bg)", color: "var(--badge-warning-text)" },
    TRACKED:                { bg: "var(--badge-warning-bg)", color: "var(--badge-warning-text)" },
    Tracking:               { bg: "var(--badge-warning-bg)", color: "var(--badge-warning-text)" },
    CLASSIFIED:             { bg: "var(--badge-info-bg)",    color: "var(--badge-info-text)" },
    LOST:                   { bg: "var(--badge-gray-bg)",    color: "var(--badge-gray-text)" },
    Lost:                   { bg: "var(--badge-gray-bg)",    color: "var(--badge-gray-text)" },
    CLOSED:                 { bg: "var(--badge-gray-bg)",    color: "var(--badge-gray-text)" },
  };
  return m[status] ?? { bg: "var(--badge-gray-bg)", color: "var(--badge-gray-text)" };
}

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

function confBadge(score: number): { bg: string; color: string; border: string } {
  if (score > 0.8) return { bg: "var(--badge-success-bg)", color: "var(--badge-success-text)", border: "var(--badge-success-text)" };
  if (score > 0.6) return { bg: "var(--badge-warning-bg)", color: "var(--badge-warning-text)", border: "var(--badge-warning-text)" };
  return              { bg: "var(--badge-error-bg)",   color: "var(--badge-error-text)",   border: "var(--badge-error-text)" };
}

function fmtTime(iso?: string) {
  if (!iso) return "—";
  return new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit" }) + "Z";
}

/* ── Component ─────────────────────────────────────────────────────── */

export function ThreatDetailDrawer() {
  const { drawer, setSize, openDrawer, closeDrawer } = useDrawer();
  const navigate = useNavigate();

  useEffect(() => {
    if (drawer.size !== "compact") setSize("compact");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const threat = threats.find((t) => t.id === drawer.entityId);
  if (!threat) {
    return (
      <SidePanel title="Threat Detail" empty emptyMessage="Threat not found." footer={null}>
        <div />
      </SidePanel>
    );
  }

  const linkedMissions = missions.filter((m) => m.threatId === threat.id);
  const linkedMission  = linkedMissions[0] ?? null;

  const linkedIntelIds = [
    threat.intelId,
    ...threat.associated_intel_ids.filter((id) => id !== threat.intelId),
  ];
  const linkedTraces = traces.filter(
    (tr) => tr.promoted_to_intel_id && linkedIntelIds.includes(tr.promoted_to_intel_id)
  );
  const linkedObs = observations.filter(
    (ob) => ob.promoted_to_trace_id && linkedTraces.some((tr) => tr.id === ob.promoted_to_trace_id)
  );

  const sb  = statusBadge(threat.status);
  const cb  = confBadge(threat.confidence_score);
  const crb = critBadge(threat.severity_score);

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

  const classColor =
    threat.classification === "Hostile"  ? "var(--badge-error-text)"
    : threat.classification === "Friendly" ? "var(--badge-success-text)"
    : "var(--muted-foreground)";

  const priorityColor =
    threat.priorityTier === "Critical" ? "var(--badge-error-text)"
    : threat.priorityTier === "High"   ? "var(--badge-warning-text)"
    : undefined;

  return (
    <SidePanel
      title={`Threat ${threat.id}`}
      subtitle={`Intel: ${threat.intelId}`}
      statusBadge={{ label: threat.status.replace(/_/g, " "), color: sb.color, bgColor: sb.bg }}
      footer={footer}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

        {/* ── SUMMARY ── */}
        <Section title="Summary">
          <MiniChain steps={LIFECYCLE_STEPS} current={threat.lifecycle_state} />
          <Row label="Confidence"
            value={<ValuePill label={`${(threat.confidence_score * 100).toFixed(0)}%`} {...cb} />} />
          <Row label="Criticality"
            value={<ValuePill label={criticality(threat.severity_score)} {...crb} />} />
          <Row label="Classification"
            value={<ColoredValue label={threat.classification} color={classColor} />} />
          <Row label="Priority"
            value={<ColoredValue label={threat.priorityTier} color={priorityColor} />}
            last />
        </Section>

        {/* ── CONTEXT ── */}
        <Section title="Context">
          <Row label="Latitude"        value={threat.location.lat.toFixed(4)} />
          <Row label="Longitude"       value={threat.location.lng.toFixed(4)} />
          <Row label="Altitude"        value={`${threat.location.alt} m`} />
          <Row label="Heading"         value={`${threat.heading}°`} />
          <Row label="Speed"           value={`${threat.speed} km/h`} />
          <Row label="Lifecycle State" value={threat.lifecycle_state.replace(/_/g, " ")} />
          <Row label="First Seen"      value={fmtTime(threat.firstDetected)} />
          <Row label="Last Seen"       value={fmtTime(threat.lastUpdated)} last />
        </Section>

        {/* ── EVIDENCE ── */}
        <Section title="Evidence">
          <Row label="Intels"
            value={<ColoredValue label={linkedIntelIds.join(", ")} color="var(--chart-indigo)" />} />
          <Row label="Traces"
            value={linkedTraces.length ? linkedTraces.map((t) => t.id).join(", ") : "—"} />
          <Row label="Observations"
            value={linkedObs.length
              ? linkedObs.map((o) => o.id).join(", ")
              : "—"} />
          <Row label="Missions"
            value={<ColoredValue
              label={linkedMissions.length ? linkedMissions.map((m) => m.id).join(", ") : "—"}
              color={linkedMissions.length ? "var(--chart-indigo)" : undefined}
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

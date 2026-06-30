/**
 * IntelDetailDrawer — Intel Object detail panel (right-side drawer).
 * Matches Task panel style: Section/Row/TrailRow primitives, compact size.
 */

import React, { useEffect } from "react";
import { ChevronRight, GitBranch, Radio, AlertTriangle, Target, MapPin } from "lucide-react";
import { SidePanel } from "./SidePanel";
import { useDrawer } from "./DrawerContext";
import {
  allIntelObjects as intelObjects, threats, missions, traces,
  formatTimestamp,
} from "../../data/mock-data";

const FG = "'Figtree', sans-serif";

/* ── Primitives ─────────────────────────────────────────────────────── */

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

/* ── Helpers ────────────────────────────────────────────────────────── */

function getCorrelationColor(status: string): string {
  const m: Record<string, string> = {
    ATTACHED_TO_THREAT: "var(--badge-success-text)",
    AWAITING_CORRELATION: "var(--badge-warning-text)",
    REJECTED_LOW_CONFIDENCE: "var(--badge-error-text)",
  };
  return m[status] || "var(--badge-gray-text)";
}

function getCorrelationLabel(status: string): string {
  const m: Record<string, string> = {
    ATTACHED_TO_THREAT: "Linked to Threat",
    AWAITING_CORRELATION: "Awaiting AI Correlation",
    REJECTED_LOW_CONFIDENCE: "Rejected \u2014 Low Confidence",
  };
  return m[status] || status;
}

function getSourceLabel(source: string): string {
  const m: Record<string, string> = {
    RADAR: "Radar",
    SITUATION_REPORT: "Situation Report",
    RF: "RF Signal",
    OPTICAL: "Optical",
    ACOUSTIC: "Acoustic",
  };
  return m[source] || source;
}

function confidencePill(pct: number) {
  if (pct >= 80) return { bg: "var(--badge-success-bg)", color: "var(--badge-success-text)", border: "var(--badge-success-text)" };
  if (pct >= 60) return { bg: "var(--badge-warning-bg)", color: "var(--badge-warning-text)", border: "var(--badge-warning-text)" };
  return { bg: "var(--badge-error-bg)", color: "var(--badge-error-text)", border: "var(--badge-error-text)" };
}

/* ================================================================== */
/*  IntelDetailDrawer                                                  */
/* ================================================================== */

export function IntelDetailDrawer() {
  const { drawer, openDrawer, setSize } = useDrawer();

  useEffect(() => {
    if (drawer.size !== "compact") setSize("compact");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const intel = intelObjects.find((i) => i.id === drawer.entityId);
  if (!intel) {
    return (
      <SidePanel title="Intel Detail" empty emptyMessage="Intel object not found." footer={null}>
        <div />
      </SidePanel>
    );
  }

  /* ---- derived data ---- */
  const linkedThreat = intel.linked_threat_id
    ? threats.find((t) => t.id === intel.linked_threat_id || (t as any).threat_id === intel.linked_threat_id)
    : null;

  const linkedMissions = linkedThreat
    ? missions.filter((m) => m.threatId === linkedThreat.id || m.linked_threat_id === linkedThreat.id)
    : [];

  const linkedTraces = traces.filter((t) => t.promoted_to_intel_id === intel.intel_id);

  const correlationColor = getCorrelationColor(intel.correlation_status);
  const correlationLabel = getCorrelationLabel(intel.correlation_status);

  const pct = Math.round(intel.source_confidence * 100);
  const pill = confidencePill(pct);

  const { lat, lng, alt } = intel.location_coordinates;
  const hasMedia =
    intel.attached_media.images > 0 ||
    intel.attached_media.video > 0 ||
    intel.attached_media.audio > 0;

  const noRelationships =
    linkedTraces.length === 0 && !linkedThreat && linkedMissions.length === 0;

  return (
    <SidePanel
      title={`Intel ${intel.intel_id}`}
      subtitle={`${getSourceLabel(intel.source_type)} intelligence object`}
      statusBadge={{
        label: correlationLabel,
        color: correlationColor,
        bgColor: `color-mix(in srgb, ${correlationColor} 12%, transparent)`,
      }}
      timestamp={formatTimestamp(intel.observation_timestamp)}
      footer={null}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

        {/* SUMMARY */}
        <Section title="Summary">
          <Row label="Source" value={<ColoredValue label={getSourceLabel(intel.source_type)} />} />
          <Row label="Confidence" value={<ValuePill label={`${pct}%`} {...pill} />} />
          <Row label="Classification" value={intel.classification} />
          <Row label="Correlation" value={<ColoredValue label={correlationLabel} color={correlationColor} />} />
          <Row label="Significance" value={intel.description} last />
        </Section>

        {/* LOCATION */}
        <Section title="Location">
          <Row label="Latitude" value={`${lat.toFixed(3)}° N`} />
          <Row label="Longitude" value={`${lng.toFixed(3)}° E`} />
          <Row label="Altitude" value={`${alt}m AGL`} />
          <Row label="Heading" value={intel.heading !== null ? `${intel.heading}°` : "N/A"} />
          <Row label="Speed" value={intel.speed !== null ? `${intel.speed} km/h` : "N/A"} />
          <Row label="Observed" value={formatTimestamp(intel.observation_timestamp)} last />
        </Section>

        {/* MEDIA — only if any files present */}
        {hasMedia && (
          <Section title="Media">
            <Row label="Images" value={`${intel.attached_media.images} files`} />
            <Row label="Video" value={`${intel.attached_media.video} files`} />
            <Row label="Audio" value={`${intel.attached_media.audio} files`} last />
          </Section>
        )}

        {/* RELATIONSHIPS */}
        <Section title="Relationships">
          {linkedTraces.map((trc) => (
            <TrailRow
              key={trc.id}
              icon={Radio}
              title={trc.id}
              subtitle={`${trc.state} \u2014 ${trc.derived_from_obs.length} obs`}
              onClick={() => openDrawer("trace-detail", trc.id)}
            />
          ))}
          {linkedThreat && (
            <TrailRow
              icon={AlertTriangle}
              title={`Threat ${(linkedThreat as any).threat_id || linkedThreat.id}`}
              subtitle={`${linkedThreat.classification} \u2014 ${(linkedThreat as any).lifecycle_state || linkedThreat.status} \u2014 conf ${((linkedThreat as any).confidence_score ?? linkedThreat.riskScore ?? 0).toFixed(0)}%`}
              onClick={() => openDrawer("threat-detail", linkedThreat.id)}
            />
          )}
          {linkedMissions.map((m) => (
            <TrailRow
              key={m.id}
              icon={Target}
              title={m.name}
              subtitle={`${m.id} \u2014 ${m.status}`}
              onClick={() => openDrawer("mission-detail", m.id)}
            />
          ))}
          {noRelationships && (
            <Row label="Status" value="No linked entities" last />
          )}
        </Section>

      </div>
    </SidePanel>
  );
}

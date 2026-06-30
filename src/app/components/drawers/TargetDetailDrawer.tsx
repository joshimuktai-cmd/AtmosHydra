/**
 * TargetDetailDrawer — Army HQ Target entity side panel.
 * Shows target profile, intelligence basis, location, engagement parameters,
 * and evidence chain. Same Section/Row/ValuePill/TrailRow UI as all other drawers.
 */

import React, { useEffect } from "react";
import {
  ChevronRight, Crosshair, Sparkles, Radio,
  FileText, MapPin, Shield, AlertTriangle, Clock, User,
} from "lucide-react";
import { toast } from "sonner";
import { SidePanel } from "./SidePanel";
import { useDrawer } from "./DrawerContext";

const FG = "'Figtree', sans-serif";

/* ================================================================== */
/*  MOCK TARGET DATA                                                   */
/* ================================================================== */

interface Target {
  id: string;
  name: string;
  type: string;
  classification: string;
  priority: "P1" | "P2" | "P3";
  status: string;
  threatLevel: string;
  sector: string;
  mgrs: string;
  lat: number;
  lng: number;
  elevation: number;
  mobility: string;
  protection: string;
  size: string;
  rationale: string;
  effects: string;
  cde: string;
  timeSensitive: boolean;
  authority: string;
  noStrike: string;
  confidence: number;
  analyst: string;
  assessedAt: string;
  sources: string[];
  linkedIntelIds: string[];
  linkedObsIds: string[];
  linkedReportIds: string[];
  nominations: string[];
  approvedBy: string | null;
  createdAt: string;
}

const MOCK_TARGETS: Target[] = [
  {
    id: "TGT-001",
    name: "Vehicle Convoy Alpha",
    type: "Mobile Vehicle Column",
    classification: "Hostile",
    priority: "P1",
    status: "Confirmed",
    threatLevel: "Critical",
    sector: "Sector Bravo",
    mgrs: "42RXP 34521 87634",
    lat: 26.9135,
    lng: 75.7872,
    elevation: 312,
    mobility: "Mobile",
    protection: "Armoured",
    size: "Large (8–12 vehicles)",
    rationale:
      "Confirmed hostile armed convoy transiting restricted zone. Intelligence indicates the column includes a command element and logistics support for the active threat group operating in Sector Bravo. Multiple SIGINT intercepts confirm communications with a known hostile network operating on 433 MHz and 915 MHz bands. RADAR tracking corroborates movement pattern consistent with pre-attack staging.",
    effects: "Suppress / Disrupt",
    cde: "Low — open terrain, minimal civilian presence confirmed",
    timeSensitive: true,
    authority: "Rules of Engagement — Alpha",
    noStrike: "None identified",
    confidence: 91,
    analyst: "OP-07",
    assessedAt: "14:33:05Z",
    sources: ["RADAR", "SIGINT", "HUMINT"],
    linkedIntelIds: ["INT-055", "INT-056"],
    linkedObsIds: ["OBS-001", "OBS-002"],
    linkedReportIds: ["RPT-012"],
    nominations: ["Col. A. Mehta", "Major R. Singh"],
    approvedBy: "BrigGen Sharma",
    createdAt: "14:10:00Z",
  },
  {
    id: "TGT-002",
    name: "Communications Relay Station",
    type: "Fixed Infrastructure",
    classification: "Hostile",
    priority: "P2",
    status: "Under Review",
    threatLevel: "High",
    sector: "Sector Delta",
    mgrs: "42RXP 41200 92100",
    lat: 26.8801,
    lng: 75.9210,
    elevation: 458,
    mobility: "Static",
    protection: "Hardened",
    size: "Small (fixed site)",
    rationale:
      "Identified hostile command and control relay station providing a communications bridge for hostile UAS operations in the area. Destruction would degrade hostile C2 capability by approximately 60%. Station confirmed through optical reconnaissance corroborated by SIGINT pattern analysis. Legal review pending due to proximity to civilian structure.",
    effects: "Destroy",
    cde: "Medium — civilian structure within 200 m requires secondary confirmation",
    timeSensitive: false,
    authority: "Rules of Engagement — Bravo (requires CDE approval)",
    noStrike: "Civilian infrastructure within 200 m — legal review required",
    confidence: 78,
    analyst: "OP-12",
    assessedAt: "13:45:20Z",
    sources: ["OPTICAL", "SIGINT"],
    linkedIntelIds: ["INT-042"],
    linkedObsIds: ["OBS-008"],
    linkedReportIds: [],
    nominations: ["Major R. Singh"],
    approvedBy: null,
    createdAt: "13:30:00Z",
  },
  {
    id: "TGT-003",
    name: "Forward Operating Position",
    type: "Personnel / Field Position",
    classification: "Hostile",
    priority: "P1",
    status: "Approved",
    threatLevel: "Critical",
    sector: "Sector Alpha",
    mgrs: "42RXP 29800 81400",
    lat: 26.9650,
    lng: 75.6800,
    elevation: 287,
    mobility: "Semi-mobile",
    protection: "Field fortified",
    size: "Medium (30–50 personnel)",
    rationale:
      "Hostile forward operating position actively directing UAS swarm attacks against friendly assets. Position identified through HUMINT corroborated by RF sensor grid and RADAR track data. Command element confirmed at grid reference. Time-critical engagement required to prevent escalation and protect forward elements. Non-combatant assessment confirmed clear.",
    effects: "Neutralize",
    cde: "Low — rural terrain, confirmed clear of non-combatants",
    timeSensitive: true,
    authority: "Rules of Engagement — Alpha (immediate authority granted)",
    noStrike: "None",
    confidence: 95,
    analyst: "OP-03",
    assessedAt: "14:51:00Z",
    sources: ["HUMINT", "RF", "RADAR"],
    linkedIntelIds: ["INT-061", "INT-062", "INT-063"],
    linkedObsIds: ["OBS-015", "OBS-016"],
    linkedReportIds: ["RPT-018"],
    nominations: ["Col. A. Mehta"],
    approvedBy: "BrigGen Sharma",
    createdAt: "14:40:00Z",
  },
];

/* Fallback: generate a plausible target from any id */
function syntheticTarget(id: string): Target {
  return {
    id,
    name: `Target ${id}`,
    type: "Unknown",
    classification: "Suspected Hostile",
    priority: "P2",
    status: "Nominated",
    threatLevel: "High",
    sector: "Sector Bravo",
    mgrs: "42RXP 33000 85000",
    lat: 26.91,
    lng: 75.78,
    elevation: 300,
    mobility: "Unknown",
    protection: "Unknown",
    size: "Unknown",
    rationale: "Target nominated based on sensor contact. Further intelligence assessment in progress.",
    effects: "Pending assessment",
    cde: "Pending assessment",
    timeSensitive: false,
    authority: "Pending review",
    noStrike: "Unknown — assessment required",
    confidence: 60,
    analyst: "OP-00",
    assessedAt: "—",
    sources: ["RADAR"],
    linkedIntelIds: [],
    linkedObsIds: [],
    linkedReportIds: [],
    nominations: ["System"],
    approvedBy: null,
    createdAt: "—",
  };
}

/* ================================================================== */
/*  PRIMITIVES (identical to ThreatDetailDrawer)                      */
/* ================================================================== */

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

function TrailRow({ icon: Icon, title, subtitle, first = false, onClick }: { icon: React.ElementType; title: string; subtitle?: string; first?: boolean; onClick?: () => void }) {
  return (
    <button onClick={onClick} style={{ display: "flex", alignItems: "center", gap: 12, width: "100%", textAlign: "left" as const, padding: "12px 16px", border: "none", borderTop: first ? "none" : "1px solid var(--border)", background: "var(--card)", cursor: onClick ? "pointer" : "default", fontFamily: FG }}>
      <div style={{ width: 28, height: 28, borderRadius: "var(--radius)", backgroundColor: "var(--badge-indigo-bg)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        <Icon style={{ width: 14, height: 14, color: "var(--badge-indigo-text)" }} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: "var(--foreground)", lineHeight: "18px" }}>{title}</div>
        {subtitle && <div style={{ fontSize: 12, fontWeight: 500, color: "var(--muted-foreground)", lineHeight: "16px", marginTop: 4 }}>{subtitle}</div>}
      </div>
      {onClick && <ChevronRight style={{ width: 16, height: 16, color: "var(--muted-foreground)", flexShrink: 0 }} />}
    </button>
  );
}

function TagsRow({ label, tags, last = false }: { label: string; tags: string[]; last?: boolean }) {
  return (
    <div style={{ padding: "12px 16px", borderBottom: last ? "none" : "1px solid var(--border)" }}>
      <div style={{ fontSize: 12, fontWeight: 700, color: "var(--muted-foreground)", textTransform: "uppercase" as const, letterSpacing: "0.08em", marginBottom: 8, fontFamily: FG }}>{label}</div>
      <div style={{ display: "flex", flexWrap: "wrap" as const, gap: 8 }}>{tags.map(t => <Tag key={t} label={t} />)}</div>
    </div>
  );
}

function ProsePad({ text }: { text: string }) {
  return (
    <div style={{ padding: "16px 16px" }}>
      <p style={{ margin: 0, fontSize: 12, fontFamily: FG, fontWeight: 400, color: "var(--muted-foreground)", lineHeight: 1.7 }}>{text}</p>
    </div>
  );
}

/* ================================================================== */
/*  BADGE HELPERS                                                      */
/* ================================================================== */

function statusBadge(status: string): { bg: string; color: string; border: string } {
  switch (status) {
    case "Approved":   return { bg: "var(--badge-success-bg)", color: "var(--badge-success-text)", border: "var(--badge-success-text)" };
    case "Confirmed":  return { bg: "var(--badge-warning-bg)", color: "var(--badge-warning-text)", border: "var(--badge-warning-text)" };
    case "Under Review": return { bg: "var(--badge-info-bg)",    color: "var(--badge-info-text)",    border: "var(--badge-info-text)" };
    case "Engaged":    return { bg: "var(--badge-error-bg)",   color: "var(--badge-error-text)",   border: "var(--badge-error-text)" };
    case "Neutralized": return { bg: "var(--badge-gray-bg)",   color: "var(--badge-gray-text)",    border: "var(--badge-gray-text)" };
    case "Cancelled":  return { bg: "var(--badge-gray-bg)",    color: "var(--badge-gray-text)",    border: "var(--badge-gray-text)" };
    default:           return { bg: "var(--badge-gray-bg)",    color: "var(--badge-gray-text)",    border: "var(--badge-gray-text)" };
  }
}

function priorityBadge(p: string): { bg: string; color: string; border: string } {
  if (p === "P1") return { bg: "var(--badge-error-bg)",   color: "var(--badge-error-text)",   border: "var(--badge-error-text)" };
  if (p === "P2") return { bg: "var(--badge-warning-bg)", color: "var(--badge-warning-text)", border: "var(--badge-warning-text)" };
  return               { bg: "var(--badge-info-bg)",    color: "var(--badge-info-text)",    border: "var(--badge-info-text)" };
}

function threatLevelColor(level: string): string {
  if (level === "Critical") return "var(--badge-error-text)";
  if (level === "High")     return "var(--badge-warning-text)";
  if (level === "Medium")   return "var(--badge-info-text)";
  return "var(--muted-foreground)";
}

function confBadge(pct: number) {
  if (pct >= 85) return { bg: "var(--badge-success-bg)", color: "var(--badge-success-text)", border: "var(--badge-success-text)" };
  if (pct >= 65) return { bg: "var(--badge-warning-bg)", color: "var(--badge-warning-text)", border: "var(--badge-warning-text)" };
  return              { bg: "var(--badge-error-bg)",   color: "var(--badge-error-text)",   border: "var(--badge-error-text)" };
}

function srcColor(src: string): string {
  const m: Record<string, string> = {
    RADAR: "var(--chart-blue)", SIGINT: "var(--chart-indigo)", HUMINT: "var(--chart-amber)",
    OPTICAL: "var(--chart-cyan)", RF: "var(--chart-green)", ACOUSTIC: "var(--chart-purple)",
  };
  return m[src] || "var(--muted-foreground)";
}

/* ================================================================== */
/*  COMPONENT                                                          */
/* ================================================================== */

export function TargetDetailDrawer() {
  const { drawer, setSize, closeDrawer } = useDrawer();

  useEffect(() => {
    if (drawer.size !== "compact") setSize("compact");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const target = MOCK_TARGETS.find(t => t.id === drawer.entityId) ?? syntheticTarget(drawer.entityId || "TGT-001");

  const sb  = statusBadge(target.status);
  const pb  = priorityBadge(target.priority);
  const cb  = confBadge(target.confidence);

  const btnOutline: React.CSSProperties = {
    height: 34, padding: "0 12px", borderRadius: "var(--radius-button)",
    border: "1px solid var(--border)", backgroundColor: "var(--card)",
    fontSize: 12, fontFamily: FG, fontWeight: 500, cursor: "pointer",
    color: "var(--card-foreground)",
  };

  const footer = (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <button
        onClick={() => toast.success(`Engagement initiated for ${target.id}`, { description: target.name })}
        style={{ ...btnOutline, flex: 1, border: "none", backgroundColor: "var(--chart-indigo)", color: "#fff" }}
      >
        Engage Target
      </button>
      <button
        onClick={() => toast.info(`${target.id} flagged for review`)}
        style={btnOutline}
      >
        Flag Review
      </button>
    </div>
  );

  return (
    <SidePanel
      title={`Target ${target.id}`}
      subtitle={target.name}
      statusBadge={{ label: target.status, color: sb.color, bgColor: sb.bg }}
      footer={footer}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

        {/* ── SUMMARY ── */}
        <Section title="Summary">
          <Row label="Priority"      value={<ValuePill label={`${target.priority} — High Value Target`} {...pb} />} />
          <Row label="Threat level"  value={<ColoredValue label={target.threatLevel} color={threatLevelColor(target.threatLevel)} />} />
          <Row label="Classification" value={<ColoredValue label={target.classification} color="var(--badge-error-text)" />} />
          <Row label="Target type"   value={target.type} />
          <Row label="Mobility"      value={target.mobility} />
          <Row label="Protection"    value={target.protection} />
          <Row label="Size / scale"  value={target.size} last />
        </Section>

        {/* ── TARGETING RATIONALE ── */}
        <Section title="Why Is This a Target">
          <ProsePad text={target.rationale} />
        </Section>

        {/* ── LOCATION ── */}
        <Section title="Location">
          <Row label="Sector"    value={<ColoredValue label={target.sector} />} />
          <Row label="MGRS"      value={<span style={{ fontFamily: "'Figtree', sans-serif", fontSize: 12 }}>{target.mgrs}</span>} />
          <Row label="Latitude"  value={target.lat.toFixed(4)} />
          <Row label="Longitude" value={target.lng.toFixed(4)} />
          <Row label="Elevation" value={`${target.elevation} m`} last />
        </Section>

        {/* ── ENGAGEMENT PARAMETERS ── */}
        <Section title="Engagement">
          <Row label="Required effects" value={<ColoredValue label={target.effects} color="var(--chart-indigo)" />} />
          <Row label="Time sensitive"   value={<ColoredValue label={target.timeSensitive ? "YES" : "No"} color={target.timeSensitive ? "var(--badge-error-text)" : undefined} />} />
          <Row label="Authority"        value={target.authority} />
          <Row label="CDE estimate"     value={target.cde} />
          <Row label="No-strike"        value={<ColoredValue label={target.noStrike} color={target.noStrike === "None" || target.noStrike === "None identified" ? "var(--badge-success-text)" : "var(--badge-warning-text)"} />} last />
        </Section>

        {/* ── INTELLIGENCE ── */}
        <Section title="Intelligence">
          <Row label="Confidence" value={<ValuePill label={`${target.confidence}%`} {...cb} />} />
          <Row label="Analyst"    value={target.analyst} />
          <Row label="Assessed"   value={target.assessedAt} />
          <TagsRow label="Sources" tags={target.sources} last />
        </Section>

        {/* ── EVIDENCE CHAIN ── */}
        <Section title="Evidence">
          {target.linkedIntelIds.length > 0 && (
            <>
              <SectionDivider label={`Intel (${target.linkedIntelIds.length})`} />
              {target.linkedIntelIds.map((id, i) => (
                <TrailRow key={id} icon={Sparkles} title={id} subtitle="Intel object" first={i === 0} />
              ))}
            </>
          )}
          {target.linkedObsIds.length > 0 && (
            <>
              <SectionDivider label={`Observations (${target.linkedObsIds.length})`} />
              {target.linkedObsIds.map((id, i) => (
                <TrailRow key={id} icon={Radio} title={id} subtitle="Sensor observation" first={i === 0} />
              ))}
            </>
          )}
          {target.linkedReportIds.length > 0 && (
            <>
              <SectionDivider label={`Reports (${target.linkedReportIds.length})`} />
              {target.linkedReportIds.map((id, i) => (
                <TrailRow key={id} icon={FileText} title={id} subtitle="Intelligence report" first={i === 0} />
              ))}
            </>
          )}
        </Section>

        {/* ── AUTHORITY / CHAIN ── */}
        <Section title="Chain of Authority">
          <SectionDivider label="Nominated by" />
          {target.nominations.map((n, i) => (
            <TrailRow key={n} icon={User} title={n} subtitle="Nominating authority" first={i === 0} />
          ))}
          {target.approvedBy && (
            <>
              <SectionDivider label="Approved by" />
              <TrailRow icon={Shield} title={target.approvedBy} subtitle="Approving authority" first />
            </>
          )}
          <div style={{ padding: "12px 16px", borderTop: "1px solid var(--border)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Clock style={{ width: 12, height: 12, color: "var(--muted-foreground)" }} />
              <span style={{ fontSize: 12, fontFamily: FG, color: "var(--muted-foreground)" }}>
                Nominated {target.createdAt}
              </span>
            </div>
          </div>
        </Section>

      </div>
    </SidePanel>
  );
}

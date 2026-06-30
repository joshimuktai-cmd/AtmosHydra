/**
 * AtmosReportDrawer — Side panel for AI Analysis Report detail.
 *
 * Opens from Reports → AI Analysis Reports tab when a row is clicked.
 * Uses SidePanel shell with sections: Overview, Analysis, Key Findings, Recommendations.
 */

import React, { useState } from "react";
import {
  FileText, BarChart3, AlertTriangle, Lightbulb,
  CheckCircle2, XCircle, TrendingUp, Download, Share2,
} from "lucide-react";
import { toast } from "sonner";
import { SidePanel } from "./SidePanel";
import { useDrawer } from "./DrawerContext";
import { StatusBadge, type BadgeColorFamily } from "../shared/StatusBadge";
import {
  elevateReports,
  elevateRecommendations,
  formatTimestamp,
} from "../../data/mock-data";

const FG = "'Figtree', sans-serif";

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function severityColor(severity: string): BadgeColorFamily {
  switch (severity) {
    case "High": return "error";
    case "Medium": return "warning";
    case "Low": return "success";
    default: return "gray";
  }
}

/* ------------------------------------------------------------------ */
/*  Local lightweight primitives (tighter spacing for this drawer)     */
/* ------------------------------------------------------------------ */

/** Section heading with icon — 24px icon box, 14px semibold label */
function Section({ icon: Icon, label }: { icon: React.ElementType; label: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
      <div
        style={{
          width: 24, height: 24, borderRadius: "var(--radius)",
          backgroundColor: "var(--badge-indigo-bg)",
          display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
        }}
      >
        <Icon style={{ width: 14, height: 14, color: "var(--badge-indigo-text)" }} />
      </div>
      <span style={{ fontSize: "var(--text-sm)", fontFamily: FG, fontWeight: 600, lineHeight: "20px", color: "var(--foreground)" }}>
        {label}
      </span>
    </div>
  );
}

/** Compact card wrapper */
function Card({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        backgroundColor: "var(--card)",
        borderRadius: "var(--radius-card)",
        border: "1px solid var(--border)",
        padding: "var(--space-3) var(--space-4)", /* 12 16 */
        display: "flex",
        flexDirection: "column",
        gap: "var(--space-3)", /* 12 */
      }}
    >
      {children}
    </div>
  );
}

/** Key-value pair — label above value, inline */
function KV({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div style={{ flex: "1 1 0", minWidth: 0, display: "flex", flexDirection: "column", gap: 4 }}>
      <span style={{ fontSize: "var(--text-2xs)", fontFamily: FG, fontWeight: 400, lineHeight: "14px", color: "var(--muted-foreground)" }}>
        {label}
      </span>
      <span style={{ fontSize: "var(--text-xs)", fontFamily: FG, fontWeight: 500, lineHeight: "18px", color: "var(--foreground)", wordBreak: "break-word" }}>
        {typeof value === "string" ? value : value}
      </span>
    </div>
  );
}

/** Horizontal row of KV children with optional bottom border */
function Row({ children, noBorder }: { children: React.ReactNode; noBorder?: boolean }) {
  return (
    <div
      style={{
        display: "flex", alignItems: "flex-start", gap: "var(--space-4)", /* 16 */
        paddingBottom: noBorder ? 0 : "var(--space-3)", /* 12 */
        borderBottom: noBorder ? "none" : "1px solid var(--border)",
      }}
    >
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Mock content helpers                                               */
/* ------------------------------------------------------------------ */

function getAnalysis(type: string): string[] {
  const map: Record<string, string[]> = {
    "Coverage Gap": [
      "Eastern corridor coverage drops to 77% between 0200\u20130500 during shift transitions. Cross-referencing with threat ingress patterns shows a 34% increase in undetected intrusion attempts during these windows.",
      "Immediate mitigation recommended through adjusted patrol schedules and redeployment of mobile sensor assets.",
    ],
    "Asset Effectiveness": [
      "DroneGun Tactical achieves 94% neutralisation rate on commercial recon targets. HELIOS DEW excels against fixed-wing (91%) but underperforms on rotary (45%).",
      "Optimising asset-to-threat pairing algorithms could improve fleet effectiveness by 18\u201322%.",
    ],
    "Response Time": [
      "Median dispatch-to-acceptance is 18s (within threshold) but p95 is 42s \u2014 a long tail of delayed responses during high-tempo periods.",
      "Contributing factors: operator workload distribution, notification fatigue, suboptimal task routing.",
    ],
    "Threat Pattern": [
      "78% of hostile ingress occurs via northern boundary between 0500\u20130700, coinciding with low-light conditions and shift handover.",
      "Low-altitude approach vectors (<50m AGL) account for 62% of late detections. Coordinated multi-drone incursions up 40% over 14 days.",
    ],
    "Swarm Response": [
      "Current swarm neutralisation rate is 82% \u2014 only 2% above the 80% operational threshold.",
      "Swarms exceeding 5 drones with coordinated evasion have 34% lower neutralisation. Multi-asset coordination reduces engagement time by 28%.",
    ],
  };
  return map[type] || [
    "Atmos AI analysed operational data across the theatre over the past 72 hours.",
    "Findings are summarised below with actionable recommendations for command review.",
  ];
}

function getFindings(type: string): string[] {
  const map: Record<string, string[]> = {
    "Coverage Gap": [
      "Eastern corridor coverage drops to 77% between 0200\u20130500",
      "Radar NW-7 and SE-4 have a 1.2km overlap gap",
      "3 undetected ingress events in the gap zone over 30 days",
    ],
    "Asset Effectiveness": [
      "DroneGun Tactical: 94% neutralisation rate",
      "DedroneDefender: 60% \u2014 34pp below DroneGun",
      "Asset pairing optimisation could yield 18\u201322% improvement",
    ],
    "Response Time": [
      "Median dispatch-to-acceptance: 18s, p95: 42s",
      "High-tempo periods (>3 threats) show 2.4\u00d7 slower acceptance",
      "C-UAS operators accept 15% faster than drone operators",
    ],
    "Threat Pattern": [
      "78% hostile ingress via northern boundary, 0500\u20130700",
      "Secondary cluster from southeast, 1800\u20132000",
      "Multi-drone incursions increased 40% in 14 days",
    ],
    "Swarm Response": [
      "Swarm neutralisation rate: 82% (threshold: 80%)",
      "Swarms >5 drones: 34% lower neutralisation",
      "Multi-asset coordination: 28% faster engagement",
    ],
  };
  return map[type] || [
    "Key performance metrics within threshold but declining",
    "Emerging risk factors identified via cross-correlation",
    "Parameter adjustments could improve outcomes 10\u201315%",
  ];
}

/* ------------------------------------------------------------------ */
/*  Main Component                                                     */
/* ------------------------------------------------------------------ */

export function AtmosReportDrawer() {
  const { drawer, closeDrawer } = useDrawer();
  const report = elevateReports.find((r) => r.report_id === drawer.entityId);
  const [recStatuses, setRecStatuses] = useState<Record<string, string>>({});

  if (!report) {
    return (
      <SidePanel title="Report Not Found">
        <div style={{ padding: "var(--space-8)", textAlign: "center", fontFamily: FG }}>
          <span style={{ fontSize: "var(--text-sm)", color: "var(--muted-foreground)" }}>
            No report found with ID &ldquo;{drawer.entityId}&rdquo;
          </span>
        </div>
      </SidePanel>
    );
  }

  const analysis = getAnalysis(report.report_type);
  const findings = getFindings(report.report_type);
  const recommendations = elevateRecommendations.slice(0, 3);

  const handleApply = (id: string) => setRecStatuses((p) => ({ ...p, [id]: "Applied" }));
  const handleDismiss = (id: string) => setRecStatuses((p) => ({ ...p, [id]: "Dismissed" }));

  const FG = "'Figtree', sans-serif";
  const btnOutline: React.CSSProperties = { height: 36, padding: "0 var(--space-4)", borderRadius: "var(--radius-button)", border: "1px solid var(--border)", backgroundColor: "var(--card)", fontSize: "var(--text-sm)", fontFamily: FG, fontWeight: 500, cursor: "pointer", color: "var(--card-foreground)", display: "inline-flex", alignItems: "center", gap: "var(--space-2)" };
  const btnPrimary: React.CSSProperties = { ...btnOutline, border: "none", backgroundColor: "var(--foreground)", color: "var(--background)" };

  const reportFooter = (
    <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
      <button onClick={() => toast.info("Report shared", { description: `${report.report_id} shared with command team.` })} style={btnOutline}><Share2 style={{ width: 14, height: 14 }} /> Share</button>
      <div style={{ flex: 1 }} />
      <button onClick={() => toast.success("Report exported", { description: `${report.report_id} exported as PDF.` })} style={btnPrimary}><Download style={{ width: 14, height: 14 }} /> Export PDF</button>
    </div>
  );

  return (
    <SidePanel
      title={report.report_id}
      subtitle={report.report_type}
      statusBadge={{
        label: report.severity,
        color: report.severity === "High" ? "var(--chart-red)" : report.severity === "Medium" ? "var(--chart-amber)" : "var(--chart-green)",
        bgColor: report.severity === "High"
          ? "color-mix(in srgb, var(--chart-red) 12%, transparent)"
          : report.severity === "Medium"
            ? "color-mix(in srgb, var(--chart-amber) 12%, transparent)"
            : "color-mix(in srgb, var(--chart-green) 12%, transparent)",
      }}
      footer={reportFooter}
    >
      {/* Flex wrapper for consistent section spacing */}
      <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" /* 16 */ }}>

        {/* ── Overview ── */}
        <Section icon={FileText} label="Overview" />
        <Card>
          <Row>
            <KV label="Report ID" value={report.report_id} />
            <KV label="Type" value={report.report_type} />
          </Row>
          <Row>
            <KV label="Generated" value={formatTimestamp(report.generated_at)} />
            <KV label="Severity" value={<StatusBadge label={report.severity} color={severityColor(report.severity)} dot />} />
          </Row>
          <Row>
            <KV label="Missions Analysed" value={String(report.missions_analysed)} />
            <KV label="AARs Ingested" value={String(report.aars_ingested)} />
          </Row>
          <Row noBorder>
            <KV
              label={report.key_metric}
              value={<span style={{ fontWeight: 700, color: "var(--foreground)", fontFamily: FG }}>{report.key_value}</span>}
            />
          </Row>
        </Card>

        {/* Headline callout */}
        <div
          style={{
            padding: "var(--space-3)",
            backgroundColor: "color-mix(in srgb, var(--chart-blue) 6%, var(--background))",
            border: "1px solid color-mix(in srgb, var(--chart-blue) 15%, var(--border))",
            borderRadius: "var(--radius)",
            fontSize: "var(--text-xs)",
            fontFamily: FG,
            fontWeight: 500,
            lineHeight: "18px",
            color: "var(--foreground)",
          }}
        >
          {report.headline}
        </div>

        {/* ── Analysis ── */}
        <Section icon={BarChart3} label="Analysis" />
        <Card>
          <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
            {analysis.map((para, i) => (
              <p
                key={i}
                style={{
                  margin: 0, fontFamily: FG, fontSize: "var(--text-xs)",
                  lineHeight: "18px", color: "var(--muted-foreground)",
                }}
              >
                {para}
              </p>
            ))}
          </div>
        </Card>

        {/* ── Key Findings ── */}
        <Section icon={AlertTriangle} label="Key Findings" />
        <Card>
          <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
            {findings.map((finding, i) => (
              <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: "var(--space-2)" }}>
                <div
                  style={{
                    width: 6, height: 6, borderRadius: "50%", flexShrink: 0, marginTop: 8,
                    backgroundColor: i === 0 ? "var(--chart-red)" : i === 1 ? "var(--chart-amber)" : "var(--chart-indigo)",
                  }}
                />
                <span style={{ fontFamily: FG, fontSize: "var(--text-xs)", lineHeight: "18px", color: "var(--foreground)" }}>
                  {finding}
                </span>
              </div>
            ))}
          </div>
        </Card>

        {/* ── Recommendations ── */}
        <Section icon={Lightbulb} label="Recommendations" />
        {recommendations.map((rec) => {
          const status = recStatuses[rec.rec_id] || rec.status;
          const isActioned = status === "Applied" || status === "Dismissed";
          return (
            <Card key={rec.rec_id}>
              {/* Header row */}
              <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
                <StatusBadge label={rec.engine} color={rec.engine === "Intel AI" ? "indigo" : "cyan"} />
                <span style={{ fontFamily: FG, fontSize: "var(--text-xs)", fontWeight: 600, color: "var(--foreground)", flex: 1 }}>
                  {rec.parameter}
                </span>
                {isActioned && <StatusBadge label={status} color={status === "Applied" ? "success" : "gray"} />}
              </div>

              {/* Current → Recommended */}
              <Row noBorder>
                <KV label="Current" value={rec.current_value} />
                <KV
                  label="Recommended"
                  value={<span style={{ fontWeight: 700, color: "var(--foreground)", fontFamily: FG }}>{rec.recommended_value}</span>}
                />
              </Row>

              {/* Confidence bar */}
              <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
                <span style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", fontFamily: FG, width: 56, flexShrink: 0 }}>
                  Confidence
                </span>
                <div style={{ flex: 1, height: 4, backgroundColor: "var(--muted)", borderRadius: 99, overflow: "hidden" }}>
                  <div style={{
                    height: "100%", borderRadius: 99,
                    width: `${Math.round(rec.confidence * 100)}%`,
                    backgroundColor: rec.confidence >= 0.75 ? "var(--chart-green)" : rec.confidence >= 0.65 ? "var(--chart-amber)" : "var(--chart-red)",
                  }} />
                </div>
                <span style={{ fontSize: "var(--text-2xs)", fontWeight: 600, fontFamily: FG, color: "var(--foreground)", width: 28, textAlign: "right" }}>
                  {Math.round(rec.confidence * 100)}%
                </span>
              </div>

              {/* Impact + action buttons */}
              <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
                <TrendingUp style={{ width: 12, height: 12, color: "var(--chart-green)", flexShrink: 0 }} />
                <span style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", fontFamily: FG, flex: 1 }}>
                  {rec.expected_impact}
                </span>
                {!isActioned && (
                  <>
                    <button
                      onClick={() => handleDismiss(rec.rec_id)}
                      style={{
                        height: 24, padding: "0 var(--space-2)", border: "1px solid var(--border)",
                        borderRadius: "var(--radius)", backgroundColor: "var(--card)",
                        fontSize: "var(--text-2xs)", fontFamily: FG, fontWeight: 600,
                        color: "var(--muted-foreground)", cursor: "pointer",
                        display: "inline-flex", alignItems: "center", gap: 4,
                      }}
                    >
                      <XCircle style={{ width: 10, height: 10 }} /> Dismiss
                    </button>
                    <button
                      onClick={() => handleApply(rec.rec_id)}
                      style={{
                        height: 24, padding: "0 var(--space-2)", border: "none",
                        borderRadius: "var(--radius)", backgroundColor: "var(--foreground)",
                        fontSize: "var(--text-2xs)", fontFamily: FG, fontWeight: 600,
                        color: "var(--background)", cursor: "pointer",
                        display: "inline-flex", alignItems: "center", gap: 4,
                      }}
                    >
                      <CheckCircle2 style={{ width: 10, height: 10 }} /> Apply
                    </button>
                  </>
                )}
              </div>
            </Card>
          );
        })}
      </div>
    </SidePanel>
  );
}

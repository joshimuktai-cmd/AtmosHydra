import React, { useState } from "react";
import { useParams, useNavigate } from "react-router";
import {
  ChevronLeft, FileText, BarChart3, AlertTriangle, CheckCircle2,
  XCircle, ExternalLink, TrendingUp, Shield, Target, Lightbulb,
  ArrowRight, Clock, Activity,
} from "lucide-react";
import { elevateReports, elevateRecommendations, activeTheatre, formatTimestamp } from "../../data/mock-data";
import { PageHeader, OutlineActionButton, PrimaryCTAButton } from "../shared/PageHeader";
import { StatusBadge, type BadgeColorFamily } from "../shared/StatusBadge";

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

function reportTypeIcon(type: string) {
  const s = { width: 16, height: 16 };
  switch (type) {
    case "Coverage Gap": return <Shield style={s} />;
    case "Asset Effectiveness": return <Target style={s} />;
    case "Response Time": return <Clock style={s} />;
    case "Threat Pattern": return <AlertTriangle style={s} />;
    case "Swarm Response": return <Activity style={s} />;
    case "Comms Effectiveness": return <BarChart3 style={s} />;
    case "AI Parameters": return <TrendingUp style={s} />;
    case "Operator Insights": return <Lightbulb style={s} />;
    default: return <FileText style={s} />;
  }
}

/** Generate mock analysis paragraphs based on report type */
function getAnalysisText(reportType: string, headline: string): string[] {
  const analyses: Record<string, string[]> = {
    "Coverage Gap": [
      "Atmos Elevate analysed radar and sensor coverage data across all active zones in the theatre over the past 72 hours. The analysis identified temporal gaps where coverage fell below the 90% operational threshold, particularly during the 0200-0500 shift transition window.",
      "Cross-referencing with historical threat ingress patterns reveals that these coverage gaps correlate with a 34% increase in undetected intrusion attempts. The eastern corridor is the most affected area, with a persistent blind spot between Radar NW-7 and Radar SE-4.",
      "Immediate mitigation is recommended through adjusted patrol schedules and redeployment of mobile sensor assets during the identified vulnerability windows.",
    ],
    "Asset Effectiveness": [
      "This report evaluates the comparative effectiveness of all deployed counter-UAS assets across the theatre. Performance metrics include neutralisation rate, time-to-engagement, false positive rate, and operational availability.",
      "Statistical analysis of 45 missions shows significant variance between asset types. DroneGun Tactical units demonstrate consistently higher neutralisation rates on commercial-grade reconnaissance targets, while DEW systems show advantages against high-speed fixed-wing threats.",
      "The data suggests optimising asset-to-threat pairing algorithms could improve overall fleet effectiveness by an estimated 18-22%.",
    ],
    "Response Time": [
      "Elevate conducted a latency analysis across the full mission lifecycle chain: detection, classification, dispatch, acceptance, engagement, and neutralisation. The analysis spans all missions in the current operational period.",
      "The primary bottleneck identified is the dispatch-to-acceptance phase, where operator response times exhibit high variance. The median of 18 seconds is within acceptable bounds, but the p95 value of 42 seconds indicates a long tail of delayed responses that may compromise time-critical engagements.",
      "Contributing factors include operator workload distribution, notification fatigue during high-tempo periods, and suboptimal task routing when multiple operators are available.",
    ],
    "Threat Pattern": [
      "Pattern recognition algorithms have identified statistically significant temporal and spatial clustering in hostile drone ingress events. The analysis covers all detected threats over the past 30 days within the theatre boundary.",
      "The dominant pattern shows 78% of hostile incursions occurring via the northern boundary segment during the 0500-0700 window, coinciding with low-light conditions and shift handover periods. Secondary patterns include a smaller cluster from the southeast during 1800-2000.",
      "This intelligence should inform pre-positioning of counter-UAS assets and adjustment of readiness levels during identified high-risk windows.",
    ],
    "Swarm Response": [
      "This report analyses the theatre's capability to detect, classify, and neutralise coordinated multi-drone swarm threats. Data is drawn from both live engagements and simulated swarm scenarios conducted during the analysis period.",
      "The current swarm neutralisation rate of 82% is marginally above the 80% operational threshold. Analysis of failed engagements reveals that swarms exceeding 5 drones with coordinated evasion patterns present the greatest challenge to existing countermeasures.",
      "Recommendations focus on improving swarm classification speed and coordinating multi-asset engagement sequences to improve the neutralisation rate to the target 90% threshold.",
    ],
  };

  return analyses[reportType] || [
    `Atmos Elevate generated this ${reportType} report based on comprehensive analysis of ${activeTheatre.theatre_name} operational data over the past 72 hours.`,
    `The analysis examined mission outcomes, sensor data, and operator performance metrics to identify key trends and areas for optimisation. ${headline}`,
    "The findings are summarised below with actionable recommendations for command review.",
  ];
}

/** Generate mock key findings based on report type */
function getKeyFindings(reportType: string): string[] {
  const findings: Record<string, string[]> = {
    "Coverage Gap": [
      "Eastern corridor coverage drops to 77% between 0200-0500 during shift transitions",
      "Radar NW-7 and SE-4 have a 1.2km overlap gap exploitable by low-altitude threats",
      "Mobile sensor redeployment could close the gap within 15 minutes of detection",
      "Historical data shows 3 undetected ingress events in the gap zone over 30 days",
    ],
    "Asset Effectiveness": [
      "DroneGun Tactical achieves 94% neutralisation rate on commercial recon targets",
      "DedroneDefender shows 60% effectiveness — 34 percentage points below DroneGun",
      "HELIOS DEW excels against fixed-wing threats (91%) but underperforms on rotary (45%)",
      "Asset pairing optimisation could yield 18-22% improvement in fleet effectiveness",
    ],
    "Response Time": [
      "Median dispatch-to-acceptance time is 18s (within threshold) but p95 is 42s",
      "High-tempo periods (>3 concurrent threats) show 2.4x slower acceptance times",
      "C-UAS operators accept 15% faster than drone operators on average",
      "Notification batching during swarm events contributes to 8s additional delay",
    ],
    "Threat Pattern": [
      "78% of hostile ingress occurs via northern boundary between 0500-0700",
      "Secondary ingress cluster detected from southeast during 1800-2000 window",
      "Low-altitude approach vectors (<50m AGL) account for 62% of late detections",
      "Coordinated multi-drone incursions have increased 40% over the past 14 days",
    ],
    "Swarm Response": [
      "Current swarm neutralisation rate is 82% — only 2% above the 80% threshold",
      "Swarms exceeding 5 drones with evasion patterns have 34% lower neutralisation",
      "Multi-asset coordination reduces engagement time by 28% for swarm threats",
      "Classification latency for swarm vs. cluster scenarios averages 6.2 seconds",
    ],
  };

  return findings[reportType] || [
    "Analysis identified significant operational patterns requiring attention",
    "Key performance metrics are within threshold but show declining trend",
    "Cross-correlation with historical data reveals emerging risk factors",
    "Recommended parameter adjustments could improve outcomes by 10-15%",
  ];
}

/* ------------------------------------------------------------------ */
/*  Card wrapper                                                       */
/* ------------------------------------------------------------------ */

function SectionCard({ title, icon, children }: { title: string; icon?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div
      style={{
        backgroundColor: "var(--card)",
        border: "1px solid var(--border)",
        borderRadius: "var(--radius-lg)",
        boxShadow: "var(--elevation-xs)",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          padding: "var(--space-4) var(--space-5)",
          borderBottom: "1px solid var(--border)",
          display: "flex",
          alignItems: "center",
          gap: "var(--space-2)",
        }}
      >
        {icon && <span style={{ color: "var(--muted-foreground)", display: "flex" }}>{icon}</span>}
        <span
          style={{
            fontFamily: FG,
            fontSize: "var(--text-base)",
            fontWeight: 600,
            lineHeight: "24px",
            color: "var(--card-foreground)",
          }}
        >
          {title}
        </span>
      </div>
      <div style={{ padding: "var(--space-5)" }}>{children}</div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Detail row                                                         */
/* ------------------------------------------------------------------ */

function DetailRow({ label, value, highlight }: { label: string; value: React.ReactNode; highlight?: boolean }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "var(--space-2) 0" }}>
      <span style={{ fontFamily: FG, fontSize: "var(--text-sm)", color: "var(--muted-foreground)", fontWeight: 500 }}>
        {label}
      </span>
      <span
        style={{
          fontFamily: FG,
          fontSize: "var(--text-sm)",
          fontWeight: highlight ? 700 : 500,
          color: highlight ? "var(--foreground)" : "var(--card-foreground)",
          ...(highlight
            ? {
                backgroundColor: "var(--badge-info-bg)",
                border: "1px solid var(--badge-info-border)",
                borderRadius: "var(--radius)",
                padding: "var(--space-1) var(--space-3)",
              }
            : {}),
        }}
      >
        {value}
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Confidence bar                                                     */
/* ------------------------------------------------------------------ */

function ConfidenceBar({ value }: { value: number }) {
  const pct = Math.round(value * 100);
  const barColor = pct >= 75 ? "var(--badge-success-text)" : pct >= 60 ? "var(--badge-warning-text)" : "var(--badge-error-text)";
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)", minWidth: 120 }}>
      <div
        style={{
          flex: 1,
          height: 6,
          borderRadius: 3,
          backgroundColor: "var(--muted)",
          overflow: "hidden",
        }}
      >
        <div style={{ width: `${pct}%`, height: "100%", borderRadius: 3, backgroundColor: barColor, transition: "width 300ms ease" }} />
      </div>
      <span style={{ fontFamily: FG, fontSize: "var(--text-xs)", fontWeight: 600, color: "var(--card-foreground)", minWidth: 32, textAlign: "right" }}>
        {pct}%
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Page Component                                                     */
/* ------------------------------------------------------------------ */

export function ReportDetailPage() {
  const { reportId } = useParams();
  const navigate = useNavigate();
  const report = elevateReports.find((r) => r.report_id === reportId);

  // Local state for recommendation actions
  const [recStatuses, setRecStatuses] = useState<Record<string, "Pending" | "Applied" | "Dismissed">>({});

  if (!report) {
    return (
      <div className="flex items-center justify-center h-full" style={{ fontFamily: FG }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 48, marginBottom: "var(--space-4)", opacity: 0.3 }}>404</div>
          <h2 style={{ color: "var(--foreground)", marginBottom: "var(--space-2)", fontFamily: FG, fontSize: "var(--text-lg)", fontWeight: 600 }}>
            Report Not Found
          </h2>
          <p style={{ color: "var(--muted-foreground)", fontFamily: FG, fontSize: "var(--text-sm)", marginBottom: "var(--space-4)" }}>
            No report found with ID "{reportId}"
          </p>
          <OutlineActionButton
            icon={<ChevronLeft style={{ width: 14, height: 14 }} />}
            label="Back to Reports"
            onClick={() => navigate("/atmos-ai")}
          />
        </div>
      </div>
    );
  }

  const analysisParagraphs = getAnalysisText(report.report_type, report.headline);
  const keyFindings = getKeyFindings(report.report_type);

  // Get first 3 pending recommendations
  const recommendations = elevateRecommendations.slice(0, 3);

  const getRecStatus = (recId: string, original: string) => recStatuses[recId] || original;

  const handleApply = (recId: string) => {
    setRecStatuses((prev) => ({ ...prev, [recId]: "Applied" }));
  };
  const handleDismiss = (recId: string) => {
    setRecStatuses((prev) => ({ ...prev, [recId]: "Dismissed" }));
  };

  return (
    <div className="flex flex-col h-full" style={{ fontFamily: FG }}>
      {/* Header */}
      <PageHeader
        breadcrumbs={[
          { label: "Reports", href: "/atmos-ai" },
          { label: report.report_id },
        ]}
        title={report.headline}
        subtitle={`${report.report_id} · ${report.report_type} · ${activeTheatre.theatre_name}`}
        showAvatar={false}
        showIconButtons={false}
        rightActions={
          <div className="flex items-center" style={{ gap: "var(--space-2)" }}>
            <StatusBadge label={report.severity} color={severityColor(report.severity)} dot />
            <StatusBadge label={report.report_type} color="info" icon={reportTypeIcon(report.report_type)} />
          </div>
        }
      />

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        <div
          style={{
            maxWidth: 1100,
            margin: "0 auto",
            padding: "var(--space-5) var(--space-6)",
            display: "flex",
            flexDirection: "column",
            gap: "var(--space-5)",
          }}
        >
          {/* Section 1 — Report Overview */}
          <SectionCard title="Report Overview" icon={<FileText style={{ width: 16, height: 16 }} />}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-1) var(--space-8)" }}>
              <DetailRow label="Report ID" value={report.report_id} />
              <DetailRow label="Type" value={report.report_type} />
              <DetailRow
                label="Severity"
                value={<StatusBadge label={report.severity} color={severityColor(report.severity)} dot />}
              />
              <DetailRow label="Generated At" value={formatTimestamp(report.generated_at)} />
              <DetailRow label="Missions Analysed" value={report.missions_analysed} />
              <DetailRow label="AARs Ingested" value={report.aars_ingested} />
              <DetailRow label="Key Metric" value={report.key_metric} />
              <DetailRow label="Key Value" value={report.key_value} highlight />
            </div>
          </SectionCard>

          {/* Section 2 — Analysis Summary */}
          <SectionCard title="Analysis Summary" icon={<BarChart3 style={{ width: 16, height: 16 }} />}>
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
              {analysisParagraphs.map((para, i) => (
                <p
                  key={i}
                  style={{
                    fontFamily: FG,
                    fontSize: "var(--text-sm)",
                    lineHeight: "22px",
                    color: "var(--card-foreground)",
                    margin: 0,
                  }}
                >
                  {para}
                </p>
              ))}

              {/* Key Findings */}
              <div style={{ marginTop: "var(--space-2)" }}>
                <span
                  style={{
                    fontFamily: FG,
                    fontSize: "var(--text-sm)",
                    fontWeight: 600,
                    color: "var(--foreground)",
                    display: "block",
                    marginBottom: "var(--space-2)",
                  }}
                >
                  Key Findings
                </span>
                <ul style={{ margin: 0, paddingLeft: "var(--space-5)", display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
                  {keyFindings.map((finding, i) => (
                    <li
                      key={i}
                      style={{
                        fontFamily: FG,
                        fontSize: "var(--text-sm)",
                        lineHeight: "20px",
                        color: "var(--card-foreground)",
                      }}
                    >
                      {finding}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </SectionCard>

          {/* Section 3 — Recommendations */}
          <SectionCard title="Recommendations" icon={<Lightbulb style={{ width: 16, height: 16 }} />}>
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
              {recommendations.map((rec) => {
                const status = getRecStatus(rec.rec_id, rec.status);
                const isActioned = status === "Applied" || status === "Dismissed";

                return (
                  <div
                    key={rec.rec_id}
                    style={{
                      border: "1px solid var(--border)",
                      borderRadius: "var(--radius)",
                      padding: "var(--space-4)",
                      backgroundColor: isActioned ? "var(--muted)" : "var(--card)",
                      opacity: isActioned ? 0.7 : 1,
                      transition: "opacity 200ms ease",
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "var(--space-3)" }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)", marginBottom: "var(--space-1)" }}>
                          <span style={{ fontFamily: FG, fontSize: "var(--text-sm)", fontWeight: 600, color: "var(--card-foreground)" }}>
                            {rec.parameter}
                          </span>
                          <StatusBadge label={rec.engine} color={rec.engine === "Intel AI" ? "purple" : "indigo"} />
                          {isActioned && (
                            <StatusBadge
                              label={status}
                              color={status === "Applied" ? "success" : "gray"}
                            />
                          )}
                        </div>
                        <span style={{ fontFamily: FG, fontSize: "var(--text-xs)", color: "var(--muted-foreground)" }}>
                          {rec.rec_id}
                        </span>
                      </div>
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "var(--space-4)", marginBottom: "var(--space-3)" }}>
                      <div>
                        <span style={{ fontFamily: FG, fontSize: "var(--text-xs)", color: "var(--muted-foreground)", display: "block", marginBottom: 4 }}>
                          Current Value
                        </span>
                        <span style={{ fontFamily: FG, fontSize: "var(--text-sm)", fontWeight: 500, color: "var(--card-foreground)" }}>
                          {rec.current_value}
                        </span>
                      </div>
                      <div>
                        <span style={{ fontFamily: FG, fontSize: "var(--text-xs)", color: "var(--muted-foreground)", display: "block", marginBottom: 4 }}>
                          Recommended Value
                        </span>
                        <span style={{ fontFamily: FG, fontSize: "var(--text-sm)", fontWeight: 600, color: "var(--foreground)" }}>
                          {rec.recommended_value}
                        </span>
                      </div>
                      <div>
                        <span style={{ fontFamily: FG, fontSize: "var(--text-xs)", color: "var(--muted-foreground)", display: "block", marginBottom: 4 }}>
                          Confidence
                        </span>
                        <ConfidenceBar value={rec.confidence} />
                      </div>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
                        <TrendingUp style={{ width: 14, height: 14, color: "var(--badge-success-text)" }} />
                        <span style={{ fontFamily: FG, fontSize: "var(--text-sm)", color: "var(--card-foreground)" }}>
                          {rec.expected_impact}
                        </span>
                      </div>

                      {!isActioned && (
                        <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
                          <button
                            onClick={() => handleDismiss(rec.rec_id)}
                            className="cursor-pointer hover:bg-secondary transition-colors"
                            style={{
                              fontFamily: FG,
                              fontSize: "var(--text-xs)",
                              fontWeight: 500,
                              color: "var(--muted-foreground)",
                              backgroundColor: "transparent",
                              border: "1px solid var(--border)",
                              borderRadius: "var(--radius)",
                              padding: "var(--space-1) var(--space-3)",
                              display: "flex",
                              alignItems: "center",
                              gap: "var(--space-1)",
                            }}
                          >
                            <XCircle style={{ width: 12, height: 12 }} />
                            Dismiss
                          </button>
                          <button
                            onClick={() => handleApply(rec.rec_id)}
                            className="cursor-pointer hover:opacity-90 transition-opacity"
                            style={{
                              fontFamily: FG,
                              fontSize: "var(--text-xs)",
                              fontWeight: 600,
                              color: "var(--background)",
                              backgroundColor: "var(--foreground)",
                              border: "none",
                              borderRadius: "var(--radius)",
                              padding: "var(--space-1) var(--space-3)",
                              display: "flex",
                              alignItems: "center",
                              gap: "var(--space-1)",
                            }}
                          >
                            <CheckCircle2 style={{ width: 12, height: 12 }} />
                            Apply
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </SectionCard>

          {/* Section 4 — Related Data */}
          <SectionCard title="Related Data" icon={<ExternalLink style={{ width: 16, height: 16 }} />}>
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
              <p
                style={{
                  fontFamily: FG,
                  fontSize: "var(--text-sm)",
                  lineHeight: "22px",
                  color: "var(--card-foreground)",
                  margin: 0,
                }}
              >
                This report analysed{" "}
                <strong>{report.missions_analysed} missions</strong> and{" "}
                <strong>{report.aars_ingested} AARs</strong> from{" "}
                {activeTheatre.theatre_name} to generate its findings.
              </p>

              <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
                <OutlineActionButton
                  icon={<Target style={{ width: 14, height: 14 }} />}
                  label="View Missions"
                  onClick={() => navigate("/missions")}
                />
                <OutlineActionButton
                  icon={<FileText style={{ width: 14, height: 14 }} />}
                  label="View After Action Reports"
                  onClick={() => navigate("/after-action")}
                />
              </div>
            </div>
          </SectionCard>
        </div>
      </div>
    </div>
  );
}

import React, { useEffect } from "react";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import {
  FileText, AlertTriangle, Target, Shield, MapPin,
  Clock, Radio, CheckCircle2, Archive, ChevronRight,
} from "lucide-react";
import { SidePanel } from "./SidePanel";
import { useDrawer } from "./DrawerContext";
import {
  reports, assets, formatTimestamp, type Report,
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

/* ── Helpers ────────────────────────────────────────────────────────── */

function getStatusColor(s: string): string {
  if (s === "Finalized") return "var(--badge-indigo-text)";
  if (s === "Draft") return "var(--badge-warning-text)";
  if (s === "Linked") return "var(--badge-success-text)";
  return "var(--badge-gray-text)";
}

function getStatusBg(s: string): string {
  if (s === "Finalized") return "var(--badge-indigo-bg)";
  if (s === "Draft") return "var(--badge-warning-bg)";
  if (s === "Linked") return "var(--badge-success-bg)";
  return "var(--badge-gray-bg)";
}

function getStatusBorder(s: string): string {
  if (s === "Finalized") return "var(--badge-indigo-text)";
  if (s === "Draft") return "var(--badge-warning-text)";
  if (s === "Linked") return "var(--badge-success-text)";
  return "var(--border)";
}

function getSeverityColor(severity?: string): string {
  switch (severity) {
    case "Critical": return "var(--chart-red, #dc2626)";
    case "High": return "var(--chart-amber, #d97706)";
    case "Medium": return "var(--chart-blue, #2563eb)";
    case "Low": return "var(--chart-green, #16a34a)";
    default: return "var(--muted-foreground)";
  }
}

function getTypeBadge(type: string): { bg: string; color: string; border: string } {
  if (type === "Situation Report") return { bg: "var(--badge-warning-bg)", color: "var(--badge-warning-text)", border: "var(--badge-warning-text)" };
  if (type === "Mission Report") return { bg: "var(--badge-indigo-bg)", color: "var(--badge-indigo-text)", border: "var(--badge-indigo-text)" };
  return { bg: "var(--badge-gray-bg)", color: "var(--badge-gray-text)", border: "var(--border)" };
}

/* ================================================================== */
/*  ReportDetailDrawer                                                 */
/* ================================================================== */

export function ReportDetailDrawer() {
  const { drawer, setSize, openDrawer } = useDrawer();
  const navigate = useNavigate();

  useEffect(() => {
    if (drawer.size !== "compact") setSize("compact");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const report = reports.find((r) => r.id === drawer.entityId);
  if (!report) {
    return (
      <SidePanel title="Report Detail" empty emptyMessage="Report not found." footer={null}>
        <div />
      </SidePanel>
    );
  }

  const typeBadge = getTypeBadge(report.type);
  const hasLinked =
    (report.sitrepData?.linkedThreatId) ||
    (report.sitrepData?.linkedMissionId) ||
    (report.aarData?.threatId) ||
    (report.aarData?.missionId) ||
    (report.aarData?.assignedAssets && report.aarData.assignedAssets.length > 0);

  const btnOutline: React.CSSProperties = {
    height: 34, padding: "0 16px", borderRadius: "var(--radius-button)",
    border: "1px solid var(--border)", backgroundColor: "var(--card)",
    fontSize: 12, fontFamily: FG, fontWeight: 500, cursor: "pointer",
    color: "var(--card-foreground)", display: "inline-flex", alignItems: "center", gap: 8,
  };

  const footer = (
    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
      <button
        style={btnOutline}
        onClick={() => toast.success("Report exported", { description: `${report.reportId} exported successfully.` })}
      >
        <FileText style={{ width: 14, height: 14 }} />
        Export
      </button>
      <button
        style={btnOutline}
        onClick={() => toast.info("Report archived", { description: `${report.reportId} moved to archive.` })}
      >
        <Archive style={{ width: 14, height: 14 }} />
        Archive
      </button>
    </div>
  );

  return (
    <SidePanel
      title={report.title}
      subtitle={`${report.reportId} · ${report.type}`}
      statusBadge={{
        label: report.status,
        color: getStatusColor(report.status),
        bgColor: getStatusBg(report.status),
      }}
      timestamp={`Created ${formatTimestamp(report.createdAt)}`}
      footer={footer}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

        {/* SUMMARY */}
        <Section
          title="Summary"
          right={<ValuePill label={report.type} bg={typeBadge.bg} color={typeBadge.color} border={typeBadge.border} />}
        >
          <Row label="Report ID" value={report.reportId} />
          <Row label="Type" value={report.type} />
          <Row label="Status" value={
            <ValuePill
              label={report.status}
              bg={getStatusBg(report.status)}
              color={getStatusColor(report.status)}
              border={getStatusBorder(report.status)}
            />
          } />
          <Row label="Created" value={formatTimestamp(report.createdAt)} />
          <Row label="Source" value={report.source} />
          <Row label="Location" value={report.locationLabel} />
          <Row label="Severity" value={
            <ColoredValue label={report.severity || "—"} color={getSeverityColor(report.severity)} />
          } last />
        </Section>

        {/* CONTENT */}
        <Section title="Content">
          {report.sitrepData && (
            <>
              <div style={{ padding: "16px 16px", fontSize: 12, lineHeight: "1.8", color: "var(--foreground)", fontFamily: FG, borderBottom: "1px solid var(--border)" }}>
                {report.sitrepData.notes}
              </div>
              <SectionDivider label="Observations" />
              <div style={{ padding: "12px 16px" }}>
                {report.sitrepData.checklistItems.map((item, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, padding: "4px 0", fontSize: 12, fontFamily: FG, color: "var(--foreground)", lineHeight: "20px" }}>
                    <CheckCircle2 style={{ width: 13, height: 13, color: "var(--chart-green)", flexShrink: 0 }} />
                    {item}
                  </div>
                ))}
              </div>
            </>
          )}
          {report.aarData && (
            <>
              <div style={{ padding: "16px 16px", fontSize: 12, lineHeight: "1.8", color: "var(--foreground)", fontFamily: FG, borderBottom: "1px solid var(--border)" }}>
                {report.aarData.commandRemarks || "No command remarks recorded."}
              </div>
              {report.aarData.operatorRemarks && (
                <>
                  <SectionDivider label="Operator Remarks" />
                  <div style={{ padding: "16px 16px", fontSize: 12, lineHeight: "1.8", color: "var(--muted-foreground)", fontFamily: FG }}>
                    {report.aarData.operatorRemarks}
                  </div>
                </>
              )}
            </>
          )}
          {report.systemData && (
            <div style={{ padding: "16px 16px", fontSize: 12, lineHeight: "1.8", color: "var(--foreground)", fontFamily: FG }}>
              {report.systemData.summary}
            </div>
          )}
          {!report.sitrepData && !report.aarData && !report.systemData && (
            <div style={{ padding: "16px 16px", fontSize: 12, lineHeight: "1.8", color: "var(--muted-foreground)", fontFamily: FG }}>
              No content available for this report.
            </div>
          )}
        </Section>

        {/* ENGAGEMENT DETAIL (Mission Reports only) */}
        {report.aarData && (
          <Section title="Engagement">
            <Row label="Mission" value={<ColoredValue label={report.aarData.missionName} color="var(--chart-indigo)" />} />
            <Row label="Outcome" value={<ColoredValue label={report.aarData.outcome} color="var(--chart-green)" />} />
            <Row label="Method" value={report.aarData.method} />
            <Row label="Detection" value={report.aarData.engagementSummary.detectionTime} />
            <Row label="Approval" value={report.aarData.engagementSummary.approvalTime} />
            <Row label="Activation" value={report.aarData.engagementSummary.activationTime} />
            <Row label="Neutralization" value={report.aarData.engagementSummary.neutralizationTime} />
            <Row label="Total Duration" value={<ColoredValue label={report.aarData.engagementSummary.totalDuration} color="var(--chart-indigo)" />} />
            <Row label="Det → Decision" value={report.aarData.performanceMetrics.detectionToDecision} />
            <Row label="Decision → Act." value={report.aarData.performanceMetrics.decisionToActivation} />
            <Row label="Time to Neutralize" value={report.aarData.performanceMetrics.timeToNeutralize} />
            <Row label="Deviations" value={
              <ColoredValue
                label={String(report.aarData.performanceMetrics.deviations)}
                color={report.aarData.performanceMetrics.deviations > 0 ? "var(--chart-amber)" : "var(--chart-green)"}
              />
            } />
            <Row label="Finalized By" value={report.aarData.finalizedBy} last />
          </Section>
        )}

        {/* LINKED ENTITIES */}
        <Section title="Linked Entities">
          {report.sitrepData?.linkedThreatId && (
            <TrailRow
              icon={AlertTriangle}
              title={`Threat ${report.sitrepData.linkedThreatId}`}
              subtitle="View threat detail"
              onClick={() => openDrawer("threat-detail", report.sitrepData!.linkedThreatId!)}
            />
          )}
          {report.sitrepData?.linkedMissionId && (
            <TrailRow
              icon={Target}
              title={report.sitrepData.linkedMissionName || `Mission ${report.sitrepData.linkedMissionId}`}
              subtitle="View mission detail"
              onClick={() => openDrawer("mission-detail", report.sitrepData!.linkedMissionId!)}
            />
          )}
          {report.aarData?.threatId && (
            <TrailRow
              icon={AlertTriangle}
              title={`Threat ${report.aarData.threatId}`}
              subtitle="View threat detail"
              onClick={() => openDrawer("threat-detail", report.aarData!.threatId)}
            />
          )}
          {report.aarData?.missionId && (
            <TrailRow
              icon={Target}
              title={report.aarData.missionName || `Mission ${report.aarData.missionId}`}
              subtitle="View mission detail"
              onClick={() => openDrawer("mission-detail", report.aarData!.missionId)}
            />
          )}
          {report.aarData?.assignedAssets?.map((assetId) => {
            const asset = assets.find((a) => a.id === assetId);
            return (
              <TrailRow
                key={assetId}
                icon={Shield}
                title={`Asset ${assetId}`}
                subtitle={asset?.name || assetId}
                onClick={() => openDrawer("asset-detail", assetId)}
              />
            );
          })}
          {!hasLinked && (
            <Row label="Links" value="No linked entities" last />
          )}
        </Section>

      </div>
    </SidePanel>
  );
}

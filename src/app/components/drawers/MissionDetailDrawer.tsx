/**
 * MissionDetailDrawer — clean Section/Row layout.
 * No tabs, no PanelTabBar — flat sections with MiniChain status.
 */

import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import {
  ChevronRight, Target, Shield, AlertTriangle, Radio, FileText,
  User, Bell, MapPin, GitBranch, CheckCircle2, Clock,
} from "lucide-react";
import { toast } from "sonner";
import { SidePanel } from "./SidePanel";
import { useDrawer } from "./DrawerContext";
import {
  missions, threats, assets, personnel,
  formatTimestamp, formatTimeOnly, MISSION_STATES_BRANCH,
} from "../../data/mock-data";

const FG = "'Figtree', sans-serif";

/* ── Primitives ──────────────────────────────────────────────────────── */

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

function MiniChain({ steps, current }: { steps: readonly string[]; current: string }) {
  const idx = steps.indexOf(current as any);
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

/* ── Status/priority colour helpers ─────────────────────────────────── */

function statusPill(status: string) {
  const isError = status === "Rejected" || status === "Escalated" || status === "Expired";
  const isActive = status === "Active";
  const isComplete = status === "Completed" || status === "Archived";
  if (isError) return <ValuePill label={status} bg="var(--badge-error-bg)" color="var(--badge-error-text)" border="var(--badge-error-text)" />;
  if (isActive) return <ValuePill label={status} bg="color-mix(in srgb, var(--chart-green) 14%, transparent)" color="var(--chart-green)" border="var(--chart-green)" />;
  if (isComplete) return <ValuePill label={status} bg="var(--badge-gray-bg)" color="var(--badge-gray-text)" border="var(--badge-gray-text)" />;
  return <ValuePill label={status} bg="var(--badge-gray-bg)" color="var(--badge-gray-text)" border="var(--badge-gray-text)" />;
}

function priorityPill(tier: string) {
  if (tier === "Critical") return <ValuePill label={tier} bg="var(--badge-error-bg)" color="var(--badge-error-text)" border="var(--badge-error-text)" />;
  if (tier === "High") return <ValuePill label={tier} bg="color-mix(in srgb, var(--chart-amber) 14%, transparent)" color="var(--chart-amber)" border="var(--chart-amber)" />;
  return <ValuePill label={tier} bg="var(--badge-gray-bg)" color="var(--badge-gray-text)" border="var(--badge-gray-text)" />;
}

function confidencePill(score: number) {
  const pct = Math.round(score * 100);
  const color = score >= 0.8 ? "var(--chart-green)" : score >= 0.6 ? "var(--chart-amber)" : "var(--chart-red)";
  return <ValuePill label={`${pct}%`} bg={`color-mix(in srgb, ${color} 14%, transparent)`} color={color} border={color} />;
}

function severityPill(score: number) {
  const pct = score <= 1 ? Math.round(score * 100) : score;
  const label = pct >= 80 ? "Critical" : pct >= 60 ? "High" : pct >= 40 ? "Medium" : "Low";
  const color = pct >= 80 ? "var(--chart-red)" : pct >= 60 ? "var(--chart-amber)" : pct >= 40 ? "var(--chart-blue)" : "var(--chart-green)";
  return <ValuePill label={`${label} (${pct}%)`} bg={`color-mix(in srgb, ${color} 14%, transparent)`} color={color} border={color} />;
}

/* ================================================================== */
/*  MissionDetailDrawer                                                */
/* ================================================================== */

export function MissionDetailDrawer() {
  const { drawer, openDrawer, closeDrawer } = useDrawer();
  const navigate = useNavigate();
  const [size, setSize] = useState<"compact" | "default">("compact");

  useEffect(() => {
    if (drawer.size !== "compact") setSize("compact");
  }, []);

  const mission = missions.find((m) => m.id === drawer.entityId);
  if (!mission) {
    return (
      <SidePanel title="Mission Detail" empty emptyMessage="Mission not found.">
        <div />
      </SidePanel>
    );
  }

  const linkedThreat = threats.find(
    (t) => t.id === mission.threatId || t.id === mission.linked_threat_id,
  );

  // Resolve asset IDs — try both fields
  const assetIds: string[] =
    (mission.assignedAssets && mission.assignedAssets.length > 0)
      ? mission.assignedAssets
      : (mission.assigned_asset_ids && mission.assigned_asset_ids.length > 0)
        ? mission.assigned_asset_ids
        : [];

  const missionAssets = assetIds.map((id) => assets.find((a) => a.id === id)).filter(Boolean) as typeof assets;

  const assignedTo = mission.assignee || "—";
  const approvedBy = (mission as any).approvedBy || (mission as any).assignedOperator || "—";

  /* ── footer button styles ── */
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

  return (
    <SidePanel
      title={`Mission ${mission.id}`}
      subtitle={mission.name}
      statusBadge={{ label: mission.status, color: mission.status === "Active" ? "var(--chart-green)" : mission.status === "Completed" ? "var(--badge-gray-text)" : mission.status === "Aborted" ? "var(--badge-error-text)" : "var(--badge-warning-text)", bgColor: mission.status === "Active" ? "color-mix(in srgb, var(--chart-green) 14%, transparent)" : mission.status === "Completed" ? "var(--badge-gray-bg)" : mission.status === "Aborted" ? "var(--badge-error-bg)" : "var(--badge-warning-bg)" }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>

        {/* ── STATUS CHAIN ── */}
        <div style={{ padding: "0 0 4px" }}>
          <MiniChain steps={MISSION_STATES_BRANCH} current={mission.status} />
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 16px 12px" }}>
            <span style={{ fontSize: 12, fontFamily: FG, fontWeight: 600, color: "var(--muted-foreground)", letterSpacing: "0.06em", textTransform: "uppercase" as const }}>
              Status
            </span>
            {statusPill(mission.status)}
          </div>
        </div>

        {/* ── SUMMARY ── */}
        <Section title="Summary" right={statusPill(mission.status)}>
          <Row label="Name" value={mission.name} />
          <Row label="Type" value={mission.mission_type || "Counter-Drone"} />
          <Row label="Priority" value={priorityPill(mission.priorityTier)} />
          <Row label="Assigned To" value={assignedTo} />
          <Row label="Approved By" value={approvedBy} />
          <Row label="Created" value={formatTimestamp(mission.lastUpdated)} last />
        </Section>

        {/* ── THREAT CONTEXT ── */}
        {linkedThreat && (
          <Section title="Threat Context">
            <Row label="Threat ID" value={<ColoredValue label={linkedThreat.id} color="var(--badge-error-text)" />} />
            <Row label="Classification" value={linkedThreat.classification} />
            <Row label="Confidence" value={confidencePill(linkedThreat.confidence_score)} />
            <Row label="Severity" value={severityPill(linkedThreat.severity_score)} />
            <Row
              label="Location"
              value={`${linkedThreat.location.lat.toFixed(3)}, ${linkedThreat.location.lng.toFixed(3)}`}
            />
            <Row label="Speed" value={`${linkedThreat.speed ?? (linkedThreat as any).current_velocity?.speed ?? "—"} km/h`} />
            <Row
              label="Heading"
              value={`${linkedThreat.heading ?? (linkedThreat as any).current_velocity?.heading ?? "—"}°`}
              last
            />
            <TrailRow
              icon={AlertTriangle}
              title="View Threat Detail"
              subtitle={`${linkedThreat.id} — ${linkedThreat.lifecycle_state ?? linkedThreat.status}`}
              onClick={() => openDrawer("threat-detail", linkedThreat.id)}
            />
          </Section>
        )}

        {/* ── ASSETS ── */}
        {missionAssets.length > 0 && (
          <Section title="Assets">
            {missionAssets.map((asset, assetIdx) => {
              const isLastAsset = assetIdx === missionAssets.length - 1;
              return (
                <React.Fragment key={asset.id}>
                  <SectionDivider label={asset.id} />
                  <Row label="Name" value={asset.name || asset.id} />
                  <Row label="Type" value={asset.type || "—"} />
                  <Row label="Readiness" value={asset.readiness || "—"} />
                  <Row label="EW Mode" value={asset.engagementMode || "—"} />
                  <Row
                    label="Range"
                    value={
                      (asset as any).range
                        ? `${(asset as any).range} km`
                        : `${asset.coverageRadius} m`
                    }
                    last={isLastAsset}
                  />
                </React.Fragment>
              );
            })}
          </Section>
        )}

        {/* ── EXECUTION ── */}
        <Section title="Execution">
          <Row
            label="Start Time"
            value={
              mission.start_time
                ? formatTimestamp(mission.start_time)
                : mission.launch_time
                  ? formatTimestamp(mission.launch_time)
                  : "—"
            }
          />
          <Row
            label="End Time"
            value={mission.end_time ? formatTimestamp(mission.end_time) : "—"}
          />
          <Row
            label="Phase"
            value={
              (mission as any).phase ||
              (mission as any).currentPhase ||
              mission.strike_state ||
              "—"
            }
          />
          <Row
            label="EW Mode"
            value={(mission as any).ewMode || mission.engagementMode || "—"}
          />
          <Row
            label="Zone"
            value={(mission as any).zone || mission.theatre_id || "—"}
          />
          <Row
            label="Authority"
            value={
              <ColoredValue
                label={(mission as any).authority || "RF Permitted"}
                color="var(--chart-green)"
              />
            }
            last
          />
        </Section>

        {/* ── DESCRIPTION ── */}
        {(mission.rationale_summary || (mission as any).description || (mission as any).directive) && (
          <Section title="Description">
            <div style={{ padding: "16px 16px", fontSize: 12, lineHeight: "1.7", color: "var(--foreground)", fontFamily: FG }}>
              {(mission as any).description || (mission as any).directive || mission.rationale_summary}
            </div>
          </Section>
        )}

        {/* ── FOOTER ACTIONS ── */}
        <div style={{ display: "flex", gap: 8, padding: "4px 0 8px" }}>
          <button
            style={btnPrimary}
            onClick={() => toast.success("Mission started", { description: `${mission.name} is now active.` })}
          >
            Start Mission
          </button>
          <button
            style={btnOutline}
            onClick={() => { closeDrawer(true); navigate(`/missions/${mission.id}/report`); }}
          >
            View Report
          </button>
        </div>

      </div>
    </SidePanel>
  );
}

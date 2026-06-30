/**
 * TaskDetailDrawer — row-based layout matching the reference design.
 * Sections: Summary · Context · Evidence · Execution · Asset · Notes
 */

import React, { useEffect } from "react";
import { ChevronRight, GitBranch } from "lucide-react";
import { toast } from "sonner";
import { SidePanel } from "./SidePanel";
import { useDrawer } from "./DrawerContext";
import { operationalTasks, missions } from "../../data/mock-data";
import { EWWaveHeader, EWFreqBandPills, EWSubsystemPills } from "../shared/EWBadges";

const FG = "'Figtree', sans-serif";

const STATUS_CHAIN = ["PENDING_ACCEPTANCE", "DISPATCHED", "IN_PROGRESS", "COMPLETED"];

function statusLabel(state: string): string {
  const m: Record<string, string> = {
    PENDING_ACCEPTANCE: "Pending", DISPATCHED: "Dispatched", ACCEPTED: "Accepted",
    IN_PROGRESS: "In Progress", COMPLETED: "Completed", INTERRUPTED: "Interrupted", EXPIRED: "Expired",
  };
  return m[state] || state;
}

/* ── Primitives ─────────────────────────────────────────────────────── */

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{
      border: "1px solid var(--border)",
      borderRadius: "var(--radius)",
      backgroundColor: "var(--card)",
      overflow: "hidden",
    }}>
      <div style={{
        padding: "12px 16px",
        borderBottom: "1px solid var(--border)",
        backgroundColor: "var(--secondary)",
      }}>
        <span style={{
          fontSize: 12, fontFamily: FG, fontWeight: 700,
          letterSpacing: "0.1em", textTransform: "uppercase" as const,
          color: "var(--card-foreground)",
        }}>{title}</span>
      </div>
      <div>{children}</div>
    </div>
  );
}

function Row({
  label, value, last = false,
}: {
  label: string;
  value: React.ReactNode;
  last?: boolean;
}) {
  return (
    <div style={{
      display: "flex", alignItems: "center", justifyContent: "space-between",
      gap: 12, padding: "12px 16px",
      borderBottom: last ? "none" : "1px solid var(--border)",
      fontFamily: FG,
    }}>
      <span style={{ fontSize: 12, fontWeight: 500, color: "var(--muted-foreground)", flexShrink: 0 }}>
        {label}
      </span>
      <span style={{
        fontSize: 14, fontWeight: 600, color: "var(--foreground)",
        textAlign: "right" as const, wordBreak: "break-word", minWidth: 0,
      }}>
        {value}
      </span>
    </div>
  );
}

/** Sub-section divider row inside a section */
function SectionDivider({ label }: { label: string }) {
  return (
    <div style={{
      padding: "8px 16px 8px",
      borderBottom: "1px solid var(--border)",
      borderTop: "1px solid var(--border)",
      backgroundColor: "var(--secondary)",
    }}>
      <span style={{
        fontSize: 12, fontFamily: FG, fontWeight: 700,
        letterSpacing: "0.1em", textTransform: "uppercase" as const,
        color: "var(--muted-foreground)",
      }}>{label}</span>
    </div>
  );
}

function ValuePill({ label, bg, color, border }: { label: string; bg: string; color: string; border: string }) {
  return (
    <span style={{
      display: "inline-flex", alignItems: "center",
      padding: "4px 12px", borderRadius: 20,
      border: `1.5px solid ${border}`,
      backgroundColor: bg,
      fontSize: 12, fontFamily: FG, fontWeight: 700,
      color, lineHeight: "18px", whiteSpace: "nowrap" as const,
    }}>{label}</span>
  );
}

function ColoredValue({ label, color }: { label: string; color?: string }) {
  return (
    <span style={{ fontSize: 14, fontFamily: FG, fontWeight: 600, color: color || "var(--foreground)" }}>
      {label}
    </span>
  );
}

/** Pill tag used for frequency bands, modes, etc. */
function Tag({ label, tone = "default" }: { label: string; tone?: "default" | "indigo" }) {
  const styles = tone === "indigo"
    ? { bg: "var(--badge-indigo-bg)", color: "var(--badge-indigo-text)", border: "transparent" }
    : { bg: "var(--card)", color: "var(--foreground)", border: "var(--border)" };
  return (
    <span style={{
      display: "inline-flex", padding: "4px 8px", borderRadius: 4,
      border: `1px solid ${styles.border}`,
      backgroundColor: styles.bg,
      fontSize: 12, fontFamily: FG, fontWeight: 600,
      color: styles.color, lineHeight: "16px", whiteSpace: "nowrap" as const,
    }}>{label}</span>
  );
}

/** Tags row inside a Section */
function TagsRow({ label, tags, last = false, tone }: { label: string; tags: string[]; last?: boolean; tone?: "default" | "indigo" }) {
  return (
    <div style={{
      padding: "12px 16px",
      borderBottom: last ? "none" : "1px solid var(--border)",
      fontFamily: FG,
    }}>
      <div style={{
        fontSize: 12, fontWeight: 700, color: "var(--muted-foreground)",
        textTransform: "uppercase" as const, letterSpacing: "0.08em", marginBottom: 8,
      }}>{label}</div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        {tags.map((t) => <Tag key={t} label={t} tone={tone} />)}
      </div>
    </div>
  );
}

function TrailRow({
  icon: Icon, title, subtitle, onClick,
}: { icon: React.ElementType; title: string; subtitle?: string; onClick?: () => void }) {
  return (
    <button
      onClick={onClick}
      style={{
        display: "flex", alignItems: "center", gap: 12, width: "100%",
        textAlign: "left" as const, padding: "12px 16px",
        border: "none", borderTop: "1px solid var(--border)",
        background: "var(--card)", cursor: "pointer", fontFamily: FG,
      }}
    >
      <div style={{
        width: 28, height: 28, borderRadius: "var(--radius)",
        backgroundColor: "var(--badge-indigo-bg)",
        display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
      }}>
        <Icon style={{ width: 14, height: 14, color: "var(--badge-indigo-text)" }} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: "var(--foreground)", lineHeight: "18px" }}>{title}</div>
        {subtitle && (
          <div style={{ fontSize: 12, fontWeight: 500, color: "var(--muted-foreground)", lineHeight: "16px", marginTop: 4 }}>{subtitle}</div>
        )}
      </div>
      <ChevronRight style={{ width: 16, height: 16, color: "var(--muted-foreground)", flexShrink: 0 }} />
    </button>
  );
}

function MiniChain({ current }: { current: string }) {
  const idx = STATUS_CHAIN.indexOf(current);
  const isTerminal = current === "EXPIRED" || current === "INTERRUPTED";
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 4, width: "100%" }}>
      {STATUS_CHAIN.map((step, i) => {
        const active = step === current;
        const past = idx >= 0 && i < idx;
        const color = isTerminal && active ? "var(--chart-red)"
          : active ? "var(--chart-blue)"
          : past ? "var(--chart-green)"
          : "var(--border)";
        const line = past ? "var(--chart-green)" : "var(--border)";
        return (
          <React.Fragment key={step}>
            <div style={{
              width: active ? 8 : 6, height: active ? 8 : 6, borderRadius: "50%",
              backgroundColor: color, flexShrink: 0,
              boxShadow: active ? `0 0 0 2px color-mix(in srgb, ${color} 25%, transparent)` : "none",
            }} />
            {i < STATUS_CHAIN.length - 1 && (
              <div style={{ flex: 1, height: 2, backgroundColor: line }} />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}

/* ── Component ─────────────────────────────────────────────────────── */

export function TaskDetailDrawer() {
  const { drawer, setSize, openDrawer } = useDrawer();

  useEffect(() => {
    if (drawer.size !== "compact") setSize("compact");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const task = operationalTasks.find((t) => t.id === drawer.entityId);
  if (!task) {
    return <SidePanel title="Task Detail" empty emptyMessage="Task not found." footer={null}><div /></SidePanel>;
  }

  const linkedMission = missions.find((m) => m.id === task.linked_mission_id);
  const tc = task.linked_threat_context;
  const isTerminal = task.state === "EXPIRED" || task.state === "INTERRUPTED";

  let timerDisplay = "—";
  let timerColor = "var(--muted-foreground)";
  let timerNote = "";
  if (task.timer_remaining_sec != null) {
    const mins = Math.floor(task.timer_remaining_sec / 60);
    const secs = task.timer_remaining_sec % 60;
    timerDisplay = `${mins}:${String(secs).padStart(2, "0")}`;
    timerColor = task.timer_remaining_sec <= 30 ? "var(--chart-red)"
      : task.timer_remaining_sec <= 120 ? "var(--chart-amber)"
      : "var(--chart-green)";
    timerNote = task.timer_remaining_sec <= 30 ? "Critical"
      : task.timer_remaining_sec <= 120 ? "Approaching"
      : "In window";
  }

  const stateBadgeMap: Record<string, { bg: string; color: string }> = {
    PENDING_ACCEPTANCE: { bg: "var(--badge-warning-bg)", color: "var(--badge-warning-text)" },
    DISPATCHED:         { bg: "var(--badge-info-bg)",    color: "var(--badge-info-text)" },
    ACCEPTED:           { bg: "var(--badge-indigo-bg)",  color: "var(--badge-indigo-text)" },
    IN_PROGRESS:        { bg: "var(--badge-purple-bg)",  color: "var(--badge-purple-text)" },
    COMPLETED:          { bg: "var(--badge-success-bg)", color: "var(--badge-success-text)" },
    INTERRUPTED:        { bg: "var(--badge-error-bg)",   color: "var(--badge-error-text)" },
    EXPIRED:            { bg: "var(--badge-gray-bg)",    color: "var(--badge-gray-text)" },
  };
  const sb = stateBadgeMap[task.state] ?? stateBadgeMap.DISPATCHED;

  const priorityBadge = task.priority === "Critical"
    ? { bg: "var(--badge-error-bg)",   color: "var(--badge-error-text)",   border: "var(--badge-error-text)" }
    : task.priority === "High"
    ? { bg: "var(--badge-warning-bg)", color: "var(--badge-warning-text)", border: "var(--badge-warning-text)" }
    : { bg: "var(--badge-gray-bg)",    color: "var(--badge-gray-text)",    border: "var(--border)" };

  const btnOutline: React.CSSProperties = {
    height: 34, padding: "0 12px", borderRadius: "var(--radius-button)",
    border: "1px solid var(--border)", backgroundColor: "var(--card)",
    fontSize: 12, fontFamily: FG, fontWeight: 500, cursor: "pointer",
    color: "var(--card-foreground)",
  };
  const btnPrimary: React.CSSProperties = {
    ...btnOutline, flex: 1, border: "none", backgroundColor: "var(--chart-indigo)", color: "#fff",
  };

  const footer = (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <button onClick={() => toast.success("Approved", { description: `${task.id} approved.` })} style={btnPrimary}>Approve</button>
      <button onClick={() => toast.info("Discarded", { description: `${task.id} discarded.` })} style={btnOutline}>Discard</button>
    </div>
  );

  const fmt = (iso?: string) =>
    iso ? new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }) + "Z" : "—";

  return (
    <SidePanel
      title={`Task ${task.id}`}
      subtitle={task.note || "Operational task"}
      statusBadge={{ label: statusLabel(task.state), color: sb.color, bgColor: sb.bg }}
      footer={footer}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

        {/* Timer strip */}
        {(task.timer_remaining_sec != null || isTerminal) && (
          <div style={{ display: "flex", flexDirection: "column", gap: 12, paddingBottom: 4 }}>
            {task.timer_remaining_sec != null && (
              <>
                <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
                  <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
                    <span style={{ fontSize: 28, fontFamily: FG, fontWeight: 700, color: timerColor, letterSpacing: "-0.02em", lineHeight: 1 }}>
                      {timerDisplay}
                    </span>
                    <span style={{ fontSize: 12, fontFamily: FG, fontWeight: 600, color: "var(--muted-foreground)", textTransform: "uppercase" as const, letterSpacing: "0.08em" }}>
                      {timerNote}
                    </span>
                  </div>
                  {task.outcome && (
                    <span style={{
                      fontSize: 12, fontFamily: FG, fontWeight: 700, padding: "4px 8px", borderRadius: 3,
                      backgroundColor: task.outcome === "SUCCESS" ? "var(--badge-success-bg)" : "var(--badge-error-bg)",
                      color: task.outcome === "SUCCESS" ? "var(--badge-success-text)" : "var(--badge-error-text)",
                      textTransform: "uppercase" as const, letterSpacing: "0.08em",
                    }}>{task.outcome}</span>
                  )}
                </div>
                <MiniChain current={task.state} />
                <div style={{ height: 3, borderRadius: 2, backgroundColor: "var(--border)", overflow: "hidden" }}>
                  <div style={{ height: "100%", backgroundColor: timerColor, width: `${Math.min(100, (task.timer_remaining_sec / 300) * 100)}%` }} />
                </div>
              </>
            )}
            {isTerminal && (
              <div style={{ fontSize: 12, fontFamily: FG, color: "var(--chart-red)" }}>
                {task.state === "EXPIRED" ? "Task expired" : "Task interrupted"}{task.reason ? ` — ${task.reason}` : ""}
              </div>
            )}
          </div>
        )}

        {/* SUMMARY */}
        <Section title="Summary">
          <Row label="Action"    value={task.task_type.replace(/_/g, " ")} />
          <Row label="Priority"  value={<ValuePill label={task.priority} {...priorityBadge} />} />
          <Row label="Operator"  value={task.assignee} />
          <Row label="Asset"     value={task.assigned_asset_ids[0] || "—"} />
          <Row label="Directive" value={task.directive || task.note || "—"} last />
        </Section>

        {/* CONTEXT */}
        <Section title="Context">
          <Row label="Area"      value="Sector 4 rooftop" />
          <Row label="Latitude"  value="26.9135" />
          <Row label="Longitude" value="75.7872" />
          <Row label="Altitude"  value={`${task.constraints.altitude_band.max} m`} />
          <Row label="Bearing"   value={tc ? `${tc.bearing_deg}°` : "—"} />
          <Row label="Elevation" value="18°" />
          <Row label="Start"     value={fmt(task.constraints.time_window.start)} />
          <Row label="Abort"     value={fmt(task.constraints.time_window.end)} />
          <Row label="Duration"  value="90 s" last />
        </Section>

        {/* EVIDENCE */}
        <Section title="Evidence">
          <Row label="Mission"
            value={<ColoredValue label={linkedMission?.id || task.linked_mission_id} color="var(--chart-indigo)" />} />
          <Row label="Threat"
            value={<ColoredValue label={tc?.threat_id || "—"} color={tc ? "var(--badge-error-text)" : undefined} />} />
          <Row label="Classification" value={tc?.classification || "—"} last />
          <TrailRow
            icon={GitBranch}
            title="View Evidence Trail"
            subtitle="Mission → Threat → Intel → Trace → Observations"
            onClick={() => linkedMission
              ? openDrawer("mission-detail", linkedMission.id)
              : toast.info("No linked mission")}
          />
        </Section>

        {/* EXECUTION */}
        <Section title="Execution">
          <Row label="Command"   value="Counter-drone gun" />
          <Row label="Mode"      value="Directional RF Jam" />
          <Row label="Intensity" value="70%" />
          <Row label="Profile"   value="Sustained" />
          <Row label="Zone"      value="Zone Alpha" />
          <Row label="Authority" value={<ColoredValue label="RF Permitted" color="var(--chart-green)" />} />
          <Row label="Safety"    value="150 m" />
          <Row label="Operator"  value={task.assignee_id || "OP-07"} last />
        </Section>

        {/* ASSET */}
        <Section title="Asset">
          <SectionDivider label="Identity" />
          <Row label="Name"     value="DroneGun-02" />
          <Row label="Class"    value="Turreted RF Gun" />
          <Row label="Mount"    value="Turreted" />
          <Row label="Jam Type" value="Spot" />

          <SectionDivider label="EW Profile" />
          <EWWaveHeader wave="RF_DIRECTIONAL" geometry="Cone" behavior="Hold" />
          <Row label="Distribution" value="Centerline" />
          <Row label="Mode"         value="Continuous" />
          <Row label="Intensity"    value="Gaussian centerline" />
          <EWFreqBandPills bands={["433 MHz", "915 MHz", "2.4 GHz", "5.8 GHz", "GNSS L1"]} />
          <EWSubsystemPills subsystems={["C2", "GNSS", "Video"]} />

          <SectionDivider label="Engagement Envelope" />
          <Row label="Max Range"  value="1000 m" />
          <Row label="Effective"  value="700 m" />
          <Row label="Azimuth"    value="20°" />
          <Row label="Elevation"  value="15°" />

          <SectionDivider label="RF Parameters" />
          <Row label="Type"     value="Spot" />
          <Row label="Waveform" value="Continuous" />
          <Row label="Power"    value="10 W" last />
        </Section>

        {/* NOTES */}
        <Section title="Notes">
          <div style={{ padding: "16px 16px", fontSize: 12, fontFamily: FG, color: "var(--foreground)", lineHeight: "1.7" }}>
            Turreted variant of the DroneGun with extended range and motorised aiming.
            Suitable for fixed rooftop or perimeter emplacements with continuous hold workflow.
          </div>
        </Section>

      </div>
    </SidePanel>
  );
}

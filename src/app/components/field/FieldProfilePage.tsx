/**
 * FieldProfilePage — Personal hub using the same card grammar
 * as the Decision Board panel cards.
 *
 * Uses: entity pills, state badges with blinking dots, KV rows,
 * #EAECF0 borders, 6px radius, color-mix tints, Figtree font.
 */

import React, { useState } from "react";
import { useNavigate } from "react-router";
import {
  User, Activity, FileText, Users, Wifi, Bell, HelpCircle,
  LogOut, ChevronRight, ChevronLeft, Clock, CheckCircle2,
  RefreshCw, Trash2, Star, WifiOff,
} from "lucide-react";
import {
  ENTITY_COLOR, getStateWord, stateColor,
} from "../map/DecisionBoardCard";
import {
  missions, operationalTasks, observations, aarList,
  operationalTimelineEvents,
} from "../../data/mock-data";

const FG = "'Figtree', sans-serif";
const BORDER = "#EAECF0";

/* ── Shared card shell — matches NestedCard outer styling ── */
const cardShell: React.CSSProperties = {
  borderRadius: 6, border: `1px solid ${BORDER}`,
  backgroundColor: "var(--card)", fontFamily: FG,
};

/* ── KV Row — identical to Decision Panel ── */
function KVRow({ label, value, valueColor }: { label: string; value: string; valueColor?: string }) {
  return (
    <div style={{
      display: "flex", alignItems: "baseline", justifyContent: "space-between",
      padding: "4px 0", gap: 12,
    }}>
      <span style={{ fontSize: 12, fontWeight: 500, color: "var(--muted-foreground)", fontFamily: FG, flexShrink: 0 }}>{label}</span>
      <span style={{
        fontSize: 12, fontWeight: 600, color: valueColor || "var(--foreground)",
        fontFamily: FG, textAlign: "right" as const,
        overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" as const, minWidth: 0,
      }}>{value}</span>
    </div>
  );
}

/* ── Entity Pill ── */
function EntityPill({ type, id }: { type: string; id: string }) {
  const ec = ENTITY_COLOR[type] || "#6B7280";
  const TYPE_LABEL: Record<string, string> = {
    OBS: "Observation", TRC: "Trace", INT: "Intel",
    THR: "Threat", MSN: "Mission", TSK: "Task",
  };
  return (
    <span style={{
      display: "inline-flex", alignItems: "center",
      padding: "4px 8px", borderRadius: 4,
      backgroundColor: `color-mix(in srgb, ${ec} 12%, transparent)`,
      border: `1px solid color-mix(in srgb, ${ec} 18%, transparent)`,
      fontFamily: FG, lineHeight: 1,
    }}>
      <span style={{ fontSize: 12, fontWeight: 700, color: ec }}>{TYPE_LABEL[type] || type}</span>
      <span style={{ fontSize: 12, fontWeight: 600, color: ec, opacity: 0.4, margin: "0 4px" }}>/</span>
      <span style={{ fontSize: 12, fontWeight: 600, color: "var(--foreground)" }}>{id}</span>
    </span>
  );
}

/* ── State Badge ── */
function StateBadge({ type, state }: { type: string; state: string }) {
  const word = getStateWord(type, state);
  const sc = stateColor(word);
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 4,
      padding: "4px 8px", borderRadius: 4,
      backgroundColor: `color-mix(in srgb, ${sc} 8%, transparent)`,
      border: `1px solid color-mix(in srgb, ${sc} 18%, transparent)`,
      fontSize: 8, fontWeight: 600, color: sc,
      fontFamily: FG, lineHeight: 1,
    }}>
      <span className="status-dot-blink" style={{
        width: 5, height: 5, borderRadius: "50%",
        backgroundColor: sc, flexShrink: 0,
      }} />
      {word}
    </span>
  );
}

/* ── Section label — left-aligned ── */
function SectionLabel({ label, count }: { label: string; count?: number; color?: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 0 4px" }}>
      <span style={{
        fontSize: 12, fontWeight: 700, fontFamily: FG,
        color: "var(--muted-foreground)",
        textTransform: "uppercase" as const, letterSpacing: "0.05em",
      }}>{label}</span>
      {count !== undefined && (
        <span style={{ fontSize: 12, fontWeight: 600, fontFamily: FG, color: "var(--muted-foreground)", opacity: 0.6 }}>{count}</span>
      )}
    </div>
  );
}

/* ── Menu item — card style with chevron ── */
function MenuItem({ icon: Icon, label, sublabel, onClick, danger }: {
  icon: React.ElementType; label: string; sublabel?: string; onClick?: () => void; danger?: boolean;
}) {
  const iconColor = danger ? "#F04438" : "var(--muted-foreground)";
  return (
    <button onClick={onClick} style={{
      width: "100%", display: "flex", alignItems: "center", gap: 12,
      padding: "12px 12px", border: "none", background: "none",
      cursor: "pointer", fontFamily: FG, textAlign: "left" as const,
    }}>
      <div style={{
        width: 28, height: 28, borderRadius: 6,
        backgroundColor: danger ? "color-mix(in srgb, #F04438 8%, transparent)" : "var(--secondary)",
        border: `1px solid ${danger ? "color-mix(in srgb, #F04438 18%, transparent)" : BORDER}`,
        display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
      }}>
        <Icon style={{ width: 13, height: 13, color: iconColor }} />
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: danger ? "#F04438" : "var(--foreground)", fontFamily: FG }}>{label}</div>
        {sublabel && <div style={{ fontSize: 8, color: "var(--muted-foreground)", fontFamily: FG, marginTop: 0 }}>{sublabel}</div>}
      </div>
      {!danger && <ChevronRight style={{ width: 13, height: 13, color: "var(--muted-foreground)" }} />}
    </button>
  );
}

/* ======================================================================== */
/*  SUB-PAGES                                                                */
/* ======================================================================== */

type SubPage = null | "profile" | "activity" | "records" | "team" | "device" | "notifications" | "help";

/* ── My Profile (FA-P2) ── */
function MyProfileView() {
  return (
    <div style={{ padding: "12px 12px 24px", display: "flex", flexDirection: "column", gap: 12, fontFamily: FG }}>
      {/* Avatar + Name card */}
      <div style={{
        ...cardShell,
        backgroundColor: `color-mix(in srgb, #6172F3 2%, var(--card))`,
      }}>
        <div style={{ height: 2, backgroundColor: "#6172F3", opacity: 0.3 }} />
        <div style={{ padding: "16px 12px", display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{
            width: 48, height: 48, borderRadius: "50%",
            backgroundColor: "color-mix(in srgb, #6172F3 12%, transparent)",
            border: "2px solid color-mix(in srgb, #6172F3 25%, transparent)",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <User style={{ width: 22, height: 22, color: "#6172F3" }} />
          </div>
          <div>
            <div style={{ fontSize: 14, fontWeight: 700, color: "var(--foreground)", fontFamily: FG }}>Opr. Vikram Nair</div>
            <div style={{ fontSize: 12, color: "var(--muted-foreground)", fontFamily: FG, marginTop: 4 }}>Counter-Drone Operator</div>
          </div>
        </div>
      </div>

      <SectionLabel label="Personal Details" />
      <div style={cardShell}>
        <div style={{ padding: "8px 12px" }}>
          <KVRow label="Callsign" value="EAGLE-7" />
          <KVRow label="Role" value="Counter-Drone Operator" />
          <KVRow label="Unit" value="33 AD Bde — Alpha Troop" />
          <KVRow label="Theatre" value="Jalandhar Sector" />
          <KVRow label="Supervisor" value="Capt. Priya Sharma" />
        </div>
      </div>

      <SectionLabel label="Contact" />
      <div style={cardShell}>
        <div style={{ padding: "8px 12px" }}>
          <KVRow label="Service ID" value="IN-CDO-4419" />
          <KVRow label="Secure Net" value="Freq Ch-7A" />
        </div>
      </div>

      <SectionLabel label="Session" />
      <div style={cardShell}>
        <div style={{ padding: "8px 12px" }}>
          <KVRow label="Last Login" value="09 Apr 2026, 06:18Z" />
          <KVRow label="Biometric" value="Enrolled" valueColor="#17B26A" />
          <KVRow label="Device" value="TAC-M1 Rugged" />
        </div>
      </div>
    </div>
  );
}

/* ── My Activity (FA-P3) ── */
function MyActivityView() {
  const [filter, setFilter] = useState("All");
  const filters = ["All", "Observations", "Tasks", "AARs", "Comms", "Queued"];
  const completedTasks = operationalTasks.filter(t => t.state === "COMPLETED" || t.state === "IN_PROGRESS");
  const recentEvents = operationalTimelineEvents.slice(0, 8);

  return (
    <div style={{ padding: "12px 12px 24px", display: "flex", flexDirection: "column", gap: 12, fontFamily: FG }}>
      {/* Filter chips — same pill style */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
        {filters.map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{
            padding: "4px 12px", borderRadius: 4, cursor: "pointer",
            border: `1px solid ${filter === f ? "var(--foreground)" : BORDER}`,
            backgroundColor: filter === f ? "var(--foreground)" : "var(--card)",
            color: filter === f ? "var(--background)" : "var(--muted-foreground)",
            fontSize: 8, fontWeight: filter === f ? 700 : 500, fontFamily: FG,
          }}>{f}</button>
        ))}
      </div>

      {/* Activity stream */}
      <div style={cardShell}>
        {recentEvents.map((ev, i) => (
          <div key={ev.id} style={{
            display: "flex", alignItems: "flex-start", gap: 8, padding: "8px 12px",
            borderBottom: i < recentEvents.length - 1 ? `1px solid ${BORDER}` : "none",
          }}>
            <Activity style={{ width: 11, height: 11, color: "var(--muted-foreground)", marginTop: 4, flexShrink: 0 }} />
            <div style={{ flex: 1 }}>
              <span style={{ fontSize: 12, fontWeight: 500, color: "var(--foreground)", fontFamily: FG, lineHeight: 1.3 }}>{ev.label}</span>
              <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
                <span style={{ fontSize: 8, color: "var(--muted-foreground)", fontFamily: FG }}>
                  {new Date(ev.time).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: false })}
                </span>
                <span style={{ fontSize: 8, color: "var(--muted-foreground)", fontFamily: FG }}>{ev.type}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Completed Tasks — entity card style */}
      {completedTasks.length > 0 && (
        <>
          <SectionLabel label="Tasks" count={completedTasks.length} color={ENTITY_COLOR.TSK} />
          {completedTasks.slice(0, 3).map(t => (
            <div key={t.id} style={cardShell}>
              <div style={{ padding: "12px 12px 8px", display: "flex", alignItems: "center", gap: 8 }}>
                <EntityPill type="TSK" id={t.id} />
                <div style={{ flex: 1 }} />
                <StateBadge type="TSK" state={t.state} />
              </div>
              <div style={{ padding: "4px 12px 12px", borderTop: `1px solid ${BORDER}` }}>
                <KVRow label="Directive" value={t.directive} />
                <KVRow label="Mission" value={t.linked_mission_id} />
              </div>
            </div>
          ))}
        </>
      )}
    </div>
  );
}

/* ── Records & AARs (FA-P4A) ── */
function RecordsView() {
  return (
    <div style={{ padding: "12px 12px 24px", display: "flex", flexDirection: "column", gap: 12, fontFamily: FG }}>
      <SectionLabel label="After Action Reports" count={aarList.length} />
      {aarList.map(aar => {
        const outcomeColor = aar.outcome === "Neutralized" || aar.outcome === "Success"
          ? "#17B26A" : aar.outcome === "Partial" ? "#F59E0B" : "#F04438";
        return (
          <div key={aar.missionId} style={cardShell}>
            <div style={{ padding: "12px 12px 8px", display: "flex", alignItems: "center", gap: 8 }}>
              <EntityPill type="MSN" id={aar.missionId} />
              <div style={{ flex: 1 }} />
              {/* Outcome badge — same grammar as state badge */}
              <span style={{
                display: "inline-flex", alignItems: "center", gap: 4,
                padding: "4px 8px", borderRadius: 4,
                backgroundColor: `color-mix(in srgb, ${outcomeColor} 8%, transparent)`,
                border: `1px solid color-mix(in srgb, ${outcomeColor} 18%, transparent)`,
                fontSize: 8, fontWeight: 600, color: outcomeColor,
                fontFamily: FG, lineHeight: 1,
              }}>
                <span style={{ width: 5, height: 5, borderRadius: "50%", backgroundColor: outcomeColor }} />
                {aar.outcome}
              </span>
            </div>
            <div style={{ padding: "4px 12px 12px", borderTop: `1px solid ${BORDER}` }}>
              <KVRow label="Mission" value={aar.missionName} />
              <KVRow label="Date" value={aar.date} />
              {aar.rating && <KVRow label="Rating" value={`${aar.rating}/5`} />}
              <KVRow label="Status" value={aar.status || "Auto-generated"} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ── Team & Reportees (FA-P5) ── */
function TeamView() {
  const teamMembers = [
    { name: "Opr. Vikram Nair", callsign: "EAGLE-7", role: "Counter-Drone", status: "Active", lastActive: "Now", task: "TSK_301" },
    { name: "Opr. Suresh Patel", callsign: "EAGLE-3", role: "Drone Operator", status: "Active", lastActive: "2 min ago", task: "TSK_302" },
    { name: "Opr. Anjali Rao", callsign: "HAWK-1", role: "Field Observer", status: "On-Shift", lastActive: "8 min ago", task: null },
    { name: "Opr. Rajesh Kumar", callsign: "HAWK-4", role: "Field Observer", status: "Off-Shift", lastActive: "2h ago", task: null },
    { name: "Opr. Meera Singh", callsign: "EAGLE-9", role: "Counter-Drone", status: "Standby", lastActive: "12 min ago", task: null },
  ];

  const onShift = teamMembers.filter(m => m.status === "Active" || m.status === "On-Shift").length;

  return (
    <div style={{ padding: "12px 12px 24px", display: "flex", flexDirection: "column", gap: 12, fontFamily: FG }}>
      {/* Team header card */}
      <div style={{
        ...cardShell,
        backgroundColor: `color-mix(in srgb, #6172F3 2%, var(--card))`,
      }}>
        <div style={{ height: 2, backgroundColor: "#6172F3", opacity: 0.3 }} />
        <div style={{ padding: "12px 12px", display: "flex", alignItems: "center", gap: 8 }}>
          <Users style={{ width: 14, height: 14, color: "#6172F3", flexShrink: 0 }} />
          <span style={{ fontSize: 12, fontWeight: 700, color: "var(--foreground)", fontFamily: FG, flex: 1 }}>Alpha Troop — 33 AD Bde</span>
          <span style={{
            display: "inline-flex", alignItems: "center", gap: 4,
            padding: "4px 8px", borderRadius: 4,
            backgroundColor: "color-mix(in srgb, #17B26A 8%, transparent)",
            border: "1px solid color-mix(in srgb, #17B26A 18%, transparent)",
            fontSize: 8, fontWeight: 600, color: "#17B26A", fontFamily: FG, lineHeight: 1,
          }}>
            <span style={{ width: 5, height: 5, borderRadius: "50%", backgroundColor: "#17B26A" }} />
            {onShift} on-shift
          </span>
        </div>
        <div style={{ padding: "0 12px 12px", borderTop: `1px solid ${BORDER}` }}>
          <KVRow label="Total" value={`${teamMembers.length} members`} />
        </div>
      </div>

      <SectionLabel label="Roster" count={teamMembers.length} />
      {teamMembers.map((m, i) => {
        const statusColor = m.status === "Active" ? "#17B26A" : m.status === "On-Shift" ? "#6172F3" : m.status === "Standby" ? "#F59E0B" : "#6B7280";
        return (
          <div key={i} style={cardShell}>
            <div style={{ padding: "12px 12px 8px", display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{
                width: 24, height: 24, borderRadius: "50%",
                backgroundColor: `color-mix(in srgb, ${statusColor} 12%, transparent)`,
                border: `1px solid color-mix(in srgb, ${statusColor} 18%, transparent)`,
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                <User style={{ width: 11, height: 11, color: statusColor }} />
              </div>
              <div style={{ flex: 1 }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: "var(--foreground)", fontFamily: FG }}>{m.name}</span>
                <div style={{ fontSize: 8, color: "var(--muted-foreground)", fontFamily: FG }}>{m.callsign} · {m.role}</div>
              </div>
              {/* Status badge */}
              <span style={{
                display: "inline-flex", alignItems: "center", gap: 4,
                padding: "4px 8px", borderRadius: 4,
                backgroundColor: `color-mix(in srgb, ${statusColor} 8%, transparent)`,
                border: `1px solid color-mix(in srgb, ${statusColor} 18%, transparent)`,
                fontSize: 8, fontWeight: 600, color: statusColor,
                fontFamily: FG, lineHeight: 1,
              }}>
                <span className="status-dot-blink" style={{
                  width: 5, height: 5, borderRadius: "50%",
                  backgroundColor: statusColor, flexShrink: 0,
                }} />
                {m.status}
              </span>
            </div>
            <div style={{ padding: "4px 12px 12px", borderTop: `1px solid ${BORDER}` }}>
              {m.task && <KVRow label="Current Task" value={m.task} />}
              <KVRow label="Last Active" value={m.lastActive} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ── Device, Sync & Queue (FA-P7) ── */
function DeviceSyncView() {
  return (
    <div style={{ padding: "12px 12px 24px", display: "flex", flexDirection: "column", gap: 12, fontFamily: FG }}>
      {/* Connection card */}
      <div style={{
        ...cardShell,
        backgroundColor: "color-mix(in srgb, #17B26A 3%, var(--card))",
      }}>
        <div style={{ height: 2, backgroundColor: "#17B26A", opacity: 0.3 }} />
        <div style={{ padding: "12px 12px 8px", display: "flex", alignItems: "center", gap: 8 }}>
          <Wifi style={{ width: 14, height: 14, color: "#17B26A" }} />
          <span style={{ fontSize: 12, fontWeight: 700, color: "#17B26A", fontFamily: FG, flex: 1 }}>Connected</span>
          <span style={{
            display: "inline-flex", alignItems: "center", gap: 4,
            padding: "4px 8px", borderRadius: 4,
            backgroundColor: "color-mix(in srgb, #17B26A 8%, transparent)",
            border: "1px solid color-mix(in srgb, #17B26A 18%, transparent)",
            fontSize: 8, fontWeight: 600, color: "#17B26A", fontFamily: FG, lineHeight: 1,
          }}>
            <span className="status-dot-blink" style={{ width: 5, height: 5, borderRadius: "50%", backgroundColor: "#17B26A" }} />
            Strong
          </span>
        </div>
        <div style={{ padding: "0 12px 12px", borderTop: `1px solid ${BORDER}` }}>
          <KVRow label="Network" value="TAC-NET-7A (Encrypted)" />
          <KVRow label="Last Sync" value="09 Apr 2026, 08:22:15Z" />
        </div>
      </div>

      {/* Queue card */}
      <SectionLabel label="Sync Queue" />
      <div style={cardShell}>
        <div style={{ padding: "8px 12px" }}>
          <KVRow label="Queued Observations" value="0" />
          <KVRow label="Queued Outcomes" value="0" />
          <KVRow label="Failed Uploads" value="0" valueColor="#17B26A" />
        </div>
        <div style={{ padding: "0 12px 12px", borderTop: `1px solid ${BORDER}` }}>
          <button style={{
            width: "100%", padding: "8px 0", border: `1px solid ${BORDER}`,
            borderRadius: 4, backgroundColor: "var(--card)",
            color: "var(--foreground)", fontSize: 12, fontWeight: 600, fontFamily: FG,
            cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
            marginTop: 8,
          }}>
            <RefreshCw style={{ width: 11, height: 11 }} /> Sync Now
          </button>
        </div>
      </div>

      {/* Device card */}
      <SectionLabel label="Device" />
      <div style={cardShell}>
        <div style={{ padding: "8px 12px" }}>
          <KVRow label="Model" value="TAC-M1 Rugged" />
          <KVRow label="OS" value="Android 14" />
          <KVRow label="Storage" value="2.1 GB / 64 GB" />
          <KVRow label="Media Cache" value="340 MB" />
          <KVRow label="Battery" value="78%" valueColor="#17B26A" />
          <KVRow label="GPS" value="Active (High Accuracy)" valueColor="#17B26A" />
        </div>
        <div style={{ padding: "0 12px 12px", borderTop: `1px solid ${BORDER}` }}>
          <button style={{
            width: "100%", padding: "8px 0", border: `1px solid ${BORDER}`,
            borderRadius: 4, backgroundColor: "var(--card)",
            color: "var(--muted-foreground)", fontSize: 12, fontWeight: 500, fontFamily: FG,
            cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
            marginTop: 8,
          }}>
            <Trash2 style={{ width: 11, height: 11 }} /> Clear Safe Cache
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── Notification Preferences (FA-P8) ── */
function NotificationPrefsView() {
  const [prefs, setPrefs] = useState<Record<string, boolean>>({
    newTask: true, nearbyThreat: true, missionState: true,
    syncFailure: true, aarReady: false, teamEscalation: true,
  });
  const toggle = (key: string) => setPrefs(p => ({ ...p, [key]: !p[key] }));

  const items = [
    { key: "newTask", label: "New Task Assigned", desc: "Alert when a task is dispatched to you" },
    { key: "nearbyThreat", label: "Nearby Threat Alert", desc: "Active threats detected in your vicinity" },
    { key: "missionState", label: "Mission State Changes", desc: "Updates on mission lifecycle transitions" },
    { key: "syncFailure", label: "Sync / Queue Failures", desc: "Failed uploads or connectivity drops" },
    { key: "aarReady", label: "AAR Ready", desc: "After Action Report generated for review" },
    { key: "teamEscalation", label: "Team Escalations", desc: "Supervisor notes or team alerts" },
  ];

  return (
    <div style={{ padding: "12px 12px 24px", display: "flex", flexDirection: "column", gap: 8, fontFamily: FG }}>
      <SectionLabel label="Alert Preferences" />
      {items.map(item => (
        <div key={item.key} style={{ ...cardShell, display: "flex", alignItems: "center", gap: 12, padding: "12px 12px" }}>
          <div style={{ flex: 1 }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: "var(--foreground)", fontFamily: FG }}>{item.label}</span>
            <div style={{ fontSize: 8, color: "var(--muted-foreground)", fontFamily: FG, marginTop: 0 }}>{item.desc}</div>
          </div>
          <button
            onClick={() => toggle(item.key)}
            style={{
              width: 36, height: 20, borderRadius: 10, border: "none", cursor: "pointer",
              backgroundColor: prefs[item.key] ? "#6172F3" : "var(--secondary)",
              position: "relative" as const, transition: "background-color 200ms", flexShrink: 0,
            }}
          >
            <div style={{
              width: 14, height: 14, borderRadius: "50%", backgroundColor: "#fff",
              position: "absolute" as const, top: 3,
              left: prefs[item.key] ? 19 : 3,
              transition: "left 200ms",
              boxShadow: "0 1px 2px rgba(0,0,0,0.15)",
            }} />
          </button>
        </div>
      ))}
    </div>
  );
}

/* ── Help, SOPs & Support (FA-P9) ── */
function HelpView() {
  const items = [
    { label: "SOP Quick Guides", desc: "Standard operating procedures for field operations" },
    { label: "Escalation Contacts", desc: "Command and supervision contacts" },
    { label: "Field Troubleshooting", desc: "Common issues and resolutions" },
    { label: "Connectivity Help", desc: "Network and sync troubleshooting" },
    { label: "App Version", desc: "Atmos Hydra AOS v0.1.0" },
  ];

  return (
    <div style={{ padding: "12px 12px 24px", display: "flex", flexDirection: "column", gap: 8, fontFamily: FG }}>
      {items.map((item, i) => (
        <div key={i} style={{ ...cardShell, cursor: "pointer" }}>
          <div style={{ padding: "12px 12px", display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ flex: 1 }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: "var(--foreground)", fontFamily: FG }}>{item.label}</span>
              <div style={{ fontSize: 8, color: "var(--muted-foreground)", fontFamily: FG, marginTop: 0 }}>{item.desc}</div>
            </div>
            <ChevronRight style={{ width: 13, height: 13, color: "var(--muted-foreground)" }} />
          </div>
        </div>
      ))}
    </div>
  );
}

/* ======================================================================== */
/*  MAIN EXPORT — Profile Hub                                                */
/* ======================================================================== */

export function FieldProfilePage() {
  const navigate = useNavigate();
  const [subPage, setSubPage] = useState<SubPage>(null);

  const subPageTitles: Record<string, string> = {
    profile: "My Profile", activity: "My Activity", records: "Records & AARs",
    team: "Team & Reportees",
  };

  /* ── Sub-page view ── */
  if (subPage) {
    return (
      <div style={{ fontFamily: FG, display: "flex", flexDirection: "column", height: "100%" }}>
        {/* Sub-page header */}
        <div style={{
          display: "flex", alignItems: "center", gap: 12, padding: "12px 12px",
          borderBottom: `1px solid ${BORDER}`, backgroundColor: "var(--card)", flexShrink: 0,
        }}>
          <button
            onClick={() => setSubPage(null)}
            style={{ border: "none", backgroundColor: "transparent", cursor: "pointer", padding: 0, display: "flex", color: "var(--muted-foreground)" }}
          >
            <ChevronLeft style={{ width: 16, height: 16 }} />
          </button>
          <span style={{ fontSize: 12, fontWeight: 700, color: "var(--foreground)", fontFamily: FG }}>{subPageTitles[subPage]}</span>
        </div>

        {/* Sub-page content */}
        <div style={{ flex: 1, overflowY: "auto", WebkitOverflowScrolling: "touch" as any }}>
          {subPage === "profile" && <MyProfileView />}
          {subPage === "activity" && <MyActivityView />}
          {subPage === "records" && <RecordsView />}
          {subPage === "team" && <TeamView />}
          {/* Device, Notifications, Help → now in hamburger drawer */}
        </div>
      </div>
    );
  }

  /* ── Hub view ── */
  return (
    <div style={{ padding: "12px 12px 24px", display: "flex", flexDirection: "column", gap: 12, fontFamily: FG }}>

      {/* Profile header card — primary entity card style */}
      <div style={{
        ...cardShell,
        backgroundColor: `color-mix(in srgb, #6172F3 2%, var(--card))`,
      }}>
        <div style={{ height: 2, backgroundColor: "#6172F3", opacity: 0.3 }} />
        <div style={{ padding: "16px 12px", display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{
            width: 44, height: 44, borderRadius: "50%",
            backgroundColor: "color-mix(in srgb, #6172F3 12%, transparent)",
            border: "2px solid color-mix(in srgb, #6172F3 25%, transparent)",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <User style={{ width: 20, height: 20, color: "#6172F3" }} />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: "var(--foreground)", fontFamily: FG }}>Opr. Vikram Nair</div>
            <div style={{ fontSize: 12, color: "var(--muted-foreground)", fontFamily: FG, marginTop: 0 }}>EAGLE-7 · Counter-Drone Operator</div>
          </div>
          {/* Active badge */}
          <span style={{
            display: "inline-flex", alignItems: "center", gap: 4,
            padding: "4px 8px", borderRadius: 4,
            backgroundColor: "color-mix(in srgb, #17B26A 8%, transparent)",
            border: "1px solid color-mix(in srgb, #17B26A 18%, transparent)",
            fontSize: 8, fontWeight: 600, color: "#17B26A", fontFamily: FG, lineHeight: 1,
          }}>
            <span className="status-dot-blink" style={{ width: 5, height: 5, borderRadius: "50%", backgroundColor: "#17B26A" }} />
            Active
          </span>
        </div>
      </div>

      {/* Menu groups — card with consistent borders */}
      <div style={{ ...cardShell, padding: 0, overflow: "hidden" }}>
        <MenuItem icon={User} label="My Profile" sublabel="Personal details, callsign, unit" onClick={() => setSubPage("profile")} />
        <div style={{ height: 1, backgroundColor: BORDER, margin: "0 12px" }} />
        <MenuItem icon={Activity} label="My Activity" sublabel="History, submissions, completions" onClick={() => setSubPage("activity")} />
        <div style={{ height: 1, backgroundColor: BORDER, margin: "0 12px" }} />
        <MenuItem icon={FileText} label="Records & AARs" sublabel="After Action Reports and records" onClick={() => setSubPage("records")} />
      </div>

      <div style={{ ...cardShell, padding: 0, overflow: "hidden" }}>
        <MenuItem icon={Users} label="Team & Reportees" sublabel="Roster, availability, active tasks" onClick={() => setSubPage("team")} />
      </div>

      {/* Version */}
      <div style={{ textAlign: "center" as const, marginTop: 4 }}>
        <span style={{ fontSize: 8, color: "var(--muted-foreground)", fontFamily: FG }}>Atmos Hydra AOS v0.1.0 — Jalandhar Sector</span>
      </div>
    </div>
  );
}

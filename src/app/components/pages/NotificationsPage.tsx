/**
 * NotificationsPage — Master-detail notification center for Atmos Hydra AOS.
 * Left panel: searchable notification list. Right panel: expanded detail view.
 */

import React, { useState, useMemo } from "react";
import {
  Bell, AlertTriangle, Shield, Target, Radio, Check,
  AlertOctagon, Info, Clock, MapPin, Search,
} from "lucide-react";
import { notifications, type Notification } from "../../data/mock-data";
import { PageHeader, SegmentedControl } from "../shared/PageHeader";
import { StatusBadge } from "../shared/StatusBadge";
import { useDrawer } from "../drawers/DrawerContext";
import { toast } from "sonner";
import type { BadgeColorFamily } from "../shared/StatusBadge";

const FG = "'Figtree', sans-serif";

/* ── Helpers ── */

function severityColor(sev: string): BadgeColorFamily {
  switch (sev) {
    case "Critical": return "error";
    case "High": return "warning";
    case "Medium": return "info";
    default: return "gray";
  }
}

/** Bucket a notification into the suite's two categories: Task or Warning. */
const TASK_TYPES = ["Mission Dispatched", "Mission Aborted", "Threat Classified", "Outcome"];
function notifCategory(n: Notification): "Task" | "Warning" {
  return n.category ?? (TASK_TYPES.includes(n.type) ? "Task" : "Warning");
}

/** Notification icon — always neutral grey per the EDGE notification spec. */
function typeIcon(type: string, size = 16) {
  const s = { width: size, height: size, flexShrink: 0, color: "var(--edge-gray-700)" } as const;
  switch (type) {
    case "Deviation": return <AlertTriangle style={s} />;
    case "Incursion": return <AlertOctagon style={s} />;
    case "Coverage Gap": return <Shield style={s} />;
    case "Frequency Conflict": return <Radio style={s} />;
    case "Outcome": return <Target style={s} />;
    case "Situation Report": return <Info style={s} />;
    case "Mission Dispatched": return <Target style={s} />;
    case "Mission Aborted": return <AlertOctagon style={s} />;
    case "Threat Updated":
    case "Threat Classified": return <Shield style={s} />;
    default: return <Bell style={s} />;
  }
}

/** "15:18 IST · 14 June 2026" */
function formatDateTime(iso: string): string {
  const d = new Date(iso);
  const time = d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  const date = d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  return `${time} IST · ${date}`;
}

/** Simple, operational notification title derived from type + location
 *  (e.g. "Threat detected in Pathankot AB", "Activate C-UAS near Adampur").
 *  Keeps names plain — no intel/AI wording. */
function simpleTitle(n: Notification): string {
  const loc = n.location ? n.location.split(" · ")[0] : "the AOR";
  switch (n.type) {
    case "Incursion":
    case "Threat Classified":
    case "Threat Updated":
    case "Radar":
    case "RF":
    case "Intel Linked":
      return `Threat detected in ${loc}`;
    case "Mission Dispatched":
      return `Activate C-UAS near ${loc} for threat`;
    case "Mission Aborted":
      return `C-UAS task aborted near ${loc}`;
    case "Coverage Gap":
      return `Coverage gap over ${loc}`;
    case "Frequency Conflict":
      return `Frequency conflict at ${loc}`;
    case "Deviation":
      return `Track deviation near ${loc}`;
    case "Outcome":
      return `Threat neutralised near ${loc}`;
    case "Situation Report":
      return `Situation report · ${loc}`;
    default:
      return `Alert in ${loc}`;
  }
}

/** Stacked label/value cell for the detail summary grid. */
function KvRow({ k, v }: { k: string; v: React.ReactNode }) {
  if (v == null || v === "") return null;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4, minWidth: 0 }}>
      <span style={{ fontSize: 12, color: "var(--muted-foreground)", fontFamily: FG }}>{k}</span>
      <span style={{ fontSize: 14, fontWeight: 500, color: "var(--foreground)", fontFamily: FG,
        overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{v}</span>
    </div>
  );
}

function formatTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }) + " IST";
}

function relativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

/* ── Notification map image placeholder ── */
function NotificationMapPlaceholder() {
  return (
    <div
      style={{
        width: "100%",
        aspectRatio: "16/9",
        borderRadius: "var(--radius-card)",
        border: "1px solid var(--border)",
        backgroundColor: "var(--secondary)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
        position: "relative",
      }}
    >
      {/* Grid pattern */}
      <div style={{
        position: "absolute", inset: 0, opacity: 0.15,
        backgroundImage: "linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px)",
        backgroundSize: "40px 40px",
      }} />
      {/* Center indicator */}
      <div style={{
        width: 80, height: 80, borderRadius: "50%",
        border: "2px solid var(--primary)", opacity: 0.3,
        display: "flex", alignItems: "center", justifyContent: "center",
      }}>
        <div style={{
          width: 40, height: 40, borderRadius: "50%",
          border: "2px solid var(--primary)", opacity: 0.5,
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <MapPin style={{ width: 16, height: 16, color: "var(--primary)" }} />
        </div>
      </div>
    </div>
  );
}

/* ── Action button (matches Figma: outline style) ── */
function ActionBtn({ label, variant = "outline", onClick }: { label: string; variant?: "outline" | "filled"; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      style={{
        height: 36,
        padding: "0 var(--space-4)",
        borderRadius: "var(--radius-button)",
        border: variant === "filled" ? "none" : "1px solid var(--border)",
        backgroundColor: variant === "filled" ? "var(--foreground)" : "var(--card)",
        color: variant === "filled" ? "var(--background)" : "var(--foreground)",
        fontSize: "var(--text-sm)",
        fontFamily: FG,
        fontWeight: 500,
        cursor: "pointer",
        whiteSpace: "nowrap",
      }}
    >
      {label}
    </button>
  );
}

export function NotificationsPage() {
  const { openDrawer } = useDrawer();
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState<"all" | "Task" | "Warning">("all");
  const [selectedId, setSelectedId] = useState<string | null>(notifications[0]?.id || null);
  const [acknowledgedIds, setAcknowledgedIds] = useState<Set<string>>(() =>
    new Set(notifications.filter(n => n.acknowledged).map(n => n.id))
  );
  const [archivedIds, setArchivedIds] = useState<Set<string>>(new Set());

  const sorted = useMemo(() => {
    let list = [...notifications].filter(n => !archivedIds.has(n.id));
    if (tab !== "all") list = list.filter(n => notifCategory(n) === tab);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(n =>
        simpleTitle(n).toLowerCase().includes(q) ||
        n.description.toLowerCase().includes(q) ||
        (n.location || "").toLowerCase().includes(q) ||
        (n.relatedMissionId || "").toLowerCase().includes(q) ||
        (n.relatedThreatId || "").toLowerCase().includes(q)
      );
    }
    list.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    return list;
  }, [search, archivedIds, tab]);

  const liveNotifs = useMemo(() => notifications.filter(n => !archivedIds.has(n.id)), [archivedIds]);
  const taskCount = liveNotifs.filter(n => notifCategory(n) === "Task").length;
  const warningCount = liveNotifs.filter(n => notifCategory(n) === "Warning").length;

  const unreadCount = sorted.filter(n => !acknowledgedIds.has(n.id)).length;
  const selected = sorted.find(n => n.id === selectedId) || sorted[0] || null;

  function handleAcknowledge(id: string) {
    setAcknowledgedIds(prev => new Set([...prev, id]));
    toast.success("Marked as read");
  }

  function handleArchive(id: string) {
    setArchivedIds(prev => new Set([...prev, id]));
    toast.success("Notification archived");
    // Select next item
    const idx = sorted.findIndex(n => n.id === id);
    const next = sorted[idx + 1] || sorted[idx - 1];
    setSelectedId(next?.id || null);
  }

  function handleInvestigate(notif: Notification) {
    if (notif.relatedMissionId) {
      openDrawer("mission-detail", notif.relatedMissionId);
    } else if (notif.relatedThreatId) {
      openDrawer("threat-detail", notif.relatedThreatId);
    }
  }

  return (
    <div className="flex flex-col h-full" style={{ fontFamily: FG }}>
      <PageHeader
        title="Notifications"
        subtitle="Alerts and general notifications"
        breadcrumbs={[{ label: "Dashboard", href: "/dashboard" }, { label: "Notifications" }]}
      />

      {/* Master-detail layout */}
      <div className="flex-1 flex" style={{ overflow: "hidden", borderTop: "1px solid var(--border)" }}>

        {/* ============================================================
            LEFT PANEL — Notification list
        ============================================================ */}
        <div
          style={{
            width: 400,
            flexShrink: 0,
            borderRight: "1px solid var(--border)",
            display: "flex",
            flexDirection: "column",
            backgroundColor: "var(--card)",
          }}
        >
          {/* Panel header — "All Notifications" + count badge (EDGE spec) */}
          <div style={{ padding: "20px 24px", display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 18, fontWeight: 600, lineHeight: "28px", color: "var(--foreground)" }}>All Notifications</span>
            <span style={{
              display: "inline-flex", alignItems: "center", gap: 4,
              padding: "2px 6px", borderRadius: 6,
              border: "1px solid var(--edge-gray-300)", backgroundColor: "var(--card)",
              boxShadow: "0 2px 2px rgba(112,120,143,0.16)",
              fontSize: 12, fontWeight: 500, color: "var(--edge-gray-700)",
              fontVariantNumeric: "tabular-nums",
            }}>
              <span style={{ width: 8, height: 8, borderRadius: "50%", backgroundColor: "#17B26A" }} />
              {sorted.length}
            </span>
          </div>
          {/* Search */}
          <div style={{ padding: "0 16px 12px" }}>
            <div style={{
              display: "flex", alignItems: "center", gap: 8,
              padding: "10px 14px", borderRadius: 8,
              border: "1px solid #EAECF0", backgroundColor: "#F9FAFB",
            }}>
              <Search size={20} color="#667085" style={{ flexShrink: 0 }} />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search"
                style={{ flex: 1, minWidth: 0, border: "none", outline: "none", background: "transparent",
                  fontFamily: FG, fontSize: 16, color: "var(--foreground)" }} />
            </div>
          </div>

          {/* List items — scrollable */}
          <div style={{ flex: 1, overflowY: "auto", borderTop: "1px solid var(--border)" }}>
            {sorted.length === 0 && (
              <div style={{
                textAlign: "center", padding: "var(--space-10)",
                color: "var(--muted-foreground)", fontSize: "var(--text-sm)",
              }}>
                No notifications match your search.
              </div>
            )}
            {sorted.map(notif => {
              const isSelected = selected?.id === notif.id;
              const isRead = acknowledgedIds.has(notif.id);
              return (
                <div
                  key={notif.id}
                  onClick={() => setSelectedId(notif.id)}
                  style={{
                    padding: "var(--space-3) var(--space-4)",
                    borderBottom: "1px solid var(--border)",
                    backgroundColor: isSelected ? "var(--secondary)" : "transparent",
                    cursor: "pointer",
                    transition: "background-color 120ms",
                    display: "flex",
                    gap: "var(--space-3)",
                    alignItems: "flex-start",
                  }}
                  onMouseEnter={e => { if (!isSelected) e.currentTarget.style.backgroundColor = "var(--muted)"; }}
                  onMouseLeave={e => { if (!isSelected) e.currentTarget.style.backgroundColor = "transparent"; }}
                >
                  {/* Featured icon — white box, 1px border, rounded-6 (EDGE spec) */}
                  <div style={{
                    width: 32, height: 32, borderRadius: 6,
                    backgroundColor: "var(--card)", border: "1px solid #EAECF0",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    flexShrink: 0, marginTop: 2,
                  }}>
                    {typeIcon(notif.type, 16)}
                  </div>

                  {/* Content */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{
                        fontSize: 14, fontWeight: 500, lineHeight: "20px",
                        color: "var(--edge-gray-700)", fontFamily: FG,
                        overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                      }}>
                        {simpleTitle(notif)}
                      </span>
                      <span style={{
                        fontSize: 12, fontWeight: 400, lineHeight: "18px", color: "var(--edge-gray-600)",
                        fontFamily: FG, whiteSpace: "nowrap", flexShrink: 0,
                      }}>
                        {formatTime(notif.timestamp)}
                      </span>
                    </div>
                    <div style={{
                      fontSize: 12, lineHeight: "18px", color: "var(--edge-gray-600)",
                      fontFamily: FG, marginTop: 4,
                      display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden",
                    }}>
                      {notif.description}
                    </div>

                    {/* CTA button inside list item — only for specific types */}
                    {notif.relatedMissionId && notif.type === "Coverage Gap" && (
                      <button
                        onClick={e => { e.stopPropagation(); openDrawer("mission-detail", notif.relatedMissionId!); }}
                        style={{
                          marginTop: "var(--space-2)",
                          height: 28, padding: "0 var(--space-3)",
                          borderRadius: "var(--radius-button)",
                          border: "none",
                          backgroundColor: "var(--foreground)",
                          color: "var(--background)",
                          fontSize: "var(--text-2xs)", fontFamily: FG, fontWeight: 600,
                          cursor: "pointer",
                        }}
                      >
                        Open Map View
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ============================================================
            RIGHT PANEL — Notification detail
        ============================================================ */}
        <div style={{ flex: 1, overflowY: "auto", backgroundColor: "var(--background)" }}>
          {selected ? (
            <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
              {/* Detail header */}
              <div style={{
                padding: "var(--space-4) var(--space-6)",
                borderBottom: "1px solid var(--border)",
                backgroundColor: "var(--card)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "var(--space-3)",
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)", flex: 1, minWidth: 0 }}>
                  <div style={{
                    width: 32, height: 32, borderRadius: 6,
                    backgroundColor: "var(--card)", border: "1px solid #EAECF0",
                    display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                  }}>
                    {typeIcon(selected.type)}
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div style={{
                      fontSize: 16, fontWeight: 600, fontFamily: FG,
                      color: "var(--foreground)", lineHeight: "24px",
                      overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                    }}>
                      {simpleTitle(selected)}
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 2, flexWrap: "wrap" }}>
                      <span style={{ fontSize: 12, color: "var(--edge-gray-600)", fontFamily: FG }}>
                        {formatDateTime(selected.timestamp)}
                      </span>
                      {selected.location && (
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 12, color: "var(--edge-gray-600)", fontFamily: FG }}>
                          <MapPin style={{ width: 12, height: 12 }} /> {selected.location}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div style={{ display: "flex", gap: "var(--space-2)", flexShrink: 0 }}>
                  <ActionBtn label="Archive" onClick={() => handleArchive(selected.id)} />
                  {!acknowledgedIds.has(selected.id) ? (
                    <ActionBtn label="Mark as read" variant="filled" onClick={() => handleAcknowledge(selected.id)} />
                  ) : (
                    <span style={{
                      display: "inline-flex", alignItems: "center", gap: 4,
                      height: 36, padding: "0 var(--space-3)",
                      fontSize: "var(--text-xs)", fontFamily: FG, color: "var(--chart-green)", fontWeight: 500,
                    }}>
                      <Check style={{ width: 14, height: 14 }} /> Read
                    </span>
                  )}
                </div>
              </div>

              {/* Detail body */}
              <div style={{ flex: 1, overflowY: "auto", padding: "var(--space-6)" }}>
                <div style={{ maxWidth: 720, display: "flex", flexDirection: "column", gap: "var(--space-5)" }}>

                  {/* Details — one crisp key/value summary (Threat ID, Mission, etc.) */}
                  <div style={{
                    padding: 16, border: "1px solid var(--border)",
                    borderRadius: "var(--radius-card)", backgroundColor: "var(--card)",
                  }}>
                    <div style={{ fontSize: 12, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.4,
                      color: "var(--muted-foreground)", marginBottom: 14 }}>Details</div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", rowGap: 14, columnGap: 16 }}>
                      <KvRow k="Severity" v={<StatusBadge label={selected.severity} color={severityColor(selected.severity)} />} />
                      {selected.relatedThreatId && <KvRow k="Threat ID" v={selected.relatedThreatId} />}
                      {(selected.relatedMissionId || selected.missionIdLabel) && (
                        <KvRow k="Mission ID" v={selected.relatedMissionId || selected.missionIdLabel} />
                      )}
                      {selected.location && <KvRow k="Location" v={selected.location} />}
                      <KvRow k="Reported" v={formatDateTime(selected.timestamp)} />
                      {(selected.plannedStart || selected.plannedEnd) && (
                        <KvRow k="Planned window"
                          v={`${selected.plannedStart ? formatTime(selected.plannedStart) : "—"} – ${selected.plannedEnd ? formatTime(selected.plannedEnd) : "—"}`} />
                      )}
                    </div>
                  </div>

                  {/* Description */}
                  <div style={{
                    padding: "var(--space-4)",
                    border: "1px solid var(--border)",
                    borderRadius: "var(--radius-card)",
                    backgroundColor: "var(--card)",
                  }}>
                    <p style={{
                      fontSize: "var(--text-sm)", fontFamily: FG, color: "var(--foreground)",
                      lineHeight: "22px", margin: 0,
                    }}>
                      {selected.description}
                    </p>
                  </div>

                  {/* Map / visual placeholder */}
                  <NotificationMapPlaceholder />
                </div>
              </div>

              {/* Detail footer — action buttons */}
              {(selected.relatedMissionId || selected.relatedThreatId) && (
                <div style={{
                  padding: "var(--space-4) var(--space-6)",
                  borderTop: "1px solid var(--border)",
                  backgroundColor: "var(--card)",
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: "var(--space-3)",
                }}>
                  <ActionBtn label="Cancel" onClick={() => setSelectedId(null)} />
                  <ActionBtn label="Investigate" variant="filled" onClick={() => handleInvestigate(selected)} />
                </div>
              )}
            </div>
          ) : (
            /* Empty state — no notification selected */
            <div style={{
              display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
              height: "100%", gap: "var(--space-3)", color: "var(--muted-foreground)",
            }}>
              <Bell style={{ width: 32, height: 32, opacity: 0.3 }} />
              <span style={{ fontSize: "var(--text-sm)", fontFamily: FG }}>Select a notification to view details</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

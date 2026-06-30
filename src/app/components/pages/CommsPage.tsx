import React from "react";
import { Mic, MicOff, AlertTriangle, PhoneCall, Clock, Users, Volume2, Radio } from "lucide-react";
import { commsSessions, onlineOperators, activeTheatre } from "../../data/mock-data";
import { PageHeader } from "../shared/PageHeader";
import { StatusBadge } from "../shared/StatusBadge";
import { EdgeTable, TextCell, MonoCell, BadgeListCell, type EdgeColumn } from "../shared/EdgeTable";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { useDrawer } from "../drawers/DrawerContext";
import type { BadgeColorFamily } from "../shared/StatusBadge";

type CommsSession = typeof commsSessions[0];

const FG = "'Figtree', sans-serif";

function channelStateColor(state: string): BadgeColorFamily {
  switch (state) { case "Active": return "success"; case "On Hold": return "warning"; default: return "gray"; }
}
function roleColor(role: string): BadgeColorFamily {
  switch (role) { case "C-UAS": return "indigo"; case "Drone": return "cyan"; case "Command": return "info"; default: return "gray"; }
}

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  if (m >= 60) return `${Math.floor(m / 60)}h ${m % 60}m`;
  return `${m}m ${seconds % 60}s`;
}
function formatDateTime(iso: string): string {
  const d = new Date(iso);
  return `${d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })} · ${d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}`;
}

/* ── Animated audio bars ── */
function AudioBars() {
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 4, height: 16 }}>
      {[0.3, 0.6, 0.2, 0.5, 0.4].map((delay, i) => (
        <div key={i} style={{
          width: 3, backgroundColor: "var(--primary)", borderRadius: 1,
          animation: `audioPulse 0.8s ease-in-out ${delay}s infinite alternate`,
        }} />
      ))}
      <style>{`@keyframes audioPulse { from { height: 4px; opacity: 0.4; } to { height: 14px; opacity: 1; } }`}</style>
    </div>
  );
}

/* ── Stat card ── */
function StatCard({ icon, label, value, accent }: { icon: React.ReactNode; label: string; value: string | number; accent?: string }) {
  return (
    <div style={{ flex: "1 1 0", padding: "var(--space-5)", border: "1px solid var(--border)", borderRadius: 2, backgroundColor: "var(--card)", display: "flex", alignItems: "center", gap: "var(--space-4)", boxShadow: "var(--elevation-card)", transition: "box-shadow 200ms ease, transform 200ms ease" }}
      onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.boxShadow = "var(--elevation-card-hover)"; (e.currentTarget as HTMLDivElement).style.transform = "translateY(-1px)"; }}
      onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.boxShadow = "var(--elevation-card)"; (e.currentTarget as HTMLDivElement).style.transform = ""; }}
    >
      <div style={{ width: 40, height: 40, borderRadius: 2, backgroundColor: accent || "var(--secondary)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, border: "1px solid var(--card-inset-border)" }}>{icon}</div>
      <div>
        <div style={{ fontSize: "var(--text-2xl)", fontWeight: 700, color: "var(--foreground)", fontFamily: FG, lineHeight: 1.1, letterSpacing: "-0.03em" }}>{value}</div>
        <div style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", fontFamily: FG, marginTop: 4, fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.04em" }}>{label}</div>
      </div>
    </div>
  );
}

export function CommsPage() {
  const { openDrawer } = useDrawer();
  const [searchQuery, setSearchQuery] = React.useState("");

  const matchesQuery = (s: CommsSession): boolean => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return s.session_id.toLowerCase().includes(q)
      || s.mission_id.toLowerCase().includes(q)
      || s.participants.some((p) => p.name.toLowerCase().includes(q) || p.role.toLowerCase().includes(q));
  };

  const liveChannels = commsSessions.filter((s) => s.state !== "Ended" && matchesQuery(s));
  const recentSessions = commsSessions.filter((s) => s.state === "Ended" && matchesQuery(s));
  const onlineCount = onlineOperators.filter((o) => o.status !== "Offline").length;
  const totalInterrupts = commsSessions.reduce((s, c) => s + c.priority_interrupts, 0);

  return (
    <div className="flex flex-col h-full" style={{ fontFamily: FG }}>
      <PageHeader
        breadcrumbs={[{ label: "Comms", href: "/comms" }, { label: `Atmos — ${activeTheatre.theatre_name.split("—")[0].trim()}` }]}
        title="Communications"
        subtitle={`Monitor and manage live voice channels across all active missions.`}
        showAvatar={false}
        search={{
          value: searchQuery, onChange: setSearchQuery,
          placeholder: "Search channels & sessions by mission, session id, or participant…",
        }}
      />

      <div className="flex-1 overflow-y-auto" style={{ padding: "var(--space-5) var(--space-6)" }}>
        {/* KPI Stats */}
        <div style={{ display: "flex", gap: "var(--space-4)", marginBottom: "var(--space-5)" }}>
          <StatCard icon={<Radio style={{ width: 18, height: 18, color: "var(--primary)" }} />} label="Active Channels" value={liveChannels.length} />
          <StatCard icon={<Users style={{ width: 18, height: 18, color: "var(--chart-green)" }} />} label="Operators Online" value={onlineCount} accent="rgba(34,197,94,0.08)" />
          <StatCard icon={<AlertTriangle style={{ width: 18, height: 18, color: "var(--chart-amber)" }} />} label="Priority Interrupts" value={totalInterrupts} accent="rgba(245,158,11,0.08)" />
        </div>

        <div style={{ display: "flex", gap: "var(--space-5)" }}>
          {/* Main content */}
          <div style={{ flex: "1 1 0", display: "flex", flexDirection: "column", gap: "var(--space-5)", minWidth: 0 }}>
            {/* Live Channels */}
            <div>
              <h3 style={{ fontSize: "var(--text-sm)", fontWeight: 700, color: "var(--foreground)", fontFamily: FG, marginBottom: "var(--space-3)", letterSpacing: "-0.01em" }}>Live Channels</h3>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))", gap: "var(--space-4)" }}>
                {liveChannels.map((ch) => (
                  <Card key={ch.session_id} onClick={() => openDrawer("comms-detail", ch.session_id)} style={{ boxShadow: "var(--elevation-card)", borderRadius: 2, cursor: "pointer", overflow: "hidden", transition: "box-shadow 200ms ease, transform 200ms ease" }}
                    onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.boxShadow = "var(--elevation-card-hover)"; (e.currentTarget as HTMLDivElement).style.transform = "translateY(-1px)"; }}
                    onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.boxShadow = "var(--elevation-card)"; (e.currentTarget as HTMLDivElement).style.transform = ""; }}
                  >
                    <CardHeader style={{ padding: "var(--space-3) var(--space-4)", borderBottom: "1px solid var(--card-header-border)", backgroundColor: "var(--card-header-bg)" }}>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
                          <CardTitle style={{ fontSize: "var(--text-sm)", fontWeight: 700, fontFamily: FG, letterSpacing: "-0.01em" }}>{ch.mission_id}</CardTitle>
                          <StatusBadge label={ch.state} color={channelStateColor(ch.state)} />
                        </div>
                        <AudioBars />
                      </div>
                    </CardHeader>
                    <CardContent style={{ padding: "0 var(--space-4) var(--space-4) var(--space-4)" }}>
                      <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-2)" }}>
                          {ch.participants.map((p, i) => (
                            <div key={i} style={{ display: "flex", alignItems: "center", gap: 4, padding: "4px 8px", backgroundColor: "var(--secondary)", borderRadius: "var(--radius)", fontSize: "var(--text-2xs)", fontFamily: FG }}>
                              {p.muted ? <MicOff style={{ width: 10, height: 10, color: "var(--destructive)" }} /> : p.speaking ? <Volume2 style={{ width: 10, height: 10, color: "var(--primary)" }} /> : <Mic style={{ width: 10, height: 10, color: "var(--muted-foreground)" }} />}
                              <span style={{ color: "var(--foreground)" }}>{p.name}</span>
                              <StatusBadge label={p.role} color={roleColor(p.role)} />
                            </div>
                          ))}
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: "var(--space-4)", fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", fontFamily: FG }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 4 }}><Users style={{ width: 12, height: 12 }} /><span>{ch.participants.length}</span></div>
                          <div style={{ display: "flex", alignItems: "center", gap: 4 }}><Clock style={{ width: 12, height: 12 }} /><span>{formatDuration(ch.duration_s)}</span></div>
                          {ch.priority_interrupts > 0 && <div style={{ display: "flex", alignItems: "center", gap: 4, color: "var(--chart-amber)" }}><AlertTriangle style={{ width: 12, height: 12 }} /><span>{ch.priority_interrupts}</span></div>}
                        </div>
                        <div style={{ display: "flex", gap: "var(--space-2)" }} onClick={(e) => e.stopPropagation()}>
                          <button style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: "var(--space-2)", height: 32, backgroundColor: "var(--foreground)", color: "var(--background)", border: "none", borderRadius: "var(--radius-button)", fontSize: "var(--text-xs)", fontFamily: FG, fontWeight: 600, cursor: "pointer" }}><PhoneCall style={{ width: 14, height: 14 }} /> Join</button>
                          <button style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "var(--space-2)", height: 32, padding: "0 var(--space-3)", backgroundColor: "var(--card)", color: "var(--muted-foreground)", border: "1px solid var(--border)", borderRadius: "var(--radius-button)", fontSize: "var(--text-xs)", fontFamily: FG, fontWeight: 500, cursor: "pointer" }}><MicOff style={{ width: 14, height: 14 }} /> Mute All</button>
                          <button style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "var(--space-2)", height: 32, padding: "0 var(--space-3)", backgroundColor: "var(--card)", color: "var(--destructive)", border: "1px solid var(--destructive)", borderRadius: "var(--radius-button)", fontSize: "var(--text-xs)", fontFamily: FG, fontWeight: 500, cursor: "pointer" }}><AlertTriangle style={{ width: 14, height: 14 }} /> Priority</button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            {/* Recent Sessions */}
            <div>
              <h3 style={{ fontSize: "var(--text-sm)", fontWeight: 600, color: "var(--foreground)", fontFamily: FG, marginBottom: "var(--space-3)", letterSpacing: "-0.01em" }}>Recent Sessions</h3>
              <EdgeTable<CommsSession>
                columns={RECENT_SESSION_COLUMNS}
                rows={recentSessions}
                rowKey={(s) => s.session_id}
                onRowClick={(s) => openDrawer("comms-detail", s.session_id)}
                emptyState="No recent sessions."
              />
            </div>
          </div>

          {/* Right panel — Operators */}
          <div style={{ width: 260, flexShrink: 0 }}>
            <div style={{ border: "1px solid var(--border)", borderRadius: "var(--radius-card)", backgroundColor: "var(--card)", overflow: "hidden", position: "sticky", top: "var(--space-5)", boxShadow: "var(--elevation-xs)" }}>
              <div style={{ padding: "var(--space-3) var(--space-4)", borderBottom: "1px solid var(--border)", backgroundColor: "var(--secondary)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span style={{ fontSize: "var(--text-xs)", fontWeight: 600, color: "var(--foreground)", fontFamily: FG }}>Operators ({onlineCount} online)</span>
                <button style={{ fontSize: "var(--text-2xs)", color: "var(--destructive)", background: "none", border: "none", cursor: "pointer", fontFamily: FG, fontWeight: 500 }}>Mute All</button>
              </div>
              <div style={{ padding: "var(--space-2)" }}>
                {onlineOperators.map((op) => (
                  <div key={op.id} style={{ display: "flex", alignItems: "center", gap: "var(--space-2)", padding: "var(--space-2) var(--space-3)", borderRadius: "var(--radius)", cursor: "pointer", transition: "background-color 150ms" }}
                    onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = "var(--secondary)"; }}
                    onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = "transparent"; }}
                  >
                    <div style={{ width: 8, height: 8, borderRadius: "50%", backgroundColor: op.status === "Online" ? "var(--chart-green)" : op.status === "Busy" ? "var(--chart-amber)" : "var(--muted-foreground)", flexShrink: 0 }} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: "var(--text-xs)", fontFamily: FG, color: "var(--foreground)", fontWeight: 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{op.id} {op.name}</div>
                      <div style={{ display: "flex", alignItems: "center", gap: 4, marginTop: 4 }}>
                        <StatusBadge label={op.role} color={roleColor(op.role)} />
                        {op.active_channel && <span style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", fontFamily: FG }}>{op.active_channel}</span>}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const RECENT_SESSION_COLUMNS: EdgeColumn<CommsSession>[] = [
  { id: "session", header: "Session", cell: (s) => <MonoCell id={s.session_id} /> },
  { id: "mission", header: "Mission", cell: (s) => <TextCell primary={s.mission_id} /> },
  { id: "time", header: "Time", cell: (s) => <TextCell primary={formatDateTime(s.start_time)} /> },
  { id: "duration", header: "Duration", cell: (s) => <TextCell primary={formatDuration(s.duration_s)} /> },
  { id: "participants", header: "Participants", cell: (s) => <TextCell primary={s.participants.length} /> },
  {
    id: "transcript", header: "Transcript",
    filterable: true, filterAccessor: (s) => s.transcript_available ? "Available" : "—",
    cell: (s) => <BadgeListCell items={[s.transcript_available
      ? { label: "Available", family: "success" }
      : { label: "—", family: "gray" }]} />,
  },
  {
    id: "interrupts", header: "Interrupts",
    cell: (s) => s.priority_interrupts > 0
      ? <span style={{ color: "var(--chart-amber)", fontWeight: 600 }}>{s.priority_interrupts}</span>
      : <TextCell primary="—" />,
  },
];

/**
 * CommsDetailDrawer — Detail view for live (CC-COM-02) and ended (CC-COM-03) comms sessions.
 *
 * Live sessions: Overview | Participants | Transcript | Events
 * Ended sessions: Summary | Transcript | Analytics
 */

import React, { useState } from "react";
import {
  Radio, Users, Clock, Mic, MicOff, Volume2, AlertTriangle,
  PhoneCall, Play, Download, MessageSquare, Activity,
  BarChart3, Target, FileText, Wifi, WifiOff, Phone,
} from "lucide-react";
import { toast } from "sonner";
import { SidePanel } from "./SidePanel";
import { useDrawer } from "./DrawerContext";
import {
  commsSessions, commsTranscripts, commsEvents, commsAnalytics,
  type CommsTranscriptLine, type CommsEvent, type CommsAnalytics,
} from "../../data/mock-data";
import {
  PanelTabBar, SectionHeader, ContentCard, SubSectionLabel,
  KVField, KVRow, PersonnelCard, EntityLinkCard, Divider,
} from "./panel-primitives";

const FG = "'Figtree', sans-serif";

/* ── Helpers ─────────────────────────────────────── */

function formatDuration(s: number) {
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${sec}s`;
  return `${sec}s`;
}

function formatDateTime(iso: string) {
  const d = new Date(iso);
  const day = d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  const time = d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false });
  return `${day} · ${time}`;
}

function formatTimeOnly(iso: string) {
  return new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
}

function roleColor(role: string) {
  switch (role) {
    case "C-UAS": return "var(--chart-indigo)";
    case "Drone": return "var(--chart-cyan, #06b6d4)";
    case "Command": return "var(--chart-amber)";
    case "Observer": return "var(--muted-foreground)";
    default: return "var(--muted-foreground)";
  }
}

function roleBadgeBg(role: string) {
  switch (role) {
    case "C-UAS": return "var(--badge-indigo-bg)";
    case "Drone": return "var(--badge-info-bg, rgba(6,182,212,0.08))";
    case "Command": return "var(--badge-warning-bg)";
    default: return "var(--secondary)";
  }
}

function connColor(q?: string) {
  switch (q) {
    case "good": return "var(--chart-green)";
    case "fair": return "var(--chart-amber)";
    case "poor": return "var(--chart-red)";
    default: return "var(--muted-foreground)";
  }
}

function eventColor(type: string) {
  switch (type) {
    case "ptt_press": case "ptt_release": return "var(--chart-indigo)";
    case "mute": case "unmute": return "var(--muted-foreground)";
    case "priority_interrupt": return "var(--chart-red)";
    case "join": case "channel_open": return "var(--chart-green)";
    case "leave": return "var(--chart-amber)";
    default: return "var(--muted-foreground)";
  }
}

function eventLabel(type: string) {
  switch (type) {
    case "ptt_press": return "PTT pressed";
    case "ptt_release": return "PTT released";
    case "mute": return "Muted";
    case "unmute": return "Unmuted";
    case "priority_interrupt": return "Priority interrupt";
    case "join": return "Joined channel";
    case "leave": return "Left channel";
    case "channel_open": return "Opened channel";
    default: return type;
  }
}

/* ── Tab types ──────────────────────────────────── */

type LiveTab = "overview" | "participants" | "transcript" | "events";
type HistoryTab = "summary" | "transcript" | "analytics";

const LIVE_TABS = [
  { key: "overview" as const, label: "Overview" },
  { key: "participants" as const, label: "Participants" },
  { key: "transcript" as const, label: "Transcript" },
  { key: "events" as const, label: "Events" },
];

const HISTORY_TABS = [
  { key: "summary" as const, label: "Summary" },
  { key: "transcript" as const, label: "Transcript" },
  { key: "analytics" as const, label: "Analytics" },
];

/* ================================================================== */
/*  MAIN DRAWER                                                        */
/* ================================================================== */

export function CommsDetailDrawer() {
  const { drawer, openDrawer } = useDrawer();
  const [liveTab, setLiveTab] = useState<LiveTab>("overview");
  const [historyTab, setHistoryTab] = useState<HistoryTab>("summary");

  const session = commsSessions.find((s) => s.session_id === drawer.entityId);
  if (!session) {
    return (
      <SidePanel title="Session Detail" empty emptyMessage="Session not found." footer={null}>
        <div />
      </SidePanel>
    );
  }

  const isLive = session.state !== "Ended";
  const transcript = commsTranscripts[session.session_id] || [];
  const events = commsEvents[session.session_id] || [];
  const analytics = commsAnalytics[session.session_id];

  const stateColor = session.state === "Active" ? "var(--chart-green)" : session.state === "On Hold" ? "var(--chart-amber)" : "var(--muted-foreground)";
  const stateBg = session.state === "Active" ? "var(--badge-success-bg)" : session.state === "On Hold" ? "var(--badge-warning-bg)" : "var(--secondary)";

  /* ── Footer ─ */
  const footer = isLive ? (
    <div className="flex items-center" style={{ gap: "var(--space-2)" }}>
      <button onClick={() => toast.success("Joined channel", { description: `Connected to ${session.mission_id} comms.` })} style={btnPrimary}><PhoneCall style={{ width: 14, height: 14 }} /> Join</button>
      <button onClick={() => toast.info("All participants muted", { description: `Muted ${session.participants.length} participants.` })} style={btnOutline}><MicOff style={{ width: 14, height: 14 }} /> Mute All</button>
      <div style={{ flex: 1 }} />
      <button onClick={() => toast.warning("Priority interrupt sent", { description: `Interrupt broadcast on ${session.mission_id}.` })} style={btnDanger}><AlertTriangle style={{ width: 14, height: 14 }} /> Priority</button>
    </div>
  ) : (
    <div className="flex items-center" style={{ gap: "var(--space-2)" }}>
      <button onClick={() => toast.success("Transcript downloaded", { description: `${session.mission_id} transcript saved.` })} style={btnOutline}><Download style={{ width: 14, height: 14 }} /> Transcript</button>
      <div style={{ flex: 1 }} />
      <button onClick={() => toast.success("PDF exported", { description: `${session.mission_id} session report exported.` })} style={btnPrimary}><FileText style={{ width: 14, height: 14 }} /> Export PDF</button>
    </div>
  );

  /* ── Tab bar ─ */
  const tabBar = isLive ? (
    <PanelTabBar tabs={LIVE_TABS.map((t) => ({ key: t.key, label: t.label }))} active={liveTab} onSelect={(k: string) => setLiveTab(k as LiveTab)} />
  ) : (
    <PanelTabBar tabs={HISTORY_TABS.map((t) => ({ key: t.key, label: t.label }))} active={historyTab} onSelect={(k: string) => setHistoryTab(k as HistoryTab)} />
  );

  return (
    <SidePanel
      title={session.session_id}
      subtitle={`${session.mission_id} · ${session.channel_type}`}
      statusBadge={{ label: session.state, color: stateColor, bgColor: stateBg }}
      timestamp={isLive ? `Started ${formatDateTime(session.start_time)}` : `${formatDateTime(session.start_time)} — ${formatDateTime(session.end_time!)}`}
      tabBar={tabBar}
      footer={footer}
    >
      {isLive && liveTab === "overview" && <LiveOverview session={session} />}
      {isLive && liveTab === "participants" && <LiveParticipants session={session} />}
      {isLive && liveTab === "transcript" && <TranscriptView lines={transcript} />}
      {isLive && liveTab === "events" && <EventTimeline events={events} />}
      {!isLive && historyTab === "summary" && <HistorySummary session={session} openDrawer={openDrawer} />}
      {!isLive && historyTab === "transcript" && <HistoryTranscript session={session} lines={transcript} />}
      {!isLive && historyTab === "analytics" && <AnalyticsView session={session} analytics={analytics} />}
    </SidePanel>
  );
}

/* ================================================================== */
/*  LIVE OVERVIEW                                                      */
/* ================================================================== */

function LiveOverview({ session }: { session: typeof commsSessions[0] }) {
  const speaking = session.participants.find((p) => p.speaking);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-6)" }}>
      <SectionHeader icon={Radio} label="Channel Details" />
      <ContentCard>
        <SubSectionLabel title="Session Info" />
        <KVRow>
          <KVField label="Session ID" value={session.session_id} />
          <KVField label="Mission" value={session.mission_id} />
          <KVField label="Channel Type" value={session.channel_type} />
        </KVRow>
        <KVRow>
          <KVField label="State" value={session.state} valueColor={session.state === "Active" ? "var(--chart-green)" : "var(--chart-amber)"} />
          <KVField label="Duration" value={formatDuration(session.duration_s)} />
          <KVField label="Start Time" value={formatDateTime(session.start_time)} />
        </KVRow>
        <KVRow noBorder>
          <KVField label="Participants" value={String(session.participants.length)} />
          <KVField label="Interrupts" value={String(session.priority_interrupts)} valueColor={session.priority_interrupts > 0 ? "var(--chart-amber)" : undefined} />
          <KVField label="Transcript" value={session.transcript_available ? "Live" : "Unavailable"} valueColor={session.transcript_available ? "var(--chart-green)" : undefined} />
        </KVRow>
      </ContentCard>

      <SectionHeader icon={Volume2} label="Audio Status" />
      <ContentCard>
        <div className="flex items-center" style={{ gap: "var(--space-3)", padding: "var(--space-2) 0" }}>
          {speaking ? (
            <>
              <span style={{ width: 8, height: 8, borderRadius: "50%", backgroundColor: "var(--chart-green)", animation: "pulse 1.5s infinite" }} />
              <span style={{ fontSize: "var(--text-sm)", fontWeight: 500, color: "var(--foreground)", fontFamily: FG }}>
                {speaking.name} transmitting
              </span>
              <span style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", fontFamily: FG }}>
                ({speaking.callsign || speaking.role})
              </span>
            </>
          ) : (
            <>
              <span style={{ width: 8, height: 8, borderRadius: "50%", backgroundColor: "var(--muted-foreground)" }} />
              <span style={{ fontSize: "var(--text-sm)", color: "var(--muted-foreground)", fontFamily: FG }}>Channel idle — no active transmission</span>
            </>
          )}
        </div>
      </ContentCard>
    </div>
  );
}

/* ================================================================== */
/*  LIVE PARTICIPANTS                                                   */
/* ================================================================== */

function LiveParticipants({ session }: { session: typeof commsSessions[0] }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-6)" }}>
      <SectionHeader icon={Users} label={`Participants (${session.participants.length})`} />
      <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
        {session.participants.map((p) => {
          const micIcon = p.muted
            ? <MicOff style={{ width: 14, height: 14, color: "var(--chart-red)" }} />
            : p.speaking
              ? <Volume2 style={{ width: 14, height: 14, color: "var(--chart-green)" }} />
              : <Mic style={{ width: 14, height: 14, color: "var(--muted-foreground)" }} />;
          const micLabel = p.muted ? "Muted" : p.speaking ? "Speaking" : "Listening";

          return (
            <ContentCard key={p.name}>
              <div className="flex items-center" style={{ gap: "var(--space-3)" }}>
                {/* Avatar */}
                <div style={{
                  width: 36, height: 36, borderRadius: "50%",
                  backgroundColor: roleBadgeBg(p.role),
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: "var(--text-xs)", fontWeight: 600, color: roleColor(p.role), fontFamily: FG,
                  flexShrink: 0,
                }}>
                  {p.name.split(" ").pop()?.charAt(0) || "?"}
                </div>

                {/* Info */}
                <div className="flex flex-col flex-1" style={{ minWidth: 0 }}>
                  <div className="flex items-center" style={{ gap: "var(--space-2)" }}>
                    <span style={{ fontSize: "var(--text-sm)", fontWeight: 500, color: "var(--foreground)", fontFamily: FG }}>{p.name}</span>
                    <span style={{
                      fontSize: 12, fontWeight: 600, fontFamily: FG, textTransform: "uppercase" as const, letterSpacing: "0.04em",
                      padding: "0px 8px", borderRadius: "var(--radius)",
                      color: roleColor(p.role), backgroundColor: roleBadgeBg(p.role),
                    }}>
                      {p.role}
                    </span>
                  </div>
                  {p.callsign && (
                    <span style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", fontFamily: FG }}>{p.callsign}</span>
                  )}
                </div>

                {/* Mic status */}
                <div className="flex items-center" style={{ gap: "var(--space-2)", flexShrink: 0 }}>
                  {micIcon}
                  <span style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", fontFamily: FG }}>{micLabel}</span>
                </div>

                {/* Connection */}
                <div className="flex items-center" style={{ gap: 4, flexShrink: 0 }}>
                  {p.connection_quality === "poor"
                    ? <WifiOff style={{ width: 12, height: 12, color: connColor(p.connection_quality) }} />
                    : <Wifi style={{ width: 12, height: 12, color: connColor(p.connection_quality) }} />
                  }
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center" style={{ gap: "var(--space-2)", paddingTop: "var(--space-2)", paddingLeft: 48 }}>
                <button style={btnGhost}>{p.muted ? "Unmute" : "Mute"}</button>
                <button style={btnGhost}><Phone style={{ width: 10, height: 10 }} /> Private 1:1</button>
              </div>
            </ContentCard>
          );
        })}
      </div>
    </div>
  );
}

/* ================================================================== */
/*  TRANSCRIPT VIEW (shared by live + history)                         */
/* ================================================================== */

function TranscriptView({ lines }: { lines: CommsTranscriptLine[] }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-6)" }}>
      <SectionHeader icon={MessageSquare} label="Transcript" />
      <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-1)" }}>
        {lines.length === 0 ? (
          <div style={{ padding: "var(--space-8)", textAlign: "center" }}>
            <span style={{ fontSize: "var(--text-sm)", color: "var(--muted-foreground)", fontFamily: FG }}>No transcript available.</span>
          </div>
        ) : (
          lines.map((line, i) => (
            <div
              key={i}
              style={{
                display: "flex", gap: "var(--space-3)",
                padding: "var(--space-2) var(--space-3)",
                borderRadius: "var(--radius)",
                backgroundColor: line.is_priority ? "color-mix(in srgb, var(--chart-amber) 8%, transparent)" : "transparent",
                borderLeft: `3px solid ${roleColor(line.role)}`,
              }}
            >
              <span style={{
                fontSize: 12, fontFamily: "monospace", color: "var(--muted-foreground)",
                whiteSpace: "nowrap", paddingTop: 4, fontVariantNumeric: "tabular-nums", width: 56, flexShrink: 0,
              }}>
                {formatTimeOnly(line.timestamp)}
              </span>
              <div className="flex flex-col" style={{ minWidth: 0, flex: 1 }}>
                <div className="flex items-center" style={{ gap: "var(--space-2)" }}>
                  {line.is_priority && <AlertTriangle style={{ width: 10, height: 10, color: "var(--chart-amber)" }} />}
                  <span style={{ fontSize: "var(--text-xs)", fontWeight: 600, color: roleColor(line.role), fontFamily: FG }}>
                    {line.speaker}
                  </span>
                </div>
                <span style={{ fontSize: "var(--text-sm)", color: "var(--foreground)", fontFamily: FG, lineHeight: "18px" }}>
                  {line.text}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

/* ================================================================== */
/*  EVENT TIMELINE                                                     */
/* ================================================================== */

function EventTimeline({ events }: { events: CommsEvent[] }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-6)" }}>
      <SectionHeader icon={Activity} label="Event Timeline" />
      <div style={{ display: "flex", flexDirection: "column" }}>
        {events.map((evt, i) => {
          const isFirst = i === 0;
          const c = eventColor(evt.event_type);
          return (
            <div key={i} className="flex" style={{ gap: "var(--space-3)" }}>
              {/* Dot + line */}
              <div className="flex flex-col items-center" style={{ width: 16, flexShrink: 0 }}>
                <div style={{ width: 9, height: 9, borderRadius: "50%", backgroundColor: isFirst ? c : "var(--border)", marginTop: 8, flexShrink: 0, border: isFirst ? `2px solid color-mix(in srgb, ${c} 25%, transparent)` : "none", boxSizing: "content-box" as const }} />
                {i < events.length - 1 && <div style={{ width: 1, flex: 1, backgroundColor: "var(--border)", minHeight: 24 }} />}
              </div>

              {/* Content */}
              <div className="flex flex-col" style={{ paddingBottom: "var(--space-4)", flex: 1 }}>
                <div style={{ fontSize: "var(--text-sm)", fontWeight: 600, color: "var(--foreground)", fontFamily: FG, lineHeight: "20px" }}>
                  {evt.actor}
                </div>
                <div style={{ fontSize: "var(--text-xs)", color: "var(--muted-foreground)", fontFamily: FG, marginTop: 4, lineHeight: "18px" }}>
                  {eventLabel(evt.event_type)}{evt.detail ? ` · ${evt.detail}` : ""}
                </div>
                <div style={{ fontSize: "var(--text-xs)", fontFamily: "monospace", color: "var(--muted-foreground)", marginTop: 4, fontVariantNumeric: "tabular-nums", lineHeight: "18px" }}>
                  {formatTimeOnly(evt.timestamp)}
                </div>
              </div>
            </div>
          );
        })}
        {events.length === 0 && (
          <div style={{ padding: "var(--space-8)", textAlign: "center" }}>
            <span style={{ fontSize: "var(--text-sm)", color: "var(--muted-foreground)", fontFamily: FG }}>No events recorded.</span>
          </div>
        )}
      </div>
    </div>
  );
}

/* ================================================================== */
/*  HISTORY SUMMARY                                                    */
/* ================================================================== */

function HistorySummary({ session, openDrawer }: { session: typeof commsSessions[0]; openDrawer: (type: any, id: string) => void }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-6)" }}>
      <SectionHeader icon={FileText} label="Session Summary" />
      <ContentCard>
        <SubSectionLabel title="Session Details" />
        <KVRow>
          <KVField label="Session ID" value={session.session_id} />
          <KVField label="Mission" value={session.mission_id} />
          <KVField label="Channel Type" value={session.channel_type} />
        </KVRow>
        <KVRow>
          <KVField label="Duration" value={formatDuration(session.duration_s)} />
          <KVField label="Start Time" value={formatDateTime(session.start_time)} />
          <KVField label="End Time" value={session.end_time ? formatDateTime(session.end_time) : "—"} />
        </KVRow>
        <KVRow noBorder>
          <KVField label="Participants" value={String(session.participants.length)} />
          <KVField label="Interrupts" value={String(session.priority_interrupts)} valueColor={session.priority_interrupts > 0 ? "var(--chart-amber)" : undefined} />
          <KVField label="Transcript" value={session.transcript_available ? "Available" : "Unavailable"} valueColor={session.transcript_available ? "var(--chart-green)" : undefined} />
        </KVRow>
      </ContentCard>

      <SectionHeader icon={Users} label={`Participants (${session.participants.length})`} />
      <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
        {session.participants.map((p) => (
          <PersonnelCard
            key={p.name}
            name={p.name}
            role={p.role}
            callsign={p.callsign || "—"}
            statusLabel="Participated"
            statusColor="var(--muted-foreground)"
          />
        ))}
      </div>

      <SectionHeader icon={Target} label="Linked Entities" />
      <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
        <EntityLinkCard
          icon={Target}
          title={session.mission_id}
          subtitle="View mission details"
          onClick={() => openDrawer("mission-detail", session.mission_id)}
        />
      </div>
    </div>
  );
}

/* ================================================================== */
/*  HISTORY TRANSCRIPT (with audio playback mock)                      */
/* ================================================================== */

function HistoryTranscript({ session, lines }: { session: typeof commsSessions[0]; lines: CommsTranscriptLine[] }) {
  const [playing, setPlaying] = useState(false);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-6)" }}>
      {/* Audio playback mock */}
      {session.transcript_available && (
        <>
          <SectionHeader icon={Volume2} label="Audio Playback" />
          <ContentCard>
            <div className="flex items-center" style={{ gap: "var(--space-3)" }}>
              <button
                onClick={() => setPlaying(!playing)}
                style={{
                  width: 36, height: 36, borderRadius: "50%", border: "1px solid var(--border)",
                  backgroundColor: "var(--card)", cursor: "pointer",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <Play style={{ width: 14, height: 14, color: "var(--foreground)", marginLeft: playing ? 0 : 2 }} />
              </button>
              <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 4 }}>
                <div style={{ height: 4, borderRadius: 2, backgroundColor: "var(--border)", overflow: "hidden" }}>
                  <div style={{ width: playing ? "35%" : "0%", height: "100%", backgroundColor: "var(--chart-indigo)", borderRadius: 2, transition: "width 0.5s ease" }} />
                </div>
                <div className="flex items-center justify-between">
                  <span style={{ fontSize: 12, fontFamily: "monospace", color: "var(--muted-foreground)" }}>{playing ? "12:24" : "00:00"}</span>
                  <span style={{ fontSize: 12, fontFamily: "monospace", color: "var(--muted-foreground)" }}>{formatDuration(session.duration_s)}</span>
                </div>
              </div>
            </div>
          </ContentCard>
        </>
      )}

      <TranscriptView lines={lines} />
    </div>
  );
}

/* ================================================================== */
/*  ANALYTICS VIEW                                                     */
/* ================================================================== */

function AnalyticsView({ session, analytics }: { session: typeof commsSessions[0]; analytics?: CommsAnalytics }) {
  if (!analytics) {
    return (
      <div style={{ padding: "var(--space-8)", textAlign: "center" }}>
        <span style={{ fontSize: "var(--text-sm)", color: "var(--muted-foreground)", fontFamily: FG }}>No analytics available for this session.</span>
      </div>
    );
  }

  const maxTalk = Math.max(...analytics.talk_time_by_speaker.map((s) => s.seconds), 1);
  const maxPtt = Math.max(...analytics.ptt_count_by_speaker.map((s) => s.count), 1);
  const totalTalk = analytics.talk_time_by_speaker.reduce((s, t) => s + t.seconds, 0);
  const totalPtt = analytics.ptt_count_by_speaker.reduce((s, t) => s + t.count, 0);
  const utilisation = session.duration_s > 0 ? ((totalTalk / session.duration_s) * 100).toFixed(0) : "0";

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-6)" }}>
      {/* Talk time */}
      <SectionHeader icon={BarChart3} label="Talk Time Distribution" />
      <ContentCard>
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
          {analytics.talk_time_by_speaker.map((s) => {
            const p = session.participants.find((pp) => pp.name === s.speaker);
            return (
              <div key={s.speaker} className="flex items-center" style={{ gap: "var(--space-3)" }}>
                <span style={{ fontSize: "var(--text-xs)", color: "var(--foreground)", fontFamily: FG, width: 140, flexShrink: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {s.speaker}
                </span>
                <div style={{ flex: 1, height: 16, backgroundColor: "var(--border)", borderRadius: "var(--radius)", overflow: "hidden" }}>
                  <div style={{
                    width: `${(s.seconds / maxTalk) * 100}%`, height: "100%",
                    backgroundColor: roleColor(p?.role || "Observer"),
                    borderRadius: "var(--radius)", transition: "width 0.5s ease",
                  }} />
                </div>
                <span style={{ fontSize: "var(--text-xs)", color: "var(--muted-foreground)", fontFamily: FG, width: 48, textAlign: "right", fontVariantNumeric: "tabular-nums" }}>
                  {formatDuration(s.seconds)}
                </span>
              </div>
            );
          })}
          <Divider />
          <div className="flex items-center justify-between">
            <span style={{ fontSize: "var(--text-xs)", fontWeight: 600, color: "var(--foreground)", fontFamily: FG }}>Total</span>
            <span style={{ fontSize: "var(--text-xs)", fontWeight: 600, color: "var(--foreground)", fontFamily: FG }}>{formatDuration(totalTalk)}</span>
          </div>
        </div>
      </ContentCard>

      {/* PTT activity */}
      <SectionHeader icon={Mic} label="PTT Activity" />
      <ContentCard>
        <div className="flex items-end justify-around" style={{ height: 100, gap: "var(--space-3)", padding: "var(--space-2) 0" }}>
          {analytics.ptt_count_by_speaker.map((s) => {
            const p = session.participants.find((pp) => pp.name === s.speaker);
            const pct = (s.count / maxPtt) * 100;
            return (
              <div key={s.speaker} className="flex flex-col items-center" style={{ gap: 4, flex: 1 }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: "var(--foreground)", fontFamily: FG }}>{s.count}</span>
                <div style={{
                  width: "100%", maxWidth: 32, height: `${pct}%`, minHeight: 4,
                  backgroundColor: roleColor(p?.role || "Observer"),
                  borderRadius: "var(--radius) var(--radius) 0 0",
                }} />
                <span style={{ fontSize: 12, color: "var(--muted-foreground)", fontFamily: FG, textAlign: "center", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: 64 }}>
                  {s.speaker.split(" ").pop()}
                </span>
              </div>
            );
          })}
        </div>
      </ContentCard>

      {/* Response metrics */}
      <SectionHeader icon={Clock} label="Response Metrics" />
      <ContentCard>
        <KVRow>
          <KVField label="Mean Response" value={`${analytics.mean_response_time_s}s`} />
          <KVField label="Total PTT" value={String(totalPtt)} />
          <KVField label="Avg PTT Duration" value={totalPtt > 0 ? `${(totalTalk / totalPtt).toFixed(1)}s` : "—"} />
        </KVRow>
        <KVRow noBorder>
          <KVField label="Interrupts" value={String(session.priority_interrupts)} valueColor={session.priority_interrupts > 0 ? "var(--chart-amber)" : undefined} />
          <KVField label="Utilisation" value={`${utilisation}%`} />
          <KVField label="Duration" value={formatDuration(session.duration_s)} />
        </KVRow>
      </ContentCard>
    </div>
  );
}

/* ── Button styles ──────────────────────────────── */

const btnBase: React.CSSProperties = {
  display: "inline-flex", alignItems: "center", gap: 8,
  fontSize: "var(--text-xs)", fontFamily: FG, fontWeight: 500,
  borderRadius: "var(--radius-button)", cursor: "pointer",
  height: 36, padding: "0 var(--space-4)",
  border: "1px solid var(--border)",
  transition: "background-color 150ms ease",
};

const btnPrimary: React.CSSProperties = {
  ...btnBase,
  backgroundColor: "var(--foreground)", color: "var(--background)", border: "none",
};

const btnOutline: React.CSSProperties = {
  ...btnBase,
  backgroundColor: "var(--card)", color: "var(--foreground)",
};

const btnDanger: React.CSSProperties = {
  ...btnBase,
  backgroundColor: "var(--badge-error-bg)", color: "var(--chart-red)", border: "1px solid var(--badge-error-border, var(--border))",
};

const btnGhost: React.CSSProperties = {
  display: "inline-flex", alignItems: "center", gap: 4,
  fontSize: "var(--text-2xs)", fontFamily: FG, fontWeight: 500,
  color: "var(--chart-indigo)", background: "none", border: "none",
  cursor: "pointer", padding: "4px 8px", borderRadius: "var(--radius)",
};

/**
 * CommsMapPanel — Compact live comms panel for the map (356px right panel).
 * Shows active channels with participants, speaking indicators, and quick actions.
 * Click a channel to open full CommsDetailDrawer.
 */

import React, { useState, useEffect } from "react";
import {
  X, Radio, Users, Mic, MicOff, Volume2,
  AlertTriangle, ChevronRight, Phone, PhoneCall,
} from "lucide-react";
import { toast } from "sonner";
import { StatusBadge } from "../shared/StatusBadge";
import {
  commsSessions,
  onlineOperators,
  type CommsSession,
} from "../../data/mock-data";

const FG = "'Figtree', sans-serif";

export interface CommsMapPanelProps {
  onClose: () => void;
  onOpenDrawer?: (type: string, id: string) => void;
}

/* role → color */
const ROLE_COLOR: Record<string, string> = {
  "C-UAS": "var(--chart-amber)",
  Drone: "var(--chart-indigo)",
  Command: "var(--chart-red)",
  Observer: "var(--chart-slate)",
};

/* ================================================================== */
export function CommsMapPanel({ onClose, onOpenDrawer }: CommsMapPanelProps) {
  const activeSessions = commsSessions.filter((s) => s.state !== "Ended");
  const operatorsOnline = onlineOperators.filter((o) => o.status !== "Offline");

  /* Simulate speaking animation — rotate which participant is "speaking" */
  const [speakingTick, setSpeakingTick] = useState(0);
  useEffect(() => {
    const interval = setInterval(() => setSpeakingTick((t) => t + 1), 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col h-full" style={{ fontFamily: FG }}>
      {/* Header */}
      <div
        className="flex items-center shrink-0"
        style={{
          padding: "var(--space-3) var(--space-4)",
          borderBottom: "1px solid var(--border)",
          gap: "var(--space-3)",
        }}
      >
        <div
          style={{
            width: 28, height: 28, borderRadius: "var(--radius)",
            backgroundColor: "var(--badge-success-bg)",
            display: "flex", alignItems: "center", justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <Radio style={{ width: 14, height: 14, color: "var(--chart-green)" }} />
        </div>
        <div className="flex flex-col flex-1" style={{ minWidth: 0 }}>
          <span style={{ fontSize: "var(--text-sm)", fontWeight: 600, color: "var(--foreground)" }}>
            Live Comms
          </span>
          <span style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)" }}>
            {activeSessions.length} active · {operatorsOnline.length} operators online
          </span>
        </div>
        <button
          onClick={onClose}
          style={{
            width: 28, height: 28, display: "flex", alignItems: "center", justifyContent: "center",
            border: "1px solid var(--border)", backgroundColor: "var(--card)",
            cursor: "pointer", borderRadius: "var(--radius)",
          }}
        >
          <X style={{ width: 14, height: 14, color: "var(--muted-foreground)" }} />
        </button>
      </div>

      {/* Scrollable body */}
      <div
        className="flex-1 overflow-y-auto"
        style={{ padding: "var(--space-3) var(--space-4)", display: "flex", flexDirection: "column", gap: "var(--space-3)" }}
      >
        {/* Active channels */}
        {activeSessions.map((session) => (
          <ChannelCard
            key={session.session_id}
            session={session}
            speakingTick={speakingTick}
            onOpen={() => onOpenDrawer?.("comms-detail", session.session_id)}
          />
        ))}

        {activeSessions.length === 0 && (
          <div style={{ padding: "var(--space-6)", textAlign: "center" }}>
            <Radio style={{ width: 20, height: 20, color: "var(--muted-foreground)", margin: "0 auto var(--space-2)" }} />
            <span style={{ fontSize: "var(--text-sm)", color: "var(--muted-foreground)" }}>
              No active channels.
            </span>
          </div>
        )}

        {/* Operators quick-view */}
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
          <span style={{ fontSize: "var(--text-xs)", fontWeight: 600, color: "var(--muted-foreground)" }}>
            Operators ({operatorsOnline.length} online)
          </span>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-1)" }}>
            {operatorsOnline.map((op) => (
              <div
                key={op.id}
                style={{
                  display: "inline-flex", alignItems: "center", gap: 4,
                  padding: "4px 8px", borderRadius: 99,
                  border: "1px solid var(--border)",
                  backgroundColor: op.active_channel ? "color-mix(in srgb, var(--chart-green) 8%, var(--card))" : "var(--card)",
                  fontSize: "var(--text-2xs)", fontFamily: FG,
                }}
              >
                <div style={{
                  width: 6, height: 6, borderRadius: "50%",
                  backgroundColor: op.status === "Online" ? "var(--chart-green)" : "var(--chart-amber)",
                }} />
                <span style={{ color: "var(--foreground)", fontWeight: 500 }}>{op.name}</span>
                <span style={{ color: ROLE_COLOR[op.role] ?? "var(--muted-foreground)", fontWeight: 600, fontSize: 12 }}>
                  {op.role}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ================================================================== */
/*  Channel Card                                                       */
/* ================================================================== */
function ChannelCard({
  session,
  speakingTick,
  onOpen,
}: {
  session: CommsSession;
  speakingTick: number;
  onOpen: () => void;
}) {
  const stateColor = session.state === "Active" ? "success" : "warning";
  // Simulate speaking rotation
  const speakingIdx = speakingTick % session.participants.length;

  return (
    <div
      role="button"
      tabIndex={0}
      className="flex flex-col text-left w-full"
      style={{
        padding: "var(--space-3)",
        border: "1px solid var(--border)",
        borderLeft: `3px solid ${session.state === "Active" ? "var(--chart-green)" : "var(--chart-amber)"}`,
        borderRadius: "var(--radius-card)",
        backgroundColor: "var(--card)",
        cursor: "pointer",
        gap: "var(--space-2)",
        transition: "box-shadow 150ms",
      }}
      onClick={onOpen}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onOpen(); } }}
      onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.boxShadow = "var(--elevation-md)"; }}
      onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.boxShadow = "none"; }}
    >
      {/* Header row */}
      <div className="flex items-center" style={{ gap: "var(--space-2)" }}>
        <Phone style={{ width: 12, height: 12, color: "var(--chart-green)" }} />
        <span style={{ fontSize: "var(--text-xs)", fontWeight: 600, color: "var(--foreground)", fontFamily: FG, flex: 1 }}>
          {session.mission_id}
        </span>
        <StatusBadge label={session.state} color={stateColor} />
        <span style={{ fontSize: 12, color: "var(--muted-foreground)", fontFamily: FG }}>
          {session.channel_type}
        </span>
        {session.state === "Active" && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              toast.success("Joined channel", { description: `Connected to ${session.mission_id} comms.` });
            }}
            style={{
              display: "inline-flex", alignItems: "center", gap: 4,
              fontSize: 12, fontFamily: FG, fontWeight: 600,
              padding: "4px 8px", borderRadius: "var(--radius-button)",
              border: "none", backgroundColor: "var(--chart-green)",
              color: "#fff", cursor: "pointer", whiteSpace: "nowrap" as const,
            }}
          >
            <PhoneCall style={{ width: 10, height: 10 }} /> Join
          </button>
        )}
        <ChevronRight style={{ width: 12, height: 12, color: "var(--muted-foreground)" }} />
      </div>

      {/* Audio visualiser bar (simulated) */}
      <div className="flex items-end" style={{ gap: 0, height: 12 }}>
        {Array.from({ length: 16 }).map((_, i) => {
          const h = session.state === "Active"
            ? 3 + Math.sin((speakingTick * 2 + i * 0.8) * 0.5) * 4 + Math.random() * 3
            : 2;
          return (
            <div
              key={i}
              style={{
                width: 3, borderRadius: 1,
                height: Math.max(2, h),
                backgroundColor: session.state === "Active" ? "var(--chart-green)" : "var(--border)",
                opacity: session.state === "Active" ? 0.7 : 0.3,
                transition: "height 200ms ease",
              }}
            />
          );
        })}
      </div>

      {/* Participants */}
      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        {session.participants.map((p, idx) => {
          const isSpeaking = session.state === "Active" && idx === speakingIdx;
          return (
            <div key={p.name} className="flex items-center" style={{ gap: "var(--space-2)" }}>
              {p.muted ? (
                <MicOff style={{ width: 10, height: 10, color: "var(--chart-red)" }} />
              ) : isSpeaking ? (
                <Volume2 style={{ width: 10, height: 10, color: "var(--chart-green)" }} />
              ) : (
                <Mic style={{ width: 10, height: 10, color: "var(--muted-foreground)" }} />
              )}
              <span style={{
                fontSize: "var(--text-2xs)", fontFamily: FG,
                fontWeight: isSpeaking ? 600 : 400,
                color: isSpeaking ? "var(--foreground)" : "var(--muted-foreground)",
              }}>
                {p.callsign ?? p.name}
              </span>
              <span style={{
                fontSize: 12, fontFamily: FG, fontWeight: 600,
                color: ROLE_COLOR[p.role] ?? "var(--muted-foreground)",
              }}>
                {p.role}
              </span>
              {isSpeaking && (
                <div style={{
                  width: 6, height: 6, borderRadius: "50%", backgroundColor: "var(--chart-green)",
                  animation: "commsPulse 1s ease-in-out infinite",
                }} />
              )}
            </div>
          );
        })}
      </div>

      {/* Priority interrupts */}
      {session.priority_interrupts > 0 && (
        <div className="flex items-center" style={{ gap: "var(--space-1)" }}>
          <AlertTriangle style={{ width: 10, height: 10, color: "var(--chart-red)" }} />
          <span style={{ fontSize: 12, fontFamily: FG, color: "var(--chart-red)", fontWeight: 600 }}>
            {session.priority_interrupts} priority interrupt{session.priority_interrupts > 1 ? "s" : ""}
          </span>
        </div>
      )}

      {/* Pulse animation */}
      <style>{`
        @keyframes commsPulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(1.5); }
        }
      `}</style>
    </div>
  );
}

import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  Shield,
  Navigation,
  Radio,
  ChevronRight,
  AlertTriangle,
  X,
  Clock,
  Crosshair,
  Target,
  Zap,
  CheckCircle2,
} from "lucide-react";
import {
  missions,
  threats,
  aiSuggestions,
  assets,
  formatTimestamp,
  operationalTimelineEvents,
} from "../../data/mock-data";

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */
const FG = "'Figtree', sans-serif";

const TASK_STATES = ["Acknowledge", "En Route", "Engaged", "Complete"] as const;
type TaskState = (typeof TASK_STATES)[number];

const stateColors: Record<TaskState, string> = {
  Acknowledge: "var(--primary)",
  "En Route": "var(--chart-amber, hsl(37, 90%, 51%))",
  Engaged: "var(--chart-red, hsl(0, 72%, 51%))",
  Complete: "var(--chart-green, hsl(142, 71%, 45%))",
};

type OverlayStatus = "pending" | "accepted" | "rejected" | "expired";

/* ------------------------------------------------------------------ */
/*  Resolve mock objects for Mission Sindoor / T_2319                  */
/* ------------------------------------------------------------------ */
const PENDING_MISSION = missions.find((m) => m.id === "M_1002")!;
const LINKED_THREAT = threats.find((t) => t.id === PENDING_MISSION.linked_threat_id)!;
const AI_SUGGESTION = aiSuggestions.find((s) => s.threatId === PENDING_MISSION.linked_threat_id)!;
const RECOMMENDED_ASSETS = AI_SUGGESTION.recommendedAssets
  .map((id) => assets.find((a) => a.id === id))
  .filter(Boolean) as typeof assets;

/** Seconds from now until abortable_until (clamped to simulated 120s for demo) */
const COUNTDOWN_SECONDS = 120;

/* ------------------------------------------------------------------ */
/*  Tiny inline helpers                                                */
/* ------------------------------------------------------------------ */
const label = (text: string): React.CSSProperties => ({
  fontSize: 12,
  color: "var(--muted-foreground)",
  textTransform: "uppercase",
  letterSpacing: "0.04em",
  fontFamily: FG,
  lineHeight: 1.2,
});

const value = (bold = true): React.CSSProperties => ({
  fontSize: "var(--text-sm, 13px)",
  fontWeight: bold ? 700 : 500,
  color: "var(--foreground)",
  fontFamily: FG,
  lineHeight: 1.3,
});

const card: React.CSSProperties = {
  backgroundColor: "var(--card)",
  border: "1px solid var(--border)",
  borderRadius: "var(--radius-card, 12px)",
  padding: "var(--space-4, 16px)",
  display: "flex",
  flexDirection: "column",
  gap: "var(--space-3, 12px)",
};

const sectionTitle: React.CSSProperties = {
  fontSize: 12,
  fontWeight: 700,
  color: "var(--foreground)",
  textTransform: "uppercase",
  letterSpacing: "0.04em",
  fontFamily: FG,
};

/* ------------------------------------------------------------------ */
/*  Audio helper — plays a short alert tone via Web Audio API           */
/* ------------------------------------------------------------------ */
function playAlertTone() {
  try {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "square";
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.6);

    // Second beep after short pause
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = "square";
    osc2.frequency.setValueAtTime(1100, ctx.currentTime + 0.7);
    gain2.gain.setValueAtTime(0.15, ctx.currentTime + 0.7);
    gain2.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.3);
    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.start(ctx.currentTime + 0.7);
    osc2.stop(ctx.currentTime + 1.3);
  } catch {
    // Silently fail — audio is non-critical
  }
}

/* ------------------------------------------------------------------ */
/*  Audit event helper                                                 */
/* ------------------------------------------------------------------ */
function addAuditEvent(eventType: string, summary: string, linkedEntityId: string, linkedEntityType: "mission" | "threat" | "intel", actor: string, metadata?: Record<string, any>) {
  operationalTimelineEvents.push({
    event_id: `EVT_${Date.now()}`,
    theatre_id: "TH_JAL_01",
    event_type: eventType,
    timestamp: new Date().toISOString(),
    actor,
    summary,
    linked_entity_type: linkedEntityType,
    linked_entity_id: linkedEntityId,
    metadata: metadata || {},
  });
}

/* ------------------------------------------------------------------ */
/*  Component: countdown hook                                          */
/* ------------------------------------------------------------------ */
function useCountdown(seconds: number, active: boolean) {
  const [remaining, setRemaining] = useState(seconds);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!active) return;
    setRemaining(seconds);
    intervalRef.current = setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          if (intervalRef.current) clearInterval(intervalRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [seconds, active]);

  const mm = String(Math.floor(remaining / 60)).padStart(2, "0");
  const ss = String(remaining % 60).padStart(2, "0");
  return { remaining, display: `${mm}:${ss}` };
}

/* ------------------------------------------------------------------ */
/*  Sub-component: P0 Blocking Mission Overlay                         */
/* ------------------------------------------------------------------ */
interface OverlayProps {
  onAccept: () => void;
  onReject: (reason: string) => void;
  onExpired: () => void;
}

function MissionOverlay({ onAccept, onReject, onExpired }: OverlayProps) {
  const [showRejectForm, setShowRejectForm] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const { remaining, display } = useCountdown(COUNTDOWN_SECONDS, true);
  const audioPlayed = useRef(false);

  // Play alert tone on mount
  useEffect(() => {
    if (!audioPlayed.current) {
      audioPlayed.current = true;
      playAlertTone();
    }
  }, []);

  // Repeat audio every 15s while overlay is open
  useEffect(() => {
    const id = setInterval(() => playAlertTone(), 15_000);
    return () => clearInterval(id);
  }, []);

  // Auto-expire
  useEffect(() => {
    if (remaining === 0) onExpired();
  }, [remaining, onExpired]);

  const pNeutralize = Math.round(PENDING_MISSION.expected_neutralization_probability * 100);
  const urgencyFraction = remaining / COUNTDOWN_SECONDS;
  const pulseColor =
    urgencyFraction > 0.5
      ? "var(--chart-amber, hsl(37, 90%, 51%))"
      : "var(--chart-red, hsl(0, 72%, 51%))";

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "rgba(0,0,0,0.82)",
        backdropFilter: "blur(6px)",
        fontFamily: FG,
        padding: "var(--space-4, 16px)",
      }}
    >
      {/* Pulsing glow keyframes */}
      <style>{`
        @keyframes fieldPulse {
          0%, 100% { box-shadow: 0 0 0 0 ${pulseColor}44, 0 0 24px 0 ${pulseColor}22; }
          50% { box-shadow: 0 0 0 6px ${pulseColor}44, 0 0 32px 8px ${pulseColor}33; }
        }
      `}</style>

      <div
        style={{
          width: "100%",
          maxWidth: 420,
          maxHeight: "92vh",
          overflowY: "auto",
          backgroundColor: "var(--card, #101014)",
          border: `2px solid ${pulseColor}`,
          borderRadius: "var(--radius-card, 12px)",
          animation: "fieldPulse 2s ease-in-out infinite",
          display: "flex",
          flexDirection: "column",
          gap: "var(--space-4, 16px)",
          padding: "var(--space-5, 20px)",
        }}
      >
        {/* Header row */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2, 8px)" }}>
            <AlertTriangle style={{ width: 18, height: 18, color: pulseColor, flexShrink: 0 }} />
            <span style={{ fontSize: 12, fontWeight: 700, color: pulseColor, textTransform: "uppercase", letterSpacing: "0.06em" }}>
              Incoming Mission
            </span>
          </div>
          {/* Countdown */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 4,
              padding: "4px 12px",
              borderRadius: 99,
              backgroundColor: urgencyFraction > 0.5 ? "var(--badge-error-bg, hsla(37,90%,51%,0.12))" : "hsla(0,72%,51%,0.12)",
              border: `1px solid ${pulseColor}44`,
            }}
          >
            <Clock style={{ width: 12, height: 12, color: pulseColor }} />
            <span style={{ fontSize: 14, fontWeight: 700, fontFamily: "monospace", color: pulseColor }}>
              {display}
            </span>
          </div>
        </div>

        {/* Mission name + ID */}
        <div>
          <div style={{ fontSize: 20, fontWeight: 800, color: "var(--foreground)", fontFamily: FG }}>
            {PENDING_MISSION.name}
          </div>
          <div style={{ fontSize: 12, color: "var(--muted-foreground)", fontFamily: FG, marginTop: 4 }}>
            {PENDING_MISSION.id} &middot; Linked Threat {PENDING_MISSION.linked_threat_id}
          </div>
        </div>

        {/* Threat classification row */}
        <div
          style={{
            display: "flex",
            gap: "var(--space-2, 8px)",
            flexWrap: "wrap",
          }}
        >
          {[
            { k: "Classification", v: LINKED_THREAT.classification },
            { k: "Confidence", v: `${Math.round(LINKED_THREAT.confidence_score * 100)}%` },
            { k: "Severity", v: String(LINKED_THREAT.severity_score) },
          ].map(({ k, v }) => (
            <div
              key={k}
              style={{
                flex: "1 1 0",
                minWidth: 80,
                padding: "8px 8px",
                borderRadius: 4,
                backgroundColor: "var(--background, #0a0a0f)",
                border: "1px solid var(--border)",
                textAlign: "center",
              }}
            >
              <div style={label(k)}>{k}</div>
              <div style={{ ...value(), fontSize: 14, marginTop: 4 }}>{v}</div>
            </div>
          ))}
        </div>

        {/* P_neutralize + rationale */}
        <div
          style={{
            padding: "var(--space-3, 12px)",
            borderRadius: 4,
            backgroundColor: "hsla(142,71%,45%,0.06)",
            border: "1px solid hsla(142,71%,45%,0.18)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
            <Target style={{ width: 14, height: 14, color: "var(--chart-green, hsl(142,71%,45%))" }} />
            <span style={{ fontSize: 12, fontWeight: 700, color: "var(--chart-green, hsl(142,71%,45%))", textTransform: "uppercase", letterSpacing: "0.04em" }}>
              P(Neutralize) {pNeutralize}%
            </span>
          </div>
          <div style={{ fontSize: 12, color: "var(--muted-foreground)", fontFamily: FG, lineHeight: 1.45 }}>
            {PENDING_MISSION.rationale_summary}
          </div>
        </div>

        {/* Key constraints */}
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2, 8px)" }}>
          <div style={sectionTitle}>Constraints</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-2, 8px)" }}>
            {[
              { k: "Time Window", v: AI_SUGGESTION.proposedConstraints.timeWindow },
              { k: "Altitude", v: AI_SUGGESTION.proposedConstraints.altitudeBand },
              { k: "Frequency", v: AI_SUGGESTION.proposedConstraints.frequency },
              { k: "EM Sector", v: AI_SUGGESTION.proposedConstraints.emSector },
              { k: "Engagement", v: PENDING_MISSION.engagementMode },
              { k: "Priority", v: PENDING_MISSION.priorityTier },
            ].map(({ k, v }) => (
              <div key={k} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <span style={label(k)}>{k}</span>
                <span style={{ ...value(false), fontSize: 12 }}>{v}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Recommended assets */}
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2, 8px)" }}>
          <div style={sectionTitle}>Recommended Assets</div>
          {RECOMMENDED_ASSETS.map((a) => (
            <div
              key={a.id}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "8px 12px",
                borderRadius: 4,
                backgroundColor: "var(--background, #0a0a0f)",
                border: "1px solid var(--border)",
              }}
            >
              <div>
                <div style={{ fontSize: 12, fontWeight: 600, color: "var(--foreground)", fontFamily: FG }}>{a.name}</div>
                <div style={{ fontSize: 12, color: "var(--muted-foreground)", fontFamily: FG }}>{a.id} &middot; {a.assetClass ?? a.type}</div>
              </div>
              <span
                style={{
                  fontSize: 12,
                  fontWeight: 600,
                  padding: "4px 8px",
                  borderRadius: 99,
                  backgroundColor: a.readiness === "Deployed" || a.readiness === "Engaging" ? "hsla(142,71%,45%,0.10)" : "hsla(37,90%,51%,0.10)",
                  color: a.readiness === "Deployed" || a.readiness === "Engaging" ? "var(--chart-green, hsl(142,71%,45%))" : "var(--chart-amber, hsl(37,90%,51%))",
                  textTransform: "uppercase",
                }}
              >
                {a.readiness}
              </span>
            </div>
          ))}
        </div>

        {/* Actions */}
        {!showRejectForm ? (
          <div style={{ display: "flex", gap: "var(--space-3, 12px)", marginTop: "var(--space-1, 4px)" }}>
            <button
              onClick={() => setShowRejectForm(true)}
              style={{
                flex: 1,
                padding: "16px 0",
                border: "2px solid var(--chart-red, hsl(0,72%,51%))",
                borderRadius: "var(--radius-card, 12px)",
                backgroundColor: "transparent",
                color: "var(--chart-red, hsl(0,72%,51%))",
                fontSize: "var(--text-sm, 13px)",
                fontWeight: 700,
                fontFamily: FG,
                cursor: "pointer",
                letterSpacing: "0.02em",
                textTransform: "uppercase",
              }}
            >
              Reject
            </button>
            <button
              onClick={onAccept}
              style={{
                flex: 2,
                padding: "16px 0",
                border: "none",
                borderRadius: "var(--radius-card, 12px)",
                backgroundColor: "var(--chart-green, hsl(142,71%,45%))",
                color: "#fff",
                fontSize: "var(--text-sm, 13px)",
                fontWeight: 700,
                fontFamily: FG,
                cursor: "pointer",
                letterSpacing: "0.02em",
                textTransform: "uppercase",
              }}
            >
              Accept Mission
            </button>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3, 12px)" }}>
            <div style={sectionTitle}>Rejection Reason (required)</div>
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Enter reason for rejecting this mission..."
              rows={3}
              style={{
                width: "100%",
                padding: "var(--space-3, 12px)",
                borderRadius: 4,
                border: "1px solid var(--border)",
                backgroundColor: "var(--background, #0a0a0f)",
                color: "var(--foreground)",
                fontFamily: FG,
                fontSize: 14,
                resize: "vertical",
                outline: "none",
              }}
            />
            <div style={{ display: "flex", gap: "var(--space-3, 12px)" }}>
              <button
                onClick={() => setShowRejectForm(false)}
                style={{
                  flex: 1,
                  padding: "12px 0",
                  border: "1px solid var(--border)",
                  borderRadius: "var(--radius-card, 12px)",
                  backgroundColor: "transparent",
                  color: "var(--muted-foreground)",
                  fontSize: 12,
                  fontWeight: 600,
                  fontFamily: FG,
                  cursor: "pointer",
                }}
              >
                Cancel
              </button>
              <button
                disabled={!rejectReason.trim()}
                onClick={() => rejectReason.trim() && onReject(rejectReason.trim())}
                style={{
                  flex: 2,
                  padding: "12px 0",
                  border: "none",
                  borderRadius: "var(--radius-card, 12px)",
                  backgroundColor: rejectReason.trim() ? "var(--chart-red, hsl(0,72%,51%))" : "var(--border)",
                  color: rejectReason.trim() ? "#fff" : "var(--muted-foreground)",
                  fontSize: 12,
                  fontWeight: 700,
                  fontFamily: FG,
                  cursor: rejectReason.trim() ? "pointer" : "not-allowed",
                  textTransform: "uppercase",
                  letterSpacing: "0.02em",
                }}
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */
export function FieldTaskPage() {
  const [overlayStatus, setOverlayStatus] = useState<OverlayStatus>("pending");
  const [currentState, setCurrentState] = useState<TaskState>("Acknowledge");
  const [rejectionRecord, setRejectionRecord] = useState<{ reason: string; timestamp: string } | null>(null);

  const currentIndex = TASK_STATES.indexOf(currentState);

  const handleAccept = useCallback(() => {
    setOverlayStatus("accepted");
    addAuditEvent(
      "MISSION_ACCEPTED",
      `Mission ${PENDING_MISSION.name} accepted by field operator`,
      PENDING_MISSION.id,
      "mission",
      "FLD_OPERATOR",
      { accepted_at: new Date().toISOString() }
    );
  }, []);

  const handleReject = useCallback((reason: string) => {
    setRejectionRecord({ reason, timestamp: new Date().toISOString() });
    setOverlayStatus("rejected");
    addAuditEvent(
      "MISSION_REJECTED",
      `Mission ${PENDING_MISSION.name} rejected by field operator`,
      PENDING_MISSION.id,
      "mission",
      "FLD_OPERATOR",
      { reason, rejected_at: new Date().toISOString() }
    );
  }, []);

  const handleExpired = useCallback(() => {
    setOverlayStatus("expired");
    addAuditEvent(
      "MISSION_EXPIRED",
      `Mission ${PENDING_MISSION.name} timed out — no field response within 120s`,
      PENDING_MISSION.id,
      "mission",
      "SYSTEM",
      { expired_at: new Date().toISOString(), timeout_seconds: 120 }
    );
  }, []);

  const advanceState = () => {
    if (currentIndex < TASK_STATES.length - 1) {
      setCurrentState(TASK_STATES[currentIndex + 1]);
    }
  };

  const pNeutralize = Math.round(PENDING_MISSION.expected_neutralization_probability * 100);

  /* ---------- OVERLAY ---------- */
  if (overlayStatus === "pending") {
    return (
      <MissionOverlay
        onAccept={handleAccept}
        onReject={handleReject}
        onExpired={handleExpired}
      />
    );
  }

  /* ---------- REJECTED / EXPIRED ---------- */
  if (overlayStatus === "rejected" || overlayStatus === "expired") {
    const isExpired = overlayStatus === "expired";
    return (
      <div
        style={{
          padding: "var(--space-4, 16px)",
          display: "flex",
          flexDirection: "column",
          gap: "var(--space-4, 16px)",
          fontFamily: FG,
          minHeight: "100dvh",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div style={{ ...card, alignItems: "center", textAlign: "center", maxWidth: 360, width: "100%" }}>
          {isExpired ? (
            <Clock style={{ width: 40, height: 40, color: "var(--chart-amber, hsl(37,90%,51%))" }} />
          ) : (
            <X style={{ width: 40, height: 40, color: "var(--chart-red, hsl(0,72%,51%))" }} />
          )}
          <div style={{ fontSize: 16, fontWeight: 700, color: "var(--foreground)", fontFamily: FG }}>
            Mission {isExpired ? "Expired" : "Rejected"}
          </div>
          <div style={{ fontSize: 14, color: "var(--muted-foreground)", fontFamily: FG }}>
            {PENDING_MISSION.name} / {PENDING_MISSION.id}
          </div>
          {rejectionRecord && (
            <div style={{ padding: "var(--space-3, 12px)", borderRadius: 4, backgroundColor: "var(--background, #0a0a0f)", border: "1px solid var(--border)", width: "100%", textAlign: "left" }}>
              <div style={label("Reason")} >Reason</div>
              <div style={{ fontSize: 12, color: "var(--foreground)", fontFamily: FG, marginTop: 4 }}>{rejectionRecord.reason}</div>
              <div style={{ fontSize: 12, color: "var(--muted-foreground)", fontFamily: FG, marginTop: 8 }}>
                {formatTimestamp(rejectionRecord.timestamp)}
              </div>
            </div>
          )}
          {isExpired && (
            <div style={{ fontSize: 12, color: "var(--muted-foreground)", fontFamily: FG }}>
              The mission request timed out before a response was given.
            </div>
          )}
        </div>
      </div>
    );
  }

  /* ---------- ACTIVE TASK VIEW (after Accept) ---------- */
  return (
    <div
      style={{
        padding: "var(--space-4, 16px)",
        display: "flex",
        flexDirection: "column",
        gap: "var(--space-4, 16px)",
        fontFamily: FG,
      }}
    >
      {/* Status Progress */}
      <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
        {TASK_STATES.map((state, i) => (
          <React.Fragment key={state}>
            <div
              style={{
                flex: 1,
                height: 4,
                borderRadius: 2,
                backgroundColor: i <= currentIndex ? stateColors[currentState] : "var(--border)",
                transition: "background-color 300ms ease",
              }}
            />
          </React.Fragment>
        ))}
      </div>
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        {TASK_STATES.map((state, i) => (
          <span
            key={state}
            style={{
              fontSize: 12,
              fontWeight: i === currentIndex ? 700 : 400,
              color: i <= currentIndex ? "var(--foreground)" : "var(--muted-foreground)",
              fontFamily: FG,
            }}
          >
            {state}
          </span>
        ))}
      </div>

      {/* Mission Briefing Card — enhanced */}
      <div style={card}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2, 8px)" }}>
            <Shield style={{ width: 16, height: 16, color: "var(--primary)" }} />
            <div>
              <span style={{ fontSize: "var(--text-sm, 13px)", fontWeight: 700, color: "var(--foreground)", fontFamily: FG }}>
                {PENDING_MISSION.name}
              </span>
              <div style={{ fontSize: 12, color: "var(--muted-foreground)", fontFamily: FG }}>
                {PENDING_MISSION.id}
              </div>
            </div>
          </div>
          <span
            style={{
              fontSize: 12,
              fontWeight: 600,
              color: "var(--chart-amber, hsl(37, 90%, 51%))",
              backgroundColor: "hsla(37, 90%, 51%, 0.1)",
              padding: "4px 8px",
              borderRadius: 99,
            }}
          >
            {PENDING_MISSION.priorityTier.toUpperCase()}
          </span>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-2, 8px)" }}>
          {[
            { k: "Threat ID", v: PENDING_MISSION.linked_threat_id },
            { k: "State", v: PENDING_MISSION.strike_state },
            { k: "Directive", v: PENDING_MISSION.mission_type },
            { k: "Objective", v: "Neutralise" },
          ].map((item) => (
            <div key={item.k} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <span style={label(item.k)}>{item.k}</span>
              <span style={value()}>{item.v}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Threat + AI info card */}
      <div style={card}>
        <div style={sectionTitle}>Threat Intelligence</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "var(--space-2, 8px)" }}>
          {[
            { k: "Classification", v: LINKED_THREAT.classification },
            { k: "Confidence", v: `${Math.round(LINKED_THREAT.confidence_score * 100)}%` },
            { k: "Severity", v: String(LINKED_THREAT.severity_score) },
          ].map(({ k, v }) => (
            <div
              key={k}
              style={{
                padding: "8px 8px",
                borderRadius: 4,
                backgroundColor: "var(--background, #0a0a0f)",
                border: "1px solid var(--border)",
                textAlign: "center",
              }}
            >
              <div style={label(k)}>{k}</div>
              <div style={{ ...value(), fontSize: 14, marginTop: 4 }}>{v}</div>
            </div>
          ))}
        </div>

        {/* P_neutralize */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            padding: "8px 12px",
            borderRadius: 4,
            backgroundColor: "hsla(142,71%,45%,0.06)",
            border: "1px solid hsla(142,71%,45%,0.15)",
          }}
        >
          <Target style={{ width: 14, height: 14, color: "var(--chart-green, hsl(142,71%,45%))", flexShrink: 0 }} />
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: "var(--chart-green, hsl(142,71%,45%))", fontFamily: FG }}>
              P(Neutralize) {pNeutralize}%
            </div>
            <div style={{ fontSize: 12, color: "var(--muted-foreground)", fontFamily: FG, lineHeight: 1.4, marginTop: 4 }}>
              {PENDING_MISSION.rationale_summary}
            </div>
          </div>
        </div>
      </div>

      {/* Task Details Card */}
      <div style={card}>
        <span style={sectionTitle}>Task Details</span>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-2, 8px)" }}>
          {[
            { k: "Task Type", v: PENDING_MISSION.prdMissionType + "_TASK" },
            { k: "Assigned Asset", v: RECOMMENDED_ASSETS.map((a) => a.id).join(", ") },
            { k: "Engagement Mode", v: PENDING_MISSION.engagementMode },
            { k: "ROE", v: "Engage on +ID" },
          ].map((item) => (
            <div key={item.k} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <span style={label(item.k)}>{item.k}</span>
              <span style={{ ...value(), fontSize: 12 }}>{item.v}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Engagement Parameters */}
      <div style={card}>
        <span style={sectionTitle}>Engagement Parameters</span>
        {[
          { icon: Radio, l: "Frequency", v: AI_SUGGESTION.proposedConstraints.frequency },
          { icon: Zap, l: "BW Cap", v: PENDING_MISSION.emConstraints.bandwidthCap },
          { icon: Navigation, l: "EM Sector", v: AI_SUGGESTION.proposedConstraints.emSector },
          { icon: Shield, l: "Altitude Band", v: AI_SUGGESTION.proposedConstraints.altitudeBand },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.l} style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <Icon style={{ width: 14, height: 14, color: "var(--muted-foreground)", flexShrink: 0 }} />
              <div style={{ flex: 1, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: "var(--text-sm, 13px)", color: "var(--muted-foreground)", fontFamily: FG }}>
                  {item.l}
                </span>
                <span style={{ fontSize: "var(--text-sm, 13px)", fontWeight: 600, color: "var(--foreground)", fontFamily: FG, textAlign: "right", maxWidth: "60%" }}>
                  {item.v}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Live Threat Position */}
      <div
        style={{
          backgroundColor: "hsla(0, 72%, 51%, 0.06)",
          border: "1px solid hsla(0, 72%, 51%, 0.2)",
          borderRadius: "var(--radius-card, 12px)",
          padding: 16,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <span style={label("Live Threat Position")}>Live Threat Position</span>
          <span style={{ fontSize: "var(--text-sm, 13px)", fontWeight: 700, color: "var(--foreground)", fontFamily: FG }}>
            Bearing {LINKED_THREAT.heading}deg | {(LINKED_THREAT.speed * 0.071).toFixed(1)} km
          </span>
          <span style={{ fontSize: 12, color: "var(--muted-foreground)", fontFamily: FG }}>
            Alt {LINKED_THREAT.current_position.alt}m AGL | Speed {LINKED_THREAT.speed} km/h
          </span>
        </div>
        <ChevronRight style={{ width: 16, height: 16, color: "var(--muted-foreground)" }} />
      </div>

      {/* Action Button */}
      {currentIndex < TASK_STATES.length - 1 ? (
        <button
          onClick={advanceState}
          style={{
            width: "100%",
            padding: "16px 0",
            border: "none",
            borderRadius: "var(--radius-card, 12px)",
            backgroundColor: stateColors[TASK_STATES[currentIndex + 1]],
            color: "#fff",
            fontSize: "var(--text-sm, 13px)",
            fontWeight: 700,
            fontFamily: FG,
            cursor: "pointer",
            letterSpacing: "0.02em",
            textTransform: "uppercase",
          }}
        >
          {TASK_STATES[currentIndex + 1] === "En Route"
            ? "Mark En Route"
            : TASK_STATES[currentIndex + 1] === "Engaged"
            ? "Mark Engaged"
            : "Mark Complete"}
        </button>
      ) : (
        <div
          style={{
            width: "100%",
            padding: "16px 0",
            borderRadius: "var(--radius-card, 12px)",
            backgroundColor: "hsla(142, 71%, 45%, 0.1)",
            color: "var(--chart-green, hsl(142, 71%, 45%))",
            fontSize: "var(--text-sm, 13px)",
            fontWeight: 700,
            fontFamily: FG,
            textAlign: "center",
            letterSpacing: "0.02em",
            textTransform: "uppercase",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
          }}
        >
          <CheckCircle2 style={{ width: 16, height: 16 }} />
          Task Complete
        </div>
      )}
    </div>
  );
}

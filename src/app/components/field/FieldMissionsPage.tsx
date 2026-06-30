import React, { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router";
import {
  Shield, Navigation, Radio, ChevronRight, AlertTriangle, X, Clock,
  Crosshair, Target, Zap, CheckCircle2,
} from "lucide-react";
import {
  missions, threats, aiSuggestions, assets, formatTimestamp,
  operationalTimelineEvents,
} from "../../data/mock-data";

const FG = "'Figtree', sans-serif";

/* ---- Style helpers ---- */
const labelStyle: React.CSSProperties = {
  fontSize: 12, fontWeight: 400, color: "var(--muted-foreground)",
  fontFamily: FG, lineHeight: "16px",
};

const sectionTitle: React.CSSProperties = {
  fontSize: 14, fontWeight: 600, color: "var(--foreground)", fontFamily: FG,
};

const cardStyle: React.CSSProperties = {
  backgroundColor: "var(--card)", border: "1px solid var(--border)",
  borderRadius: "var(--radius, 4px)", padding: "12px 16px",
  display: "flex", flexDirection: "column", gap: 8,
  cursor: "pointer", boxShadow: "0 1px 2px rgba(16,24,40,0.04)",
};

/* ---- Mission status badge colors ---- */
function getStatusColor(status: string): { color: string; bg: string; border: string } {
  switch (status) {
    case "Active": return { color: "var(--badge-success-text, #067647)", bg: "var(--badge-success-bg, #ecfdf3)", border: "var(--badge-success-border, #abefc6)" };
    case "Detected": case "Evaluated": case "Declared": return { color: "var(--badge-warning-text, #b54708)", bg: "var(--badge-warning-bg, #fffaeb)", border: "var(--badge-warning-border, #fedf89)" };
    case "Approved": case "Ready for Approval": return { color: "var(--badge-indigo-text, #3730a3)", bg: "var(--badge-indigo-bg, #eef2ff)", border: "var(--badge-indigo-border, #c7d2fe)" };
    case "Completed": case "Neutralized": return { color: "var(--badge-success-text, #067647)", bg: "var(--badge-success-bg, #ecfdf3)", border: "var(--badge-success-border, #abefc6)" };
    case "Aborted": case "Rejected": return { color: "var(--badge-error-text, #b42318)", bg: "var(--badge-error-bg, #fef3f2)", border: "var(--badge-error-border, #fecdca)" };
    default: return { color: "var(--badge-gray-text, #344054)", bg: "var(--badge-gray-bg, #f9fafb)", border: "var(--badge-gray-border, #eaecf0)" };
  }
}

/* ---- Mission Card Component ---- */
function MissionCard({ mission, onClick }: { mission: typeof missions[0]; onClick: () => void }) {
  const linkedThreat = threats.find((t) => t.id === mission.linked_threat_id);
  const { color, bg, border } = getStatusColor(mission.status);

  return (
    <div onClick={onClick} style={cardStyle}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: "var(--foreground)", fontFamily: FG }}>
            {mission.name}
          </div>
          <div style={{ fontSize: 12, color: "var(--muted-foreground)", fontFamily: FG, marginTop: 4 }}>
            {mission.id}
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{
            fontSize: 12, fontWeight: 500, padding: "4px 8px", borderRadius: "var(--radius, 4px)",
            color, backgroundColor: bg, border: `1px solid ${border}`, lineHeight: "18px", fontFamily: FG,
          }}>
            {mission.status.toUpperCase()}
          </span>
          <ChevronRight style={{ width: 14, height: 14, color: "var(--muted-foreground)" }} />
        </div>
      </div>

      {/* Threat + asset summary */}
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        {linkedThreat && (
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <Shield style={{ width: 11, height: 11, color: "var(--chart-red)" }} />
            <span style={{ fontSize: 12, color: "var(--foreground)", fontFamily: FG, fontWeight: 600 }}>
              {linkedThreat.threat_id}
            </span>
            <span style={{ fontSize: 12, color: "var(--muted-foreground)", fontFamily: FG }}>
              {linkedThreat.classification}
            </span>
          </div>
        )}
        {mission.assignedAssets?.length > 0 && (
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <Crosshair style={{ width: 11, height: 11, color: "var(--primary)" }} />
            <span style={{ fontSize: 12, color: "var(--muted-foreground)", fontFamily: FG }}>
              {mission.assignedAssets.length} asset{mission.assignedAssets.length > 1 ? "s" : ""}
            </span>
          </div>
        )}
      </div>

      {/* Time row */}
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <Clock style={{ width: 11, height: 11, color: "var(--muted-foreground)" }} />
        <span style={{ fontSize: 12, color: "var(--muted-foreground)", fontFamily: FG }}>
          {formatTimestamp(mission.timeWindow.start)}
        </span>
      </div>
    </div>
  );
}

/* ---- P0 Blocking Overlay ---- */

const PENDING_MISSION = missions.find((m) => m.id === "M_1002")!;
const LINKED_THREAT = threats.find((t) => t.id === PENDING_MISSION?.linked_threat_id)!;
const AI_SUGGESTION = aiSuggestions.find((s) => s.threatId === PENDING_MISSION?.linked_threat_id);
const RECOMMENDED_ASSETS = (AI_SUGGESTION?.recommendedAssets || [])
  .map((id) => assets.find((a) => a.id === id))
  .filter(Boolean) as typeof assets;
const COUNTDOWN_SECONDS = 120;

function playAlertTone() {
  try {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "square";
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(ctx.currentTime); osc.stop(ctx.currentTime + 0.6);
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = "square";
    osc2.frequency.setValueAtTime(1100, ctx.currentTime + 0.7);
    gain2.gain.setValueAtTime(0.15, ctx.currentTime + 0.7);
    gain2.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.3);
    osc2.connect(gain2); gain2.connect(ctx.destination);
    osc2.start(ctx.currentTime + 0.7); osc2.stop(ctx.currentTime + 1.3);
  } catch { /* Silently fail */ }
}

function addAuditEvent(
  eventType: string,
  summary: string,
  linkedEntityId: string,
  linkedEntityType: "mission" | "threat" | "intel",
  actor: string,
  metadata?: Record<string, any>,
) {
  operationalTimelineEvents.push({
    event_id: `EVT_${Date.now()}`,
    theatre_id: "TH_JAL_01",
    event_type: eventType as any,
    timestamp: new Date().toISOString(),
    actor,
    summary,
    linked_entity_type: linkedEntityType,
    linked_entity_id: linkedEntityId,
    metadata: metadata || {},
  });
}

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
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [seconds, active]);
  const mm = String(Math.floor(remaining / 60)).padStart(2, "0");
  const ss = String(remaining % 60).padStart(2, "0");
  return { remaining, display: `${mm}:${ss}` };
}

type OverlayStatus = "pending" | "accepted" | "rejected" | "expired";

function MissionOverlay({
  onAccept,
  onReject,
  onExpired,
}: {
  onAccept: () => void;
  onReject: (reason: string) => void;
  onExpired: () => void;
}) {
  const [showRejectForm, setShowRejectForm] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const { remaining, display } = useCountdown(COUNTDOWN_SECONDS, true);
  const audioPlayed = useRef(false);

  useEffect(() => {
    if (!audioPlayed.current) { audioPlayed.current = true; playAlertTone(); }
  }, []);
  useEffect(() => {
    const id = setInterval(() => playAlertTone(), 15_000);
    return () => clearInterval(id);
  }, []);
  useEffect(() => { if (remaining === 0) onExpired(); }, [remaining, onExpired]);

  const pNeutralize = PENDING_MISSION
    ? Math.round(PENDING_MISSION.expected_neutralization_probability * 100)
    : 0;
  const urgencyFraction = remaining / COUNTDOWN_SECONDS;
  const pulseColor =
    urgencyFraction > 0.5
      ? "var(--chart-amber, hsl(37, 90%, 51%))"
      : "var(--chart-red, hsl(0, 72%, 51%))";

  return (
    <div
      style={{
        position: "fixed", inset: 0, zIndex: 9999,
        display: "flex", alignItems: "center", justifyContent: "center",
        backgroundColor: "rgba(0,0,0,0.82)", backdropFilter: "blur(6px)",
        fontFamily: FG, padding: "16px",
      }}
    >
      <style>{`@keyframes fieldPulse { 0%, 100% { box-shadow: 0 0 0 0 ${pulseColor}44, 0 0 24px 0 ${pulseColor}22; } 50% { box-shadow: 0 0 0 6px ${pulseColor}44, 0 0 32px 8px ${pulseColor}33; } }`}</style>
      <div
        style={{
          width: "100%", maxWidth: 420, maxHeight: "92vh", overflowY: "auto",
          backgroundColor: "var(--card, #101014)",
          border: `2px solid ${pulseColor}`,
          borderRadius: "var(--radius, 4px)",
          animation: "fieldPulse 2s ease-in-out infinite",
          display: "flex", flexDirection: "column", gap: 16, padding: 20,
        }}
      >
        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <AlertTriangle style={{ width: 18, height: 18, color: pulseColor }} />
            <span style={{ fontSize: 12, fontWeight: 700, color: pulseColor }}>
              Incoming Mission
            </span>
          </div>
          <div
            style={{
              display: "flex", alignItems: "center", gap: 4, padding: "4px 12px",
              borderRadius: "var(--radius, 4px)", backgroundColor: `${pulseColor}12`,
              border: `1px solid ${pulseColor}44`,
            }}
          >
            <Clock style={{ width: 12, height: 12, color: pulseColor }} />
            <span style={{ fontSize: 14, fontWeight: 700, fontFamily: "monospace", color: pulseColor }}>
              {display}
            </span>
          </div>
        </div>

        {/* Mission info */}
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ fontSize: 16, fontWeight: 700, color: "var(--foreground)" }}>
            {PENDING_MISSION?.name || "Mission"}
          </div>
          <div style={{ fontSize: 12, color: "var(--muted-foreground)" }}>
            {PENDING_MISSION?.id}
          </div>
        </div>

        {/* Threat card */}
        {LINKED_THREAT && (
          <div
            style={{
              backgroundColor: "var(--background)", borderRadius: "var(--radius, 4px)", padding: 12,
              border: "1px solid var(--border)",
              display: "flex", flexDirection: "column", gap: 8,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Shield style={{ width: 14, height: 14, color: "var(--chart-red)" }} />
              <span style={{ fontSize: 12, fontWeight: 700, color: "var(--foreground)" }}>
                Threat Intelligence
              </span>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              <div>
                <span style={labelStyle}>Threat ID</span>
                <div style={{ fontSize: 12, fontWeight: 700, color: "var(--chart-red)" }}>
                  {LINKED_THREAT.threat_id}
                </div>
              </div>
              <div>
                <span style={labelStyle}>Classification</span>
                <div style={{ fontSize: 12, fontWeight: 600, color: "var(--foreground)" }}>
                  {LINKED_THREAT.classification}
                </div>
              </div>
              <div>
                <span style={labelStyle}>Confidence</span>
                <div style={{ fontSize: 12, fontWeight: 700, color: "var(--foreground)" }}>
                  {Math.round(LINKED_THREAT.confidence_score * 100)}%
                </div>
              </div>
              <div>
                <span style={labelStyle}>P(Neutralize)</span>
                <div style={{ fontSize: 12, fontWeight: 700, color: "var(--chart-green)" }}>
                  {pNeutralize}%
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Constraints */}
        {PENDING_MISSION && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            <div>
              <span style={labelStyle}>Time Window</span>
              <div style={{ fontSize: 12, fontWeight: 600, color: "var(--foreground)" }}>
                {formatTimestamp(PENDING_MISSION.timeWindow.start)}
              </div>
            </div>
            <div>
              <span style={labelStyle}>Altitude</span>
              <div style={{ fontSize: 12, fontWeight: 600, color: "var(--foreground)" }}>
                {PENDING_MISSION.altitudeBand.min}–{PENDING_MISSION.altitudeBand.max}m AGL
              </div>
            </div>
          </div>
        )}

        {/* Assets */}
        {RECOMMENDED_ASSETS.length > 0 && (
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {RECOMMENDED_ASSETS.map((a) => (
              <span
                key={a.id}
                style={{
                  fontSize: 12, fontWeight: 600, padding: "4px 8px", borderRadius: "var(--radius, 4px)",
                  backgroundColor: "var(--muted)", color: "var(--foreground)",
                }}
              >
                {a.name}
              </span>
            ))}
          </div>
        )}

        {/* Actions */}
        {!showRejectForm ? (
          <div style={{ display: "flex", gap: 12, marginTop: 4 }}>
            <button
              onClick={() => setShowRejectForm(true)}
              style={{
                flex: 1, height: 44, border: "1px solid var(--badge-error-border, #fecdca)",
                borderRadius: "var(--radius, 4px)", backgroundColor: "transparent",
                color: "var(--badge-error-text, #b42318)", fontSize: 14, fontWeight: 700,
                fontFamily: FG, cursor: "pointer",
              }}
            >
              Reject
            </button>
            <button
              onClick={onAccept}
              style={{
                flex: 2, height: 44, border: "none", borderRadius: "var(--radius, 4px)",
                backgroundColor: "var(--foreground)", color: "var(--background)",
                fontSize: 14, fontWeight: 700, fontFamily: FG, cursor: "pointer",
              }}
            >
              Accept Mission
            </button>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Rejection reason (required)..."
              rows={3}
              style={{
                width: "100%", padding: 12, backgroundColor: "var(--background)",
                border: "1px solid var(--edge-gray-300)", borderRadius: "var(--radius, 4px)",
                color: "var(--foreground)", fontSize: 12, fontFamily: FG,
                outline: "none", resize: "none",
              }}
            />
            <div style={{ display: "flex", gap: 8 }}>
              <button
                onClick={() => setShowRejectForm(false)}
                style={{
                  flex: 1, height: 40, border: "1px solid var(--border)",
                  borderRadius: "var(--radius, 4px)", backgroundColor: "var(--card)",
                  color: "var(--foreground)", fontSize: 12, fontWeight: 600,
                  fontFamily: FG, cursor: "pointer",
                }}
              >
                Cancel
              </button>
              <button
                disabled={!rejectReason.trim()}
                onClick={() => onReject(rejectReason)}
                style={{
                  flex: 1, height: 40, border: "none", borderRadius: "var(--radius, 4px)",
                  backgroundColor: rejectReason.trim() ? "var(--destructive, #f04438)" : "var(--muted)",
                  color: rejectReason.trim() ? "#fff" : "var(--muted-foreground)",
                  fontSize: 12, fontWeight: 600, fontFamily: FG,
                  cursor: rejectReason.trim() ? "pointer" : "not-allowed",
                }}
              >
                Confirm Reject
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ==================================================================== */
/*  Main Missions Page                                                  */
/* ==================================================================== */

export function FieldMissionsPage() {
  const navigate = useNavigate();
  const [overlayStatus, setOverlayStatus] = useState<OverlayStatus>("pending");

  // Group missions
  const activeMissions = missions.filter(
    (m) => m.status === "Active" || m.strike_state === "ACTIVE",
  );
  const upcomingMissions = missions.filter(
    (m) =>
      ["Detected", "Evaluated", "Declared", "Ready for Approval", "Approved"].includes(m.status) &&
      m.strike_state !== "ACTIVE",
  );
  const completedMissions = missions.filter((m) =>
    ["Completed", "Neutralized", "Archived", "Aborted", "Escaped"].includes(m.status),
  );

  const handleAccept = useCallback(() => {
    if (PENDING_MISSION) {
      addAuditEvent(
        "MISSION_ACCEPTED",
        `Mission ${PENDING_MISSION.name} accepted by field operator`,
        PENDING_MISSION.id,
        "mission",
        "FLD_OPERATOR",
        { accepted_at: new Date().toISOString() },
      );
    }
    setOverlayStatus("accepted");
  }, []);

  const handleReject = useCallback((reason: string) => {
    if (PENDING_MISSION) {
      addAuditEvent(
        "MISSION_REJECTED",
        `Mission ${PENDING_MISSION.name} rejected by field operator`,
        PENDING_MISSION.id,
        "mission",
        "FLD_OPERATOR",
        { reason, rejected_at: new Date().toISOString() },
      );
    }
    setOverlayStatus("rejected");
  }, []);

  const handleExpired = useCallback(() => {
    if (PENDING_MISSION) {
      addAuditEvent(
        "MISSION_EXPIRED",
        `Mission ${PENDING_MISSION.name} timed out`,
        PENDING_MISSION.id,
        "mission",
        "SYSTEM",
        { expired_at: new Date().toISOString(), timeout_seconds: 120 },
      );
    }
    setOverlayStatus("expired");
  }, []);

  return (
    <>
      {/* P0 Blocking Overlay */}
      {overlayStatus === "pending" && PENDING_MISSION && (
        <MissionOverlay
          onAccept={handleAccept}
          onReject={handleReject}
          onExpired={handleExpired}
        />
      )}

      <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 16, fontFamily: FG }}>
        {/* Page header */}
        <div>
          <div style={{ fontSize: 20, fontWeight: 700, color: "var(--foreground)" }}>Assigned Missions</div>
          <div style={{ fontSize: 12, color: "var(--muted-foreground)", marginTop: 4 }}>
            Active and upcoming missions assigned to you in this sector.
          </div>
        </div>

        {/* Sync status strip */}
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <span style={{ fontSize: 12, fontWeight: 500, padding: "4px 8px", borderRadius: "var(--radius, 4px)", backgroundColor: "var(--badge-gray-bg, #f9fafb)", border: "1px solid var(--badge-gray-border, #eaecf0)", color: "var(--badge-gray-text, #344054)", fontFamily: FG }}>
            {activeMissions.length + upcomingMissions.length} assigned
          </span>
          <span style={{ fontSize: 12, fontWeight: 500, padding: "4px 8px", borderRadius: "var(--radius, 4px)", backgroundColor: "var(--badge-gray-bg, #f9fafb)", border: "1px solid var(--badge-gray-border, #eaecf0)", color: "var(--badge-gray-text, #344054)", fontFamily: FG }}>
            0 waiting to sync
          </span>
          <span style={{ fontSize: 12, fontWeight: 500, padding: "4px 8px", borderRadius: "var(--radius, 4px)", backgroundColor: "var(--badge-success-bg, #ecfdf3)", border: "1px solid var(--badge-success-border, #abefc6)", color: "var(--badge-success-text, #067647)", fontFamily: FG }}>
            up to date
          </span>
        </div>

        {/* Pending Request Banner (if accepted recently) */}
        {overlayStatus === "accepted" && PENDING_MISSION && (
          <div
            style={{
              padding: 12, borderRadius: "var(--radius, 4px)",
              border: "1px solid var(--badge-success-border, #abefc6)",
              backgroundColor: "var(--badge-success-bg, #ecfdf3)",
              display: "flex", alignItems: "center", gap: 12,
            }}
          >
            <CheckCircle2 style={{ width: 16, height: 16, color: "var(--chart-green)", flexShrink: 0 }} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: "var(--foreground)" }}>
                {PENDING_MISSION.name} accepted
              </div>
              <div style={{ fontSize: 12, color: "var(--muted-foreground)" }}>
                Mission queued. Tap to view details.
              </div>
            </div>
            <button
              onClick={() => navigate(`/field/missions/${PENDING_MISSION.id}`)}
              style={{ background: "none", border: "none", cursor: "pointer", padding: 0 }}
            >
              <ChevronRight style={{ width: 16, height: 16, color: "var(--foreground)" }} />
            </button>
          </div>
        )}

        {/* Active / Ongoing */}
        {activeMissions.length > 0 && (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{ width: 24, height: 24, borderRadius: "var(--radius, 4px)", backgroundColor: "var(--badge-success-bg, #ecfdf3)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <div style={{ width: 6, height: 6, borderRadius: "50%", backgroundColor: "var(--badge-success-text, #067647)" }} />
              </div>
              <span style={sectionTitle}>Active / Ongoing</span>
              <span style={{ fontSize: 12, color: "var(--muted-foreground)", fontFamily: FG }}>
                ({activeMissions.length})
              </span>
            </div>
            {activeMissions.map((m) => (
              <MissionCard key={m.id} mission={m} onClick={() => navigate(`/field/missions/${m.id}`)} />
            ))}
          </div>
        )}

        {/* Upcoming / Assigned */}
        {upcomingMissions.length > 0 && (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{ width: 24, height: 24, borderRadius: "var(--radius, 4px)", backgroundColor: "var(--badge-warning-bg, #fffaeb)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <div style={{ width: 6, height: 6, borderRadius: "50%", backgroundColor: "var(--badge-warning-text, #b54708)" }} />
              </div>
              <span style={sectionTitle}>Upcoming / Assigned</span>
              <span style={{ fontSize: 12, color: "var(--muted-foreground)", fontFamily: FG }}>
                ({upcomingMissions.length})
              </span>
            </div>
            {upcomingMissions.map((m) => (
              <MissionCard key={m.id} mission={m} onClick={() => navigate(`/field/missions/${m.id}`)} />
            ))}
          </div>
        )}

        {/* Completed */}
        {completedMissions.length > 0 && (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{ width: 24, height: 24, borderRadius: "var(--radius, 4px)", backgroundColor: "var(--badge-gray-bg, #f9fafb)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <div style={{ width: 6, height: 6, borderRadius: "50%", backgroundColor: "var(--badge-gray-text, #344054)" }} />
              </div>
              <span style={sectionTitle}>Completed</span>
              <span style={{ fontSize: 12, color: "var(--muted-foreground)", fontFamily: FG }}>
                ({completedMissions.length})
              </span>
            </div>
            {completedMissions.map((m) => (
              <MissionCard key={m.id} mission={m} onClick={() => navigate(`/field/missions/${m.id}`)} />
            ))}
          </div>
        )}

        {/* Empty state */}
        {missions.length === 0 && (
          <div style={{ padding: 40, textAlign: "center" }}>
            <Target style={{ width: 40, height: 40, color: "var(--muted-foreground)", opacity: 0.4, margin: "0 auto 12px" }} />
            <div style={{ fontSize: 14, fontWeight: 600, color: "var(--foreground)" }}>No Missions</div>
            <div style={{ fontSize: 12, color: "var(--muted-foreground)", marginTop: 4 }}>
              Incoming missions will appear here.
            </div>
          </div>
        )}
      </div>
    </>
  );
}

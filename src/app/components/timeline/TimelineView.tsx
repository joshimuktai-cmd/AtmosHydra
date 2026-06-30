/**
 * TimelineView — Simplified operational timeline for the map.
 *
 * Three layers only:
 *  1. Event timeline strip — color-coded dots for operational events
 *  2. Scrubber + playback — time bar with now-marker, play/pause, speed, skip
 *  3. Conflict indicators — severity-colored segments on the timeline bar
 *
 * All styling: CSS variables from theme.css. Typography: Figtree only. 4px grid.
 */

import React, { useState, useCallback, useRef, useEffect, useMemo } from "react";
import {
  X, Play, Pause, SkipBack, SkipForward, Clock,
  AlertTriangle, Zap, Radio, Shield, Navigation, Target,
  ChevronRight,
} from "lucide-react";
import { StatusBadge, type BadgeColorFamily } from "../shared/StatusBadge";
import {
  operationalTimelineEvents,
  type TimelineEventType,
} from "../../data/mock-data";

const FG = "'Figtree', sans-serif";

/* ===================================================================
   TYPES
   =================================================================== */
export type ConflictSeverity = "Critical" | "High" | "Medium";
export type ConflictType =
  | "Frequency Conflict"
  | "Antenna Lobe Intersection"
  | "Spatial Conflict"
  | "Altitude Band Conflict"
  | "Unauthorized Incursion"
  | "Coverage Gap"
  | "Deviation Event";

export interface TimelineConflict {
  id: string;
  type: ConflictType;
  severity: ConflictSeverity;
  startMin: number;
  endMin: number;
  linkedMissions: string[];
  summary: string;
}

interface TimelineEvent {
  id: string;
  timeMin: number;
  label: string;
  category: EventCategory;
  eventType: string;
  actor: string;
  linkedObjectType?: "mission" | "threat" | "asset";
  linkedObjectId?: string;
}

type EventCategory = "Intel" | "Threat" | "Mission" | "Engagement" | "Outcome" | "Swarm" | "Comms";

/* ===================================================================
   DATA
   =================================================================== */
function eventTypeToCategory(et: TimelineEventType): EventCategory {
  if (et.startsWith("INTEL_")) return "Intel";
  if (et === "SWARM_DETECTED" || et === "SWARM_NEUTRALISED") return "Swarm";
  if (et === "COMMS_SESSION_STARTED" || et === "COMMS_SESSION_ENDED") return "Comms";
  if (et.startsWith("THREAT_")) return "Threat";
  if (et === "DRONE_ENGAGED") return "Engagement";
  if (et === "DRONE_DISRUPTED" || et === "DRONE_NEUTRALIZED" || et === "MISSION_COMPLETED") return "Outcome";
  if (et.startsWith("MISSION_") || et.startsWith("ASSET_") || et.startsWith("DRONE_")) return "Mission";
  if (et.startsWith("AAR_")) return "Outcome";
  return "Mission";
}

const EVENTS: TimelineEvent[] = operationalTimelineEvents.map((oe) => {
  const d = new Date(oe.timestamp);
  return {
    id: oe.event_id,
    timeMin: d.getUTCHours() * 60 + d.getUTCMinutes(),
    label: oe.summary,
    category: eventTypeToCategory(oe.event_type),
    eventType: oe.event_type,
    actor: oe.actor,
    linkedObjectType:
      oe.linked_entity_type === "mission" ? "mission" :
      oe.linked_entity_type === "threat" ? "threat" :
      oe.linked_entity_type === "asset" ? "asset" : undefined,
    linkedObjectId: oe.linked_entity_id || undefined,
  };
}).sort((a, b) => a.timeMin - b.timeMin);

const CONFLICTS: TimelineConflict[] = [
  { id: "CF_001", type: "Frequency Conflict", severity: "High", startMin: 401, endMin: 404, linkedMissions: ["M_1001"], summary: "Overlapping 2.4 GHz — jammer vs. drone C2 link" },
  { id: "CF_002", type: "Antenna Lobe Intersection", severity: "Critical", startMin: 408, endMin: 413, linkedMissions: ["M_1001"], summary: "Friendly corridor intersects jamming sector" },
  { id: "CF_003", type: "Deviation Event", severity: "Critical", startMin: 418, endMin: 420, linkedMissions: ["M_1001"], summary: "Frequency drift — exceeded band by 12 MHz" },
  { id: "CF_004", type: "Coverage Gap", severity: "Medium", startMin: 500, endMin: 515, linkedMissions: [], summary: "No C-UAS coverage in Zone C-7" },
  { id: "CF_005", type: "Spatial Conflict", severity: "High", startMin: 540, endMin: 548, linkedMissions: ["M_1002", "M_1003"], summary: "Corridor overlap at FL180" },
  { id: "CF_006", type: "Unauthorized Incursion", severity: "Critical", startMin: 570, endMin: 575, linkedMissions: [], summary: "Unidentified track entered Zone A-1" },
];

/* ===================================================================
   STYLING MAPS
   =================================================================== */
const CAT_COLOR: Record<EventCategory, string> = {
  Intel: "var(--chart-amber)",
  Threat: "var(--chart-red)",
  Mission: "var(--chart-indigo)",
  Engagement: "var(--chart-cyan)",
  Outcome: "var(--chart-green)",
  Swarm: "var(--chart-red)",
  Comms: "var(--chart-violet)",
};

const CAT_BADGE: Record<EventCategory, BadgeColorFamily> = {
  Intel: "warning",
  Threat: "error",
  Mission: "indigo",
  Engagement: "cyan",
  Outcome: "success",
  Swarm: "error",
  Comms: "purple",
};

const SEV_COLOR: Record<ConflictSeverity, string> = {
  Critical: "var(--chart-red)",
  High: "var(--chart-amber)",
  Medium: "var(--chart-slate)",
};

const HIGHLIGHT_MARKERS = [
  { label: "Threat Detected", eventType: "THREAT_CREATED", color: "var(--chart-red)" },
  { label: "Mission Started", eventType: "MISSION_STARTED", color: "var(--chart-indigo)" },
  { label: "Drone Neutralised", eventType: "DRONE_NEUTRALIZED", color: "var(--chart-green)" },
  { label: "Drone Escaped", eventType: "THREAT_LOST", color: "var(--chart-slate)" },
] as const;

const SPEED_OPTIONS = [1, 2, 4, 8] as const;
type SpeedOption = (typeof SPEED_OPTIONS)[number];

/* ===================================================================
   HELPERS
   =================================================================== */
function minToTime(m: number): string {
  const h = Math.floor(m / 60) % 24;
  const mm = m % 60;
  return `${String(h).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

function formatEventType(et: string): string {
  return et.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase()).replace(/\bCuas\b/, "C-UAS").replace(/\bAar\b/, "AAR");
}

/* ===================================================================
   MAIN COMPONENT
   =================================================================== */
export interface TimelineViewProps {
  timeMode: "Live" | "Replay";
  onTimeModeChange: (mode: "Live" | "Replay") => void;
  onClose: () => void;
  onOpenDrawer?: (type: string, id: string) => void;
  onMapJumpToTime?: (minutes: number) => void;
}

export function TimelineView({
  timeMode,
  onTimeModeChange,
  onClose,
  onOpenDrawer,
  onMapJumpToTime,
}: TimelineViewProps) {
  // Default to the midpoint of actual event data so dots are visible on load
  const eventMidpoint = useMemo(() => {
    if (EVENTS.length === 0) return 840;
    const minT = Math.min(...EVENTS.map((e) => e.timeMin));
    const maxT = Math.max(...EVENTS.map((e) => e.timeMin));
    return Math.round((minT + maxT) / 2);
  }, []);
  const [nowMin, setNowMin] = useState(eventMidpoint);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<SpeedOption>(1);
  const [hoveredEvent, setHoveredEvent] = useState<string | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<string | null>(null);
  const [hoveredConflict, setHoveredConflict] = useState<string | null>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  // Timeline window: show 6h window centred on nowMin
  const windowSize = 360; // 6 hours
  const windowStart = Math.max(0, nowMin - windowSize / 2);
  const windowEnd = Math.min(1440, windowStart + windowSize);

  // Visible events in current window
  const visibleEvents = useMemo(
    () => EVENTS.filter((e) => e.timeMin >= windowStart && e.timeMin <= windowEnd),
    [windowStart, windowEnd]
  );

  // Visible conflicts
  const visibleConflicts = useMemo(
    () => CONFLICTS.filter((c) => c.endMin >= windowStart && c.startMin <= windowEnd),
    [windowStart, windowEnd]
  );

  // Playback tick
  useEffect(() => {
    if (!playing) return;
    const iv = setInterval(() => {
      setNowMin((prev) => {
        const next = prev + speed;
        return next > 1440 ? 0 : next;
      });
    }, 1000);
    return () => clearInterval(iv);
  }, [playing, speed]);

  // Click on track to scrub
  const handleTrackClick = useCallback(
    (e: React.MouseEvent) => {
      if (!trackRef.current) return;
      const rect = trackRef.current.getBoundingClientRect();
      const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const min = Math.round(windowStart + pct * (windowEnd - windowStart));
      setNowMin(min);
      if (timeMode === "Live") onTimeModeChange("Replay");
      onMapJumpToTime?.(min);
    },
    [windowStart, windowEnd, timeMode, onTimeModeChange, onMapJumpToTime]
  );

  // Skip to prev/next event
  const skipTo = useCallback(
    (dir: -1 | 1) => {
      const sorted = [...EVENTS].sort((a, b) => a.timeMin - b.timeMin);
      if (dir === 1) {
        const next = sorted.find((e) => e.timeMin > nowMin);
        if (next) setNowMin(next.timeMin);
      } else {
        const prev = [...sorted].reverse().find((e) => e.timeMin < nowMin);
        if (prev) setNowMin(prev.timeMin);
      }
      if (timeMode === "Live") onTimeModeChange("Replay");
    },
    [nowMin, timeMode, onTimeModeChange]
  );

  const jumpToNearest = useCallback(
    (evtType: string) => {
      const matching = EVENTS.filter((e) => e.eventType === evtType);
      if (matching.length === 0) return;
      const nearest = matching.reduce((best, e) =>
        Math.abs(e.timeMin - nowMin) < Math.abs(best.timeMin - nowMin) ? e : best
      );
      setNowMin(nearest.timeMin);
      setSelectedEvent(nearest.id);
      if (timeMode === "Live") onTimeModeChange("Replay");
      onMapJumpToTime?.(nearest.timeMin);
    },
    [nowMin, timeMode, onTimeModeChange, onMapJumpToTime]
  );

  const nowPct = ((nowMin - windowStart) / (windowEnd - windowStart)) * 100;

  const selectedEvt = selectedEvent ? EVENTS.find((e) => e.id === selectedEvent) : null;

  return (
    <>
    {/* Injected styles for hover/press/animation states */}
    <style>{`
      @keyframes tlBlink {
        0%, 100% { opacity: 1; }
        50% { opacity: 0.3; }
      }
      .tl-jump-btn:not(:disabled):hover {
        transform: translateY(-0.5px);
        box-shadow: 0 2px 8px rgba(0,0,0,0.06) !important;
        filter: brightness(1.05);
      }
      .tl-ctrl-btn:hover {
        background-color: var(--secondary) !important;
        transform: scale(1.05) !important;
      }
      .tl-ctrl-btn:active {
        transform: scale(0.93) !important;
      }
      .tl-speed-btn:hover {
        background-color: var(--secondary) !important;
      }
      .tl-action-btn:hover {
        background-color: var(--secondary) !important;
        border-color: var(--border) !important;
        transform: translateY(-0.5px);
        box-shadow: 0 4px 16px rgba(0,0,0,0.08) !important;
      }
    `}</style>
    <div
      className="absolute"
      style={{
        bottom: 72,
        left: "50%",
        transform: "translateX(-50%)",
        width: "min(1100px, calc(100% - 32px))",
        backgroundColor: "var(--card)",
        border: "1px solid color-mix(in srgb, var(--border) 80%, transparent)",
        borderRadius: 10,
        boxShadow: "0 8px 32px rgba(0,0,0,0.12), 0 0 0 1px rgba(0,0,0,0.04)",
        fontFamily: FG,
        zIndex: 20,
        overflow: "hidden",
      }}
    >
      {/* ── Header ── */}
      <div
        className="flex items-center"
        style={{
          padding: "var(--space-2) var(--space-4)",
          borderBottom: "1px solid var(--border)",
          gap: "var(--space-3)",
          height: 44,
        }}
      >
        <Clock style={{ width: 14, height: 14, color: "var(--chart-indigo)", flexShrink: 0 }} />
        <span style={{ fontSize: 12, fontWeight: 700, fontFamily: FG, color: "var(--foreground)", letterSpacing: "0.04em", textTransform: "uppercase" as const }}>
          Timeline
        </span>

        {/* Live / Replay toggle */}
        <div
          style={{
            display: "flex", gap: 4, padding: 4,
            backgroundColor: "var(--secondary)", borderRadius: 6,
            border: "1px solid color-mix(in srgb, var(--border) 60%, transparent)",
          }}
        >
          {(["Live", "Replay"] as const).map((m) => (
            <button
              key={m}
              onClick={() => {
                onTimeModeChange(m);
                if (m === "Live") { setPlaying(false); setNowMin(840); }
              }}
              style={{
                padding: "4px 12px", border: "none", borderRadius: 4,
                fontSize: 12, fontFamily: FG, fontWeight: 600, cursor: "pointer",
                color: timeMode === m ? "var(--foreground)" : "var(--muted-foreground)",
                backgroundColor: timeMode === m ? "var(--card)" : "transparent",
                boxShadow: timeMode === m ? "0 1px 3px rgba(0,0,0,0.04), 0 0 0 0.5px rgba(0,0,0,0.03)" : "none",
                transition: "all 140ms ease",
              }}
            >
              {m}
            </button>
          ))}
        </div>

        {/* Current time */}
        <span
          style={{
            fontSize: 12, fontWeight: 700, fontFamily: FG,
            fontVariantNumeric: "tabular-nums",
            color: "var(--foreground)",
            backgroundColor: "var(--secondary)", padding: "4px 8px",
            borderRadius: 4, border: "1px solid var(--border)",
            boxShadow: "0 1px 3px rgba(0,0,0,0.04), 0 0 0 0.5px rgba(0,0,0,0.03)",
          }}
        >
          {minToTime(nowMin)} UTC
        </span>

        {/* Live / Replay mode pill */}
        <span
          style={{
            display: "inline-flex", alignItems: "center", gap: 4,
            padding: "4px 8px", borderRadius: 4,
            fontSize: 8, fontWeight: 700, fontFamily: FG,
            letterSpacing: "0.04em",
            backgroundColor: timeMode === "Live"
              ? "color-mix(in srgb, #17B26A 12%, transparent)"
              : "color-mix(in srgb, #6172F3 12%, transparent)",
            border: timeMode === "Live"
              ? "1px solid color-mix(in srgb, #17B26A 18%, transparent)"
              : "1px solid color-mix(in srgb, #6172F3 18%, transparent)",
            color: timeMode === "Live" ? "#17B26A" : "#6172F3",
          }}
        >
          {timeMode === "Live" && (
            <span style={{
              width: 6, height: 6, borderRadius: "50%",
              backgroundColor: "#17B26A",
              animation: "tlBlink 1.4s ease-in-out infinite",
            }} />
          )}
          {timeMode === "Live" ? "LIVE" : "REPLAY"}
        </span>

        {/* Playback controls */}
        <div className="flex items-center" style={{ gap: "var(--space-1)" }}>
          <ControlBtn icon={SkipBack} onClick={() => skipTo(-1)} title="Previous event" />
          <ControlBtn
            icon={playing ? Pause : Play}
            onClick={() => { setPlaying(!playing); if (timeMode === "Live") onTimeModeChange("Replay"); }}
            title={playing ? "Pause" : "Play"}
            accent
          />
          <ControlBtn icon={SkipForward} onClick={() => skipTo(1)} title="Next event" />
        </div>

        {/* Speed */}
        <div className="flex items-center" style={{ gap: 4 }}>
          {SPEED_OPTIONS.map((s) => (
            <button
              key={s}
              onClick={() => setSpeed(s)}
              className="tl-speed-btn"
              style={{
                width: 28, height: 22, borderRadius: 4,
                fontSize: 12, fontFamily: FG, fontWeight: 600, cursor: "pointer",
                color: speed === s ? "#6172F3" : "var(--muted-foreground)",
                backgroundColor: speed === s
                  ? "color-mix(in srgb, #6172F3 10%, transparent)"
                  : "transparent",
                border: speed === s
                  ? "1px solid color-mix(in srgb, #6172F3 22%, transparent)"
                  : "1px solid transparent",
                transition: "all 140ms ease",
              }}
            >
              {s}x
            </button>
          ))}
        </div>

        {/* Spacer + event count + close */}
        <div style={{ flex: 1 }} />
        <span style={{ fontSize: 12, fontWeight: 500, fontFamily: FG, color: "var(--muted-foreground)", fontVariantNumeric: "tabular-nums" }}>
          {visibleEvents.length} events · {visibleConflicts.length} conflicts
        </span>
        <button
          onClick={onClose}
          className="tl-action-btn"
          style={{
            width: 28, height: 28, display: "flex", alignItems: "center", justifyContent: "center",
            border: "1px solid #EAECF0", backgroundColor: "var(--card)",
            borderRadius: 6, cursor: "pointer",
            boxShadow: "0 1px 3px rgba(0,0,0,0.04), 0 0 0 0.5px rgba(0,0,0,0.03)",
            transition: "all 140ms ease",
          }}
        >
          <X style={{ width: 14, height: 14, color: "var(--muted-foreground)" }} />
        </button>
      </div>

      {/* ── Timeline Track ── */}
      <div style={{ padding: "var(--space-3) var(--space-4) var(--space-2)" }}>
        {/* Time labels */}
        <div className="flex" style={{ justifyContent: "space-between", marginBottom: 4 }}>
          {Array.from({ length: 7 }, (_, i) => {
            const t = windowStart + i * (windowSize / 6);
            return (
              <span key={i} style={{ fontSize: 12, fontWeight: 500, fontFamily: FG, color: "var(--muted-foreground)", fontVariantNumeric: "tabular-nums" }}>
                {minToTime(Math.round(t))}
              </span>
            );
          })}
        </div>

        {/* Event track — dots only, clean background */}
        <div
          ref={trackRef}
          onClick={handleTrackClick}
          style={{
            position: "relative",
            height: 40,
            borderRadius: "6px 6px 0 0",
            backgroundColor: "var(--secondary)",
            border: "1px solid var(--border)",
            borderBottom: "none",
            cursor: "crosshair",
            overflow: "visible",
          }}
        >
          {/* Event dots */}
          {visibleEvents.map((evt) => {
            const pct = ((evt.timeMin - windowStart) / (windowEnd - windowStart)) * 100;
            const isHovered = hoveredEvent === evt.id;
            const isSelected = selectedEvent === evt.id;
            return (
              <div
                key={evt.id}
                onMouseEnter={() => setHoveredEvent(evt.id)}
                onMouseLeave={() => setHoveredEvent(null)}
                onClick={(e) => { e.stopPropagation(); setSelectedEvent(selectedEvent === evt.id ? null : evt.id); }}
                style={{
                  position: "absolute",
                  left: `${pct}%`,
                  top: "50%",
                  transform: `translate(-50%, -50%) scale(${isHovered || isSelected ? 1.3 : 1})`,
                  width: 10, height: 10,
                  borderRadius: "50%",
                  backgroundColor: CAT_COLOR[evt.category],
                  border: isSelected ? "2px solid var(--foreground)" : "2px solid var(--card)",
                  boxShadow: isSelected ? "0 0 0 3px " + CAT_COLOR[evt.category] + "40" : "var(--elevation-xs)",
                  cursor: "pointer",
                  zIndex: isHovered || isSelected ? 10 : 3,
                  transition: "transform 150ms, box-shadow 150ms",
                }}
              />
            );
          })}

          {/* NOW scrubber line */}
          {nowPct >= 0 && nowPct <= 100 && (
            <div
              style={{
                position: "absolute",
                left: `${nowPct}%`,
                top: -4,
                bottom: -4,
                width: 2,
                backgroundColor: "var(--foreground)",
                boxShadow: "0 0 6px rgba(0,0,0,0.15)",
                zIndex: 12,
                pointerEvents: "none",
              }}
            >
              {/* Diamond marker at top */}
              <svg
                width="8" height="8"
                viewBox="0 0 8 8"
                style={{
                  position: "absolute", top: -2, left: "50%", transform: "translateX(-50%)",
                }}
              >
                <polygon points="4,0 8,4 4,8 0,4" fill="var(--foreground)" />
              </svg>
            </div>
          )}

          {/* Hover tooltip for events */}
          {hoveredEvent && !selectedEvent && (() => {
            const evt = EVENTS.find((e) => e.id === hoveredEvent);
            if (!evt) return null;
            const pct = ((evt.timeMin - windowStart) / (windowEnd - windowStart)) * 100;
            return (
              <div
                style={{
                  position: "absolute",
                  left: `${pct}%`,
                  bottom: "calc(100% + 8px)",
                  transform: "translateX(-50%)",
                  padding: "8px 12px",
                  backgroundColor: "var(--card)",
                  border: "1px solid var(--border)",
                  borderRadius: "var(--radius)",
                  boxShadow: "var(--elevation-md)",
                  whiteSpace: "nowrap",
                  zIndex: 20,
                  pointerEvents: "none",
                  maxWidth: 280,
                }}
              >
                <div className="flex items-center" style={{ gap: 8, marginBottom: 4 }}>
                  <div style={{ width: 6, height: 6, borderRadius: "50%", backgroundColor: CAT_COLOR[evt.category], flexShrink: 0 }} />
                  <span style={{ fontSize: "var(--text-2xs)", fontWeight: 600, color: "var(--foreground)", fontFamily: FG }}>
                    {formatEventType(evt.eventType)}
                  </span>
                  <span style={{ fontSize: 12, color: "var(--muted-foreground)", fontFamily: FG }}>
                    {minToTime(evt.timeMin)}
                  </span>
                </div>
                <div style={{ fontSize: 12, color: "var(--muted-foreground)", fontFamily: FG, whiteSpace: "normal", lineHeight: "14px" }}>
                  {evt.label}
                </div>
              </div>
            );
          })()}

          {/* Hover tooltip for conflicts */}
          {hoveredConflict && (() => {
            const c = CONFLICTS.find((cf) => cf.id === hoveredConflict);
            if (!c) return null;
            const pct = ((c.startMin - windowStart) / (windowEnd - windowStart)) * 100;
            return (
              <div
                style={{
                  position: "absolute",
                  left: `${Math.min(pct, 80)}%`,
                  bottom: "calc(100% + 8px)",
                  transform: "translateX(-30%)",
                  padding: "8px 12px",
                  backgroundColor: "var(--card)",
                  border: `1px solid ${SEV_COLOR[c.severity]}`,
                  borderRadius: "var(--radius)",
                  boxShadow: "var(--elevation-md)",
                  zIndex: 20,
                  pointerEvents: "none",
                  maxWidth: 260,
                }}
              >
                <div className="flex items-center" style={{ gap: 8, marginBottom: 4 }}>
                  <AlertTriangle style={{ width: 10, height: 10, color: SEV_COLOR[c.severity] }} />
                  <span style={{ fontSize: "var(--text-2xs)", fontWeight: 600, color: SEV_COLOR[c.severity], fontFamily: FG }}>
                    {c.type}
                  </span>
                  <StatusBadge label={c.severity} color={c.severity === "Critical" ? "error" : c.severity === "High" ? "warning" : "gray"} />
                </div>
                <div style={{ fontSize: 12, color: "var(--muted-foreground)", fontFamily: FG, whiteSpace: "normal", lineHeight: "14px" }}>
                  {c.summary}
                </div>
              </div>
            );
          })()}
        </div>

        {/* Conflict strip — separate thin bar below the event track */}
        <div
          style={{
            position: "relative",
            height: 8,
            backgroundColor: "color-mix(in srgb, var(--secondary) 60%, var(--background))",
            border: "1px solid var(--border)",
            borderTop: "none",
            borderRadius: "0 0 6px 6px",
            overflow: "hidden",
          }}
        >
          {visibleConflicts.map((c) => {
            const leftPct = Math.max(0, ((c.startMin - windowStart) / (windowEnd - windowStart)) * 100);
            const widthPct = Math.max(0.8, ((Math.min(c.endMin, windowEnd) - Math.max(c.startMin, windowStart)) / (windowEnd - windowStart)) * 100);
            const isHov = hoveredConflict === c.id;
            return (
              <div
                key={c.id}
                onMouseEnter={() => setHoveredConflict(c.id)}
                onMouseLeave={() => setHoveredConflict(null)}
                style={{
                  position: "absolute", top: 1, bottom: 1,
                  left: `${leftPct}%`, width: `${widthPct}%`,
                  borderRadius: 2,
                  backgroundColor: SEV_COLOR[c.severity],
                  opacity: isHov ? 1 : 0.6,
                  boxShadow: isHov ? `0 0 4px color-mix(in srgb, ${SEV_COLOR[c.severity]} 30%, transparent)` : "none",
                  transition: "all 160ms ease",
                  cursor: "pointer",
                }}
              />
            );
          })}
        </div>

        {/* Category legend — compact row */}
        <div className="flex items-center" style={{ gap: 12, marginTop: 8, flexWrap: "wrap" }}>
          {(Object.keys(CAT_COLOR) as EventCategory[]).map((cat) => (
            <div key={cat} className="flex items-center" style={{ gap: 4 }}>
              <div style={{
                width: 5, height: 5, borderRadius: "50%",
                backgroundColor: CAT_COLOR[cat],
                border: `0.6px solid color-mix(in srgb, ${CAT_COLOR[cat]} 30%, transparent)`,
              }} />
              <span style={{ fontSize: 8, fontWeight: 500, color: "var(--muted-foreground)", fontFamily: FG }}>{cat}</span>
            </div>
          ))}
          <div className="flex items-center" style={{ gap: 4 }}>
            <div style={{ width: 10, height: 3, borderRadius: 2, backgroundColor: "var(--chart-red)", opacity: 0.5 }} />
            <span style={{ fontSize: 8, fontWeight: 500, color: "var(--muted-foreground)", fontFamily: FG }}>Conflict</span>
          </div>
        </div>

        {/* Separator between legend and markers */}
        <div style={{ height: 1, backgroundColor: "#EAECF0", marginTop: 4, marginBottom: 4 }} />

        {/* Jump-to highlight markers */}
        <div className="flex items-center" style={{ gap: 8, marginTop: 0 }}>
          {HIGHLIGHT_MARKERS.map((m) => {
            const hasEvents = EVENTS.some((e) => e.eventType === m.eventType);
            return (
              <button
                key={m.eventType}
                onClick={() => jumpToNearest(m.eventType)}
                disabled={!hasEvents}
                className="tl-jump-btn"
                style={{
                  display: "inline-flex", alignItems: "center", gap: 4,
                  padding: "4px 12px", borderRadius: 4,
                  border: hasEvents
                    ? `1px solid color-mix(in srgb, ${m.color} 22%, transparent)`
                    : "1px solid color-mix(in srgb, var(--border) 50%, transparent)",
                  backgroundColor: hasEvents
                    ? `color-mix(in srgb, ${m.color} 10%, transparent)`
                    : "transparent",
                  fontSize: 12, fontFamily: FG, fontWeight: 600,
                  color: hasEvents ? m.color : "var(--muted-foreground)",
                  opacity: hasEvents ? 1 : 0.35,
                  cursor: hasEvents ? "pointer" : "default",
                  transition: "all 160ms ease",
                }}
              >
                <div style={{ width: 5, height: 5, borderRadius: "50%", backgroundColor: m.color, flexShrink: 0 }} />
                {m.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Selected Event Detail ── */}
      {selectedEvt && (
        <div
          style={{
            padding: "var(--space-3) var(--space-4)",
            borderTop: "1px solid var(--border)",
            backgroundColor: "var(--background)",
            display: "flex", alignItems: "flex-start", gap: "var(--space-3)",
          }}
        >
          {/* Color indicator — thin strip */}
          <div style={{
            width: 3, height: 40, borderRadius: 2, flexShrink: 0,
            backgroundColor: CAT_COLOR[selectedEvt.category],
          }} />

          {/* Info */}
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="flex items-center" style={{ gap: "var(--space-2)", marginBottom: 4 }}>
              {/* Category badge with color-mix */}
              <span style={{
                display: "inline-flex", alignItems: "center", gap: 4,
                padding: "4px 8px", borderRadius: 4,
                fontSize: 12, fontWeight: 600, fontFamily: FG,
                backgroundColor: `color-mix(in srgb, ${CAT_COLOR[selectedEvt.category]} 12%, transparent)`,
                border: `1px solid color-mix(in srgb, ${CAT_COLOR[selectedEvt.category]} 18%, transparent)`,
                color: CAT_COLOR[selectedEvt.category],
              }}>
                <span style={{ width: 5, height: 5, borderRadius: "50%", backgroundColor: CAT_COLOR[selectedEvt.category] }} />
                {selectedEvt.category}
              </span>
              <span style={{ fontSize: 12, fontWeight: 600, color: "var(--foreground)", fontFamily: FG }}>
                {formatEventType(selectedEvt.eventType)}
              </span>
              <span style={{ fontSize: 12, fontWeight: 500, fontFamily: FG, color: "var(--muted-foreground)", fontVariantNumeric: "tabular-nums" }}>
                {minToTime(selectedEvt.timeMin)} UTC
              </span>
            </div>
            <div style={{ fontSize: 12, fontWeight: 500, color: "var(--muted-foreground)", fontFamily: FG, lineHeight: "18px" }}>
              {selectedEvt.label}
            </div>
            <div style={{ fontSize: 12, fontWeight: 400, color: "var(--muted-foreground)", fontFamily: FG, marginTop: 4 }}>
              {selectedEvt.actor}
            </div>
          </div>

          {/* Action: open linked entity */}
          {selectedEvt.linkedObjectId && (
            <button
              onClick={() => {
                const type = selectedEvt.linkedObjectType;
                const id = selectedEvt.linkedObjectId!;
                if (type === "mission") onOpenDrawer?.("mission-detail", id);
                else if (type === "threat") onOpenDrawer?.("threat-detail", id);
                setSelectedEvent(null);
              }}
              className="tl-action-btn"
              style={{
                height: 28, padding: "0 12px",
                display: "inline-flex", alignItems: "center", gap: 4,
                border: "1px solid #EAECF0", borderRadius: 4,
                backgroundColor: "var(--card)", color: "var(--foreground)",
                fontSize: 12, fontFamily: FG, fontWeight: 600,
                cursor: "pointer", whiteSpace: "nowrap", flexShrink: 0,
                boxShadow: "0 1px 3px rgba(0,0,0,0.04), 0 0 0 0.5px rgba(0,0,0,0.03)",
                transition: "all 140ms ease",
              }}
            >
              Open {selectedEvt.linkedObjectType}
              <ChevronRight style={{ width: 10, height: 10 }} />
            </button>
          )}

          {/* Close selection */}
          <button
            onClick={() => setSelectedEvent(null)}
            className="tl-action-btn"
            style={{
              width: 24, height: 24, display: "flex", alignItems: "center", justifyContent: "center",
              border: "1px solid #EAECF0", borderRadius: 4,
              backgroundColor: "var(--card)", cursor: "pointer", flexShrink: 0,
              boxShadow: "0 1px 3px rgba(0,0,0,0.04), 0 0 0 0.5px rgba(0,0,0,0.03)",
              transition: "all 140ms ease",
            }}
          >
            <X style={{ width: 12, height: 12, color: "var(--muted-foreground)" }} />
          </button>
        </div>
      )}
    </div>
    </>
  );
}

/* ===================================================================
   CONTROL BUTTON
   =================================================================== */
function ControlBtn({
  icon: Icon,
  onClick,
  title,
  accent,
}: {
  icon: React.ElementType;
  onClick: () => void;
  title: string;
  accent?: boolean;
}) {
  const [pressed, setPressed] = React.useState(false);
  return (
    <button
      onClick={onClick}
      onMouseDown={() => setPressed(true)}
      onMouseUp={() => setPressed(false)}
      onMouseLeave={() => setPressed(false)}
      title={title}
      className="tl-ctrl-btn"
      style={{
        width: 28, height: 28,
        display: "flex", alignItems: "center", justifyContent: "center",
        border: accent
          ? "1px solid color-mix(in srgb, #17B26A 22%, transparent)"
          : "1px solid transparent",
        borderRadius: 6,
        backgroundColor: accent
          ? "color-mix(in srgb, #17B26A 10%, transparent)"
          : "var(--card)",
        color: accent ? "#17B26A" : "var(--foreground)",
        cursor: "pointer",
        transform: pressed ? "scale(0.93)" : "scale(1)",
        transition: "all 140ms ease",
      }}
    >
      <Icon style={{ width: 14, height: 14 }} />
    </button>
  );
}

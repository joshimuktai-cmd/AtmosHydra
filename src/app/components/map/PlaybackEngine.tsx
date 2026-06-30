/**
 * PlaybackEngine — Reusable scenario/history playback UI.
 *
 * Used by SimulatorPanel and HistoryPanel. Renders the full playback
 * chrome: header, phase pills, progress bar, current/next indicator,
 * advance/perturb buttons, multi-track lane overview, actor detail,
 * and scrollable event feed.
 *
 * All styling: CSS variables from theme.css. Typography: Figtree only. 4px grid.
 */

import React, { useState, useCallback } from "react";
import {
  Play,
  Pause,
  SkipForward,
  AlertTriangle,
  Target,
  Navigation,
  Zap,
} from "lucide-react";
import { StatusBadge } from "../shared/StatusBadge";
import {
  type ScenarioEvent,
  type EngagementPhase,
  PHASE_CONFIG,
  ACTOR_CONFIG,
  TRACK_LANE_PHASES,
  INTEL_LANE_PHASES,
  STRIKE_LANE_PHASES,
} from "./playback-data";

const FG = "'Figtree', sans-serif";

/* ===================================================================
   HELPERS
   =================================================================== */

function minToShort(min: number) {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

function SmallIconButton({
  children,
  title,
  onClick,
  active,
}: {
  children: React.ReactNode;
  title: string;
  onClick: () => void;
  active?: boolean;
}) {
  return (
    <button
      className="flex items-center justify-center transition-colors"
      style={{
        width: 28,
        height: 28,
        borderRadius: "var(--radius)",
        border: active ? "1px solid var(--border)" : "1px solid transparent",
        backgroundColor: active ? "var(--secondary)" : "transparent",
        cursor: "pointer",
        padding: 0,
        color: active ? "var(--foreground)" : "var(--card-foreground)",
      }}
      title={title}
      onClick={onClick}
      onMouseEnter={(e) => {
        if (!active) e.currentTarget.style.backgroundColor = "var(--secondary)";
      }}
      onMouseLeave={(e) => {
        if (!active) e.currentTarget.style.backgroundColor = "transparent";
      }}
    >
      {children}
    </button>
  );
}

/* ===================================================================
   PROPS
   =================================================================== */

export interface PlaybackEngineProps {
  events: ScenarioEvent[];
  nowMin: number;
  onNowMinChange: (min: number) => void;
  onMapJumpToTime?: (min: number) => void;
  onOpenDrawer?: (type: string, id: string) => void;
  playing: boolean;
  onPlayingChange: (playing: boolean) => void;
  mode: "simulator" | "history";
}

/* ===================================================================
   COMPONENT
   =================================================================== */

export function PlaybackEngine({
  events,
  nowMin,
  onNowMinChange,
  onMapJumpToTime,
  onOpenDrawer,
  playing,
  onPlayingChange,
  mode,
}: PlaybackEngineProps) {
  const [scenarioPlaying, setScenarioPlaying] = useState(false);

  const isHistory = mode === "history";
  const firstMin = events[0]?.timeMin || 0;
  const lastMin = events[events.length - 1]?.timeMin || firstMin;
  const progress =
    lastMin > firstMin
      ? Math.max(0, Math.min(100, ((nowMin - firstMin) / (lastMin - firstMin)) * 100))
      : 0;

  const phases: EngagementPhase[] = [...new Set(events.map((e) => e.phase))];

  // Current / next event
  const currentEvent = events.find(
    (e, i) => nowMin >= e.timeMin && (i === events.length - 1 || nowMin < events[i + 1].timeMin),
  );
  const currentIdx = currentEvent ? events.indexOf(currentEvent) : -1;
  const nextEvent =
    currentIdx >= 0 && currentIdx < events.length - 1 ? events[currentIdx + 1] : null;
  const st = currentEvent?.state;
  const lp = st?.laneProgress || { tracks: -1, intel: -1, strike: -1 };

  const handleTogglePlay = useCallback(() => {
    const next = !scenarioPlaying;
    setScenarioPlaying(next);
    if (next) {
      onNowMinChange(events[0]?.timeMin ?? 0);
      onPlayingChange(true);
    } else {
      onPlayingChange(false);
    }
  }, [scenarioPlaying, events, onNowMinChange, onPlayingChange]);

  const handleAdvance = useCallback(() => {
    if (nextEvent) {
      onNowMinChange(nextEvent.timeMin);
      onMapJumpToTime?.(nextEvent.timeMin);
    }
  }, [nextEvent, onNowMinChange, onMapJumpToTime]);

  const handleEventClick = useCallback(
    (timeMin: number) => {
      onNowMinChange(timeMin);
      onMapJumpToTime?.(timeMin);
    },
    [onNowMinChange, onMapJumpToTime],
  );

  /* ---------------------------------------------------------------
     RENDER
     --------------------------------------------------------------- */
  return (
    <div
      className="flex flex-col shrink-0 overflow-y-auto"
      style={{ width: "100%", fontFamily: FG }}
    >
      {/* ---- 1. Header ---- */}
      <div
        style={{
          padding: "var(--space-3) var(--space-4)",
          borderBottom: "1px solid var(--border)",
        }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center" style={{ gap: "var(--space-2)" }}>
            <div
              style={{
                width: 20,
                height: 20,
                borderRadius: "50%",
                background: isHistory
                  ? "linear-gradient(135deg, var(--chart-amber), var(--chart-red))"
                  : "linear-gradient(135deg, var(--chart-indigo), var(--chart-violet))",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <span style={{ fontSize: 12, color: "#fff" }}>
                {isHistory ? "\u25C9" : "\u26A1"}
              </span>
            </div>
            <span
              style={{
                fontSize: "var(--text-sm)",
                fontWeight: 600,
                color: "var(--foreground)",
              }}
            >
              {isHistory ? "Engagement Replay" : "Scenario Playback"}
            </span>
          </div>
          <SmallIconButton title={scenarioPlaying ? "Pause" : "Play"} onClick={handleTogglePlay}>
            {scenarioPlaying ? (
              <Pause style={{ width: 14, height: 14 }} />
            ) : (
              <Play style={{ width: 14, height: 14 }} />
            )}
          </SmallIconButton>
        </div>

        {/* ---- 2. Phase progress pills ---- */}
        <div
          className="flex items-center"
          style={{ gap: "var(--space-1)", marginTop: "var(--space-2)" }}
        >
          {phases.map((phase, pi) => {
            const phaseEvents = events.filter((e) => e.phase === phase);
            const phaseComplete = phaseEvents.every((e) => nowMin >= e.timeMin);
            const phaseActive =
              phaseEvents.some((e) => nowMin >= e.timeMin) && !phaseComplete;
            return (
              <React.Fragment key={phase}>
                {pi > 0 && (
                  <div
                    style={{
                      width: 12,
                      height: 1,
                      backgroundColor: phaseComplete
                        ? PHASE_CONFIG[phase].color
                        : "var(--border)",
                    }}
                  />
                )}
                <div
                  className="flex items-center"
                  style={{
                    gap: 4,
                    padding: "4px 8px",
                    borderRadius: 99,
                    fontSize: 12,
                    fontWeight: 600,
                    fontFamily: FG,
                    backgroundColor: phaseActive
                      ? PHASE_CONFIG[phase].bg
                      : phaseComplete
                        ? PHASE_CONFIG[phase].color
                        : "var(--secondary)",
                    color: phaseComplete
                      ? "#fff"
                      : phaseActive
                        ? PHASE_CONFIG[phase].color
                        : "var(--muted-foreground)",
                    border: phaseActive
                      ? `1px solid ${PHASE_CONFIG[phase].color}`
                      : "1px solid transparent",
                    whiteSpace: "nowrap",
                  }}
                >
                  {phaseComplete && <span style={{ fontSize: 8 }}>{"\u2713"}</span>}
                  {phase}
                </div>
              </React.Fragment>
            );
          })}
        </div>

        {/* ---- 3. Progress bar ---- */}
        <div
          style={{
            height: 2,
            borderRadius: 1,
            backgroundColor: "var(--border)",
            marginTop: "var(--space-2)",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              height: "100%",
              width: `${progress}%`,
              background: "linear-gradient(90deg, var(--chart-indigo), var(--chart-violet))",
              transition: "width 0.3s ease",
            }}
          />
        </div>
      </div>

      {/* ---- Multi-track section ---- */}
      <div style={{ borderBottom: "1px solid var(--border)" }}>
        {/* ---- 4. Current / Next indicator ---- */}
        <div
          style={{
            padding: "var(--space-2) var(--space-4)",
            backgroundColor: "var(--secondary)",
            fontSize: "var(--text-2xs)",
            fontFamily: FG,
          }}
        >
          <div className="flex items-center" style={{ gap: "var(--space-2)" }}>
            <span style={{ fontWeight: 600, color: "var(--foreground)" }}>Current:</span>
            <span style={{ color: "var(--muted-foreground)" }}>
              {currentEvent?.label || "\u2014"}
            </span>
          </div>
          <div className="flex items-center" style={{ gap: "var(--space-2)", marginTop: 4 }}>
            <span style={{ fontWeight: 600, color: "var(--foreground)" }}>Next:</span>
            <span style={{ color: "var(--muted-foreground)" }}>
              {nextEvent?.label || "\u2014 End \u2014"}
            </span>
          </div>
        </div>

        {/* ---- 5. Play / Advance / Perturb + breadcrumb ---- */}
        <div
          className="flex items-center"
          style={{
            padding: "var(--space-2) var(--space-4)",
            gap: "var(--space-2)",
            borderBottom: "1px solid var(--border)",
          }}
        >
          <SmallIconButton
            title={scenarioPlaying ? "Pause" : "Play"}
            onClick={() => {
              const next = !scenarioPlaying;
              setScenarioPlaying(next);
              onPlayingChange(next);
            }}
          >
            {scenarioPlaying ? (
              <Pause style={{ width: 12, height: 12 }} />
            ) : (
              <Play style={{ width: 12, height: 12 }} />
            )}
          </SmallIconButton>
          <button
            style={{
              fontSize: "var(--text-xs)",
              fontFamily: FG,
              fontWeight: 600,
              color: "var(--foreground)",
              backgroundColor: "var(--card)",
              border: "1px solid var(--border)",
              borderRadius: "var(--radius-button)",
              padding: "var(--space-1) var(--space-3)",
              cursor: "pointer",
              height: 28,
            }}
            onClick={handleAdvance}
          >
            Advance
          </button>
          <button
            style={{
              fontSize: "var(--text-xs)",
              fontFamily: FG,
              fontWeight: 600,
              color: "var(--chart-amber)",
              backgroundColor: "rgba(245,158,11,0.08)",
              border: "1px solid var(--chart-amber)",
              borderRadius: "var(--radius-button)",
              padding: "var(--space-1) var(--space-3)",
              cursor: "pointer",
              height: 28,
            }}
          >
            Perturb
          </button>
          {st?.phaseBreadcrumb && (
            <div
              className="flex items-center"
              style={{ marginLeft: "auto", gap: "var(--space-1)" }}
            >
              <StatusBadge
                label={st.phaseBreadcrumb}
                color={
                  st.phaseStatus === "completed"
                    ? "success"
                    : st.phaseStatus === "running"
                      ? "indigo"
                      : "gray"
                }
              />
            </div>
          )}
        </div>

        {/* ---- 6. TIMELINE OVERVIEW — multi-track lanes ---- */}
        <div style={{ padding: "var(--space-2) var(--space-4) var(--space-3)" }}>
          <span
            style={{
              fontSize: 12,
              fontWeight: 700,
              color: "var(--muted-foreground)",
              fontFamily: FG,
              textTransform: "uppercase",
              letterSpacing: "0.1em",
            }}
          >
            Timeline Overview
          </span>

          {/* TRACKS lane */}
          <div className="flex items-center" style={{ gap: 4, marginTop: "var(--space-2)" }}>
            <span
              style={{
                fontSize: 8,
                fontWeight: 700,
                color: "var(--muted-foreground)",
                fontFamily: FG,
                width: 52,
                flexShrink: 0,
                textTransform: "uppercase",
                letterSpacing: "0.05em",
              }}
            >
              Tracks
            </span>
            <div className="flex items-center" style={{ gap: 0, flex: 1 }}>
              {TRACK_LANE_PHASES.map((p, i) => (
                <div
                  key={p}
                  style={{
                    flex: 1,
                    height: 18,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor:
                      i <= lp.tracks ? "var(--chart-indigo)" : "var(--secondary)",
                    borderRadius:
                      i === 0
                        ? "3px 0 0 3px"
                        : i === TRACK_LANE_PHASES.length - 1
                          ? "0 3px 3px 0"
                          : 0,
                    fontSize: 8,
                    fontWeight: 600,
                    fontFamily: FG,
                    color: i <= lp.tracks ? "#fff" : "var(--muted-foreground)",
                  }}
                >
                  {p}
                </div>
              ))}
            </div>
          </div>

          {/* INTEL AI lane */}
          <div className="flex items-center" style={{ gap: 4, marginTop: 4 }}>
            <span
              style={{
                fontSize: 8,
                fontWeight: 700,
                color: "var(--muted-foreground)",
                fontFamily: FG,
                width: 52,
                flexShrink: 0,
                textTransform: "uppercase",
                letterSpacing: "0.05em",
              }}
            >
              Intel AI
            </span>
            <div className="flex items-center" style={{ gap: 0, flex: 1 }}>
              {INTEL_LANE_PHASES.map((p, i) => (
                <div
                  key={p}
                  style={{
                    flex: 1,
                    height: 18,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor:
                      i <= lp.intel ? "var(--chart-amber)" : "var(--secondary)",
                    borderRadius:
                      i === 0
                        ? "3px 0 0 3px"
                        : i === INTEL_LANE_PHASES.length - 1
                          ? "0 3px 3px 0"
                          : 0,
                    fontSize: 8,
                    fontWeight: 600,
                    fontFamily: FG,
                    color: i <= lp.intel ? "#fff" : "var(--muted-foreground)",
                  }}
                >
                  {p}
                </div>
              ))}
              <div style={{ flex: 5 }} />
            </div>
          </div>

          {/* STRIKE AI lane */}
          <div className="flex items-center" style={{ gap: 4, marginTop: 4 }}>
            <span
              style={{
                fontSize: 8,
                fontWeight: 700,
                color: "var(--muted-foreground)",
                fontFamily: FG,
                width: 52,
                flexShrink: 0,
                textTransform: "uppercase",
                letterSpacing: "0.05em",
              }}
            >
              Strike AI
            </span>
            <div className="flex items-center" style={{ gap: 0, flex: 1 }}>
              {STRIKE_LANE_PHASES.map((p, i) => (
                <div
                  key={p}
                  style={{
                    flex: 1,
                    height: 18,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor:
                      i <= lp.strike ? "var(--chart-violet)" : "var(--secondary)",
                    borderRadius:
                      i === 0
                        ? "3px 0 0 3px"
                        : i === STRIKE_LANE_PHASES.length - 1
                          ? "0 3px 3px 0"
                          : 0,
                    fontSize: 8,
                    fontWeight: 600,
                    fontFamily: FG,
                    color: i <= lp.strike ? "#fff" : "var(--muted-foreground)",
                  }}
                >
                  {p}
                </div>
              ))}
              <div style={{ flex: 5 }} />
            </div>
          </div>
        </div>

        {/* ---- 7. Actor detail panel ---- */}
        {st &&
          (st.adversary || st.intelAI || st.strikeAI) &&
          (() => {
            const actorTabs = [
              ...(st.adversary ? [{ key: "Adversary" as const, detail: st.adversary }] : []),
              ...(st.intelAI ? [{ key: "Intel AI" as const, detail: st.intelAI }] : []),
              ...(st.strikeAI ? [{ key: "Strike AI" as const, detail: st.strikeAI }] : []),
            ];
            const activeTab = actorTabs[0];
            if (!activeTab) return null;
            const cfg = ACTOR_CONFIG[activeTab.key];
            return (
              <div
                style={{
                  padding: "0 var(--space-4) var(--space-3)",
                  borderBottom: "1px solid var(--border)",
                }}
              >
                <div
                  className="flex items-center"
                  style={{ gap: "var(--space-2)", marginBottom: "var(--space-2)" }}
                >
                  <span
                    style={{
                      fontSize: 12,
                      fontWeight: 700,
                      color: cfg.color,
                      fontFamily: FG,
                      textTransform: "uppercase",
                      letterSpacing: "0.08em",
                    }}
                  >
                    {activeTab.key}
                  </span>
                </div>
                <div
                  style={{
                    fontSize: "var(--text-sm)",
                    fontWeight: 700,
                    color: "var(--foreground)",
                    fontFamily: FG,
                    marginBottom: "var(--space-2)",
                  }}
                >
                  {activeTab.detail.state}
                </div>
                <div className="flex flex-col" style={{ gap: 0 }}>
                  {activeTab.detail.fields.map((f) => (
                    <div
                      key={f.label}
                      className="flex"
                      style={{
                        padding: "var(--space-1) 0",
                        borderBottom: "1px solid var(--border)",
                        gap: "var(--space-3)",
                      }}
                    >
                      <span
                        style={{
                          fontSize: "var(--text-2xs)",
                          color: "var(--muted-foreground)",
                          fontFamily: FG,
                          width: 80,
                          flexShrink: 0,
                        }}
                      >
                        {f.label}
                      </span>
                      <span
                        style={{
                          fontSize: "var(--text-xs)",
                          color: "var(--foreground)",
                          fontFamily: FG,
                          fontWeight: 500,
                        }}
                      >
                        {f.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}
      </div>

      {/* ---- 8. Event feed ---- */}
      <div
        className="flex flex-col overflow-y-auto"
        style={{ padding: "var(--space-3) var(--space-4)", gap: 0 }}
      >
        {events.map((evt, idx) => {
          const isPast = nowMin >= evt.timeMin;
          const isCurrent =
            isPast && (idx === events.length - 1 || nowMin < events[idx + 1].timeMin);
          const actorCfg = ACTOR_CONFIG[evt.actor] || ACTOR_CONFIG.System;
          const phaseCfg = PHASE_CONFIG[evt.phase];
          const isNewPhase = idx === 0 || evt.phase !== events[idx - 1].phase;

          return (
            <React.Fragment key={evt.id}>
              {/* Phase divider */}
              {isNewPhase && (
                <div
                  className="flex items-center"
                  style={{
                    gap: "var(--space-2)",
                    padding: "var(--space-2) 0",
                    marginTop: idx > 0 ? "var(--space-2)" : 0,
                  }}
                >
                  <div
                    style={{
                      height: 1,
                      flex: 1,
                      backgroundColor: phaseCfg.color,
                      opacity: 0.3,
                    }}
                  />
                  <span
                    style={{
                      fontSize: 12,
                      fontWeight: 700,
                      color: phaseCfg.color,
                      fontFamily: FG,
                      textTransform: "uppercase",
                      letterSpacing: "0.1em",
                    }}
                  >
                    {evt.phase}
                  </span>
                  <div
                    style={{
                      height: 1,
                      flex: 1,
                      backgroundColor: phaseCfg.color,
                      opacity: 0.3,
                    }}
                  />
                </div>
              )}

              {/* Event row */}
              <div
                className="flex cursor-pointer"
                style={{
                  gap: "var(--space-2)",
                  padding: "var(--space-2)",
                  borderRadius: "var(--radius)",
                  backgroundColor: isCurrent ? phaseCfg.bg : "transparent",
                  opacity: isPast ? 1 : 0.4,
                  borderLeft: isCurrent
                    ? `2px solid ${phaseCfg.color}`
                    : "2px solid transparent",
                  transition: "all 0.15s",
                }}
                onClick={() => handleEventClick(evt.timeMin)}
              >
                {/* Actor avatar */}
                <div
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: "50%",
                    backgroundColor: actorCfg.color,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 8,
                    fontWeight: 700,
                    color: "#fff",
                    fontFamily: FG,
                    flexShrink: 0,
                    marginTop: 4,
                  }}
                >
                  {actorCfg.initials}
                </div>

                {/* Content */}
                <div className="flex flex-col" style={{ gap: 0, flex: 1, minWidth: 0 }}>
                  <div className="flex items-center" style={{ gap: "var(--space-2)" }}>
                    <span
                      style={{
                        fontSize: 12,
                        fontWeight: 600,
                        color: actorCfg.color,
                        fontFamily: FG,
                      }}
                    >
                      {evt.actor}
                    </span>
                    <span
                      style={{
                        fontSize: "var(--text-2xs)",
                        color: "var(--muted-foreground)",
                        fontFamily: FG,
                        fontVariantNumeric: "tabular-nums",
                      }}
                    >
                      {minToShort(evt.timeMin)}
                    </span>
                  </div>
                  <span
                    style={{
                      fontSize: "var(--text-xs)",
                      color: "var(--foreground)",
                      fontFamily: FG,
                      fontWeight: isCurrent ? 600 : 400,
                      lineHeight: "16px",
                    }}
                  >
                    {evt.label}
                  </span>
                  {evt.detail && isPast && (
                    <span
                      style={{
                        fontSize: "var(--text-2xs)",
                        color: "var(--muted-foreground)",
                        fontFamily: FG,
                        lineHeight: "14px",
                        marginTop: 0,
                      }}
                    >
                      {evt.detail}
                    </span>
                  )}
                </div>
              </div>
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}

/**
 * SimulatorPanel — 356px right-side scenario picker & playback panel.
 *
 * Two states:
 *   1. No active scenario — browsable card list of SCENARIO_TEMPLATES
 *   2. Active scenario    — PlaybackEngine controls + event feed
 */

import React, { useState, useCallback } from "react";
import { X, AlertTriangle, Target, Navigation, Zap } from "lucide-react";
import {
  SCENARIO_TEMPLATES,
  ACTOR_CONFIG,
  type ScenarioActor,
  type EngagementPhase,
} from "./playback-data";
import { PlaybackEngine } from "./PlaybackEngine";
import { StatusBadge } from "../shared/StatusBadge";

const FG = "'Figtree', sans-serif";

export interface SimulatorPanelProps {
  onClose: () => void;
  onOpenDrawer?: (type: string, id: string) => void;
  onMapJumpToTime?: (min: number) => void;
  onTimeModeChange: (mode: "Live" | "Replay") => void;
}

/* ===================================================================
   MAIN COMPONENT
   =================================================================== */
export function SimulatorPanel({
  onClose,
  onOpenDrawer,
  onMapJumpToTime,
  onTimeModeChange,
}: SimulatorPanelProps) {
  const [activeScenario, setActiveScenario] = useState<string | null>(null);
  const [nowMin, setNowMin] = useState(840);
  const [playing, setPlaying] = useState(false);

  /* ---- activate a scenario ---- */
  const activateScenario = useCallback(
    (id: string) => {
      const scn = SCENARIO_TEMPLATES.find((s) => s.id === id);
      if (!scn) return;
      setActiveScenario(id);
      setNowMin(scn.events[0]?.timeMin ?? 840);
      setPlaying(false);
      onTimeModeChange("Replay");
    },
    [onTimeModeChange],
  );

  /* ---- end active scenario ---- */
  const endScenario = useCallback(() => {
    setActiveScenario(null);
    setPlaying(false);
    onTimeModeChange("Live");
  }, [onTimeModeChange]);

  /* ---- resolve the active template ---- */
  const activeTemplate = activeScenario
    ? SCENARIO_TEMPLATES.find((s) => s.id === activeScenario)
    : null;

  /* ---- icon helper ---- */
  const threatIcon = (type: string) => {
    if (type === "Swarm") return AlertTriangle;
    if (type === "Rogue Drone") return Target;
    if (type === "Multi-Vector") return Navigation;
    return Zap;
  };

  const threatColor = (type: string) => {
    if (type === "Swarm") return "var(--chart-red)";
    if (type === "Rogue Drone") return "var(--chart-amber)";
    if (type === "Multi-Vector") return "var(--chart-indigo)";
    return "var(--chart-cyan)";
  };

  /* =================================================================
     ACTIVE SCENARIO VIEW
     ================================================================= */
  if (activeTemplate) {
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
          <div className="flex flex-col flex-1" style={{ minWidth: 0 }}>
            <span
              style={{
                fontSize: "var(--text-sm)",
                fontWeight: 600,
                color: "var(--foreground)",
                fontFamily: FG,
              }}
            >
              {activeTemplate.name}
            </span>
          </div>
          <button
            onClick={endScenario}
            style={{
              fontSize: "var(--text-2xs)",
              fontWeight: 600,
              fontFamily: FG,
              color: "var(--chart-red)",
              border: "1px solid var(--chart-red)",
              borderRadius: "var(--radius)",
              padding: "4px var(--space-2)",
              backgroundColor: "transparent",
              cursor: "pointer",
              whiteSpace: "nowrap",
            }}
          >
            End Scenario
          </button>
        </div>

        {/* Playback engine fills remaining space */}
        <div className="flex-1 overflow-hidden">
          <PlaybackEngine
            events={SCENARIO_TEMPLATES.find((s) => s.id === activeScenario)?.events || []}
            mode="simulator"
            nowMin={nowMin}
            playing={playing}
            onNowMinChange={setNowMin}
            onPlayingChange={setPlaying}
            onOpenDrawer={onOpenDrawer}
            onMapJumpToTime={onMapJumpToTime}
          />
        </div>
      </div>
    );
  }

  /* =================================================================
     SCENARIO PICKER VIEW (no active scenario)
     ================================================================= */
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
            width: 28,
            height: 28,
            borderRadius: "var(--radius)",
            backgroundColor: "var(--secondary)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <Zap style={{ width: 14, height: 14, color: "var(--foreground)" }} />
        </div>
        <span
          className="flex-1"
          style={{
            fontSize: "var(--text-sm)",
            fontWeight: 600,
            color: "var(--foreground)",
            fontFamily: FG,
          }}
        >
          Scenario Playback
        </span>
        <button
          onClick={onClose}
          style={{
            width: 28,
            height: 28,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            border: "1px solid var(--border)",
            backgroundColor: "var(--card)",
            cursor: "pointer",
            borderRadius: "var(--radius)",
          }}
        >
          <X style={{ width: 14, height: 14, color: "var(--muted-foreground)" }} />
        </button>
      </div>

      {/* Scrollable body */}
      <div
        className="flex-1 overflow-y-auto flex flex-col"
        style={{ padding: "var(--space-4)", gap: "var(--space-4)" }}
      >
        {/* Description */}
        <p
          style={{
            fontSize: "var(--text-xs)",
            color: "var(--muted-foreground)",
            fontFamily: FG,
            margin: 0,
            lineHeight: "18px",
          }}
        >
          Virtual scenarios with Adversary, Intel AI, and Strike AI actors. All actors are
          simulated on the 2D map.
        </p>

        {/* Actor legend — 3x2 grid */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "var(--space-2)" }}>
          {(
            ["Adversary", "Intel AI", "Strike AI", "Operator", "Command", "System"] as ScenarioActor[]
          ).map((a) => {
            const cfg = ACTOR_CONFIG[a];
            return (
              <div
                key={a}
                className="flex items-center"
                style={{
                  gap: "var(--space-1)",
                  padding: "4px var(--space-2)",
                  borderRadius: "var(--radius)",
                  backgroundColor: "var(--secondary)",
                }}
              >
                <div
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: "50%",
                    backgroundColor: cfg.color,
                    flexShrink: 0,
                  }}
                />
                <span
                  style={{
                    fontSize: 12,
                    fontWeight: 600,
                    color: "var(--muted-foreground)",
                    fontFamily: FG,
                    whiteSpace: "nowrap",
                  }}
                >
                  {a}
                </span>
              </div>
            );
          })}
        </div>

        {/* Scenario cards */}
        {SCENARIO_TEMPLATES.map((scn) => {
          const Icon = threatIcon(scn.threatType);
          return (
            <div
              key={scn.id}
              className="flex flex-col cursor-pointer"
              style={{
                border: "1px solid var(--border)",
                borderRadius: "var(--radius-card)",
                padding: "var(--space-3)",
                gap: "var(--space-2)",
                backgroundColor: "var(--card)",
                transition: "border-color 0.15s, box-shadow 0.15s",
              }}
              onClick={() => activateScenario(scn.id)}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = "var(--primary)";
                e.currentTarget.style.boxShadow = "0 0 0 1px var(--primary)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "var(--border)";
                e.currentTarget.style.boxShadow = "none";
              }}
            >
              {/* Title row */}
              <div className="flex items-center justify-between">
                <div className="flex items-center" style={{ gap: "var(--space-2)" }}>
                  <div
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: "var(--radius)",
                      backgroundColor: "var(--secondary)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Icon style={{ width: 14, height: 14, color: threatColor(scn.threatType) }} />
                  </div>
                  <span
                    style={{
                      fontSize: "var(--text-xs)",
                      fontWeight: 600,
                      color: "var(--foreground)",
                      fontFamily: FG,
                    }}
                  >
                    {scn.name}
                  </span>
                </div>
                <StatusBadge
                  label={scn.threatType}
                  color={
                    scn.threatType === "Swarm"
                      ? "error"
                      : scn.threatType === "Rogue Drone"
                        ? "warning"
                        : "indigo"
                  }
                />
              </div>

              {/* Description */}
              <p
                style={{
                  fontSize: "var(--text-2xs)",
                  color: "var(--muted-foreground)",
                  fontFamily: FG,
                  margin: 0,
                  lineHeight: "16px",
                }}
              >
                {scn.description}
              </p>

              {/* Actor avatar stack */}
              <div className="flex items-center" style={{ gap: "var(--space-1)" }}>
                {scn.actors.map((a) => (
                  <div
                    key={a}
                    style={{
                      width: 6,
                      height: 6,
                      borderRadius: "50%",
                      backgroundColor: ACTOR_CONFIG[a].color,
                      flexShrink: 0,
                    }}
                  />
                ))}
                <span
                  style={{
                    fontSize: "var(--text-2xs)",
                    color: "var(--muted-foreground)",
                    fontFamily: FG,
                    marginLeft: "var(--space-1)",
                  }}
                >
                  {scn.actors.length} actors &middot; {scn.events.length} events &middot;{" "}
                  {scn.parameters.duration}
                </span>
              </div>

              {/* Phase bar */}
              <div
                className="flex"
                style={{ height: 3, borderRadius: 2, overflow: "hidden", gap: 0 }}
              >
                {(
                  ["Detection", "Classification", "Response", "Engagement", "Outcome"] as EngagementPhase[]
                ).map((p) => {
                  const count = scn.events.filter((e) => e.phase === p).length;
                  const phaseBarColor: Record<EngagementPhase, string> = {
                    Detection: "var(--chart-blue)",
                    Classification: "var(--chart-indigo)",
                    Response: "var(--chart-amber)",
                    Engagement: "var(--chart-red)",
                    Outcome: "var(--chart-green)",
                  };
                  return (
                    <div
                      key={p}
                      style={{
                        flex: count || 0.5,
                        backgroundColor: phaseBarColor[p],
                        borderRadius: 1,
                      }}
                    />
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

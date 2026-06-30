/**
 * HistoryPanel — 356px right-side panel for browsing and replaying
 * past engagements. Same pattern as SimulatorPanel but for historical data.
 *
 * Two states:
 *   1. No active engagement — scrollable card list of HISTORICAL_ENGAGEMENTS
 *   2. Active engagement    — PlaybackEngine in "history" mode
 */

import React, { useState, useCallback } from "react";
import { X, RotateCcw } from "lucide-react";
import { HISTORICAL_ENGAGEMENTS, type HistoricalEngagement } from "./playback-data";
import { PlaybackEngine } from "./PlaybackEngine";
import { StatusBadge } from "../shared/StatusBadge";

const FG = "'Figtree', sans-serif";

export interface HistoryPanelProps {
  onClose: () => void;
  onOpenDrawer?: (type: string, id: string) => void;
  onMapJumpToTime?: (min: number) => void;
  onTimeModeChange: (mode: "Live" | "Replay") => void;
}

/* ---- outcome → badge color mapping ---- */
const OUTCOME_COLOR: Record<HistoricalEngagement["outcome"], "success" | "warning" | "error"> = {
  Neutralised: "success",
  Escaped: "warning",
  Aborted: "error",
};

/* ===================================================================
   MAIN COMPONENT
   =================================================================== */
export function HistoryPanel({
  onClose,
  onOpenDrawer,
  onMapJumpToTime,
  onTimeModeChange,
}: HistoryPanelProps) {
  const [activeEngagement, setActiveEngagement] = useState<string | null>(null);
  const [nowMin, setNowMin] = useState(0);
  const [playing, setPlaying] = useState(false);

  /* ---- activate an engagement ---- */
  const activateEngagement = useCallback(
    (id: string) => {
      const eng = HISTORICAL_ENGAGEMENTS.find((e) => e.id === id);
      if (!eng) return;
      setActiveEngagement(id);
      setNowMin(eng.events[0]?.timeMin ?? 0);
      setPlaying(false);
      onTimeModeChange("Replay");
    },
    [onTimeModeChange],
  );

  /* ---- exit replay ---- */
  const exitReplay = useCallback(() => {
    setActiveEngagement(null);
    setPlaying(false);
    onTimeModeChange("Live");
  }, [onTimeModeChange]);

  /* ---- resolve active engagement ---- */
  const activeEng = activeEngagement
    ? HISTORICAL_ENGAGEMENTS.find((e) => e.id === activeEngagement)
    : null;

  /* =================================================================
     ACTIVE ENGAGEMENT VIEW
     ================================================================= */
  if (activeEng) {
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
            <div className="flex items-center" style={{ gap: "var(--space-2)" }}>
              <span
                style={{
                  fontSize: "var(--text-sm)",
                  fontWeight: 600,
                  color: "var(--foreground)",
                  fontFamily: FG,
                }}
              >
                {activeEng.name}
              </span>
              <StatusBadge label={activeEng.outcome} color={OUTCOME_COLOR[activeEng.outcome]} />
            </div>
          </div>
          <button
            onClick={exitReplay}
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
            Exit Replay
          </button>
        </div>

        {/* Playback engine fills remaining space */}
        <div className="flex-1 overflow-hidden">
          <PlaybackEngine
            events={activeEng.events}
            mode="history"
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
     ENGAGEMENT PICKER VIEW (no active engagement)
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
            borderRadius: "50%",
            background: "linear-gradient(135deg, var(--chart-amber), var(--chart-red))",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <RotateCcw style={{ width: 14, height: 14, color: "#fff" }} />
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
          Engagement History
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
          Replay actual past engagements. Events reconstruct the full operational
          picture on the map.
        </p>

        {/* Engagement cards */}
        {HISTORICAL_ENGAGEMENTS.map((eng) => (
          <div
            key={eng.id}
            className="flex flex-col cursor-pointer"
            style={{
              border: "1px solid var(--border)",
              borderRadius: "var(--radius-card)",
              padding: "var(--space-3)",
              gap: "var(--space-2)",
              backgroundColor: "var(--card)",
              transition: "border-color 0.15s, box-shadow 0.15s",
            }}
            onClick={() => activateEngagement(eng.id)}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = "var(--primary)";
              e.currentTarget.style.boxShadow = "0 0 0 1px var(--primary)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = "var(--border)";
              e.currentTarget.style.boxShadow = "none";
            }}
          >
            {/* Title + outcome badge */}
            <div className="flex items-center justify-between">
              <span
                style={{
                  fontSize: "var(--text-xs)",
                  fontWeight: 600,
                  color: "var(--foreground)",
                  fontFamily: FG,
                }}
              >
                {eng.name}
              </span>
              <StatusBadge label={eng.outcome} color={OUTCOME_COLOR[eng.outcome]} />
            </div>

            {/* 4-column metadata grid */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr 1fr 1fr",
                gap: "var(--space-2)",
              }}
            >
              {([
                ["Date", eng.date],
                ["Threat", eng.threatId],
                ["Mission", eng.missionId],
                ["Duration", eng.duration],
              ] as [string, string][]).map(([label, value]) => (
                <div key={label} className="flex flex-col" style={{ gap: 4 }}>
                  <span
                    style={{
                      fontSize: 12,
                      fontWeight: 500,
                      color: "var(--muted-foreground)",
                      fontFamily: FG,
                      textTransform: "uppercase",
                      letterSpacing: "0.04em",
                    }}
                  >
                    {label}
                  </span>
                  <span
                    style={{
                      fontSize: "var(--text-2xs)",
                      fontWeight: 600,
                      color: "var(--foreground)",
                      fontFamily: FG,
                    }}
                  >
                    {value}
                  </span>
                </div>
              ))}
            </div>

            {/* Footer: events · actors */}
            <span
              style={{
                fontSize: "var(--text-2xs)",
                color: "var(--muted-foreground)",
                fontFamily: FG,
              }}
            >
              {eng.events.length} events &middot;{" "}
              {new Set(eng.events.map((e) => e.actor)).size} actors
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

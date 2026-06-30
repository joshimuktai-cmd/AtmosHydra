/**
 * LiveCommandConsole — Real-time decision inbox on the Map.
 *
 * Two states:
 *  Collapsed: compact chip with Live indicator, pending count, lane counts, CTA
 *  Expanded (default): AI summaries, full priority queue, "Open Decision Board" CTA
 *
 * Removed: Pause/Replay, counter badge pills, policy snippet, pagination, "+N more"
 */

import React, { useState, useEffect, useRef } from "react";
import {
  BrainCircuit,
  Clock, MapPin, ChevronDown, ChevronUp,
  LayoutDashboard,
} from "lucide-react";
import {
  getWidgetStack,
} from "./decision-board-data";
import type { WidgetCardItem } from "./decision-board-data";
import { ActionCard } from "./DecisionBoardCard";
import type { BoardCardData } from "./DecisionBoardCard";

const FG = "'Figtree', sans-serif";

/* ===================================================================
   CSS
   =================================================================== */
const CONSOLE_CSS = `
  @keyframes consolePulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.5; }
  }
  @keyframes consoleSweep {
    0% { transform: translateX(-100%); }
    100% { transform: translateX(200%); }
  }
  @keyframes consoleFadeIn {
    from { opacity: 0; transform: translateY(-8px); }
    to { opacity: 1; transform: translateY(0); }
  }
  @keyframes timerUrgent {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.6; }
  }
  @keyframes stackSlideIn {
    from { opacity: 0; transform: translateY(-4px); }
    to { opacity: 1; transform: translateY(0); }
  }
`;

/* ===================================================================
   PROPS
   =================================================================== */
export interface LiveCommandConsoleProps {
  timeMode: "Live" | "Replay";
  onTimeModeChange: (mode: "Live" | "Replay") => void;
  placeName: string;
  onHighlightEntity: (id: string | null) => void;
  onOpenPanel: (panel: "intel" | "sentinel" | "strike") => void;
  onOpenDrawer: (type: string, id: string) => void;
  onOpenDecisionBoard: () => void;
  pendingDecisionCount: number;
}

/* ===================================================================
   HELPERS
   =================================================================== */

type WidgetMode = "collapsed" | "expanded";

/* Convert WidgetCardItem → BoardCardData so we can reuse CompactCard */
function widgetToBoardCard(w: WidgetCardItem): BoardCardData {
  return {
    id: w.id,
    type: w.type,
    title: w.title,
    state: w.state,
    severity: w.severity,
    summary: w.subtitle,
    confidence: w.confidence,
    location: w.location,
    timerSec: w.timerSec,
    timerLabel: w.timerLabel,
    linkedCount: w.linkedCount,
    linkedItems: w.linkedItems,
    whatHappensNext: w.whatHappensNext,
    isAutoCreated: w.isAutoCreated,
    engagementMode: w.engagementMode,
    sourceType: w.sourceType,
    classification: w.classification,
    pNeutralize: w.pNeutralize,
    attribution: w.attribution,
    assignee: w.assignee,
    isPausedForReview: false,
  };
}

/* ===================================================================
   MAIN COMPONENT
   =================================================================== */
export function LiveCommandConsole({
  timeMode, onTimeModeChange, placeName, onHighlightEntity,
  onOpenPanel, onOpenDrawer, onOpenDecisionBoard, pendingDecisionCount,
}: LiveCommandConsoleProps) {
  const isLive = timeMode === "Live";

  /* ---- Widget mode ---- */
  const [mode, setMode] = useState<WidgetMode>("expanded");

  /* ---- Clock ---- */
  const [now, setNow] = useState(new Date());
  const clockRef = useRef<ReturnType<typeof setInterval> | null>(null);
  useEffect(() => {
    if (isLive) {
      setNow(new Date());
      clockRef.current = setInterval(() => setNow(new Date()), 1000);
    }
    return () => { if (clockRef.current) clearInterval(clockRef.current); };
  }, [isLive]);
  const displayDate = now;
  const dateStr = displayDate.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  const timeStr = `${String(displayDate.getHours()).padStart(2, "0")}:${String(displayDate.getMinutes()).padStart(2, "0")} Hrs`;


  /* ---- Priority queue (full — no pagination) ---- */
  const allCards = getWidgetStack();

  /* ---- Countdown timer ---- */
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    const iv = setInterval(() => setElapsed(e => e + 1), 1000);
    return () => clearInterval(iv);
  }, []);


  /* ============================================================
      COLLAPSED CHIP MODE
  ============================================================ */
  if (mode === "collapsed") {
    return (
      <>
        <style>{CONSOLE_CSS}</style>
        <div
          style={{
            position: "absolute", top: 12, right: "var(--space-4)", zIndex: 18,
            display: "flex", flexDirection: "column", gap: 8,
            animation: "consoleFadeIn 300ms ease-out",
          }}
        >
          {/* Main chip */}
          <button
            onClick={() => setMode("expanded")}
            style={{
              display: "flex", alignItems: "center", gap: 8,
              padding: "8px 16px", borderRadius: "var(--radius-card)",
              border: "1px solid var(--border)", backgroundColor: "var(--card)",
              boxShadow: "var(--elevation-lg)", cursor: "pointer", fontFamily: FG,
            }}
          >
            <BrainCircuit style={{ width: 14, height: 14, color: "#6172F3" }} />
            <div style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: "#22c55e", animation: "consolePulse 2s ease-in-out infinite" }} />
            <span style={{ fontSize: 12, fontWeight: 700, color: "var(--foreground)" }}>LIVE COMMAND</span>
            <ChevronDown style={{ width: 12, height: 12, color: "var(--muted-foreground)" }} />
          </button>

          {/* Open Decision Board CTA */}
          <button
            onClick={onOpenDecisionBoard}
            style={{
              display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
              padding: "8px 16px", borderRadius: "var(--radius)",
              border: "none", backgroundColor: "var(--foreground)", color: "var(--background)",
              fontSize: 12, fontWeight: 700, fontFamily: FG, cursor: "pointer",
              boxShadow: "var(--elevation-md)",
            }}
          >
            <LayoutDashboard style={{ width: 12, height: 12 }} />
            Open Decision Board
          </button>
        </div>
      </>
    );
  }

  /* ============================================================
      EXPANDED MODE (default)
  ============================================================ */
  return (
    <>
      <style>{CONSOLE_CSS}</style>
      <div
        style={{
          position: "absolute", top: 12, right: "var(--space-4)", zIndex: 18,
          width: 360,
          display: "flex", flexDirection: "column",
          backgroundColor: "var(--card)",
          borderRadius: "var(--radius-card)",
          border: "1px solid var(--border)",
          boxShadow: "var(--elevation-lg)",
          fontFamily: FG, overflow: "hidden",
          animation: "consoleFadeIn 400ms ease-out",
          maxHeight: "calc(100vh - 100px)",
        }}
      >
        {/* Gradient accent line */}
        <div style={{ position: "relative", height: 2, overflow: "hidden", flexShrink: 0 }}>
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, #6172F3, #06b6d4, #22c55e)" }} />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.5), transparent)", animation: "consoleSweep 3s ease-in-out infinite" }} />
        </div>

        {/* ============================================================
            TIME CONTEXT BAR
        ============================================================ */}
        <div style={{ padding: "12px 12px 8px", flexShrink: 0 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <BrainCircuit style={{ width: 14, height: 14, color: "#6172F3" }} />
              <span style={{ fontSize: 12, fontWeight: 700, color: "var(--foreground)", letterSpacing: "0.02em" }}>LIVE COMMAND</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <div style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: "#22c55e", animation: "consolePulse 2s ease-in-out infinite" }} />
              <span style={{ fontSize: 12, fontWeight: 600, color: "#22c55e" }}>LIVE</span>
              <div style={{ width: 1, height: 12, backgroundColor: "var(--border)", marginLeft: 4 }} />
              <button onClick={() => setMode("collapsed")} title="Collapse" style={iconBtnStyle}>
                <ChevronUp style={{ width: 10, height: 10 }} />
              </button>
            </div>
          </div>

          {/* Time + Location + Recency */}
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
            <Clock style={{ width: 10, height: 10, color: "var(--muted-foreground)" }} />
            <span style={{ fontSize: 12, fontWeight: 500, color: "var(--foreground)" }}>{dateStr}, {timeStr}</span>
            <div style={{ width: 1, height: 10, backgroundColor: "var(--border)" }} />
            <MapPin style={{ width: 9, height: 9, color: "var(--muted-foreground)" }} />
            <span style={{ fontSize: 12, fontWeight: 500, color: "var(--foreground)" }}>{placeName}</span>
          </div>
        </div>

        {/* Divider */}
        <div style={{ height: 1, backgroundColor: "var(--border)", flexShrink: 0 }} />

        {/* ============================================================
            PRIORITY QUEUE (full length — all items)
        ============================================================ */}
        <div style={{ overflow: "auto", flex: 1, scrollbarWidth: "thin" as const }}>
          {/* Queue header */}
          <div style={{
            padding: "8px 12px 4px",
          }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: "var(--foreground)", letterSpacing: "0.02em" }}>
              TOP PRIORITY QUEUE
            </span>
          </div>

          {/* All queue cards — uses same ActionCard as Decision Board */}
          <div style={{ padding: "4px 12px 8px", display: "flex", flexDirection: "column", gap: 12 }}>
            {allCards.map((card) => {
              const boardCard = widgetToBoardCard(card);
              return (
                <ActionCard
                  key={card.id}
                  data={boardCard}
                  onHighlight={() => onHighlightEntity(card.id)}
                  onViewDetails={() => {
                    onHighlightEntity(card.id);
                    onOpenDecisionBoard();
                  }}
                  onAction={() => {
                    onHighlightEntity(card.id);
                    onOpenDecisionBoard();
                  }}
                  elapsed={elapsed}
                />
              );
            })}
          </div>
        </div>

        {/* ============================================================
            BOTTOM CTA: OPEN DECISION BOARD
        ============================================================ */}
        <div style={{ padding: "8px 12px", borderTop: "1px solid var(--border)", flexShrink: 0 }}>
          <button
            onClick={onOpenDecisionBoard}
            style={{
              width: "100%", height: 34, display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
              border: "none", borderRadius: "var(--radius)",
              backgroundColor: "var(--foreground)", color: "var(--background)",
              fontSize: 12, fontWeight: 700, fontFamily: FG, cursor: "pointer",
              letterSpacing: "0.01em", transition: "opacity 150ms",
            }}
            onMouseEnter={e => { e.currentTarget.style.opacity = "0.9"; }}
            onMouseLeave={e => { e.currentTarget.style.opacity = "1"; }}
          >
            <LayoutDashboard style={{ width: 13, height: 13 }} />
            Open Decision Board
          </button>
        </div>
      </div>
    </>
  );
}

/* ===================================================================
   STYLES
   =================================================================== */
const iconBtnStyle: React.CSSProperties = {
  width: 20, height: 20, display: "flex", alignItems: "center", justifyContent: "center",
  border: "none", backgroundColor: "transparent", cursor: "pointer",
  color: "var(--muted-foreground)", borderRadius: 2, padding: 0,
};

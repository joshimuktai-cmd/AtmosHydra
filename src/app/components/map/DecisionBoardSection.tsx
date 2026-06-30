/**
 * DecisionBoardColumn — Vertical kanban column for one lifecycle stage.
 *
 * Supports two modes:
 *  1. Standard column (Threats, Missions, Tasks) — flat card list
 *  2. Intel Stream column with labeled sub-sections (Observations, Traces, Intel)
 *
 * Cards render as a simple continuous list with no bucket grouping.
 */

import React from "react";
import { ActionCard } from "./DecisionBoardCard";
import type { BoardCardData, AnimPhase, ActionType } from "./DecisionBoardCard";
import type { ColumnDef } from "./decision-board-data";

/* ================================================================== */
/*  INTEL STREAM SUB-SECTION                                           */
/* ================================================================== */
export interface IntelSubSection {
  key: string;
  label: string;
  icon: React.ElementType;
  columns: ColumnDef[];
  cards: BoardCardData[];
}

/* ================================================================== */
/*  STANDARD COLUMN PROPS                                              */
/* ================================================================== */
export interface DecisionBoardColumnProps {
  title: string;
  icon: React.ElementType;
  columns: ColumnDef[];
  cards: BoardCardData[];
  expandedCardId: string | null;
  onExpandCard: (id: string | null) => void;
  onHighlight: (id: string | null) => void;
  onCardClick?: (card: BoardCardData) => void;
  onAction: (action: string, item: BoardCardData) => void;
  elapsed: number;
  cardAnimations?: Record<string, { phase: AnimPhase; actionType: ActionType }>;
  subSections?: IntelSubSection[];
  headerExtra?: React.ReactNode;
}

/* ================================================================== */
/*  INLINE SUB-SECTION LABEL (for Intel Stream)                        */
/* ================================================================== */
function SubSectionLabel({ section }: { section: IntelSubSection }) {
  const Icon = section.icon;
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: "var(--space-1)",
      padding: "var(--space-1) 0",
    }}>
      <Icon style={{ width: 11, height: 11, color: "var(--muted-foreground)" }} />
      <span style={{
        fontSize: "var(--text-2xs)", fontWeight: "var(--font-weight-semibold)",
        color: "var(--muted-foreground)", textTransform: "uppercase" as const,
        letterSpacing: "0.04em",
      }}>{section.label}</span>
      <span style={{
        fontSize: "var(--text-2xs)", fontWeight: "var(--font-weight-semibold)",
        color: "var(--muted-foreground)",
      }}>{section.cards.length}</span>
      <div style={{ flex: 1, height: 1, backgroundColor: "var(--border)", marginLeft: "var(--space-1)" }} />
    </div>
  );
}

/* ================================================================== */
/*  CARD LIST (renders a flat list of CompactCards)                     */
/* ================================================================== */
function CardList({
  cards, cardAnimations, onHighlight, onCardClick, onAction, elapsed,
}: {
  cards: BoardCardData[];
  cardAnimations: Record<string, { phase: AnimPhase; actionType: ActionType }>;
  onHighlight: (id: string | null) => void;
  onCardClick?: (card: BoardCardData) => void;
  onAction: (action: string, item: BoardCardData) => void;
  elapsed: number;
}) {
  if (cards.length === 0) return null;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {cards.map(card => {
        const anim = cardAnimations[card.id];
        return (
          <ActionCard
            key={card.id}
            data={card}
            animPhase={anim?.phase || null}
            actionType={anim?.actionType || null}
            onHighlight={() => onHighlight(card.id)}
            onViewDetails={onCardClick ? () => onCardClick(card) : () => {}}
            onAction={(action) => onAction(action, card)}
            elapsed={elapsed}
          />
        );
      })}
    </div>
  );
}

/* ================================================================== */
/*  MAIN COLUMN COMPONENT                                              */
/* ================================================================== */
export function DecisionBoardColumn({
  title, icon: Icon, columns, cards,
  expandedCardId, onExpandCard, onHighlight, onCardClick, onAction, elapsed,
  cardAnimations = {},
  subSections,
  headerExtra,
}: DecisionBoardColumnProps) {
  const allCards = subSections ? subSections.flatMap(s => s.cards) : cards;

  return (
    <div style={{
      flex: 1, minWidth: 0,
      display: "flex", flexDirection: "column",
      backgroundColor: "var(--background)",
      borderRadius: "var(--radius-card)",
      border: "1px solid var(--border)",
      overflow: "hidden",
      boxShadow: "var(--elevation-xs)",
    }}>
      {/* Column header */}
      <div style={{
        padding: "12px var(--space-3)",
        borderBottom: "1px solid var(--border)",
        backgroundColor: "var(--card)",
        flexShrink: 0,
        display: "flex", alignItems: "center", gap: "var(--space-2)",
      }}>
        <div style={{
          width: 24, height: 24, borderRadius: 6,
          backgroundColor: "var(--secondary)",
          display: "flex", alignItems: "center", justifyContent: "center",
          flexShrink: 0,
        }}>
          <Icon style={{ width: 13, height: 13, color: "var(--foreground)" }} />
        </div>
        <span style={{
          fontSize: "var(--text-sm)", fontWeight: "var(--font-weight-semibold)",
          color: "var(--foreground)",
          overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
        }}>{title}</span>
        <span style={{
          fontSize: "var(--text-2xs)", fontWeight: "var(--font-weight-semibold)",
          color: "var(--muted-foreground)",
          backgroundColor: "var(--secondary)", borderRadius: 99,
          padding: "0px 8px", lineHeight: "18px", flexShrink: 0,
          minWidth: 22, textAlign: "center",
        }}>{allCards.length}</span>
        {headerExtra && <div style={{ marginLeft: "auto" }}>{headerExtra}</div>}
      </div>

      {/* Card stack */}
      <div style={{
        flex: 1, minHeight: 0,
        padding: "var(--space-3)",
        paddingBottom: "var(--space-4)",
        display: "flex", flexDirection: "column", gap: 12,
        overflowY: "auto",
        scrollbarWidth: "thin",
      }}>
        {/* Intel Stream mode: sub-sections with divider labels */}
        {subSections ? (
          subSections.map(section => (
            <div key={section.key}>
              <SubSectionLabel section={section} />
              {section.cards.length === 0 ? (
                <div style={{
                  padding: "var(--space-3) var(--space-2)", textAlign: "center",
                  fontSize: "var(--text-2xs)", color: "var(--muted-foreground)",
                  opacity: 0.7,
                }}>No items</div>
              ) : (
                <CardList
                  cards={section.cards}
                  cardAnimations={cardAnimations}
                  onHighlight={onHighlight}
                  onCardClick={onCardClick}
                  onAction={onAction}
                  elapsed={elapsed}
                />
              )}
            </div>
          ))
        ) : (
          /* Standard mode: flat card list */
          allCards.length === 0 ? (
            <div style={{
              padding: "var(--space-6) var(--space-3)",
              textAlign: "center",
              fontSize: "var(--text-xs)", color: "var(--muted-foreground)",
              border: "1px dashed var(--border)", borderRadius: "var(--radius)",
              opacity: 0.7,
            }}>No active items</div>
          ) : (
            <CardList
              cards={allCards}
              cardAnimations={cardAnimations}
              onHighlight={onHighlight}
              onCardClick={onCardClick}
              onAction={onAction}
              elapsed={elapsed}
            />
          )
        )}
      </div>
    </div>
  );
}

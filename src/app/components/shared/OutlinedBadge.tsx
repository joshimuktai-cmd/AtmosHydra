/**
 * OutlinedBadge — Figma-exact neutral badge with optional colored dot.
 *
 * Matches the Figma artboard "Badge" pattern:
 * - White background, subtle gray border + shadow
 * - Optional leading dot with configurable color
 * - 12px (--text-xs) medium Figtree text, 18px line-height
 * - 4px border-radius (--radius)
 *
 * Use for metadata-type labels (types, sources, categories, modes)
 * where the neutral outlined look is more appropriate than the
 * tinted StatusBadge used for statuses, priorities, and severities.
 *
 * All styling uses CSS variables from theme.css. Typography: Figtree only.
 */

import React from "react";

const FG = "'Figtree', sans-serif";

export type OutlinedBadgeDotColor =
  | "gray"
  | "indigo"
  | "purple"
  | "cyan"
  | "blue"
  | "amber"
  | "red"
  | "green"
  | "slate";

/** Maps a dot color key to the CSS variable for the fill */
function dotColorToVar(c: OutlinedBadgeDotColor): string {
  switch (c) {
    case "indigo":
      return "var(--chart-indigo)";
    case "purple":
      return "var(--chart-violet)";
    case "cyan":
      return "var(--chart-cyan)";
    case "blue":
      return "var(--chart-blue)";
    case "amber":
      return "var(--chart-amber)";
    case "red":
      return "var(--chart-red)";
    case "green":
      return "var(--chart-green)";
    case "slate":
      return "var(--chart-slate)";
    case "gray":
    default:
      return "var(--muted-foreground)";
  }
}

export interface OutlinedBadgeProps {
  /** The label text */
  label: string;
  /** Optional dot indicator — pass a color key to show a leading dot */
  dotColor?: OutlinedBadgeDotColor;
  /** Optional icon element rendered before label */
  icon?: React.ReactNode;
  /** Additional className on outermost container */
  className?: string;
}

export function OutlinedBadge({ label, dotColor, icon, className }: OutlinedBadgeProps) {
  return (
    <div
      className={className}
      style={{
        display: "inline-flex",
        position: "relative",
        borderRadius: "var(--radius)",
        backgroundColor: "var(--card)",
        flexShrink: 0,
      }}
    >
      {/* Inner border overlay — matches Figma artboard structure */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: "var(--radius)",
          border: "1px solid var(--border)",
          pointerEvents: "none",
        }}
      />
      <div style={{ display: "flex", alignItems: "center" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "var(--space-1)",
            paddingLeft: dotColor || icon ? 6 : 8,
            paddingRight: 8,
            paddingTop: 4,
            paddingBottom: 4,
          }}
        >
          {dotColor && (
            <span
              style={{
                width: 6,
                height: 6,
                borderRadius: "50%",
                backgroundColor: dotColorToVar(dotColor),
                opacity: 0.7,
                flexShrink: 0,
              }}
            />
          )}
          {icon && (
            <span style={{ display: "flex", alignItems: "center", flexShrink: 0 }}>
              {icon}
            </span>
          )}
          <span
            style={{
              fontFamily: FG,
              fontWeight: "var(--font-weight-medium)" as any,
              fontSize: "var(--text-xs)",
              lineHeight: "18px",
              color: "var(--card-foreground)",
              textAlign: "center",
              whiteSpace: "nowrap",
            }}
          >
            {label}
          </span>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Semantic mapping helpers                                           */
/* ------------------------------------------------------------------ */

/** Map a report type to a dot color */
export function reportTypeToDotColor(type: string): OutlinedBadgeDotColor {
  return "gray";
}

/** Map a source string to a dot color */
export function sourceToDotColor(source: string): OutlinedBadgeDotColor {
  return "gray";
}

/** Map a mission engagement mode to a dot color */
export function modeToDotColor(mode: string): OutlinedBadgeDotColor {
  return "gray";
}

/** Map a threat classification to a dot color */
export function classificationToDotColor(classification: string): OutlinedBadgeDotColor {
  switch (classification) {
    case "Hostile":
      return "red";
    default:
      return "gray";
  }
}

/** Map a validation status to a dot color */
export function validationToDotColor(status: string): OutlinedBadgeDotColor {
  switch (status) {
    case "Invalid":
      return "red";
    default:
      return "gray";
  }
}
/**
 * MapCallout — single shared on-map label component.
 *
 * Used by every entity type (foe/friendly/unknown UAS, sensor, C-UAS, VP,
 * VA, Visual SITREP). Renders a neutral white-fill chip with a left
 * classification accent bar + optional leader line back to the marker.
 *
 * Positioning is driven by `place-callouts` so callouts don't stack on
 * each other. All visual values come from `map-tokens` — never inline.
 */

import React from "react";
import {
  MAP_CALLOUT_BG, MAP_CALLOUT_BORDER, MAP_CALLOUT_SHADOW, MAP_CALLOUT_RADIUS,
  MAP_TYPE_TITLE, MAP_TYPE_META,
  CLASSIFICATION_TINT, type ClassificationTint,
} from "./map-tokens";
import type { PlacedCallout } from "./place-callouts";

export interface MapCalloutRow {
  /** Optional small label rendered before the value (e.g. "ALT", "TOT"). */
  k?: string;
  /** Value text — the main content of the row. */
  v: string;
  /** Optional right-edge dot, e.g. urgency indicator on a TOT row. */
  dotColor?: string;
}

export interface MapCalloutProps {
  /** Output of place-callouts — gives anchor + rect.x/y in % space. */
  placement: PlacedCallout;
  /** Top line of the callout (usually the entity ID or short title). */
  title: string;
  /** Optional inline subtitle right of the title (small grey). */
  subtitle?: string;
  /** Up to 3 short rows of operational data. */
  rows?: MapCalloutRow[];
  /** Classification colour for the left-edge accent + leader line. */
  tint: ClassificationTint;
  /** Affiliation colour for the leading dot (foe red / unknown yellow / friend green). */
  dotColor: string;
  /** Threat priority — shows a coloured tag (foe only). */
  priority?: "High" | "Medium" | "Low";
  /** Highlights the chip (selection / hover) with a heavier shadow + tint border. */
  highlighted?: boolean;
  /** Show the 1-px leader line back to the marker. */
  showLeader?: boolean;
  /** Stack order. Higher = on top. */
  z?: number;
}

/** Priority → dot/tag colour + short tag label. */
const PRIORITY_COLOR: Record<"High" | "Medium" | "Low", string> = {
  High: "#F04438", Medium: "#F2B134", Low: "#98A2B3",
};
const PRIORITY_TAG: Record<"High" | "Medium" | "Low", string> = {
  High: "HIGH", Medium: "MID", Low: "LOW",
};

/**
 * Renders the callout. The component returns two siblings — the chip
 * (an absolutely positioned DOM element on the marker overlay) and the
 * leader line (a `<line>` element that callers can lift into an SVG
 * layer if they want strict z-order control).
 *
 * For the common case we just return both inside a fragment; the chip
 * has higher z-index than the leader.
 */
export function MapCallout({
  placement, title, tint, dotColor, priority, highlighted, showLeader = true, z = 9,
}: MapCalloutProps) {
  const accent = CLASSIFICATION_TINT[tint];
  const pColor = priority ? PRIORITY_COLOR[priority] : dotColor;
  const { rect, origin } = placement;
  // Chip top-left in % space:
  const left = `${rect.x}%`;
  const top  = `${rect.y}%`;
  return (
    <>
      {showLeader && (
        <svg
          aria-hidden
          style={{
            position: "absolute", inset: 0, width: "100%", height: "100%",
            pointerEvents: "none", zIndex: z - 1, overflow: "visible",
          }}
          viewBox="0 0 100 100" preserveAspectRatio="none"
        >
          <line
            x1={origin.x} y1={origin.y}
            x2={rect.x + rect.w / 2} y2={rect.y + rect.h / 2}
            stroke={accent}
            strokeWidth={highlighted ? 0.18 : 0.12}
            strokeOpacity={highlighted ? 0.9 : 0.55}
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      )}
      {/* Dark UAS pill — affiliation dot · id · (foe only) priority tag. */}
      <div
        style={{
          position: "absolute",
          left, top,
          zIndex: z,
          pointerEvents: "none",
          display: "inline-flex", alignItems: "center", gap: 6,
          padding: "3px 8px",
          backgroundColor: "rgba(24,30,40,0.94)",
          border: `1px solid ${highlighted ? pColor : "rgba(255,255,255,0.14)"}`,
          borderRadius: 6,
          boxShadow: "0 2px 8px rgba(0,0,0,0.35)",
          whiteSpace: "nowrap",
          fontFamily: MAP_TYPE_TITLE.fontFamily,
        }}
      >
        <span style={{
          width: 6, height: 6, borderRadius: "50%", backgroundColor: dotColor, flexShrink: 0,
          boxShadow: `0 0 4px ${dotColor}`,
        }} />
        <span style={{
          fontSize: 9, fontWeight: 700, color: "#E5EAF0",
          letterSpacing: 0.2, fontVariantNumeric: "tabular-nums",
        }}>{title}</span>
        {priority && (
          <span style={{
            fontSize: 8, fontWeight: 800, color: PRIORITY_COLOR[priority], letterSpacing: 0.5,
          }}>{PRIORITY_TAG[priority]}</span>
        )}
      </div>
    </>
  );
}

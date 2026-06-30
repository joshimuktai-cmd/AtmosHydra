/**
 * Map visual tokens — locked design ramp used by every on-map label / marker.
 *
 * Single source of truth so callouts don't drift to ad-hoc inline values.
 * Imported by MapCallout, EdgeAtmosLayers, MapTacticalLayers, MapChrome.
 */

import type { CSSProperties } from "react";

export const FG = "'Figtree', sans-serif";

/* ────────── callout container ────────── */
export const MAP_CALLOUT_BG     = "rgba(255,255,255,0.96)";
export const MAP_CALLOUT_BORDER = "#E4E7EC";
export const MAP_CALLOUT_SHADOW =
  "0 1px 2px rgba(16,24,40,0.18), 0 4px 12px -2px rgba(16,24,40,0.28)";
export const MAP_CALLOUT_RADIUS = 6; // EDGE tag radius

/* ────────── type ramp ────────── */
export const MAP_TYPE_TITLE: CSSProperties = {
  fontFamily: FG,
  fontSize: 12,
  fontWeight: 700,
  color: "#0F172A",
  letterSpacing: 0.2,
  whiteSpace: "nowrap",
};

export const MAP_TYPE_META: CSSProperties = {
  fontFamily: FG,
  fontSize: 12,
  fontWeight: 500,
  color: "#475467",
  fontVariantNumeric: "tabular-nums",
  whiteSpace: "nowrap",
};

/* ────────── classification & state tints ────────── */
export type ClassificationTint = "foe" | "friendly" | "unknown" | "neutral" | "sensor" | "cuas" | "vp" | "va" | "sitrep";

// NATO / APP-6 affiliation tints (colour = affiliation).
export const CLASSIFICATION_TINT: Record<ClassificationTint, string> = {
  foe:      "#E4002B", // hostile red
  friendly: "#00A2E8", // friend blue
  unknown:  "#FFC72C", // unknown yellow
  neutral:  "#00A651", // neutral green
  sensor:   "#00A2E8",
  cuas:     "#00A2E8",
  vp:       "#00A2E8",
  va:       "#00A2E8",
  sitrep:   "#06B6D4",
};

/* ────────── TOT urgency ramp (used inside callouts, not on the path) ────────── */
export function totUrgencyColor(totSec: number): string {
  if (totSec <= 0) return "#64748B";
  if (totSec < 60)  return "#DC2626";
  if (totSec < 180) return "#F97316";
  return "#10B981";
}

/* ────────── marker rings ────────── */
export const MARKER_RING = {
  selected: { width: 2.5, color: "rgba(15,23,42,0.95)" },
  hover:    { width: 2,   color: "rgba(15,23,42,0.70)" },
  contributing: { width: 1.5, color: "rgba(14,165,233,0.85)" },
} as const;

/* ────────── compass anchors for de-overlap ────────── */
export type CalloutAnchor = "N" | "NE" | "E" | "SE" | "S" | "SW" | "W" | "NW";

/** Default anchor preference order — operators expect labels south of the
 *  marker first (matches the legacy `+20px` offset). */
export const ANCHOR_ORDER: CalloutAnchor[] = ["S", "E", "W", "N", "SE", "SW", "NE", "NW"];

/** Offset in % of viewport edge from marker centre toward each anchor.
 *  The map SVG is `viewBox="0 0 100 100" preserveAspectRatio="none"` so
 *  we work in the same percentage space. */
export const ANCHOR_OFFSET: Record<CalloutAnchor, { dx: number; dy: number; align: "start" | "middle" | "end"; vAlign: "start" | "middle" | "end" }> = {
  N:  { dx:  0,  dy: -1.4, align: "middle", vAlign: "end"    },
  NE: { dx:  1,  dy: -1.0, align: "start",  vAlign: "end"    },
  E:  { dx:  1.4, dy: 0,   align: "start",  vAlign: "middle" },
  SE: { dx:  1,  dy:  1.0, align: "start",  vAlign: "start"  },
  S:  { dx:  0,  dy:  1.4, align: "middle", vAlign: "start"  },
  SW: { dx: -1,  dy:  1.0, align: "end",    vAlign: "start"  },
  W:  { dx: -1.4, dy: 0,   align: "end",    vAlign: "middle" },
  NW: { dx: -1,  dy: -1.0, align: "end",    vAlign: "end"    },
};

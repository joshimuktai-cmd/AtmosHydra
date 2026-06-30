/**
 * C-UAS Operator App V2 — Design Tokens
 * Follows the UI Specification exactly. No deviations.
 * System font only. Colors are semantic, never decorative.
 */

/* ── Colors (semantic) ── */
export const C = {
  threatRed:    "#C8360A",
  warningAmber: "#EF9F27",
  safeGreen:    "#0F6E56",
  navy:         "#1A3A5C",
  infoBlue:     "#2E86DE",
  surfaceGray:  "#F5F5F5",
  textPrimary:  "#1A1A1A",
  textSecondary:"#888888",
  nightRed:     "#FF4400",
  white:        "#FFFFFF",
  border:       "#E0E0E0",
} as const;

/* ── Typography (system font only) ── */
export const FONT_FAMILY = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";

export const T = {
  screenTitle:  { fontSize: 20, fontWeight: 500 as const },
  cardTitle:    { fontSize: 16, fontWeight: 500 as const },
  body:         { fontSize: 14, fontWeight: 400 as const },
  dataValue:    { fontSize: 14, fontWeight: 600 as const },
  meta:         { fontSize: 12, fontWeight: 400 as const, color: C.textSecondary },
  criticalAlert:{ fontSize: 20, fontWeight: 700 as const, color: C.threatRed, textTransform: "uppercase" as const },
  metricNumber: { fontSize: 28, fontWeight: 700 as const },
  metricLabel:  { fontSize: 12, fontWeight: 400 as const, textTransform: "uppercase" as const, color: C.textSecondary },
} as const;

/* ── Touch Targets (hard minimums) ── */
export const TOUCH = {
  primaryAction: 64,   // NEUTRALIZE, SUBMIT
  secondaryAction: 48, // Edit, Cancel
  listItem: 56,        // Card tap area min
  toggle: 44,          // Checkbox, toggle
  textInput: 44,       // Input field height
} as const;

/* ── Spacing ── */
export const S = {
  edge: 16,            // Screen edge margin
  cardPad: 16,         // Card internal padding
  cardGap: 8,          // Gap between cards
  sectionGap: 12,      // Between section header and first card
  labelGap: 6,         // Between label and input
  buttonGap: 12,       // Between side-by-side buttons
} as const;

/* ── Style Factories ── */

export const pageStyle: React.CSSProperties = {
  padding: `12px ${S.edge}px 32px`,
  display: "flex",
  flexDirection: "column",
  gap: S.cardGap,
  fontFamily: FONT_FAMILY,
  backgroundColor: C.surfaceGray,
  minHeight: "100%",
};

export function card(stripe?: string): React.CSSProperties {
  return {
    borderRadius: 4,
    backgroundColor: C.white,
    border: `1px solid ${C.border}`,
    borderLeft: stripe ? `8px solid ${stripe}` : `1px solid ${C.border}`,
    padding: S.cardPad,
    fontFamily: FONT_FAMILY,
  };
}

export function sectionHeader(bg: string): React.CSSProperties {
  return {
    height: 48,
    borderRadius: 4,
    backgroundColor: bg,
    color: bg === C.surfaceGray || bg === "#E5E7EB" ? C.textPrimary : C.white,
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: `0 ${S.cardPad}px`,
    fontFamily: FONT_FAMILY,
    fontSize: 14,
    fontWeight: 600,
    cursor: "pointer",
  };
}

export function primaryCTA(bg: string = C.navy): React.CSSProperties {
  return {
    height: TOUCH.primaryAction,
    borderRadius: 4,
    border: "none",
    backgroundColor: bg,
    color: C.white,
    fontSize: 16,
    fontWeight: 700,
    fontFamily: FONT_FAMILY,
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    width: "100%",
  };
}

export function secondaryCTA(): React.CSSProperties {
  return {
    height: TOUCH.secondaryAction,
    borderRadius: 4,
    border: `1px solid ${C.border}`,
    backgroundColor: C.white,
    color: C.textPrimary,
    fontSize: 14,
    fontWeight: 600,
    fontFamily: FONT_FAMILY,
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    width: "100%",
  };
}

export function pill(bg: string, fg: string = C.white): React.CSSProperties {
  return {
    display: "inline-flex",
    alignItems: "center",
    padding: "4px 12px",
    borderRadius: 4,
    backgroundColor: bg,
    color: fg,
    fontSize: 12,
    fontWeight: 600,
    fontFamily: FONT_FAMILY,
    textTransform: "uppercase",
    letterSpacing: "0.04em",
    whiteSpace: "nowrap",
    flexShrink: 0,
  };
}

export function inputField(): React.CSSProperties {
  return {
    height: TOUCH.textInput,
    borderRadius: 4,
    border: `1px solid ${C.border}`,
    backgroundColor: C.white,
    padding: "0 16px",
    fontSize: 14,
    fontFamily: FONT_FAMILY,
    color: C.textPrimary,
    outline: "none",
    width: "100%",
  };
}

export function textArea(minLines: number = 3): React.CSSProperties {
  return {
    borderRadius: 4,
    border: `1px solid ${C.border}`,
    backgroundColor: C.white,
    padding: 16,
    fontSize: 14,
    fontFamily: FONT_FAMILY,
    color: C.textPrimary,
    outline: "none",
    width: "100%",
    resize: "vertical" as const,
    minHeight: minLines * 22 + 32,
    lineHeight: "22px",
  };
}

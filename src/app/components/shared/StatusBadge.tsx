/**
 * StatusBadge — Figma-exact pill badge component.
 *
 * Matches the copied Figma artboard badge pattern:
 * - Pill shape (rounded-[16px])
 * - Tinted background + 1px inner border in same color family
 * - 12px medium Figtree text, 18px line-height
 * - px-[8px] py-[2px] padding
 *
 * All colors are driven by CSS variables (--badge-{family}-bg/border/text)
 * defined in theme.css so they can be updated from the design system.
 */

import React from "react";

const FG = "'Figtree', sans-serif";

export type BadgeColorFamily =
  | "success"
  | "error"
  | "warning"
  | "info"
  | "purple"
  | "indigo"
  | "gray"
  | "cyan";

export interface StatusBadgeProps {
  /** The label text */
  label: string;
  /** Color family — maps to --badge-{family}-* CSS variables */
  color: BadgeColorFamily;
  /** Optional leading dot (severity indicator) */
  dot?: boolean;
  /** Optional icon element rendered before label */
  icon?: React.ReactNode;
  /** Additional className on outermost container */
  className?: string;
}

/**
 * Basic 4-colour palette for badges across the app: green (good),
 * yellow (warning), red (bad), indigo (neutral / everything else).
 * Any incoming family collapses to one of these so tables don't turn
 * into a rainbow of tags.
 */
function basicFamily(color: BadgeColorFamily): BadgeColorFamily {
  return color;
}

export function StatusBadge({ label, color, dot: _dot, icon, className }: StatusBadgeProps) {
  const fam = basicFamily(color);
  return (
    <div
      className={className}
      style={{
        display: "inline-flex",
        position: "relative",
        borderRadius: 4,
        backgroundColor: `var(--badge-${fam}-bg)`,
        flexShrink: 0,
      }}
    >
      {/* Inner border overlay */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: 4,
          border: `1px solid var(--badge-${fam}-border)`,
          pointerEvents: "none",
        }}
      />
      <div style={{ display: "flex", alignItems: "center" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "var(--space-1)",
            paddingLeft: icon ? 6 : 8,
            paddingRight: 8,
            paddingTop: 2,
            paddingBottom: 2,
          }}
        >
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
              color: `var(--badge-${fam}-text)`,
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

/** Map a mission/threat/task status string to a badge color family */
export function statusToColor(status: string): BadgeColorFamily {
  switch (status) {
    case "Critical":
    case "Failed":
    case "Escaped":
    case "Cancelled":
    case "Rejected":
    case "Aborted":
    case "Invalid":
    case "Confirmed":
      return "error";

    case "Active":
    case "Accepted":
    case "In Flight":
    case "Completed":
    case "Neutralised":
    case "Acknowledged":
      return "success";

    case "Dispatched":
    case "Dispatching":
      return "indigo";

    case "Upcoming":
      return "cyan";

    case "Unread":
    case "AARPending":
    case "AAR Pending":
    case "Assessed":
      return "warning";

    case "Draft":
    case "Read":
    case "Idle":
    case "Tentative":
    default:
      return "gray";
  }
}

/** Map a priority tier to a badge color family */
export function priorityToColor(tier: string): BadgeColorFamily {
  switch (tier) {
    case "Critical":
      return "error";
    default:
      return "gray";
  }
}

/** Map a severity level to a badge color family */
export function severityToColor(severity: string): BadgeColorFamily {
  switch (severity) {
    case "Critical":
      return "error";
    default:
      return "gray";
  }
}
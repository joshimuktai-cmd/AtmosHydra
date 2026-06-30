/**
 * DetailDrawer + primitives — shared side-panel UI for all entity detail
 * surfaces (Catalogue, Inventory, Map objects, Sensors).
 *
 * Pattern mirrors the Sensors side panel exactly so every detail view in
 * the app looks and behaves identically:
 *
 *   ┌────────────────────────────────────────────┐
 *   │  [kindPill]  Title          [statusPill] X │  ← header
 *   │              Subtitle                       │
 *   ├────────────────────────────────────────────┤
 *   │                                            │
 *   │  ┌─ SECTION HEADER ───────────────────┐   │
 *   │  │ k  ............................  v │   │  ← DetailSection
 *   │  │ k  ............................  v │   │
 *   │  └────────────────────────────────────┘   │
 *   │                                            │
 *   │  ┌─ NEXT SECTION ─────────────────────┐   │
 *   │  │ k  ............................  v │   │
 *   │  └────────────────────────────────────┘   │
 *   │                                            │
 *   ├────────────────────────────────────────────┤
 *   │ [optional footer actions]                  │
 *   └────────────────────────────────────────────┘
 *
 * No tab rail — sections stack vertically and the body scrolls.
 */

import React from "react";
import { X, Pencil, Trash2, Power } from "lucide-react";

const FG = "'Figtree', sans-serif";

/* Panel width is published to descendants so DetailSection / DetailBody can
   switch to the wide, 2-column reference layout once a panel is roomy
   enough (≥ 600 px). Narrow panels keep the original single-column cards. */
export const DrawerWidthContext = React.createContext<number>(360);
/** Threshold at/above which sections render the 2-column flat layout. */
const WIDE_AT = 520;

/* =====================================================================
   SHELL
   ===================================================================== */
export function DetailDrawer({
  width = 360, onClose, children,
}: {
  width?: number;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}
      style={{
        position: "fixed", inset: 0, zIndex: 70,
        backgroundColor: "var(--backdrop-modal)",
        display: "flex", justifyContent: "flex-end", fontFamily: FG,
      }}>
      <div onClick={(e) => e.stopPropagation()}
        style={{
          width, maxWidth: "100%", height: "100%",
          backgroundColor: "var(--card)",
          boxShadow: "var(--elevation-xl)",
          display: "flex", flexDirection: "column",
          color: "var(--foreground)",
        }}>
        <DrawerWidthContext.Provider value={width}>
          {children}
        </DrawerWidthContext.Provider>
      </div>
    </div>
  );
}

/* =====================================================================
   HEADER — large display title + muted subtitle + close, optional tabs
   ===================================================================== */
export function DetailHeader({
  title, subtitle, actions, onClose, tabs,
}: {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  onClose: () => void;
  tabs?: React.ReactNode;
}) {
  const wide = React.useContext(DrawerWidthContext) >= WIDE_AT;
  return (
    <div style={{
      padding: wide ? "16px 24px" : "16px 20px",
      borderBottom: "1px solid var(--border)",
      flexShrink: 0,
      backgroundColor: "var(--card)",
    }}>
      <div style={{
        display: "flex", alignItems: "flex-start", gap: 12,
      }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{
            fontSize: 16, fontWeight: 600, color: "#101828",
            letterSpacing: -0.1, lineHeight: "24px",
            overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
          }}>{title}</div>
          {subtitle && (
            <div style={{
              fontSize: 12, color: "#475467", marginTop: 4, lineHeight: "18px",
              overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
            }}>{subtitle}</div>
          )}
        </div>
        {actions}
        <button onClick={onClose} aria-label="Close"
          style={{
            width: 28, height: 28, padding: 0, borderRadius: "var(--radius-button)",
            border: "none", backgroundColor: "transparent",
            color: "var(--muted-foreground)", cursor: "pointer",
            display: "inline-flex", alignItems: "center", justifyContent: "center",
            flexShrink: 0,
          }}>
          <X size={18} />
        </button>
      </div>
      {tabs && <div style={{ marginTop: 16 }}>{tabs}</div>}
    </div>
  );
}

/* =====================================================================
   TABS — segmented pill row used inside the header.
   Thin wrapper around SegmentedControl so the visual treatment is
   shared across PageHeader filters, drawer tabs, and inventory panels.
   ===================================================================== */
import { SegmentedControl as PageSegmentedControl } from "./PageHeader";

export function DetailTabs<T extends string>({
  tabs, active, onChange,
}: {
  tabs: { id: T; label: string }[];
  active: T;
  onChange: (id: T) => void;
}) {
  return (
    <PageSegmentedControl
      options={tabs.map((t) => ({ label: t.label, value: t.id }))}
      value={active}
      onChange={(v) => onChange(v as T)}
    />
  );
}

/* =====================================================================
   SECTION HEADER — small accent icon well + section title
   ===================================================================== */
export function SectionHeader({
  icon, title, accent = "#6172F3",
}: {
  icon?: React.ReactNode;
  title: string;
  accent?: string;
}) {
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 12,
      padding: "4px 4px 8px",
    }}>
      {icon && (
        <div style={{
          width: 28, height: 28, borderRadius: "var(--radius-tag)",
          backgroundColor: `${accent}14`,
          border: `1px solid ${accent}40`,
          display: "inline-flex", alignItems: "center", justifyContent: "center",
          color: accent, flexShrink: 0,
        }}>
          {icon}
        </div>
      )}
      <div style={{
        fontSize: 16, fontWeight: 700, color: "var(--foreground)",
        letterSpacing: -0.1,
      }}>{title}</div>
    </div>
  );
}

/* =====================================================================
   BODY — stacked sections, scrolls. Plain white background — no grey
   wash; sections sit directly on the panel surface.
   ===================================================================== */
export function DetailBody({ children }: { children: React.ReactNode }) {
  const wide = React.useContext(DrawerWidthContext) >= WIDE_AT;
  return (
    <div style={{
      flex: 1, overflow: "auto",
      padding: wide ? "24px 16px 24px" : "20px 16px 24px",
      display: "flex", flexDirection: "column", gap: wide ? 24 : 24,
      backgroundColor: "#FFFFFF",
    }}>{children}</div>
  );
}

/* =====================================================================
   SECTION — title sits OUTSIDE the card (like the reference). The card
   itself holds only the field rows, with no internal sub-label.
   Last row's bottom divider is suppressed so the card doesn't look
   like it has a trailing empty separator.
   ===================================================================== */
export function DetailSection({ title, children }: { title: string; children: React.ReactNode }) {
  const wide = React.useContext(DrawerWidthContext) >= WIDE_AT;
  const items = React.Children.toArray(children);

  // ── Wide (≥600px): flat, reference layout — section title with a
  //    full-width divider, then KV pairs in a 2-column grid. Non-KV
  //    children span the full width on their own row. ──
  if (wide) {
    // Group consecutive KV children into rows of two; any non-KV child
    // (chart, custom div, image strip) breaks the pair and spans both cols.
    type Row = { kind: "kv"; cells: React.ReactNode[] } | { kind: "full"; node: React.ReactNode };
    const rows: Row[] = [];
    let buf: React.ReactNode[] = [];
    const flush = () => { if (buf.length) { rows.push({ kind: "kv", cells: buf }); buf = []; } };
    items.forEach((c) => {
      if (React.isValidElement(c) && c.type === KV) {
        buf.push(c);
        if (buf.length === 2) flush();
      } else {
        flush();
        rows.push({ kind: "full", node: c });
      }
    });
    flush();

    return (
      <div style={{
        display: "flex", flexDirection: "column", gap: 12,
        paddingBottom: 24, borderBottom: "1px solid #EAECF0",
      }}>
        {/* Section title above the card — Figtree Medium 14 / Gray900 */}
        <div style={{
          fontSize: 14, fontWeight: 500, color: "#101828",
          lineHeight: "20px", letterSpacing: -0.1,
        }}>{title}</div>
        {/* Card — 1px Gray200 border, 6px radius, holds the 2-column grid */}
        <div style={{
          border: "1px solid #EAECF0", borderRadius: 6,
          backgroundColor: "#FFFFFF", boxShadow: "var(--elevation-card)",
          padding: "8px 24px",
        }}>
          {rows.map((row, ri) => {
            const last = ri === rows.length - 1;
            const borderBottom = last ? "none" : "1px solid #EAECF0";
            if (row.kind === "full") {
              return <div key={ri} style={{ borderBottom, padding: "16px 0" }}>{row.node}</div>;
            }
            return (
              <div key={ri} style={{
                display: "grid", gridTemplateColumns: "1fr 1fr", columnGap: 32,
                borderBottom, padding: "16px 0",
              }}>
                {row.cells.map((cell, ci) => <div key={ci}>{cell}</div>)}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // ── Narrow: original single-column card. ──
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {/* Title floats above the card — medium weight, generous spacing */}
      <div style={{
        fontSize: 14, fontWeight: 500, color: "var(--foreground)",
        letterSpacing: -0.1, paddingLeft: 4,
      }}>{title}</div>
      <div style={{
        border: "1px solid var(--border)", borderRadius: "var(--radius-card)",
        backgroundColor: "var(--card)",
        boxShadow: "var(--elevation-card)",
        padding: "4px 16px",
      }}>
        {items.map((c, i) => (
          <div key={i} style={{
            borderBottom: i < items.length - 1 ? "1px solid #F2F4F7" : "none",
          }}>
            {c}
          </div>
        ))}
      </div>
    </div>
  );
}

/* =====================================================================
   KEY · VALUE row — stacked: small grey label on top, bold dark value
   underneath. The divider between rows is owned by the parent
   DetailSection so the last row never carries a trailing separator.
   ===================================================================== */
export function KV({ k, v, action }: {
  k: string;
  v?: React.ReactNode;
  action?: React.ReactNode;
}) {
  const wide = React.useContext(DrawerWidthContext) >= WIDE_AT;
  const display = v == null || v === "" ? "—" : v;
  return (
    <div style={{
      padding: wide ? 0 : "12px 0",
      display: "flex", flexDirection: "column", gap: 8,
      fontFamily: FG,
    }}>
      <div style={{
        // Figma: label = Gray800 #182230, Regular 14/20
        fontSize: wide ? 14 : 13,
        color: wide ? "#182230" : "var(--muted-foreground)",
        fontWeight: 400, lineHeight: "20px",
        letterSpacing: -0.05,
      }}>{k}</div>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <div style={{
          // Figma: value = black, SemiBold 14/20
          fontSize: 14, fontWeight: wide ? 600 : 500,
          color: wide ? "#000000" : "var(--foreground)",
          fontVariantNumeric: "tabular-nums",
          lineHeight: "20px", letterSpacing: -0.1,
          flex: 1, minWidth: 0,
          overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
        }}>{display}</div>
        {action}
      </div>
    </div>
  );
}

/* =====================================================================
   NOTE — soft callout for explanatory text inside a section
   ===================================================================== */
export function Note({ children }: { children: React.ReactNode }) {
  return (
    <div style={{
      padding: 12, fontSize: 12, color: "var(--muted-foreground)", lineHeight: 1.5,
      border: "1px dashed var(--border)", borderRadius: "var(--radius-tag)",
      backgroundColor: "var(--secondary)",
    }}>{children}</div>
  );
}

/* =====================================================================
   VIEW DETAILS ROW — left-aligned "View details" CTA dropped in as the
   LAST child of a linked-entity DetailSection card (Operator, Model,
   Bridge, …). The card's own row-divider logic puts a separator above it,
   so it reads as its own row after a separator. Text-only, left-aligned —
   identical everywhere it appears.
   ===================================================================== */
export function ViewDetailsRow({ label = "View details", onClick }: { label?: string; onClick?: () => void }) {
  return (
    <div style={{
      display: "flex", alignItems: "center",
      justifyContent: "flex-start", fontFamily: FG, gridColumn: "1 / -1",
    }}>
      <button type="button"
        onClick={(e) => { if (onClick) onClick(); else e.preventDefault(); }}
        style={{
          padding: 0, background: "none", border: "none", cursor: "pointer",
          fontFamily: FG, fontSize: 14, fontWeight: 500,
          color: "var(--muted-foreground)", whiteSpace: "nowrap",
        }}>
        {label}
      </button>
    </div>
  );
}

/* =====================================================================
   FOOTER — standardized bottom action bar.
   Padding (12px 18px) matches DetailBody horizontal padding so any
   full-width button inside sits exactly under, and the same width as,
   the inner cards. Children are laid out side-by-side and stretched
   equally (`flex: 1`) so a single button automatically goes full-width.
   ===================================================================== */
export function DetailFooter({ children }: { children: React.ReactNode }) {
  return (
    <div style={{
      padding: "12px 20px", borderTop: "1px solid var(--border)",
      backgroundColor: "var(--card)",
      display: "flex", gap: 8, flexShrink: 0,
    }}>{children}</div>
  );
}

/* =====================================================================
   FOOTER BUTTON STYLES — every detail panel should use one of these so
   the primary action consistently sits at the bottom, full-width.
   ===================================================================== */
export const footerBtn: React.CSSProperties = {
  flex: 1,
  height: 40, padding: "0 16px", borderRadius: "var(--radius-button)",
  border: "none", cursor: "pointer",
  fontFamily: FG, fontSize: 14, fontWeight: 600,
  display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8,
};

export const primaryFooterBtn: React.CSSProperties = {
  ...footerBtn,
  backgroundColor: "var(--primary)", color: "var(--primary-foreground)",
};

export const dangerFooterBtn: React.CSSProperties = {
  ...footerBtn,
  backgroundColor: "var(--destructive)", color: "#ffffff",
};

export const successFooterBtn: React.CSSProperties = {
  ...footerBtn,
  backgroundColor: "var(--chart-green)", color: "#ffffff",
};

export const warnFooterBtn: React.CSSProperties = {
  ...footerBtn,
  backgroundColor: "var(--chart-amber)", color: "#ffffff",
};

export const ghostFooterBtn: React.CSSProperties = {
  ...footerBtn,
  backgroundColor: "var(--card)", color: "var(--foreground)",
  border: "1px solid var(--border)",
};

/* =====================================================================
   CHANGE-LOG ROWS — edit history rendered newest-first as rows. Used by the
   Catalogue + Inventory detail "History" sections.
   ===================================================================== */
function changeInitials(name: string): string {
  const parts = (name || "").trim().split(/\s+/).filter(Boolean).slice(-2);
  return parts.map((p) => (p.replace(/[^A-Za-z]/g, "")[0] || "")).join("").toUpperCase() || "U";
}
export function ChangeLogRows({ entries }: { entries: { at: number; by: string; note: string }[] }) {
  if (!entries.length) {
    return <div style={{ fontSize: 14, color: "var(--muted-foreground)", fontFamily: FG }}>No changes recorded yet.</div>;
  }
  return (
    <div style={{ display: "flex", flexDirection: "column", gridColumn: "1 / -1" }}>
      {entries.map((e, i) => (
        <div key={i} style={{
          display: "flex", gap: 10, alignItems: "flex-start",
          paddingTop: i === 0 ? 0 : 12,
          paddingBottom: i === entries.length - 1 ? 0 : 12,
          borderTop: i ? "1px solid var(--border)" : "none",
        }}>
          <span style={{
            width: 24, height: 24, flexShrink: 0, borderRadius: "var(--radius-tag)",
            backgroundColor: "var(--secondary)", color: "var(--foreground)",
            display: "inline-flex", alignItems: "center", justifyContent: "center",
            fontSize: 10, fontWeight: 700, fontFamily: FG,
          }}>{changeInitials(e.by)}</span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 14, fontWeight: 500, color: "var(--foreground)", fontFamily: FG }}>{e.note}</div>
            <div style={{ fontSize: 12, color: "var(--muted-foreground)", fontFamily: FG, marginTop: 2 }}>
              {e.by} · {new Date(e.at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/* =====================================================================
   EDIT / DELETE FOOTER — the single, canonical action bar so every detail
   side panel shows identical Edit + Delete CTAs (Delete = ghost, Edit =
   primary). Optional Override sits between them when provided.
   ===================================================================== */
export function EditDeleteFooter({ onEdit, onDelete, onOverride }: {
  onEdit?: () => void;
  onDelete?: () => void;
  onOverride?: () => void;
}) {
  if (!onEdit && !onDelete && !onOverride) return null;
  return (
    <DetailFooter>
      {onDelete && (
        <button onClick={onDelete} style={ghostFooterBtn}>
          <Trash2 size={13} /> Delete
        </button>
      )}
      {onOverride && (
        <button onClick={onOverride} style={ghostFooterBtn}>
          <Power size={13} /> Override
        </button>
      )}
      {onEdit && (
        <button onClick={onEdit} style={primaryFooterBtn}>
          <Pencil size={13} /> Edit
        </button>
      )}
    </DetailFooter>
  );
}

/* =====================================================================
   SHARED BUTTON STYLES
   ===================================================================== */
export const iconBtn: React.CSSProperties = {
  display: "inline-flex", alignItems: "center", justifyContent: "center",
  width: 28, height: 28, padding: 0,
  border: "1px solid var(--border)", borderRadius: "var(--radius-button)",
  backgroundColor: "var(--card)",
  color: "var(--foreground)", cursor: "pointer",
};

export const headerActionBtn: React.CSSProperties = {
  display: "inline-flex", alignItems: "center", gap: 8,
  padding: "8px 12px", borderRadius: "var(--radius-button)",
  border: "1px solid var(--border)", backgroundColor: "var(--card)",
  color: "var(--foreground)", fontFamily: FG, fontSize: 12, fontWeight: 500,
  cursor: "pointer",
};

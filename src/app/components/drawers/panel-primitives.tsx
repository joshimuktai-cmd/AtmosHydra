import React, { useState, type ElementType } from "react";
import { ChevronRight, ChevronDown, ChevronUp } from "lucide-react";

const FG = "'Figtree', sans-serif";

/* ------------------------------------------------------------------ */
/*  Pill-style Tab Bar — thin wrapper around the shared                */
/*  SegmentedControl so every drawer's tab strip looks identical.      */
/* ------------------------------------------------------------------ */

import { SegmentedControl } from "../shared/PageHeader";

export function PanelTabBar({
  tabs,
  active,
  onSelect,
}: {
  tabs: { key: string; label: string }[];
  active: string;
  onSelect: (k: string) => void;
}) {
  return (
    <SegmentedControl
      options={tabs.map((t) => ({ label: t.label, value: t.key }))}
      value={active}
      onChange={onSelect}
    />
  );
}

/* ------------------------------------------------------------------ */
/*  Section Header                                                     */
/*  Figma: gap-12, icon 32×32 rounded-6 #eef4ff, 16px SemiBold       */
/*  No own margin — parent flex gap provides section spacing           */
/* ------------------------------------------------------------------ */

export function SectionHeader({
  icon: Icon,
  label,
}: {
  icon: React.ElementType;
  label: string;
}) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "var(--space-3)", /* 12 */
      }}
    >
      <div
        style={{
          width: 32,               /* 8×4 */
          height: 32,
          borderRadius: "var(--radius)",
          backgroundColor: "var(--badge-indigo-bg)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        <Icon
          style={{
            width: 16,            /* 4×4 */
            height: 16,
            color: "var(--badge-indigo-text)",
          }}
        />
      </div>
      <span
        style={{
          fontSize: "var(--text-base)", /* 16 */
          fontFamily: FG,
          fontWeight: 600,
          lineHeight: "24px",           /* 6×4 */
          color: "var(--foreground)",
        }}
      >
        {label}
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Content Card                                                       */
/*  Figma: bg-white, rounded-12, border #eaecf0, px-24 py-32, gap-32 */
/* ------------------------------------------------------------------ */

export function ContentCard({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      style={{
        backgroundColor: "var(--card)",
        borderRadius: "var(--radius-card)",                    /* 4px max */
        border: "1px solid var(--border)",
        padding: "var(--space-8) var(--space-6)", /* 32 24 */
        display: "flex",
        flexDirection: "column",
        gap: "var(--space-8)",               /* 32 */
        width: "100%",
      }}
    >
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Sub-section Label                                                  */
/*  Figma: 12px/18 SemiBold #475467, pb-8, full-width bottom border   */
/* ------------------------------------------------------------------ */

export function SubSectionLabel({ title }: { title: React.ReactNode }) {
  return (
    <div
      style={{
        position: "relative",
        paddingBottom: "var(--space-2)", /* 8 */
        width: "100%",
      }}
    >
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: 1,
          backgroundColor: "var(--border)",
        }}
      />
      <span
        style={{
          fontSize: "var(--text-xs)", /* 12 */
          fontFamily: FG,
          fontWeight: 600,
          lineHeight: "18px",
          color: "var(--card-foreground)",
        }}
      >
        {title}
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  KV Field  (label stacked above value)                              */
/*  Figma "Label and text": flex-col gap-8, each flex-1               */
/*  Label: 14px/20 Regular #182230  ·  Value: 14px/20 SemiBold black  */
/* ------------------------------------------------------------------ */

export function KVField({
  label,
  value,
  valueColor,
}: {
  label: React.ReactNode;
  value: string;
  valueColor?: string;
}) {
  return (
    <div
      style={{
        flex: "1 0 0",
        minWidth: 0,
        display: "flex",
        flexDirection: "column",
        gap: "var(--space-2)", /* 8 */
      }}
    >
      <span
        style={{
          fontSize: "var(--text-xs)",   /* 12 — label */
          fontFamily: FG,
          fontWeight: "var(--font-weight-normal)" as any,
          lineHeight: "16px",
          color: "var(--muted-foreground)",
        }}
      >
        {label}
      </span>
      <span
        style={{
          fontSize: "var(--text-sm)",   /* 14 — value */
          fontFamily: FG,
          fontWeight: 500,              /* medium */
          lineHeight: "20px",
          color: valueColor || "var(--foreground)",
          wordBreak: "break-word",
        }}
      >
        {value}
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  KV Row — horizontal row of KVField children                        */
/*  Figma: gap-32, pb-16, full-width bottom border                    */
/* ------------------------------------------------------------------ */

export function KVRow({
  children,
  noBorder,
}: {
  children: React.ReactNode;
  noBorder?: boolean;
}) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "flex-start",
        gap: "var(--space-8)",          /* 32 */
        paddingBottom: noBorder ? 0 : "var(--space-4)", /* 16 */
        position: "relative",
        width: "100%",
      }}
    >
      {!noBorder && (
        <div
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            height: 1,
            backgroundColor: "var(--border)",
          }}
        />
      )}
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Expandable / Accordion Row                                         */
/*  Figma: pb-32, bottom border, label 14/20 SemiBold, chevron 20×20  */
/* ------------------------------------------------------------------ */

export function ExpandableRow({
  label,
  badge,
  children,
}: {
  label: string;
  badge?: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div
      style={{
        position: "relative",
        paddingBottom: "var(--space-8)", /* 32 */
        width: "100%",
      }}
    >
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: 1,
          backgroundColor: "var(--border)",
        }}
      />
      <button
        onClick={() => setOpen(!open)}
        style={{
          display: "flex",
          alignItems: "center",
          width: "100%",
          textAlign: "left" as const,
          background: "none",
          border: "none",
          cursor: "pointer",
          padding: 0,
          gap: "var(--space-2)", /* 8 */
        }}
      >
        <span
          style={{
            fontSize: "var(--text-sm)", /* 14 */
            fontFamily: FG,
            fontWeight: 600,
            lineHeight: "20px",
            color: "var(--foreground)",
            flex: 1,
          }}
        >
          {label}
        </span>
        {badge && (
          <span
            style={{
              fontSize: "var(--text-xs)", /* 12 */
              fontFamily: FG,
              fontWeight: "var(--font-weight-normal)" as any,
              lineHeight: "18px",
              color: "var(--muted-foreground)",
            }}
          >
            {badge}
          </span>
        )}
        {open ? (
          <ChevronDown
            style={{
              width: 20,  /* 5×4 */
              height: 20,
              color: "var(--muted-foreground)",
              flexShrink: 0,
            }}
          />
        ) : (
          <ChevronRight
            style={{
              width: 20,
              height: 20,
              color: "var(--muted-foreground)",
              flexShrink: 0,
            }}
          />
        )}
      </button>
      {open && (
        <div style={{ paddingTop: "var(--space-4)" /* 16 */ }}>
          {children}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Divider — 1px border line, full-width                              */
/* ------------------------------------------------------------------ */

export function Divider() {
  return (
    <div
      style={{
        height: 1,
        backgroundColor: "var(--border)",
        width: "100%",
      }}
    />
  );
}

/* ------------------------------------------------------------------ */
/*  KV Grid — single-column key-value list (compact, bordered box)     */
/*  Used for inline detail grids inside validation/telemetry sections   */
/* ------------------------------------------------------------------ */

export function KVGrid({
  items,
}: {
  items: { label: string; value: string; valueColor?: string }[];
}) {
  return (
    <div
      style={{
        border: "1px solid var(--border)",
        borderRadius: "var(--radius)",  /* 4 */
        overflow: "hidden",
      }}
    >
      {items.map((item, i) => (
        <div key={i}>
          {i > 0 && (
            <div style={{ height: 1, backgroundColor: "var(--border)" }} />
          )}
          <div
            style={{
              display: "flex",
              alignItems: "flex-start",
              justifyContent: "space-between",
              padding: "var(--space-2) var(--space-3)", /* 8 12 */
              gap: "var(--space-3)",                    /* 12 */
            }}
          >
            <span
              style={{
                fontSize: "var(--text-xs)", /* 12 — label */
                fontFamily: FG,
                fontWeight: "var(--font-weight-normal)" as any,
                color: "var(--muted-foreground)",
                flexShrink: 0,
              }}
            >
              {item.label}
            </span>
            <span
              style={{
                fontSize: "var(--text-sm)", /* 14 — value */
                fontFamily: FG,
                fontWeight: 500,            /* medium */
                color: item.valueColor || "var(--foreground)",
                textAlign: "right" as const,
                wordBreak: "break-word" as const,
              }}
            >
              {item.value}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Personnel Card                                                     */
/*  Avatar 32×32, border card, py-12 px-16, gap-12                    */
/* ------------------------------------------------------------------ */

export function PersonnelCard({
  name,
  role,
  callsign,
  statusLabel,
  statusColor,
}: {
  name: string;
  role: string;
  callsign: string;
  statusLabel: string;
  statusColor: string;
}) {
  const initials = name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2);
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        border: "1px solid var(--border)",
        borderRadius: "var(--radius)",           /* 4 */
        padding: "var(--space-3) var(--space-4)", /* 12 16 */
        gap: "var(--space-3)",                    /* 12 */
      }}
    >
      <div
        style={{
          width: 32,  /* 8×4 */
          height: 32,
          borderRadius: "50%",
          backgroundColor: "var(--secondary)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
          fontSize: "var(--text-xs)", /* 12 */
          fontFamily: FG,
          fontWeight: 600,
          color: "var(--foreground)",
        }}
      >
        {initials}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            fontSize: "var(--text-sm)", /* 14 */
            fontFamily: FG,
            fontWeight: 600,
            color: "var(--foreground)",
            lineHeight: "20px",
          }}
        >
          {name}
        </div>
        <div
          style={{
            fontSize: "var(--text-xs)", /* 12 */
            fontFamily: FG,
            fontWeight: "var(--font-weight-normal)" as any,
            color: "var(--muted-foreground)",
            lineHeight: "18px",
          }}
        >
          {role} — {callsign}
        </div>
      </div>
      <span
        style={{
          flexShrink: 0,
          fontSize: "var(--text-xs)",
          fontFamily: FG,
          fontWeight: 500,
          padding: "var(--space-1) var(--space-2)", /* 4 8 */
          borderRadius: "var(--radius)",
          backgroundColor: `color-mix(in srgb, ${statusColor} 12%, transparent)`,
          color: statusColor,
          lineHeight: "16px", /* 4×4 */
        }}
      >
        {statusLabel}
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Entity Link Card  (asset / mission / threat link)                  */
/*  Icon 16×16, chevron 20×20, border card, py-12 px-16, gap-12       */
/* ------------------------------------------------------------------ */

export function EntityLinkCard({
  icon: Icon,
  title,
  subtitle,
  onClick,
}: {
  icon: React.ElementType;
  title: string;
  subtitle: string;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      style={{
        display: "flex",
        alignItems: "center",
        width: "100%",
        textAlign: "left" as const,
        border: "1px solid var(--border)",
        borderRadius: "var(--radius)",           /* 4 */
        padding: "var(--space-3) var(--space-4)", /* 12 16 */
        gap: "var(--space-3)",                    /* 12 */
        background: "none",
        cursor: "pointer",
      }}
    >
      <Icon
        style={{
          width: 16, /* 4×4 */
          height: 16,
          flexShrink: 0,
          color: "var(--badge-indigo-text)",
        }}
      />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            fontSize: "var(--text-sm)", /* 14 */
            fontFamily: FG,
            fontWeight: 500,
            color: "var(--foreground)",
            lineHeight: "20px",
          }}
        >
          {title}
        </div>
        <div
          style={{
            fontSize: "var(--text-xs)", /* 12 */
            fontFamily: FG,
            fontWeight: "var(--font-weight-normal)" as any,
            color: "var(--muted-foreground)",
            lineHeight: "18px",
          }}
        >
          {subtitle}
        </div>
      </div>
      <ChevronRight
        style={{
          width: 20, /* 5×4 */
          height: 20,
          color: "var(--muted-foreground)",
          flexShrink: 0,
        }}
      />
    </button>
  );
}

/* ------------------------------------------------------------------ */
/*  Notification Card                                                  */
/*  icon 16×16, border card, py-12 px-16                               */
/* ------------------------------------------------------------------ */

export function NotificationCard({
  icon: Icon,
  title,
  timestamp,
  trailing,
  iconColor,
}: {
  icon: React.ElementType;
  title: string;
  timestamp: string;
  trailing?: React.ReactNode;
  iconColor?: string;
}) {
  return (
    <div
      style={{
        border: "1px solid var(--border)",
        borderRadius: "var(--radius)",            /* 4 */
        padding: "var(--space-3) var(--space-4)", /* 12 16 */
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "var(--space-2)", /* 8 */
        }}
      >
        <Icon
          style={{
            width: 16, /* 4×4 */
            height: 16,
            color: iconColor || "var(--muted-foreground)",
            flexShrink: 0,
          }}
        />
        <span
          style={{
            fontSize: "var(--text-sm)", /* 14 */
            fontFamily: FG,
            fontWeight: 500,
            color: "var(--foreground)",
            flex: 1,
            lineHeight: "20px",
          }}
        >
          {title}
        </span>
        {trailing}
      </div>
      <div
        style={{
          fontSize: "var(--text-xs)", /* 12 */
          fontFamily: FG,
          fontWeight: "var(--font-weight-normal)" as any,
          color: "var(--muted-foreground)",
          marginTop: "var(--space-1)", /* 4 */
          lineHeight: "18px",
          paddingLeft: "var(--space-6)", /* 24 = 16 icon + 8 gap */
        }}
      >
        {timestamp}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Universal Section — enforces the 7-section Right Panel IA          */
/*  Composes SectionHeader + ContentCard into a collapsible unit       */
/* ------------------------------------------------------------------ */

export function UniversalSection({
  icon,
  label,
  children,
  collapsible = false,
  defaultCollapsed = false,
}: {
  icon: ElementType;
  label: string;
  children: React.ReactNode;
  collapsible?: boolean;
  defaultCollapsed?: boolean;
}) {
  const [collapsed, setCollapsed] = useState(defaultCollapsed);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
      {/* Section header with optional collapse toggle */}
      {collapsible ? (
        <button
          onClick={() => setCollapsed(!collapsed)}
          style={{
            display: "flex", alignItems: "center", gap: "var(--space-3)",
            cursor: "pointer", border: "none", background: "none", padding: 0,
            width: "100%", textAlign: "left",
          }}
        >
          <div
            style={{
              width: 32, height: 32, borderRadius: "var(--radius)",
              backgroundColor: "var(--badge-indigo-bg)",
              display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
            }}
          >
            {React.createElement(icon, { style: { width: 16, height: 16, color: "var(--badge-indigo-text)" } })}
          </div>
          <span style={{ fontSize: "var(--text-base)", fontFamily: FG, fontWeight: 600, lineHeight: "24px", color: "var(--foreground)", flex: 1 }}>
            {label}
          </span>
          {collapsed
            ? <ChevronDown style={{ width: 16, height: 16, color: "var(--muted-foreground)", flexShrink: 0 }} />
            : <ChevronUp style={{ width: 16, height: 16, color: "var(--muted-foreground)", flexShrink: 0 }} />
          }
        </button>
      ) : (
        <SectionHeader icon={icon} label={label} />
      )}

      {/* Content card — hidden when collapsed */}
      {!collapsed && (
        <ContentCard>{children}</ContentCard>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  ActionButton — inline action for Section 5 (Primary Actions)       */
/* ------------------------------------------------------------------ */

export function ActionButton({
  label, icon: Icon, variant = "outline", onClick, disabled = false,
}: {
  label: string;
  icon?: ElementType;
  variant?: "outline" | "primary" | "destructive";
  onClick: () => void;
  disabled?: boolean;
}) {
  const bgMap = { outline: "transparent", primary: "var(--foreground)", destructive: "var(--badge-error-bg)" };
  const colorMap = { outline: "var(--foreground)", primary: "var(--background)", destructive: "var(--badge-error-text)" };
  const borderMap = { outline: "1px solid var(--border)", primary: "none", destructive: "1px solid var(--badge-error-border)" };

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        display: "inline-flex", alignItems: "center", gap: "var(--space-2)",
        padding: "var(--space-2) var(--space-3)", borderRadius: "var(--radius-button)",
        border: borderMap[variant],
        backgroundColor: bgMap[variant],
        color: colorMap[variant],
        fontSize: "var(--text-sm)", fontFamily: FG, fontWeight: 600,
        cursor: disabled ? "default" : "pointer",
        opacity: disabled ? 0.4 : 1,
        transition: "opacity 150ms",
      }}
    >
      {Icon && <Icon style={{ width: 14, height: 14 }} />}
      {label}
    </button>
  );
}
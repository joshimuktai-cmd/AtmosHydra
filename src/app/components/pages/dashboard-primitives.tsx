/**
 * Slim, insight-oriented dashboard primitives.
 * Replaces the bulky Card/SummaryCard look in Tasks/Assets/Sites dashboards.
 *
 * Design goals:
 *   • dense (max info per pixel)
 *   • thin bars, no chunky shadows
 *   • numeric, comparative, gap-finding — not "look how many items we have"
 */

import React from "react";

const FG = "'Figtree', sans-serif";

/* ============================================================ */
/*  ChartHost — synchronous-measurement wrapper                  */
/*                                                                */
/*  Replaces recharts <ResponsiveContainer> for Figma export      */
/*  compatibility. ResponsiveContainer uses an async              */
/*  ResizeObserver and renders no chart content on first paint,   */
/*  which is exactly what html-to-design captures — so charts     */
/*  come out as empty boxes.                                      */
/*                                                                */
/*  ChartHost measures via clientWidth in useLayoutEffect         */
/*  (synchronous, pre-paint) and passes explicit pixel width +    */
/*  height to its child render-prop. Recharts then renders with   */
/*  definite dimensions on the very first frame.                  */
/* ============================================================ */
export function ChartHost({
  height,
  children,
}: {
  height: number;
  children: (w: number, h: number) => React.ReactNode;
}) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [w, setW] = React.useState<number>(0);

  React.useLayoutEffect(() => {
    if (!ref.current) return;
    const el = ref.current;
    const measure = () => {
      const next = Math.max(0, el.clientWidth);
      setW((prev) => (prev !== next ? next : prev));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={ref} style={{ width: "100%", height, position: "relative" }}>
      {w > 0 && children(w, height)}
    </div>
  );
}

/* ============================================================ */
/*  Recharts theme — semantic palette                            */
/*  Designed: 1 primary, 1 success, 1 warn, 1 danger, 1 neutral, */
/*  + violet accent. Used in rotation for categorical fills      */
/*  and via thresholds for sequential/comparative bars.           */
/* ============================================================ */
export const CHART = {
  tick:    { fontSize: 12, fill: "#64748b", fontFamily: FG },
  grid:    { stroke: "#e2e8f0", strokeDasharray: "2 4" },
  bar:     "#9333ea",          // primary bar tone
  barAlt:  "rgba(147,51,234,0.350)",
  tooltip: {
    background: "#ffffff",
    border: "1px solid var(--border)",
    borderRadius: 8,
    fontSize: 12,
    fontFamily: FG,
    padding: "8px 8px",
    boxShadow: "0 1px 3px 0 rgba(16,24,40,0.06), 0 1px 2px 0 rgba(16,24,40,0.04)",
  } as React.CSSProperties,
  legend: {
    fontSize: 12,
    fontFamily: FG,
    color: "#64748b",
    paddingTop: 8,
  } as React.CSSProperties,

  /* Semantic singles */
  primary: "#9333ea",
  success: "#22c55e",
  warning: "#f59e0b",
  danger:  "#ef4444",
  neutral: "#94a3b8",
  violet:  "#8B5CF6",
  cyan:    "#06B6D4",

  /* Categorical palette (6 distinct, modern) — used for pies + multi-series bars */
  palette: [
    "#9333ea",
    "#22c55e",
    "#f59e0b",
    "#ef4444",
    "#8B5CF6",
    "#94a3b8",
  ],

  /* Sequential 5-step indigo ramp — for ordered bands */
  ramp: [
    "#e4ccfa",
    "#cea3f6",
    "#b97af1",
    "#a352ed",
    "#9333ea",
  ],
};

/** Threshold helper — pick a color from a value vs. cut-offs */
export function thresholdColor(value: number, lowMax: number, midMax: number) {
  if (value <= lowMax) return CHART.danger;
  if (value <= midMax) return CHART.warning;
  return CHART.success;
}

/* ============================================================ */
/*  Table primitives — clean, dense, 1px hairline rows            */
/* ============================================================ */
export function DataTable({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ width: "100%", overflowX: "auto" }}>
      <table style={{
        width: "100%", borderCollapse: "collapse", fontFamily: FG,
        fontSize: 12,
      }}>
        {children}
      </table>
    </div>
  );
}

export function THead({ columns }: { columns: { label: string; align?: "left" | "right" | "center"; width?: number | string }[] }) {
  return (
    <thead>
      <tr>
        {columns.map((c) => (
          <th
            key={c.label}
            style={{
              textAlign: c.align ?? "left",
              padding: "12px 12px",
              fontSize: 12,
              fontWeight: 600,
              letterSpacing: "0.06em",
              textTransform: "uppercase",
              color: "#64748b",
              borderBottom: "1px solid #e2e8f0",
              width: c.width,
              fontFamily: FG,
              whiteSpace: "nowrap",
            }}
          >
            {c.label}
          </th>
        ))}
      </tr>
    </thead>
  );
}

export function TR({ children, last }: { children: React.ReactNode; last?: boolean }) {
  return (
    <tr style={{ borderBottom: last ? "none" : "1px solid #e2e8f0" }}>
      {children}
    </tr>
  );
}

export function TD({
  children, align = "left", mono, muted, width, bold,
}: {
  children: React.ReactNode;
  align?: "left" | "right" | "center";
  mono?: boolean;
  muted?: boolean;
  width?: number | string;
  bold?: boolean;
}) {
  return (
    <td style={{
      padding: "12px 12px",
      textAlign: align,
      verticalAlign: "middle",
      width,
      color: muted ? "#64748b" : "#101828",
      fontWeight: bold ? 600 : 400,
      fontVariantNumeric: mono ? "tabular-nums" : undefined,
      fontFamily: FG,
      whiteSpace: "nowrap",
    }}>
      {children}
    </td>
  );
}

/* -------- Panel: slim card replacing CardHeader/CardContent ------------- */

export function Panel({
  title, subtitle, right, children, padded = true,
}: {
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  right?: React.ReactNode;
  children: React.ReactNode;
  padded?: boolean;
}) {
  return (
    <div
      style={{
        border: "1px solid #e2e8f0",
        borderRadius: 6,
        backgroundColor: "#ffffff",
        fontFamily: FG,
        overflow: "hidden",
      }}
    >
      {(title || right) && (
        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: 8,
            padding: "12px 16px",
            borderBottom: "1px solid #e2e8f0",
            backgroundColor: "#ffffff",
          }}
        >
          <div style={{ minWidth: 0 }}>
            {title && (
              <div style={{ fontSize: 12, fontWeight: 600, color: "#101828", letterSpacing: "0.01em", lineHeight: "16px" }}>
                {title}
              </div>
            )}
            {subtitle && (
              <div style={{ fontSize: 12, color: "#64748b", marginTop: 4, lineHeight: "14px" }}>
                {subtitle}
              </div>
            )}
          </div>
          {right && <div style={{ flexShrink: 0 }}>{right}</div>}
        </div>
      )}
      <div style={{ padding: padded ? 14 : 0 }}>{children}</div>
    </div>
  );
}

/* -------- Stat strip: row of dense, label-above-value KPIs -------------- */

export type StatTone = "default" | "warn" | "danger" | "good";

export interface StatItem {
  label: string;
  value: string | number;
  hint?: string;
  tone?: StatTone;
}

/**
 * Minimalistic palette:
 *   default · good · warn → foreground (rely on hint text + bar density)
 *   danger only           → red — reserved for true breach / exposure
 */
const TONE_FG: Record<StatTone, string> = {
  default: "#101828",
  warn:    "#101828",
  danger:  "#ef4444",
  good:    "#101828",
};

export function StatStrip({ items }: { items: StatItem[] }) {
  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        border: "1px solid #e2e8f0",
        borderRadius: 6,
        backgroundColor: "#ffffff",
        fontFamily: FG,
      }}
    >
      {items.map((s, i) => (
        <div
          key={s.label}
          style={{
            flex: "1 1 0",
            minWidth: 140,
            padding: "16px 20px",
            borderRight: i < items.length - 1 ? "1px solid #e2e8f0" : "none",
            display: "flex", flexDirection: "column", gap: 4,
          }}
        >
          <span
            style={{
              fontSize: 12, fontWeight: 600, letterSpacing: "0.06em",
              textTransform: "uppercase",
              color: "#64748b",
            }}
          >
            {s.label}
          </span>
          <span
            style={{
              fontSize: 24, fontWeight: 700,
              lineHeight: "26px",
              color: TONE_FG[s.tone ?? "default"],
              fontVariantNumeric: "tabular-nums",
              letterSpacing: "-0.02em",
            }}
          >
            {s.value}
          </span>
          {s.hint && (
            <span style={{ fontSize: 12, color: "#64748b", lineHeight: "14px" }}>
              {s.hint}
            </span>
          )}
        </div>
      ))}
    </div>
  );
}

/* -------- MicroBar: thin horizontal bar for inline lists ---------------- */

export function MicroBar({
  value, max, color = "#101828", width = 120, height = 4,
}: {
  value: number; max: number;
  color?: string; width?: number | string; height?: number;
}) {
  const pct = max <= 0 ? 0 : Math.min(100, (value / max) * 100);
  return (
    <div style={{
      width, height, borderRadius: height / 2,
      backgroundColor: "#f9fbfd",
      overflow: "hidden",
    }}>
      <div style={{ width: `${pct}%`, height: "100%", backgroundColor: color, borderRadius: height / 2 }} />
    </div>
  );
}

/* -------- DataRow: dense label · bar · value ---------------------------- */

export function DataRow({
  label, value, max, color, leading, valueSuffix,
}: {
  label: React.ReactNode;
  value: number;
  max: number;
  color?: string;
  leading?: React.ReactNode;
  valueSuffix?: string;
}) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: FG, padding: "8px 0" }}>
      {leading}
      <span style={{
        flex: 1, minWidth: 0,
        fontSize: 12, color: "#101828", fontWeight: 500,
        whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
      }}>
        {label}
      </span>
      <MicroBar value={value} max={max} color={color} width={120} />
      <span style={{
        width: 44, textAlign: "right",
        fontSize: 12, fontWeight: 600, color: "#101828",
        fontVariantNumeric: "tabular-nums",
      }}>
        {value.toLocaleString()}{valueSuffix ?? ""}
      </span>
    </div>
  );
}

/* -------- Pill: colored chip ------------------------------------------- */

export function Pill({
  label, color = "#64748b", solid = false,
}: { label: React.ReactNode; color?: string; solid?: boolean }) {
  // Default appearance is neutral. Color is only applied as foreground/outline
  // when the caller explicitly asks for an emphasised hue (e.g. danger red).
  const isNeutral = color === "#64748b";
  return (
    <span style={{
      fontFamily: FG,
      display: "inline-flex", alignItems: "center",
      fontSize: 12, fontWeight: 600, lineHeight: "14px",
      padding: "0px 8px", borderRadius: 999,
      whiteSpace: "nowrap",
      backgroundColor: solid ? color : "transparent",
      color: solid ? "#fff" : (isNeutral ? "#64748b" : color),
      border: solid
        ? `1px solid ${color}`
        : `1px solid ${isNeutral ? "#e2e8f0" : `rgba(0,0,0,0.350)`}`,
    }}>
      {label}
    </span>
  );
}

/* -------- HeatCell: matrix cell with intensity ------------------------- */

/** Returns an rgba(r, g, b, alpha) string for a hex colour at a given alpha.
 *  Used in place of CSS `color-mix(... transparent)` / `color-mix(... white)` so
 *  exporters that don't understand color-mix() see a literal rgba value. */
function tintRGBA(hex: string, alpha: number): string {
  const m = hex.match(/^#([0-9a-fA-F]{6})$/);
  if (!m) return hex;
  const r = parseInt(m[1].slice(0, 2), 16);
  const g = parseInt(m[1].slice(2, 4), 16);
  const b = parseInt(m[1].slice(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha.toFixed(3)})`;
}

export function HeatCell({
  value, intensity = 0, color = "#101828", subtitle, height = 56,
}: {
  value: React.ReactNode;
  intensity?: number; // 0..1
  color?: string;
  subtitle?: React.ReactNode;
  height?: number;
}) {
  const pct = Math.max(0, Math.min(1, intensity));
  return (
    <div style={{
      height, borderRadius: "var(--radius-tag)", border: "1px solid var(--border)",
      display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center",
      backgroundColor: pct === 0
        ? "#ffffff"
        : tintRGBA(color, (8 + pct * 28) / 100),
      gap: 0,
      fontFamily: FG,
    }}>
      <span style={{
        fontSize: 16, fontWeight: 700,
        color: pct === 0 ? "#64748b" : "#101828",
        lineHeight: "20px", fontVariantNumeric: "tabular-nums",
      }}>
        {value}
      </span>
      {subtitle && (
        <span style={{ fontSize: 12, color: "#64748b", lineHeight: "12px" }}>
          {subtitle}
        </span>
      )}
    </div>
  );
}

/* -------- Sparkline: tiny inline line ---------------------------------- */

export function Sparkline({
  values, width = 80, height = 20, color = "#101828",
}: {
  values: number[]; width?: number; height?: number; color?: string;
}) {
  if (values.length === 0) return null;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = Math.max(1, max - min);
  const step = width / Math.max(1, values.length - 1);
  const path = values.map((v, i) => {
    const x = i * step;
    const y = height - ((v - min) / span) * height;
    return `${i === 0 ? "M" : "L"} ${x} ${y}`;
  }).join(" ");
  return (
    <svg width={width} height={height} style={{ display: "block" }}>
      <path d={path} stroke={color} strokeWidth={1.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* -------- InsightCallout: highlighted analytical observation ----------- */

export function InsightCallout({
  tone = "warn", icon, children,
}: {
  tone?: StatTone; icon?: React.ReactNode; children: React.ReactNode;
}) {
  // Only "danger" tone gets red; the rest stay grayscale to avoid colour noise.
  const isDanger = tone === "danger";
  const c       = isDanger ? "#ef4444" : "#64748b";
  const border  = isDanger
    ? "#e7afb4"
    : "#e2e8f0";
  const bg      = isDanger
    ? "#fef6f6"
    : "#fafcfd";
  return (
    <div style={{
      display: "flex", alignItems: "flex-start", gap: 12,
      padding: "12px 12px", borderRadius: 6,
      border: `1px solid ${border}`,
      backgroundColor: bg,
      fontFamily: FG,
    }}>
      {icon && <span style={{ color: c, flexShrink: 0, marginTop: 0 }}>{icon}</span>}
      <span style={{ fontSize: 12, lineHeight: "17px", color: "#101828" }}>
        {children}
      </span>
    </div>
  );
}

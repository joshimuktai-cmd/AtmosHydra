/**
 * DecisionCard + AlertCta — the exact task/warning card used in the map's
 * "My Tasks" / "Team Tasks" decision panels. Extracted to a shared module so
 * the live panel and the /floating-cards gallery render the identical card
 * (same StatusBadge, rows, time-on-target bar, and CTA buttons).
 */
import React from "react";
import { StatusBadge, statusToColor } from "./StatusBadge";

const FG = "'Figtree', sans-serif";

export function AlertCta({ label, primary, danger, onClick }: {
  label: string; primary?: boolean; danger?: boolean; onClick?: () => void;
}) {
  const color = danger ? "#F04438" : primary ? "#17B26A" : "var(--foreground)";
  const border = danger ? "rgba(240,68,56,0.3)" : primary ? "rgba(23,178,106,0.3)" : "#EAECF0";
  return (
    <button
      onClick={onClick ?? (() => {})}
      style={{
        height: 28, padding: "0 12px", borderRadius: "var(--radius-button)",
        border: `1px solid ${border}`,
        backgroundColor: "transparent",
        color,
        cursor: "pointer", whiteSpace: "nowrap",
        fontFamily: FG, fontSize: 12, fontWeight: 500,
        transition: "all 140ms ease",
      }}>
      {label}
    </button>
  );
}

export function DecisionCard({ id, state, accent, typeLabel, rows, totSec, redBorder, children }: {
  id: string; state: string; accent: string; typeLabel: string;
  rows: { label: string; value: string }[]; totSec?: number; redBorder?: boolean; children: React.ReactNode;
}) {
  return (
    <div style={{
      backgroundColor: "var(--card)", borderRadius: 4,
      border: redBorder ? "1px solid #F04438" : "1px solid var(--border)", boxShadow: "0 8px 16px rgba(16,24,40,0.10)",
      fontFamily: FG,
    }}>
      <div style={{ padding: "12px 12px", display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{
          display: "inline-flex", alignItems: "center", padding: "4px 12px",
          borderRadius: "var(--radius-tag)", backgroundColor: `${accent}14`,
          border: `1px solid ${accent}30`, lineHeight: 1,
        }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: accent }}>{typeLabel}</span>
          <span style={{ fontSize: 12, fontWeight: 600, color: accent, opacity: 0.45, margin: "0 4px" }}>/</span>
          <span style={{ fontSize: 12, fontWeight: 600, color: "var(--foreground)" }}>{id}</span>
        </span>
        <div style={{ flex: 1 }} />
        <StatusBadge label={state} color={statusToColor(state)} />
      </div>
      <div style={{ padding: "12px 12px 0", borderTop: "1px solid #EAECF0" }}>
        {rows.map((cr) => (
          <div key={cr.label} style={{
            display: "flex", alignItems: "baseline", justifyContent: "space-between",
            padding: "8px 0", gap: 16,
          }}>
            <span style={{ fontSize: 12, fontWeight: 500, color: "var(--muted-foreground)", flexShrink: 0 }}>{cr.label}</span>
            <span style={{ fontSize: 12, fontWeight: 600, color: "var(--foreground)", textAlign: "right", minWidth: 0 }}>{cr.value}</span>
          </div>
        ))}
      </div>
      {totSec != null && totSec > 0 && (
        <div style={{ padding: "8px 12px 0" }}>
          <div style={{ borderRadius: 4, border: "1px solid #EAECF0", padding: "12px 12px", display: "flex", flexDirection: "column", gap: 8 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: accent }}>Time on target</span>
              <span style={{ fontSize: 12, fontWeight: 700, color: accent, fontVariantNumeric: "tabular-nums" }}>
                {`${Math.floor(totSec / 60)}:${String(totSec % 60).padStart(2, "0")}`}
              </span>
            </div>
            <div style={{ height: 4, borderRadius: 2, overflow: "hidden", backgroundColor: "#EAECF0" }}>
              <div style={{ height: "100%", borderRadius: 2, backgroundColor: accent, width: `${Math.min(100, Math.max(6, 100 - (totSec / 120) * 100))}%` }} />
            </div>
          </div>
        </div>
      )}
      <div style={{ margin: "12px 12px 0", borderTop: "1px solid #EAECF0" }} />
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8, padding: "12px 12px 12px" }}>
        {children}
      </div>
    </div>
  );
}

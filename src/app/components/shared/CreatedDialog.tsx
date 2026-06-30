/**
 * CreatedDialog — success confirmation shown after creating an entity
 * (catalogue model, inventory record, …). Matches the EDGE-Atmos-V3 spec:
 * green featured icon, title, success body, Close + View Details.
 *
 * There is no approval gate here — creation is immediate, so the default body
 * confirms success rather than implying a pending review.
 */

import React from "react";
import { Check, X } from "lucide-react";

const FG = "'Figtree', sans-serif";

export function CreatedDialog({
  title,
  body = "The entry has been added successfully.",
  onClose,
  onViewDetails,
}: {
  title: string;
  body?: string;
  onClose: () => void;
  onViewDetails?: () => void;
}) {
  return (
    <div onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}
      style={{
        position: "fixed", inset: 0, zIndex: 120,
        backgroundColor: "var(--backdrop-modal)",
        display: "flex", alignItems: "center", justifyContent: "center",
        padding: 24, fontFamily: FG,
      }}>
      <div onClick={(e) => e.stopPropagation()} style={{
        position: "relative", width: 384, maxWidth: "100%",
        backgroundColor: "var(--card)", borderRadius: "var(--radius-card)",
        boxShadow: "var(--elevation-xl)", padding: 24,
      }}>
        <button onClick={onClose} aria-label="Close"
          style={{
            position: "absolute", top: 16, right: 16, width: 28, height: 28, padding: 0,
            border: "none", background: "transparent", color: "var(--muted-foreground)",
            cursor: "pointer", display: "inline-flex", alignItems: "center", justifyContent: "center",
          }}>
          <X size={18} />
        </button>

        {/* Featured icon — green success ring */}
        <div style={{
          width: 40, height: 40, borderRadius: 999,
          backgroundColor: "#DCFAE6", color: "#079455",
          boxShadow: "0 0 0 6px #ECFDF3",
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <Check size={20} strokeWidth={2.5} />
        </div>

        <div style={{ fontSize: 16, fontWeight: 600, color: "var(--foreground)", marginTop: 20 }}>{title}</div>
        <div style={{ fontSize: 14, color: "var(--muted-foreground)", marginTop: 4, lineHeight: 1.5 }}>{body}</div>

        <div style={{ display: "flex", gap: 12, marginTop: 24 }}>
          <button onClick={onClose} style={btn("secondary")}>Close</button>
          {onViewDetails && <button onClick={onViewDetails} style={btn("primary")}>View Details</button>}
        </div>
      </div>
    </div>
  );
}

function btn(kind: "primary" | "secondary"): React.CSSProperties {
  return {
    flex: 1, height: 44, borderRadius: "var(--radius-button)",
    border: kind === "primary" ? "1px solid var(--primary)" : "1px solid var(--border)",
    backgroundColor: kind === "primary" ? "var(--primary)" : "var(--card)",
    color: kind === "primary" ? "var(--primary-foreground)" : "var(--foreground)",
    cursor: "pointer", fontFamily: FG, fontSize: 14, fontWeight: 600,
    display: "inline-flex", alignItems: "center", justifyContent: "center",
  };
}

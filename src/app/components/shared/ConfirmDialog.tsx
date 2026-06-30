/**
 * ConfirmDialog — centered confirmation modal (e.g. "Are you sure you want to
 * delete?"). Shares the CreatedDialog visual language; `danger` makes the
 * confirm action destructive (red).
 */

import React from "react";
import { AlertTriangle, X } from "lucide-react";

const FG = "'Figtree', sans-serif";

export function ConfirmDialog({
  title,
  body,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  danger = false,
  onConfirm,
  onCancel,
}: {
  title: string;
  body: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <div onMouseDown={(e) => { if (e.target === e.currentTarget) onCancel(); }}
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
        <button onClick={onCancel} aria-label="Close"
          style={{
            position: "absolute", top: 16, right: 16, width: 28, height: 28, padding: 0,
            border: "none", background: "transparent", color: "var(--muted-foreground)",
            cursor: "pointer", display: "inline-flex", alignItems: "center", justifyContent: "center",
          }}>
          <X size={18} />
        </button>

        {/* Featured icon — red warning ring */}
        <div style={{
          width: 40, height: 40, borderRadius: 999,
          backgroundColor: "#FEE4E2", color: "#D92D20",
          boxShadow: "0 0 0 6px #FEF3F2",
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <AlertTriangle size={20} />
        </div>

        <div style={{ fontSize: 16, fontWeight: 600, color: "var(--foreground)", marginTop: 20 }}>{title}</div>
        <div style={{ fontSize: 14, color: "var(--muted-foreground)", marginTop: 4, lineHeight: 1.5 }}>{body}</div>

        <div style={{ display: "flex", gap: 12, marginTop: 24 }}>
          <button onClick={onCancel} style={btn("secondary")}>{cancelLabel}</button>
          <button onClick={onConfirm} style={btn(danger ? "danger" : "primary")}>{confirmLabel}</button>
        </div>
      </div>
    </div>
  );
}

function btn(kind: "primary" | "secondary" | "danger"): React.CSSProperties {
  const base: React.CSSProperties = {
    flex: 1, height: 44, borderRadius: "var(--radius-button)",
    cursor: "pointer", fontFamily: FG, fontSize: 14, fontWeight: 600,
    display: "inline-flex", alignItems: "center", justifyContent: "center",
  };
  if (kind === "danger") return { ...base, border: "1px solid var(--destructive)", backgroundColor: "var(--destructive)", color: "#ffffff" };
  if (kind === "primary") return { ...base, border: "1px solid var(--primary)", backgroundColor: "var(--primary)", color: "var(--primary-foreground)" };
  return { ...base, border: "1px solid var(--border)", backgroundColor: "var(--card)", color: "var(--foreground)" };
}

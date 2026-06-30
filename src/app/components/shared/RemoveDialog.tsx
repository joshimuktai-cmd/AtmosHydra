/**
 * RemoveDialog — controlled-remove modal used by VP / VA / Sensor flows.
 *
 * Atmos Web spec §10.4 (VP/VA Remove) and §10.5 (Sensor Remove) require
 * explicit confirmation, a reason text, operator identity, and a timestamped
 * audit entry. This component captures the reason and surfaces a controlled
 * confirm/cancel UI in place of `window.confirm()`.
 */

import React, { useState } from "react";
import { AlertTriangle, X } from "lucide-react";

const FG = "'Figtree', sans-serif";

interface RemoveDialogProps {
  open: boolean;
  recordLabel: string;
  recordTypeLabel: string;       // e.g. "Vulnerable Point", "Sensor"
  warningText?: string;
  onCancel: () => void;
  onConfirm: (reason: string) => void;
}

export function RemoveDialog({
  open, recordLabel, recordTypeLabel,
  warningText, onCancel, onConfirm,
}: RemoveDialogProps) {
  const [reason, setReason] = useState("");
  if (!open) return null;
  const canConfirm = reason.trim().length > 0;
  return (
    <div onClick={onCancel}
      style={{
        position: "fixed", inset: 0, zIndex: 90,
        backgroundColor: "rgba(15,23,42,0.55)",
        display: "flex", justifyContent: "center", alignItems: "center",
        fontFamily: FG,
      }}>
      <div onClick={(e) => e.stopPropagation()}
        style={{
          width: 460, maxWidth: "calc(100% - 32px)",
          backgroundColor: "var(--card)",
          borderRadius: 8, boxShadow: "0 20px 50px rgba(0,0,0,0.35)",
          color: "var(--foreground)",
        }}>
        <div style={{
          padding: "16px 16px", borderBottom: "1px solid var(--border)",
          display: "flex", alignItems: "center", gap: 12,
        }}>
          <div style={{
            width: 30, height: 30, borderRadius: 6,
            backgroundColor: "#dc262615", border: "1px solid #dc262640",
            display: "flex", alignItems: "center", justifyContent: "center",
            flexShrink: 0,
          }}>
            <AlertTriangle size={15} color="#dc2626" />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 14, fontWeight: 700 }}>
              Remove {recordTypeLabel.toLowerCase()}
            </div>
            <div style={{ fontSize: 12, color: "var(--muted-foreground)",
              overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {recordLabel}
            </div>
          </div>
          <button onClick={onCancel}
            style={{
              width: 26, height: 26, padding: 0, borderRadius: 4,
              border: "1px solid var(--border)", backgroundColor: "var(--card)",
              cursor: "pointer",
              display: "inline-flex", alignItems: "center", justifyContent: "center",
            }}>
            <X size={13} />
          </button>
        </div>

        <div style={{ padding: 16 }}>
          {warningText && (
            <div style={{
              padding: 12, marginBottom: 12,
              border: "1px solid #fde68a", backgroundColor: "#fffbeb",
              borderRadius: 6, fontSize: 12, color: "#92400e", lineHeight: 1.5,
            }}>{warningText}</div>
          )}
          <div style={{
            fontSize: 12, color: "var(--muted-foreground)",
            fontWeight: 600, marginBottom: 4, letterSpacing: 0.3,
            textTransform: "uppercase",
          }}>Reason for removal *</div>
          <textarea value={reason} onChange={(e) => setReason(e.target.value)}
            rows={3}
            placeholder="Required — recorded in the audit log alongside operator identity and timestamp"
            style={{
              width: "100%", padding: "8px 12px", borderRadius: 4,
              border: "1px solid var(--edge-gray-300)", backgroundColor: "var(--background)",
              color: "var(--foreground)", fontFamily: FG, fontSize: 12, resize: "vertical",
            }} />
        </div>

        <div style={{
          padding: "12px 16px",
          borderTop: "1px solid var(--border)",
          backgroundColor: "var(--secondary)",
          display: "flex", gap: 8, justifyContent: "flex-end",
        }}>
          <button onClick={onCancel}
            style={{
              padding: "8px 16px", borderRadius: 4,
              border: "1px solid var(--border)", backgroundColor: "var(--card)",
              color: "var(--foreground)", fontFamily: FG, fontSize: 12, fontWeight: 600,
              cursor: "pointer",
            }}>Cancel</button>
          <button onClick={() => canConfirm && onConfirm(reason.trim())}
            disabled={!canConfirm}
            style={{
              padding: "8px 16px", borderRadius: 4,
              border: "none",
              backgroundColor: canConfirm ? "#dc2626" : "#94a3b8",
              color: "#fff", fontFamily: FG, fontSize: 12, fontWeight: 700,
              cursor: canConfirm ? "pointer" : "not-allowed",
            }}>Remove</button>
        </div>
      </div>
    </div>
  );
}

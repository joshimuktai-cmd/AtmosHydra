import React, { useState, useEffect, useRef, useCallback } from "react";
import { AlertTriangle, X } from "lucide-react";
import { EdgeSelect } from "./EdgeSelect";

const FG = "'Figtree', sans-serif";

const ABORT_REASONS = [
  "Higher priority conflict",
  "Asset malfunction",
  "Threat lost",
  "Command override",
  "Safety concern",
  "Other",
];

export interface AbortMissionModalProps {
  missionId: string;
  missionName: string;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (reason: string, notes: string) => void;
}

export function AbortMissionModal({
  missionId,
  missionName,
  isOpen,
  onClose,
  onConfirm,
}: AbortMissionModalProps) {
  const [reason, setReason] = useState("");
  const [notes, setNotes] = useState("");
  const [countdown, setCountdown] = useState(10);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const resetState = useCallback(() => {
    setReason("");
    setNotes("");
    setCountdown(10);
    if (intervalRef.current) clearInterval(intervalRef.current);
  }, []);

  useEffect(() => {
    if (!isOpen) {
      resetState();
      return;
    }
    setCountdown(10);
    intervalRef.current = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          if (intervalRef.current) clearInterval(intervalRef.current);
          onClose();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isOpen, onClose, resetState]);

  if (!isOpen) return null;

  const canConfirm = reason !== "";

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "rgba(0,0,0,0.5)",
        fontFamily: FG,
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          backgroundColor: "var(--card)",
          borderRadius: "var(--radius-card)",
          border: "1px solid var(--border)",
          boxShadow: "var(--elevation-md)",
          maxWidth: 480,
          width: "100%",
          padding: "var(--space-6)",
          display: "flex",
          flexDirection: "column",
          gap: "var(--space-5)",
          position: "relative",
        }}
      >
        {/* Close button */}
        <button
          onClick={onClose}
          style={{
            position: "absolute",
            top: "var(--space-4)",
            right: "var(--space-4)",
            width: 32,
            height: 32,
            border: "none",
            background: "none",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: "var(--radius)",
          }}
        >
          <X style={{ width: 18, height: 18, color: "var(--muted-foreground)" }} />
        </button>

        {/* Warning icon + Title */}
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)", paddingRight: 32 }}>
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: "var(--radius)",
              backgroundColor: "color-mix(in srgb, var(--destructive) 10%, transparent)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <AlertTriangle style={{ width: 20, height: 20, color: "var(--destructive)" }} />
          </div>
          <span
            style={{
              fontSize: "var(--text-title)",
              fontWeight: 600,
              lineHeight: "30px",
              color: "var(--foreground)",
            }}
          >
            Abort Mission {missionId}?
          </span>
          <span
            style={{
              fontSize: "var(--text-sm)",
              color: "var(--muted-foreground)",
              lineHeight: "20px",
            }}
          >
            This action cannot be undone. All active tasks will be terminated.
          </span>
        </div>

        {/* Reason dropdown */}
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
          <label
            style={{
              fontSize: "var(--text-xs)",
              fontWeight: 600,
              color: "var(--card-foreground)",
              lineHeight: "18px",
            }}
          >
            Reason
          </label>
          <EdgeSelect
            value={reason}
            onChange={(v) => setReason(v)}
            options={ABORT_REASONS}
            placeholder="Select reason..."
            height={36}
          />
        </div>

        {/* Notes */}
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
          <label
            style={{
              fontSize: "var(--text-xs)",
              fontWeight: 600,
              color: "var(--card-foreground)",
              lineHeight: "18px",
            }}
          >
            Additional notes (optional)
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Enter additional context..."
            rows={3}
            style={{
              borderRadius: "var(--radius)",
              border: "1px solid var(--edge-gray-300)",
              padding: "var(--space-2) var(--space-3)",
              fontSize: "var(--text-sm)",
              fontFamily: FG,
              color: "var(--foreground)",
              backgroundColor: "var(--card)",
              outline: "none",
              resize: "vertical",
            }}
          />
        </div>

        {/* Countdown timer */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "var(--space-2)",
            padding: "var(--space-2)",
            backgroundColor: "var(--secondary)",
            borderRadius: "var(--radius)",
          }}
        >
          <span
            style={{
              fontSize: "var(--text-xs)",
              color: countdown <= 3 ? "var(--destructive)" : "var(--muted-foreground)",
              fontWeight: 500,
            }}
          >
            Auto-cancel in {countdown}s
          </span>
        </div>

        {/* Actions */}
        <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)", justifyContent: "flex-end" }}>
          <button
            onClick={onClose}
            style={{
              height: 36,
              padding: "0 var(--space-4)",
              borderRadius: "var(--radius-button)",
              border: "1px solid var(--border)",
              backgroundColor: "var(--card)",
              color: "var(--card-foreground)",
              fontSize: "var(--text-sm)",
              fontFamily: FG,
              fontWeight: 500,
              cursor: "pointer",
            }}
          >
            Cancel
          </button>
          <button
            onClick={() => {
              if (canConfirm) {
                if (intervalRef.current) clearInterval(intervalRef.current);
                onConfirm(reason, notes);
              }
            }}
            disabled={!canConfirm}
            style={{
              height: 36,
              padding: "0 var(--space-4)",
              borderRadius: "var(--radius-button)",
              border: "none",
              backgroundColor: canConfirm ? "var(--destructive)" : "var(--muted)",
              color: canConfirm ? "#ffffff" : "var(--muted-foreground)",
              fontSize: "var(--text-sm)",
              fontFamily: FG,
              fontWeight: 600,
              cursor: canConfirm ? "pointer" : "not-allowed",
              opacity: canConfirm ? 1 : 0.6,
            }}
          >
            Confirm Abort
          </button>
        </div>
      </div>
    </div>
  );
}

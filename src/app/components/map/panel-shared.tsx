/**
 * panel-shared.tsx — Shared micro-components for Intel / Sentinel / Strike panels.
 * Extracted from AIStreamPanel + new additions for the 3-panel architecture.
 */

import React, { useState } from "react";
import {
  X, ArrowLeft, ArrowRight, Search, Check, AlertTriangle,
  Radio, MapPin, Clock, Activity, Crosshair,
} from "lucide-react";
import { EdgeSelect } from "../shared/EdgeSelect";

const FG = "'Figtree', sans-serif";

/* ================================================================== */
/*  PanelShell — consistent panel wrapper                              */
/* ================================================================== */
export function PanelShell({
  title, subtitle, onClose, onBack, backLabel,
  liveIndicator, headerRight, children,
}: {
  title: string;
  subtitle?: string;
  onClose: () => void;
  onBack?: () => void;
  backLabel?: string;
  liveIndicator?: boolean;
  headerRight?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col h-full" style={{ fontFamily: FG }}>
      {/* Header */}
      <div
        className="shrink-0"
        style={{
          padding: "var(--space-3) var(--space-4)",
          borderBottom: "1px solid var(--border)",
          backgroundColor: "var(--card)",
        }}
      >
        {onBack && (
          <button
            onClick={onBack}
            className="flex items-center"
            style={{
              gap: "var(--space-1)", border: "none", background: "none", cursor: "pointer",
              padding: 0, marginBottom: "var(--space-2)",
              fontSize: "var(--text-xs)", fontFamily: FG, fontWeight: 500,
              color: "var(--chart-indigo)",
            }}
          >
            <ArrowLeft style={{ width: 12, height: 12 }} />
            {backLabel || "Back to list"}
          </button>
        )}
        <div className="flex items-center" style={{ gap: "var(--space-3)" }}>
          <div className="flex flex-col flex-1" style={{ minWidth: 0 }}>
            <div className="flex items-center" style={{ gap: "var(--space-2)" }}>
              <span style={{ fontSize: "var(--text-sm)", fontWeight: 600, color: "var(--foreground)", fontFamily: FG }}>
                {title}
              </span>
              {liveIndicator && (
                <span className="flex items-center" style={{ gap: 4 }}>
                  <span style={{ width: 5, height: 5, borderRadius: "50%", backgroundColor: "var(--chart-green)", animation: "pulse 2s ease-in-out infinite" }} />
                  <span style={{ fontSize: 12, fontWeight: 600, color: "var(--chart-green)", fontFamily: FG }}>Live</span>
                </span>
              )}
            </div>
            {subtitle && (
              <span style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", fontFamily: FG }}>
                {subtitle}
              </span>
            )}
          </div>
          {headerRight}
          <button
            onClick={onClose}
            title="Close"
            style={{
              width: 28, height: 28, display: "flex", alignItems: "center", justifyContent: "center",
              border: "1px solid var(--border)", backgroundColor: "var(--card)",
              cursor: "pointer", borderRadius: "var(--radius)", flexShrink: 0,
            }}
          >
            <X style={{ width: 14, height: 14, color: "var(--muted-foreground)" }} />
          </button>
        </div>
      </div>
      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto" style={{ minHeight: 0 }}>
        {children}
      </div>
    </div>
  );
}

/* ================================================================== */
/*  PanelFilterBar — filter chips + search input                       */
/* ================================================================== */
export function PanelFilterBar({
  chips, activeChip, onChipChange, search, onSearchChange, searchPlaceholder,
  sortOptions, activeSort, onSortChange,
}: {
  chips: string[];
  activeChip: string;
  onChipChange: (v: string) => void;
  search?: string;
  onSearchChange?: (v: string) => void;
  searchPlaceholder?: string;
  sortOptions?: { label: string; value: string }[];
  activeSort?: string;
  onSortChange?: (v: string) => void;
}) {
  return (
    <div className="shrink-0" style={{ padding: "var(--space-3) var(--space-4)", borderBottom: "1px solid var(--border)" }}>
      {onSearchChange && (
        <div
          className="flex items-center"
          style={{
            border: "1px solid var(--border)", borderRadius: "var(--radius)",
            padding: "var(--space-1) var(--space-3)", gap: "var(--space-2)",
            backgroundColor: "var(--input-background)", height: 32,
            marginBottom: "var(--space-2)",
          }}
        >
          <Search style={{ width: 14, height: 14, color: "var(--muted-foreground)" }} />
          <input
            placeholder={searchPlaceholder || "Search..."}
            value={search || ""}
            onChange={(e) => onSearchChange(e.target.value)}
            style={{
              border: "none", outline: "none", flex: 1,
              fontSize: "var(--text-xs)", fontFamily: FG,
              color: "var(--foreground)", backgroundColor: "transparent",
            }}
          />
        </div>
      )}
      <div className="flex items-center" style={{ gap: "var(--space-1)", flexWrap: "wrap" }}>
        {chips.map((c) => (
          <FilterChip key={c} label={c} active={activeChip === c} onClick={() => onChipChange(c)} />
        ))}
        {sortOptions && onSortChange && (
          <div style={{ marginLeft: "auto" }}>
            <EdgeSelect
              value={activeSort}
              onChange={onSortChange}
              options={sortOptions}
              height={26}
              width={160}
            />
          </div>
        )}
      </div>
    </div>
  );
}

export function FilterChip({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      style={{
        padding: "var(--space-1) var(--space-3)",
        borderRadius: "var(--radius-button)",
        fontSize: "var(--text-xs)",
        fontFamily: FG,
        fontWeight: 500,
        border: active ? "1px solid var(--foreground)" : "1px solid var(--border)",
        backgroundColor: active ? "var(--foreground)" : "var(--card)",
        color: active ? "var(--background)" : "var(--card-foreground)",
        cursor: "pointer",
        transition: "all 100ms ease",
        lineHeight: "18px",
      }}
    >
      {label}
    </button>
  );
}

/* ================================================================== */
/*  ConfirmationDialog — reason + confirm for destructive actions       */
/* ================================================================== */
export function ConfirmationDialog({
  title, description, reasonRequired, confirmLabel, confirmDestructive,
  onConfirm, onCancel,
}: {
  title: string;
  description?: string;
  reasonRequired?: boolean;
  confirmLabel: string;
  confirmDestructive?: boolean;
  onConfirm: (reason: string) => void;
  onCancel: () => void;
}) {
  const [reason, setReason] = useState("");
  const canConfirm = !reasonRequired || reason.trim().length > 0;

  return (
    <div style={{
      padding: "var(--space-4)", borderTop: "1px solid var(--border)",
      backgroundColor: "color-mix(in srgb, var(--chart-amber) 5%, var(--card))",
    }}>
      <div style={{ fontSize: "var(--text-sm)", fontWeight: 600, color: "var(--foreground)", fontFamily: FG, marginBottom: "var(--space-2)" }}>
        {title}
      </div>
      {description && (
        <div style={{ fontSize: "var(--text-xs)", color: "var(--muted-foreground)", fontFamily: FG, marginBottom: "var(--space-3)" }}>
          {description}
        </div>
      )}
      {reasonRequired && (
        <textarea
          placeholder="Provide a reason..."
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          rows={2}
          style={{
            width: "100%", resize: "none", border: "1px solid var(--edge-gray-300)",
            borderRadius: "var(--radius)", padding: "var(--space-2) var(--space-3)",
            fontSize: "var(--text-xs)", fontFamily: FG, color: "var(--foreground)",
            backgroundColor: "var(--background)", outline: "none", marginBottom: "var(--space-3)",
          }}
        />
      )}
      <div className="flex items-center" style={{ gap: "var(--space-2)", justifyContent: "flex-end" }}>
        <button onClick={onCancel} style={btnOutline}>Cancel</button>
        <button
          onClick={() => onConfirm(reason)}
          disabled={!canConfirm}
          style={{
            ...btnOutline,
            border: "none",
            backgroundColor: confirmDestructive ? "var(--destructive)" : "var(--foreground)",
            color: confirmDestructive ? "#fff" : "var(--background)",
            opacity: canConfirm ? 1 : 0.45,
            cursor: canConfirm ? "pointer" : "not-allowed",
          }}
        >
          {confirmLabel}
        </button>
      </div>
    </div>
  );
}

const btnOutline: React.CSSProperties = {
  height: 32, padding: "0 var(--space-3)", borderRadius: "var(--radius-button)",
  border: "1px solid var(--border)", backgroundColor: "var(--card)",
  fontSize: "var(--text-xs)", fontFamily: FG, fontWeight: 500,
  cursor: "pointer", color: "var(--card-foreground)",
  display: "inline-flex", alignItems: "center", gap: "var(--space-2)",
};

/* ================================================================== */
/*  Badges & micro-components                                          */
/* ================================================================== */

export function SourceBadge({ type }: { type: string }) {
  const label = type === "SITUATION_REPORT" ? "SITREP" : type;
  return (
    <span style={{
      fontSize: 12, fontFamily: FG, fontWeight: 600,
      padding: "4px 8px", borderRadius: 2,
      backgroundColor: "var(--badge-gray-bg, var(--secondary))",
      color: "var(--badge-gray-text, var(--muted-foreground))",
      border: "1px solid var(--badge-gray-border, var(--border))",
      textTransform: "uppercase" as const, letterSpacing: "0.03em",
      lineHeight: "16px", display: "inline-block",
    }}>
      {label}
    </span>
  );
}

export function LifecycleBadge({ state }: { state: string }) {
  const { bg, text, border } = getLifecyclePillColor(state);
  return (
    <span style={{
      fontSize: 12, fontFamily: FG, fontWeight: 600,
      padding: "4px 8px", borderRadius: 2,
      backgroundColor: bg, color: text,
      border: `1px solid ${border}`,
      lineHeight: "16px", display: "inline-block",
    }}>
      {state.replace(/_/g, " ")}
    </span>
  );
}

function getLifecyclePillColor(state: string): { bg: string; text: string; border: string } {
  switch (state) {
    case "CREATED": return { bg: "var(--badge-gray-bg, #f1f5f9)", text: "var(--badge-gray-text, #475569)", border: "var(--badge-gray-border, var(--border))" };
    case "PROMOTED": return { bg: "var(--badge-success-bg)", text: "var(--badge-success-text)", border: "var(--badge-success-border)" };
    case "SPAM": case "DROPPED": case "FLAGGED_INVALID":
      return { bg: "var(--badge-error-bg)", text: "var(--badge-error-text)", border: "var(--badge-error-border)" };
    case "DETECTED": return { bg: "var(--badge-warning-bg)", text: "var(--badge-warning-text)", border: "var(--badge-warning-border)" };
    case "TRACKED": return { bg: "var(--badge-indigo-bg)", text: "var(--badge-indigo-text)", border: "var(--badge-indigo-border)" };
    case "CLASSIFIED": return { bg: "var(--badge-violet-bg, var(--badge-indigo-bg))", text: "var(--badge-violet-text, var(--badge-indigo-text))", border: "var(--badge-violet-border, var(--badge-indigo-border))" };
    case "HIGH_CONFIDENCE_THREAT": return { bg: "var(--badge-error-bg)", text: "var(--badge-error-text)", border: "var(--badge-error-border)" };
    case "UNDER_ENGAGEMENT": return { bg: "var(--badge-error-bg)", text: "var(--badge-error-text)", border: "var(--badge-error-border)" };
    case "DISRUPTED": case "NEUTRALIZED": case "COMPLETED":
      return { bg: "var(--badge-success-bg)", text: "var(--badge-success-text)", border: "var(--badge-success-border)" };
    case "AWAITING_CORRELATION": return { bg: "var(--badge-warning-bg)", text: "var(--badge-warning-text)", border: "var(--badge-warning-border)" };
    case "CORRELATED": return { bg: "var(--badge-success-bg)", text: "var(--badge-success-text)", border: "var(--badge-success-border)" };
    case "PLANNED": return { bg: "var(--badge-gray-bg, #f1f5f9)", text: "var(--badge-gray-text, #475569)", border: "var(--badge-gray-border, var(--border))" };
    case "QUEUED": return { bg: "var(--badge-warning-bg)", text: "var(--badge-warning-text)", border: "var(--badge-warning-border)" };
    case "DISPATCHED": return { bg: "var(--badge-indigo-bg)", text: "var(--badge-indigo-text)", border: "var(--badge-indigo-border)" };
    case "ACTIVE": case "IN_PROGRESS": return { bg: "var(--badge-success-bg)", text: "var(--badge-success-text)", border: "var(--badge-success-border)" };
    case "PENDING_ACCEPTANCE": return { bg: "var(--badge-warning-bg)", text: "var(--badge-warning-text)", border: "var(--badge-warning-border)" };
    case "ACCEPTED": return { bg: "var(--badge-success-bg)", text: "var(--badge-success-text)", border: "var(--badge-success-border)" };
    case "LOST": case "CLOSED": case "ABORTED": case "EXPIRED": case "INTERRUPTED":
      return { bg: "var(--badge-gray-bg, #f1f5f9)", text: "var(--badge-gray-text, #475569)", border: "var(--badge-gray-border, var(--border))" };
    default: return { bg: "var(--badge-gray-bg, #f1f5f9)", text: "var(--badge-gray-text, #475569)", border: "var(--badge-gray-border, var(--border))" };
  }
}

export function StrikeStateBadge({ state }: { state: string }) {
  const colorMap: Record<string, string> = {
    PLANNED: "var(--muted-foreground)", QUEUED: "var(--chart-amber)",
    DISPATCHED: "var(--chart-indigo)", ACTIVE: "var(--chart-green)",
    ABORTED: "var(--chart-red)", COMPLETED: "var(--muted-foreground)",
  };
  const color = colorMap[state] || "var(--muted-foreground)";
  return (
    <span style={{
      fontSize: 12, fontFamily: FG, fontWeight: 500,
      padding: "0px 8px", borderRadius: "var(--radius)",
      border: "1px solid var(--border)", color,
      backgroundColor: "var(--secondary)", letterSpacing: "0.02em",
    }}>
      {state}
    </span>
  );
}

export function DispatchModeBadge({ mode }: { mode: "AUTO_DISPATCH_ELIGIBLE" | "REQUIRES_REVIEW" }) {
  const isAuto = mode === "AUTO_DISPATCH_ELIGIBLE";
  return (
    <span className="flex items-center" style={{
      gap: 4, fontSize: "var(--text-2xs)", fontFamily: FG,
      color: isAuto ? "var(--chart-green)" : "var(--chart-amber)",
      fontWeight: 500,
    }}>
      {isAuto ? <Check style={{ width: 10, height: 10 }} /> : <AlertTriangle style={{ width: 10, height: 10 }} />}
      {isAuto ? "Auto" : "Needs review"}
    </span>
  );
}

export function PriorityBadge({ tier }: { tier: "Critical" | "High" | "Medium" | "Low" }) {
  const bgMap: Record<string, string> = {
    Critical: "var(--badge-error-bg)", High: "var(--badge-warning-bg)",
    Medium: "var(--badge-gray-bg, #f1f5f9)", Low: "var(--badge-gray-bg, #f1f5f9)",
  };
  const textMap: Record<string, string> = {
    Critical: "var(--badge-error-text)", High: "var(--badge-warning-text)",
    Medium: "var(--badge-gray-text, #475569)", Low: "var(--badge-gray-text, #475569)",
  };
  const borderMap: Record<string, string> = {
    Critical: "var(--badge-error-border)", High: "var(--badge-warning-border)",
    Medium: "var(--badge-gray-border, var(--border))", Low: "var(--badge-gray-border, var(--border))",
  };
  return (
    <span style={{
      fontSize: 12, fontFamily: FG, fontWeight: 600,
      padding: "4px 8px", borderRadius: 2,
      backgroundColor: bgMap[tier], color: textMap[tier],
      border: `1px solid ${borderMap[tier]}`,
      lineHeight: "16px", display: "inline-block",
    }}>
      {tier}
    </span>
  );
}

export function MetaItem({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="flex items-center" style={{ gap: 4 }}>
      <span style={{ color: "var(--muted-foreground)", display: "flex", alignItems: "center" }}>{icon}</span>
      <span style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", fontFamily: FG }}>{label}</span>
    </div>
  );
}

export function EmptyState({ text }: { text: string }) {
  return (
    <div style={{ padding: "var(--space-8)", textAlign: "center" }}>
      <span style={{ fontSize: "var(--text-sm)", color: "var(--muted-foreground)", fontFamily: FG }}>{text}</span>
    </div>
  );
}

export function FocusMapButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={(e) => { e.stopPropagation(); onClick(); }}
      title="Focus on map"
      style={{
        width: 24, height: 24, display: "flex", alignItems: "center", justifyContent: "center",
        border: "1px solid var(--border)", borderRadius: "var(--radius)",
        backgroundColor: "var(--card)", cursor: "pointer", flexShrink: 0,
      }}
    >
      <Crosshair style={{ width: 12, height: 12, color: "var(--muted-foreground)" }} />
    </button>
  );
}

/* ================================================================== */
/*  Helpers                                                            */
/* ================================================================== */

export function getLifecycleColor(state: string): string {
  switch (state) {
    case "DETECTED": return "var(--chart-amber)";
    case "TRACKED": return "var(--chart-indigo)";
    case "CLASSIFIED": return "var(--chart-violet)";
    case "HIGH_CONFIDENCE_THREAT": return "var(--chart-red)";
    case "UNDER_ENGAGEMENT": return "var(--chart-red)";
    case "DISRUPTED": return "var(--chart-green)";
    case "NEUTRALIZED": return "var(--chart-green)";
    case "ESCAPED": return "var(--chart-amber)";
    case "LOST": return "var(--muted-foreground)";
    case "CLOSED": return "var(--muted-foreground)";
    default: return "var(--muted-foreground)";
  }
}

export function formatTimestamp(iso: string): string {
  return new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
}

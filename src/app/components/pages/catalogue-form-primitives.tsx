/**
 * Form primitives shared by the three catalogue Create panels
 * (CreateUASPanel, CreateCUASPanel, CreateSitePanel).
 *
 * Visually matches the catalogue widget style: uppercase section header
 * cards (DetailSection clone) wrapping label-above-input fields.
 */

import React from "react";
import { X } from "lucide-react";
import { EdgeSelect } from "../shared/EdgeSelect";

const FG = "'Figtree', sans-serif";

/* =========================================================================
   CREATE PANEL SHELL  (50 % wide; title + close + save footer)
   ========================================================================= */
export function CreatePanelShell({
  title, subtitle, children, onClose, onSave, saveLabel = "Create", disabled,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  onClose: () => void;
  onSave: () => void;
  saveLabel?: string;
  disabled?: boolean;
}) {
  return (
    <div
      style={{
        flexShrink: 0,
        width: "50vw",
        minWidth: 480,
        height: "100%",
        display: "flex",
        flexDirection: "column",
        backgroundColor: "var(--card)",
        borderLeft: "1px solid var(--border)",
        boxShadow: "var(--elevation-md)",
        fontFamily: FG,
      }}
    >
      {/* HEADER */}
      <div
        style={{
          flexShrink: 0,
          borderBottom: "1px solid var(--border)",
          display: "flex",
          alignItems: "flex-start",
          gap: "var(--space-2)",
          padding: "var(--space-5) var(--space-5) var(--space-4)",
        }}
      >
        <div style={{ flex: "1 1 0%", minWidth: 0, display: "flex", flexDirection: "column", gap: 4 }}>
          <span
            style={{
              fontSize: "var(--text-title)", fontFamily: FG, fontWeight: 600,
              lineHeight: "28px", color: "var(--foreground)",
            }}
          >
            {title}
          </span>
          {subtitle && (
            <span
              style={{
                fontSize: "var(--text-xs)", fontFamily: FG, fontWeight: 400,
                color: "var(--muted-foreground)",
              }}
            >
              {subtitle}
            </span>
          )}
        </div>
        <button
          onClick={onClose}
          title="Close"
          style={{
            width: 32, height: 32, borderRadius: "var(--radius)",
            border: "none", background: "none", cursor: "pointer",
            display: "flex", alignItems: "center", justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <X style={{ width: 16, height: 16, color: "var(--muted-foreground)" }} />
        </button>
      </div>

      {/* BODY */}
      <div
        style={{
          flex: 1, overflowY: "auto",
          padding: "var(--space-5)",
          display: "flex", flexDirection: "column", gap: "var(--space-4)",
        }}
      >
        {children}
      </div>

      {/* FOOTER */}
      <div
        style={{
          flexShrink: 0,
          borderTop: "1px solid var(--border)",
          padding: "var(--space-4) var(--space-5)",
          display: "flex", alignItems: "center", justifyContent: "flex-end",
          gap: "var(--space-2)",
          backgroundColor: "var(--card)",
        }}
      >
        <button
          onClick={onClose}
          style={{
            height: 36, padding: "0 16px",
            borderRadius: "var(--radius)",
            border: "1px solid var(--border)",
            backgroundColor: "var(--card)",
            color: "var(--foreground)",
            fontSize: "var(--text-sm)", fontWeight: 500, fontFamily: FG,
            cursor: "pointer",
          }}
        >
          Cancel
        </button>
        <button
          onClick={onSave}
          disabled={disabled}
          style={{
            height: 36, padding: "0 16px",
            borderRadius: "var(--radius)",
            border: "none",
            backgroundColor: disabled ? "var(--muted)" : "var(--primary)",
            color: disabled ? "var(--muted-foreground)" : "var(--primary-foreground, #fff)",
            fontSize: "var(--text-sm)", fontWeight: 600, fontFamily: FG,
            cursor: disabled ? "not-allowed" : "pointer",
            opacity: disabled ? 0.7 : 1,
          }}
        >
          {saveLabel}
        </button>
      </div>
    </div>
  );
}


/* =========================================================================
   FORM SECTION  (mirrors DetailSection)
   ========================================================================= */
export function FormSection({
  label, children,
}: { label: string; children: React.ReactNode }) {
  return (
    <div
      style={{
        flexShrink: 0,
        backgroundColor: "var(--card)",
        borderRadius: "var(--radius-card)",
        border: "1px solid var(--border)",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          padding: "12px 16px",
          borderBottom: "1px solid var(--border)",
          backgroundColor: "var(--secondary)",
        }}
      >
        <span
          style={{
            fontSize: 12, fontWeight: 600, letterSpacing: "0.08em",
            textTransform: "uppercase" as const,
            color: "var(--muted-foreground)", fontFamily: FG,
          }}
        >
          {label}
        </span>
      </div>
      <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 16 }}>
        {children}
      </div>
    </div>
  );
}

/* =========================================================================
   FIELD ROW  (label + input)
   ========================================================================= */
export function FormField({
  label, required, hint, children, span,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  children: React.ReactNode;
  span?: 1 | 2;     // not used directly — the parent FormGrid controls layout
}) {
  return (
    <div
      style={{
        display: "flex", flexDirection: "column", gap: 8,
        gridColumn: span === 2 ? "1 / -1" : undefined,
      }}
    >
      <label
        style={{
          fontSize: 12, fontWeight: 500, fontFamily: FG,
          color: "var(--muted-foreground)",
        }}
      >
        {label}
        {required && (
          <span style={{ color: "var(--destructive, #d92d20)", marginLeft: 4 }}>*</span>
        )}
      </label>
      {children}
      {hint && (
        <span
          style={{
            fontSize: 12, fontFamily: FG, color: "var(--muted-foreground)",
            opacity: 0.85,
          }}
        >
          {hint}
        </span>
      )}
    </div>
  );
}

/* Two-column responsive grid for FormFields */
export function FormGrid({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: 16,
      }}
    >
      {children}
    </div>
  );
}

/* =========================================================================
   INPUT BASE STYLE
   ========================================================================= */
// EDGE input/select chrome: white fill, gray-300 border (defined, not washed),
// subtle hairline shadow, 40px control height, 2px radius (suite theme).
const inputBase: React.CSSProperties = {
  height: 40,
  padding: "0 12px",
  borderRadius: "var(--radius)",
  border: "1px solid var(--edge-gray-300)",
  backgroundColor: "var(--card)",
  color: "var(--foreground)",
  fontSize: "var(--text-sm)",
  fontFamily: FG,
  boxShadow: "var(--edge-shadow-hairline)",
  outline: "none",
  width: "100%",
  boxSizing: "border-box",
};

/* =========================================================================
   FORM INPUT
   ========================================================================= */
export function FormInput({
  value, onChange, type = "text", placeholder, step, min, max,
}: {
  value: string | number;
  onChange: (v: string) => void;
  type?: "text" | "number";
  placeholder?: string;
  step?: number | string;
  min?: number;
  max?: number;
}) {
  return (
    <input
      type={type}
      value={value}
      placeholder={placeholder}
      step={step}
      min={min}
      max={max}
      onChange={(e) => onChange(e.target.value)}
      style={inputBase}
    />
  );
}

/* =========================================================================
   FORM SELECT
   ========================================================================= */
export function FormSelect({
  value, onChange, options, placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  options: string[];
  placeholder?: string;
}) {
  return (
    <EdgeSelect
      value={value}
      onChange={onChange}
      options={options}
      placeholder={placeholder ?? "Select…"}
    />
  );
}

/* =========================================================================
   FORM TEXTAREA
   ========================================================================= */
export function FormTextarea({
  value, onChange, rows = 4, placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  rows?: number;
  placeholder?: string;
}) {
  return (
    <textarea
      value={value}
      placeholder={placeholder}
      rows={rows}
      onChange={(e) => onChange(e.target.value)}
      style={{
        ...inputBase,
        height: "auto",
        padding: "12px 12px",
        lineHeight: "20px",
        resize: "vertical",
        fontFamily: FG,
      }}
    />
  );
}

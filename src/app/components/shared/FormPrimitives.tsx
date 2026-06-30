/**
 * FormPrimitives — shared building blocks for every addition / pairing
 * flow in the Atmos suite. Mirrors the DetailDrawer's title-outside-card
 * pattern so detail and addition views look like one family.
 *
 * Replaces three duplicated copies that lived in:
 *   • AtmosBridgePage  (FormCard / FormField, Add new sensor)
 *   • InventoryPage    (BridgeFormCard / BridgeFormField, Bridge integration)
 *   • AtmosBridgePage  (ConnFormCard / ConnFormField, Connect to server)
 *
 * Pair these primitives with `DetailDrawer`'s footer button styles for
 * a fully consistent addition drawer.
 */

import React from "react";

const FG = "'Figtree', sans-serif";

/* =====================================================================
   FORM CARD — title outside the card, hairline border, soft shadow
   ===================================================================== */
export function FormCard({ title, children }: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{
        fontSize: 14, fontWeight: 500, color: "var(--foreground)",
        letterSpacing: -0.1, paddingLeft: 4,
      }}>{title}</div>
      <div style={{
        border: "1px solid var(--border)", borderRadius: "var(--radius-card)",
        backgroundColor: "var(--card)",
        boxShadow: "var(--elevation-card)",
        padding: "16px",
        display: "flex", flexDirection: "column", gap: 12,
      }}>
        {children}
      </div>
    </div>
  );
}

/* =====================================================================
   FORM FIELD — small grey label above a control
   ===================================================================== */
export function FormField({ label, children }: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      {/* EDGE field label — Text sm/Medium, Gray/700 */}
      <span style={{
        fontSize: 14, fontWeight: 500, lineHeight: "20px", color: "var(--edge-gray-700)",
      }}>{label}</span>
      {children}
    </div>
  );
}

/* =====================================================================
   CONTROL STYLES — shared input / select / textarea / button styling.
   Use as `style={formInputSty}` so addition flows match exactly.
   ===================================================================== */
// EDGE input/select chrome (Figma EDGE Library): white fill, gray-300 border
// (#D0D5DD), 4px radius, 10/14 padding, Text md/Medium value (16px). Border-only
// (no shadow). Focus ring is applied globally via :focus-visible in theme.css.
export const formInputSty: React.CSSProperties = {
  // EDGE control spec — 8px radius, Text sm (14/20), gray-300 border. Matches
  // EdgeSelect / SearchSelect so inputs and selects line up exactly.
  width: "100%", boxSizing: "border-box",
  padding: "11px 12px", borderRadius: "var(--radius-button)",  // 44px control height
  border: "1px solid var(--edge-gray-300)", backgroundColor: "var(--card)",
  color: "var(--foreground)",
  fontFamily: FG, fontSize: 14, fontWeight: 500, lineHeight: "20px",
  outline: "none",
};

// Shared dropdown chevron — custom SVG so placement is identical everywhere
// (native `appearance:auto` chevrons vary per-OS/browser and crowd the text).
// 20px glyph, Gray/500 stroke — matches the EDGE input spec.
export const SELECT_CHEVRON =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='20' height='20' viewBox='0 0 24 24' fill='none' stroke='%23667085' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E\")";

export const formSelectSty: React.CSSProperties = {
  ...formInputSty,
  cursor: "pointer",
  appearance: "none" as const,
  paddingRight: 42,
  backgroundImage: SELECT_CHEVRON,
  backgroundRepeat: "no-repeat",
  backgroundPosition: "right 14px center",
};

export const formTextareaSty: React.CSSProperties = {
  ...formInputSty,
  resize: "vertical",
  lineHeight: 1.5,
};

/* =====================================================================
   FOOTER BUTTONS — full-width primary + ghost, matching DetailDrawer's
   shape so the user can't tell whether they're in a detail or addition
   drawer.
   ===================================================================== */
// EDGE modal action buttons — Text md/Semibold (16px), 4px radius, 10/16 pad.
export const formPrimaryBtn: React.CSSProperties = {
  width: "100%", padding: "10px 16px", borderRadius: 4,
  display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8,
  border: "1px solid var(--primary)", backgroundColor: "var(--primary)", color: "var(--primary-foreground)",
  fontFamily: FG, fontSize: 16, fontWeight: 600, lineHeight: "24px",
  cursor: "pointer",
};

export const formGhostBtn: React.CSSProperties = {
  width: "100%", padding: "10px 16px", borderRadius: 4,
  display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8,
  border: "1px solid var(--foreground)",
  backgroundColor: "var(--card)", color: "var(--foreground)",
  fontFamily: FG, fontSize: 16, fontWeight: 600, lineHeight: "24px",
  cursor: "pointer",
};

/** Inline row button — narrower than the footer button, used for
 *  secondary actions inside form cards (Copy / Download / Upload key file). */
export const formGhostRowBtn: React.CSSProperties = {
  display: "inline-flex", alignItems: "center", gap: 8,
  padding: "8px 12px", borderRadius: "var(--radius-button)",
  border: "1px solid var(--border)", backgroundColor: "var(--card)",
  color: "var(--foreground)",
  fontFamily: FG, fontSize: 12, fontWeight: 600, letterSpacing: 0.1,
  cursor: "pointer",
};

/* =====================================================================
   FORM DRAWER SHELL — the 360 px right-anchored panel every addition
   flow uses. Provides the scrim, header, scrollable body, and a
   pre-styled footer slot. Compose `FormCard`s as the children.
   ===================================================================== */
export function FormDrawer({
  title, subtitle, onClose, footer, children,
}: {
  title: string;
  subtitle?: string;
  onClose: () => void;
  footer: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}
      style={{
        position: "fixed", inset: 0, zIndex: 80,
        backgroundColor: "var(--backdrop-modal)",
        display: "flex", justifyContent: "flex-end", fontFamily: FG,
      }}>
      <div onClick={(e) => e.stopPropagation()}
        style={{
          width: 360, maxWidth: "100%", height: "100%",
          backgroundColor: "var(--card)",
          boxShadow: "var(--elevation-xl)",
          display: "flex", flexDirection: "column",
        }}>
        {/* Header */}
        <div style={{
          padding: "16px 20px", borderBottom: "1px solid var(--border)",
          display: "flex", alignItems: "flex-start", gap: 12,
        }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{
              fontSize: 14, fontWeight: 500, color: "var(--foreground)",
              letterSpacing: -0.1, lineHeight: "20px",
            }}>{title}</div>
            {subtitle && (
              <div style={{ fontSize: 12, color: "var(--muted-foreground)", marginTop: 4 }}>
                {subtitle}
              </div>
            )}
          </div>
          <button onClick={onClose} aria-label="Close"
            style={{
              width: 28, height: 28, padding: 0, borderRadius: "var(--radius-button)",
              border: "none", backgroundColor: "transparent",
              color: "var(--muted-foreground)", cursor: "pointer",
              display: "inline-flex", alignItems: "center", justifyContent: "center",
            }}>
            <CloseGlyph />
          </button>
        </div>

        {/* Body — stacked FormCards */}
        <div style={{
          flex: 1, overflow: "auto", padding: "16px 16px 24px",
          display: "flex", flexDirection: "column", gap: 16,
          backgroundColor: "var(--card)",
        }}>
          {children}
        </div>

        {/* Footer */}
        <div style={{
          padding: "16px", borderTop: "1px solid var(--border)",
          backgroundColor: "var(--card)",
          display: "flex", flexDirection: "column", gap: 8,
        }}>
          {footer}
        </div>
      </div>
    </div>
  );
}

function CloseGlyph() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  );
}

/* =====================================================================
   WIZARD DRAWER — stepped creation flow. One section per step, with a
   "Step N/M" indicator, a progress bar, and stacked Next / Back footer
   buttons. Every creation flow uses this so they look identical.

   Usage:
     <WizardDrawer
       title="New UAS Task"
       completeLabel="Create Task"
       steps={[
         { title: "General", content: <>…FormFields…</>, canNext: nameFilled },
         { title: "Schedule", content: <>…</> },
       ]}
       onClose={close}
       onComplete={save}
     />
   ===================================================================== */
export interface WizardStep {
  title: string;
  content: React.ReactNode;
  /** Set false to block advancing past this step (validation). */
  canNext?: boolean;
}

export function WizardDrawer({
  title, steps, onClose, onComplete, completeLabel = "Create", width = 360,
}: {
  title: string;
  steps: WizardStep[];
  onClose: () => void;
  onComplete: () => void;
  completeLabel?: string;
  width?: number;
}) {
  // TEMP (Figma capture): ?step=N opens the wizard on step N (1-based).
  const [step, setStep] = React.useState(() => {
    const s = new URLSearchParams(window.location.search).get("step");
    return s ? Math.max(0, parseInt(s, 10) - 1) : 0;
  });
  const total = Math.max(1, steps.length);
  const idx = Math.min(step, total - 1);
  const cur = steps[idx];
  const isLast = idx >= total - 1;
  const canNext = cur?.canNext !== false;

  return (
    <div onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}
      style={{
        position: "fixed", inset: 0, zIndex: 80,
        backgroundColor: "var(--backdrop-modal)",
        display: "flex", justifyContent: "flex-end", fontFamily: FG,
      }}>
      <div onClick={(e) => e.stopPropagation()}
        style={{
          width, maxWidth: "100%", height: "100%",
          backgroundColor: "var(--card)",
          boxShadow: "var(--elevation-xl)",
          display: "flex", flexDirection: "column",
        }}>
        {/* Header — title + Step N/M + close */}
        <div style={{
          padding: "16px 20px", borderBottom: "1px solid var(--border)",
          display: "flex", alignItems: "flex-start", gap: 12,
        }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 14, fontWeight: 500, color: "var(--foreground)", letterSpacing: -0.1, lineHeight: "20px" }}>
              {title}
            </div>
            <div style={{ fontSize: 12, fontWeight: 400, color: "var(--muted-foreground)", lineHeight: "18px", marginTop: 4 }}>
              Step {idx + 1}/{total}
            </div>
          </div>
          <button onClick={onClose} aria-label="Close"
            style={{
              width: 28, height: 28, padding: 0, borderRadius: "var(--radius-button)",
              border: "none", backgroundColor: "transparent",
              color: "var(--muted-foreground)", cursor: "pointer",
              display: "inline-flex", alignItems: "center", justifyContent: "center",
            }}>
            <CloseGlyph />
          </button>
        </div>

        {/* Body — one section card at a time */}
        <div style={{
          flex: 1, overflow: "auto", padding: "16px 16px 24px",
          backgroundColor: "var(--card)",
        }}>
          <div style={{
            border: "1px solid var(--border)", borderRadius: "var(--radius-card)",
            backgroundColor: "var(--card)", boxShadow: "var(--elevation-card)",
            padding: 16, display: "flex", flexDirection: "column", gap: 16,
          }}>
            <div style={{
              fontSize: 14, fontWeight: 700, color: "var(--foreground)",
              paddingBottom: 12, borderBottom: "1px solid var(--border)",
            }}>{cur?.title}</div>
            {cur?.content}
          </div>
        </div>

        {/* Footer — stacked Next (primary) + Back / Cancel */}
        <div style={{
          padding: "16px", borderTop: "1px solid var(--border)",
          backgroundColor: "var(--card)",
          display: "flex", flexDirection: "column", gap: 8,
        }}>
          <button
            onClick={() => { if (!canNext) return; isLast ? onComplete() : setStep((s) => s + 1); }}
            style={{ ...formPrimaryBtn, opacity: canNext ? 1 : 0.5, cursor: canNext ? "pointer" : "not-allowed" }}>
            {isLast ? completeLabel : "Next"}
          </button>
          <button
            onClick={() => (idx > 0 ? setStep((s) => s - 1) : onClose())}
            style={formGhostBtn}>
            {idx > 0 ? "Back" : "Cancel"}
          </button>
        </div>
      </div>
    </div>
  );
}

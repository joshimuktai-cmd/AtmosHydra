import React, { useEffect, useRef } from "react";
import {
  X, Maximize2, Minimize2, AlertTriangle, RotateCcw, Inbox,
} from "lucide-react";
import { Button } from "../ui/button";
import { useDrawer, type DrawerSize } from "./DrawerContext";

const FG = "'Figtree', sans-serif";

const SIZE_MAP: Record<DrawerSize, string> = {
  compact: "min(400px, 25vw)",
  default: "50vw",
  wide: "75vw",
};

/* ------------------------------------------------------------------ */
/*  Skeleton                                                           */
/* ------------------------------------------------------------------ */
export function SidePanelSkeleton() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)", padding: "var(--space-4)" }}>
      {[1, 2, 3, 4, 5].map((i) => (
        <div key={i} style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
          <div
            style={{
              height: 12,
              width: i % 2 === 0 ? "60%" : "80%",
              borderRadius: "var(--radius)",
              backgroundColor: "var(--muted)",
              animation: "pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite",
            }}
          />
          <div
            style={{
              height: 10,
              width: "45%",
              borderRadius: "var(--radius)",
              backgroundColor: "var(--muted)",
              animation: "pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite",
              animationDelay: `${i * 100}ms`,
            }}
          />
        </div>
      ))}
      <style>{`@keyframes pulse { 0%,100%{ opacity:1 } 50%{ opacity:.5 }}`}</style>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Error                                                              */
/* ------------------------------------------------------------------ */
export function SidePanelError({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div
      style={{
        display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
        padding: "var(--space-10)", gap: "var(--space-3)", textAlign: "center",
      }}
    >
      <div
        style={{
          width: 48, height: 48, borderRadius: "50%",
          backgroundColor: "color-mix(in srgb, var(--destructive) 10%, transparent)",
          display: "flex", alignItems: "center", justifyContent: "center",
        }}
      >
        <AlertTriangle style={{ width: 20, height: 20, color: "var(--destructive)" }} />
      </div>
      <div style={{ fontSize: "var(--text-sm)", fontFamily: FG, fontWeight: 600, color: "var(--foreground)" }}>
        Failed to load
      </div>
      <div style={{ fontSize: "var(--text-xs)", fontFamily: FG, color: "var(--muted-foreground)", maxWidth: 240 }}>
        {message}
      </div>
      {onRetry && (
        <Button
          variant="outline" size="sm" onClick={onRetry}
          style={{ fontFamily: FG, fontSize: "var(--text-xs)", borderRadius: "var(--radius-button)", marginTop: "var(--space-2)" }}
        >
          <RotateCcw style={{ width: 16, height: 16 }} /> Retry
        </Button>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Empty                                                              */
/* ------------------------------------------------------------------ */
export function SidePanelEmpty({ message }: { message?: string }) {
  return (
    <div
      style={{
        display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
        padding: "var(--space-10)", gap: "var(--space-3)", textAlign: "center",
      }}
    >
      <div
        style={{
          width: 48, height: 48, borderRadius: "50%",
          backgroundColor: "var(--muted)",
          display: "flex", alignItems: "center", justifyContent: "center",
        }}
      >
        <Inbox style={{ width: 20, height: 20, color: "var(--muted-foreground)" }} />
      </div>
      <div style={{ fontSize: "var(--text-sm)", fontFamily: FG, fontWeight: 600, color: "var(--foreground)" }}>
        No data available
      </div>
      <div style={{ fontSize: "var(--text-xs)", fontFamily: FG, color: "var(--muted-foreground)", maxWidth: 240 }}>
        {message || "There is no data to display for this item."}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  PanelSection — backward-compat utility                             */
/* ------------------------------------------------------------------ */
export function PanelSection({
  title, children, badge,
}: {
  title: string; children: React.ReactNode; badge?: string;
}) {
  return (
    <div style={{ marginBottom: "var(--space-4)" /* 16 */ }}>
      <div
        style={{
          display: "flex", alignItems: "center",
          gap: "var(--space-2)",           /* 8  */
          marginBottom: "var(--space-3)",   /* 12 */
          padding: "0 var(--space-1)",     /* 0 4 */
        }}
      >
        <span
          style={{
            fontSize: "var(--text-xs)", /* 12 */
            fontFamily: FG,
            fontWeight: 600,
            color: "var(--card-foreground)",
            letterSpacing: "0.02em",
          }}
        >
          {title}
        </span>
        {badge && (
          <span
            style={{
              fontSize: "var(--text-xs)",
              fontFamily: FG,
              fontWeight: "var(--font-weight-normal)" as any,
              color: "var(--muted-foreground)",
            }}
          >
            {badge}
          </span>
        )}
      </div>
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  DetailRow — backward-compat utility                                */
/* ------------------------------------------------------------------ */
export function DetailRow({ label, value, valueColor }: { label: string; value: string; valueColor?: string }) {
  return (
    <div
      style={{
        display: "flex", alignItems: "flex-start", justifyContent: "space-between",
        padding: "var(--space-2) var(--space-3)", gap: "var(--space-3)",
      }}
    >
      <span style={{ fontSize: "var(--text-xs)", fontFamily: FG, fontWeight: "var(--font-weight-normal)" as any, color: "var(--muted-foreground)", flexShrink: 0 }}>
        {label}
      </span>
      <span
        style={{
          fontSize: "var(--text-sm)", fontFamily: FG, fontWeight: 500,
          color: valueColor || "var(--foreground)", textAlign: "right", wordBreak: "break-word",
        }}
      >
        {value}
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Unsaved Changes Confirm Banner                                     */
/* ------------------------------------------------------------------ */
function UnsavedConfirmBanner() {
  const { forceClose, dismissConfirm } = useDrawer();
  return (
    <div
      style={{
        display: "flex", alignItems: "center",
        padding: "var(--space-3) var(--space-4)", /* 12 16 */
        gap: "var(--space-3)",
        backgroundColor: "color-mix(in srgb, var(--chart-amber) 8%, var(--card))",
        borderTop: "1px solid var(--chart-amber)",
      }}
    >
      <AlertTriangle style={{ width: 16, height: 16, color: "var(--chart-amber)", flexShrink: 0 }} />
      <span style={{ fontSize: "var(--text-xs)", fontFamily: FG, color: "var(--foreground)", flex: 1 }}>
        Unsaved changes will be lost.
      </span>
      <Button
        variant="outline" size="sm" onClick={dismissConfirm}
        style={{ fontFamily: FG, fontSize: "var(--text-xs)", borderRadius: "var(--radius-button)", height: 28 }}
      >
        Cancel
      </Button>
      <Button
        size="sm" onClick={forceClose}
        className="bg-foreground text-background hover:bg-foreground/90"
        style={{ fontFamily: FG, fontSize: "var(--text-xs)", borderRadius: "var(--radius-button)", height: 28 }}
      >
        Discard
      </Button>
    </div>
  );
}

/* ================================================================== */
/*  SidePanel  — main drawer shell                                     */
/*  Figma header: pt-24 px-16 pb-16, gap-20 between title & tabs      */
/*  Title: 20px/30 SemiBold, Subtitle: 14px/20 Regular #475467        */
/*  Close btn: absolute right-16 top-12, 40×40 rounded-8              */
/*  Body: p-24                                                         */
/*  Footer: py-12 px-16                                                */
/* ================================================================== */

export interface SidePanelProps {
  title: string;
  subtitle?: string;
  statusBadge?: { label: string; color?: string; bgColor?: string };
  timestamp?: string;
  children: React.ReactNode;
  tabBar?: React.ReactNode;
  footer?: React.ReactNode;
  loading?: boolean;
  error?: string;
  onRetry?: () => void;
  empty?: boolean;
  emptyMessage?: string;
}

export function SidePanel({
  title, subtitle, statusBadge, timestamp,
  children, tabBar, footer,
  loading, error, onRetry, empty, emptyMessage,
}: SidePanelProps) {
  const { drawer, closeDrawer, setSize, confirmClose } = useDrawer();
  const panelRef = useRef<HTMLDivElement>(null);
  const width = SIZE_MAP[drawer.size];

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape" && drawer.isOpen) closeDrawer();
    }
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [drawer.isOpen, closeDrawer]);

  const toggleSize = () => {
    if (drawer.size === "wide") setSize("default");
    else if (drawer.size === "default") setSize("wide");
    else setSize("default");
  };

  return (
    <div
      ref={panelRef}
      style={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        width,
        fontFamily: FG,
        backgroundColor: "var(--card)",
        borderLeft: "1px solid var(--border)",
        boxShadow: "var(--elevation-md)",
        transition: "width 200ms ease",
        overflow: "hidden",
      }}
    >
      {/* ============ HEADER ============ */}
      <div
        style={{
          flexShrink: 0,
          borderBottom: "1px solid var(--border)",
        }}
      >
        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            gap: "var(--space-5)",               /* 20 — between title block & tabs */
            paddingTop: "var(--space-6)",         /* 24 */
            paddingLeft: "var(--space-4)",        /* 16 */
            paddingRight: "var(--space-4)",       /* 16 */
            paddingBottom: "var(--space-4)",      /* 16 */
          }}
        >
          {/* Title + subtitle */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "var(--space-1)",             /* 4 */
              paddingRight: 88,                   /* clear space for 40+4+40 buttons */
            }}
          >
            <span
              style={{
                fontSize: "var(--text-title)",    /* 20px — 5×4 grid */
                fontFamily: FG,
                fontWeight: 600,
                lineHeight: "30px",
                color: "var(--foreground)",
                wordBreak: "break-word",
              }}
            >
              {title}
            </span>

            {(subtitle || timestamp) && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: "var(--space-2)",          /* 8 */
                }}
              >
                {subtitle && (
                  <span
                    style={{
                      fontSize: "var(--text-sm)",  /* 14 */
                      fontFamily: FG,
                      fontWeight: "var(--font-weight-normal)" as any,
                      lineHeight: "20px",
                      color: "var(--card-foreground)",
                    }}
                  >
                    {subtitle}
                  </span>
                )}
                {statusBadge && (
                  <span
                    style={{
                      fontSize: "var(--text-xs)",  /* 12 */
                      fontFamily: FG,
                      fontWeight: 500,
                      lineHeight: "16px",
                      padding: "var(--space-1) var(--space-2)", /* 4 8 */
                      borderRadius: "var(--radius)",
                      backgroundColor: statusBadge.bgColor || "var(--muted)",
                      color: statusBadge.color || "var(--foreground)",
                    }}
                  >
                    {statusBadge.label}
                  </span>
                )}
                {timestamp && (
                  <span
                    style={{
                      fontSize: "var(--text-xs)",
                      fontFamily: FG,
                      fontWeight: "var(--font-weight-normal)" as any,
                      lineHeight: "18px",
                      color: "var(--muted-foreground)",
                    }}
                  >
                    {timestamp}
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Pill tab bar */}
          {tabBar}

          {/* Action buttons — absolutely positioned, Figma: right-16 top-12 */}
          <div
            style={{
              position: "absolute",
              top: "var(--space-3)",  /* 12 */
              right: "var(--space-4)", /* 16 */
              display: "flex",
              alignItems: "center",
              gap: "var(--space-1)", /* 4 */
            }}
          >
            <button
              onClick={toggleSize}
              title={drawer.size === "wide" ? "Collapse" : "Expand"}
              style={{
                width: 40,  /* 10×4 */
                height: 40,
                borderRadius: "var(--radius)", /* 4px */
                border: "none",
                background: "none",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {drawer.size === "wide" ? (
                <Minimize2 style={{ width: 20, height: 20, color: "var(--muted-foreground)" }} />
              ) : (
                <Maximize2 style={{ width: 20, height: 20, color: "var(--muted-foreground)" }} />
              )}
            </button>
            <button
              onClick={() => closeDrawer()}
              title="Close"
              style={{
                width: 40,
                height: 40,
                borderRadius: "var(--radius)", /* 4px */
                border: "none",
                background: "none",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <X style={{ width: 20, height: 20, color: "var(--muted-foreground)" }} />
            </button>
          </div>
        </div>
      </div>

      {/* ============ BODY ============ */}
      <div
        style={{
          flex: 1,
          overflowY: "auto",
          padding: "var(--space-6)", /* 24 */
        }}
      >
        {loading ? (
          <SidePanelSkeleton />
        ) : error ? (
          <SidePanelError message={error} onRetry={onRetry} />
        ) : empty ? (
          <SidePanelEmpty message={emptyMessage} />
        ) : (
          children
        )}
      </div>

      {/* ============ UNSAVED CONFIRM ============ */}
      {confirmClose && <UnsavedConfirmBanner />}

      {/* ============ FOOTER ============ */}
      {footer && !loading && !error && !empty && (
        <div
          style={{
            flexShrink: 0,
            padding: "var(--space-4) var(--space-6)",
            borderTop: "1px solid var(--border)",
            backgroundColor: "var(--card)",
          }}
        >
          {footer}
        </div>
      )}
    </div>
  );
}
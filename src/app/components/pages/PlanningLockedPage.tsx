/**
 * PlanningLockedPage — Phase-2 placeholder for the Planning module.
 *
 * The sidebar entry stays visible with a Lock badge so operators can see
 * what's on the roadmap. Clicking it lands here.
 */

import { Lock, CalendarClock } from "lucide-react";

const FG = "'Figtree', sans-serif";

export function PlanningLockedPage() {
  return (
    <div style={{
      flex: 1, display: "flex", alignItems: "center", justifyContent: "center",
      backgroundColor: "var(--background)",
      fontFamily: FG, color: "var(--foreground)",
      padding: "40px 24px",
    }}>
      <div style={{
        maxWidth: 520, width: "100%",
        backgroundColor: "var(--card)",
        border: "1px solid var(--border)",
        borderRadius: 14,
        padding: "32px 28px",
        textAlign: "center",
        boxShadow: "0 1px 3px rgba(16,24,40,0.04)",
      }}>
        <div style={{
          width: 56, height: 56, borderRadius: 14,
          backgroundColor: "#a855f715",
          border: "1px solid #a855f740",
          display: "inline-flex", alignItems: "center", justifyContent: "center",
          marginBottom: 16,
          position: "relative",
        }}>
          <CalendarClock size={26} color="#a855f7" />
          <span style={{
            position: "absolute", top: -6, right: -6,
            width: 22, height: 22, borderRadius: 11,
            backgroundColor: "var(--card)",
            border: "1px solid var(--border)",
            display: "inline-flex", alignItems: "center", justifyContent: "center",
          }}>
            <Lock size={12} color="var(--muted-foreground)" />
          </span>
        </div>

        <div style={{
          fontSize: 20, fontWeight: 700, color: "var(--foreground)",
          letterSpacing: -0.2,
        }}>Planning</div>

        <div style={{
          marginTop: 4,
          display: "inline-flex", alignItems: "center", gap: 4,
          padding: "4px 8px", borderRadius: 999,
          backgroundColor: "#a855f715", color: "#a855f7",
          border: "1px solid #a855f740",
          fontSize: 12, fontWeight: 700, letterSpacing: 0.5,
          textTransform: "uppercase",
        }}>
          <Lock size={10} /> Phase 2
        </div>

        <p style={{
          fontSize: 14, color: "var(--muted-foreground)",
          lineHeight: 1.6, marginTop: 16, marginBottom: 0,
        }}>
          Mission planning, deconfliction, and approval workflows are coming in the next phase.
          Pre-mission task builders, airspace blocks, and approval routing will live here once
          the Phase 2 capabilities are unlocked for your tenant.
        </p>
      </div>
    </div>
  );
}

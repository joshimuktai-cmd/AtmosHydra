/**
 * LockedPage + RoleLock — restrict access to specific roles for routes that
 * are not in the Phase 1 operational scope per Atmos Web spec §6 / §4.2.
 *
 * Dashboard + Settings are scoped to Pilot Admin only; operators see a
 * locked-state placeholder explaining the restriction.
 */

import React from "react";
import { Lock, ShieldCheck } from "lucide-react";
import { useOperator } from "../operator/OperatorContext";
import type { OperatorRole } from "../../data/engagement";

const FG = "'Figtree', sans-serif";

interface LockedPageProps {
  module: string;
  reason?: string;
  allowedRoles: OperatorRole[];
}

export function LockedPage({ module, reason, allowedRoles }: LockedPageProps) {
  return (
    <div style={{
      flex: 1, minHeight: "100%",
      display: "flex", alignItems: "center", justifyContent: "center",
      backgroundColor: "var(--background)", fontFamily: FG,
      padding: "40px 24px",
    }}>
      <div style={{
        maxWidth: 460, width: "100%", textAlign: "center",
        padding: "32px 28px",
        backgroundColor: "var(--card)",
        border: "1px solid var(--border)",
        borderRadius: 8,
        boxShadow: "0 4px 14px rgba(0,0,0,0.06)",
      }}>
        <div style={{
          width: 56, height: 56, borderRadius: 999, margin: "0 auto 16px",
          backgroundColor: "#f9731615", border: "1px solid #f9731640",
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <Lock size={26} color="#f97316" />
        </div>
        <div style={{ fontSize: 20, fontWeight: 700, color: "var(--foreground)" }}>
          {module} is restricted
        </div>
        <div style={{
          fontSize: 12, color: "var(--muted-foreground)",
          margin: "8px 0 0", lineHeight: 1.55,
        }}>
          {reason ?? `${module} is reserved for the roles below. Your current role does not include access for this Phase 1 pilot.`}
        </div>
        <div style={{
          display: "inline-flex", flexWrap: "wrap", gap: 8, justifyContent: "center",
          padding: "12px 4px", marginTop: 4,
        }}>
          {allowedRoles.map((r) => (
            <span key={r} style={{
              padding: "4px 12px", borderRadius: 999,
              backgroundColor: "#0ea5e915", color: "#0ea5e9",
              border: "1px solid #0ea5e940",
              fontFamily: FG, fontSize: 12, fontWeight: 700, letterSpacing: 0.3,
              display: "inline-flex", alignItems: "center", gap: 4,
            }}>
              <ShieldCheck size={11} /> {humanRole(r)}
            </span>
          ))}
        </div>
        <div style={{
          marginTop: 20, padding: 12,
          backgroundColor: "var(--secondary)",
          border: "1px solid var(--border)",
          borderRadius: 6,
          fontSize: 12, color: "var(--muted-foreground)", lineHeight: 1.5,
          textAlign: "left",
        }}>
          <b>Why?</b> Phase 1 pilot scope (Atmos Web spec §4.2 / §6) limits this surface to managed-data and configuration changes. Operators monitor the live picture and execute tasks via Map / Tasks / Reports.
        </div>
      </div>
    </div>
  );
}

/** Role-guard wrapper: renders the wrapped component if allowed, else LockedPage. */
export function RoleLock({ allowedRoles, module, reason, children }: {
  allowedRoles: OperatorRole[];
  module: string;
  reason?: string;
  children: React.ReactNode;
}) {
  const { identity } = useOperator();
  const allowed = allowedRoles.includes(identity.role);
  if (!allowed) return <LockedPage module={module} reason={reason} allowedRoles={allowedRoles} />;
  return <>{children}</>;
}

function humanRole(r: OperatorRole): string {
  switch (r) {
    case "PILOT_ADMIN":   return "Pilot Admin";
    case "SUPERVISOR":    return "Supervisor";
    case "DUTY_OPERATOR": return "Duty Operator";
    case "CUAS_OPERATOR": return "C-UAS Operator";
    case "COMMAND":       return "Command";
    default: return r;
  }
}

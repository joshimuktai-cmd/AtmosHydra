/**
 * RBACContext — Prototype RBAC simulation for Atmos Hydra AOS Phase 1.
 *
 * Simulates role-based access for all PRD-defined roles:
 *  - Command Planner: can create/modify/submit missions
 *  - Command Authority: can approve/reject/abort/finalize AAR/archive
 *  - Field Observer: can create situation reports
 *  - Counter-Drone Operator: can execute missions, log outcomes
 *  - Ops Officer: can monitor/review, limited modify
 *  - Intel Analyst: can review intel/threats, read-only missions
 *
 * Role affects button enabled/disabled states and tooltip messages.
 */

import React, { createContext, useContext, useState, useCallback } from "react";
import type { UserRole } from "../../data/mock-data";

interface RBACContextValue {
  currentRole: UserRole;
  setRole: (r: UserRole) => void;
  canCreate: boolean;
  canModify: boolean;
  canSubmit: boolean;
  canApprove: boolean;
  canReject: boolean;
  canAbort: boolean;
  canFinalize: boolean;
  canValidate: boolean;
  canCreateSitrep: boolean;
  canExecuteMission: boolean;
  canEditAsset: boolean;
  canAddRemarks: boolean;
  roleGateTooltip: (action: string) => string | undefined;
}

const RBACContext = createContext<RBACContextValue | null>(null);

/** Roles that have command-level create/modify access */
const COMMAND_ROLES: UserRole[] = ["Command Planner", "Command Authority"];

/** Roles that can review and validate */
const REVIEWER_ROLES: UserRole[] = ["Command Planner", "Command Authority", "Ops Officer"];

export function RBACProvider({ children }: { children: React.ReactNode }) {
  const [currentRole, setCurrentRole] = useState<UserRole>("Command Planner");

  const isCommand = COMMAND_ROLES.includes(currentRole);
  const isReviewer = REVIEWER_ROLES.includes(currentRole);

  const canCreate = isCommand;
  const canModify = isCommand;
  const canSubmit = isCommand;
  const canApprove = currentRole === "Command Authority";
  const canReject = currentRole === "Command Authority";
  const canAbort = currentRole === "Command Authority";
  const canFinalize = currentRole === "Command Authority";
  const canValidate = isReviewer;
  const canCreateSitrep = currentRole === "Field Observer" || currentRole === "Counter-Drone Operator" || isCommand;
  const canExecuteMission = currentRole === "Counter-Drone Operator" || isCommand;
  const canEditAsset = currentRole === "Command Authority";
  const canAddRemarks = currentRole === "Command Authority" || currentRole === "Command Planner";

  const roleGateTooltip = useCallback(
    (action: string): string | undefined => {
      if (
        (action === "approve" || action === "reject" || action === "abort" || action === "finalize" || action === "archive") &&
        currentRole !== "Command Authority"
      ) {
        return "Requires Command Authority";
      }
      if (action === "modify" && !isCommand) {
        return "Requires Command Planner or Authority";
      }
      if (action === "editAsset" && currentRole !== "Command Authority") {
        return "Requires Command Authority";
      }
      if (action === "remarks" && !COMMAND_ROLES.includes(currentRole)) {
        return "Requires Command Planner or Authority";
      }
      return undefined;
    },
    [currentRole, isCommand]
  );

  const setRole = useCallback((r: UserRole) => setCurrentRole(r), []);

  return (
    <RBACContext.Provider
      value={{
        currentRole,
        setRole,
        canCreate,
        canModify,
        canSubmit,
        canApprove,
        canReject,
        canAbort,
        canFinalize,
        canValidate,
        canCreateSitrep,
        canExecuteMission,
        canEditAsset,
        canAddRemarks,
        roleGateTooltip,
      }}
    >
      {children}
    </RBACContext.Provider>
  );
}

export function useRBAC() {
  const ctx = useContext(RBACContext);
  if (!ctx) throw new Error("useRBAC must be used inside RBACProvider");
  return ctx;
}

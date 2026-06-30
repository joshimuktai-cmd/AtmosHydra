/**
 * Operator context — pilot personas + permission helper.
 *
 * Roles per Atmos Web spec §6:
 *   • DUTY_OPERATOR — on-shift Duty Operator monitoring the RASP
 *   • SUPERVISOR    — oversight / command user
 *   • PILOT_ADMIN   — managed-data + configuration changes
 *   • CUAS_OPERATOR — C-UAS field operator pinned to a single asset
 *
 * Selecting a CUAS field operator also pins the assigned asset id so the
 * Engagement Directive panel filters to that asset only.
 *
 * `can(action)` returns whether the active role is permitted to perform a
 * given action. Modules should gate destructive / mutating UI behind it.
 */

import React, { createContext, useContext, useState, ReactNode } from "react";
import {
  roleCan,
  type OperatorRole, type OperatorIdentity, type PermissionAction,
} from "../../data/engagement";
import { cuasInventory } from "../../data/edge-atmos-pilot";

const DEFAULT_PILOT_PRESETS: Record<Exclude<OperatorRole, "CUAS_OPERATOR" | "COMMAND">, OperatorIdentity> = {
  DUTY_OPERATOR: {
    role: "DUTY_OPERATOR",
    name: "Maj S. Jadhav",
    rank: "Duty Operator · S3",
  },
  SUPERVISOR: {
    role: "SUPERVISOR",
    name: "Lt Col A. Bansal",
    rank: "Supervisor · 10 EW Bn",
  },
  PILOT_ADMIN: {
    role: "PILOT_ADMIN",
    name: "Maj S. Jadhav",
    rank: "Pilot Admin",
  },
};

interface Ctx {
  identity: OperatorIdentity;
  setRole: (role: OperatorRole, cuasId?: string) => void;
  can: (action: PermissionAction) => boolean;
}

const OperatorCtx = createContext<Ctx | null>(null);

export function OperatorProvider({ children }: { children: ReactNode }) {
  // Default: Pilot Admin — full catalogue + inventory create/edit privileges
  // so the Add-asset and Add-type flows are visible by default in the demo.
  const [identity, setIdentity] = useState<OperatorIdentity>(DEFAULT_PILOT_PRESETS.PILOT_ADMIN);

  function setRole(role: OperatorRole, cuasId?: string) {
    if (role === "CUAS_OPERATOR") {
      const cuas = cuasInventory.find((c) => c.id === cuasId) ?? cuasInventory[0];
      setIdentity({
        role: "CUAS_OPERATOR",
        name: `Operator · ${cuas.name.split(" · ")[0]}`,
        rank: cuas.name.split(" · ")[1] ?? "",
        assignedCuasId: cuas.id,
      });
      return;
    }
    if (role === "COMMAND") {
      // Legacy callers (older sidebar role-switcher) — fold into Pilot Admin.
      setIdentity(DEFAULT_PILOT_PRESETS.PILOT_ADMIN);
      return;
    }
    setIdentity(DEFAULT_PILOT_PRESETS[role]);
  }

  function can(action: PermissionAction): boolean {
    return roleCan(identity.role, action);
  }

  return (
    <OperatorCtx.Provider value={{ identity, setRole, can }}>
      {children}
    </OperatorCtx.Provider>
  );
}

export function useOperator(): Ctx {
  const v = useContext(OperatorCtx);
  if (!v) throw new Error("useOperator must be used inside OperatorProvider");
  return v;
}

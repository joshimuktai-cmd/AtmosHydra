import React, { useState } from "react";
import { Shield, Clock, Layers, Save, X } from "lucide-react";
import { toast } from "sonner";
import { SidePanel } from "./SidePanel";
import { useDrawer } from "./DrawerContext";
import {
  SectionHeader, ContentCard, SubSectionLabel, KVField, KVRow,
} from "./panel-primitives";
import { ruleSets, jurisdictionZones } from "../../data/mock-data";

const FG = "'Figtree', sans-serif";

type Permission = "Permitted" | "Restricted" | "Prohibited";

const METHODS = [
  { key: "kinetic_cram", label: "Kinetic Intercept" },
  { key: "rf_jamming", label: "RF Jamming" },
  { key: "drone_track", label: "Electronic Warfare" },
  { key: "dew", label: "Directed Energy" },
  { key: "drone_kinetic", label: "Net Capture" },
] as const;

const PERM_OPTIONS: { value: Permission; label: string; color: string; bg: string }[] = [
  { value: "Permitted", label: "Permitted", color: "var(--badge-success-text)", bg: "var(--badge-success-bg)" },
  { value: "Restricted", label: "Restricted", color: "var(--badge-warning-text)", bg: "var(--badge-warning-bg)" },
  { value: "Prohibited", label: "Prohibited", color: "var(--badge-error-text)", bg: "var(--badge-error-bg)" },
];

/* ---- Segmented permission control ---- */
function PermissionSegmented({
  value,
  onChange,
}: {
  value: Permission;
  onChange: (p: Permission) => void;
}) {
  return (
    <div style={{ display: "flex", gap: 4, borderRadius: "var(--radius)", overflow: "hidden", border: "1px solid var(--border)" }}>
      {PERM_OPTIONS.map((opt) => {
        const isActive = value === opt.value;
        return (
          <button
            key={opt.value}
            onClick={() => onChange(opt.value)}
            style={{
              flex: 1,
              padding: "var(--space-1) var(--space-2)",
              fontSize: "var(--text-2xs)",
              fontFamily: FG,
              fontWeight: isActive ? 600 : 400,
              border: "none",
              cursor: "pointer",
              color: isActive ? opt.color : "var(--muted-foreground)",
              backgroundColor: isActive ? opt.bg : "var(--card)",
              transition: "all 150ms",
              whiteSpace: "nowrap" as const,
            }}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

/* ================================================================== */
/*  RuleSetEditorDrawer                                                 */
/* ================================================================== */

export function RuleSetEditorDrawer() {
  const { drawer, closeDrawer, setUnsavedChanges } = useDrawer();

  const ruleSet = ruleSets.find((rs) => rs.rule_set_id === drawer.entityId);
  if (!ruleSet) {
    return (
      <SidePanel title="Rule Set Editor" empty emptyMessage="Rule set not found." footer={null}>
        <div />
      </SidePanel>
    );
  }

  const linkedZones = jurisdictionZones.filter((z) => z.rule_set_id === ruleSet.rule_set_id);

  /* ---- Local state for editable fields ---- */
  const [permissions, setPermissions] = useState<Record<string, Permission>>({
    kinetic_cram: ruleSet.kinetic_cram,
    rf_jamming: ruleSet.rf_jamming,
    drone_track: ruleSet.drone_track,
    dew: ruleSet.dew,
    drone_kinetic: ruleSet.drone_kinetic,
  });

  const [altMin, setAltMin] = useState("0");
  const [altMax, setAltMax] = useState("8000");
  const [activeFrom, setActiveFrom] = useState("06:00");
  const [activeUntil, setActiveUntil] = useState("22:00");

  const handlePermChange = (key: string, val: Permission) => {
    setPermissions((prev) => ({ ...prev, [key]: val }));
    setUnsavedChanges(true);
  };

  const handleSave = () => {
    toast.success("Rule set saved", { description: `${ruleSet.rule_set_name} updated. Audit event logged.` });
    setUnsavedChanges(false);
    closeDrawer(true);
  };

  const handleCancel = () => {
    setUnsavedChanges(false);
    closeDrawer(true);
  };

  /* ---- input style ---- */
  const inputStyle: React.CSSProperties = {
    height: 36, padding: "0 var(--space-3)", borderRadius: "var(--radius)",
    border: "1px solid var(--border)", backgroundColor: "var(--card)",
    fontSize: "var(--text-sm)", fontFamily: FG, color: "var(--foreground)",
    width: "100%",
  };

  /* ---- footer ---- */
  const btnOutline: React.CSSProperties = {
    height: 36, padding: "0 var(--space-4)", borderRadius: "var(--radius-button)",
    border: "1px solid var(--border)", backgroundColor: "var(--card)",
    fontSize: "var(--text-sm)", fontFamily: FG, fontWeight: 500,
    cursor: "pointer", color: "var(--card-foreground)",
    display: "inline-flex", alignItems: "center", gap: "var(--space-2)",
  };
  const btnPrimary: React.CSSProperties = {
    ...btnOutline, border: "none",
    backgroundColor: "var(--foreground)", color: "var(--background)",
  };

  const footer = (
    <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
      <button style={btnOutline} onClick={handleCancel}>
        <X style={{ width: 14, height: 14 }} /> Cancel
      </button>
      <div style={{ flex: 1 }} />
      <button style={btnPrimary} onClick={handleSave}>
        <Save style={{ width: 14, height: 14 }} /> Save
      </button>
    </div>
  );

  return (
    <SidePanel
      title={ruleSet.rule_set_name}
      subtitle={`Rule Set: ${ruleSet.rule_set_id}`}
      statusBadge={{ label: "Edit", color: "var(--badge-indigo-text)", bgColor: "var(--badge-indigo-bg)" }}
      footer={footer}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-6)" }}>

        {/* ---- Rule Set Info ---- */}
        <SectionHeader icon={Shield} label="Engagement Permissions" />
        <ContentCard>
          <SubSectionLabel title="Method Permissions" />
          <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
            {METHODS.map((m) => (
              <div key={m.key} style={{ display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
                <span style={{ flex: "0 0 140px", fontSize: "var(--text-sm)", fontFamily: FG, fontWeight: 500, color: "var(--foreground)" }}>
                  {m.label}
                </span>
                <div style={{ flex: 1 }}>
                  <PermissionSegmented
                    value={permissions[m.key]}
                    onChange={(val) => handlePermChange(m.key, val)}
                  />
                </div>
              </div>
            ))}
          </div>
        </ContentCard>

        {/* ---- Altitude Restrictions ---- */}
        <SectionHeader icon={Layers} label="Altitude Restrictions" />
        <ContentCard>
          <SubSectionLabel title="Altitude Band" />
          <div style={{ display: "flex", gap: "var(--space-4)" }}>
            <div style={{ flex: 1 }}>
              <label style={{ fontSize: "var(--text-xs)", fontFamily: FG, color: "var(--muted-foreground)", marginBottom: 4, display: "block" }}>
                Min Altitude (m)
              </label>
              <input
                type="number"
                value={altMin}
                onChange={(e) => { setAltMin(e.target.value); setUnsavedChanges(true); }}
                style={inputStyle}
              />
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ fontSize: "var(--text-xs)", fontFamily: FG, color: "var(--muted-foreground)", marginBottom: 4, display: "block" }}>
                Max Altitude (m)
              </label>
              <input
                type="number"
                value={altMax}
                onChange={(e) => { setAltMax(e.target.value); setUnsavedChanges(true); }}
                style={inputStyle}
              />
            </div>
          </div>
        </ContentCard>

        {/* ---- Time-of-Day Rules ---- */}
        <SectionHeader icon={Clock} label="Time-of-Day Rules" />
        <ContentCard>
          <SubSectionLabel title="Active Hours" />
          <div style={{ display: "flex", gap: "var(--space-4)" }}>
            <div style={{ flex: 1 }}>
              <label style={{ fontSize: "var(--text-xs)", fontFamily: FG, color: "var(--muted-foreground)", marginBottom: 4, display: "block" }}>
                From
              </label>
              <input
                type="time"
                value={activeFrom}
                onChange={(e) => { setActiveFrom(e.target.value); setUnsavedChanges(true); }}
                style={inputStyle}
              />
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ fontSize: "var(--text-xs)", fontFamily: FG, color: "var(--muted-foreground)", marginBottom: 4, display: "block" }}>
                To
              </label>
              <input
                type="time"
                value={activeUntil}
                onChange={(e) => { setActiveUntil(e.target.value); setUnsavedChanges(true); }}
                style={inputStyle}
              />
            </div>
          </div>
        </ContentCard>

        {/* ---- Applicable Zones ---- */}
        <SectionHeader icon={Layers} label="Applicable Zones" />
        <ContentCard>
          <SubSectionLabel title={`Zones (${linkedZones.length})`} />
          {linkedZones.length > 0 ? (
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
              {linkedZones.map((z) => (
                <div
                  key={z.zone_id}
                  style={{
                    display: "flex", alignItems: "center", justifyContent: "space-between",
                    padding: "var(--space-2) var(--space-3)", border: "1px solid var(--border)",
                    borderRadius: "var(--radius)", backgroundColor: "var(--secondary)",
                  }}
                >
                  <span style={{ fontSize: "var(--text-sm)", fontFamily: FG, fontWeight: 500, color: "var(--foreground)" }}>
                    {z.zone_name.split("—")[0].trim()}
                  </span>
                  <span style={{ fontSize: "var(--text-2xs)", fontFamily: FG, color: "var(--muted-foreground)" }}>
                    {z.zone_id}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ padding: "var(--space-4)", borderRadius: "var(--radius)", border: "1px solid var(--border)", textAlign: "center", fontSize: "var(--text-sm)", fontFamily: FG, color: "var(--muted-foreground)" }}>
              No zones linked to this rule set
            </div>
          )}
        </ContentCard>

      </div>
    </SidePanel>
  );
}

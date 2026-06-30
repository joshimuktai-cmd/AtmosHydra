/**
 * ZoneDetailDrawer — Jurisdiction Zone detail panel (right-side drawer).
 * Matches Task panel style: Section/Row/TrailRow primitives, compact size.
 */

import React, { useEffect } from "react";
import { ChevronRight, Globe2, AlertTriangle, Target, Shield } from "lucide-react";
import { SidePanel } from "./SidePanel";
import { useDrawer } from "./DrawerContext";
import { jurisdictionZones, ruleSets, threats, missions, assets } from "../../data/mock-data";

const FG = "'Figtree', sans-serif";

/* ── Primitives ─────────────────────────────────────────────────────── */

function Section({ title, right, children }: { title: string; right?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div style={{ border: "1px solid var(--border)", borderRadius: "var(--radius)", backgroundColor: "var(--card)", overflow: "hidden" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 16px", borderBottom: "1px solid var(--border)", backgroundColor: "var(--secondary)" }}>
        <span style={{ fontSize: 12, fontFamily: FG, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase" as const, color: "var(--card-foreground)" }}>{title}</span>
        {right}
      </div>
      <div>{children}</div>
    </div>
  );
}

function Row({ label, value, last = false }: { label: string; value: React.ReactNode; last?: boolean }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, padding: "12px 16px", borderBottom: last ? "none" : "1px solid var(--border)", fontFamily: FG }}>
      <span style={{ fontSize: 12, fontWeight: 500, color: "var(--muted-foreground)", flexShrink: 0 }}>{label}</span>
      <span style={{ fontSize: 14, fontWeight: 600, color: "var(--foreground)", textAlign: "right" as const, wordBreak: "break-word" as const, minWidth: 0 }}>{value}</span>
    </div>
  );
}

function SectionDivider({ label }: { label: string }) {
  return (
    <div style={{ padding: "8px 16px 8px", borderBottom: "1px solid var(--border)", borderTop: "1px solid var(--border)", backgroundColor: "var(--secondary)" }}>
      <span style={{ fontSize: 12, fontFamily: FG, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase" as const, color: "var(--muted-foreground)" }}>{label}</span>
    </div>
  );
}

function ValuePill({ label, bg, color, border }: { label: string; bg: string; color: string; border: string }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", padding: "4px 12px", borderRadius: 20, border: `1.5px solid ${border}`, backgroundColor: bg, fontSize: 12, fontFamily: FG, fontWeight: 700, color, lineHeight: "18px", whiteSpace: "nowrap" as const }}>{label}</span>
  );
}

function ColoredValue({ label, color }: { label: string; color?: string }) {
  return <span style={{ fontSize: 14, fontFamily: FG, fontWeight: 600, color: color || "var(--foreground)" }}>{label}</span>;
}

function Tag({ label, color }: { label: string; color?: string }) {
  return (
    <span style={{ display: "inline-flex", padding: "4px 8px", borderRadius: 4, border: `1px solid ${color || "var(--border)"}`, backgroundColor: color ? `color-mix(in srgb, ${color} 12%, transparent)` : "var(--secondary)", fontSize: 12, fontFamily: FG, fontWeight: 600, color: color || "var(--foreground)", lineHeight: "16px", whiteSpace: "nowrap" as const }}>{label}</span>
  );
}

function TagsRow({ label, tags, last = false }: { label: string; tags: string[]; last?: boolean }) {
  return (
    <div style={{ padding: "12px 16px", borderBottom: last ? "none" : "1px solid var(--border)" }}>
      <div style={{ fontSize: 12, fontWeight: 700, color: "var(--muted-foreground)", textTransform: "uppercase" as const, letterSpacing: "0.08em", marginBottom: 8, fontFamily: FG }}>{label}</div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>{tags.map(t => <Tag key={t} label={t} />)}</div>
    </div>
  );
}

function TrailRow({ icon: Icon, title, subtitle, onClick }: { icon: React.ElementType; title: string; subtitle?: string; onClick?: () => void }) {
  return (
    <button onClick={onClick} style={{ display: "flex", alignItems: "center", gap: 12, width: "100%", textAlign: "left" as const, padding: "12px 16px", border: "none", borderTop: "1px solid var(--border)", background: "var(--card)", cursor: "pointer", fontFamily: FG }}>
      <div style={{ width: 28, height: 28, borderRadius: "var(--radius)", backgroundColor: "var(--badge-indigo-bg)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        <Icon style={{ width: 14, height: 14, color: "var(--badge-indigo-text)" }} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: "var(--foreground)", lineHeight: "18px" }}>{title}</div>
        {subtitle && <div style={{ fontSize: 12, fontWeight: 500, color: "var(--muted-foreground)", lineHeight: "16px", marginTop: 4 }}>{subtitle}</div>}
      </div>
      <ChevronRight style={{ width: 16, height: 16, color: "var(--muted-foreground)", flexShrink: 0 }} />
    </button>
  );
}

/* ── Helpers ────────────────────────────────────────────────────────── */

function zoneTypeBadge(type: string) {
  const map: Record<string, { color: string; bg: string; label: string }> = {
    Operational:   { color: "var(--badge-success-text)", bg: "var(--badge-success-bg)", label: "Operational" },
    Restricted:    { color: "var(--badge-warning-text)", bg: "var(--badge-warning-bg)", label: "Restricted" },
    Exclusion:     { color: "var(--badge-error-text)",   bg: "var(--badge-error-bg)",   label: "Exclusion" },
    International: { color: "var(--badge-indigo-text)",  bg: "var(--badge-indigo-bg)",  label: "International" },
  };
  return map[type] || { color: "var(--badge-gray-text)", bg: "var(--badge-gray-bg)", label: type };
}

function permColor(p: string) {
  if (p === "Permitted") return "var(--badge-success-text)";
  if (p === "Restricted") return "var(--badge-warning-text)";
  return "var(--badge-error-text)";
}

/* ---- Mock zone-specific data ---- */
const zoneThreats: Record<string, { id: string; classification: string; status: string }[]> = {
  "JZ-001": [
    { id: "T_2319", classification: "Unknown",  status: "Tracking" },
    { id: "T_2322", classification: "Hostile",  status: "Tracking" },
  ],
  "JZ-002": [
    { id: "T_2320", classification: "Unknown",  status: "Tracking" },
  ],
  "JZ-004": [
    { id: "T_2323", classification: "Hostile",  status: "Lost" },
  ],
};

const zoneMissions: Record<string, { id: string; name: string; status: string }[]> = {
  "JZ-001": [
    { id: "M_1001", name: "Mission Bhairav",  status: "Completed" },
    { id: "M_1002", name: "Mission Sindoor",  status: "Declared" },
  ],
  "JZ-002": [
    { id: "M_1003", name: "Mission Trishul",  status: "Active" },
  ],
};

/* ── Area lookup (approximate km²) ────────────────────────────────── */
const zoneAreaKm2: Record<string, string> = {
  "JZ-001": "12.4 km²",
  "JZ-002": "9.8 km²",
  "JZ-003": "15.2 km²",
  "JZ-004": "3.6 km²",
  "JZ-005": "5.1 km²",
};

/* ================================================================== */
/*  ZoneDetailDrawer                                                    */
/* ================================================================== */

export function ZoneDetailDrawer() {
  const { drawer, openDrawer } = useDrawer();
  const { setSize } = useDrawer();

  useEffect(() => {
    if (drawer.size !== "compact") setSize("compact");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const zone = jurisdictionZones.find((z) => z.zone_id === drawer.entityId);
  if (!zone) {
    return (
      <SidePanel title="Zone Detail" empty emptyMessage="Zone not found." footer={null}>
        <div />
      </SidePanel>
    );
  }

  const ruleSet = ruleSets.find((rs) => rs.rule_set_id === zone.rule_set_id);
  const badge = zoneTypeBadge(zone.zone_type);
  const zoneActiveThreats = zoneThreats[zone.zone_id] || [];
  const zoneActiveMissions = zoneMissions[zone.zone_id] || [];

  const isActive = zone.effective_until === null || new Date(zone.effective_until) > new Date();
  const areaDisplay = zoneAreaKm2[zone.zone_id] || "\u2014";

  /* Zone type pill for Section right prop */
  const typePill = (
    <span style={{
      fontSize: 12, fontWeight: 700, fontFamily: FG,
      padding: "4px 8px", borderRadius: 4,
      backgroundColor: badge.bg, color: badge.color,
    }}>
      {badge.label}
    </span>
  );

  return (
    <SidePanel
      title={zone.zone_name}
      subtitle={`Zone ID: ${zone.zone_id}`}
      statusBadge={{ label: badge.label, color: badge.color, bgColor: badge.bg }}
      footer={null}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

        {/* IDENTITY */}
        <Section title="Identity" right={typePill}>
          <Row label="Zone ID" value={zone.zone_id} />
          <Row label="Name" value={zone.zone_name} />
          <Row label="Status" value={<ColoredValue label={isActive ? "Active" : "Inactive"} color={isActive ? "var(--chart-green)" : "var(--muted-foreground)"} />} />
          <Row label="Area" value={areaDisplay} />
          <Row label="Description" value={zone.rule_set_name} last />
        </Section>

        {/* PERMISSIONS */}
        {ruleSet && (
          <Section title="Permissions">
            <SectionDivider label="Airspace" />
            <Row label="RF Operations" value={<ColoredValue label={ruleSet.rf_jamming} color={permColor(ruleSet.rf_jamming)} />} />
            <Row label="Kinetic Ops" value={<ColoredValue label={ruleSet.kinetic_cram} color={permColor(ruleSet.kinetic_cram)} />} />
            <SectionDivider label="Engagement" />
            <Row label="Drone Activity" value={<ColoredValue label={ruleSet.drone_track} color={permColor(ruleSet.drone_track)} />} />
            <Row label="Visual ID" value={<ColoredValue label="Permitted" color={permColor("Permitted")} />} last />
          </Section>
        )}

        {/* RULE SETS */}
        <Section title="Rule Sets">
          {ruleSet ? (
            <TrailRow
              icon={Shield}
              title={ruleSet.rule_set_name}
              subtitle={`${ruleSet.rule_set_id} \u2014 Active`}
              onClick={() => openDrawer("ruleset-editor", ruleSet.rule_set_id)}
            />
          ) : (
            <Row label="Rules" value="No active rule sets" last />
          )}
        </Section>

        {/* ACTIVE THREATS */}
        <Section title="Active Threats">
          {zoneActiveThreats.length > 0 ? (
            zoneActiveThreats.map((t) => (
              <TrailRow
                key={t.id}
                icon={AlertTriangle}
                title={t.id}
                subtitle={`${t.classification} \u2014 ${t.status}`}
                onClick={() => openDrawer("threat-detail", t.id)}
              />
            ))
          ) : (
            <Row label="Status" value="No active threats" last />
          )}
        </Section>

        {/* ACTIVE MISSIONS */}
        <Section title="Active Missions">
          {zoneActiveMissions.length > 0 ? (
            zoneActiveMissions.map((m) => (
              <TrailRow
                key={m.id}
                icon={Target}
                title={m.name}
                subtitle={`${m.id} \u2014 ${m.status}`}
                onClick={() => openDrawer("mission-detail", m.id)}
              />
            ))
          ) : (
            <Row label="Status" value="No active missions" last />
          )}
        </Section>

      </div>
    </SidePanel>
  );
}

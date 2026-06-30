import React, { useState, useMemo } from "react";
import { Plus, MapPin, Shield, AlertTriangle, Globe2, Layers } from "lucide-react";
import { jurisdictionZones, ruleSets, activeTheatre } from "../../data/mock-data";
import { PageHeader, PrimaryCTAButton, SegmentedControl } from "../shared/PageHeader";
import { StatusBadge } from "../shared/StatusBadge";
import { Card, CardContent } from "../ui/card";
import { useDrawer } from "../drawers/DrawerContext";
import type { BadgeColorFamily } from "../shared/StatusBadge";

const FG = "'Figtree', sans-serif";

const TAB_OPTIONS = [
  { label: "Zones", value: "zones" },
  { label: "Rules", value: "rules" },
];

function zoneTypeColor(type: string): BadgeColorFamily {
  switch (type) { case "Operational": return "success"; case "Restricted": return "warning"; case "Exclusion": return "error"; case "International": return "indigo"; default: return "gray"; }
}
function permissionColor(p: string): BadgeColorFamily {
  switch (p) { case "Permitted": return "success"; case "Restricted": return "warning"; case "Prohibited": return "error"; default: return "gray"; }
}
function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}

/* ── Stat card ── */
function StatCard({ icon, label, value, accent }: { icon: React.ReactNode; label: string; value: string | number; accent?: string }) {
  return (
    <div style={{ flex: "1 1 0", padding: "var(--space-4)", border: "1px solid var(--border)", borderRadius: "var(--radius-card)", backgroundColor: "var(--card)", display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
      <div style={{ width: 36, height: 36, borderRadius: "var(--radius)", backgroundColor: accent || "var(--secondary)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{icon}</div>
      <div>
        <div style={{ fontSize: "var(--text-xl)", fontWeight: 700, color: "var(--foreground)", fontFamily: FG, lineHeight: 1.1 }}>{value}</div>
        <div style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", fontFamily: FG, marginTop: 4 }}>{label}</div>
      </div>
    </div>
  );
}

export function JurisdictionsPage() {
  const [activeTab, setActiveTab] = useState("zones");

  const stats = useMemo(() => {
    const totalThreats = jurisdictionZones.reduce((s, z) => s + z.active_threats, 0);
    return { zones: jurisdictionZones.length, rules: ruleSets.length, threats: totalThreats };
  }, []);

  return (
    <div className="flex flex-col h-full" style={{ fontFamily: FG }}>
      <PageHeader
        breadcrumbs={[{ label: "Directory", href: "/directory" }, { label: `Atmos — ${activeTheatre.theatre_name.split("—")[0].trim()}` }]}
        title="Directory"
        subtitle="Manage geographic zone boundaries and legal engagement rules. Zone rules feed directly into Strike AI."
        showAvatar={false}
        rightActions={<PrimaryCTAButton icon={<Plus style={{ width: 16, height: 16 }} />} label={activeTab === "zones" ? "Add Zone" : "Add Rule Set"} onClick={() => {}} />}
        filtersLeft={<SegmentedControl options={TAB_OPTIONS} value={activeTab} onChange={setActiveTab} />}
      />

      <div className="flex-1 overflow-y-auto" style={{ padding: "var(--space-5) var(--space-6)" }}>
        {/* Summary Stats */}
        <div style={{ display: "flex", gap: "var(--space-4)", marginBottom: "var(--space-5)" }}>
          <StatCard icon={<Globe2 style={{ width: 18, height: 18, color: "var(--primary)" }} />} label="Jurisdiction Zones" value={stats.zones} />
          <StatCard icon={<Layers style={{ width: 18, height: 18, color: "var(--primary)" }} />} label="Rule Sets" value={stats.rules} />
          <StatCard icon={<AlertTriangle style={{ width: 18, height: 18, color: "var(--chart-amber)" }} />} label="Active Threats in Theatre" value={stats.threats} accent="rgba(245,158,11,0.08)" />
        </div>

        {activeTab === "zones" ? <ZonesTab /> : <RulesTab />}
      </div>
    </div>
  );
}

function ZonesTab() {
  const [selectedZone, setSelectedZone] = useState<string | null>(null);
  const { openDrawer } = useDrawer();

  return (
    <div style={{ display: "flex", gap: "var(--space-5)" }}>
      {/* Map placeholder */}
      <div style={{ flex: "1 1 0", minHeight: 480, border: "1px solid var(--border)", borderRadius: "var(--radius-card)", backgroundColor: "var(--secondary)", display: "flex", alignItems: "center", justifyContent: "center", position: "relative", overflow: "hidden", boxShadow: "var(--elevation-xs)" }}>
        <div style={{ textAlign: "center", color: "var(--muted-foreground)", fontFamily: FG }}>
          <MapPin style={{ width: 32, height: 32, marginBottom: "var(--space-2)", opacity: 0.4 }} />
          <p style={{ fontSize: "var(--text-sm)", fontWeight: 500 }}>Theatre Zone Map</p>
          <p style={{ fontSize: "var(--text-2xs)", marginTop: "var(--space-1)" }}>{jurisdictionZones.length} zones defined</p>
        </div>
        <div style={{ position: "absolute", top: "var(--space-3)", left: "var(--space-3)", display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
          {jurisdictionZones.map((z) => (
            <div key={z.zone_id} style={{ display: "flex", alignItems: "center", gap: 8, padding: "4px 12px", backgroundColor: "var(--card)", borderRadius: "var(--radius)", border: selectedZone === z.zone_id ? "1px solid var(--primary)" : "1px solid var(--border)", fontSize: "var(--text-2xs)", fontFamily: FG, cursor: "pointer", transition: "border-color 150ms, opacity 150ms", opacity: selectedZone && selectedZone !== z.zone_id ? 0.5 : 1, boxShadow: "var(--elevation-xs)" }}
              onClick={() => setSelectedZone(z.zone_id === selectedZone ? null : z.zone_id)}
            >
              <div style={{ width: 8, height: 8, borderRadius: 2, backgroundColor: z.zone_type === "Operational" ? "var(--chart-green)" : z.zone_type === "Restricted" ? "var(--chart-amber)" : z.zone_type === "Exclusion" ? "var(--chart-red)" : "var(--chart-indigo)" }} />
              <span style={{ color: "var(--foreground)", fontWeight: 500 }}>{z.zone_name.split("—")[0].trim()}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Zone list */}
      <div style={{ width: 400, flexShrink: 0 }}>
        <div style={{ border: "1px solid var(--border)", borderRadius: "var(--radius-card)", backgroundColor: "var(--card)", overflow: "hidden", boxShadow: "var(--elevation-xs)" }}>
          <div style={{ padding: "var(--space-3) var(--space-4)", borderBottom: "1px solid var(--border)", backgroundColor: "var(--secondary)" }}>
            <span style={{ fontSize: "var(--text-xs)", fontWeight: 600, color: "var(--foreground)", fontFamily: FG }}>Jurisdiction Zones ({jurisdictionZones.length})</span>
          </div>
          {jurisdictionZones.map((zone) => (
            <div key={zone.zone_id}
              style={{ padding: "var(--space-3) var(--space-4)", borderBottom: "1px solid var(--border)", cursor: "pointer", backgroundColor: selectedZone === zone.zone_id ? "var(--secondary)" : "transparent", borderLeft: selectedZone === zone.zone_id ? "3px solid var(--primary)" : "3px solid transparent", transition: "background-color 150ms, border-left 150ms" }}
              onMouseEnter={(e) => { if (selectedZone !== zone.zone_id) { e.currentTarget.style.backgroundColor = "var(--secondary)"; e.currentTarget.style.borderLeft = "3px solid var(--primary)"; } }}
              onMouseLeave={(e) => { if (selectedZone !== zone.zone_id) { e.currentTarget.style.backgroundColor = "transparent"; e.currentTarget.style.borderLeft = "3px solid transparent"; } }}
              onClick={() => { setSelectedZone(zone.zone_id === selectedZone ? null : zone.zone_id); openDrawer("zone-detail", zone.zone_id); }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "var(--space-2)" }}>
                <span style={{ fontSize: "var(--text-sm)", fontWeight: 600, color: "var(--foreground)", fontFamily: FG }}>{zone.zone_name}</span>
                <StatusBadge label={zone.zone_type} color={zoneTypeColor(zone.zone_type)} />
              </div>
              <div style={{ display: "flex", gap: "var(--space-4)", fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", fontFamily: FG }}>
                <span>Rule: {zone.rule_set_name}</span>
                <span>{zone.active_threats} threat{zone.active_threats !== 1 ? "s" : ""}</span>
                <span>{zone.active_missions} mission{zone.active_missions !== 1 ? "s" : ""}</span>
              </div>
              {zone.altitude_range && (
                <div style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", fontFamily: FG, marginTop: 4 }}>
                  Alt: {zone.altitude_range.min}–{zone.altitude_range.max}m · Updated: {formatDate(zone.last_updated)}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function RulesTab() {
  const { openDrawer } = useDrawer();
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
      {ruleSets.map((rs) => {
        // find zones using this rule set
        const linkedZones = jurisdictionZones.filter((z) => z.rule_set_id === rs.rule_set_id);
        return (
          <Card key={rs.rule_set_id} style={{ boxShadow: "var(--elevation-xs)", borderRadius: "var(--radius-card)", cursor: "pointer" }} onClick={() => openDrawer("ruleset-editor", rs.rule_set_id)}>
            <CardContent style={{ padding: "var(--space-4)" }}>
              <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: "var(--space-3)" }}>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)", marginBottom: "var(--space-1)" }}>
                    <Shield style={{ width: 16, height: 16, color: "var(--primary)" }} />
                    <span style={{ fontSize: "var(--text-sm)", fontWeight: 600, color: "var(--foreground)", fontFamily: FG }}>{rs.rule_set_name}</span>
                  </div>
                  <p style={{ fontSize: "var(--text-xs)", color: "var(--muted-foreground)", fontFamily: FG, maxWidth: 500, margin: 0 }}>{rs.description}</p>
                </div>
                <div style={{ textAlign: "right", fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", fontFamily: FG, whiteSpace: "nowrap" }}>
                  <div>By: {rs.created_by}</div>
                  <div>Updated: {formatDate(rs.last_updated)}</div>
                </div>
              </div>

              <div style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", fontFamily: FG, marginBottom: "var(--space-3)" }}>
                Authority: {rs.authority}
              </div>

              {/* Permission grid */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: "var(--space-2)", marginBottom: "var(--space-3)" }}>
                {([
                  ["RF Jamming", rs.rf_jamming], ["Directed Energy", rs.dew], ["Kinetic C-RAM", rs.kinetic_cram],
                  ["Drone Track", rs.drone_track], ["Drone Kinetic", rs.drone_kinetic],
                ] as [string, string][]).map(([method, perm]) => (
                  <div key={method} style={{ padding: "var(--space-2)", border: "1px solid var(--border)", borderRadius: "var(--radius)", textAlign: "center", backgroundColor: "var(--secondary)" }}>
                    <div style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", fontFamily: FG, marginBottom: 4 }}>{method}</div>
                    <StatusBadge label={perm} color={permissionColor(perm)} />
                  </div>
                ))}
              </div>

              {/* Linked zones */}
              {linkedZones.length > 0 && (
                <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)", flexWrap: "wrap" }}>
                  <span style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", fontFamily: FG }}>Applied to:</span>
                  {linkedZones.map((z) => (
                    <span key={z.zone_id} style={{ fontSize: "var(--text-2xs)", fontFamily: FG, padding: "4px 8px", backgroundColor: "var(--secondary)", borderRadius: "var(--radius)", color: "var(--foreground)", fontWeight: 500, border: "1px solid var(--border)" }}>
                      {z.zone_name.split("—")[0].trim()}
                    </span>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

/**
 * AssetDetailDrawer -- Asset detail panel (right-side drawer).
 *
 * Universal Right Panel IA: 7 sections, single scrollable view, no tabs.
 * S1 Panel Header | S2 Situation Summary | S3 Operational Detail |
 * S4 Relationship Context | S5 Primary Actions | S6 Schema Card Stack |
 * S7 Event / Audit Context
 *
 * All styling: CSS variables from theme.css. Typography: Figtree only. 4px grid.
 */

import React from "react";
import {
  Info, Activity, GitBranch, Zap, Layers, Clock,
  Shield, Target, MapPin, Radio, MessageSquare, FileText,
  Package, Cpu, Crosshair,
} from "lucide-react";
import { SidePanel } from "./SidePanel";
import { useDrawer } from "./DrawerContext";
import {
  assets, fullCatalogue, missions, threats, getReadinessStyle,
  assetUsageHistory, formatTimestamp,
} from "../../data/mock-data";
import {
  UniversalSection, ActionButton, KVField, KVRow, EntityLinkCard,
} from "./panel-primitives";
import { SchemaCardStack, type SchemaCardData } from "./SchemaCardStack";
import { ImageWithFallback } from "../figma/ImageWithFallback";
import { toast } from "sonner";

const FG = "'Figtree', sans-serif";

const DRONE_IMG = "https://images.unsplash.com/photo-1745390397426-10b3677237e9?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtaWxpdGFyeSUyMGRyb25lJTIwVUFWJTIwYWVyaWFsJTIwdGVjaG5vbG9neXxlbnwxfHx8fDE3NzM3NjkwNjV8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral";
const CD_IMG = "https://images.unsplash.com/photo-1767868276759-04151c5ac2e8?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxyYWRhciUyMGRlZmVuc2UlMjBzeXN0ZW0lMjBhbnRlbm5hfGVufDF8fHx8MTc3Mzc2OTA2NXww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral";
function assetImg(type: string): string { return type === "Counter-Drone" ? CD_IMG : DRONE_IMG; }

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function getReadinessBadge(readiness: string): { label: string; color: string; bgColor: string } {
  const style = getReadinessStyle(readiness as any);
  return {
    label: readiness,
    color: style.text,
    bgColor: style.bg,
  };
}

/* ================================================================== */
/*  AssetDetailDrawer                                                  */
/* ================================================================== */

export function AssetDetailDrawer() {
  const { drawer, openDrawer } = useDrawer();

  const asset = fullCatalogue.find((a) => a.id === drawer.entityId);
  if (!asset) {
    return (
      <SidePanel title="Asset Detail" empty emptyMessage="Asset not found.">
        <div />
      </SidePanel>
    );
  }

  /* ---- derived data ---- */
  const usage = assetUsageHistory[asset.id] || [];

  const activeMissions = missions.filter((m) =>
    (m.assignedAssets.includes(asset.id) || m.assigned_asset_ids.includes(asset.id)) &&
    (m.status === "Active" || m.status === "Declared" || m.status === "Approved")
  );

  const linkedThreatIds = [...new Set(usage.map((u) => u.threatId))];
  const linkedThreats = linkedThreatIds
    .map((tId) => threats.find((t) => t.id === tId))
    .filter(Boolean) as typeof threats;

  const badge = getReadinessBadge(asset.readiness);

  /* ---- Build S6 mission cards manually (assets are not in the OBS pipeline) ---- */
  const missionCards: SchemaCardData[] = activeMissions.map((m) => ({
    type: "MSN" as const,
    id: m.id,
    state: m.status,
    fields: [
      { label: "Name", value: m.name },
      { label: "Priority", value: m.priorityTier },
    ],
  }));

  /* ================================================================ */
  /*  Render                                                          */
  /* ================================================================ */

  return (
    <SidePanel
      title={asset.name}
      subtitle={`${asset.systemId} \u00B7 ${asset.type}`}
      statusBadge={badge}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-6)" }}>

        {/* Asset image strip */}
        <div style={{ display: "flex", gap: "var(--space-4)", paddingBottom: "var(--space-2)" }}>
          {[1, 2].map((i) => (
            <div
              key={i}
              style={{
                width: 84, height: 84,
                borderRadius: "var(--radius)",
                border: "1px solid var(--border)",
                backgroundColor: "var(--secondary)",
                display: "flex", alignItems: "center", justifyContent: "center",
                overflow: "hidden", flexShrink: 0,
              }}
            >
              <ImageWithFallback
                src={assetImg(asset.type)}
                alt={`${asset.name} view ${i}`}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </div>
          ))}
        </div>

        {asset.type === "Counter-Drone" ? (<>

          {/* ── IDENTITY ── */}
          <UniversalSection icon={Info} label="Identity">
            <KVRow>
              <KVField label="Asset ID"     value={asset.id} />
              <KVField label="System ID"    value={asset.systemId} />
              <KVField label="Readiness"    value={asset.readiness} valueColor={badge.color} />
            </KVRow>
            <KVRow>
              <KVField label="Name"         value={asset.name} />
              <KVField label="Manufacturer" value={asset.manufacturer ?? "\u2014"} />
              <KVField label="Class"        value={asset.assetClass ?? "\u2014"} />
            </KVRow>
            <KVRow noBorder>
              <KVField label="Deployment"   value={asset.deployment ?? asset.deploymentMode ?? "\u2014"} />
            </KVRow>
          </UniversalSection>

          {/* ── PHYSICAL ── */}
          <UniversalSection icon={Package} label="Physical">
            <KVRow>
              <KVField label="Weight"       value={asset.weight ?? "\u2014"} />
              <KVField label="Dimensions"   value={(asset as any).dimensions ?? "\u2014"} />
              <KVField label="Material"     value={(asset as any).material ?? "\u2014"} />
            </KVRow>
            <KVRow>
              <KVField label="Endurance"    value={asset.endurance ?? "\u2014"} />
              <KVField label="Range"        value={asset.range != null ? `${asset.range} km` : "\u2014"} />
            </KVRow>
            <KVRow noBorder>
              <KVField label="Power Source" value={(asset as any).powerSource ?? "\u2014"} />
              <KVField label="Power Output" value={asset.peakPower != null && asset.peakPower > 0 ? `${asset.peakPower.toLocaleString()} W` : "\u2014"} />
            </KVRow>
          </UniversalSection>

          {/* ── SENSORS ── */}
          <UniversalSection icon={Cpu} label="Sensors">
            <KVRow>
              <KVField label="Sensor Suite"   value={(asset as any).sensors ?? "\u2014"} />
            </KVRow>
            <KVRow noBorder>
              <KVField label="C2 / Data Link" value={(asset as any).c2Link ?? asset.supportedFrequencies ?? "\u2014"} />
            </KVRow>
          </UniversalSection>

          {/* ── ENGAGEMENT ── */}
          <UniversalSection icon={Crosshair} label="Engagement">
            <KVRow>
              <KVField label="Wave Type"    value={(asset as any).waveType ?? asset.antennaLobeGeometryId ?? "\u2014"} />
              <KVField label="Geometry"     value={(asset as any).antennaGeometry ?? "\u2014"} />
              <KVField label="Distribution" value={(asset as any).distribution ?? "\u2014"} />
            </KVRow>
            <KVRow>
              <KVField label="Behavior"     value={(asset as any).behavior ?? "\u2014"} />
              <KVField label="Coverage Az"  value={(asset as any).coverageAz ?? asset.azimuthSector ?? "\u2014"} />
              <KVField label="Coverage El"  value={(asset as any).coverageEl ?? asset.elevationBand ?? "\u2014"} />
            </KVRow>
            <KVRow noBorder>
              <KVField label="Method"   value={(asset as any).engagementMethod ?? "\u2014"} />
              <KVField label="Quantity" value={(asset as any).quantity != null ? String((asset as any).quantity) : "\u2014"} />
            </KVRow>
          </UniversalSection>

        </>) : (<>

          {/* ── Generic: Primary Situation Summary ── */}
          <UniversalSection icon={Info} label="Primary Situation Summary">
            <KVRow>
              <KVField label="Callsign"        value={asset.name} />
              <KVField label="Type"            value={asset.type} />
              <KVField label="Deployment Mode" value={asset.deploymentMode} />
            </KVRow>
            <KVRow noBorder>
              <KVField label="Readiness"       value={asset.readiness} valueColor={badge.color} />
              <KVField label="Engagement Mode" value={asset.engagementMode} />
              <KVField label="System ID"       value={asset.systemId} />
            </KVRow>
          </UniversalSection>

          {/* ── Generic: Operational Detail ── */}
          <UniversalSection icon={Activity} label="Operational Detail">
            <KVRow>
              <KVField label="Position"        value={asset.position ? `${asset.position.lat.toFixed(5)}, ${asset.position.lng.toFixed(5)}` : "Not deployed"} />
              <KVField label="Coverage Radius" value={`${asset.coverageRadius}m`} />
              <KVField label="Frequency Band"  value={asset.frequencyBand} />
            </KVRow>
            <KVRow>
              <KVField label="Output Power"  value={asset.power} />
              <KVField label="Response Time" value={asset.responseTime} />
              <KVField label="Altitude"      value={asset.altitudeRange} />
            </KVRow>
            <KVRow noBorder>
              <KVField label="Energy"     value={asset.energy} />
              <KVField label="Lock State" value={asset.lockState} />
            </KVRow>
          </UniversalSection>

          {/* ── Generic: Antenna specs (collapsible) ── */}
          <UniversalSection icon={Radio} label="Antenna & Device Specs" collapsible defaultCollapsed>
            <KVRow>
              <KVField label="Geometry ID"    value={asset.antennaLobeGeometryId} />
              <KVField label="Azimuth Sector" value={asset.azimuthSector} />
              <KVField label="Elevation Band" value={asset.elevationBand} />
            </KVRow>
            <KVRow noBorder>
              <KVField label="Null Zones" value="Rear null at 0\u00B0, secondary nulls at \u00B15\u00B0 from main lobe edge" />
            </KVRow>
          </UniversalSection>

        </>)}

        {/* ============ S4 Relationship Context ============ */}
        <UniversalSection icon={GitBranch} label="Relationship Context">
          {/* Active Missions */}
          {activeMissions.length > 0 && (
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
              <span style={{ fontSize: "var(--text-xs)", fontFamily: FG, fontWeight: 600, color: "var(--muted-foreground)" }}>
                ACTIVE MISSIONS ({activeMissions.length})
              </span>
              {activeMissions.map((m) => (
                <EntityLinkCard
                  key={m.id}
                  icon={Target}
                  title={m.name}
                  subtitle={`${m.id} \u2014 ${m.status}`}
                  onClick={() => openDrawer("mission-detail", m.id)}
                />
              ))}
            </div>
          )}

          {/* Linked Threats */}
          {linkedThreats.length > 0 && (
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)", paddingTop: activeMissions.length > 0 ? "var(--space-3)" : 0 }}>
              <span style={{ fontSize: "var(--text-xs)", fontFamily: FG, fontWeight: 600, color: "var(--muted-foreground)" }}>
                LINKED THREATS ({linkedThreats.length})
              </span>
              {linkedThreats.slice(0, 5).map((t) => (
                <EntityLinkCard
                  key={t.id}
                  icon={Shield}
                  title={(t as any).threat_id || t.id}
                  subtitle={`${t.classification} \u2014 ${t.status}`}
                  onClick={() => openDrawer("threat-detail", t.id)}
                />
              ))}
            </div>
          )}

          {/* Empty state */}
          {activeMissions.length === 0 && linkedThreats.length === 0 && (
            <div style={{ fontSize: "var(--text-sm)", fontFamily: FG, color: "var(--muted-foreground)", textAlign: "center", padding: "var(--space-4) 0" }}>
              No active missions or linked threats.
            </div>
          )}
        </UniversalSection>

        {/* ============ S5 Primary Actions ============ */}
        <UniversalSection icon={Zap} label="Primary Actions">
          <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-2)" }}>
            <ActionButton
              label="Fly To"
              icon={MapPin}
              onClick={() => toast.info("Fly To", { description: `Navigating map to ${asset.name} position.` })}
            />
            {activeMissions.length > 0 && (
              <ActionButton
                label="Open Mission"
                icon={Target}
                variant="primary"
                onClick={() => openDrawer("mission-detail", activeMissions[0].id)}
              />
            )}
            <ActionButton
              label="Open Comms"
              icon={MessageSquare}
              onClick={() => toast.info("Comms", { description: `Opening comms channel for ${asset.name}.` })}
            />
            <ActionButton
              label="View Audit Trail"
              icon={FileText}
              onClick={() => toast.info("Audit Trail", { description: `Loading audit trail for ${asset.systemId}.` })}
            />
            <ActionButton
              label="Edit Asset"
              icon={Shield}
              onClick={() => toast.info("Edit Asset", { description: `Opening edit mode for ${asset.name}.` })}
            />
          </div>
        </UniversalSection>

        {/* ============ S6 Schema Card Stack ============ */}
        <UniversalSection icon={Layers} label="Linked Mission Cards">
          <SchemaCardStack
            upstream={[]}
            downstream={missionCards}
            onCardClick={(type, id) => {
              if (type === "MSN") openDrawer("mission-detail", id);
            }}
          />
        </UniversalSection>

        {/* ============ S7 Event / Audit Context ============ */}
        <UniversalSection icon={Clock} label="Event / Audit Context">
          {/* Usage history summary */}
          {usage.length > 0 ? (
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
              <span style={{ fontSize: "var(--text-xs)", fontFamily: FG, fontWeight: 600, color: "var(--muted-foreground)" }}>
                RECENT MISSION USAGE ({Math.min(usage.length, 5)})
              </span>
              {usage.slice(0, 5).map((u, i) => (
                <EntityLinkCard
                  key={i}
                  icon={Target}
                  title={u.missionName}
                  subtitle={`${u.missionId} \u2014 ${u.state} \u2014 ${u.role} \u2014 ${formatTimestamp(u.dateTime)}`}
                  onClick={() => openDrawer("mission-detail", u.missionId)}
                />
              ))}
            </div>
          ) : (
            <div style={{ fontSize: "var(--text-sm)", fontFamily: FG, color: "var(--muted-foreground)", textAlign: "center", padding: "var(--space-4) 0" }}>
              No mission usage history.
            </div>
          )}

          {/* Readiness log */}
          <KVRow noBorder>
            <KVField label="Current Readiness" value={asset.readiness} valueColor={badge.color} />
            <KVField label="Deployment Mode" value={asset.deploymentMode} />
            <KVField label="Lock State" value={asset.lockState} />
          </KVRow>
        </UniversalSection>

      </div>
    </SidePanel>
  );
}

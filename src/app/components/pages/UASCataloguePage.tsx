/**
 * UASCataloguePage — UAS (Unmanned Aerial Systems) Catalogue.
 *
 * List view: filterable table of 10 UAS assets (DD 1 – DD 10).
 * Side panel: 50 % width, same UI as CC Asset Catalogue detail panel
 * (UniversalSection → ContentCard → KVRow / KVField from panel-primitives).
 *
 * Styling: no colour in labels/badges, no selection border.
 */

import React, { useState, useMemo } from "react";
import {
  Search, X, Maximize2, Minimize2, Plus,
} from "lucide-react";
import { uasAssets as uasAssetsSeed, type UASAsset } from "../../data/mock-data";
import { CreateUASPanel } from "./CreateUASPanel";
import {
  EdgeTable, type EdgeColumn,
  TextCell, LeadAvatarCell, MonoCell, BadgeListCell,
} from "../shared/EdgeTable";

const FG = "'Figtree', sans-serif";

/* =========================================================================
   HELPERS
   ========================================================================= */
function weightLabel(g: number) {
  if (g >= 1_000_000) return `${(g / 1_000_000).toFixed(3).replace(/\.?0+$/, "")} t`;
  if (g >= 1_000)     return `${(g / 1_000).toFixed(1).replace(/\.0$/, "")} kg`;
  return `${g.toLocaleString()} g`;
}

/* =========================================================================
   DETAIL SECTION PRIMITIVES  (screenshot widget: uppercase header + full rows)
   ========================================================================= */
function DetailSection({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div
      style={{
        flexShrink: 0,
        backgroundColor: "var(--card)",
        borderRadius: "var(--radius-card)",
        border: "1px solid var(--border)",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          padding: "12px 16px",
          borderBottom: "1px solid var(--border)",
          backgroundColor: "var(--secondary)",
        }}
      >
        <span
          style={{
            fontSize: 12, fontWeight: 600, letterSpacing: "0.08em",
            textTransform: "uppercase" as const,
            color: "var(--muted-foreground)", fontFamily: FG,
          }}
        >
          {label}
        </span>
      </div>
      <div>{children}</div>
    </div>
  );
}

function DetailRow({
  label, value, last, valueNode,
}: {
  label: string;
  value?: string;
  valueNode?: React.ReactNode;
  last?: boolean;
}) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "space-between",
        padding: "16px",
        borderBottom: last ? "none" : "1px solid var(--border)",
        gap: 12,
        minHeight: 56,
      }}
    >
      <span
        style={{
          fontSize: "var(--text-sm)", color: "var(--muted-foreground)",
          fontFamily: FG, flexShrink: 0, lineHeight: "22px",
          fontWeight: 400,
        }}
      >
        {label}
      </span>
      <span
        style={{
          fontSize: "var(--text-sm)", fontWeight: 600,
          color: "var(--foreground)", fontFamily: FG,
          textAlign: "right", lineHeight: "22px",
          flex: "1 1 0%", minWidth: 0,
          wordBreak: "break-word",
        }}
      >
        {valueNode ?? value}
      </span>
    </div>
  );
}

/* =========================================================================
   DETAIL PANEL — 50 % width, same section structure as CC catalogue
   ========================================================================= */
function UASDetailPanel({
  asset,
  expanded,
  onToggleExpand,
  onClose,
}: {
  asset: UASAsset;
  expanded: boolean;
  onToggleExpand: () => void;
  onClose: () => void;
}) {
  return (
    <div
      style={{
        flexShrink: 0,
        width: expanded ? "75vw" : 360,
        minWidth: 360,
        height: "100%",
        display: "flex",
        flexDirection: "column",
        backgroundColor: "var(--card)",
        borderLeft: "1px solid var(--border)",
        boxShadow: "var(--elevation-md)",
        transition: "width 220ms ease",
        fontFamily: FG,
      }}
    >
      {/* ── HEADER ── */}
      <div
        style={{
          flexShrink: 0,
          borderBottom: "1px solid var(--border)",
          display: "flex",
          alignItems: "flex-start",
          gap: "var(--space-2)",
          padding: "var(--space-5) var(--space-5) var(--space-4)",
        }}
      >
        {/* Title block (flex-grows, allowed to shrink) */}
        <div
          style={{
            flex: "1 1 0%", minWidth: 0,
            display: "flex", flexDirection: "column", gap: "var(--space-2)",
          }}
        >
          <span
            style={{
              fontSize: "var(--text-title)", fontFamily: FG, fontWeight: 600,
              lineHeight: "28px", color: "var(--foreground)",
              wordBreak: "break-word",
            }}
          >
            {asset.name}
          </span>
          <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)", flexWrap: "wrap" }}>
            <span
              style={{
                fontSize: "var(--text-xs)", fontFamily: FG, fontWeight: 500,
                padding: "4px 8px",
                borderRadius: "var(--radius)",
                backgroundColor: "var(--muted)",
                color: "var(--muted-foreground)",
                whiteSpace: "nowrap",
              }}
            >
              {asset.assetClass}
            </span>
            <span
              style={{
                fontSize: "var(--text-xs)", fontFamily: FG, fontWeight: 400,
                color: "var(--muted-foreground)",
              }}
            >
              {asset.assetId} · {asset.manufacturer}
            </span>
          </div>
        </div>

        {/* Buttons (fixed) */}
        <div style={{ display: "flex", alignItems: "center", gap: 4, flexShrink: 0 }}>
          <button
            onClick={onToggleExpand}
            title={expanded ? "Collapse" : "Expand"}
            style={{
              width: 32, height: 32, borderRadius: "var(--radius)",
              border: "none", background: "none", cursor: "pointer",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}
          >
            {expanded
              ? <Minimize2 style={{ width: 16, height: 16, color: "var(--muted-foreground)" }} />
              : <Maximize2 style={{ width: 16, height: 16, color: "var(--muted-foreground)" }} />
            }
          </button>
          <button
            onClick={onClose}
            title="Close"
            style={{
              width: 32, height: 32, borderRadius: "var(--radius)",
              border: "none", background: "none", cursor: "pointer",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}
          >
            <X style={{ width: 16, height: 16, color: "var(--muted-foreground)" }} />
          </button>
        </div>
      </div>

      {/* ── BODY ── */}
      <div
        style={{
          flex: 1, overflowY: "auto",
          padding: "var(--space-5)",
          display: "flex", flexDirection: "column", gap: "var(--space-4)",
        }}
      >
        {/* IDENTITY */}
        <DetailSection label="Identity">
          <DetailRow label="Asset ID"     value={asset.assetId} />
          <DetailRow label="Name"         value={asset.name} />
          <DetailRow label="Manufacturer" value={asset.manufacturer} />
          <DetailRow label="Class"        value={asset.assetClass} />
          <DetailRow label="Deployment"   value={asset.deployment} last />
        </DetailSection>

        {/* PHYSICAL */}
        <DetailSection label="Physical">
          <DetailRow label="Weight"       value={weightLabel(asset.weightG)} />
          <DetailRow label="Length"       value={`${asset.lengthMm.toLocaleString()} mm`} />
          <DetailRow label="Wingspan"     value={`${asset.wingspanMm.toLocaleString()} mm`} />
          <DetailRow label="Material"     value={asset.material} />
          <DetailRow label="Propulsion"   value={asset.propulsion} />
          <DetailRow label="Max Speed"    value={`${asset.maxSpeedMs} m/s`} />
          <DetailRow label="Cruise Speed" value={`${asset.cruiseSpeedMs} m/s`} />
          <DetailRow label="Endurance"    value={`${asset.enduranceMin.toLocaleString()} min`} />
          <DetailRow label="Range"        value={`${asset.rangeM.toLocaleString()} m`} />
          <DetailRow label="Altitude"     value={`${asset.altitudeM.toLocaleString()} m`} />
          <DetailRow label="Power Source" value={asset.powerSource} last />
        </DetailSection>

        {/* SENSORS */}
        <DetailSection label="Sensors">
          <DetailRow label="Sensor Suite" value={asset.sensors} />
          <DetailRow label="Link / Comms" value={asset.link} />
          <DetailRow label="Navigation"   value={asset.navigation} last />
        </DetailSection>

        {/* ENGAGEMENT */}
        <DetailSection label="Engagement">
          <DetailRow label="Method" value={asset.method} last />
        </DetailSection>
      </div>
    </div>
  );
}

/* =========================================================================
   MAIN PAGE
   ========================================================================= */
const UAS_COLUMNS: EdgeColumn<UASAsset>[] = [
  { id: "assetId", header: "Asset ID", cell: (a) => <MonoCell id={a.assetId} /> },
  {
    id: "name", header: "Name",
    cell: (a) => <LeadAvatarCell name={a.name} secondary={a.manufacturer} />,
  },
  { id: "manufacturer", header: "Manufacturer", filterable: true, filterAccessor: (a) => a.manufacturer, cell: (a) => <TextCell primary={a.manufacturer} /> },
  {
    id: "class", header: "Class",
    filterable: true, filterAccessor: (a) => a.assetClass,
    cell: (a) => <BadgeListCell items={[{ label: a.assetClass, family: "info" }]} />,
  },
  {
    id: "range", header: "Range (m)", align: "right",
    cell: (a) => <TextCell primary={`${a.rangeM.toLocaleString()} m`} />,
  },
];

export function UASCataloguePage() {
  const [assets,      setAssets]      = useState<UASAsset[]>(() => [...uasAssetsSeed]);
  const [search,      setSearch]      = useState("");
  const [selected,    setSelected]    = useState<UASAsset | null>(null);
  const [panelExpanded, setPanelExpanded] = useState(false);
  const [creating,    setCreating]    = useState(false);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return assets.filter((a) => {
      return !q ||
        [a.name, a.assetClass, a.deployment, a.manufacturer]
          .some((f) => f.toLowerCase().includes(q));
    });
  }, [assets, search]);

  const nextNumber = useMemo(() => {
    const max = assets.reduce((m, a) => {
      const n = parseInt(a.assetId.replace(/[^0-9]/g, ""), 10);
      return Number.isFinite(n) && n > m ? n : m;
    }, 0);
    return max + 1;
  }, [assets]);

  function handleRowClick(asset: UASAsset) {
    if (creating) return;
    setSelected((prev) => (prev?.id === asset.id ? null : asset));
    setPanelExpanded(false);
  }

  function openCreate() {
    setSelected(null);
    setCreating(true);
  }

  function handleCreate(asset: UASAsset) {
    setAssets((list) => [asset, ...list]);
    setCreating(false);
    setSelected(asset);
  }

  return (
    <div
      className="flex flex-col h-full w-full overflow-hidden"
      style={{ fontFamily: FG, backgroundColor: "var(--background)" }}
    >
      {/* ── PAGE HEADER ── */}
      <div
        style={{
          padding: "var(--space-6) var(--space-7) 0",
          flexShrink: 0,
          borderBottom: "1px solid var(--border)",
          backgroundColor: "var(--card)",
        }}
      >
        {/* Title row */}
        <div className="flex items-start" style={{ gap: "var(--space-4)", marginBottom: "var(--space-4)" }}>
          <h1
            style={{
              fontSize: 24, fontWeight: 700, fontFamily: FG,
              color: "var(--foreground)", margin: 0, lineHeight: "32px",
            }}
          >
            UAS Catalogue
          </h1>
        </div>
        <p
          style={{
            fontSize: "var(--text-sm)", fontWeight: 400, fontFamily: FG,
            color: "var(--muted-foreground)", margin: "0 0 var(--space-4)",
          }}
        >
          {assets.length} unmanned aerial systems registered. Browse UAS assets across the operational theatre.
        </p>

        {/* Filter row */}
        <div
          className="flex items-center"
          style={{ gap: "var(--space-3)", paddingBottom: "var(--space-4)", flexWrap: "wrap" }}
        >
          {/* Search */}
          <div
            className="flex items-center"
            style={{
              height: 36, padding: "0 var(--space-3)", borderRadius: "var(--radius)",
              border: "1px solid var(--border)", backgroundColor: "var(--card)",
              gap: "var(--space-2)", flex: "1 1 280px", maxWidth: 400,
            }}
          >
            <Search style={{ width: 14, height: 14, color: "var(--muted-foreground)", flexShrink: 0 }} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search assets…"
              style={{
                border: "none", outline: "none",
                background: "transparent", width: "100%",
                fontSize: "var(--text-xs)", fontFamily: FG, color: "var(--foreground)",
              }}
            />
            {search && (
              <button
                onClick={() => setSearch("")}
                style={{ border: "none", background: "transparent", cursor: "pointer", padding: 0, display: "flex", color: "var(--muted-foreground)" }}
              >
                <X style={{ width: 12, height: 12 }} />
              </button>
            )}
          </div>

          <span
            style={{
              marginLeft: "auto", fontSize: "var(--text-xs)", fontWeight: 500,
              color: "var(--muted-foreground)", fontFamily: FG, whiteSpace: "nowrap",
            }}
          >
            {filtered.length} of {assets.length} assets
          </span>

          <button
            onClick={openCreate}
            style={{
              height: 36, padding: "0 16px",
              borderRadius: "var(--radius)",
              border: "none",
              backgroundColor: "var(--primary)",
              color: "var(--primary-foreground, #fff)",
              fontSize: "var(--text-xs)", fontWeight: 600, fontFamily: FG,
              cursor: "pointer", display: "flex", alignItems: "center", gap: 8,
              whiteSpace: "nowrap",
            }}
          >
            <Plus style={{ width: 14, height: 14 }} />
            Add Asset
          </button>
        </div>
      </div>

      {/* ── BODY: TABLE + PANEL ── */}
      <div className="flex flex-1 overflow-hidden">
        {/* TABLE */}
        <div style={{ flex: 1, overflowY: "auto", overflowX: "auto", padding: "var(--space-6) var(--space-7)" }}>
          <EdgeTable<UASAsset>
            columns={UAS_COLUMNS}
            rows={filtered}
            rowKey={(a) => a.id}
            onRowClick={handleRowClick}
            selectedKey={selected?.id ?? null}
            emptyState="No assets match your filters."
          />
        </div>

        {/* CREATE PANEL — 50 vw  (priority over detail panel) */}
        {creating ? (
          <CreateUASPanel
            nextNumber={nextNumber}
            onClose={() => setCreating(false)}
            onCreate={handleCreate}
          />
        ) : selected && (
          <UASDetailPanel
            asset={selected}
            expanded={panelExpanded}
            onToggleExpand={() => setPanelExpanded((p) => !p)}
            onClose={() => { setSelected(null); setPanelExpanded(false); }}
          />
        )}
      </div>
    </div>
  );
}

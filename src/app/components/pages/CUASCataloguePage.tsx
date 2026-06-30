/**
 * CUASCataloguePage — C-UAS (Counter Unmanned Aerial Systems) Catalogue.
 *
 * List view : filterable table of 14 C-UAS assets (CD 1 – CD 14).
 * Side panel: 50 % width, same UI as CC Asset Catalogue detail panel
 *   (UniversalSection → ContentCard → KVRow / KVField from panel-primitives).
 * Four sections: IDENTITY · PHYSICAL · SENSORS · ENGAGEMENT.
 * N/A and null values displayed explicitly.
 */

import React, { useState, useMemo } from "react";
import {
  Search, X, Maximize2, Minimize2, Plus,
} from "lucide-react";
import { cuasAssets as cuasAssetsSeed, type CUASAsset } from "../../data/mock-data";
import { CreateCUASPanel } from "./CreateCUASPanel";
import {
  EdgeTable, type EdgeColumn,
  TextCell, LeadAvatarCell, MonoCell, BadgeListCell,
} from "../shared/EdgeTable";

const FG = "'Figtree', sans-serif";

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
   DETAIL PANEL — 50 % width
   ========================================================================= */
function CUASDetailPanel({
  asset, expanded, onToggleExpand, onClose,
}: {
  asset: CUASAsset;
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
              {asset.assetTypeId} · {asset.manufacturer}
            </span>
          </div>
        </div>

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
          <DetailRow label="Asset Type ID" value={asset.assetTypeId} />
          <DetailRow label="Name"          value={asset.name} />
          <DetailRow label="Manufacturer"  value={asset.manufacturer} />
          <DetailRow label="Class"         value={asset.assetClass} />
          <DetailRow label="Deployment"    value={asset.deployment} last />
        </DetailSection>

        {/* PHYSICAL */}
        <DetailSection label="Physical">
          <DetailRow label="Weight"       value={asset.weightKg !== "—" && asset.weightKg !== "-" ? `${asset.weightKg} kg` : "—"} />
          <DetailRow label="Dimensions"   value={asset.dimensionsMm !== "—" && asset.dimensionsMm !== "-" ? `${asset.dimensionsMm} mm` : "—"} />
          <DetailRow label="Material"     value={asset.material} />
          <DetailRow label="Endurance"    value={asset.endurance} />
          <DetailRow label="Range"        value={`${asset.rangeM.toLocaleString()} m`} />
          <DetailRow label="Power Source" value={asset.powerSource} />
          <DetailRow label="Power Output" value={asset.powerOutputW === "N/A" ? "N/A" : (asset.powerOutputW === "—" || asset.powerOutputW === "-" ? "—" : `${asset.powerOutputW} W`)} last />
        </DetailSection>

        {/* SENSORS */}
        <DetailSection label="Sensors">
          <DetailRow label="Sensors"   value={asset.sensors} />
          <DetailRow label="Link / C2" value={asset.c2Link} last />
        </DetailSection>

        {/* ENGAGEMENT */}
        <DetailSection label="Engagement">
          <DetailRow label="Wave"         value={asset.wave} />
          <DetailRow label="Geometry"     value={asset.geometry} />
          <DetailRow label="Distribution" value={asset.distribution} />
          <DetailRow label="Behavior"     value={asset.behavior} />
          <DetailRow label="Coverage Az"  value={asset.coverageAz} />
          <DetailRow label="Coverage El"  value={asset.coverageEl} />
          <DetailRow label="Method"       value={asset.method} />
          <DetailRow label="Quantity"     value={String(asset.quantity)} last />
        </DetailSection>
      </div>
    </div>
  );
}

/* =========================================================================
   MAIN PAGE
   ========================================================================= */
const CUAS_COLUMNS: EdgeColumn<CUASAsset>[] = [
  { id: "assetTypeId", header: "Asset Type ID", cell: (a) => <MonoCell id={a.assetTypeId} /> },
  {
    id: "name", header: "Name",
    cell: (a) => <LeadAvatarCell name={a.name} secondary={a.manufacturer} />,
  },
  { id: "manufacturer", header: "Manufacturer", filterable: true, filterAccessor: (a) => a.manufacturer, cell: (a) => <TextCell primary={a.manufacturer} /> },
  {
    id: "class", header: "Class",
    filterable: true, filterAccessor: (a) => a.assetClass,
    cell: (a) => <BadgeListCell items={[{ label: a.assetClass, family: "purple" }]} />,
  },
  {
    id: "range", header: "Range (m)", align: "right",
    cell: (a) => <TextCell primary={`${a.rangeM.toLocaleString()} m`} />,
  },
];

export function CUASCataloguePage() {
  const [assets,      setAssets]       = useState<CUASAsset[]>(() => [...cuasAssetsSeed]);
  const [search,      setSearch]       = useState("");
  const [selected,    setSelected]     = useState<CUASAsset | null>(null);
  const [panelExpanded, setPanelExpanded] = useState(false);
  const [creating,    setCreating]     = useState(false);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return assets.filter((a) => {
      return !q ||
        [a.name, a.assetClass, a.deployment, a.manufacturer, a.method]
          .some((f) => f.toLowerCase().includes(q));
    });
  }, [assets, search]);

  const nextNumber = useMemo(() => {
    const max = assets.reduce((m, a) => {
      const n = parseInt(a.assetTypeId.replace(/[^0-9]/g, ""), 10);
      return Number.isFinite(n) && n > m ? n : m;
    }, 0);
    return max + 1;
  }, [assets]);

  function handleRowClick(asset: CUASAsset) {
    if (creating) return;
    setSelected((prev) => (prev?.id === asset.id ? null : asset));
    setPanelExpanded(false);
  }

  function openCreate() {
    setSelected(null);
    setCreating(true);
  }

  function handleCreate(asset: CUASAsset) {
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
        <div style={{ marginBottom: "var(--space-4)" }}>
          <h1
            style={{
              fontSize: 24, fontWeight: 700, fontFamily: FG,
              color: "var(--foreground)", margin: 0, lineHeight: "32px",
            }}
          >
            C-UAS Catalogue
          </h1>
        </div>
        <p
          style={{
            fontSize: "var(--text-sm)", fontFamily: FG,
            color: "var(--muted-foreground)", margin: "0 0 var(--space-4)",
          }}
        >
          {assets.length} counter-UAS assets registered. Browse C-UAS assets across the operational theatre.
        </p>

        {/* ── FILTER ROW ── */}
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
              placeholder="Search name, class, deployment, method, manufacturer…"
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
              marginLeft: "auto",
              fontSize: "var(--text-xs)", fontWeight: 500,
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
          <EdgeTable<CUASAsset>
            columns={CUAS_COLUMNS}
            rows={filtered}
            rowKey={(a) => a.id}
            onRowClick={handleRowClick}
            selectedKey={selected?.id ?? null}
            emptyState="No assets match your filters."
          />
        </div>

        {/* CREATE PANEL — 50 vw  (priority over detail panel) */}
        {creating ? (
          <CreateCUASPanel
            nextNumber={nextNumber}
            onClose={() => setCreating(false)}
            onCreate={handleCreate}
          />
        ) : selected && (
          <CUASDetailPanel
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

/**
 * SitesCataloguePage — Sites Catalogue.
 *
 * List view : filterable table of 20 sites (ST 1 – ST 20).
 * Side panel: 360 px widget panel matching UAS / C-UAS catalogue style.
 * Sections  : Identity · Location · Operations · Security · Notes.
 *
 * Source: /Users/muktai/Downloads/sites.xlsx → "8. Sites".
 */

import React, { useState, useMemo } from "react";
import {
  Search, X, Maximize2, Minimize2, Plus,
} from "lucide-react";
import { sites as sitesSeed, type Site } from "../../data/mock-data";
import { CreateSitePanel } from "./CreateSitePanel";
import {
  EdgeTable, type EdgeColumn,
  TextCell, LeadAvatarCell, MonoCell, BadgeListCell,
} from "../shared/EdgeTable";
import type { BadgeColorFamily } from "../shared/StatusBadge";

const FG = "'Figtree', sans-serif";

/* =========================================================================
   DETAIL SECTION PRIMITIVES  (uppercase header + full-width rows)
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
   DETAIL PANEL  (360 px)
   ========================================================================= */
function SiteDetailPanel({
  site, expanded, onToggleExpand, onClose,
}: {
  site: Site;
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
            {site.name}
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
              {site.category}
            </span>
            <span
              style={{
                fontSize: "var(--text-xs)", fontFamily: FG, fontWeight: 400,
                color: "var(--muted-foreground)",
              }}
            >
              {site.siteId} · {site.alias}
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
          <DetailRow label="Site ID"      value={site.siteId} />
          <DetailRow label="Name"         value={site.name} />
          <DetailRow label="Alias"        value={site.alias} />
          <DetailRow label="Category"     value={site.category} />
          <DetailRow label="Sector"       value={site.sector} />
          <DetailRow label="Jurisdiction" value={site.jurisdiction} last />
        </DetailSection>

        {/* LOCATION */}
        <DetailSection label="Location">
          <DetailRow label="Area"         value={site.areaName} />
          <DetailRow label="Latitude"     value={site.lat.toFixed(4)} />
          <DetailRow label="Longitude"    value={site.lon.toFixed(4)} />
          <DetailRow label="Altitude"     value={`${site.altitudeM.toLocaleString()} m`} />
          <DetailRow label="Terrain"      value={site.terrainType} last />
        </DetailSection>

        {/* OPERATIONS */}
        <DetailSection label="Operations">
          <DetailRow label="Occupancy"         value={site.occupancy} />
          <DetailRow label="Operational Hours" value={site.operationalHours} />
          <DetailRow label="Structure"         value={site.structureType} last />
        </DetailSection>

        {/* SECURITY */}
        <DetailSection label="Security">
          <DetailRow label="Priority"             value={site.priority} />
          <DetailRow label="Threat Level"         value={site.threatLevel} />
          <DetailRow label="Air Defence Coverage" value={site.airDefenceCoverage} />
          <DetailRow label="Protected Status"     value={site.protectedStatus} last />
        </DetailSection>

        {/* NOTES */}
        <DetailSection label="Notes">
          <DetailRow label="Analyst Notes" value={site.analystNotes} last />
        </DetailSection>
      </div>
    </div>
  );
}

/* =========================================================================
   MAIN PAGE
   ========================================================================= */
function priorityFamily(priority: string): BadgeColorFamily {
  switch (priority) {
    case "Critical": return "error";
    case "High":     return "warning";
    case "Medium":   return "info";
    default:         return "gray";
  }
}

const SITE_COLUMNS: EdgeColumn<Site>[] = [
  { id: "siteId", header: "Site ID", cell: (s) => <MonoCell id={s.siteId} /> },
  {
    id: "name", header: "Name",
    cell: (s) => <LeadAvatarCell name={s.name} secondary={s.alias} />,
  },
  {
    id: "category", header: "Category",
    filterable: true, filterAccessor: (s) => s.category,
    cell: (s) => <TextCell primary={s.category} />,
  },
  { id: "sector", header: "Sector", filterable: true, filterAccessor: (s) => s.sector, cell: (s) => <TextCell primary={s.sector} /> },
  {
    id: "priority", header: "Priority",
    filterable: true, filterAccessor: (s) => s.priority,
    cell: (s) => <BadgeListCell items={[{ label: s.priority, family: priorityFamily(s.priority), dot: true }]} />,
  },
];

export function SitesCataloguePage() {
  const [list,        setList]        = useState<Site[]>(() => [...sitesSeed]);
  const [search,      setSearch]      = useState("");
  const [selected,    setSelected]    = useState<Site | null>(null);
  const [panelExpanded, setPanelExpanded] = useState(false);
  const [creating,    setCreating]    = useState(false);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return list.filter((s) => {
      return !q ||
        [s.name, s.alias, s.category, s.areaName, s.jurisdiction]
          .some((f) => f.toLowerCase().includes(q));
    });
  }, [list, search]);

  const nextNumber = useMemo(() => {
    const max = list.reduce((m, s) => {
      const n = parseInt(s.siteId.replace(/[^0-9]/g, ""), 10);
      return Number.isFinite(n) && n > m ? n : m;
    }, 0);
    return max + 1;
  }, [list]);

  function handleRowClick(site: Site) {
    if (creating) return;
    setSelected((prev) => (prev?.id === site.id ? null : site));
    setPanelExpanded(false);
  }

  function openCreate() {
    setSelected(null);
    setCreating(true);
  }

  function handleCreate(site: Site) {
    setList((arr) => [site, ...arr]);
    setCreating(false);
    setSelected(site);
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
            Sites Catalogue
          </h1>
        </div>
        <p
          style={{
            fontSize: "var(--text-sm)", fontFamily: FG,
            color: "var(--muted-foreground)", margin: "0 0 var(--space-4)",
          }}
        >
          {list.length} sites registered. Browse strategic, civilian and infrastructure sites across the theatre.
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
              placeholder="Search sites…"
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
            {filtered.length} of {list.length} sites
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
            Add Site
          </button>
        </div>
      </div>

      {/* ── BODY: TABLE + PANEL ── */}
      <div className="flex flex-1 overflow-hidden">
        {/* TABLE */}
        <div style={{ flex: 1, overflowY: "auto", overflowX: "auto", padding: "var(--space-6) var(--space-7)" }}>
          <EdgeTable<Site>
            columns={SITE_COLUMNS}
            rows={filtered}
            rowKey={(s) => s.id}
            onRowClick={handleRowClick}
            selectedKey={selected?.id ?? null}
            emptyState="No sites match these filters."
          />
        </div>

        {/* CREATE PANEL — 50 vw  (priority over detail panel) */}
        {creating ? (
          <CreateSitePanel
            nextNumber={nextNumber}
            onClose={() => setCreating(false)}
            onCreate={handleCreate}
          />
        ) : selected && (
          <SiteDetailPanel
            site={selected}
            expanded={panelExpanded}
            onToggleExpand={() => setPanelExpanded((p) => !p)}
            onClose={() => { setSelected(null); setPanelExpanded(false); }}
          />
        )}
      </div>
    </div>
  );
}

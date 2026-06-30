import React, { useState } from "react";
import {
  Plus, ChevronRight, AlertTriangle,
} from "lucide-react";
import { fullCatalogue as assets, activeTheatre } from "../../data/mock-data";
import type { Asset, ReadinessStatus } from "../../data/mock-data";
import { useDrawer } from "../drawers/DrawerContext";
import { PageHeader, PrimaryCTAButton, SegmentedControl } from "../shared/PageHeader";
import { EdgeSelect } from "../shared/EdgeSelect";
import { TablePagination, usePagination } from "../shared/TablePagination";

const FG = "'Figtree', sans-serif";
const PAGE_SIZE = 15;

const TYPE_OPTIONS = [
  { label: "Threat Drones", value: "Drone" },
  { label: "Counter-Drone (C-UAS)", value: "Counter-Drone" },
  { label: "Defender Drones", value: "Defender" },
];

const READINESS_OPTIONS: ReadinessStatus[] = ["Inactive", "Patrolling", "Deploying", "Deployed", "Engaging"];

/* ---------- column definitions per tab ---------- */

interface ColumnDef {
  header: string;
  render: (a: Asset, onReadinessChange?: (id: string, val: ReadinessStatus) => void) => React.ReactNode;
}

const THREAT_COLUMNS: ColumnDef[] = [
  { header: "Asset ID", render: (a) => a.id },
  { header: "Model", render: (a) => a.model ?? a.name },
  { header: "Class", render: (a) => a.assetClass ?? "—" },
  { header: "Weight (kg)", render: (a) => a.weight ?? "—" },
  { header: "Max Speed (km/h)", render: (a) => a.maxSpeed ?? "—" },
  { header: "Endurance (min)", render: (a) => a.endurance ?? "—" },
  { header: "EM Vulnerability", render: (a) => a.emVulnerabilityCoeff != null ? a.emVulnerabilityCoeff.toFixed(2) : "—" },
];

const CUAS_COLUMNS: ColumnDef[] = [
  { header: "Asset ID",     render: (a) => a.id },
  { header: "System",       render: (a) => a.system ?? a.name },
  { header: "Manufacturer", render: (a) => a.manufacturer ?? "—" },
  { header: "Class",        render: (a) => a.assetClass ?? "—" },
  { header: "Deployment",   render: (a) => a.deployment ?? a.deploymentMode ?? "—" },
  { header: "Range (km)",   render: (a) => a.range != null ? a.range : "—" },
  { header: "Power (W)",    render: (a) => a.peakPower != null && a.peakPower > 0 ? a.peakPower.toLocaleString() : "—" },
  { header: "Method",       render: (a) => (a as any).engagementMethod ?? "—" },
  {
    header: "Readiness",
    render: (a, onReadinessChange) => (
      <ReadinessDropdown asset={a} onChange={onReadinessChange} />
    ),
  },
  { header: "AI Flag", render: (a) => a.atmosAiFlag ? (
    <div className="flex items-center" style={{ gap: 4 }} title={a.atmosAiFlag}>
      <AlertTriangle style={{ width: 14, height: 14, color: "var(--chart-amber)" }} />
      <span style={{ fontSize: "var(--text-2xs)", color: "var(--chart-amber)", fontWeight: 500, maxWidth: 120, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", display: "block" }}>{a.atmosAiFlag.split("—")[0]}</span>
    </div>
  ) : "—" },
];

const DEFENDER_COLUMNS: ColumnDef[] = [
  { header: "Asset ID", render: (a) => a.id },
  { header: "System", render: (a) => a.system ?? a.name },
  { header: "Type", render: (a) => a.assetClass ?? "—" },
  { header: "Range (km)", render: (a) => a.range != null ? a.range : "—" },
  { header: "Max Speed (km/h)", render: (a) => a.maxSpeed ?? "—" },
  { header: "Engagement Modes", render: (a) => a.engagementModes ?? "—" },
  { header: "Swarm Capable", render: (a) => a.swarmCapable != null ? (a.swarmCapable ? "Yes" : "No") : "—" },
  {
    header: "Readiness",
    render: (a, onReadinessChange) => (
      <ReadinessDropdown asset={a} onChange={onReadinessChange} />
    ),
  },
  { header: "Assigned Operator", render: (a) => a.assignedOperator ?? "—" },
  { header: "AI Flag", render: (a) => a.atmosAiFlag ? (
    <div className="flex items-center" style={{ gap: 4 }} title={a.atmosAiFlag}>
      <AlertTriangle style={{ width: 14, height: 14, color: "var(--chart-amber)" }} />
      <span style={{ fontSize: "var(--text-2xs)", color: "var(--chart-amber)", fontWeight: 500, maxWidth: 120, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", display: "block" }}>{a.atmosAiFlag.split("—")[0]}</span>
    </div>
  ) : "—" },
];

function getColumnsForTab(tab: string): ColumnDef[] {
  switch (tab) {
    case "Drone": return THREAT_COLUMNS;
    case "Counter-Drone": return CUAS_COLUMNS;
    case "Defender": return DEFENDER_COLUMNS;
    default: return THREAT_COLUMNS;
  }
}

/* ---------- inline readiness dropdown ---------- */

function ReadinessDropdown({
  asset,
  onChange,
}: {
  asset: Asset;
  onChange?: (id: string, val: ReadinessStatus) => void;
}) {
  return (
    <div onClick={(e) => e.stopPropagation()} style={{ display: "inline-flex" }}>
      <EdgeSelect
        value={asset.readiness}
        onChange={(v) => onChange?.(asset.id, v as ReadinessStatus)}
        options={READINESS_OPTIONS}
        height={28}
        width={160}
      />
    </div>
  );
}

/* ---------- main component ---------- */

export function CataloguePage() {
  const [filterType, setFilterType] = useState<string>("Drone");
  const [searchQuery, setSearchQuery] = useState("");
  const { openDrawer } = useDrawer();
  const [focusedIndex, setFocusedIndex] = useState<number>(-1);

  // Local readiness overrides so dropdown changes are reflected immediately
  const [readinessOverrides, setReadinessOverrides] = useState<Record<string, ReadinessStatus>>({});

  const handleReadinessChange = (id: string, val: ReadinessStatus) => {
    setReadinessOverrides((prev) => ({ ...prev, [id]: val }));
  };

  const filtered = assets
    .filter((a) => filterType === "all" || a.type === filterType)
    .filter((a) =>
      searchQuery === "" ||
      a.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.id.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .map((a) =>
      readinessOverrides[a.id]
        ? { ...a, readiness: readinessOverrides[a.id] }
        : a
    );

  const { currentPage, setCurrentPage, paginate } = usePagination(filtered.length, PAGE_SIZE);
  const paged = paginate(filtered);

  const columns = getColumnsForTab(filterType);

  const handleTableKeyDown = (e: React.KeyboardEvent) => {
    if (paged.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setFocusedIndex((prev) => Math.min(prev + 1, paged.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setFocusedIndex((prev) => Math.max(prev - 1, 0));
    } else if (e.key === "Enter" && focusedIndex >= 0 && focusedIndex < paged.length) {
      e.preventDefault();
      openDrawer("asset-detail", paged[focusedIndex].id);
    }
  };

  return (
    <div className="flex flex-col h-full" style={{ fontFamily: FG }}>
      <PageHeader
        breadcrumbs={[
          { label: "Catalogue", href: "/catalog" },
          { label: `Atmos — ${activeTheatre.theatre_name.split("—")[0].trim()}` },
        ]}
        title="Catalogue"
        subtitle={`${assets.length} assets registered. Browse threat drones, C-UAS assets, and defender drones across the operational theatre.`}
        showAvatar={false}
        rightActions={
          <div className="flex items-center" style={{ gap: "var(--space-2)" }}>
            <PrimaryCTAButton
              icon={<Plus style={{ width: "16px", height: "16px" }} />}
              label="Add Asset"
              onClick={() => openDrawer("catalogue-asset", undefined, "default")}
            />
          </div>
        }
        search={{
          value: searchQuery,
          onChange: (v) => setSearchQuery(v),
          placeholder: "Search assets...",
        }}
        filtersLeft={
          <div className="flex items-center" style={{ gap: "var(--space-3)" }}>
            <SegmentedControl
              options={TYPE_OPTIONS}
              value={filterType}
              onChange={(v) => {
                setFilterType(v);
                setFocusedIndex(-1);
                setCurrentPage(1);
              }}
            />
          </div>
        }
      />

      <div
        className="flex-1 overflow-y-auto"
        style={{ padding: "var(--space-5) var(--space-6)" }}
      >
        <div
          style={{
            border: "1px solid var(--border)",
            borderRadius: "var(--radius-card)",
            backgroundColor: "var(--card)",
            boxShadow: "var(--elevation-xs)",
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
            maxHeight: "calc(100vh - 300px)",
          }}
        >
          <div
            className="flex-1"
            style={{ overflowY: "auto", overflowX: "auto", minHeight: 0 }}
            tabIndex={0}
            onKeyDown={handleTableKeyDown}
          >
            <table
              style={{
                width: "100%",
                minWidth: 1000,
                borderCollapse: "separate", borderSpacing: 0,
                fontFamily: FG,
              }}
            >
              <thead
                style={{
                  position: "sticky",
                  top: 0,
                  zIndex: 2,
                  backgroundColor: "var(--secondary)",
                }}
              >
                <tr>
                  {columns.map((col, i) => (
                    <th
                      key={`${filterType}-${i}`}
                      style={{
                        textAlign: "left",
                        padding: "var(--space-3)",
                        fontSize: "var(--text-xs)",
                        fontWeight: "var(--font-weight-medium)" as any,
                        lineHeight: "16px",
                        color: "var(--muted-foreground)",
                        fontFamily: FG,
                        whiteSpace: "nowrap",
                        verticalAlign: "middle",
                        borderBottom: "1px solid var(--border)",
                      }}
                    >
                      {col.header}
                    </th>
                  ))}
                  {/* chevron column */}
                  <th
                    style={{
                      padding: "var(--space-3)",
                      width: 40,
                      borderBottom: "1px solid var(--border)",
                    }}
                  />
                </tr>
              </thead>

              <tbody>
                {paged.map((a, idx) => (
                  <tr
                    key={a.id}
                    onClick={() => openDrawer("asset-detail", a.id)}
                    style={{
                      cursor: "pointer",
                      backgroundColor: focusedIndex === idx ? "var(--secondary)" : "transparent",
                      borderLeft: focusedIndex === idx ? "3px solid var(--primary)" : "3px solid transparent",
                      transition: "background-color 150ms, border-left 150ms",
                    }}
                    onMouseEnter={(e) => {
                      if (focusedIndex !== idx) {
                        e.currentTarget.style.backgroundColor = "var(--secondary)";
                        e.currentTarget.style.borderLeft = "3px solid var(--primary)";
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (focusedIndex !== idx) {
                        e.currentTarget.style.backgroundColor = "transparent";
                        e.currentTarget.style.borderLeft = "3px solid transparent";
                      }
                    }}
                    onFocus={() => setFocusedIndex(idx)}
                  >
                    {columns.map((col, ci) => (
                      <td
                        key={`${filterType}-${ci}`}
                        style={ci === 0 ? nameCellStyle : cellStyle}
                      >
                        {col.render(a, handleReadinessChange)}
                      </td>
                    ))}
                    {/* Chevron */}
                    <td style={{ padding: "var(--space-3)", verticalAlign: "middle", textAlign: "left", borderBottom: "1px solid var(--border)" }}>
                      <ChevronRight style={{ width: 16, height: 16, color: "var(--muted-foreground)", flexShrink: 0 }} />
                    </td>
                  </tr>
                ))}

                {paged.length === 0 && (
                  <tr>
                    <td
                      colSpan={columns.length + 1}
                      style={{
                        padding: "var(--space-12) var(--space-6)",
                        textAlign: "center",
                        fontSize: "var(--text-sm)",
                        color: "var(--muted-foreground)",
                        fontFamily: FG,
                      }}
                    >
                      No assets match the current filter or search.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div
            style={{
              padding: "var(--space-2) var(--space-4)",
              borderTop: "1px solid var(--border)",
              backgroundColor: "var(--secondary)",
              flexShrink: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <span
              style={{
                fontSize: "var(--text-2xs)",
                color: "var(--muted-foreground)",
                fontFamily: FG,
              }}
            >
              {filtered.length} assets
            </span>
            <TablePagination currentPage={currentPage} totalItems={filtered.length} pageSize={PAGE_SIZE} onPageChange={setCurrentPage} />
          </div>
        </div>
      </div>
    </div>
  );
}

const cellStyle: React.CSSProperties = {
  padding: "var(--space-3)",
  fontSize: "var(--text-xs)",
  lineHeight: "20px",
  color: "var(--muted-foreground)",
  fontFamily: "'Figtree', sans-serif",
  verticalAlign: "middle",
  textAlign: "left",
  whiteSpace: "nowrap",
  borderBottom: "1px solid var(--border)",
};

const nameCellStyle: React.CSSProperties = {
  padding: "var(--space-3)",
  fontSize: "var(--text-xs)",
  fontWeight: "var(--font-weight-medium)" as any,
  lineHeight: "20px",
  color: "var(--foreground)",
  fontFamily: "'Figtree', sans-serif",
  whiteSpace: "nowrap",
  verticalAlign: "middle",
  textAlign: "left",
  borderBottom: "1px solid var(--border)",
};

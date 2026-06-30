import React, { useState } from "react";
import { useSearchParams } from "react-router";
import {
  Download, Calendar, Plus,
} from "lucide-react";
import {
  missions,
  activeTheatre,
} from "../../data/mock-data";
import { useDrawer } from "../drawers/DrawerContext";
import { PageHeader, SegmentedControl, OutlineActionButton, PrimaryCTAButton } from "../shared/PageHeader";
import { statusToColor } from "../shared/StatusBadge";
import type { BadgeColorFamily } from "../shared/StatusBadge";
import { usePagination } from "../shared/TablePagination";
import { EdgeTable, TextCell, MonoCell, BadgeListCell, type EdgeColumn } from "../shared/EdgeTable";

type Mission = typeof missions[0];

const FG = "'Figtree', sans-serif";
const PAGE_SIZE = 15;

const STATUS_OPTIONS = [
  { label: "All", value: "all" },
  { label: "Active", value: "Active" },
  { label: "Approved", value: "Approved" },
  { label: "Completed", value: "Completed" },
  { label: "Aborted", value: "Aborted" },
  { label: "Escaped", value: "Escaped" },
];

/** Map PRD state to badge color */
function stateToColor(status: string): BadgeColorFamily {
  switch (status) {
    case "Active":
      return "success";
    case "Approved":
      return "info";
    case "Completed":
      return "gray";
    case "Aborted":
      return "error";
    case "Escaped":
      return "warning";
    default:
      return statusToColor(status);
  }
}

/** Format an ISO datetime string to a human-readable format */
function formatDateTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
    + " · "
    + d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false });
}

/** Mock CSV export — logs to console and shows an alert */
function handleExportCSV() {
  const header = "Mission ID,Type,Linked Threat ID,State,Priority,Engagement,Assignee,Assets,P(N),Operators,Start Time,Elapsed,Outcome";
  const rows = missions.map((m) =>
    [
      m.id,
      m.prdMissionType,
      m.linked_threat_id,
      m.status,
      m.priorityTier,
      m.engagementMode,
      m.assignee,
      m.assignedAssets?.length ?? 0,
      m.expected_neutralization_probability != null ? `${(m.expected_neutralization_probability * 100).toFixed(0)}%` : "—",
      m.operatorCount,
      m.prdStartTime,
      m.prdElapsedTime,
      m.outcome ?? "—",
    ].join(",")
  );
  const csv = [header, ...rows].join("\n");

  // Create a mock download
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", "missions_export.csv");
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function MissionsPage() {
  const [searchParams] = useSearchParams();
  const [filterStatus, setFilterStatus] = useState<string>(searchParams.get("status") || "all");
  const [searchQuery, setSearchQuery] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const { openDrawer } = useDrawer();
  const [focusedIndex, setFocusedIndex] = useState<number>(-1);

  const filtered = missions
    .filter((m) => filterStatus === "all" || m.status === filterStatus)
    .filter((m) =>
      searchQuery === "" ||
      m.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.linked_threat_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.prdMissionType.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .filter((m) => {
      if (!dateFrom && !dateTo) return true;
      const t = new Date(m.prdStartTime).getTime();
      if (dateFrom && t < new Date(dateFrom).getTime()) return false;
      if (dateTo && t > new Date(dateTo + "T23:59:59").getTime()) return false;
      return true;
    });

  const { currentPage, setCurrentPage, paginate, totalPages } = usePagination(filtered.length, PAGE_SIZE);
  const paged = paginate(filtered);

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
      openDrawer("mission-detail", paged[focusedIndex].id);
    }
  };

  return (
    <div className="flex flex-col h-full" style={{ fontFamily: FG }}>
      {/* ============================================================
          PAGE HEADER — filters live in header bar, outside the card
      ============================================================ */}
      <PageHeader
        breadcrumbs={[
          { label: "Missions", href: "/missions" },
          { label: `Atmos — ${activeTheatre.theatre_name.split("—")[0].trim()}` },
        ]}
        title="Missions"
        subtitle={`${missions.length} missions across all lifecycle stages. Track, approve and manage mission operations.`}
        showAvatar={false}
        search={{
          value: searchQuery,
          onChange: (v) => setSearchQuery(v),
          placeholder: "Search missions...",
        }}
        rightActions={
          <div className="flex items-center" style={{ gap: "var(--space-2)" }}>
            <OutlineActionButton
              icon={<Download style={{ width: 14, height: 14 }} />}
              label="Export CSV"
              onClick={handleExportCSV}
            />
            <PrimaryCTAButton
              icon={<Plus style={{ width: 14, height: 14 }} />}
              label="Create Mission"
              onClick={() => openDrawer("create-mission", undefined, "wide")}
            />
          </div>
        }
        filtersLeft={
          <div className="flex items-center" style={{ gap: "var(--space-3)" }}>
            <SegmentedControl
              options={STATUS_OPTIONS}
              value={filterStatus}
              onChange={setFilterStatus}
            />
            <div className="flex items-center" style={{ gap: "var(--space-1)", marginLeft: "var(--space-2)" }}>
              <Calendar style={{ width: 14, height: 14, color: "var(--muted-foreground)", flexShrink: 0 }} />
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                style={{
                  height: 32, padding: "0 var(--space-2)", fontSize: "var(--text-xs)", fontFamily: FG,
                  border: "1px solid var(--edge-gray-300)", borderRadius: "var(--radius-button)",
                  backgroundColor: "var(--card)", color: "var(--foreground)", outline: "none",
                }}
                title="From date"
              />
              <span style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", fontFamily: FG }}>–</span>
              <input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                style={{
                  height: 32, padding: "0 var(--space-2)", fontSize: "var(--text-xs)", fontFamily: FG,
                  border: "1px solid var(--edge-gray-300)", borderRadius: "var(--radius-button)",
                  backgroundColor: "var(--card)", color: "var(--foreground)", outline: "none",
                }}
                title="To date"
              />
            </div>
          </div>
        }
      />

      {/* ============================================================
          SCROLLABLE CONTENT AREA
      ============================================================ */}
      <div
        className="flex-1 overflow-y-auto"
        style={{
          padding: "var(--space-5) var(--space-6)",
        }}
        tabIndex={0}
        onKeyDown={handleTableKeyDown}
      >
        <EdgeTable<Mission>
          title="Missions"
          count={filtered.length}
          columns={MISSION_COLUMNS}
          rows={paged}
          rowKey={(m) => m.id}
          onRowClick={(m) => openDrawer("mission-detail", m.id)}
          selectedKey={focusedIndex >= 0 ? paged[focusedIndex]?.id ?? null : null}
          emptyState="No missions match the current filter or search."
          pagination={{
            page: currentPage,
            totalPages,
            onPrev: () => setCurrentPage(Math.max(1, currentPage - 1)),
            onNext: () => setCurrentPage(Math.min(totalPages, currentPage + 1)),
          }}
        />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Column definitions                                                 */
/* ------------------------------------------------------------------ */

const MISSION_COLUMNS: EdgeColumn<Mission>[] = [
  { id: "id", header: "Mission ID", cell: (m) => <MonoCell id={m.id} /> },
  { id: "type", header: "Type", filterable: true, filterAccessor: (m) => m.prdMissionType, cell: (m) => <TextCell primary={m.prdMissionType} /> },
  { id: "threat", header: "Linked Threat ID", cell: (m) => <MonoCell id={m.linked_threat_id} /> },
  { id: "state", header: "State", filterable: true, filterAccessor: (m) => m.status, cell: (m) => (
    <BadgeListCell items={[{ label: m.status, family: stateToColor(m.status), dot: true }]} />
  ) },
  { id: "priority", header: "Priority", filterable: true, filterAccessor: (m) => m.priorityTier, cell: (m) => <TextCell primary={m.priorityTier} /> },
  { id: "engagement", header: "Engagement", filterable: true, filterAccessor: (m) => m.engagementMode, cell: (m) => <TextCell primary={m.engagementMode} /> },
  { id: "assignee", header: "Assignee", cell: (m) => <TextCell primary={m.assignee} /> },
  { id: "assets", header: "Assets", align: "right", cell: (m) => (
    <span style={{ fontWeight: 500, color: "var(--foreground)" }}>{m.assignedAssets?.length ?? 0}</span>
  ) },
  { id: "pn", header: "P(N)", align: "right", cell: (m) => (
    m.expected_neutralization_probability != null ? (
      <span style={{ fontWeight: 600, color: m.expected_neutralization_probability >= 0.8 ? "var(--badge-success-text)" : m.expected_neutralization_probability >= 0.5 ? "var(--foreground)" : "var(--badge-error-text)" }}>
        {(m.expected_neutralization_probability * 100).toFixed(0)}%
      </span>
    ) : <TextCell primary="—" />
  ) },
  { id: "operators", header: "Operators", align: "right", cell: (m) => <TextCell primary={m.operatorCount} /> },
  { id: "start", header: "Start Time", cell: (m) => <TextCell primary={m.prdStartTime ? formatDateTime(m.prdStartTime) : "—"} /> },
  { id: "elapsed", header: "Elapsed", cell: (m) => <TextCell primary={m.prdElapsedTime} /> },
  { id: "outcome", header: "Outcome", filterable: true, filterAccessor: (m) => m.outcome ?? "—", cell: (m) => <TextCell primary={m.outcome ?? "—"} /> },
];

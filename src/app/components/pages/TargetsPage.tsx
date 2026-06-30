/**
 * TargetsPage — Army HQ Target List
 */

import React, { useState } from "react";
import { Plus } from "lucide-react";
import { useDrawer } from "../drawers/DrawerContext";
import { PageHeader, SegmentedControl, PrimaryCTAButton } from "../shared/PageHeader";
import { usePagination } from "../shared/TablePagination";
import { EdgeTable, TextCell, MonoCell, BadgeListCell, type EdgeColumn } from "../shared/EdgeTable";
import { type BadgeColorFamily } from "../shared/StatusBadge";

const FG = "'Figtree', sans-serif";
const PAGE_SIZE = 15;

/* ── Mock data ──────────────────────────────────────────────────────── */

export const TARGETS = [
  { id: "TGT-001", name: "Vehicle Convoy Alpha",       type: "Mobile Vehicle Column",    priority: "P1", status: "Confirmed",   threatLevel: "Critical", sector: "Sector Bravo",   timeSensitive: true,  confidence: 91, approvedBy: "BrigGen Sharma", effects: "Suppress / Disrupt", createdAt: "14:10:00Z" },
  { id: "TGT-002", name: "Communications Relay Station", type: "Fixed Infrastructure",   priority: "P2", status: "Under Review", threatLevel: "High",     sector: "Sector Delta",   timeSensitive: false, confidence: 78, approvedBy: null,             effects: "Destroy",            createdAt: "13:30:00Z" },
  { id: "TGT-003", name: "Forward Operating Position",  type: "Personnel / Field Position", priority: "P1", status: "Approved",  threatLevel: "Critical", sector: "Sector Alpha",   timeSensitive: true,  confidence: 95, approvedBy: "BrigGen Sharma", effects: "Neutralize",         createdAt: "14:40:00Z" },
  { id: "TGT-004", name: "Supply Depot Foxtrot",        type: "Fixed Infrastructure",    priority: "P2", status: "Approved",    threatLevel: "High",     sector: "Sector Charlie", timeSensitive: false, confidence: 84, approvedBy: "Col. Mehta",    effects: "Destroy",            createdAt: "12:55:00Z" },
  { id: "TGT-005", name: "Mobile Artillery Unit",       type: "Mobile Vehicle Column",   priority: "P1", status: "Engaged",     threatLevel: "Critical", sector: "Sector Bravo",   timeSensitive: true,  confidence: 97, approvedBy: "BrigGen Sharma", effects: "Neutralize",         createdAt: "15:02:00Z" },
  { id: "TGT-006", name: "Command & Control Node",      type: "Fixed Infrastructure",    priority: "P1", status: "Under Review", threatLevel: "Critical", sector: "Sector Echo",   timeSensitive: true,  confidence: 73, approvedBy: null,             effects: "Destroy / Disrupt",  createdAt: "11:45:00Z" },
  { id: "TGT-007", name: "Air Defence Battery",         type: "Fixed Infrastructure",    priority: "P2", status: "Confirmed",   threatLevel: "High",     sector: "Sector Alpha",   timeSensitive: false, confidence: 88, approvedBy: null,             effects: "Suppress",           createdAt: "10:30:00Z" },
  { id: "TGT-008", name: "River Crossing Point",        type: "Critical Infrastructure", priority: "P3", status: "Nominated",   threatLevel: "Medium",   sector: "Sector Delta",   timeSensitive: false, confidence: 61, approvedBy: null,             effects: "Interdict",          createdAt: "09:10:00Z" },
  { id: "TGT-009", name: "Electronic Warfare Site",     type: "Fixed Infrastructure",    priority: "P1", status: "Approved",    threatLevel: "Critical", sector: "Sector Foxtrot", timeSensitive: true,  confidence: 92, approvedBy: "BrigGen Sharma", effects: "Destroy",            createdAt: "15:18:00Z" },
  { id: "TGT-010", name: "Fuel Storage Complex",        type: "Fixed Infrastructure",    priority: "P2", status: "Neutralized", threatLevel: "High",     sector: "Sector Charlie", timeSensitive: false, confidence: 99, approvedBy: "Col. Mehta",    effects: "Destroy",            createdAt: "08:00:00Z" },
];

export type Target = typeof TARGETS[0];

/* ── Status sort order ──────────────────────────────────────────────── */

const STATUS_ORDER: Record<string, number> = {
  Engaged: 0, Approved: 1, Confirmed: 2, "Under Review": 3,
  Nominated: 4, Neutralized: 5, Cancelled: 6,
};

/* ── Status → badge family mapping ──────────────────────────────────── */

function targetStatusColor(s: string): BadgeColorFamily {
  switch (s) {
    case "Approved":     return "success";
    case "Engaged":      return "error";
    case "Confirmed":    return "warning";
    case "Under Review": return "indigo";
    default:             return "gray";
  }
}

/* ── Stat cards ─────────────────────────────────────────────────────── */

function StatCard({ label, value, sub }: { label: string; value: number; sub?: string }) {
  return (
    <div style={{
      flex: 1, padding: "16px 16px",
      border: "1px solid var(--border)", borderRadius: "var(--radius-card)",
      backgroundColor: "var(--card)", boxShadow: "var(--elevation-card)",
    }}>
      <div style={{ fontSize: 28, fontWeight: 800, color: "var(--foreground)", fontFamily: FG, lineHeight: "32px", letterSpacing: "-0.02em" }}>
        {value}
      </div>
      <div style={{ fontSize: 12, fontWeight: 500, color: "var(--muted-foreground)", fontFamily: FG, marginTop: 4 }}>
        {label}
      </div>
      {sub && (
        <div style={{ fontSize: 12, color: "var(--muted-foreground)", fontFamily: FG, marginTop: 4, opacity: 0.65 }}>
          {sub}
        </div>
      )}
    </div>
  );
}

/* ── Filter options ─────────────────────────────────────────────────── */

const STATUS_OPTIONS = [
  { label: "All",          value: "all" },
  { label: "Approved",     value: "Approved" },
  { label: "Confirmed",    value: "Confirmed" },
  { label: "Engaged",      value: "Engaged" },
  { label: "Under Review", value: "Under Review" },
];

/* ── Page ───────────────────────────────────────────────────────────── */

export function TargetsPage() {
  const { openDrawer } = useDrawer();
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchQuery, setSearchQuery]   = useState("");
  const [focusedIndex, setFocusedIndex] = useState(-1);

  const filtered = TARGETS
    .filter((t) => statusFilter === "all" || t.status === statusFilter)
    .filter((t) =>
      searchQuery === "" ||
      t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.sector.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .sort((a, b) => {
      const pa = a.priority === "P1" ? 0 : a.priority === "P2" ? 1 : 2;
      const pb = b.priority === "P1" ? 0 : b.priority === "P2" ? 1 : 2;
      return pa - pb || (STATUS_ORDER[a.status] ?? 9) - (STATUS_ORDER[b.status] ?? 9);
    });

  const { currentPage, setCurrentPage, paginate, totalPages } = usePagination(filtered.length, PAGE_SIZE);
  const paged = paginate(filtered);

  const counts = {
    total:       TARGETS.length,
    approved:    TARGETS.filter((t) => t.status === "Approved").length,
    p1:          TARGETS.filter((t) => t.priority === "P1").length,
    engaged:     TARGETS.filter((t) => t.status === "Engaged").length,
    neutralized: TARGETS.filter((t) => t.status === "Neutralized").length,
    pending:     TARGETS.filter((t) => t.approvedBy === null).length,
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!paged.length) return;
    if (e.key === "ArrowDown") { e.preventDefault(); setFocusedIndex((i) => Math.min(i + 1, paged.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setFocusedIndex((i) => Math.max(i - 1, 0)); }
    else if (e.key === "Enter" && focusedIndex >= 0) {
      e.preventDefault();
      openDrawer("target-detail", paged[focusedIndex].id, "compact");
    }
  };

  return (
    <div className="flex flex-col h-full" style={{ fontFamily: FG }}>
      <PageHeader
        breadcrumbs={[{ label: "Targets", href: "/targets" }]}
        title="Target List"
        subtitle="Army HQ — nominated, confirmed, and approved targets across the operational theatre"
        showAvatar={false}
        rightActions={
          <PrimaryCTAButton
            icon={<Plus style={{ width: 16, height: 16 }} />}
            label="Add Target"
            onClick={() => openDrawer("create-target", undefined, "default")}
          />
        }
        search={{
          value: searchQuery,
          onChange: (v) => { setSearchQuery(v); setCurrentPage(1); },
          placeholder: "Search targets...",
        }}
        filtersLeft={
          <SegmentedControl
            options={STATUS_OPTIONS}
            value={statusFilter}
            onChange={(v) => { setStatusFilter(v); setFocusedIndex(-1); setCurrentPage(1); }}
          />
        }
      />

      {/* ── Stat cards ── */}
      <div style={{ padding: "0 var(--space-6) var(--space-4)", display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: "var(--space-3)" }}>
        <StatCard label="Total Targets"  value={counts.total}       sub="across all sectors" />
        <StatCard label="Approved"       value={counts.approved}    sub="cleared for engagement" />
        <StatCard label="P1 Priority"    value={counts.p1}          sub="immediate action" />
        <StatCard label="Engaged"        value={counts.engaged}     sub="currently active" />
        <StatCard label="Neutralized"    value={counts.neutralized} sub="effects achieved" />
        <StatCard label="Awaiting Auth." value={counts.pending}     sub="no approving authority" />
      </div>

      {/* ── Table ── */}
      <div style={{ flex: 1, overflowY: "auto", padding: "0 var(--space-6) var(--space-5)" }}
        tabIndex={0} onKeyDown={handleKeyDown}>
        <EdgeTable<Target>
          title="Targets"
          count={filtered.length}
          columns={TARGET_COLUMNS}
          rows={paged}
          rowKey={(t) => t.id}
          onRowClick={(t) => openDrawer("target-detail", t.id, "compact")}
          selectedKey={focusedIndex >= 0 ? paged[focusedIndex]?.id ?? null : null}
          emptyState="No targets match the current filter or search."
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

const TARGET_COLUMNS: EdgeColumn<Target>[] = [
  { id: "id", header: "Target ID", cell: (t) => <MonoCell id={t.id} /> },
  { id: "name", header: "Name", cell: (t) => <TextCell primary={t.name} secondary={t.type} /> },
  { id: "priority", header: "Priority", filterable: true, filterAccessor: (t) => t.priority, cell: (t) => (
    <span style={{ fontWeight: 700, fontSize: 12, color: "var(--foreground)" }}>{t.priority}</span>
  ) },
  { id: "status", header: "Status", filterable: true, filterAccessor: (t) => t.status, cell: (t) => (
    <BadgeListCell items={[{ label: t.status, family: targetStatusColor(t.status) }]} />
  ) },
  { id: "sector", header: "Sector", filterable: true, filterAccessor: (t) => t.sector, cell: (t) => <TextCell primary={t.sector} /> },
  { id: "confidence", header: "Confidence", cell: (t) => <TextCell primary={`${t.confidence}%`} /> },
  { id: "effects", header: "Effects", filterable: true, filterAccessor: (t) => t.effects, cell: (t) => <TextCell primary={t.effects} /> },
  { id: "authority", header: "Authority", cell: (t) => <TextCell primary={t.approvedBy ?? "—"} /> },
];

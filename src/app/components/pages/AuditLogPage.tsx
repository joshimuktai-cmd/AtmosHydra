/**
 * AuditLogPage — read-only view of the cross-product audit log.
 *
 * Surfaces actions captured under Atmos Web §15.1, Atmos Bridge §9.8, and
 * Atmos Eye §15.1. Reachable from Settings (and the sidebar for Pilot Admin
 * / Supervisor); read-only — no edits / no deletes per spec.
 */

import React, { useEffect, useMemo, useState } from "react";
import { Activity, Download } from "lucide-react";
import {
  getAuditEntries, subscribeAudit,
  type AuditEntry, type AuditCategory,
} from "../../data/audit-log";
import { useOperator } from "../operator/OperatorContext";
import {
  EdgeTable, TextCell, BadgeListCell,
  type EdgeColumn,
} from "../shared/EdgeTable";
import { type BadgeColorFamily } from "../shared/StatusBadge";

const FG = "'Figtree', sans-serif";

function fmtDateTime(input: number | string): string {
  const d = new Date(input);
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
    + " · "
    + d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
}

// Category → badge family. alert / key-rotation are error-semantic; success
// outcomes (aar/delivery) → success; lifecycle (task) → info; classification /
// recommendation → purple/indigo; data-edit categories → cyan; system → gray.
const CATEGORY_FAMILY: Record<AuditCategory, BadgeColorFamily> = {
  task: "info", aar: "success", alert: "error",
  classification: "purple", recommendation: "indigo",
  catalogue: "cyan", inventory: "cyan", sensor: "cyan", "vp-va": "cyan",
  transfer: "warning", scan: "warning", verification: "warning",
  duplicate: "warning", delivery: "success",
  report: "cyan", sync: "cyan", enrichment: "cyan",
  "key-rotation": "error", system: "gray",
};

export function AuditLogPage() {
  const { can } = useOperator();
  const canExport = can("audit.export");
  const [, force] = useState(0);
  useEffect(() => subscribeAudit(() => force((v) => v + 1)), []);

  const [query, setQuery]       = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const entries = getAuditEntries();
  const filtered = useMemo(() => entries.filter((e) => {
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      return (
        e.action.toLowerCase().includes(q) ||
        e.actorName.toLowerCase().includes(q) ||
        (e.subjectLabel?.toLowerCase().includes(q) ?? false) ||
        (e.subjectId?.toLowerCase().includes(q) ?? false) ||
        (e.details?.toLowerCase().includes(q) ?? false)
      );
    }
    return true;
  }), [entries, query]);

  const selectedEntry = selectedId
    ? filtered.find((e) => e.id === selectedId) ?? null
    : null;

  function exportCsv() {
    const header = ["timestamp", "product", "category", "action", "actor", "role", "subjectId", "subjectLabel", "details"];
    const rows = filtered.map((e) => [
      new Date(e.timestampMs).toISOString(),
      e.product, e.category, e.action,
      e.actorName, e.actorRole,
      e.subjectId ?? "", e.subjectLabel ?? "", e.details ?? "",
    ].map((s) => `"${String(s).replace(/"/g, '""')}"`).join(","));
    const blob = new Blob([[header.join(","), ...rows].join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `audit-log-${Date.now()}.csv`;
    document.body.appendChild(a); a.click(); a.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <div style={{
      padding: 20, height: "100%", overflow: "auto",
      backgroundColor: "var(--background)", fontFamily: FG,
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 4 }}>
        <Activity size={18} />
        <h2 style={{ fontSize: 20, fontWeight: 700, color: "var(--foreground)" }}>Audit log</h2>
        <span style={{ flex: 1 }} />
        {canExport && (
          <button onClick={exportCsv} style={{
            display: "inline-flex", alignItems: "center", gap: 8,
            padding: "8px 12px", borderRadius: 2,
            border: "1px solid var(--border)", backgroundColor: "var(--card)",
            color: "var(--foreground)", fontFamily: FG, fontSize: 12, fontWeight: 600, cursor: "pointer",
          }}><Download size={12} /> Export CSV</button>
        )}
      </div>
      <div style={{ fontSize: 12, color: "var(--muted-foreground)", marginBottom: 16, maxWidth: 720 }}>
        Cross-product action log capturing classification changes, recommendation generation, alerts,
        task lifecycle, AAR submissions, catalogue / inventory / sensor / VP-VA edits, bridge transfers,
        scan / verification / duplicate / delivery outcomes, and Eye sighting reports.
        Read-only · {filtered.length} entries.
      </div>

      {/* Table */}
      <EdgeTable<AuditEntry>
        title="Audit log"
        count={filtered.length}
        search={{
          value: query,
          onChange: setQuery,
          placeholder: "Filter by action, actor, subject…",
        }}
        columns={AUDIT_COLUMNS}
        rows={filtered}
        rowKey={(e) => e.id}
        onRowClick={(e) => setSelectedId((cur) => (cur === e.id ? null : e.id))}
        selectedKey={selectedId}
        emptyState="No audit entries match these filters."
      />

      {/* Selected-entry detail */}
      {selectedEntry && <AuditDetail entry={selectedEntry} />}
    </div>
  );
}

const AUDIT_COLUMNS: EdgeColumn<AuditEntry>[] = [
  {
    id: "time", header: "Time", width: 180,
    cell: (e) => <TextCell primary={fmtDateTime(e.timestampMs)} />,
  },
  {
    id: "product", header: "Product", width: 140,
    filterable: true, filterAccessor: (e) => e.product,
    cell: (e) => <TextCell primary={e.product} />,
  },
  {
    id: "category", header: "Category", width: 150,
    filterable: true, filterAccessor: (e) => e.category,
    cell: (e) => <BadgeListCell items={[{ label: e.category, family: CATEGORY_FAMILY[e.category] ?? "gray" }]} />,
  },
  {
    id: "action", header: "Action / subject",
    cell: (e) => <TextCell primary={e.action} secondary={e.subjectLabel ?? undefined} />,
  },
  {
    id: "actor", header: "Actor", width: 220,
    cell: (e) => <TextCell primary={e.actorName} secondary={e.actorRole} />,
  },
];

function AuditDetail({ entry }: { entry: AuditEntry }) {
  return (
    <div style={{
      marginTop: 12, padding: "16px 16px",
      backgroundColor: "var(--secondary)",
      border: "1px solid var(--border)", borderRadius: "var(--radius-card)",
      fontFamily: FG, fontSize: 12, color: "var(--foreground)",
      display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16,
    }}>
      <KV k="Entry ID" v={entry.id} />
      <KV k="Subject" v={entry.subjectId ?? "—"} />
      <KV k="Actor ID" v={entry.actorId} />
      {entry.details && (
        <div style={{ gridColumn: "1 / -1" }}>
          <KV k="Details" v={entry.details} />
        </div>
      )}
      {entry.before && (
        <div style={{ gridColumn: "1 / -1" }}>
          <KV k="Before" v={JSON.stringify(entry.before)} />
        </div>
      )}
      {entry.after && (
        <div style={{ gridColumn: "1 / -1" }}>
          <KV k="After" v={JSON.stringify(entry.after)} />
        </div>
      )}
    </div>
  );
}

function KV({ k, v }: { k: string; v: string }) {
  return (
    <div style={{ display: "flex", gap: 8 }}>
      <span style={{ width: 70, fontSize: 12, color: "var(--muted-foreground)", fontWeight: 600, letterSpacing: 0.3, textTransform: "uppercase" }}>{k}</span>
      <span style={{ flex: 1, fontSize: 12, color: "var(--foreground)", fontWeight: 500, wordBreak: "break-word" }}>{v}</span>
    </div>
  );
}

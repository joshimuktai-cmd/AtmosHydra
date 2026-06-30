/**
 * After Action Reports — auditable record of every C-UAS engagement.
 *
 * Reads from the same directive store the operator screens write to.
 * Shows Complete + Aborted directives only (active engagements live in
 * the Engagement Directives panel).
 */

import React, { useEffect, useMemo, useState } from "react";
import {
  Archive, CheckCircle2, Clock, Shield, Plane,
  Download, Filter,
} from "lucide-react";
import {
  getDirectives, subscribeDirectives,
  type EngagementDirective,
} from "../../data/engagement";
import { cuasInventory } from "../../data/edge-atmos-pilot";
import {
  EdgeTable, TextCell, MonoCell, BadgeListCell,
  type EdgeColumn,
} from "../shared/EdgeTable";
import { type BadgeColorFamily } from "../shared/StatusBadge";

const FG = "'Figtree', sans-serif";

type Outcome = NonNullable<EngagementDirective["outcome"]>;

const OUTCOME_COLOR: Record<Outcome, string> = {
  Neutralised: "#10b981",
  Escaped:     "#f97316",
  Lost:        "#64748b",
  Aborted:     "#dc2626",
};

const OUTCOME_FAMILY: Record<Outcome, BadgeColorFamily> = {
  Neutralised: "success",
  Escaped:     "warning",
  Lost:        "gray",
  Aborted:     "error",
};

type OutcomeFilter = "All" | "Neutralised" | "Escaped" | "Lost" | "Aborted";

export function AfterActionReportsPage() {
  const [, force] = useState(0);
  useEffect(() => subscribeDirectives(() => force((v) => v + 1)), []);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<OutcomeFilter>("All");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const reports = useMemo(() =>
    getDirectives()
      .filter((d) => d.state === "Completed" || d.state === "Aborted" || d.state === "AARPending")
      .sort((a, b) => (b.completedAtMs ?? 0) - (a.completedAtMs ?? 0)),
  []);

  const filtered = reports.filter((r) => {
    if (filter !== "All" && r.outcome !== filter) return false;
    if (!search) return true;
    const q = search.toLowerCase();
    return r.id.toLowerCase().includes(q)
      || r.snapshot.threatUasType.toLowerCase().includes(q)
      || r.snapshot.targetName.toLowerCase().includes(q);
  });

  const selectedReport = selectedId
    ? filtered.find((r) => r.id === selectedId) ?? null
    : null;

  const counts = useMemo(() => ({
    All:         reports.length,
    Neutralised: reports.filter((r) => r.outcome === "Neutralised").length,
    Escaped:     reports.filter((r) => r.outcome === "Escaped").length,
    Lost:        reports.filter((r) => r.outcome === "Lost").length,
    Aborted:     reports.filter((r) => r.outcome === "Aborted").length,
  }), [reports]);

  return (
    <div style={{
      flex: 1, overflow: "auto",
      backgroundColor: "var(--background)",
      fontFamily: FG, color: "var(--foreground)",
      padding: "20px 24px",
    }}>
      <div style={{ maxWidth: 1110, margin: "0 auto" }}>
        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 8,
            backgroundColor: "#0f172a08",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <Archive size={18} color="#0f172a" />
          </div>
          <div style={{ flex: 1 }}>
            <h1 style={{
              fontSize: 20, fontWeight: 700, color: "var(--foreground)",
              margin: 0, fontFamily: FG,
            }}>After Action Reports</h1>
            <p style={{
              fontSize: 12, color: "var(--muted-foreground)", margin: 0,
              marginTop: 4, fontFamily: FG,
            }}>
              Auditable record of every C-UAS engagement
            </p>
          </div>
        </div>

        {/* Stats strip */}
        <div style={{
          display: "grid", gridTemplateColumns: "repeat(5, 1fr)",
          gap: 8, marginBottom: 16,
        }}>
          {(["All", "Neutralised", "Escaped", "Lost", "Aborted"] as OutcomeFilter[]).map((k) => {
            const isAll = k === "All";
            const color = isAll ? "#0f172a" : OUTCOME_COLOR[k as NonNullable<EngagementDirective["outcome"]>];
            const active = filter === k;
            return (
              <button key={k}
                onClick={() => setFilter(k)}
                style={{
                  padding: "12px 12px",
                  border: `1px solid ${active ? color : "var(--border)"}`,
                  backgroundColor: active ? `${color}10` : "var(--card)",
                  borderRadius: 6, cursor: "pointer",
                  fontFamily: FG, textAlign: "left",
                  display: "flex", flexDirection: "column", gap: 4,
                }}>
                <span style={{
                  fontSize: 12, fontWeight: 700, letterSpacing: 0.4,
                  textTransform: "uppercase",
                  color: active ? color : "var(--muted-foreground)",
                }}>{k}</span>
                <span style={{
                  fontSize: 24, fontWeight: 800,
                  color: active ? color : "var(--foreground)",
                  fontVariantNumeric: "tabular-nums",
                }}>{counts[k]}</span>
              </button>
            );
          })}
        </div>

        {/* Reports table */}
        <EdgeTable<EngagementDirective>
          title="After Action Reports"
          count={filtered.length}
          search={{
            value: search,
            onChange: setSearch,
            placeholder: "Search by report ID, threat type, or target…",
          }}
          headerActions={
            filter !== "All" ? (
              <span style={{
                padding: "4px 8px", borderRadius: "var(--radius-tag)",
                backgroundColor: "var(--secondary)",
                border: "1px solid var(--border)",
                fontSize: 12, fontWeight: 600, color: "var(--foreground)",
                display: "inline-flex", alignItems: "center", gap: 4, fontFamily: FG,
              }}>
                <Filter size={10} /> {filter}
                <button onClick={() => setFilter("All")} style={{
                  border: "none", background: "transparent", cursor: "pointer",
                  color: "var(--muted-foreground)", padding: 0,
                }}>×</button>
              </span>
            ) : undefined
          }
          columns={AAR_COLUMNS}
          rows={filtered}
          rowKey={(r) => r.id}
          onRowClick={(r) => setSelectedId((cur) => (cur === r.id ? null : r.id))}
          selectedKey={selectedId}
          emptyState="No engagement records match."
        />

        {/* Selected report detail */}
        {selectedReport && (
          <div style={{ marginTop: 12 }}>
            <ReportDetail
              r={selectedReport}
              color={OUTCOME_COLOR[outcomeOf(selectedReport)]}
              cuasName={cuasInventory.find((c) => c.id === selectedReport.assignedCuasId)?.name ?? "—"}
            />
          </div>
        )}
      </div>
    </div>
  );
}

/* ────────────────────── columns + detail ────────────────────── */

function outcomeOf(r: EngagementDirective): Outcome {
  return r.outcome ?? (r.state === "Aborted" ? "Aborted" : "Neutralised");
}

function durationLabel(r: EngagementDirective): string {
  const durSec = Math.max(0, Math.round(((r.completedAtMs ?? 0) - r.createdAtMs) / 1000));
  return `${Math.floor(durSec / 60)}m ${(durSec % 60).toString().padStart(2, "0")}s`;
}

const AAR_COLUMNS: EdgeColumn<EngagementDirective>[] = [
  {
    id: "report", header: "Report", width: 200,
    sortable: true, sortAccessor: (r) => r.id.toLowerCase(),
    cell: (r) => (
      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        <MonoCell id={r.id} />
        <BadgeListCell items={[{ label: outcomeOf(r), family: OUTCOME_FAMILY[outcomeOf(r)] }]} />
      </div>
    ),
  },
  {
    id: "engagement", header: "Threat → Target",
    cell: (r) => (
      <TextCell
        primary={
          <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
            <Plane size={11} style={{ verticalAlign: "-1px" }} />
            {r.snapshot.threatUasType} → {r.snapshot.targetName}
          </span>
        }
      />
    ),
  },
  {
    id: "cuas", header: "C-UAS", width: 160,
    filterable: true, filterAccessor: (r) => cuasInventory.find((c) => c.id === r.assignedCuasId)?.name.split(" · ")[0] ?? "—",
    cell: (r) => (
      <TextCell
        primary={cuasInventory.find((c) => c.id === r.assignedCuasId)?.name.split(" · ")[0] ?? "—"}
      />
    ),
  },
  {
    id: "method", header: "Method", width: 140,
    filterable: true, filterAccessor: (r) => r.method,
    cell: (r) => <TextCell primary={r.method} />,
  },
  {
    id: "duration", header: "Duration", width: 110,
    cell: (r) => <TextCell primary={durationLabel(r)} />,
  },
  {
    id: "completed", header: "Completed", width: 160,
    sortable: true, sortAccessor: (r) => r.completedAtMs ?? 0,
    cell: (r) => <TextCell primary={new Date(r.completedAtMs ?? 0).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
      + " · "
      + new Date(r.completedAtMs ?? 0).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })} />,
  },
];

function ReportDetail({ r, color, cuasName }: {
  r: EngagementDirective; color: string; cuasName: string;
}) {
  const ts = (ms?: number) => ms == null ? "—" : new Date(ms).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
    + " · "
    + new Date(ms).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit" });

  return (
    <div style={{
      padding: "16px 16px 20px 64px",
      backgroundColor: "var(--secondary)",
      borderTop: "1px solid var(--border)",
      display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16,
      fontFamily: FG,
    }}>
      {/* Threat section */}
      <div>
        <SectionHeader label="Threat" />
        <KV k="Track ID"        v={r.threatTrackId} />
        <KV k="UAS type"        v={r.snapshot.threatUasType} />
        <KV k="Altitude"        v={`${r.snapshot.threatAltM} m AGL`} />
        <KV k="Heading"         v={`${r.snapshot.threatHeadingDeg}°`} />
        <KV k="Speed"           v={`${r.snapshot.threatSpeedKmh} km/h`} />
        <KV k="Initial distance" v={`${r.snapshot.distanceKm.toFixed(1)} km`} />
        <KV k="Bearing to CUAS" v={`${r.snapshot.bearingDeg}°`} />
      </div>

      {/* Engagement section */}
      <div>
        <SectionHeader label="Engagement" />
        <KV k="C-UAS asset"     v={cuasName} />
        <KV k="Recommended"     v={r.recommendedCuasId === r.assignedCuasId ? "Top choice" : "Alternate"} />
        <KV k="Method"          v={r.method} />
        <KV k="Rules of engagement" v={r.weaponMode} />
        <KV k="Protected"       v={r.snapshot.targetName} />
        <KV k="Outcome"         v={r.outcome ?? "—"} highlight={color} />
      </div>

      {/* Timeline */}
      <div style={{ gridColumn: "1 / -1" }}>
        <SectionHeader label="Timeline" />
        <div style={{
          display: "grid", gridTemplateColumns: "repeat(4, 1fr)",
          gap: 8,
          padding: "12px 12px",
          backgroundColor: "var(--card)",
          border: "1px solid var(--border)",
          borderRadius: 4,
        }}>
          <Timestamp label="Dispatched"        ms={r.createdAtMs}    icon={<Shield size={11} />} />
          <Timestamp label="Acknowledged"      ms={r.ackAtMs}        icon={<CheckCircle2 size={11} />} />
          <Timestamp label="Engagement begins" ms={r.engagedAtMs}    icon={<Clock size={11} />} />
          <Timestamp label="Complete"          ms={r.completedAtMs}  icon={<Archive size={11} />} highlight={color} />
        </div>
      </div>

      {/* Operator notes */}
      {r.notes && (
        <div style={{ gridColumn: "1 / -1" }}>
          <SectionHeader label="Operator notes" />
          <div style={{
            padding: "12px 12px",
            backgroundColor: "var(--card)",
            border: "1px solid var(--border)",
            borderRadius: 4,
            fontSize: 12, color: "var(--foreground)",
            fontFamily: FG, lineHeight: 1.55, fontStyle: "italic",
          }}>
            {r.notes}
          </div>
        </div>
      )}

      {/* Footer actions */}
      <div style={{ gridColumn: "1 / -1", display: "flex", gap: 8 }}>
        <button style={{
          padding: "8px 16px",
          border: "1px solid var(--border)",
          backgroundColor: "var(--card)",
          color: "var(--foreground)",
          borderRadius: 4,
          fontFamily: FG, fontSize: 12, fontWeight: 600,
          cursor: "pointer",
          display: "inline-flex", alignItems: "center", gap: 4,
        }}>
          <Download size={11} /> Export PDF
        </button>
        <span style={{
          marginLeft: "auto", fontSize: 12, color: "var(--muted-foreground)",
          fontFamily: FG, display: "inline-flex", alignItems: "center", gap: 4,
          alignSelf: "center",
        }}>
          <Archive size={10} /> Record ID {r.id} · immutable audit log entry
        </span>
      </div>
    </div>
  );
}

function SectionHeader({ label }: { label: string }) {
  return (
    <div style={{
      fontSize: 12, fontWeight: 700, color: "var(--muted-foreground)",
      textTransform: "uppercase", letterSpacing: 0.5,
      marginBottom: 8, fontFamily: FG,
    }}>
      {label}
    </div>
  );
}

function KV({ k, v, highlight }: { k: string; v: string; highlight?: string }) {
  return (
    <div style={{
      display: "flex", padding: "4px 0",
      borderBottom: "1px solid var(--border)",
      fontSize: 12, fontFamily: FG,
    }}>
      <span style={{ flex: 1, color: "var(--muted-foreground)" }}>{k}</span>
      <span style={{
        flex: 1, fontWeight: 600, textAlign: "right",
        color: highlight ?? "var(--foreground)",
        fontVariantNumeric: "tabular-nums",
      }}>
        {v}
      </span>
    </div>
  );
}

function Timestamp({ label, ms, icon, highlight }: {
  label: string; ms?: number; icon?: React.ReactNode; highlight?: string;
}) {
  const text = ms == null
    ? "—"
    : new Date(ms).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
        + " · "
        + new Date(ms).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  return (
    <div style={{ minWidth: 0 }}>
      <div style={{
        fontSize: 12, fontWeight: 700, color: "var(--muted-foreground)",
        textTransform: "uppercase", letterSpacing: 0.3,
        display: "flex", alignItems: "center", gap: 4,
      }}>
        {icon}{label}
      </div>
      <div style={{
        fontSize: 12, fontWeight: 600,
        color: highlight ?? "var(--foreground)",
        fontFamily: FG,
        fontVariantNumeric: "tabular-nums",
        marginTop: 4,
      }}>
        {text}
      </div>
    </div>
  );
}

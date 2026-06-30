import React, { useState, useMemo } from "react";
import { Download, BarChart3, Layers, Flag, Clock, CheckCircle } from "lucide-react";
import { aarList, activeTheatre } from "../../data/mock-data";
import { useDrawer } from "../drawers/DrawerContext";
import { PageHeader, SegmentedControl, PrimaryCTAButton } from "../shared/PageHeader";
import { TablePagination, usePagination } from "../shared/TablePagination";

const FG = "'Figtree', sans-serif";
const PAGE_SIZE = 15;

const OUTCOME_OPTIONS = [
  { label: "All", value: "all" },
  { label: "Success", value: "Success" },
  { label: "Partial", value: "Partial" },
  { label: "Failure", value: "Failure" },
  { label: "Aborted", value: "Aborted" },
];

const PHASE_OPTIONS = [
  { label: "All Phases", value: "all" },
  { label: "Phase 1", value: "Phase 1" },
  { label: "Phase 2", value: "Phase 2" },
];

const OPERATOR_TYPE_OPTIONS = [
  { label: "All Types", value: "all" },
  { label: "C-UAS", value: "C-UAS" },
  { label: "Drone", value: "Drone" },
];

function formatDuration(s: number): string {
  if (s === 0) return "—";
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return rem > 0 ? `${m}m ${rem}s` : `${m}m`;
}

function StatCard({ icon, label, value, sub }: { icon: React.ReactNode; label: string; value: string | number; sub?: string }) {
  return (
    <div style={{ flex: "1 1 0", padding: "var(--space-4)", border: "1px solid var(--border)", borderRadius: "var(--radius-card)", backgroundColor: "var(--card)", display: "flex", alignItems: "center", gap: "var(--space-3)", boxShadow: "var(--elevation-card)" }}>
      <div style={{ width: 36, height: 36, borderRadius: "var(--radius)", backgroundColor: "var(--secondary)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        {icon}
      </div>
      <div>
        <div style={{ fontSize: "var(--text-xl)", fontWeight: 700, color: "var(--foreground)", fontFamily: FG, lineHeight: 1.1 }}>{value}</div>
        <div style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", fontFamily: FG, marginTop: 4 }}>{label}</div>
        {sub && <div style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", fontFamily: FG, marginTop: 0, opacity: 0.7 }}>{sub}</div>}
      </div>
    </div>
  );
}

export function AfterActionPage() {
  const [filterOutcome, setFilterOutcome] = useState("all");
  const [filterPhase, setFilterPhase] = useState("all");
  const [filterOperatorType, setFilterOperatorType] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [focusedIndex, setFocusedIndex] = useState<number>(-1);
  const { openDrawer } = useDrawer();

  const filtered = aarList
    .filter((a) => filterOutcome === "all" || a.outcome === filterOutcome)
    .filter((a) => filterPhase === "all" || a.phase === filterPhase)
    .filter((a) => filterOperatorType === "all" || a.operator_type === filterOperatorType)
    .filter(
      (a) =>
        searchQuery === "" ||
        a.aar_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.task_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.mission_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.operator_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.threat_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.threat_classification.toLowerCase().includes(searchQuery.toLowerCase())
    );

  const stats = useMemo(() => {
    const total = aarList.length;
    const success = aarList.filter((a) => a.outcome === "Success").length;
    const phase1 = aarList.filter((a) => a.phase === "Phase 1").length;
    const phase2 = aarList.filter((a) => a.phase === "Phase 2").length;
    const flagged = aarList.filter((a) => a.elevate_flag).length;
    const durations = aarList.filter((a) => a.engagement_duration_s > 0);
    const avgDuration = durations.length > 0
      ? Math.round(durations.reduce((s, a) => s + a.engagement_duration_s, 0) / durations.length)
      : 0;
    const avgConf = Math.round((aarList.reduce((s, a) => s + a.confidence_at_engagement, 0) / total) * 100);
    return { total, successRate: Math.round((success / total) * 100), phase1, phase2, flagged, avgDuration, avgConf };
  }, []);

  const { currentPage, setCurrentPage, paginate, totalPages } = usePagination(filtered.length, PAGE_SIZE);
  const paged = paginate(filtered);

  const handleTableKeyDown = (e: React.KeyboardEvent) => {
    if (paged.length === 0) return;
    if (e.key === "ArrowDown") { e.preventDefault(); setFocusedIndex((p) => Math.min(p + 1, paged.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setFocusedIndex((p) => Math.max(p - 1, 0)); }
    else if (e.key === "Enter" && focusedIndex >= 0 && focusedIndex < paged.length) {
      e.preventDefault();
      openDrawer("aar-detail", paged[focusedIndex].aar_id);
    }
  };

  const iconSz: React.CSSProperties = { width: 16, height: 16, color: "var(--muted-foreground)" };

  return (
    <div className="flex flex-col h-full" style={{ fontFamily: FG }}>
      <PageHeader
        breadcrumbs={[
          { label: "Archive", href: "/after-action" },
          { label: `Atmos — ${activeTheatre.theatre_name.split("—")[0].trim()}` },
        ]}
        title="After Action Reviews"
        subtitle={`${aarList.length} AARs across all completed engagements.`}
        showAvatar={false}
        rightActions={
          <PrimaryCTAButton icon={<Download style={{ width: 16, height: 16 }} />} label="Export ZIP" onClick={() => {}} />
        }
        search={{
          value: searchQuery,
          onChange: (v) => { setSearchQuery(v); setCurrentPage(1); },
          placeholder: "Search AAR, Task, Threat ID...",
        }}
        filtersLeft={
          <div className="flex items-center" style={{ gap: "var(--space-3)" }}>
            <SegmentedControl options={PHASE_OPTIONS} value={filterPhase} onChange={(v) => { setFilterPhase(v); setCurrentPage(1); }} />
            <SegmentedControl options={OUTCOME_OPTIONS} value={filterOutcome} onChange={(v) => { setFilterOutcome(v); setCurrentPage(1); }} />
            <SegmentedControl options={OPERATOR_TYPE_OPTIONS} value={filterOperatorType} onChange={(v) => { setFilterOperatorType(v); setCurrentPage(1); }} />
          </div>
        }
      />

      <div className="flex-1 overflow-y-auto" style={{ padding: "var(--space-5) var(--space-6)" }}>
        {/* Stat cards */}
        <div style={{ display: "flex", gap: "var(--space-4)", marginBottom: "var(--space-5)" }}>
          <StatCard icon={<BarChart3 style={iconSz} />} label="Total AARs" value={stats.total} sub="All engagements logged" />
          <StatCard icon={<CheckCircle style={iconSz} />} label="Success Rate" value={`${stats.successRate}%`} sub={`${aarList.filter(a => a.outcome === "Success").length} of ${stats.total}`} />
          <StatCard icon={<Layers style={iconSz} />} label="Phase 1" value={stats.phase1} sub="Initial deployment" />
          <StatCard icon={<Layers style={iconSz} />} label="Phase 2" value={stats.phase2} sub="Extended ops" />
          <StatCard icon={<Flag style={iconSz} />} label="Elevate Flagged" value={stats.flagged} sub="Require senior review" />
          <StatCard icon={<Clock style={iconSz} />} label="Avg. Engagement" value={formatDuration(stats.avgDuration)} sub={`${stats.avgConf}% avg confidence`} />
        </div>

        {/* Table */}
        <div style={{ border: "1px solid var(--border)", borderRadius: "var(--radius-card)", backgroundColor: "var(--card)", overflow: "hidden", display: "flex", flexDirection: "column", boxShadow: "var(--elevation-card)" }}>
          <div className="flex-1" style={{ overflowY: "auto", overflowX: "auto", minHeight: 0 }} tabIndex={0} onKeyDown={handleTableKeyDown}>
            <table style={{ width: "100%", minWidth: 900, borderCollapse: "separate", borderSpacing: 0, fontFamily: FG }}>
              <thead style={{ position: "sticky", top: 0, zIndex: 2, backgroundColor: "var(--secondary)" }}>
                <tr>
                  {["AAR ID", "Task / Mission", "Phase", "Operator", "Threat", "Confidence", "EW Wave", "Zone", "Duration", "Outcome"].map((h, i) => (
                    <th key={i} style={thStyle}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {paged.map((aar, idx) => (
                  <tr
                    key={aar.aar_id}
                    style={{ cursor: "pointer", backgroundColor: focusedIndex === idx ? "var(--secondary)" : "transparent", transition: "background-color 150ms, border-left 150ms", borderLeft: focusedIndex === idx ? "3px solid var(--primary)" : "3px solid transparent" }}
                    onMouseEnter={(e) => { if (focusedIndex !== idx) { e.currentTarget.style.backgroundColor = "var(--secondary)"; e.currentTarget.style.borderLeft = "3px solid var(--primary)"; } }}
                    onMouseLeave={(e) => { if (focusedIndex !== idx) { e.currentTarget.style.backgroundColor = "transparent"; e.currentTarget.style.borderLeft = "3px solid transparent"; } }}
                    onClick={() => { setFocusedIndex(idx); openDrawer("aar-detail", aar.aar_id); }}
                  >
                    <td style={cellStyle}><span style={{ fontWeight: 600, color: "var(--foreground)" }}>{aar.aar_id}</span></td>
                    <td style={cellStyle}>
                      <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
                        <span style={{ color: "var(--foreground)", fontWeight: 500 }}>{aar.task_id}</span>
                        <span style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)" }}>{aar.mission_id}</span>
                      </div>
                    </td>
                    <td style={cellStyle}>{aar.phase}</td>
                    <td style={cellStyle}>
                      <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
                        <span style={{ color: "var(--foreground)", fontWeight: 500 }}>{aar.operator_name}</span>
                        <span style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)" }}>{aar.operator_type}</span>
                      </div>
                    </td>
                    <td style={cellStyle}>
                      <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
                        <span style={{ color: "var(--foreground)", fontWeight: 500 }}>{aar.threat_id}</span>
                        <span style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)" }}>{aar.threat_classification}</span>
                      </div>
                    </td>
                    <td style={cellStyle}>{Math.round(aar.confidence_at_engagement * 100)}%</td>
                    <td style={cellStyle}>
                      <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
                        <span style={{ color: "var(--foreground)", fontWeight: 500 }}>{aar.ew_wave_type}</span>
                        <span style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)" }}>{aar.frequency_band}</span>
                      </div>
                    </td>
                    <td style={cellStyle}>{aar.zone_at_engagement}</td>
                    <td style={cellStyle}><span style={{ fontWeight: 500, color: "var(--foreground)" }}>{formatDuration(aar.engagement_duration_s)}</span></td>
                    <td style={cellStyle}>
                      <span style={{ display: "inline-flex", padding: "4px 8px", borderRadius: 4, backgroundColor: "var(--secondary)", border: "1px solid var(--border)", fontSize: 12, fontFamily: FG, fontWeight: 700, color: "var(--foreground)" }}>
                        {aar.outcome}
                      </span>
                    </td>
                  </tr>
                ))}
                {paged.length === 0 && (
                  <tr>
                    <td colSpan={10} style={{ padding: "var(--space-12) var(--space-6)", textAlign: "center", color: "var(--muted-foreground)", fontFamily: FG, fontSize: "var(--text-sm)" }}>
                      No AARs match the current filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div style={{ padding: "var(--space-2) var(--space-4)", borderTop: "1px solid var(--border)", backgroundColor: "var(--secondary)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", fontFamily: FG }}>{filtered.length} after action reviews</span>
            <TablePagination currentPage={currentPage} totalItems={filtered.length} pageSize={PAGE_SIZE} onPageChange={setCurrentPage} totalPages={totalPages} />
          </div>
        </div>
      </div>
    </div>
  );
}

const thStyle: React.CSSProperties = {
  textAlign: "left",
  padding: "var(--space-3) var(--space-4)",
  fontSize: "var(--text-xs)",
  fontWeight: 600,
  color: "var(--muted-foreground)",
  fontFamily: "'Figtree', sans-serif",
  letterSpacing: "-0.01em",
  whiteSpace: "nowrap",
  borderBottom: "1px solid var(--border)",
};

const cellStyle: React.CSSProperties = {
  padding: "var(--space-3) var(--space-4)",
  fontSize: "var(--text-xs)",
  lineHeight: "20px",
  color: "var(--muted-foreground)",
  fontFamily: "'Figtree', sans-serif",
  verticalAlign: "middle",
  textAlign: "left",
  whiteSpace: "nowrap",
  borderBottom: "1px solid var(--border)",
};

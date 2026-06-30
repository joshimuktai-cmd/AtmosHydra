import React, { useState } from "react";
import {
  Search, Download, Brain, ChevronRight,
  Eye, GitBranch, AlertTriangle, Target, ListChecks, FileText, Bot, Archive,
  ArrowLeft, ArrowRight,
} from "lucide-react";
import { Input } from "../ui/input";
import {
  elevateReports, aarList, activeTheatre,
  allIntelObjects, threats, missions, observations, traces, operationalTasks,
} from "../../data/mock-data";
import { useDrawer } from "../drawers/DrawerContext";
import { SegmentedControl } from "../shared/PageHeader";
import { TablePagination, usePagination } from "../shared/TablePagination";

const FG = "'Figtree', sans-serif";
const PAGE_SIZE = 15;

type ReportView = "home" | "observations" | "traces" | "intel" | "threats" | "missions" | "tasks" | "aar" | "ai-reports";

/* ── Plain badge (no color) ── */
function PlainBadge({ label }: { label: string }) {
  return (
    <span style={{ display: "inline-flex", padding: "4px 8px", borderRadius: 4, backgroundColor: "var(--secondary)", border: "1px solid var(--border)", fontSize: 12, fontFamily: FG, fontWeight: 700, color: "var(--foreground)", whiteSpace: "nowrap" as const }}>
      {label}
    </span>
  );
}

/* ── Helpers ── */
function formatDateTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
    + " · "
    + d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false });
}
function formatDateTimeShort(iso: string): string {
  const d = new Date(iso);
  return `${d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })} · ${d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}`;
}
function lifecycleStateLabel(state: string): string {
  return state.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}
function taskStateLabel(state: string): string {
  switch (state) {
    case "PENDING_ACCEPTANCE": return "Pending";
    case "IN_PROGRESS": return "In Progress";
    default: return state.charAt(0) + state.slice(1).toLowerCase();
  }
}
function missionStateLabel(state: string): string {
  return state.charAt(0) + state.slice(1).toLowerCase();
}
function correlationStatusLabel(status: string): string {
  switch (status) {
    case "AWAITING_CORRELATION": return "Awaiting";
    case "ATTACHED_TO_THREAT": return "Attached";
    case "REJECTED_LOW_CONFIDENCE": return "Rejected";
    default: return status;
  }
}

/* ── Filter options ── */
const OUTCOME_OPTIONS = [
  { label: "All", value: "all" }, { label: "Success", value: "Success" },
  { label: "Partial", value: "Partial" }, { label: "Failure", value: "Failure" }, { label: "Aborted", value: "Aborted" },
];
const OPERATOR_TYPE_OPTIONS = [
  { label: "All Types", value: "all" }, { label: "C-UAS", value: "C-UAS" }, { label: "Drone", value: "Drone" },
];
const SEVERITY_OPTIONS = [
  { label: "All", value: "all" }, { label: "High", value: "High" }, { label: "Medium", value: "Medium" }, { label: "Low", value: "Low" },
];
const CORRELATION_STATUS_OPTIONS = [
  { label: "All", value: "all" }, { label: "Awaiting Correlation", value: "AWAITING_CORRELATION" },
  { label: "Attached to Threat", value: "ATTACHED_TO_THREAT" }, { label: "Rejected", value: "REJECTED_LOW_CONFIDENCE" },
];
const LIFECYCLE_STATE_OPTIONS = [
  { label: "All", value: "all" }, { label: "Detected", value: "DETECTED" }, { label: "Tracked", value: "TRACKED" },
  { label: "Classified", value: "CLASSIFIED" }, { label: "High Confidence Threat", value: "HIGH_CONFIDENCE_THREAT" },
  { label: "Under Engagement", value: "UNDER_ENGAGEMENT" }, { label: "Neutralized", value: "NEUTRALIZED" },
  { label: "Escaped", value: "ESCAPED" }, { label: "Lost", value: "LOST" }, { label: "Closed", value: "CLOSED" },
];
const OBS_STATE_OPTIONS = [
  { label: "All", value: "all" }, { label: "Created", value: "CREATED" }, { label: "Promoted", value: "PROMOTED" }, { label: "Spam", value: "SPAM" },
];
const TRACE_STATE_OPTIONS = [
  { label: "All", value: "all" }, { label: "Created", value: "CREATED" }, { label: "Tracking", value: "TRACKING" },
  { label: "Promoted", value: "PROMOTED" }, { label: "Dropped", value: "DROPPED" },
];
const TASK_STATE_OPTIONS = [
  { label: "All", value: "all" }, { label: "Pending", value: "PENDING_ACCEPTANCE" }, { label: "Dispatched", value: "DISPATCHED" },
  { label: "In Progress", value: "IN_PROGRESS" }, { label: "Completed", value: "COMPLETED" }, { label: "Expired", value: "EXPIRED" },
];
const MISSION_STATE_OPTIONS = [
  { label: "All", value: "all" }, { label: "Planned", value: "PLANNED" }, { label: "Queued", value: "QUEUED" },
  { label: "Dispatched", value: "DISPATCHED" }, { label: "Active", value: "ACTIVE" },
  { label: "Completed", value: "COMPLETED" }, { label: "Aborted", value: "ABORTED" },
];

/* ── List view header ── */
function ListViewHeader({ title, count, onBack }: { title: string; count: number; onBack: () => void }) {
  return (
    <div style={{ padding: "var(--space-4) var(--space-6) 0", borderBottom: "1px solid var(--border)" }}>
      <button
        onClick={onBack}
        style={{ display: "flex", alignItems: "center", gap: "var(--space-2)", background: "none", border: "none", fontFamily: FG, fontSize: "var(--text-sm)", color: "var(--muted-foreground)", padding: 0, marginBottom: "var(--space-3)", cursor: "pointer", transition: "color 150ms" }}
        onMouseEnter={e => { e.currentTarget.style.color = "var(--foreground)"; }}
        onMouseLeave={e => { e.currentTarget.style.color = "var(--muted-foreground)"; }}
      >
        <ArrowLeft style={{ width: 16, height: 16 }} />
        Back to Archive
      </button>
      <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)", paddingBottom: "var(--space-4)" }}>
        <h2 style={{ fontSize: "var(--text-lg)", fontWeight: 700, color: "var(--foreground)", letterSpacing: "-0.01em", margin: 0, fontFamily: FG }}>{title}</h2>
        <span style={{ fontSize: "var(--text-xs)", color: "var(--muted-foreground)", fontFamily: FG, backgroundColor: "var(--secondary)", padding: "4px 12px", borderRadius: 10, fontWeight: 500 }}>{count}</span>
      </div>
    </div>
  );
}

/* ── Search input ── */
function SearchInput({ placeholder, value, onChange }: { placeholder: string; value: string; onChange: (v: string) => void }) {
  return (
    <div style={{ position: "relative" }}>
      <Search style={{ position: "absolute", left: "var(--space-3)", top: "50%", transform: "translateY(-50%)", width: 16, height: 16, color: "var(--muted-foreground)", pointerEvents: "none" }} />
      <Input placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} style={{ paddingLeft: "var(--space-8)", height: 36, width: 280, borderRadius: "var(--radius-button)", fontFamily: FG, fontSize: "var(--text-sm)", border: "1px solid var(--edge-gray-300)" }} />
    </div>
  );
}

/* ── Table wrapper ── */
function TableCard({ minWidth, children, footer }: { minWidth: number; children: React.ReactNode; footer: React.ReactNode }) {
  return (
    <div style={{ border: "1px solid var(--border)", borderRadius: "var(--radius-card)", backgroundColor: "var(--card)", overflow: "hidden", display: "flex", flexDirection: "column", boxShadow: "var(--elevation-xs)", maxHeight: "calc(100vh - 340px)" }}>
      <div style={{ flex: 1, overflowY: "auto", overflowX: "auto", minHeight: 0 }}>
        <table style={{ width: "100%", minWidth, borderCollapse: "separate", borderSpacing: 0, fontFamily: FG }}>
          {children}
        </table>
      </div>
      <div style={{ padding: "var(--space-2) var(--space-4)", borderTop: "1px solid var(--border)", backgroundColor: "var(--secondary)", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        {footer}
      </div>
    </div>
  );
}

/* ── Row hover logic ── */
function tableRowProps(focused: boolean, onClick: () => void, onMouseEnter: () => void, onMouseLeave: () => void): React.HTMLAttributes<HTMLTableRowElement> {
  return {
    style: { cursor: "pointer", backgroundColor: focused ? "var(--secondary)" : "transparent", transition: "background-color 150ms, border-left 150ms", borderLeft: focused ? "3px solid var(--primary)" : "3px solid transparent" },
    onClick,
    onMouseEnter: (e) => { if (!focused) { e.currentTarget.style.backgroundColor = "var(--secondary)"; e.currentTarget.style.borderLeft = "3px solid var(--primary)"; } onMouseEnter(); },
    onMouseLeave: (e) => { if (!focused) { e.currentTarget.style.backgroundColor = "transparent"; e.currentTarget.style.borderLeft = "3px solid transparent"; } onMouseLeave(); },
  };
}

/* ================================================================== */
/*  MAIN COMPONENT                                                     */
/* ================================================================== */
export function ReportsPage() {
  const [activeView, setActiveView] = useState<ReportView>("home");

  const totalCount = aarList.length + elevateReports.length + allIntelObjects.length + threats.length
    + observations.length + traces.length + operationalTasks.length + missions.length;

  const REPORT_CARDS: { id: ReportView; title: string; description: string; count: number; gradient: string; icon: React.ReactNode }[] = [
    { id: "observations", title: "Observations", description: "Raw sensor inputs from RADAR, RF, OPTICAL, ACOUSTIC and SITREP sources across the detection grid.", count: observations.length, gradient: "linear-gradient(135deg, #1e3a5f 0%, #2563eb 50%, #3b82f6 100%)", icon: <Eye style={{ width: 28, height: 28, color: "white", opacity: 0.9 }} /> },
    { id: "traces", title: "Traces", description: "Correlated observation tracks promoted from raw sensor inputs into the tracking pipeline.", count: traces.length, gradient: "linear-gradient(135deg, #3b1d7a 0%, #7c3aed 50%, #8b5cf6 100%)", icon: <GitBranch style={{ width: 28, height: 28, color: "white", opacity: 0.9 }} /> },
    { id: "intel", title: "Intel", description: "Intelligence objects correlated from multiple traces — awaiting threat attachment or rejected.", count: allIntelObjects.length, gradient: "linear-gradient(135deg, #78350f 0%, #d97706 50%, #f59e0b 100%)", icon: <Brain style={{ width: 28, height: 28, color: "white", opacity: 0.9 }} /> },
    { id: "threats", title: "Threats", description: "Detected and tracked threats across all lifecycle states from detection to neutralization.", count: threats.length, gradient: "linear-gradient(135deg, #7f1d1d 0%, #dc2626 50%, #ef4444 100%)", icon: <AlertTriangle style={{ width: 28, height: 28, color: "white", opacity: 0.9 }} /> },
    { id: "missions", title: "Missions", description: "Strike and C-UAS missions from planning through dispatch, execution and completion.", count: missions.length, gradient: "linear-gradient(135deg, #064e3b 0%, #059669 50%, #10b981 100%)", icon: <Target style={{ width: 28, height: 28, color: "white", opacity: 0.9 }} /> },
    { id: "tasks", title: "Tasks", description: "Operational tasks assigned to operators — pending acceptance, in progress or completed.", count: operationalTasks.length, gradient: "linear-gradient(135deg, #164e63 0%, #0891b2 50%, #06b6d4 100%)", icon: <ListChecks style={{ width: 28, height: 28, color: "white", opacity: 0.9 }} /> },
    { id: "aar", title: "After Action Reviews", description: "Post-engagement analysis reports with outcomes, operator edits and AI-flagged learning signals.", count: aarList.length, gradient: "linear-gradient(135deg, #1e293b 0%, #475569 50%, #64748b 100%)", icon: <FileText style={{ width: 28, height: 28, color: "white", opacity: 0.9 }} /> },
    { id: "ai-reports", title: "AI Reports", description: "Atmos AI analysis reports and Elevate recommendations — accuracy trends, drift alerts and insights.", count: elevateReports.length, gradient: "linear-gradient(135deg, #7c2d12 0%, #c2410c 50%, #ea580c 100%)", icon: <Bot style={{ width: 28, height: 28, color: "white", opacity: 0.9 }} /> },
  ];

  if (activeView === "home") {
    return (
      <div className="flex flex-col h-full" style={{ fontFamily: FG }}>
        <div style={{ padding: "var(--space-6) var(--space-6) 0" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)", marginBottom: "var(--space-1)" }}>
            <Archive style={{ width: 16, height: 16, color: "var(--muted-foreground)" }} />
            <span style={{ fontSize: "var(--text-xs)", color: "var(--muted-foreground)" }}>Archive</span>
          </div>
          <h1 style={{ fontSize: "var(--text-2xl)", fontWeight: 700, color: "var(--foreground)", letterSpacing: "-0.02em", marginBottom: "var(--space-1)" }}>Archive</h1>
          <p style={{ fontSize: "var(--text-sm)", color: "var(--muted-foreground)", margin: 0 }}>{totalCount} records across all categories — {activeTheatre.theatre_name.split("—")[0].trim()}</p>
          <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)", marginTop: "var(--space-5)" }}>
            <div style={{ flex: 1, position: "relative" }}>
              <Search style={{ position: "absolute", left: 14, top: 11, width: 16, height: 16, color: "var(--muted-foreground)" }} />
              <input placeholder="Search archive..." style={{ width: "100%", height: 40, borderRadius: "var(--radius-card)", border: "1px solid var(--edge-gray-300)", backgroundColor: "var(--card)", paddingLeft: 40, paddingRight: "var(--space-4)", fontSize: "var(--text-sm)", fontFamily: FG, color: "var(--foreground)", outline: "none" }} />
            </div>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto" style={{ padding: "var(--space-5) var(--space-6)" }}>
          <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "var(--space-5)" }}>
            {REPORT_CARDS.map(card => (
              <button key={card.id} onClick={() => setActiveView(card.id)} className="cursor-pointer" style={{ fontFamily: FG, textAlign: "left", border: "1px solid var(--border)", borderRadius: 4, backgroundColor: "var(--card)", overflow: "hidden", boxShadow: "var(--elevation-card)", transition: "transform 200ms ease, box-shadow 200ms ease" }} onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.transform = "translateY(-3px)"; (e.currentTarget as HTMLButtonElement).style.boxShadow = "var(--elevation-card-hover)"; }} onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.transform = ""; (e.currentTarget as HTMLButtonElement).style.boxShadow = "var(--elevation-card)"; }}>
                <div style={{ height: 160, background: card.gradient, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", position: "relative", overflow: "hidden", gap: "var(--space-2)" }}>
                  <div style={{ position: "absolute", inset: 0, opacity: 0.08, backgroundImage: "linear-gradient(rgba(255,255,255,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.3) 1px, transparent 1px)", backgroundSize: "24px 24px" }} />
                  <div style={{ position: "absolute", width: 140, height: 140, borderRadius: "50%", background: "rgba(255,255,255,0.12)", filter: "blur(50px)", top: "30%", left: "50%", transform: "translate(-50%, -50%)" }} />
                  {card.icon}
                  <span style={{ fontSize: "var(--text-2xl)", fontWeight: 700, color: "white", opacity: 0.95, letterSpacing: "-0.02em", zIndex: 1 }}>{card.count}</span>
                </div>
                <div style={{ padding: "var(--space-4) var(--space-5) var(--space-5)" }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "var(--space-2)" }}>
                    <span style={{ fontSize: "var(--text-base)", fontWeight: 700, color: "var(--foreground)", letterSpacing: "-0.01em" }}>{card.title}</span>
                    <ArrowRight style={{ width: 16, height: 16, color: "var(--muted-foreground)", transform: "rotate(-45deg)" }} />
                  </div>
                  <p style={{ fontSize: "var(--text-xs)", color: "var(--muted-foreground)", lineHeight: "18px", margin: 0 }}>{card.description}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full" style={{ fontFamily: FG }}>
      {activeView === "observations" && <ObservationsTab onBack={() => setActiveView("home")} />}
      {activeView === "traces"       && <TracesTab onBack={() => setActiveView("home")} />}
      {activeView === "intel"        && <IntelObjectsTab onBack={() => setActiveView("home")} />}
      {activeView === "threats"      && <ThreatObjectsTab onBack={() => setActiveView("home")} />}
      {activeView === "missions"     && <MissionsTab onBack={() => setActiveView("home")} />}
      {activeView === "tasks"        && <TasksTab onBack={() => setActiveView("home")} />}
      {activeView === "aar"          && <AARTab onBack={() => setActiveView("home")} />}
      {activeView === "ai-reports"   && <AIReportsTab onBack={() => setActiveView("home")} />}
    </div>
  );
}

/* ================================================================== */
/*  AAR Tab                                                            */
/* ================================================================== */
function AARTab({ onBack }: { onBack: () => void }) {
  const [filterOutcome, setFilterOutcome] = useState("all");
  const [filterOperatorType, setFilterOperatorType] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const { openDrawer } = useDrawer();

  const filtered = aarList
    .filter((a) => filterOutcome === "all" || a.outcome === filterOutcome)
    .filter((a) => filterOperatorType === "all" || a.operator_type === filterOperatorType)
    .filter((a) => searchQuery === "" || a.aar_id.toLowerCase().includes(searchQuery.toLowerCase()) || a.task_id.toLowerCase().includes(searchQuery.toLowerCase()) || a.mission_id.toLowerCase().includes(searchQuery.toLowerCase()) || a.operator_name.toLowerCase().includes(searchQuery.toLowerCase()));

  const { currentPage, setCurrentPage, paginate, totalPages } = usePagination(filtered.length, PAGE_SIZE);
  const paged = paginate(filtered);

  return (
    <>
      <ListViewHeader title="After Action Reviews" count={aarList.length} onBack={onBack} />
      <div className="flex-1 overflow-y-auto" style={{ padding: "var(--space-5) var(--space-6)" }}>
        <div className="flex items-center" style={{ gap: "var(--space-3)", marginBottom: "var(--space-4)", flexWrap: "wrap" }}>
          <SegmentedControl options={OUTCOME_OPTIONS} value={filterOutcome} onChange={setFilterOutcome} />
          <SegmentedControl options={OPERATOR_TYPE_OPTIONS} value={filterOperatorType} onChange={setFilterOperatorType} />
          <div style={{ flex: 1 }} />
          <SearchInput placeholder="Search AAR, Task, Mission ID..." value={searchQuery} onChange={setSearchQuery} />
        </div>
        <TableCard minWidth={900} footer={<><span style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", fontFamily: FG }}>{filtered.length} after action reviews</span><TablePagination currentPage={currentPage} totalItems={filtered.length} pageSize={PAGE_SIZE} onPageChange={setCurrentPage} totalPages={totalPages} /></>}>
          <thead style={{ position: "sticky", top: 0, zIndex: 2, backgroundColor: "var(--secondary)" }}>
            <tr>{["AAR ID", "Task / Mission", "Operator", "Type", "Completed", "Outcome", "Asset"].map((h, i) => <th key={i} style={thStyle}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {paged.map((aar, idx) => (
              <tr key={aar.aar_id} {...tableRowProps(focusedIndex === idx, () => { setFocusedIndex(idx); openDrawer("aar-detail", aar.aar_id); }, () => {}, () => {})}>
                <td style={cellStyle}><span style={{ fontWeight: 600, color: "var(--foreground)" }}>{aar.aar_id}</span></td>
                <td style={cellStyle}><div style={{ display: "flex", flexDirection: "column", gap: 0 }}><span style={{ color: "var(--foreground)", fontWeight: 500 }}>{aar.task_id}</span><span style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)" }}>{aar.mission_id}</span></div></td>
                <td style={cellStyle}>{aar.operator_name}</td>
                <td style={cellStyle}>{aar.operator_type}</td>
                <td style={cellStyle}>{formatDateTimeShort(aar.completion_date)}</td>
                <td style={cellStyle}><PlainBadge label={aar.outcome} /></td>
                <td style={cellStyle}>{aar.asset_used}</td>
              </tr>
            ))}
            {paged.length === 0 && <tr><td colSpan={7} style={emptyStyle}>No AARs match the current filter or search.</td></tr>}
          </tbody>
        </TableCard>
      </div>
    </>
  );
}

/* ================================================================== */
/*  AI Reports Tab                                                     */
/* ================================================================== */
function AIReportsTab({ onBack }: { onBack: () => void }) {
  const [filterSeverity, setFilterSeverity] = useState("all");
  const [filterType, setFilterType] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const { openDrawer } = useDrawer();

  const reportTypes = ["all", ...Array.from(new Set(elevateReports.map(r => r.report_type)))];
  const REPORT_TYPE_OPTIONS = reportTypes.map(t => ({ label: t === "all" ? "All Types" : t, value: t }));

  const filtered = elevateReports
    .filter((r) => filterSeverity === "all" || r.severity === filterSeverity)
    .filter((r) => filterType === "all" || r.report_type === filterType)
    .filter((r) => searchQuery === "" || r.report_id.toLowerCase().includes(searchQuery.toLowerCase()) || r.headline.toLowerCase().includes(searchQuery.toLowerCase()));

  const { currentPage, setCurrentPage, paginate, totalPages } = usePagination(filtered.length, PAGE_SIZE);
  const paged = paginate(filtered);

  return (
    <>
      <ListViewHeader title="AI Reports" count={elevateReports.length} onBack={onBack} />
      <div className="flex-1 overflow-y-auto" style={{ padding: "var(--space-5) var(--space-6)" }}>
        <div className="flex items-center" style={{ gap: "var(--space-3)", marginBottom: "var(--space-4)", flexWrap: "wrap" }}>
          <SegmentedControl options={SEVERITY_OPTIONS} value={filterSeverity} onChange={setFilterSeverity} />
          <SegmentedControl options={REPORT_TYPE_OPTIONS} value={filterType} onChange={setFilterType} />
          <div style={{ flex: 1 }} />
          <SearchInput placeholder="Search headline or report ID..." value={searchQuery} onChange={setSearchQuery} />
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)", padding: "var(--space-3) var(--space-4)", backgroundColor: "var(--secondary)", border: "1px solid var(--border)", borderRadius: "var(--radius)", marginBottom: "var(--space-4)" }}>
          <Brain style={{ width: 16, height: 16, color: "var(--muted-foreground)", flexShrink: 0 }} />
          <span style={{ fontSize: "var(--text-sm)", fontFamily: FG, color: "var(--foreground)", lineHeight: "20px" }}>Last analysis cycle: <strong>25 Feb 2026, 07:15 UTC</strong> — Processing 14 AARs from 6 missions</span>
        </div>
        <TableCard minWidth={1100} footer={<><span style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", fontFamily: FG }}>{filtered.length} reports</span><TablePagination currentPage={currentPage} totalItems={filtered.length} pageSize={PAGE_SIZE} onPageChange={setCurrentPage} totalPages={totalPages} /></>}>
          <thead style={{ position: "sticky", top: 0, zIndex: 2, backgroundColor: "var(--secondary)" }}>
            <tr>{["Report ID", "Type", "Headline", "Severity", "Generated At", "Missions", "AARs", "Key Metric", "Key Value", ""].map((h, i) => <th key={i} style={thStyle}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {paged.map((report, idx) => (
              <tr key={report.report_id} {...tableRowProps(focusedIndex === idx, () => { setFocusedIndex(idx); openDrawer("atmos-report-detail", report.report_id); }, () => {}, () => {})}>
                <td style={{ ...cellStyle, fontWeight: 600, color: "var(--foreground)" }}>{report.report_id}</td>
                <td style={cellStyle}>{report.report_type}</td>
                <td style={{ ...cellStyle, whiteSpace: "normal", maxWidth: 320, lineHeight: "18px" }}>{report.headline}</td>
                <td style={cellStyle}><PlainBadge label={report.severity} /></td>
                <td style={cellStyle}>{formatDateTime(report.generated_at)}</td>
                <td style={cellStyle}>{report.missions_analysed}</td>
                <td style={cellStyle}>{report.aars_ingested}</td>
                <td style={cellStyle}>{report.key_metric}</td>
                <td style={{ ...cellStyle, fontWeight: 600, color: "var(--foreground)" }}>{report.key_value}</td>
                <td style={{ padding: "var(--space-3)", verticalAlign: "middle", borderBottom: "1px solid var(--border)" }}><ChevronRight style={{ width: 16, height: 16, color: "var(--muted-foreground)" }} /></td>
              </tr>
            ))}
            {paged.length === 0 && <tr><td colSpan={10} style={emptyStyle}>No reports match the current filter or search.</td></tr>}
          </tbody>
        </TableCard>
      </div>
    </>
  );
}

/* ================================================================== */
/*  Intel Objects Tab                                                  */
/* ================================================================== */
function IntelObjectsTab({ onBack }: { onBack: () => void }) {
  const [filterCorrelation, setFilterCorrelation] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const { openDrawer } = useDrawer();

  const filtered = allIntelObjects
    .filter((i) => filterCorrelation === "all" || i.correlation_status === filterCorrelation)
    .filter((i) => searchQuery === "" || i.intel_id.toLowerCase().includes(searchQuery.toLowerCase()) || i.source_type.toLowerCase().includes(searchQuery.toLowerCase()) || i.classification.toLowerCase().includes(searchQuery.toLowerCase()));

  const { currentPage, setCurrentPage, paginate, totalPages } = usePagination(filtered.length, PAGE_SIZE);
  const paged = paginate(filtered);

  return (
    <>
      <ListViewHeader title="Intel" count={allIntelObjects.length} onBack={onBack} />
      <div className="flex-1 overflow-y-auto" style={{ padding: "var(--space-5) var(--space-6)" }}>
        <div className="flex items-center" style={{ gap: "var(--space-3)", marginBottom: "var(--space-4)", flexWrap: "wrap" }}>
          <SegmentedControl options={CORRELATION_STATUS_OPTIONS} value={filterCorrelation} onChange={setFilterCorrelation} />
          <div style={{ flex: 1 }} />
          <SearchInput placeholder="Search Intel ID, source, classification..." value={searchQuery} onChange={setSearchQuery} />
        </div>
        <TableCard minWidth={900} footer={<><span style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", fontFamily: FG }}>{filtered.length} intel objects</span><TablePagination currentPage={currentPage} totalItems={filtered.length} pageSize={PAGE_SIZE} onPageChange={setCurrentPage} totalPages={totalPages} /></>}>
          <thead style={{ position: "sticky", top: 0, zIndex: 2, backgroundColor: "var(--secondary)" }}>
            <tr>{["Intel ID", "Source Type", "Classification", "Correlation Status", "Confidence", "Observed At", "Linked Threat"].map((h, i) => <th key={i} style={thStyle}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {paged.map((intel, idx) => (
              <tr key={intel.id} {...tableRowProps(focusedIndex === idx, () => { setFocusedIndex(idx); openDrawer("intel-detail", intel.id); }, () => {}, () => {})}>
                <td style={cellStyle}><span style={{ fontWeight: 600, color: "var(--foreground)" }}>{intel.intel_id}</span></td>
                <td style={cellStyle}>{intel.source_type}</td>
                <td style={cellStyle}>{intel.classification}</td>
                <td style={cellStyle}><PlainBadge label={correlationStatusLabel(intel.correlation_status)} /></td>
                <td style={cellStyle}>{(intel.source_confidence * 100).toFixed(0)}%</td>
                <td style={cellStyle}>{formatDateTimeShort(intel.observation_timestamp)}</td>
                <td style={cellStyle}>{intel.linked_threat_id ?? "—"}</td>
              </tr>
            ))}
            {paged.length === 0 && <tr><td colSpan={7} style={emptyStyle}>No intel objects match the current filter or search.</td></tr>}
          </tbody>
        </TableCard>
      </div>
    </>
  );
}

/* ================================================================== */
/*  Threat Objects Tab                                                 */
/* ================================================================== */
function ThreatObjectsTab({ onBack }: { onBack: () => void }) {
  const [filterLifecycle, setFilterLifecycle] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const { openDrawer } = useDrawer();

  const filtered = threats
    .filter((t) => filterLifecycle === "all" || t.lifecycle_state === filterLifecycle)
    .filter((t) => searchQuery === "" || t.threat_id.toLowerCase().includes(searchQuery.toLowerCase()) || t.classification.toLowerCase().includes(searchQuery.toLowerCase()) || t.lifecycle_state.toLowerCase().includes(searchQuery.toLowerCase()));

  const { currentPage, setCurrentPage, paginate, totalPages } = usePagination(filtered.length, PAGE_SIZE);
  const paged = paginate(filtered);

  return (
    <>
      <ListViewHeader title="Threats" count={threats.length} onBack={onBack} />
      <div className="flex-1 overflow-y-auto" style={{ padding: "var(--space-5) var(--space-6)" }}>
        <div className="flex items-center" style={{ gap: "var(--space-3)", marginBottom: "var(--space-4)", flexWrap: "wrap" }}>
          <SegmentedControl options={LIFECYCLE_STATE_OPTIONS} value={filterLifecycle} onChange={setFilterLifecycle} />
          <div style={{ flex: 1 }} />
          <SearchInput placeholder="Search Threat ID, classification, state..." value={searchQuery} onChange={setSearchQuery} />
        </div>
        <TableCard minWidth={1000} footer={<><span style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", fontFamily: FG }}>{filtered.length} threat objects</span><TablePagination currentPage={currentPage} totalItems={filtered.length} pageSize={PAGE_SIZE} onPageChange={setCurrentPage} totalPages={totalPages} /></>}>
          <thead style={{ position: "sticky", top: 0, zIndex: 2, backgroundColor: "var(--secondary)" }}>
            <tr>{["Threat ID", "Classification", "Lifecycle State", "Severity", "Confidence", "Priority", "Intel", "Linked Mission", "Last Updated"].map((h, i) => <th key={i} style={thStyle}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {paged.map((threat, idx) => (
              <tr key={threat.id} {...tableRowProps(focusedIndex === idx, () => { setFocusedIndex(idx); openDrawer("threat-detail", threat.id); }, () => {}, () => {})}>
                <td style={cellStyle}><span style={{ fontWeight: 600, color: "var(--foreground)" }}>{threat.threat_id}</span></td>
                <td style={cellStyle}>{threat.classification}</td>
                <td style={cellStyle}><PlainBadge label={lifecycleStateLabel(threat.lifecycle_state)} /></td>
                <td style={cellStyle}>{threat.severity_score.toFixed(1)}</td>
                <td style={cellStyle}>{(threat.confidence_score * 100).toFixed(0)}%</td>
                <td style={cellStyle}>{threat.priorityTier}</td>
                <td style={cellStyle}>{threat.associated_intel_ids?.length ?? 0}</td>
                <td style={cellStyle}>{(() => { const m = missions.find(mi => mi.linked_threat_id === threat.id); return m ? m.id : "—"; })()}</td>
                <td style={cellStyle}>{formatDateTimeShort(threat.lastUpdated)}</td>
              </tr>
            ))}
            {paged.length === 0 && <tr><td colSpan={9} style={emptyStyle}>No threat objects match the current filter or search.</td></tr>}
          </tbody>
        </TableCard>
      </div>
    </>
  );
}

/* ================================================================== */
/*  Observations Tab                                                   */
/* ================================================================== */
function ObservationsTab({ onBack }: { onBack: () => void }) {
  const [filterState, setFilterState] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const { openDrawer } = useDrawer();

  const filtered = observations
    .filter((o) => filterState === "all" || o.state === filterState)
    .filter((o) => searchQuery === "" || o.id.toLowerCase().includes(searchQuery.toLowerCase()) || o.source_type.toLowerCase().includes(searchQuery.toLowerCase()) || o.note.toLowerCase().includes(searchQuery.toLowerCase()));

  const { currentPage, setCurrentPage, paginate, totalPages } = usePagination(filtered.length, PAGE_SIZE);
  const paged = paginate(filtered);

  return (
    <>
      <ListViewHeader title="Observations" count={observations.length} onBack={onBack} />
      <div className="flex-1 overflow-y-auto" style={{ padding: "var(--space-5) var(--space-6)" }}>
        <div className="flex items-center" style={{ gap: "var(--space-3)", marginBottom: "var(--space-4)", flexWrap: "wrap" }}>
          <SegmentedControl options={OBS_STATE_OPTIONS} value={filterState} onChange={setFilterState} />
          <div style={{ flex: 1 }} />
          <SearchInput placeholder="Search Obs ID, source, note..." value={searchQuery} onChange={setSearchQuery} />
        </div>
        <TableCard minWidth={900} footer={<><span style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", fontFamily: FG }}>{filtered.length} observations</span><TablePagination currentPage={currentPage} totalItems={filtered.length} pageSize={PAGE_SIZE} onPageChange={setCurrentPage} totalPages={totalPages} /></>}>
          <thead style={{ position: "sticky", top: 0, zIndex: 2, backgroundColor: "var(--secondary)" }}>
            <tr>{["Obs ID", "Source Type", "State", "Confidence", "Location", "Note", "Timestamp", "Promoted To"].map((h, i) => <th key={i} style={thStyle}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {paged.map((obs, idx) => (
              <tr key={obs.id} {...tableRowProps(focusedIndex === idx, () => { setFocusedIndex(idx); openDrawer("observation-detail", obs.id); }, () => {}, () => {})}>
                <td style={cellStyle}><span style={{ fontWeight: 600, color: "var(--foreground)" }}>{obs.id}</span></td>
                <td style={cellStyle}>{obs.source_type}</td>
                <td style={cellStyle}><PlainBadge label={obs.state} /></td>
                <td style={cellStyle}>{obs.confidence != null ? `${(obs.confidence * 100).toFixed(0)}%` : "—"}</td>
                <td style={cellStyle}>{obs.location.lat.toFixed(3)}°N, {obs.location.lng.toFixed(3)}°E</td>
                <td style={{ ...cellStyle, whiteSpace: "normal", maxWidth: 260, lineHeight: "18px" }}>{obs.note}</td>
                <td style={cellStyle}>{formatDateTimeShort(obs.timestamp)}</td>
                <td style={cellStyle}>{obs.promoted_to_trace_id ?? "—"}</td>
              </tr>
            ))}
            {paged.length === 0 && <tr><td colSpan={8} style={emptyStyle}>No observations match the current filter or search.</td></tr>}
          </tbody>
        </TableCard>
      </div>
    </>
  );
}

/* ================================================================== */
/*  Traces Tab                                                         */
/* ================================================================== */
function TracesTab({ onBack }: { onBack: () => void }) {
  const [filterState, setFilterState] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const { openDrawer } = useDrawer();

  const filtered = traces
    .filter((t) => filterState === "all" || t.state === filterState)
    .filter((t) => searchQuery === "" || t.id.toLowerCase().includes(searchQuery.toLowerCase()) || t.state.toLowerCase().includes(searchQuery.toLowerCase()));

  const { currentPage, setCurrentPage, paginate, totalPages } = usePagination(filtered.length, PAGE_SIZE);
  const paged = paginate(filtered);

  return (
    <>
      <ListViewHeader title="Traces" count={traces.length} onBack={onBack} />
      <div className="flex-1 overflow-y-auto" style={{ padding: "var(--space-5) var(--space-6)" }}>
        <div className="flex items-center" style={{ gap: "var(--space-3)", marginBottom: "var(--space-4)", flexWrap: "wrap" }}>
          <SegmentedControl options={TRACE_STATE_OPTIONS} value={filterState} onChange={setFilterState} />
          <div style={{ flex: 1 }} />
          <SearchInput placeholder="Search Trace ID..." value={searchQuery} onChange={setSearchQuery} />
        </div>
        <TableCard minWidth={900} footer={<><span style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", fontFamily: FG }}>{filtered.length} traces</span><TablePagination currentPage={currentPage} totalItems={filtered.length} pageSize={PAGE_SIZE} onPageChange={setCurrentPage} totalPages={totalPages} /></>}>
          <thead style={{ position: "sticky", top: 0, zIndex: 2, backgroundColor: "var(--secondary)" }}>
            <tr>{["Trace ID", "State", "Obs Count", "Last Updated", "Promoted To", "Drop Reason"].map((h, i) => <th key={i} style={thStyle}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {paged.map((trace, idx) => (
              <tr key={trace.id} {...tableRowProps(focusedIndex === idx, () => { setFocusedIndex(idx); openDrawer("trace-detail", trace.id); }, () => {}, () => {})}>
                <td style={cellStyle}><span style={{ fontWeight: 600, color: "var(--foreground)" }}>{trace.id}</span></td>
                <td style={cellStyle}><PlainBadge label={trace.state} /></td>
                <td style={cellStyle}>{trace.derived_from_obs.length}</td>
                <td style={cellStyle}>{formatDateTimeShort(trace.last_update)}</td>
                <td style={cellStyle}>{trace.promoted_to_intel_id ?? "—"}</td>
                <td style={cellStyle}>{trace.drop_reason ?? "—"}</td>
              </tr>
            ))}
            {paged.length === 0 && <tr><td colSpan={6} style={emptyStyle}>No traces match the current filter or search.</td></tr>}
          </tbody>
        </TableCard>
      </div>
    </>
  );
}

/* ================================================================== */
/*  Tasks Tab                                                          */
/* ================================================================== */
function TasksTab({ onBack }: { onBack: () => void }) {
  const [filterState, setFilterState] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const { openDrawer } = useDrawer();

  const filtered = operationalTasks
    .filter((t) => filterState === "all" || t.state === filterState)
    .filter((t) => searchQuery === "" || t.id.toLowerCase().includes(searchQuery.toLowerCase()) || t.linked_mission_id.toLowerCase().includes(searchQuery.toLowerCase()) || t.assignee.toLowerCase().includes(searchQuery.toLowerCase()));

  const { currentPage, setCurrentPage, paginate, totalPages } = usePagination(filtered.length, PAGE_SIZE);
  const paged = paginate(filtered);

  return (
    <>
      <ListViewHeader title="Tasks" count={operationalTasks.length} onBack={onBack} />
      <div className="flex-1 overflow-y-auto" style={{ padding: "var(--space-5) var(--space-6)" }}>
        <div className="flex items-center" style={{ gap: "var(--space-3)", marginBottom: "var(--space-4)", flexWrap: "wrap" }}>
          <SegmentedControl options={TASK_STATE_OPTIONS} value={filterState} onChange={setFilterState} />
          <div style={{ flex: 1 }} />
          <SearchInput placeholder="Search Task ID, mission, assignee..." value={searchQuery} onChange={setSearchQuery} />
        </div>
        <TableCard minWidth={900} footer={<><span style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", fontFamily: FG }}>{filtered.length} tasks</span><TablePagination currentPage={currentPage} totalItems={filtered.length} pageSize={PAGE_SIZE} onPageChange={setCurrentPage} totalPages={totalPages} /></>}>
          <thead style={{ position: "sticky", top: 0, zIndex: 2, backgroundColor: "var(--secondary)" }}>
            <tr>{["Task ID", "State", "Linked Mission", "Assignee", "Timer", "Outcome", "Note"].map((h, i) => <th key={i} style={thStyle}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {paged.map((task, idx) => (
              <tr key={task.id} {...tableRowProps(focusedIndex === idx, () => { setFocusedIndex(idx); openDrawer("task-detail", task.id); }, () => {}, () => {})}>
                <td style={cellStyle}><span style={{ fontWeight: 600, color: "var(--foreground)" }}>{task.id}</span></td>
                <td style={cellStyle}><PlainBadge label={taskStateLabel(task.state)} /></td>
                <td style={cellStyle}>{task.linked_mission_id}</td>
                <td style={cellStyle}>{task.assignee}</td>
                <td style={cellStyle}>{task.timer_remaining_sec != null ? `${Math.floor(task.timer_remaining_sec / 60)}:${String(task.timer_remaining_sec % 60).padStart(2, "0")}` : "—"}</td>
                <td style={cellStyle}>{task.outcome ? <PlainBadge label={task.outcome} /> : "—"}</td>
                <td style={{ ...cellStyle, whiteSpace: "normal", maxWidth: 260, lineHeight: "18px" }}>{task.note ?? "—"}</td>
              </tr>
            ))}
            {paged.length === 0 && <tr><td colSpan={7} style={emptyStyle}>No tasks match the current filter or search.</td></tr>}
          </tbody>
        </TableCard>
      </div>
    </>
  );
}

/* ================================================================== */
/*  Missions Tab                                                       */
/* ================================================================== */
function MissionsTab({ onBack }: { onBack: () => void }) {
  const [filterState, setFilterState] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const { openDrawer } = useDrawer();

  const filtered = missions
    .filter((m) => filterState === "all" || m.strike_state === filterState)
    .filter((m) => searchQuery === "" || m.id.toLowerCase().includes(searchQuery.toLowerCase()) || (m.linked_threat_id ?? "").toLowerCase().includes(searchQuery.toLowerCase()) || (m.mission_type ?? "").toLowerCase().includes(searchQuery.toLowerCase()) || (m.assignee ?? "").toLowerCase().includes(searchQuery.toLowerCase()));

  const { currentPage, setCurrentPage, paginate, totalPages } = usePagination(filtered.length, PAGE_SIZE);
  const paged = paginate(filtered);

  return (
    <>
      <ListViewHeader title="Missions" count={missions.length} onBack={onBack} />
      <div className="flex-1 overflow-y-auto" style={{ padding: "var(--space-5) var(--space-6)" }}>
        <div className="flex items-center" style={{ gap: "var(--space-3)", marginBottom: "var(--space-4)", flexWrap: "wrap" }}>
          <SegmentedControl options={MISSION_STATE_OPTIONS} value={filterState} onChange={setFilterState} />
          <div style={{ flex: 1 }} />
          <SearchInput placeholder="Search Mission ID, threat, type..." value={searchQuery} onChange={setSearchQuery} />
        </div>
        <TableCard minWidth={900} footer={<><span style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", fontFamily: FG }}>{filtered.length} missions</span><TablePagination currentPage={currentPage} totalItems={filtered.length} pageSize={PAGE_SIZE} onPageChange={setCurrentPage} totalPages={totalPages} /></>}>
          <thead style={{ position: "sticky", top: 0, zIndex: 2, backgroundColor: "var(--secondary)" }}>
            <tr>{["Mission ID", "Type", "Linked Threat", "State", "Priority", "Assignee", "Status"].map((h, i) => <th key={i} style={thStyle}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {paged.map((m, idx) => (
              <tr key={m.id} {...tableRowProps(focusedIndex === idx, () => { setFocusedIndex(idx); openDrawer("mission-detail", m.id); }, () => {}, () => {})}>
                <td style={cellStyle}><span style={{ fontWeight: 600, color: "var(--foreground)" }}>{m.id}</span></td>
                <td style={cellStyle}>{m.mission_type ?? "—"}</td>
                <td style={cellStyle}>{m.linked_threat_id ?? "—"}</td>
                <td style={cellStyle}><PlainBadge label={missionStateLabel(m.strike_state)} /></td>
                <td style={cellStyle}>{m.priorityTier ?? "—"}</td>
                <td style={cellStyle}>{m.assignee ?? "—"}</td>
                <td style={cellStyle}><PlainBadge label={m.status} /></td>
              </tr>
            ))}
            {paged.length === 0 && <tr><td colSpan={7} style={emptyStyle}>No missions match the current filter or search.</td></tr>}
          </tbody>
        </TableCard>
      </div>
    </>
  );
}

/* ── Shared styles ── */
const thStyle: React.CSSProperties = {
  textAlign: "left", padding: "var(--space-3) var(--space-4)", fontSize: "var(--text-xs)", fontWeight: 600,
  color: "var(--muted-foreground)", fontFamily: "'Figtree', sans-serif", letterSpacing: "-0.01em",
  whiteSpace: "nowrap", borderBottom: "1px solid var(--border)",
};
const cellStyle: React.CSSProperties = {
  padding: "var(--space-3) var(--space-4)", fontSize: "var(--text-xs)", lineHeight: "20px",
  color: "var(--muted-foreground)", fontFamily: "'Figtree', sans-serif", verticalAlign: "middle",
  textAlign: "left", whiteSpace: "nowrap", borderBottom: "1px solid var(--border)",
};
const emptyStyle: React.CSSProperties = {
  padding: "var(--space-12) var(--space-6)", textAlign: "center", color: "var(--muted-foreground)",
  fontFamily: "'Figtree', sans-serif", fontSize: "var(--text-sm)",
};

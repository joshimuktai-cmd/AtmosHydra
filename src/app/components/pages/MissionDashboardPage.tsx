import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router";
import {
  Target, Shield, Clock, AlertTriangle, CheckCircle, XCircle,
  ChevronRight, ArrowRight, ListFilter, Check, Search, MapPin, Download,
  TrendingUp, TrendingDown, Activity, Eye, Ban, Send,
  BarChart3, Users, Zap, FileText, ExternalLink,
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer,
  Tooltip as RechartsTooltip, Legend, AreaChart, Area, Cell,
} from "recharts";
import {
  missions, threats, deviations, aarList, notifications,
  aiSuggestions, missionThroughputData,
} from "../../data/mock-data";
import type { Mission, Threat } from "../../data/mock-data";
import { SummaryCard } from "../ui/summary-card";
import { StatusBadge, statusToColor } from "../shared/StatusBadge";
import type { BadgeColorFamily } from "../shared/StatusBadge";
import { useDrawer } from "../drawers/DrawerContext";
import { toast } from "sonner";

/* ------------------------------------------------------------------ */
/*  Style constants                                                    */
/* ------------------------------------------------------------------ */
const FG = "'Figtree', sans-serif";

const cardStyle: React.CSSProperties = {
  backgroundColor: "var(--card)",
  borderRadius: "var(--radius-card)",
  border: "1px solid var(--border)",
  boxShadow: "var(--elevation-card)",
  overflow: "hidden",
};

const sectionTitle: React.CSSProperties = {
  fontSize: "var(--text-sm)",
  fontWeight: 600,
  color: "var(--foreground)",
  fontFamily: FG,
  letterSpacing: "-0.01em",
};

const colHdr: React.CSSProperties = {
  fontSize: "var(--text-2xs)",
  fontFamily: FG,
  fontWeight: 500,
  color: "var(--muted-foreground)",
  textTransform: "uppercase",
  letterSpacing: "0.04em",
  padding: "var(--space-3) var(--space-4)",
  borderBottom: "1px solid var(--border)",
  whiteSpace: "nowrap",
};

const cellStyle: React.CSSProperties = {
  fontSize: "var(--text-xs)",
  fontFamily: FG,
  color: "var(--foreground)",
  padding: "var(--space-3) var(--space-4)",
  borderBottom: "1px solid var(--border)",
  whiteSpace: "nowrap",
};

const mutedCell: React.CSSProperties = { ...cellStyle, color: "var(--muted-foreground)" };

const tick = { fontSize: "var(--text-2xs)", fill: "var(--muted-foreground)", fontFamily: FG };
const ttStyle: React.CSSProperties = {
  background: "var(--card)", border: "1px solid var(--border)",
  borderRadius: "var(--radius)", fontSize: "var(--text-xs)", fontFamily: FG,
};
const legStyle: React.CSSProperties = { fontSize: "var(--text-2xs)", fontFamily: FG, paddingTop: "var(--space-2)" };

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */
const strikeStateColor = (s: string): BadgeColorFamily => {
  switch (s) {
    case "COMPLETED": return "success";
    case "ACTIVE": case "DISPATCHED": return "info";
    case "QUEUED": case "PLANNED": return "warning";
    case "ABORTED": return "error";
    default: return "gray";
  }
};

const severityColor = (s: string): BadgeColorFamily => {
  switch (s) {
    case "Critical": return "error";
    case "High": return "warning";
    case "Medium": return "info";
    case "Low": return "gray";
    default: return "gray";
  }
};

const threatForMission = (m: Mission): Threat | undefined =>
  threats.find(t => t.id === m.linked_threat_id || t.id === m.threatId);

function elapsedInState(m: Mission): string {
  const lastEvent = m.timeline[m.timeline.length - 1];
  if (!lastEvent) return "—";
  const ms = Date.now() - new Date(lastEvent.timestamp).getTime();
  const mins = Math.floor(ms / 60000);
  if (mins < 60) return `${mins}m`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ${mins % 60}m`;
  return `${Math.floor(hrs / 24)}d ${hrs % 24}h`;
}

function diffMinutes(a: string, b: string): number {
  return Math.round((new Date(b).getTime() - new Date(a).getTime()) / 60000);
}

/* ------------------------------------------------------------------ */
/*  Computed latency from real mission timelines                       */
/* ------------------------------------------------------------------ */
function computeLatencies(ms: Mission[]) {
  const withTimeline = ms.filter(m => m.timeline.length >= 2);
  const getTs = (m: Mission, state: string) => m.timeline.find(e => e.state === state)?.timestamp;

  const detected2Created: number[] = [];
  const created2Dispatched: number[] = [];
  const dispatched2Accepted: number[] = [];
  const active2Completed: number[] = [];

  for (const m of withTimeline) {
    const det = getTs(m, "Detected");
    const decl = getTs(m, "Declared") || getTs(m, "Evaluated");
    const appr = getTs(m, "Approved");
    const act = getTs(m, "Active");
    const neut = getTs(m, "Neutralized") || getTs(m, "Completed") || getTs(m, "Aborted");

    if (det && decl) detected2Created.push(diffMinutes(det, decl));
    if (decl && appr) created2Dispatched.push(diffMinutes(decl, appr));
    if (appr && act) dispatched2Accepted.push(diffMinutes(appr, act));
    if (act && neut) active2Completed.push(diffMinutes(act, neut));
  }

  const avg = (arr: number[]) => arr.length ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : 0;
  return {
    detected2Created: avg(detected2Created),
    created2Dispatched: avg(created2Dispatched),
    dispatched2Accepted: avg(dispatched2Accepted),
    active2Completed: avg(active2Completed),
  };
}

/* ------------------------------------------------------------------ */
/*  Funnel stage data                                                  */
/* ------------------------------------------------------------------ */
function buildFunnelStages(ms: Mission[]) {
  const threatsDetected = threats.length;
  const threatsClassified = threats.filter(t =>
    t.lifecycle_state !== "DETECTED" && t.lifecycle_state !== "TRACKED"
  ).length;
  const created = ms.length;
  const approved = ms.filter(m => m.timeline.some(e => e.state === "Approved")).length;
  const dispatched = ms.filter(m =>
    m.strike_state === "DISPATCHED" || m.strike_state === "ACTIVE" || m.strike_state === "COMPLETED" || m.strike_state === "ABORTED"
  ).length;
  const active = ms.filter(m => m.strike_state === "ACTIVE" || m.strike_state === "DISPATCHED").length;
  const neutralised = ms.filter(m => m.outcome === "Neutralised").length;
  const completed = ms.filter(m => m.strike_state === "COMPLETED").length;
  const aborted = ms.filter(m => m.strike_state === "ABORTED").length;

  return [
    { stage: "Threats Detected", count: threatsDetected, color: "var(--chart-slate)" },
    { stage: "Threats Classified", count: threatsClassified, color: "var(--chart-indigo)" },
    { stage: "Missions Created", count: created, color: "#6172F3" },
    { stage: "Missions Approved", count: approved, color: "var(--chart-amber)" },
    { stage: "Missions Dispatched", count: dispatched, color: "#06b6d4" },
    { stage: "Missions Active", count: active, color: "var(--chart-green)" },
    { stage: "Neutralised", count: neutralised, color: "#22c55e" },
    { stage: "Completed", count: completed, color: "#10b981" },
    { stage: "Aborted", count: aborted, color: "var(--chart-red)" },
  ];
}

/* ------------------------------------------------------------------ */
/*  Latency breakdown bar data                                        */
/* ------------------------------------------------------------------ */
function buildLatencyBreakdown(ms: Mission[]) {
  const getTs = (m: Mission, state: string) => m.timeline.find(e => e.state === state)?.timestamp;
  const stages: { label: string; avg: number; color: string }[] = [];

  const pairs: [string, string, string, string][] = [
    ["Detected → Evaluated", "Detected", "Evaluated", "var(--chart-slate)"],
    ["Evaluated → Declared", "Evaluated", "Declared", "var(--chart-indigo)"],
    ["Declared → Approved", "Declared", "Approved", "var(--chart-amber)"],
    ["Approved → Active", "Approved", "Active", "#06b6d4"],
    ["Active → Outcome", "Active", "Neutralized", "#22c55e"],
  ];

  for (const [label, from, to, color] of pairs) {
    const vals: number[] = [];
    for (const m of ms) {
      const a = getTs(m, from);
      const b = getTs(m, to) || (to === "Neutralized" ? (getTs(m, "Completed") || getTs(m, "Aborted")) : undefined);
      if (a && b) vals.push(diffMinutes(a, b));
    }
    stages.push({ label, avg: vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : 0, color });
  }
  return stages;
}

/* ================================================================== */
/*  MAIN COMPONENT                                                    */
/* ================================================================== */
export function MissionDashboardPage() {
  const navigate = useNavigate();
  const { openDrawer } = useDrawer();
  const [stateFilter, setStateFilter] = useState("all");
  const [severityFilter, setSeverityFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [showNeedsActionOnly, setShowNeedsActionOnly] = useState(false);
  const [tableSort, setTableSort] = useState<{ col: string; dir: "asc" | "desc" }>({ col: "mission_priority", dir: "desc" });
  const [chartReady, setChartReady] = React.useState(false);

  React.useEffect(() => {
    const frame = requestAnimationFrame(() => setChartReady(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  /* ---- Filter missions ---- */
  const filtered = useMemo(() => {
    let ms = [...missions];
    if (stateFilter !== "all") ms = ms.filter(m => m.strike_state === stateFilter);
    if (severityFilter !== "all") ms = ms.filter(m => m.priorityTier === severityFilter);
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      ms = ms.filter(m =>
        m.name.toLowerCase().includes(q) || m.id.toLowerCase().includes(q) ||
        m.assignee.toLowerCase().includes(q) || m.threatId.toLowerCase().includes(q)
      );
    }
    return ms;
  }, [stateFilter, severityFilter, searchQuery]);

  /* ---- Computed KPIs ---- */
  const activeMissions = filtered.filter(m => m.strike_state === "ACTIVE" || m.strike_state === "DISPATCHED");
  const pendingReview = filtered.filter(m => m.strike_state === "PLANNED" || m.strike_state === "QUEUED");
  const abortable = filtered.filter(m => {
    if (m.strike_state !== "ACTIVE" && m.strike_state !== "DISPATCHED") return false;
    return new Date(m.abortable_until) > new Date();
  });
  const deviationCount = deviations.filter(d => d.status === "New" || d.status === "Acknowledged").length;
  const latencies = computeLatencies(filtered);

  /* ---- Needs Action missions ---- */
  const needsAction = useMemo(() => {
    const items: { mission: Mission; reason: string; primaryCta: string; secondaryCta: string }[] = [];

    for (const m of missions) {
      // Awaiting approval
      if (m.strike_state === "PLANNED" || m.strike_state === "QUEUED") {
        items.push({
          mission: m,
          reason: m.strike_state === "PLANNED"
            ? "Strike AI created mission — awaiting constraint definition and approval"
            : "Mission queued — awaiting command authority approval for dispatch",
          primaryCta: "Approve & Dispatch",
          secondaryCta: "Hold",
        });
      }
      // Dispatched but not yet active (operator hasn't accepted)
      if (m.strike_state === "DISPATCHED" && !m.timeline.some(e => e.state === "Active")) {
        items.push({
          mission: m,
          reason: "Dispatched but operator has not accepted within SLA",
          primaryCta: "Nudge Operator",
          secondaryCta: "Reassign",
        });
      }
      // Active with unacknowledged deviations
      const mDevs = deviations.filter(d => d.missionId === m.id && d.status === "New");
      if (mDevs.length > 0 && (m.strike_state === "ACTIVE" || m.strike_state === "DISPATCHED")) {
        items.push({
          mission: m,
          reason: `${mDevs.length} deviation alert${mDevs.length > 1 ? "s" : ""} not acknowledged`,
          primaryCta: "Acknowledge",
          secondaryCta: "View Deviations",
        });
      }
      // In abortable window
      if ((m.strike_state === "ACTIVE" || m.strike_state === "DISPATCHED") && new Date(m.abortable_until) > new Date()) {
        if (!items.find(i => i.mission.id === m.id)) {
          items.push({
            mission: m,
            reason: "Mission in abortable window — review engagement status",
            primaryCta: "View Live",
            secondaryCta: "Abort",
          });
        }
      }
    }
    return items;
  }, []);

  /* ---- Funnel ---- */
  const funnelStages = useMemo(() => buildFunnelStages(filtered), [filtered]);
  const maxFunnel = Math.max(...funnelStages.map(s => s.count), 1);

  /* ---- Latency breakdown ---- */
  const latencyBreakdown = useMemo(() => buildLatencyBreakdown(filtered), [filtered]);
  const maxLatency = Math.max(...latencyBreakdown.map(s => s.avg), 1);

  /* ---- Outcome quality ---- */
  const completedMissions = filtered.filter(m => m.strike_state === "COMPLETED");
  const neutralisedRate = completedMissions.length > 0
    ? Math.round((completedMissions.filter(m => m.outcome === "Neutralised").length / completedMissions.length) * 100)
    : 0;
  const abortRate = filtered.length > 0
    ? Math.round((filtered.filter(m => m.strike_state === "ABORTED").length / filtered.length) * 100)
    : 0;
  const avgDeviationsPerMission = filtered.length > 0
    ? (deviations.length / filtered.length).toFixed(1)
    : "0";
  const devTypeCounts: Record<string, number> = {};
  deviations.forEach(d => { devTypeCounts[d.type] = (devTypeCounts[d.type] || 0) + 1; });
  const mostCommonDeviation = Object.entries(devTypeCounts).sort((a, b) => b[1] - a[1])[0];
  const incompleteAAR = aarList.filter(a => a.edit_status === "Auto-generated" && a.outcome !== "Aborted");

  /* ---- Table sort ---- */
  const sortedMissions = useMemo(() => {
    const ms = showNeedsActionOnly
      ? needsAction.map(n => n.mission)
      : [...filtered];
    return ms.sort((a, b) => {
      const dir = tableSort.dir === "asc" ? 1 : -1;
      switch (tableSort.col) {
        case "mission_priority": return (b.mission_priority - a.mission_priority) * dir;
        case "name": return a.name.localeCompare(b.name) * dir;
        case "lastUpdated": return (new Date(b.lastUpdated).getTime() - new Date(a.lastUpdated).getTime()) * dir;
        default: return 0;
      }
    });
  }, [filtered, tableSort, showNeedsActionOnly, needsAction]);

  const handleSort = (col: string) => {
    setTableSort(prev => ({ col, dir: prev.col === col && prev.dir === "desc" ? "asc" : "desc" }));
  };

  /* ---- Distinct values for column header filters ---- */
  const stateValues = Array.from(new Set(missions.map(m => m.strike_state).filter(Boolean))).sort();
  const severityValues = Array.from(new Set(missions.map(m => m.priorityTier).filter(Boolean))).sort();

  const openMissionPanel = (missionId: string) => {
    openDrawer("mission-detail", missionId);
  };

  const jumpToMap = (missionId: string) => {
    navigate(`/map?focus=mission&id=${missionId}`);
  };

  /* ================================================================ */
  /*  RENDER                                                          */
  /* ================================================================ */
  return (
    <div style={{ fontFamily: FG, display: "flex", flexDirection: "column", gap: "var(--space-5)" }}>

      {/* ---- Mission Filters Bar ---- */}
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        flexWrap: "wrap", gap: "var(--space-3)",
        padding: "var(--space-3) var(--space-4)",
        backgroundColor: "var(--card)", borderRadius: "var(--radius-card)",
        border: "1px solid var(--border)",
      }}>
        <div className="flex items-center flex-wrap" style={{ gap: "var(--space-3)" }}>
          <label style={{ display: "flex", alignItems: "center", gap: "var(--space-2)", fontSize: "var(--text-xs)", fontFamily: FG, color: "var(--muted-foreground)", cursor: "pointer" }}>
            <input
              type="checkbox"
              checked={showNeedsActionOnly}
              onChange={e => setShowNeedsActionOnly(e.target.checked)}
              style={{ accentColor: "#6172F3" }}
            />
            Needs action only
          </label>
        </div>
        <div style={{ position: "relative" }}>
          <Search style={{ position: "absolute", left: 10, top: 8, width: 14, height: 14, color: "var(--muted-foreground)" }} />
          <input
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search missions..."
            style={{
              height: 32, width: 200, borderRadius: "var(--radius-button)",
              border: "1px solid var(--edge-gray-300)", backgroundColor: "var(--background)",
              paddingLeft: 32, paddingRight: "var(--space-3)",
              fontSize: "var(--text-xs)", fontFamily: FG, color: "var(--foreground)",
            }}
          />
        </div>
      </div>

        {/* ================================================================ */}
        {/*  A) SUMMARY KPI CARDS                                            */}
        {/* ================================================================ */}
        <div className="grid" style={{ gridTemplateColumns: "repeat(4, 1fr)", gap: "var(--space-4)" }}>
          <SummaryCard
            title="Active Missions"
            value={String(activeMissions.length)}
            subtitle={activeMissions.map(m => m.name).join(", ") || "None"}
            onClick={() => setStateFilter("ACTIVE")}
          />
          <SummaryCard
            title="Pending Review"
            value={String(pendingReview.length)}
            trendValue={pendingReview.length > 0 ? `${pendingReview.length}` : undefined}
            trendDirection="up"
            trendLabel="awaiting action"
            subtitle={pendingReview.map(m => m.name).join(", ") || "None"}
            onClick={() => setStateFilter("PLANNED")}
          />
          <SummaryCard
            title="Abortable Now"
            value={String(abortable.length)}
            subtitle="Missions in abort window"
            onClick={() => { setShowNeedsActionOnly(true); }}
          />
          <SummaryCard
            title="Deviation Incidents"
            value={String(deviationCount)}
            trendValue={deviations.length > 0 ? `${Math.round((deviationCount / deviations.length) * 100)}%` : undefined}
            trendDirection="down"
            trendLabel="open rate"
            subtitle={`${deviations.length} total · ${deviations.filter(d => d.status === "Resolved").length} resolved`}
          />
        </div>

        {/* Latency KPI row */}
        <div className="grid" style={{ gridTemplateColumns: "repeat(4, 1fr)", gap: "var(--space-4)" }}>
          <LatencyKPI label="Detected → Created" value={`${latencies.detected2Created}m`} benchmark="< 10m" ok={latencies.detected2Created <= 10} />
          <LatencyKPI label="Created → Dispatched" value={`${latencies.created2Dispatched}m`} benchmark="< 5m" ok={latencies.created2Dispatched <= 5} />
          <LatencyKPI label="Dispatched → Accepted" value={`${latencies.dispatched2Accepted}m`} benchmark="< 3m" ok={latencies.dispatched2Accepted <= 3} />
          <LatencyKPI label="Active → Outcome" value={`${latencies.active2Completed}m`} benchmark="< 30m" ok={latencies.active2Completed <= 30} />
        </div>

        {/* ================================================================ */}
        {/*  B) MISSION LIFECYCLE FUNNEL + C) OPERATIONAL TEMPO side by side */}
        {/* ================================================================ */}
        <div className="grid" style={{ gridTemplateColumns: "1fr 1fr", gap: "var(--space-4)" }}>
          {/* Funnel */}
          <div style={cardStyle}>
            <div style={{ padding: "var(--space-5) var(--space-5) var(--space-3)" }}>
              <div style={sectionTitle}>Mission Lifecycle Funnel</div>
              <div style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", fontFamily: FG, marginTop: 4 }}>
                Detected → Completed breakdown
              </div>
            </div>
            <div style={{ padding: "0 var(--space-5) var(--space-5)", display: "flex", flexDirection: "column", gap: 8 }}>
              {funnelStages.map(stage => (
                <button
                  key={stage.stage}
                  onClick={() => {
                    if (stage.stage.includes("Missions")) {
                      const stateMap: Record<string, string> = {
                        "Missions Created": "all",
                        "Missions Approved": "all",
                        "Missions Dispatched": "DISPATCHED",
                        "Missions Active": "ACTIVE",
                      };
                      setStateFilter(stateMap[stage.stage] || "all");
                    }
                  }}
                  style={{
                    display: "flex", alignItems: "center", gap: "var(--space-3)",
                    border: "none", background: "none", cursor: "pointer",
                    padding: "4px 0", fontFamily: FG, width: "100%", textAlign: "left",
                  }}
                >
                  <span style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", width: 120, flexShrink: 0 }}>
                    {stage.stage}
                  </span>
                  <div style={{ flex: 1, height: 20, backgroundColor: "var(--secondary)", borderRadius: 4, overflow: "hidden", position: "relative" }}>
                    <div style={{
                      height: "100%",
                      width: `${Math.max((stage.count / maxFunnel) * 100, 4)}%`,
                      backgroundColor: stage.color,
                      borderRadius: 4,
                      transition: "width 600ms ease-out",
                      display: "flex", alignItems: "center", justifyContent: "flex-end", paddingRight: 8,
                    }}>
                      {stage.count > 0 && (
                        <span style={{ fontSize: 12, fontWeight: 700, color: "white" }}>{stage.count}</span>
                      )}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Operational Tempo */}
          <div style={cardStyle}>
            <div style={{ padding: "var(--space-5) var(--space-5) var(--space-3)" }}>
              <div style={sectionTitle}>Operational Tempo</div>
              <div style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", fontFamily: FG, marginTop: 4 }}>
                Mission throughput over time
              </div>
            </div>
            <div style={{ padding: "0 var(--space-3) var(--space-4)" }}>
              {chartReady && (
                <ResponsiveContainer width="100%" height={220}>
                  <AreaChart data={missionThroughputData} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                    <XAxis dataKey="day" tick={tick} axisLine={false} tickLine={false} />
                    <YAxis tick={tick} axisLine={false} tickLine={false} allowDecimals={false} />
                    <RechartsTooltip contentStyle={ttStyle} />
                    <Legend wrapperStyle={legStyle} />
                    <Area type="monotone" dataKey="created" stroke="#6172F3" fill="rgba(97,114,243,0.1)" strokeWidth={2} name="Created" />
                    <Area type="monotone" dataKey="approved" stroke="var(--chart-amber)" fill="rgba(245,158,11,0.08)" strokeWidth={2} name="Approved" />
                    <Area type="monotone" dataKey="completed" stroke="#22c55e" fill="rgba(34,197,94,0.08)" strokeWidth={2} name="Completed" />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>

        {/* ================================================================ */}
        {/*  D) LATENCY BREAKDOWN                                            */}
        {/* ================================================================ */}
        <div style={cardStyle}>
          <div style={{ padding: "var(--space-5) var(--space-5) var(--space-3)" }}>
            <div style={sectionTitle}>Latency Breakdown — Where Time Is Spent</div>
            <div style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", fontFamily: FG, marginTop: 4 }}>
              Avg minutes per lifecycle stage · Click a stage to filter to slowest missions
            </div>
          </div>
          <div style={{ padding: "0 var(--space-5) var(--space-5)", display: "flex", flexDirection: "column", gap: 8 }}>
            {latencyBreakdown.map(stage => (
              <div key={stage.label} style={{ display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
                <span style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", fontFamily: FG, width: 160, flexShrink: 0 }}>
                  {stage.label}
                </span>
                <div style={{ flex: 1, height: 24, backgroundColor: "var(--secondary)", borderRadius: 4, overflow: "hidden", position: "relative" }}>
                  <div style={{
                    height: "100%",
                    width: `${Math.max((stage.avg / maxLatency) * 100, 6)}%`,
                    backgroundColor: stage.color,
                    borderRadius: 4,
                    transition: "width 600ms ease-out",
                    display: "flex", alignItems: "center", paddingLeft: 8,
                  }}>
                    <span style={{ fontSize: 12, fontWeight: 700, color: "white" }}>
                      {stage.avg}m
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ================================================================ */}
        {/*  E) NEEDS ACTION NOW                                             */}
        {/* ================================================================ */}
        {needsAction.length > 0 && (
          <div style={{ ...cardStyle, borderColor: "rgba(239,68,68,0.2)" }}>
            <div style={{
              padding: "var(--space-4) var(--space-5)",
              borderBottom: "1px solid var(--border)",
              display: "flex", alignItems: "center", gap: "var(--space-3)",
              backgroundColor: "rgba(239,68,68,0.03)",
            }}>
              <AlertTriangle style={{ width: 16, height: 16, color: "var(--chart-red)" }} />
              <span style={{ ...sectionTitle, color: "var(--chart-red)" }}>Needs Action Now</span>
              <StatusBadge label={`${needsAction.length} items`} color="error" />
            </div>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr>
                    <th style={colHdr}>Mission</th>
                    <th style={colHdr}>Threat</th>
                    <th style={colHdr}>State</th>
                    <th style={colHdr}>Elapsed</th>
                    <th style={colHdr}>Reason</th>
                    <th style={colHdr}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {needsAction.map(({ mission: m, reason, primaryCta, secondaryCta }) => {
                    const t = threatForMission(m);
                    return (
                      <tr
                        key={`${m.id}-${reason.slice(0, 20)}`}
                        style={{ cursor: "pointer" }}
                        onClick={() => openMissionPanel(m.id)}
                        onMouseEnter={e => { (e.currentTarget as HTMLTableRowElement).style.backgroundColor = "var(--secondary)"; }}
                        onMouseLeave={e => { (e.currentTarget as HTMLTableRowElement).style.backgroundColor = ""; }}
                      >
                        <td style={cellStyle}>
                          <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
                            <span style={{ fontWeight: 600 }}>{m.name}</span>
                            <span style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)" }}>{m.id}</span>
                          </div>
                        </td>
                        <td style={cellStyle}>
                          <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
                            <span>{m.linked_threat_id}</span>
                            {t && <StatusBadge label={t.priorityTier} color={severityColor(t.priorityTier)} />}
                          </div>
                        </td>
                        <td style={cellStyle}>
                          <StatusBadge label={m.strike_state} color={strikeStateColor(m.strike_state)} />
                        </td>
                        <td style={mutedCell}>{elapsedInState(m)}</td>
                        <td style={{ ...cellStyle, maxWidth: 280, whiteSpace: "normal", lineHeight: "16px" }}>
                          <span style={{ fontSize: "var(--text-2xs)", color: "var(--chart-red)" }}>{reason}</span>
                        </td>
                        <td style={cellStyle}>
                          <div style={{ display: "flex", gap: "var(--space-2)" }} onClick={e => e.stopPropagation()}>
                            <ActionBtn
                              label={primaryCta}
                              primary
                              onClick={() => {
                                openMissionPanel(m.id);
                                toast.success(`${primaryCta} → ${m.name}`);
                              }}
                            />
                            <ActionBtn
                              label={secondaryCta}
                              danger={secondaryCta === "Abort" || secondaryCta === "Hold"}
                              onClick={() => {
                                openMissionPanel(m.id);
                                toast.info(`${secondaryCta} → ${m.name}`);
                              }}
                            />
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ================================================================ */}
        {/*  F) MAIN MISSIONS TABLE                                          */}
        {/* ================================================================ */}
        <div style={cardStyle}>
          <div style={{
            padding: "var(--space-4) var(--space-5)",
            borderBottom: "1px solid var(--border)",
            display: "flex", alignItems: "center", justifyContent: "space-between",
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
              <span style={sectionTitle}>All Missions</span>
              <StatusBadge label={`${sortedMissions.length}`} color="gray" />
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
              <ActionBtn label="Export" icon={<Download style={{ width: 12, height: 12 }} />} onClick={() => toast.info("Export started")} />
            </div>
          </div>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr>
                  <SortTh label="Mission" col="name" sort={tableSort} onSort={handleSort} />
                  <th style={colHdr}>Linked Threat</th>
                  <FilterTh
                    label="Severity" col="priorityTier" sort={tableSort} onSort={handleSort}
                    values={severityValues} selected={severityFilter} onSelect={setSeverityFilter}
                  />
                  <FilterTh
                    label="State" col="strike_state" sort={tableSort} onSort={handleSort}
                    values={stateValues} selected={stateFilter} onSelect={setStateFilter}
                  />
                  <th style={colHdr}>Created By</th>
                  <th style={colHdr}>Assignee</th>
                  <th style={colHdr}>P(N)</th>
                  <th style={colHdr}>Time Window</th>
                  <SortTh label="Priority" col="mission_priority" sort={tableSort} onSort={handleSort} />
                  <th style={colHdr}>Deviations</th>
                  <th style={colHdr}>Outcome</th>
                  <th style={colHdr}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {sortedMissions.map(m => {
                  const t = threatForMission(m);
                  const mDevs = deviations.filter(d => d.missionId === m.id);
                  const isAI = m.timeline.some(e => e.actor === "AI Engine");

                  return (
                    <tr
                      key={m.id}
                      style={{ cursor: "pointer" }}
                      onClick={() => openMissionPanel(m.id)}
                      onMouseEnter={e => { (e.currentTarget as HTMLTableRowElement).style.backgroundColor = "var(--secondary)"; }}
                      onMouseLeave={e => { (e.currentTarget as HTMLTableRowElement).style.backgroundColor = ""; }}
                    >
                      <td style={cellStyle}>
                        <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
                          <span style={{ fontWeight: 600 }}>{m.name}</span>
                          <span style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)" }}>{m.id}</span>
                        </div>
                      </td>
                      <td style={mutedCell}>{m.linked_threat_id}</td>
                      <td style={cellStyle}>
                        <StatusBadge label={m.priorityTier} color={severityColor(m.priorityTier)} />
                      </td>
                      <td style={cellStyle}>
                        <StatusBadge label={m.strike_state} color={strikeStateColor(m.strike_state)} />
                      </td>
                      <td style={mutedCell}>
                        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                          {isAI && <Zap style={{ width: 10, height: 10, color: "#6172F3" }} />}
                          <span>{isAI ? "Strike AI" : "Human"}</span>
                        </div>
                      </td>
                      <td style={cellStyle}>{m.assignee}</td>
                      <td style={cellStyle}>
                        <span style={{ fontVariantNumeric: "tabular-nums", fontWeight: 600 }}>
                          {Math.round(m.expected_neutralization_probability * 100)}%
                        </span>
                      </td>
                      <td style={mutedCell}>
                        <span style={{ fontSize: "var(--text-2xs)" }}>
                          {new Date(m.timeWindow.start).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}
                          {" — "}
                          {new Date(m.timeWindow.end).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}
                        </span>
                      </td>
                      <td style={cellStyle}>
                        <span style={{ fontVariantNumeric: "tabular-nums" }}>{m.mission_priority}</span>
                      </td>
                      <td style={cellStyle}>
                        {mDevs.length > 0 ? (
                          <StatusBadge
                            label={`${mDevs.length}`}
                            color={mDevs.some(d => d.status === "New") ? "error" : "warning"}
                          />
                        ) : (
                          <span style={{ color: "var(--muted-foreground)" }}>—</span>
                        )}
                      </td>
                      <td style={cellStyle}>
                        {m.outcome ? (
                          <StatusBadge
                            label={m.outcome}
                            color={m.outcome === "Neutralised" ? "success" : m.outcome === "Aborted" ? "error" : "warning"}
                          />
                        ) : (
                          <span style={{ color: "var(--muted-foreground)" }}>—</span>
                        )}
                      </td>
                      <td style={cellStyle}>
                        <div style={{ display: "flex", gap: "var(--space-2)" }} onClick={e => e.stopPropagation()}>
                          <button
                            onClick={() => openMissionPanel(m.id)}
                            title="Open details"
                            style={iconBtnStyle}
                          >
                            <Eye style={{ width: 12, height: 12 }} />
                          </button>
                          <button
                            onClick={() => jumpToMap(m.id)}
                            title="Jump to Map"
                            style={iconBtnStyle}
                          >
                            <MapPin style={{ width: 12, height: 12 }} />
                          </button>
                          {(m.strike_state === "ACTIVE" || m.strike_state === "DISPATCHED") && (
                            <button
                              onClick={() => toast.error(`Abort ${m.name}? Confirm in detail panel.`)}
                              title="Abort"
                              style={{ ...iconBtnStyle, color: "var(--chart-red)" }}
                            >
                              <Ban style={{ width: 12, height: 12 }} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {sortedMissions.length === 0 && (
                  <tr>
                    <td colSpan={12} style={{ ...mutedCell, textAlign: "center", padding: "var(--space-8)" }}>
                      No missions match the current filters
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* ================================================================ */}
        {/*  G) MISSION OUTCOMES & QUALITY (AAR Rollup)                      */}
        {/* ================================================================ */}
        <div className="grid" style={{ gridTemplateColumns: "repeat(5, 1fr)", gap: "var(--space-4)" }}>
          <QualityCard
            icon={<CheckCircle style={{ width: 16, height: 16, color: "#22c55e" }} />}
            label="Neutralised Rate"
            value={`${neutralisedRate}%`}
            detail={`${completedMissions.filter(m => m.outcome === "Neutralised").length} of ${completedMissions.length} completed`}
          />
          <QualityCard
            icon={<XCircle style={{ width: 16, height: 16, color: "var(--chart-red)" }} />}
            label="Abort Rate"
            value={`${abortRate}%`}
            detail={`${filtered.filter(m => m.strike_state === "ABORTED").length} of ${filtered.length} total`}
          />
          <QualityCard
            icon={<Activity style={{ width: 16, height: 16, color: "var(--chart-amber)" }} />}
            label="Avg Deviations"
            value={avgDeviationsPerMission}
            detail="per mission"
          />
          <QualityCard
            icon={<AlertTriangle style={{ width: 16, height: 16, color: "var(--chart-indigo)" }} />}
            label="Top Deviation"
            value={mostCommonDeviation ? mostCommonDeviation[0] : "—"}
            detail={mostCommonDeviation ? `${mostCommonDeviation[1]} occurrences` : ""}
            onClick={() => {
              if (mostCommonDeviation) {
                navigate("/notifications");
                toast.info(`Filtered to ${mostCommonDeviation[0]} deviations`);
              }
            }}
          />
          <QualityCard
            icon={<FileText style={{ width: 16, height: 16, color: "var(--muted-foreground)" }} />}
            label="Incomplete AAR"
            value={String(incompleteAAR.length)}
            detail="auto-generated, not reviewed"
            onClick={() => {
              navigate("/reports");
              toast.info("Filtered to incomplete AARs");
            }}
          />
        </div>
    </div>
  );
}

/* ================================================================== */
/*  Sub-components                                                    */
/* ================================================================== */

function LatencyKPI({ label, value, benchmark, ok }: { label: string; value: string; benchmark: string; ok: boolean }) {
  return (
    <div style={{
      ...cardStyle,
      padding: "var(--space-4) var(--space-5)",
      display: "flex", flexDirection: "column", gap: "var(--space-2)",
    }}>
      <div style={{ fontSize: "var(--text-2xs)", fontFamily: FG, color: "var(--muted-foreground)", textTransform: "uppercase", letterSpacing: "0.04em" }}>
        {label}
      </div>
      <div style={{ display: "flex", alignItems: "baseline", gap: "var(--space-2)" }}>
        <span style={{
          fontSize: "var(--text-xl)", fontWeight: 700, fontFamily: FG,
          color: ok ? "var(--foreground)" : "var(--chart-red)",
          letterSpacing: "-0.02em",
        }}>
          {value}
        </span>
        <span style={{ fontSize: "var(--text-2xs)", color: ok ? "var(--muted-foreground)" : "var(--chart-red)", fontFamily: FG }}>
          SLA {benchmark}
        </span>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
        {ok ? (
          <CheckCircle style={{ width: 10, height: 10, color: "#22c55e" }} />
        ) : (
          <AlertTriangle style={{ width: 10, height: 10, color: "var(--chart-red)" }} />
        )}
        <span style={{ fontSize: "var(--text-2xs)", fontFamily: FG, color: ok ? "#22c55e" : "var(--chart-red)" }}>
          {ok ? "Within SLA" : "Exceeds SLA"}
        </span>
      </div>
    </div>
  );
}

function QualityCard({ icon, label, value, detail, onClick }: {
  icon: React.ReactNode; label: string; value: string; detail: string; onClick?: () => void;
}) {
  return (
    <div
      style={{
        ...cardStyle,
        padding: "var(--space-5)",
        display: "flex", flexDirection: "column", gap: "var(--space-2)",
        cursor: onClick ? "pointer" : undefined,
      }}
      onClick={onClick}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)", marginBottom: "var(--space-1)" }}>
        {icon}
        <span style={{ fontSize: "var(--text-2xs)", fontFamily: FG, color: "var(--muted-foreground)", textTransform: "uppercase", letterSpacing: "0.04em" }}>
          {label}
        </span>
      </div>
      <div style={{ fontSize: "var(--text-lg)", fontWeight: 700, fontFamily: FG, color: "var(--foreground)", letterSpacing: "-0.02em" }}>
        {value}
      </div>
      <div style={{ fontSize: "var(--text-2xs)", fontFamily: FG, color: "var(--muted-foreground)" }}>
        {detail}
      </div>
    </div>
  );
}

function ActionBtn({ label, primary, danger, icon, onClick }: {
  label: string; primary?: boolean; danger?: boolean; icon?: React.ReactNode; onClick: () => void;
}) {
  const bg = primary ? "#6172F3" : danger ? "var(--chart-red)" : "transparent";
  const fg = primary || danger ? "white" : "var(--foreground)";
  const border = primary || danger ? "none" : "1px solid var(--border)";
  return (
    <button
      onClick={onClick}
      style={{
        fontSize: "var(--text-2xs)", fontWeight: 600, fontFamily: FG,
        color: fg, backgroundColor: bg, border,
        borderRadius: "var(--radius)", padding: "4px 12px",
        cursor: "pointer", display: "flex", alignItems: "center", gap: 4,
        whiteSpace: "nowrap",
      }}
    >
      {icon}{label}
    </button>
  );
}

function SortTh({ label, col, sort, onSort }: {
  label: string; col: string;
  sort: { col: string; dir: "asc" | "desc" };
  onSort: (col: string) => void;
}) {
  const active = sort.col === col;
  return (
    <th
      style={{ ...colHdr, cursor: "pointer", userSelect: "none" }}
      onClick={() => onSort(col)}
    >
      <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
        {label}
        {active && (
          <span style={{ fontSize: 8 }}>{sort.dir === "asc" ? "▲" : "▼"}</span>
        )}
      </span>
    </th>
  );
}

/* Header column-filter (funnel) — mirrors EdgeTable's per-column filter:
   a ListFilter icon opening an "All" + distinct-values single-select popover. */
function FilterTh({ label, col, sort, onSort, values, selected, onSelect }: {
  label: string; col: string;
  sort: { col: string; dir: "asc" | "desc" };
  onSort: (col: string) => void;
  values: string[];
  selected: string;   // "all" when no filter
  onSelect: (v: string) => void;
}) {
  const [open, setOpen] = React.useState(false);
  const active = selected !== "all";
  const sortActive = sort.col === col;
  return (
    <th style={{ ...colHdr, position: "relative" }}>
      <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
        <span
          style={{ cursor: onSort ? "pointer" : "default", userSelect: "none", display: "inline-flex", alignItems: "center", gap: 4 }}
          onClick={() => onSort(col)}
        >
          {label}
          {sortActive && <span style={{ fontSize: 8 }}>{sort.dir === "asc" ? "▲" : "▼"}</span>}
        </span>
        <button
          aria-label={`Filter ${label}`}
          onClick={e => { e.stopPropagation(); setOpen(o => !o); }}
          style={{
            display: "inline-flex", alignItems: "center", justifyContent: "center",
            width: 18, height: 18, padding: 0, border: "none", cursor: "pointer",
            borderRadius: "var(--radius-tag)", backgroundColor: "transparent",
            color: active ? "#5B5BD6" : "var(--muted-foreground)",
          }}
        >
          <ListFilter size={13} style={{ opacity: active ? 1 : 0.6 }} />
        </button>
      </span>
      {open && (
        <>
          <div onMouseDown={() => setOpen(false)} style={{ position: "fixed", inset: 0, zIndex: 90 }} />
          <div
            onClick={e => e.stopPropagation()}
            style={{
              position: "absolute", top: "calc(100% + 4px)", left: 0, zIndex: 91,
              minWidth: 160, maxHeight: 264, overflowY: "auto",
              backgroundColor: "var(--card)", border: "1px solid var(--edge-gray-200)",
              borderRadius: "var(--radius-card)", boxShadow: "0 12px 32px rgba(16,24,40,0.12)",
              padding: 4, fontFamily: FG, textTransform: "none", letterSpacing: "normal",
            }}
          >
            {[{ v: "all", l: "All" }, ...values.map(v => ({ v, l: v }))].map(({ v, l }) => {
              const isActive = selected === v;
              return (
                <div
                  key={v}
                  onClick={() => { onSelect(v); setOpen(false); }}
                  className="edge-filter-row"
                  style={{
                    display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8,
                    height: 32, padding: "0 8px", borderRadius: "var(--radius-button)", cursor: "pointer",
                    fontSize: 13, fontWeight: isActive ? 600 : 400, color: "var(--foreground)",
                  }}
                >
                  <span style={{ whiteSpace: "nowrap" }}>{l}</span>
                  {isActive && <Check size={14} style={{ color: "#5B5BD6", flexShrink: 0 }} />}
                </div>
              );
            })}
          </div>
        </>
      )}
    </th>
  );
}

const iconBtnStyle: React.CSSProperties = {
  width: 24, height: 24, borderRadius: "var(--radius)", border: "1px solid var(--border)",
  backgroundColor: "transparent", cursor: "pointer", display: "flex",
  alignItems: "center", justifyContent: "center", color: "var(--muted-foreground)",
  flexShrink: 0,
};

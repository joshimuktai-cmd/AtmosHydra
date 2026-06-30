/**
 * Ask Atmos AI Page — AI-powered chatbot for operational data queries.
 *
 * All styling via CSS variables. Figtree only. 4px grid. Max 4px radius.
 */

import React, { useState, useMemo, useRef, useEffect, useId } from "react";
import {
  Search, Sparkles, ArrowUpRight, ThumbsUp, ThumbsDown, Copy, Download,
  ChevronDown, Home, TrendingUp, AlertTriangle, CheckCircle, XCircle, Clock,
  Shield, Target, Zap,
} from "lucide-react";
import { PageHeader, SegmentedControl } from "../shared/PageHeader";
import { StatusBadge } from "../shared/StatusBadge";
import { elevateReports, elevateRecommendations } from "../../data/mock-data";
import type { BadgeColorFamily } from "../shared/StatusBadge";
import {
  BarChart, Bar, XAxis, YAxis, ResponsiveContainer,
  Tooltip as RechartsTooltip, LineChart, Line, PieChart, Pie, Cell,
  AreaChart, Area,
} from "recharts";

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */

const FG = "'Figtree', sans-serif";

const CHART_COLORS = {
  indigo: "rgba(97, 114, 243, 1)",
  violet: "rgba(97, 114, 243, 1)",
  cyan: "rgba(6, 182, 212, 1)",
  blue: "rgba(59, 130, 246, 1)",
  amber: "rgba(245, 158, 11, 1)",
  red: "rgba(239, 68, 68, 1)",
  green: "rgba(34, 197, 94, 1)",
  slate: "rgba(148, 163, 184, 1)",
};

const RC = {
  border: "rgba(226, 232, 240, 1)",
  mutedFg: "rgba(100, 116, 139, 1)",
};

/* ================================================================== */
/*  ASK ATMOS AI TAB  (preserved from original chatbot Q&A interface)  */
/* ================================================================== */

type Category = "All" | "Analysis" | "Missions" | "Forecast" | "Reports";


interface AIQuestion {
  id: string;
  question: string;
  category: Category;
  answer: AnswerBlock[];
}

type AnswerBlock =
  | { type: "text"; content: string }
  | { type: "table"; title: string; headers: string[]; rows: string[][] }
  | { type: "bar-chart"; title: string; data: Record<string, unknown>[]; keys: string[]; xKey: string; colors: string[] }
  | { type: "line-chart"; title: string; data: Record<string, unknown>[]; keys: string[]; xKey: string; colors: string[] }
  | { type: "pie-chart"; title: string; data: { name: string; value: number; color: string }[] }
  | { type: "area-chart"; title: string; data: Record<string, unknown>[]; keys: string[]; xKey: string; colors: string[] }
  | { type: "kv"; title: string; pairs: { label: string; value: string }[] }
  | { type: "map-image"; title: string; description: string };

const questions: AIQuestion[] = [
  {
    id: "q1",
    question: "Show all active missions in my current area for the next 60 minutes, sorted by risk.",
    category: "Missions",
    answer: [
      { type: "text", content: "There are 6 active missions in the CENTCOM AOR within the next 60 minutes. Here's a breakdown sorted by risk level:" },
      {
        type: "table",
        title: "Active Missions — Next 60 Min",
        headers: ["Mission", "Type", "Risk", "ETA", "Assets", "Status"],
        rows: [
          ["FALCON STRIKE-7", "ISR", "Critical", "12 min", "3 UAS", "In Progress"],
          ["SHADOW RECON-4", "Surveillance", "High", "18 min", "2 UAS", "In Progress"],
          ["HORIZON WATCH-12", "Patrol", "High", "24 min", "4 UAS", "Waypoint 3/7"],
          ["DELTA SWEEP-9", "Counter-UAS", "Medium", "31 min", "2 C-UAS", "Holding"],
          ["OVERWATCH-15", "ISR", "Medium", "42 min", "1 UAS", "Enroute"],
          ["ECHO RELAY-3", "Comms Relay", "Low", "55 min", "1 UAS", "Loiter"],
        ],
      },
    ],
  },
  {
    id: "q2",
    question: "Where are the highest conflict hotspots today between drone corridors and counter-drone zones?",
    category: "Analysis",
    answer: [
      { type: "text", content: "Analysis of today's airspace conflicts identified 4 primary hotspot zones where drone corridors intersect with counter-drone engagement envelopes:" },
      {
        type: "map-image",
        title: "Conflict Hotspot Heatmap",
        description: "4 zones identified with overlap between active UAS corridors and C-UAS engagement zones. Highest density near Sector 7-Alpha (3 concurrent conflicts).",
      },
      {
        type: "bar-chart",
        title: "Conflicts by Sector",
        data: [
          { sector: "Sector 7-A", conflicts: 8, resolved: 5 },
          { sector: "Sector 3-B", conflicts: 6, resolved: 4 },
          { sector: "Sector 12-C", conflicts: 5, resolved: 5 },
          { sector: "Sector 9-D", conflicts: 4, resolved: 2 },
          { sector: "Sector 1-E", conflicts: 2, resolved: 2 },
        ],
        keys: ["conflicts", "resolved"],
        xKey: "sector",
        colors: [CHART_COLORS.red, CHART_COLORS.green],
      },
    ],
  },
  {
    id: "q3",
    question: "How has airspace load changed hour-by-hour in the last 24 hours?",
    category: "Forecast",
    answer: [
      { type: "text", content: "Airspace load peaked at 14:00 UTC with 47 concurrent operations. Current load is at 62% of maximum capacity." },
      {
        type: "area-chart",
        title: "24-Hour Airspace Load",
        data: Array.from({ length: 24 }, (_, i) => ({
          hour: `${String(i).padStart(2, "0")}:00`,
          operations: [15, 12, 10, 9, 11, 14, 20, 28, 34, 38, 41, 43, 45, 46, 47, 44, 40, 36, 31, 26, 22, 19, 17, 16][i],
          capacity: 50,
        })),
        keys: ["operations", "capacity"],
        xKey: "hour",
        colors: [CHART_COLORS.indigo, CHART_COLORS.slate],
      },
    ],
  },
  {
    id: "q4",
    question: "What is the current asset utilization rate across all UAS platforms?",
    category: "Analysis",
    answer: [
      { type: "text", content: "Overall fleet utilization is at 73.4%. Reconnaissance platforms are the most heavily utilized at 89%." },
      {
        type: "pie-chart",
        title: "Fleet Utilization by Type",
        data: [
          { name: "ISR / Recon", value: 89, color: CHART_COLORS.indigo },
          { name: "Strike", value: 72, color: CHART_COLORS.cyan },
          { name: "Logistics", value: 65, color: CHART_COLORS.amber },
          { name: "C-UAS", value: 81, color: CHART_COLORS.green },
          { name: "Comms Relay", value: 54, color: CHART_COLORS.violet },
        ],
      },
      {
        type: "kv",
        title: "Fleet Summary",
        pairs: [
          { label: "Total Active Assets", value: "42 / 57" },
          { label: "Avg Flight Hours Today", value: "4.2 hrs" },
          { label: "Maintenance Queue", value: "8 units" },
          { label: "Ready Reserve", value: "7 units" },
        ],
      },
    ],
  },
  {
    id: "q5",
    question: "Compare mission success rates across the last 7 days by mission type.",
    category: "Reports",
    answer: [
      { type: "text", content: "ISR missions have the highest success rate at 94%, while Counter-UAS operations show the most variance." },
      {
        type: "bar-chart",
        title: "7-Day Mission Success Rate by Type",
        data: [
          { day: "Mon", ISR: 92, Strike: 88, CUAS: 75, Patrol: 90 },
          { day: "Tue", ISR: 95, Strike: 82, CUAS: 80, Patrol: 88 },
          { day: "Wed", ISR: 91, Strike: 90, CUAS: 72, Patrol: 95 },
          { day: "Thu", ISR: 97, Strike: 85, CUAS: 85, Patrol: 91 },
          { day: "Fri", ISR: 93, Strike: 91, CUAS: 78, Patrol: 87 },
          { day: "Sat", ISR: 96, Strike: 87, CUAS: 82, Patrol: 93 },
          { day: "Sun", ISR: 94, Strike: 89, CUAS: 79, Patrol: 90 },
        ],
        keys: ["ISR", "Strike", "CUAS", "Patrol"],
        xKey: "day",
        colors: [CHART_COLORS.indigo, CHART_COLORS.cyan, CHART_COLORS.red, CHART_COLORS.amber],
      },
    ],
  },
  {
    id: "q6",
    question: "Show me the threat detection timeline for the last 12 hours.",
    category: "Analysis",
    answer: [
      { type: "text", content: "38 threat detections in the last 12 hours. Peak activity occurred between 08:00-10:00 UTC with 12 detections. Classification accuracy was 91%." },
      {
        type: "line-chart",
        title: "Threat Detections — 12hr Timeline",
        data: Array.from({ length: 12 }, (_, i) => ({
          hour: `${String(i + 6).padStart(2, "0")}:00`,
          detections: [2, 4, 6, 5, 8, 4, 3, 2, 1, 3, 2, 1][i],
          classified: [2, 3, 5, 5, 7, 4, 3, 2, 1, 3, 2, 1][i],
          neutralized: [1, 2, 4, 3, 6, 3, 2, 1, 1, 2, 1, 1][i],
        })),
        keys: ["detections", "classified", "neutralized"],
        xKey: "hour",
        colors: [CHART_COLORS.red, CHART_COLORS.amber, CHART_COLORS.green],
      },
    ],
  },
  {
    id: "q7",
    question: "What is the predicted airspace congestion for the next 6 hours?",
    category: "Forecast",
    answer: [
      { type: "text", content: "Based on scheduled operations and current traffic patterns, moderate congestion is expected between 16:00-18:00 UTC in Sectors 3-B and 7-A." },
      {
        type: "area-chart",
        title: "Predicted Congestion — Next 6 Hours",
        data: [
          { time: "Now", predicted: 34, threshold: 45 },
          { time: "+1h", predicted: 38, threshold: 45 },
          { time: "+2h", predicted: 42, threshold: 45 },
          { time: "+3h", predicted: 48, threshold: 45 },
          { time: "+4h", predicted: 44, threshold: 45 },
          { time: "+5h", predicted: 36, threshold: 45 },
          { time: "+6h", predicted: 30, threshold: 45 },
        ],
        keys: ["predicted", "threshold"],
        xKey: "time",
        colors: [CHART_COLORS.indigo, CHART_COLORS.red],
      },
      {
        type: "kv",
        title: "Congestion Summary",
        pairs: [
          { label: "Peak Expected", value: "+3h (48 ops)" },
          { label: "Capacity Threshold", value: "45 ops" },
          { label: "Risk Windows", value: "2 (16:00-18:00)" },
          { label: "Recommended Action", value: "Defer 3 non-critical missions" },
        ],
      },
    ],
  },
  {
    id: "q8",
    question: "Generate a readiness report for all counter-drone systems.",
    category: "Reports",
    answer: [
      { type: "text", content: "Counter-drone system readiness is at 82% overall. 2 systems are in maintenance, 1 is degraded." },
      {
        type: "table",
        title: "C-UAS System Readiness",
        headers: ["System", "Type", "Status", "Uptime", "Last Check", "Coverage"],
        rows: [
          ["SENTINEL-1", "RF Jammer", "Operational", "99.2%", "2h ago", "Sector 7-A"],
          ["SENTINEL-2", "RF Jammer", "Operational", "97.8%", "4h ago", "Sector 3-B"],
          ["INTERCEPTOR-3", "Kinetic", "Maintenance", "\u2014", "Scheduled", "Sector 12-C"],
          ["SKYSHIELD-4", "Directed Energy", "Degraded", "84.1%", "1h ago", "Sector 9-D"],
          ["SENTINEL-5", "RF Jammer", "Operational", "98.5%", "30m ago", "Sector 1-E"],
          ["INTERCEPTOR-6", "Kinetic", "Maintenance", "\u2014", "In Progress", "Sector 7-A"],
        ],
      },
      {
        type: "pie-chart",
        title: "Readiness Distribution",
        data: [
          { name: "Operational", value: 4, color: CHART_COLORS.green },
          { name: "Degraded", value: 1, color: CHART_COLORS.amber },
          { name: "Maintenance", value: 2, color: CHART_COLORS.slate },
        ],
      },
    ],
  },
  {
    id: "q9",
    question: "Rank the top 5 most utilized airspace corridors this week.",
    category: "Analysis",
    answer: [
      { type: "text", content: "Corridor Alpha-7 leads with 142 transits this week, operating at 94% capacity." },
      {
        type: "bar-chart",
        title: "Top 5 Corridors — Weekly Utilization",
        data: [
          { corridor: "Alpha-7", transits: 142, capacity: 150 },
          { corridor: "Bravo-3", transits: 128, capacity: 150 },
          { corridor: "Charlie-9", transits: 97, capacity: 120 },
          { corridor: "Delta-1", transits: 85, capacity: 100 },
          { corridor: "Echo-5", transits: 72, capacity: 110 },
        ],
        keys: ["transits", "capacity"],
        xKey: "corridor",
        colors: [CHART_COLORS.indigo, CHART_COLORS.slate],
      },
    ],
  },
  {
    id: "q10",
    question: "Provide anomaly detection summary for today's sensor network.",
    category: "Reports",
    answer: [
      { type: "text", content: "14 anomalies detected across the sensor network today. 9 have been resolved, 3 are under investigation, and 2 are pending review." },
      {
        type: "line-chart",
        title: "Anomaly Detections Today",
        data: [
          { hour: "00:00", anomalies: 0, baseline: 1 },
          { hour: "03:00", anomalies: 1, baseline: 1 },
          { hour: "06:00", anomalies: 3, baseline: 1 },
          { hour: "09:00", anomalies: 4, baseline: 2 },
          { hour: "12:00", anomalies: 2, baseline: 2 },
          { hour: "15:00", anomalies: 3, baseline: 1 },
          { hour: "18:00", anomalies: 1, baseline: 1 },
        ],
        keys: ["anomalies", "baseline"],
        xKey: "hour",
        colors: [CHART_COLORS.red, CHART_COLORS.slate],
      },
      {
        type: "kv",
        title: "Anomaly Breakdown",
        pairs: [
          { label: "Total Detected", value: "14" },
          { label: "Resolved", value: "9 (64%)" },
          { label: "Investigating", value: "3" },
          { label: "Pending Review", value: "2" },
          { label: "Avg Response Time", value: "4.2 min" },
          { label: "Sensor Coverage", value: "97.3%" },
        ],
      },
    ],
  },
];

const categories: Category[] = ["All", "Analysis", "Missions", "Forecast", "Reports"];

/* ---- Chat sub-components ---- */

function CategoryTabs({ active, onChange }: { active: Category; onChange: (c: Category) => void }) {
  return (
    <div className="flex items-center" style={{ gap: "var(--space-1)" }}>
      {categories.map((cat) => (
        <button
          key={cat}
          onClick={() => onChange(cat)}
          style={{
            padding: "var(--space-2) var(--space-3)",
            fontSize: "var(--text-sm)",
            fontFamily: FG,
            fontWeight: active === cat ? 600 : 400,
            color: active === cat ? "var(--foreground)" : "var(--muted-foreground)",
            background: "none",
            borderTop: "none",
            borderLeft: "none",
            borderRight: "none",
            borderBottomStyle: "solid",
            borderBottomWidth: "2px",
            borderBottomColor: active === cat ? "var(--foreground)" : "transparent",
            cursor: "pointer",
            borderRadius: 0,
            transition: "all 150ms",
          }}
        >
          {cat}
        </button>
      ))}
    </div>
  );
}

function QuestionRow({ q, onClick }: { q: AIQuestion; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="flex items-center w-full transition-colors"
      style={{
        padding: "var(--space-4)",
        gap: "var(--space-3)",
        background: "none",
        border: "none",
        borderBottom: "1px solid var(--border)",
        cursor: "pointer",
        fontFamily: FG,
        textAlign: "left",
      }}
      onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = "var(--secondary)"; }}
      onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = "transparent"; }}
    >
      <Sparkles style={{ width: 16, height: 16, color: "var(--chart-blue)", flexShrink: 0 }} />
      <span className="flex-1" style={{ fontSize: "var(--text-sm)", color: "var(--foreground)", fontFamily: FG, lineHeight: 1.5 }}>
        {q.question}
      </span>
      <ArrowUpRight style={{ width: 16, height: 16, color: "var(--muted-foreground)", flexShrink: 0 }} />
    </button>
  );
}

/* ---- Answer renderers ---- */

function TextBlock({ content }: { content: string }) {
  return <p style={{ fontSize: "var(--text-base)", color: "var(--foreground)", fontFamily: FG, lineHeight: 1.6 }}>{content}</p>;
}

function TableBlock({ block }: { block: Extract<AnswerBlock, { type: "table" }> }) {
  return (
    <div style={{ borderRadius: "var(--radius)", border: "1px solid var(--border)", overflow: "hidden" }}>
      <div style={{ padding: "var(--space-3) var(--space-4)", borderBottom: "1px solid var(--border)", backgroundColor: "var(--secondary)" }}>
        <span style={{ fontSize: "var(--text-sm)", fontWeight: 600, fontFamily: FG, color: "var(--foreground)" }}>{block.title}</span>
      </div>
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "separate", borderSpacing: 0, fontFamily: FG }}>
          <thead>
            <tr>
              {block.headers.map((h) => (
                <th key={h} style={{ padding: "var(--space-3) var(--space-4)", fontSize: "var(--text-xs)", fontWeight: 500, color: "var(--muted-foreground)", textAlign: "left", borderBottom: "1px solid var(--border)", whiteSpace: "nowrap", textTransform: "uppercase", letterSpacing: "0.04em" }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {block.rows.map((row, ri) => (
              <tr key={ri}>
                {row.map((cell, ci) => (
                  <td key={ci} style={{ padding: "var(--space-3) var(--space-4)", fontSize: "var(--text-sm)", color: ci === 0 ? "var(--foreground)" : "var(--card-foreground)", fontWeight: ci === 0 ? 500 : 400, borderBottom: ri < block.rows.length - 1 ? "1px solid var(--border)" : "none", whiteSpace: "nowrap" }}>
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function BarChartBlock({ block }: { block: Extract<AnswerBlock, { type: "bar-chart" }> }) {
  const chartId = useId();
  return (
    <div style={{ borderRadius: "var(--radius)", border: "1px solid var(--border)", padding: "var(--space-4)" }}>
      <span style={{ fontSize: "var(--text-sm)", fontWeight: 600, fontFamily: FG, color: "var(--foreground)" }}>{block.title}</span>
      <div className="flex items-center" style={{ gap: "var(--space-4)", marginTop: "var(--space-3)" }}>
        {block.keys.map((key, i) => (
          <div key={key} className="flex items-center" style={{ gap: "var(--space-1)" }}>
            <span style={{ width: 8, height: 8, borderRadius: 2, backgroundColor: block.colors[i], flexShrink: 0 }} />
            <span style={{ fontSize: "var(--text-xs)", color: RC.mutedFg, fontFamily: FG }}>{key}</span>
          </div>
        ))}
      </div>
      <div style={{ height: 240, marginTop: "var(--space-2)" }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart id={chartId} data={block.data} margin={{ top: 4, right: 4, bottom: 4, left: 4 }} barGap={2} barCategoryGap="35%">
            <XAxis key="xaxis" dataKey={block.xKey} tick={{ fontSize: 12, fontFamily: FG, fill: RC.mutedFg }} axisLine={{ stroke: RC.border }} tickLine={false} />
            <YAxis key="yaxis" tick={{ fontSize: 12, fontFamily: FG, fill: RC.mutedFg }} axisLine={false} tickLine={false} />
            <RechartsTooltip key="tooltip" contentStyle={{ fontFamily: FG, fontSize: 12, borderRadius: 4, border: `1px solid ${RC.border}` }} />
            {block.keys.map((key, i) => (
              <Bar key={`bar-${key}`} name={key} dataKey={key} fill={block.colors[i]} radius={[3, 3, 0, 0]} barSize={14} />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function LineChartBlock({ block }: { block: Extract<AnswerBlock, { type: "line-chart" }> }) {
  const chartId = useId();
  return (
    <div style={{ borderRadius: "var(--radius)", border: "1px solid var(--border)", padding: "var(--space-4)" }}>
      <span style={{ fontSize: "var(--text-sm)", fontWeight: 600, fontFamily: FG, color: "var(--foreground)" }}>{block.title}</span>
      <div className="flex items-center" style={{ gap: "var(--space-4)", marginTop: "var(--space-3)" }}>
        {block.keys.map((key, i) => (
          <div key={key} className="flex items-center" style={{ gap: "var(--space-1)" }}>
            <span style={{ width: 12, height: 2, backgroundColor: block.colors[i], flexShrink: 0 }} />
            <span style={{ fontSize: "var(--text-xs)", color: RC.mutedFg, fontFamily: FG }}>{key}</span>
          </div>
        ))}
      </div>
      <div style={{ height: 240, marginTop: "var(--space-2)" }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart id={chartId} data={block.data} margin={{ top: 4, right: 4, bottom: 4, left: 4 }}>
            <XAxis key="xaxis" dataKey={block.xKey} tick={{ fontSize: 12, fontFamily: FG, fill: RC.mutedFg }} axisLine={{ stroke: RC.border }} tickLine={false} />
            <YAxis key="yaxis" tick={{ fontSize: 12, fontFamily: FG, fill: RC.mutedFg }} axisLine={false} tickLine={false} />
            <RechartsTooltip key="tooltip" contentStyle={{ fontFamily: FG, fontSize: 12, borderRadius: 4, border: `1px solid ${RC.border}` }} />
            {block.keys.map((key, i) => (
              <Line key={`line-${key}`} name={key} type="monotone" dataKey={key} stroke={block.colors[i]} strokeWidth={2} dot={false} />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function AreaChartBlock({ block }: { block: Extract<AnswerBlock, { type: "area-chart" }> }) {
  const chartId = useId();
  return (
    <div style={{ borderRadius: "var(--radius)", border: "1px solid var(--border)", padding: "var(--space-4)" }}>
      <span style={{ fontSize: "var(--text-sm)", fontWeight: 600, fontFamily: FG, color: "var(--foreground)" }}>{block.title}</span>
      <div className="flex items-center" style={{ gap: "var(--space-4)", marginTop: "var(--space-3)" }}>
        {block.keys.map((key, i) => (
          <div key={key} className="flex items-center" style={{ gap: "var(--space-1)" }}>
            <span style={{ width: 8, height: 8, borderRadius: 2, backgroundColor: block.colors[i], flexShrink: 0, opacity: 0.7 }} />
            <span style={{ fontSize: "var(--text-xs)", color: RC.mutedFg, fontFamily: FG }}>{key}</span>
          </div>
        ))}
      </div>
      <div style={{ height: 240, marginTop: "var(--space-2)" }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart id={chartId} data={block.data} margin={{ top: 4, right: 4, bottom: 4, left: 4 }}>
            <defs>
              {block.keys.map((key, i) => (
                <linearGradient key={`grad-${key}`} id={`${chartId}-fill-${key}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={block.colors[i]} stopOpacity={0.15} />
                  <stop offset="95%" stopColor={block.colors[i]} stopOpacity={0.01} />
                </linearGradient>
              ))}
            </defs>
            <XAxis key="xaxis" dataKey={block.xKey} tick={{ fontSize: 12, fontFamily: FG, fill: RC.mutedFg }} axisLine={{ stroke: RC.border }} tickLine={false} />
            <YAxis key="yaxis" tick={{ fontSize: 12, fontFamily: FG, fill: RC.mutedFg }} axisLine={false} tickLine={false} />
            <RechartsTooltip key="tooltip" contentStyle={{ fontFamily: FG, fontSize: 12, borderRadius: 4, border: `1px solid ${RC.border}` }} />
            {block.keys.map((key, i) => (
              <Area key={`area-${key}`} name={key} type="monotone" dataKey={key} stroke={block.colors[i]} fill={`url(#${chartId}-fill-${key})`} strokeWidth={2} />
            ))}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function PieChartBlock({ block }: { block: Extract<AnswerBlock, { type: "pie-chart" }> }) {
  const chartId = useId();
  return (
    <div style={{ borderRadius: "var(--radius)", border: "1px solid var(--border)", padding: "var(--space-4)" }}>
      <span style={{ fontSize: "var(--text-sm)", fontWeight: 600, fontFamily: FG, color: "var(--foreground)" }}>{block.title}</span>
      <div className="flex items-center" style={{ gap: "var(--space-6)", marginTop: "var(--space-4)" }}>
        <div style={{ width: 180, height: 180 }}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart id={chartId}>
              <Pie data={block.data} cx="50%" cy="50%" innerRadius={45} outerRadius={80} paddingAngle={2} dataKey="value">
                {block.data.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Pie>
              <RechartsTooltip contentStyle={{ fontFamily: FG, fontSize: 12, borderRadius: 4, border: `1px solid ${RC.border}` }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="flex flex-col" style={{ gap: "var(--space-2)" }}>
          {block.data.map((d) => (
            <div key={d.name} className="flex items-center" style={{ gap: "var(--space-2)" }}>
              <span style={{ width: 8, height: 8, borderRadius: "50%", backgroundColor: d.color, flexShrink: 0 }} />
              <span style={{ fontSize: "var(--text-sm)", color: "var(--muted-foreground)", fontFamily: FG }}>{d.name}</span>
              <span style={{ fontSize: "var(--text-sm)", color: "var(--foreground)", fontFamily: FG, fontWeight: 500, marginLeft: "var(--space-2)" }}>{d.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function KVBlock({ block }: { block: Extract<AnswerBlock, { type: "kv" }> }) {
  return (
    <div style={{ borderRadius: "var(--radius)", border: "1px solid var(--border)", overflow: "hidden" }}>
      <div style={{ padding: "var(--space-3) var(--space-4)", borderBottom: "1px solid var(--border)", backgroundColor: "var(--secondary)" }}>
        <span style={{ fontSize: "var(--text-sm)", fontWeight: 600, fontFamily: FG, color: "var(--foreground)" }}>{block.title}</span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 0 }}>
        {block.pairs.map((p, i) => (
          <div key={i} style={{ padding: "var(--space-3) var(--space-4)", borderBottom: i < block.pairs.length - 2 ? "1px solid var(--border)" : "none", borderRight: i % 2 === 0 ? "1px solid var(--border)" : "none" }}>
            <div style={{ fontSize: "var(--text-xs)", color: "var(--muted-foreground)", fontFamily: FG, marginBottom: "var(--space-1)" }}>{p.label}</div>
            <div style={{ fontSize: "var(--text-sm)", color: "var(--foreground)", fontFamily: FG, fontWeight: 500 }}>{p.value}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function MapImageBlock({ block }: { block: Extract<AnswerBlock, { type: "map-image" }> }) {
  return (
    <div style={{ borderRadius: "var(--radius)", border: "1px solid var(--border)", overflow: "hidden" }}>
      <div style={{ padding: "var(--space-3) var(--space-4)", borderBottom: "1px solid var(--border)", backgroundColor: "var(--secondary)" }}>
        <span style={{ fontSize: "var(--text-sm)", fontWeight: 600, fontFamily: FG, color: "var(--foreground)" }}>{block.title}</span>
      </div>
      <div style={{ height: 200, background: "linear-gradient(135deg, var(--secondary) 0%, var(--border) 100%)", display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ position: "relative", width: "80%", height: "80%" }}>
            {[
              { x: "20%", y: "30%", size: 40, opacity: 0.6 },
              { x: "55%", y: "25%", size: 50, opacity: 0.7 },
              { x: "70%", y: "60%", size: 35, opacity: 0.5 },
              { x: "35%", y: "65%", size: 45, opacity: 0.65 },
            ].map((dot, i) => (
              <div key={i} style={{ position: "absolute", left: dot.x, top: dot.y, width: dot.size, height: dot.size, borderRadius: "50%", background: `radial-gradient(circle, rgba(239,68,68,${dot.opacity}) 0%, rgba(239,68,68,0) 70%)`, transform: "translate(-50%,-50%)" }} />
            ))}
          </div>
        </div>
        <span style={{ fontSize: "var(--text-xs)", color: "var(--muted-foreground)", fontFamily: FG, zIndex: 1, backgroundColor: "var(--card)", padding: "var(--space-1) var(--space-2)", borderRadius: "var(--radius)", border: "1px solid var(--border)" }}>
          Simulated Heatmap View
        </span>
      </div>
      <div style={{ padding: "var(--space-3) var(--space-4)" }}>
        <p style={{ fontSize: "var(--text-sm)", color: "var(--muted-foreground)", fontFamily: FG, lineHeight: 1.5 }}>{block.description}</p>
      </div>
    </div>
  );
}

function renderBlock(block: AnswerBlock, i: number) {
  switch (block.type) {
    case "text": return <TextBlock key={i} content={block.content} />;
    case "table": return <TableBlock key={i} block={block} />;
    case "bar-chart": return <BarChartBlock key={i} block={block} />;
    case "line-chart": return <LineChartBlock key={i} block={block} />;
    case "area-chart": return <AreaChartBlock key={i} block={block} />;
    case "pie-chart": return <PieChartBlock key={i} block={block} />;
    case "kv": return <KVBlock key={i} block={block} />;
    case "map-image": return <MapImageBlock key={i} block={block} />;
    default: return null;
  }
}

function ActionButtons() {
  return (
    <div className="flex items-center" style={{ gap: "var(--space-2)", marginTop: "var(--space-2)" }}>
      {[
        { icon: ThumbsUp, label: "Helpful" },
        { icon: ThumbsDown, label: "Not helpful" },
        { icon: Copy, label: "Copy" },
        { icon: Download, label: "Export" },
      ].map(({ icon: Icon, label }) => (
        <button
          key={label}
          title={label}
          style={{
            width: 32, height: 32, display: "flex", alignItems: "center", justifyContent: "center",
            border: "1px solid var(--border)", borderRadius: "var(--radius)", background: "var(--card)",
            cursor: "pointer", boxShadow: "var(--elevation-xs)",
          }}
          onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = "var(--secondary)"; }}
          onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = "var(--card)"; }}
        >
          <Icon style={{ width: 14, height: 14, color: "var(--muted-foreground)" }} />
        </button>
      ))}
    </div>
  );
}

/* ---- Ask AI Tab component (library + chat screens) ---- */

function AskAITab() {
  const [screen, setScreen] = useState<"library" | "chat">("library");
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<Category>("All");
  const [chatInput, setChatInput] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const chatInputRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);

  const filtered = useMemo(() => {
    return questions.filter((q) => {
      const matchCat = activeCategory === "All" || q.category === activeCategory;
      const matchSearch = !search || q.question.toLowerCase().includes(search.toLowerCase());
      return matchCat && matchSearch;
    });
  }, [activeCategory, search]);

  const chatSuggestions = useMemo(() => {
    if (!chatInput.trim()) return questions;
    return questions.filter((q) => q.question.toLowerCase().includes(chatInput.toLowerCase()));
  }, [chatInput]);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (
        suggestionsRef.current && !suggestionsRef.current.contains(e.target as Node) &&
        chatInputRef.current && !chatInputRef.current.contains(e.target as Node)
      ) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  function selectQuestion(id: string) {
    setScreen("chat");
    setShowSuggestions(false);
    setChatInput("");
    setTimeout(() => {
      const el = document.getElementById(`qa-${id}`);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);
  }

  function scrollToQuestion(id: string) {
    const el = document.getElementById(`qa-${id}`);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    setShowSuggestions(false);
    setChatInput("");
  }

  if (screen === "library") {
    return (
      <div style={{ maxWidth: 720, margin: "0 auto", padding: "var(--space-8) 0 var(--space-12)" }}>
        {/* Hero */}
        <div className="flex flex-col items-center" style={{ marginBottom: "var(--space-8)", textAlign: "center" }}>
          <div style={{
            width: 48, height: 48, borderRadius: "var(--radius)",
            backgroundColor: "var(--chart-blue)", display: "flex", alignItems: "center", justifyContent: "center",
            marginBottom: "var(--space-4)",
          }}>
            <Sparkles style={{ width: 24, height: 24, color: "white" }} />
          </div>
          <h2 style={{ fontFamily: FG, fontSize: "var(--text-lg)", fontWeight: 600, color: "var(--foreground)", margin: 0, marginBottom: "var(--space-2)" }}>
            What can I help you with?
          </h2>
          <p style={{ fontFamily: FG, fontSize: "var(--text-xs)", color: "var(--muted-foreground)", margin: 0, lineHeight: 1.5, maxWidth: 420 }}>
            Select a pre-built question below or search the library to get AI-powered airspace intelligence and post-mission analysis.
          </p>
        </div>

        {/* Search */}
        <div style={{
          border: "1px solid var(--border)", borderRadius: "var(--radius)",
          padding: "var(--space-3) var(--space-4)",
          display: "flex", alignItems: "center", gap: "var(--space-2)",
          backgroundColor: "var(--card)", marginBottom: "var(--space-4)",
          boxShadow: "var(--elevation-xs)",
        }}>
          <Search style={{ width: 16, height: 16, color: "var(--muted-foreground)", flexShrink: 0 }} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search questions..."
            style={{ flex: 1, border: "none", outline: "none", background: "none", fontSize: "var(--text-sm)", fontFamily: FG, color: "var(--foreground)" }}
          />
        </div>

        <div style={{ marginBottom: "var(--space-2)" }}>
          <CategoryTabs active={activeCategory} onChange={setActiveCategory} />
        </div>

        <div style={{ border: "1px solid var(--border)", borderRadius: "var(--radius)", overflow: "hidden", backgroundColor: "var(--card)" }}>
          {filtered.length === 0 ? (
            <div style={{ padding: "var(--space-8)", textAlign: "center" }}>
              <p style={{ fontFamily: FG, fontSize: "var(--text-sm)", color: "var(--muted-foreground)" }}>No questions match your search.</p>
            </div>
          ) : (
            filtered.map((q) => <QuestionRow key={q.id} q={q} onClick={() => selectQuestion(q.id)} />)
          )}
        </div>

        <div style={{ marginTop: "var(--space-3)", textAlign: "center" }}>
          <span style={{ fontFamily: FG, fontSize: "var(--text-xs)", color: "var(--muted-foreground)" }}>
            {filtered.length} of {questions.length} questions
          </span>
        </div>
      </div>
    );
  }

  /* Chat view */
  return (
    <div style={{ display: "flex", flexDirection: "column", flex: 1, overflow: "hidden" }}>
      {/* Back button */}
      <div style={{ padding: "var(--space-2) 0", display: "flex", alignItems: "center" }}>
        <button
          onClick={() => setScreen("library")}
          style={{
            display: "flex", alignItems: "center", gap: "var(--space-1)",
            background: "none", border: "none", cursor: "pointer",
            fontSize: "var(--text-xs)", fontFamily: FG, color: "var(--chart-blue)", fontWeight: 500,
          }}
        >
          <Home style={{ width: 14, height: 14 }} /> Back to Question Library
        </button>
      </div>

      <div ref={scrollRef} style={{ flex: 1, overflowY: "auto" }}>
        <div style={{ maxWidth: 800, margin: "0 auto", padding: "var(--space-4) 0 var(--space-12)" }}>
          {questions.map((q, qi) => (
            <div key={q.id} id={`qa-${q.id}`} style={{ marginBottom: qi < questions.length - 1 ? "var(--space-10)" : 0 }}>
              <div className="flex justify-end" style={{ marginBottom: "var(--space-4)" }}>
                <div style={{
                  padding: "var(--space-3) var(--space-4)",
                  backgroundColor: "var(--foreground)", color: "var(--background)",
                  borderRadius: "var(--radius)", maxWidth: "85%",
                  fontSize: "var(--text-base)", fontFamily: FG, lineHeight: 1.5,
                }}>
                  {q.question}
                </div>
              </div>
              <div className="flex flex-col" style={{ gap: "var(--space-4)" }}>
                <div className="flex items-center" style={{ gap: "var(--space-2)" }}>
                  <div style={{
                    width: 24, height: 24, borderRadius: "var(--radius)",
                    backgroundColor: "var(--chart-blue)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                  }}>
                    <Sparkles style={{ width: 14, height: 14, color: "white" }} />
                  </div>
                  <span style={{ fontSize: "var(--text-sm)", fontWeight: 600, fontFamily: FG, color: "var(--foreground)" }}>Atmos AI</span>
                </div>
                {q.answer.map((block, i) => renderBlock(block, i))}
                <ActionButtons />
              </div>
              {qi < questions.length - 1 && <div style={{ borderBottom: "1px solid var(--border)", marginTop: "var(--space-8)" }} />}
            </div>
          ))}
        </div>
      </div>

      {/* Bottom input */}
      <div style={{ borderTop: "1px solid var(--border)", padding: "var(--space-4) 0", position: "relative" }}>
        <div style={{ maxWidth: 800, margin: "0 auto", position: "relative" }}>
          {showSuggestions && chatSuggestions.length > 0 && (
            <div
              ref={suggestionsRef}
              style={{
                position: "absolute", bottom: "100%", left: 0, right: 0,
                backgroundColor: "var(--card)", border: "1px solid var(--border)",
                borderRadius: "var(--radius)", boxShadow: "var(--elevation-md)",
                maxHeight: 280, overflowY: "auto", marginBottom: "var(--space-2)", zIndex: 50,
              }}
            >
              <div style={{ padding: "var(--space-2) var(--space-3)", borderBottom: "1px solid var(--border)" }}>
                <span style={{ fontSize: "var(--text-xs)", color: "var(--muted-foreground)", fontFamily: FG, fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.04em" }}>
                  Jump to question
                </span>
              </div>
              {chatSuggestions.map((q) => (
                <button
                  key={q.id}
                  onClick={() => scrollToQuestion(q.id)}
                  className="flex items-center w-full"
                  style={{
                    padding: "var(--space-3)", gap: "var(--space-3)",
                    background: "none", border: "none", borderBottom: "1px solid var(--border)",
                    cursor: "pointer", fontFamily: FG, textAlign: "left",
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = "var(--secondary)"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = "transparent"; }}
                >
                  <Sparkles style={{ width: 14, height: 14, color: "var(--chart-blue)", flexShrink: 0 }} />
                  <span style={{ flex: 1, fontSize: "var(--text-sm)", color: "var(--foreground)", fontFamily: FG, lineHeight: 1.4 }}>
                    {q.question}
                  </span>
                  <span style={{
                    fontSize: "var(--text-2xs)", fontFamily: FG, color: "var(--badge-gray-text)",
                    backgroundColor: "var(--badge-gray-bg)", border: "1px solid var(--badge-gray-border)",
                    padding: "0px 8px", borderRadius: "var(--radius)", flexShrink: 0,
                  }}>
                    {q.category}
                  </span>
                </button>
              ))}
            </div>
          )}

          <div style={{
            border: "1px solid var(--border)", borderRadius: "var(--radius)",
            padding: "var(--space-3) var(--space-4)",
            display: "flex", alignItems: "center", gap: "var(--space-2)",
            backgroundColor: "var(--background)", boxShadow: "var(--elevation-xs)",
          }}>
            <Search style={{ width: 16, height: 16, color: "var(--muted-foreground)", flexShrink: 0 }} />
            <input
              ref={chatInputRef}
              value={chatInput}
              onChange={(e) => { setChatInput(e.target.value); setShowSuggestions(true); }}
              onFocus={() => setShowSuggestions(true)}
              placeholder="Search or select a question to jump to..."
              style={{ flex: 1, border: "none", outline: "none", background: "none", fontSize: "var(--text-base)", fontFamily: FG, color: "var(--foreground)" }}
            />
            <button
              onClick={() => setShowSuggestions(!showSuggestions)}
              style={{
                width: 28, height: 28, display: "flex", alignItems: "center", justifyContent: "center",
                border: "1px solid var(--border)", borderRadius: "var(--radius)", background: "var(--card)", cursor: "pointer",
              }}
            >
              <ChevronDown style={{ width: 14, height: 14, color: "var(--muted-foreground)", transform: showSuggestions ? "rotate(180deg)" : "none", transition: "transform 150ms" }} />
            </button>
            <button style={{
              width: 32, height: 32, display: "flex", alignItems: "center", justifyContent: "center",
              backgroundColor: "var(--foreground)", borderRadius: "var(--radius)", border: "none", cursor: "pointer", flexShrink: 0,
            }}>
              <ArrowUpRight style={{ width: 16, height: 16, color: "var(--background)" }} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ================================================================== */
/*  MAIN PAGE                                                          */
/* ================================================================== */

const AI_TABS = [
  { label: "Ask Atmos", value: "ask" },
  { label: "Elevate AI", value: "elevate" },
];

export function AtmosAIPage() {
  const [activeTab, setActiveTab] = useState("ask");

  return (
    <div className="flex flex-col h-full overflow-hidden" style={{ backgroundColor: "var(--background)" }}>
      <PageHeader
        title="Atmos AI"
        breadcrumbs={[{ label: "Atmos AI" }]}
        subtitle="Ask operational intelligence questions and review Elevate AI strategic recommendations."
        showAvatar={false}
        filtersLeft={
          <SegmentedControl options={AI_TABS} value={activeTab} onChange={setActiveTab} />
        }
      />

      <div className="flex-1 overflow-hidden">
        {activeTab === "ask" && <AskAITab />}
        {activeTab === "elevate" && <ElevateAITab />}
      </div>
    </div>
  );
}

/* ================================================================== */
/*  ELEVATE AI TAB                                                     */
/* ================================================================== */

function severityColor(severity: string): BadgeColorFamily {
  switch (severity) { case "High": return "error"; case "Medium": return "warning"; case "Low": return "gray"; default: return "gray"; }
}

function recStatusColor(status: string): BadgeColorFamily {
  switch (status) { case "Pending": return "warning"; case "Applied": return "success"; case "Dismissed": return "gray"; default: return "gray"; }
}

function ElevateAITab() {
  const [reportFilter, setReportFilter] = useState("All");
  const reportTypes = ["All", ...Array.from(new Set(elevateReports.map(r => r.report_type)))];

  const filteredReports = reportFilter === "All" ? elevateReports : elevateReports.filter(r => r.report_type === reportFilter);
  const pendingRecs = elevateRecommendations.filter(r => r.status === "Pending");
  const appliedRecs = elevateRecommendations.filter(r => r.status === "Applied");

  return (
    <div className="flex-1 overflow-y-auto" style={{ padding: "var(--space-5) var(--space-6)" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto", display: "flex", flexDirection: "column", gap: "var(--space-5)" }}>

        {/* KPI Row */}
        <div style={{ display: "flex", gap: "var(--space-4)" }}>
          {[
            { icon: <TrendingUp style={{ width: 16, height: 16, color: "var(--primary)" }} />, label: "Reports Generated", value: elevateReports.length },
            { icon: <AlertTriangle style={{ width: 16, height: 16, color: "var(--chart-amber)" }} />, label: "Pending Recommendations", value: pendingRecs.length },
            { icon: <CheckCircle style={{ width: 16, height: 16, color: "var(--chart-green)" }} />, label: "Applied", value: appliedRecs.length },
            { icon: <Zap style={{ width: 16, height: 16, color: "var(--chart-indigo)" }} />, label: "Missions Analysed", value: elevateReports[0]?.missions_analysed || 0 },
          ].map((s, i) => (
            <div key={i} style={{ flex: "1 1 0", padding: "var(--space-4)", border: "1px solid var(--border)", borderRadius: "var(--radius-card)", backgroundColor: "var(--card)", display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
              <div style={{ width: 36, height: 36, borderRadius: "var(--radius)", backgroundColor: "var(--secondary)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{s.icon}</div>
              <div>
                <div style={{ fontSize: "var(--text-xl)", fontWeight: 700, color: "var(--foreground)", fontFamily: FG, lineHeight: 1.1 }}>{s.value}</div>
                <div style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", fontFamily: FG, marginTop: 4 }}>{s.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Parameter Recommendations */}
        <div>
          <span style={{ fontSize: "var(--text-sm)", fontWeight: 600, color: "var(--foreground)", fontFamily: FG, display: "block", marginBottom: "var(--space-3)" }}>Parameter Recommendations</span>
          <div style={{ border: "1px solid var(--border)", borderRadius: "var(--radius-card)", backgroundColor: "var(--card)", overflow: "hidden", boxShadow: "var(--elevation-xs)" }}>
            <table style={{ width: "100%", borderCollapse: "separate", borderSpacing: 0, fontFamily: FG }}>
              <thead style={{ backgroundColor: "var(--secondary)" }}>
                <tr>
                  {["Parameter", "Engine", "Current", "Recommended", "Confidence", "Expected Impact", "Status", ""].map((h, i) => (
                    <th key={i} style={{ textAlign: "left", padding: "var(--space-3) var(--space-4)", fontSize: "var(--text-xs)", fontWeight: 600, color: "var(--muted-foreground)", fontFamily: FG, whiteSpace: "nowrap", borderBottom: "1px solid var(--border)" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {elevateRecommendations.map(rec => (
                  <tr key={rec.rec_id} style={{ transition: "background-color 150ms" }}
                    onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = "var(--secondary)"; }}
                    onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = "transparent"; }}
                  >
                    <td style={elevCellStyle}><span style={{ fontWeight: 600, color: "var(--foreground)" }}>{rec.parameter}</span></td>
                    <td style={elevCellStyle}><StatusBadge label={rec.engine} color={rec.engine === "Intel AI" ? "indigo" : "cyan"} /></td>
                    <td style={elevCellStyle}>{rec.current_value}</td>
                    <td style={elevCellStyle}><span style={{ fontWeight: 600, color: "var(--chart-indigo)" }}>{rec.recommended_value}</span></td>
                    <td style={elevCellStyle}>{Math.round(rec.confidence * 100)}%</td>
                    <td style={elevCellStyle}>{rec.expected_impact}</td>
                    <td style={elevCellStyle}><StatusBadge label={rec.status} color={recStatusColor(rec.status)} /></td>
                    <td style={{ ...elevCellStyle, textAlign: "center" }}>
                      {rec.status === "Pending" && (
                        <div style={{ display: "flex", gap: "var(--space-1)" }}>
                          <button style={{ border: "1px solid var(--border)", borderRadius: "var(--radius-button)", padding: "4px 8px", backgroundColor: "var(--foreground)", color: "var(--background)", fontSize: "var(--text-2xs)", fontFamily: FG, fontWeight: 500, cursor: "pointer" }}>Apply</button>
                          <button style={{ border: "1px solid var(--border)", borderRadius: "var(--radius-button)", padding: "4px 8px", backgroundColor: "var(--card)", color: "var(--muted-foreground)", fontSize: "var(--text-2xs)", fontFamily: FG, fontWeight: 500, cursor: "pointer" }}>Dismiss</button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Elevate Reports */}
        <div>
          <div className="flex items-center justify-between" style={{ marginBottom: "var(--space-3)" }}>
            <span style={{ fontSize: "var(--text-sm)", fontWeight: 600, color: "var(--foreground)", fontFamily: FG }}>Strategic Reports</span>
            <div className="flex items-center" style={{ gap: "var(--space-2)" }}>
              {reportTypes.map(t => (
                <button key={t} onClick={() => setReportFilter(t)} style={{
                  padding: "4px 12px", borderRadius: "var(--radius-button)", border: "1px solid var(--border)",
                  backgroundColor: reportFilter === t ? "var(--foreground)" : "var(--card)",
                  color: reportFilter === t ? "var(--background)" : "var(--muted-foreground)",
                  fontSize: "var(--text-2xs)", fontFamily: FG, fontWeight: 500, cursor: "pointer",
                }}>{t}</button>
              ))}
            </div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: "var(--space-4)" }}>
            {filteredReports.map(report => (
              <div key={report.report_id} style={{
                border: "1px solid var(--border)", borderRadius: "var(--radius-card)", backgroundColor: "var(--card)",
                padding: "var(--space-4)", display: "flex", flexDirection: "column", gap: "var(--space-3)",
                boxShadow: "var(--elevation-xs)", cursor: "pointer", transition: "box-shadow 150ms",
              }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.boxShadow = "var(--elevation-card)"; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.boxShadow = "var(--elevation-xs)"; }}
              >
                <div className="flex items-center justify-between">
                  <StatusBadge label={report.report_type} color="indigo" />
                  <StatusBadge label={report.severity} color={severityColor(report.severity)} />
                </div>
                <span style={{ fontSize: "var(--text-sm)", fontWeight: 500, color: "var(--foreground)", fontFamily: FG, lineHeight: 1.4 }}>{report.headline}</span>
                <div className="flex items-center" style={{ gap: "var(--space-4)" }}>
                  <div>
                    <span style={{ fontSize: "var(--text-xl)", fontWeight: 700, color: "var(--chart-indigo)", fontFamily: FG }}>{report.key_value}</span>
                    <span style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", fontFamily: FG, marginLeft: "var(--space-1)" }}>{report.key_metric}</span>
                  </div>
                </div>
                <div className="flex items-center" style={{ gap: "var(--space-3)", fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", fontFamily: FG }}>
                  <span>{report.missions_analysed} missions</span>
                  <span>{report.aars_ingested} AARs</span>
                  <span>{new Date(report.generated_at).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

const elevCellStyle: React.CSSProperties = {
  padding: "var(--space-3) var(--space-4)", fontSize: "var(--text-xs)", lineHeight: "20px",
  color: "var(--muted-foreground)", fontFamily: "'Figtree', sans-serif", verticalAlign: "middle",
  textAlign: "left", whiteSpace: "nowrap", borderBottom: "1px solid var(--border)",
};

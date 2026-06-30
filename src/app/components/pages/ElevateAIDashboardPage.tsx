import React from "react";
import {
  Brain, Activity, Shield, Target, AlertTriangle, Clock,
  ChevronRight, ChevronDown, CheckCircle, XCircle, Radio, Zap,
  TrendingUp, TrendingDown, Search, ExternalLink, FileText, Eye,
  ThumbsUp, ThumbsDown, MapPin, BarChart3, Layers, RefreshCw,
  Sparkles, X, ListFilter, Check,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, ResponsiveContainer,
  Tooltip as RechartsTooltip, Legend, BarChart, Bar, Cell,
  LineChart, Line,
} from "recharts";
import {
  aarList, missions, threats, notifications, assets,
  neutralizationEvents, deviations, elevateRecommendations,
} from "../../data/mock-data";
import { SummaryCard } from "../ui/summary-card";
import { StatusBadge, statusToColor } from "../shared/StatusBadge";
import { useDrawer } from "../drawers/DrawerContext";
import { toast } from "sonner";

/* ------------------------------------------------------------------ */
/*  Column-filter (funnel) — mirrors EdgeTable's per-column filter:    */
/*  a ListFilter icon opening an "All" + distinct-values popover.      */
/* ------------------------------------------------------------------ */

function StatusColumnFilter({ values, selected, onSelect }: {
  values: string[];
  selected: string;   // "all" when no filter
  onSelect: (v: string) => void;
}) {
  const [open, setOpen] = React.useState(false);
  const active = selected !== "all";
  return (
    <span style={{ position: "relative", display: "inline-flex", alignItems: "center", gap: 4 }}>
      <span style={{
        fontSize: "var(--text-2xs)", fontFamily: "'Figtree', sans-serif", fontWeight: 500,
        color: "var(--muted-foreground)", textTransform: "uppercase", letterSpacing: "0.04em",
      }}>
        Status{active ? `: ${selected}` : ""}
      </span>
      <button
        aria-label="Filter status"
        onClick={e => { e.stopPropagation(); setOpen(o => !o); }}
        style={{
          display: "inline-flex", alignItems: "center", justifyContent: "center",
          width: 20, height: 20, padding: 0, border: "none", cursor: "pointer",
          borderRadius: "var(--radius-tag)", backgroundColor: "transparent",
          color: active ? "#5B5BD6" : "var(--muted-foreground)",
        }}
      >
        <ListFilter size={14} style={{ opacity: active ? 1 : 0.6 }} />
      </button>
      {open && (
        <>
          <div onMouseDown={() => setOpen(false)} style={{ position: "fixed", inset: 0, zIndex: 90 }} />
          <div
            onClick={e => e.stopPropagation()}
            style={{
              position: "absolute", top: "calc(100% + 4px)", right: 0, zIndex: 91,
              minWidth: 160, maxHeight: 264, overflowY: "auto",
              backgroundColor: "var(--card)", border: "1px solid var(--edge-gray-200)",
              borderRadius: "var(--radius-card)", boxShadow: "0 12px 32px rgba(16,24,40,0.12)",
              padding: 4, fontFamily: "'Figtree', sans-serif",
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
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  Shared style constants                                             */
/* ------------------------------------------------------------------ */

const FG = "'Figtree', sans-serif";

function fmtDateTime(input: number | string): string {
  const d = new Date(input);
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
    + " · "
    + d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
}

const widgetCardStyle: React.CSSProperties = {
  boxShadow: "var(--elevation-card)",
  borderRadius: "var(--radius-card)",
};

const hdrStyle: React.CSSProperties = {
  padding: "var(--space-5) var(--space-5) 0 var(--space-5)",
};

const bodyStyle: React.CSSProperties = {
  padding: "var(--space-3) var(--space-5) var(--space-5) var(--space-5)",
};

const titleStyle: React.CSSProperties = {
  fontSize: "var(--text-sm)",
  fontWeight: 600,
  color: "var(--foreground)",
  fontFamily: FG,
  letterSpacing: "-0.01em",
};

const colHdrStyle: React.CSSProperties = {
  fontSize: "var(--text-2xs)",
  fontFamily: FG,
  fontWeight: 500,
  color: "var(--muted-foreground)",
  textTransform: "uppercase",
  letterSpacing: "0.04em",
};

const tick: any = {
  fontSize: "var(--text-2xs)",
  fill: "var(--muted-foreground)",
  fontFamily: FG,
};

const ttStyle: React.CSSProperties = {
  background: "var(--card)",
  border: "1px solid var(--border)",
  borderRadius: "var(--radius)",
  fontSize: "var(--text-xs)",
  fontFamily: FG,
};

const cMargin = { top: 4, right: 4, bottom: 0, left: 0 };

/* ------------------------------------------------------------------ */
/*  Inline mock data                                                    */
/* ------------------------------------------------------------------ */

type ElevateCategory = "Coverage" | "Readiness" | "Policy" | "Deployment" | "SOP/Training";
type ElevateStatus = "New" | "In Review" | "Accepted" | "Dismissed" | "Implemented";

interface ElevateRec {
  id: string;
  title: string;
  category: ElevateCategory;
  confidence: number;
  urgency: "Critical" | "High" | "Medium" | "Low" | null;
  expectedImpact: string;
  whyNow: string;
  triggerChips: string[];
  evidenceBullets: string[];
  alternativeConsidered: { title: string; whyLower: string } | null;
  status: ElevateStatus;
  generatedAt: string;
  updatedAt: string | null;
  decisionNote: string | null;
  decidedBy: string | null;
  decidedAt: string | null;
  linkedMissions: string[];
  linkedThreats: string[];
  linkedAssets: string[];
  aiReasoning: string;
  suggestedSteps: string[];
  risks: string[];
  versions: { version: number; date: string; change: string }[];
}

const ELEVATE_RECS: ElevateRec[] = [
  {
    id: "ELEV-001",
    title: "Pre-position RF jammer coverage to NE corridor for next 90 min",
    category: "Deployment",
    confidence: 82,
    urgency: "High",
    expectedImpact: "Reduce avg response time by ~18% for NE incursions",
    whyNow: "3 incursions from NE corridor in last 45 min; pattern matches pre-dawn probe sequence from last week",
    triggerChips: ["Corridor pattern", "AAR trend", "Recurring notifications"],
    evidenceBullets: [
      "T_2319, T_2320 approached from NE bearing 042\u00b0 within 45 min window",
      "AAR-077, AAR-079 show delayed response in NE due to jammer repositioning time",
      "Coverage gap detected in NE-7 radar zone after 06:30",
    ],
    alternativeConsidered: { title: "Deploy interceptor drone to NE", whyLower: "Higher energy cost, jammer provides broader coverage" },
    status: "New",
    generatedAt: "2026-03-22T08:15:00Z",
    updatedAt: "2026-03-22T08:45:00Z",
    decisionNote: null,
    decidedBy: null,
    decidedAt: null,
    linkedMissions: ["M_1002", "M_1003"],
    linkedThreats: ["T_2319", "T_2320"],
    linkedAssets: ["CD_JAMMER_01", "CD_JAMMER_02"],
    aiReasoning: "Analysis of the last 7 days shows a repeating pattern of probe incursions from the NE corridor between 06:00\u201308:00. The current jammer deployment leaves a 1.2km coverage gap along this approach vector. Pre-positioning Jammer Alpha to grid ref 31.355/75.545 would close this gap and reduce mean response time from 45s to ~37s based on historical engagement data.",
    suggestedSteps: [
      "Relocate Jammer Alpha to grid 31.355/75.545 (NE corridor overlap point)",
      "Maintain position for 90 min (06:30\u201308:00 peak window)",
      "Monitor NE corridor with Radar NW-7 for validation",
      "Revert to default position after window closes",
    ],
    risks: [
      "SW corridor coverage temporarily reduced during repositioning (~12 min gap)",
      "Energy consumption: Jammer Alpha at 78% \u2014 sufficient for 90 min deployment",
    ],
    versions: [
      { version: 1, date: "2026-03-22T08:15:00Z", change: "Initial recommendation: 60 min coverage" },
      { version: 2, date: "2026-03-22T08:45:00Z", change: "Extended to 90 min after 3rd incursion detected" },
    ],
  },
  {
    id: "ELEV-002",
    title: "Reduce auto-dispatch threshold for Swarm classification during 20:00\u201323:00",
    category: "Policy",
    confidence: 74,
    urgency: "Medium",
    expectedImpact: "Faster swarm response by ~22s; reduce escalation delays",
    whyNow: "3 swarm incidents in evening window last 7 days; current threshold causes 22s avg delay before auto-dispatch",
    triggerChips: ["AAR trend", "Latency bottleneck"],
    evidenceBullets: [
      "AAR-080, AAR-081 show delayed swarm classification during evening hours",
      "Swarm confidence scores consistently above 0.85 in 20:00\u201323:00 window",
      "Current 0.80 threshold causes unnecessary human review step",
    ],
    alternativeConsidered: { title: "Add dedicated swarm operator for evening shift", whyLower: "Personnel constraint \u2014 insufficient staffing for dedicated role" },
    status: "In Review",
    generatedAt: "2026-03-21T19:30:00Z",
    updatedAt: null,
    decisionNote: null,
    decidedBy: null,
    decidedAt: null,
    linkedMissions: ["M_1001", "M_1004"],
    linkedThreats: ["T_2322"],
    linkedAssets: ["CD_INT_07", "CD_INT_08"],
    aiReasoning: "Evening swarm incidents (20:00\u201323:00) show consistently high confidence scores (avg 0.87) but experience 22s avg delay due to the 0.80 auto-dispatch threshold requiring manual confirmation. Lowering the threshold to 0.75 for this window would enable faster automatic response while maintaining safety \u2014 the false positive rate in this window is only 2.1%.",
    suggestedSteps: [
      "Update Strike AI auto-dispatch threshold from 0.80 to 0.75 for swarm classifications",
      "Apply time window constraint: 20:00\u201323:00 only",
      "Monitor false positive rate for 7 days",
      "Revert if false positive rate exceeds 5%",
    ],
    risks: [
      "Potential increase in false positive dispatches (estimated 2.1% \u2192 3.4%)",
      "Operator workload may shift from pre-dispatch review to post-dispatch monitoring",
    ],
    versions: [
      { version: 1, date: "2026-03-21T19:30:00Z", change: "Initial recommendation based on 7-day AAR analysis" },
    ],
  },
  {
    id: "ELEV-003",
    title: "Interceptor standby shortage \u2014 assign additional operator coverage for next 2 hours",
    category: "Readiness",
    confidence: 88,
    urgency: "Critical",
    expectedImpact: "Restore interceptor availability to 100% within 15 min",
    whyNow: "Interceptor Echo in cooldown, Delta engaged \u2014 zero standby interceptors for 12 min",
    triggerChips: ["Asset utilization anomaly", "Recurring notifications"],
    evidenceBullets: [
      "CD_INT_07 (Delta) currently active on M_1003",
      "CD_INT_08 (Echo) in cooldown \u2014 estimated 18 min remaining",
      "3 notifications triggered for interceptor unavailability in last hour",
    ],
    alternativeConsidered: { title: "Redirect jammer assets for interceptor role", whyLower: "Jammers cannot perform kinetic intercept \u2014 coverage only" },
    status: "New",
    generatedAt: "2026-03-22T08:50:00Z",
    updatedAt: null,
    decisionNote: null,
    decidedBy: null,
    decidedAt: null,
    linkedMissions: ["M_1003"],
    linkedThreats: ["T_2320"],
    linkedAssets: ["CD_INT_07", "CD_INT_08"],
    aiReasoning: "Both interceptor assets are currently unavailable (one engaged, one cooling down). This creates a critical readiness gap \u2014 any new threat requiring kinetic response has zero available interceptors. Historical data shows this corridor averages 1.2 incursions per hour during this time window.",
    suggestedSteps: [
      "Alert duty officer to interceptor gap",
      "Assign Sgt. Patel to standby interceptor prep",
      "Pre-authorize CD_INT_08 for early return to service if cooldown permits",
      "Monitor gap duration and escalate if > 20 min",
    ],
    risks: [
      "Early return from cooldown may affect interceptor reliability",
      "If new threat arrives during gap, only jammer-based response available",
    ],
    versions: [
      { version: 1, date: "2026-03-22T08:50:00Z", change: "Initial alert \u2014 zero interceptor availability" },
    ],
  },
  {
    id: "ELEV-004",
    title: "Recurring frequency conflicts near Block B \u2014 enforce band allocation guardrail",
    category: "Policy",
    confidence: 79,
    urgency: "Medium",
    expectedImpact: "Eliminate 85% of Block B frequency conflicts",
    whyNow: "5 frequency conflict alerts in Block B in last 24h; pattern recurring daily",
    triggerChips: ["Recurring notifications", "Corridor pattern"],
    evidenceBullets: [
      "5 frequency conflict notifications in Sector Block B (last 24h)",
      "Jammer Alpha and Jammer Charlie operating on overlapping 5.8 GHz bands",
      "Conflicts correlate with simultaneous engagement windows",
    ],
    alternativeConsidered: { title: "Manual frequency deconfliction per mission", whyLower: "Adds 15s to each dispatch; not scalable during high-tempo ops" },
    status: "Accepted",
    generatedAt: "2026-03-21T14:00:00Z",
    updatedAt: "2026-03-22T06:00:00Z",
    decisionNote: "Approved \u2014 implementing band separation for Block B jammers",
    decidedBy: "Col. Arjun Mehta",
    decidedAt: "2026-03-22T07:30:00Z",
    linkedMissions: ["M_1001", "M_1003"],
    linkedThreats: ["T_2318", "T_2320"],
    linkedAssets: ["CD_JAMMER_01", "CD_JAMMER_03"],
    aiReasoning: "Block B hosts two jammers that frequently operate simultaneously during multi-threat engagements. Without band separation, their emissions overlap on 5.8 GHz, causing mutual interference and reducing effective jamming power by ~30%. Enforcing band allocation (Alpha \u2192 Block A, Charlie \u2192 Block B) eliminates this overlap.",
    suggestedSteps: [
      "Configure Jammer Alpha to Block A (2.400\u20132.483 GHz) for Block B operations",
      "Configure Jammer Charlie to Block B (5.725\u20135.875 GHz) exclusive allocation",
      "Update Strike AI frequency planning constraints",
      "Monitor for 48h and validate conflict resolution",
    ],
    risks: [
      "Reduced frequency agility for individual jammers",
      "Some drone models may require dual-band jamming \u2014 monitor effectiveness",
    ],
    versions: [
      { version: 1, date: "2026-03-21T14:00:00Z", change: "Initial recommendation" },
      { version: 2, date: "2026-03-22T06:00:00Z", change: "Updated with 24h conflict count (increased from 3 to 5)" },
    ],
  },
  {
    id: "ELEV-005",
    title: "SOP update: require dual-operator acknowledgement for loitering munition engagements",
    category: "SOP/Training",
    confidence: 71,
    urgency: "Low",
    expectedImpact: "Reduce loitering munition engagement failures by ~40%",
    whyNow: "2 of 3 loitering munition engagements in last 10 days resulted in failure or partial outcome",
    triggerChips: ["AAR trend", "Asset utilization anomaly"],
    evidenceBullets: [
      "AAR-081 (M-895): Failure \u2014 single operator engaged loitering munition with inadequate tracking",
      "AAR-088 (M-912): Partial \u2014 delayed secondary asset coordination",
      "AAR-091 (M-920): Success \u2014 dual-operator engagement, clean neutralization",
    ],
    alternativeConsidered: { title: "Automated dual-asset engagement for loitering munitions", whyLower: "Requires Strike AI policy change + validation cycle; SOP change is faster" },
    status: "Dismissed",
    generatedAt: "2026-03-20T10:00:00Z",
    updatedAt: null,
    decisionNote: "Not applicable \u2014 current rules of engagement already require coordinator approval",
    decidedBy: "Maj. Rao",
    decidedAt: "2026-03-21T09:00:00Z",
    linkedMissions: [],
    linkedThreats: [],
    linkedAssets: ["CD_INT_07", "CD_JAMMER_02"],
    aiReasoning: "Analysis of loitering munition engagements over the last 10 days shows a clear pattern: single-operator engagements have a 33% success rate vs 100% for dual-operator engagements. The loitering munition's evasive capability requires coordinated tracking + jamming/intercept, which is difficult for a single operator to manage effectively.",
    suggestedSteps: [
      "Update SOP Section 4.2: loitering munition engagements require C-UAS + Drone operator pair",
      "Brief all operators on updated protocol",
      "Strike AI to auto-assign dual-operator for loitering munition classifications",
      "Review effectiveness after 5 engagements",
    ],
    risks: [
      "May increase operator workload during low-staffing periods",
      "Could delay engagement initiation by 5\u201310s for operator pairing",
    ],
    versions: [
      { version: 1, date: "2026-03-20T10:00:00Z", change: "Initial recommendation based on 10-day AAR analysis" },
    ],
  },
  {
    id: "ELEV-006",
    title: "Coverage gap in SW approach \u2014 temporary sensor relay recommended",
    category: "Coverage",
    confidence: 76,
    urgency: "Medium",
    expectedImpact: "Close 1.8km coverage gap in SW radar shadow",
    whyNow: "SW approach had 2 undetected entries in last 48h; terrain shadow from SW-2 radar confirmed",
    triggerChips: ["Corridor pattern", "Recurring notifications", "Asset utilization anomaly"],
    evidenceBullets: [
      "2 threats entered from SW approach undetected by Radar SW-2 (terrain shadow)",
      "Post-incident analysis confirmed 1.8km blind spot between SW-2 and NW-7 coverage",
      "Surveillance Hawk (DR_SURV_01) can provide relay coverage from 150m AGL",
    ],
    alternativeConsidered: { title: "Request permanent radar repositioning", whyLower: "3\u20135 day lead time; temporary relay provides immediate coverage" },
    status: "New",
    generatedAt: "2026-03-22T07:00:00Z",
    updatedAt: null,
    decisionNote: null,
    decidedBy: null,
    decidedAt: null,
    linkedMissions: [],
    linkedThreats: ["T_2322"],
    linkedAssets: ["DR_SURV_01"],
    aiReasoning: "Terrain analysis confirms a radar shadow in the SW approach between Radar SW-2 and NW-7 coverage zones. Two recent undetected entries exploited this gap. Deploying Surveillance Hawk as a sensor relay at 150m AGL above grid 31.305/75.545 would close this gap immediately while a permanent solution is evaluated.",
    suggestedSteps: [
      "Deploy Surveillance Hawk to relay position (31.305/75.545, 150m AGL)",
      "Configure sensor feed to integrate with Radar SW-2 coverage",
      "Maintain relay for 4-hour rotations until permanent fix",
      "Submit request for Radar SW-2 repositioning assessment",
    ],
    risks: [
      "Surveillance Hawk has 40 min endurance \u2014 requires rotation planning",
      "Energy at 54% \u2014 one full rotation available before recharge",
    ],
    versions: [
      { version: 1, date: "2026-03-22T07:00:00Z", change: "Initial recommendation after 2nd undetected SW entry" },
    ],
  },
];

interface RiskWindow {
  id: string;
  timeStart: string;
  timeEnd: string;
  riskLevel: "High" | "Elevated" | "Moderate";
  driver: string;
  corridor: string;
  threatClass: string;
  confidence: number;
  whyNow: string;
}

const RISK_WINDOWS: RiskWindow[] = [
  { id: "RW-1", timeStart: "06:00", timeEnd: "08:00", riskLevel: "High", driver: "NE Corridor probe pattern", corridor: "NE Corridor", threatClass: "Commercial Recon", confidence: 84, whyNow: "Matches 5-day pre-dawn pattern; 3 incursions today" },
  { id: "RW-2", timeStart: "20:00", timeEnd: "23:00", riskLevel: "Elevated", driver: "Evening swarm window", corridor: "SE Boundary", threatClass: "Swarm", confidence: 72, whyNow: "3 swarm events in this window last 7 days" },
  { id: "RW-3", timeStart: "14:00", timeEnd: "16:00", riskLevel: "Moderate", driver: "SW radar shadow exploitation", corridor: "SW Approach", threatClass: "Loitering Munition", confidence: 61, whyNow: "2 undetected SW entries; terrain shadow confirmed" },
];

const LIVE_INSIGHTS = [
  { id: "INS-1", text: "Pattern emerging: repeated incursions along NE corridor in last 45 min", section: "threats", severity: "high" as const },
  { id: "INS-2", text: "Readiness risk: interceptor availability below threshold for 12 min", section: "readiness", severity: "critical" as const },
  { id: "INS-3", text: "Spike: frequency conflicts near Sector Block B increased 3\u00d7 since 06:00", section: "coverage", severity: "medium" as const },
  { id: "INS-4", text: "Learning: loitering munition neutralization improved 15% after dual-op SOP", section: "aar", severity: "low" as const },
];

interface PostureScore { label: string; score: number; trend: "up" | "down" | "stable"; detail: string; }
const POSTURE_SCORES: PostureScore[] = [
  { label: "Coverage Adequacy", score: 72, trend: "down", detail: "1.8km SW gap + NE corridor thinning after 06:30" },
  { label: "Readiness Health", score: 64, trend: "down", detail: "1 asset maintenance, 1 cooldown; interceptor gap active" },
  { label: "Response Efficiency", score: 81, trend: "up", detail: "Avg response 38s (\u2193 from 45s last period)" },
  { label: "Engagement Effectiveness", score: 78, trend: "stable", detail: "73% neutralization rate; loitering munitions drag avg down" },
  { label: "Stability", score: 69, trend: "down", detail: "5 frequency conflicts + 3 deviations in last 24h" },
];

const THREAT_TREND_DATA = [
  { day: "Mar 16", commercial: 4, surveillance: 1, loitering: 0, tactical: 0, swarm: 0 },
  { day: "Mar 17", commercial: 3, surveillance: 2, loitering: 1, tactical: 0, swarm: 0 },
  { day: "Mar 18", commercial: 5, surveillance: 1, loitering: 0, tactical: 1, swarm: 0 },
  { day: "Mar 19", commercial: 4, surveillance: 2, loitering: 1, tactical: 0, swarm: 1 },
  { day: "Mar 20", commercial: 6, surveillance: 1, loitering: 2, tactical: 0, swarm: 0 },
  { day: "Mar 21", commercial: 3, surveillance: 3, loitering: 1, tactical: 1, swarm: 1 },
  { day: "Mar 22", commercial: 5, surveillance: 2, loitering: 1, tactical: 0, swarm: 1 },
];

const TOP_CORRIDORS = [
  { name: "NE Corridor", threats: 12, trend: "up" as const, lastIncursion: "08:12" },
  { name: "SE Boundary", threats: 8, trend: "stable" as const, lastIncursion: "07:45" },
  { name: "SW Approach", threats: 5, trend: "up" as const, lastIncursion: "06:30" },
  { name: "N-1 Radar Zone", threats: 3, trend: "down" as const, lastIncursion: "Yesterday" },
];

const AI_HEALTH = {
  intelIngestionRate: { value: 142, unit: "/hr", trend: "+12% vs yesterday" },
  correlationRate: { value: 78, unit: "%", trend: "Stable" },
  trackStability: { lost: 3, merged: 1, split: 0 },
  missionConversionRate: { value: 62, unit: "%", trend: "\u2191 5%" },
  reviewBacklog: { value: 2, label: "missions pending action" },
};

const LATENCY_PIPELINE = [
  { stage: "Detected \u2192 Classified", avg: 12, p95: 28 },
  { stage: "Classified \u2192 Planned", avg: 18, p95: 45 },
  { stage: "Planned \u2192 Approved", avg: 35, p95: 90 },
  { stage: "Approved \u2192 Dispatched", avg: 8, p95: 15 },
];

/* ------------------------------------------------------------------ */
/*  Helpers                                                             */
/* ------------------------------------------------------------------ */

const urgencyColor = (u: string | null) => {
  switch (u) {
    case "Critical": return "var(--badge-error-text)";
    case "High": return "var(--badge-warning-text)";
    case "Medium": return "var(--badge-indigo-text)";
    case "Low": return "var(--muted-foreground)";
    default: return "var(--muted-foreground)";
  }
};

const urgencyBorder = (u: string | null) => {
  switch (u) {
    case "Critical": return "var(--badge-error-border)";
    case "High": return "var(--badge-warning-border)";
    case "Medium": return "var(--badge-indigo-border)";
    case "Low": return "var(--border)";
    default: return "var(--border)";
  }
};

const urgencyBadgeColor = (u: string | null) => {
  switch (u) {
    case "Critical": return "error" as const;
    case "High": return "warning" as const;
    case "Medium": return "indigo" as const;
    case "Low": return "gray" as const;
    default: return "gray" as const;
  }
};

const statusBadgeColor = (s: ElevateStatus) => {
  switch (s) {
    case "New": return "info" as const;
    case "In Review": return "warning" as const;
    case "Accepted": return "success" as const;
    case "Dismissed": return "gray" as const;
    case "Implemented": return "purple" as const;
    default: return "gray" as const;
  }
};

const categoryBadgeColor = (c: ElevateCategory) => {
  switch (c) {
    case "Coverage": return "cyan" as const;
    case "Readiness": return "error" as const;
    case "Policy": return "indigo" as const;
    case "Deployment": return "warning" as const;
    case "SOP/Training": return "purple" as const;
    default: return "gray" as const;
  }
};

const severityBorderColor = (s: string) => {
  switch (s) {
    case "critical": return "var(--badge-error-text)";
    case "high": return "var(--badge-warning-text)";
    case "medium": return "var(--badge-indigo-text)";
    case "low": return "var(--badge-success-text)";
    default: return "var(--border)";
  }
};

const scoreColor = (s: number) => s > 75 ? "var(--badge-success-text)" : s >= 50 ? "var(--badge-warning-text)" : "var(--badge-error-text)";
const scoreBarBg = (s: number) => s > 75 ? "var(--badge-success-bg)" : s >= 50 ? "var(--badge-warning-bg)" : "var(--badge-error-bg)";

const riskLevelColor = (r: string) => {
  switch (r) {
    case "High": return "error" as const;
    case "Elevated": return "warning" as const;
    case "Moderate": return "indigo" as const;
    default: return "gray" as const;
  }
};

const CHART_COLORS = ["#6366f1", "#f59e0b", "#ef4444", "#06b6d4", "#8b5cf6"];
const AREA_COLORS = { commercial: "#6366f1", surveillance: "#f59e0b", loitering: "#ef4444", tactical: "#06b6d4", swarm: "#8b5cf6" };

/* ------------------------------------------------------------------ */
/*  Component                                                           */
/* ------------------------------------------------------------------ */

export function ElevateAIDashboardPage() {
  const { openDrawer } = useDrawer();
  const [chartReady, setChartReady] = React.useState(false);
  const [recs, setRecs] = React.useState(ELEVATE_RECS);
  const [expandedId, setExpandedId] = React.useState<string | null>(null);
  const [detailId, setDetailId] = React.useState<string | null>(null);
  const [filterStatus, setFilterStatus] = React.useState("all");
  const [searchQ, setSearchQ] = React.useState("");
  const [showDemoTools, setShowDemoTools] = React.useState(false);

  React.useEffect(() => {
    const frame = requestAnimationFrame(() => setChartReady(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  /* ---------------------------------------------------------------- */
  /*  Computed                                                          */
  /* ---------------------------------------------------------------- */

  const filteredRecs = recs.filter((r) => {
    if (filterStatus !== "all" && r.status !== filterStatus) return false;
    if (searchQ && !r.title.toLowerCase().includes(searchQ.toLowerCase()) && !r.category.toLowerCase().includes(searchQ.toLowerCase())) return false;
    return true;
  });

  const overallPosture = Math.round(POSTURE_SCORES.reduce((a, b) => a + b.score, 0) / POSTURE_SCORES.length);

  // AAR computations
  const failureAars = aarList.filter((a) => a.outcome === "Failure" || a.outcome === "Partial");
  const successAars = aarList.filter((a) => a.outcome === "Success");

  const failureCauses: Record<string, number> = {};
  failureAars.forEach((a) => { failureCauses[a.threat_classification] = (failureCauses[a.threat_classification] || 0) + 1; });
  const sortedFailureCauses = Object.entries(failureCauses).sort((a, b) => b[1] - a[1]);

  const successDrivers: Record<string, number> = {};
  successAars.forEach((a) => { successDrivers[a.asset_used] = (successDrivers[a.asset_used] || 0) + 1; });
  const sortedSuccessDrivers = Object.entries(successDrivers).sort((a, b) => b[1] - a[1]);

  const operatorDurations: Record<string, number[]> = {};
  aarList.forEach((a) => {
    if (!operatorDurations[a.operator_name]) operatorDurations[a.operator_name] = [];
    operatorDurations[a.operator_name].push(a.engagement_duration_s);
  });
  const operatorBarData = Object.entries(operatorDurations).slice(0, 6).map(([name, durations]) => ({
    name: name.split(" ").pop() || name,
    avgDuration: Math.round(durations.reduce((a, b) => a + b, 0) / durations.length),
  }));

  const successRate = aarList.length > 0 ? Math.round((successAars.length / aarList.length) * 100) : 0;

  /* ---------------------------------------------------------------- */
  /*  Handlers                                                          */
  /* ---------------------------------------------------------------- */

  const handleAccept = (id: string) => {
    setRecs((prev) => prev.map((r) => r.id === id ? { ...r, status: "Accepted" as ElevateStatus } : r));
    toast.success("Recommendation accepted as Plan \u2014 logged to audit trail");
  };

  const handleDismiss = (id: string) => {
    setRecs((prev) => prev.map((r) => r.id === id ? { ...r, status: "Dismissed" as ElevateStatus } : r));
    toast("Recommendation dismissed \u2014 reason logged");
  };

  const handleConvertToTask = (id: string) => {
    toast.success("Recommendation converted to Task \u2014 added to mission queue");
  };

  /* ---------------------------------------------------------------- */
  /*  Render                                                            */
  /* ---------------------------------------------------------------- */

  const detailRec = detailId ? recs.find((r) => r.id === detailId) : null;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-5)" }}>
      {/* Keyframe animation for pulsing dot */}
      <style>{`
        @keyframes elevate-pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.6; transform: scale(1.3); }
        }
      `}</style>

      {/* ============================================================ */}
      {/*  SECTION A — Elevate AI Live Presence                         */}
      {/* ============================================================ */}
      <Card style={widgetCardStyle}>
        <div style={{ ...hdrStyle, paddingBottom: "var(--space-3)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
              <span style={{
                width: 8, height: 8, borderRadius: "50%", backgroundColor: "#22c55e",
                animation: "elevate-pulse 2s ease-in-out infinite", display: "inline-block",
              }} />
              <Brain size={16} style={{ color: "var(--badge-indigo-text)" }} />
              <span style={{ ...titleStyle, fontSize: "var(--text-base)" }}>Elevate AI: LIVE</span>
            </div>
            <span style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", fontFamily: FG }}>
              Last refresh: {new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
            </span>
            <div style={{ marginLeft: "auto" }}>
              <button
                onClick={() => toast.info("Refreshing Elevate AI analysis...")}
                style={{
                  background: "none", border: "1px solid var(--border)", borderRadius: "var(--radius)",
                  padding: "var(--space-1) var(--space-2)", cursor: "pointer", display: "flex", alignItems: "center", gap: 4,
                  fontFamily: FG, fontSize: "var(--text-xs)", color: "var(--muted-foreground)",
                }}
              >
                <RefreshCw size={12} /> Refresh
              </button>
            </div>
          </div>
        </div>
        <div style={{ ...bodyStyle, paddingTop: 0 }}>
          <div style={{
            display: "flex", gap: "var(--space-2)", overflowX: "auto", paddingBottom: "var(--space-1)",
          }}>
            {LIVE_INSIGHTS.map((ins) => (
              <div
                key={ins.id}
                onClick={() => toast.info(`Navigating to ${ins.section} section...`)}
                style={{
                  display: "flex", alignItems: "center", gap: "var(--space-2)",
                  padding: "var(--space-2) var(--space-3)",
                  borderRadius: "var(--radius)", border: "1px solid var(--border)",
                  borderLeft: `3px solid ${severityBorderColor(ins.severity)}`,
                  backgroundColor: "var(--card)", cursor: "pointer", flexShrink: 0,
                  fontSize: "var(--text-xs)", fontFamily: FG, color: "var(--foreground)",
                  maxWidth: 340, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
                }}
              >
                <Sparkles size={12} style={{ color: severityBorderColor(ins.severity), flexShrink: 0 }} />
                <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>{ins.text}</span>
              </div>
            ))}
          </div>
        </div>
      </Card>

      {/* ============================================================ */}
      {/*  SECTION B — Theatre Defence Posture                          */}
      {/* ============================================================ */}
      <Card style={widgetCardStyle}>
        <div style={hdrStyle}>
          <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
            <Shield size={16} style={{ color: scoreColor(overallPosture) }} />
            <span style={titleStyle}>Theatre Defence Posture</span>
          </div>
        </div>
        <div style={bodyStyle}>
          <div style={{ display: "grid", gridTemplateColumns: "160px 1fr", gap: "var(--space-5)", alignItems: "start" }}>
            {/* Big score */}
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "var(--space-2)" }}>
              <div style={{
                width: 100, height: 100, borderRadius: "50%",
                border: `4px solid ${scoreColor(overallPosture)}`,
                display: "flex", alignItems: "center", justifyContent: "center",
                backgroundColor: scoreBarBg(overallPosture),
              }}>
                <span style={{ fontSize: "var(--text-xl)", fontWeight: 700, fontFamily: FG, color: scoreColor(overallPosture), letterSpacing: "-0.02em" }}>
                  {overallPosture}
                </span>
              </div>
              <span style={{ fontSize: "var(--text-xs)", fontFamily: FG, color: "var(--muted-foreground)", textAlign: "center" }}>
                Defence Posture Score
              </span>
            </div>

            {/* Sub-scores */}
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
              {POSTURE_SCORES.map((ps) => (
                <div key={ps.label} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
                      <span style={{ fontSize: "var(--text-xs)", fontFamily: FG, fontWeight: 500, color: "var(--foreground)" }}>{ps.label}</span>
                      {ps.trend === "up" && <TrendingUp size={12} style={{ color: "var(--badge-success-text)" }} />}
                      {ps.trend === "down" && <TrendingDown size={12} style={{ color: "var(--badge-error-text)" }} />}
                      {ps.trend === "stable" && <Activity size={12} style={{ color: "var(--muted-foreground)" }} />}
                    </div>
                    <span style={{ fontSize: "var(--text-xs)", fontFamily: FG, fontWeight: 600, color: scoreColor(ps.score) }}>{ps.score}</span>
                  </div>
                  <div style={{ height: 6, borderRadius: 3, backgroundColor: "var(--secondary)", overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${ps.score}%`, borderRadius: 3, backgroundColor: scoreColor(ps.score), transition: "width 0.5s ease" }} />
                  </div>
                  <span style={{ fontSize: "var(--text-2xs)", fontFamily: FG, color: "var(--muted-foreground)" }}>{ps.detail}</span>
                </div>
              ))}
              <div style={{
                marginTop: "var(--space-2)", padding: "var(--space-2) var(--space-3)",
                borderRadius: "var(--radius)", backgroundColor: "var(--secondary)",
                fontSize: "var(--text-xs)", fontFamily: FG, color: "var(--muted-foreground)",
              }}>
                <strong>What changed:</strong> SW coverage gap widened after Radar SW-2 terrain shadow confirmed; interceptor availability dropped due to concurrent engagement + cooldown.
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* ============================================================ */}
      {/*  SECTION C — Risk Windows + Next Best Defence Move             */}
      {/* ============================================================ */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-5)" }}>
        {/* C1: Risk Windows */}
        <Card style={widgetCardStyle}>
          <div style={hdrStyle}>
            <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
              <Clock size={16} style={{ color: "var(--badge-warning-text)" }} />
              <span style={titleStyle}>Predicted Risk Windows</span>
            </div>
          </div>
          <div style={bodyStyle}>
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
              {RISK_WINDOWS.map((rw) => (
                <div
                  key={rw.id}
                  style={{
                    padding: "var(--space-3)", borderRadius: "var(--radius)",
                    border: "1px solid var(--border)", backgroundColor: "var(--card)",
                    display: "flex", flexDirection: "column", gap: "var(--space-2)",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
                      <span style={{ fontFamily: FG, fontSize: "var(--text-sm)", fontWeight: 600, color: "var(--foreground)" }}>
                        {rw.timeStart} \u2013 {rw.timeEnd}
                      </span>
                      <StatusBadge label={rw.riskLevel} color={riskLevelColor(rw.riskLevel)} dot />
                    </div>
                    <span style={{ fontFamily: FG, fontSize: "var(--text-xs)", color: "var(--muted-foreground)" }}>
                      {rw.confidence}% confidence
                    </span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
                    <MapPin size={12} style={{ color: "var(--muted-foreground)" }} />
                    <span style={{ fontFamily: FG, fontSize: "var(--text-xs)", color: "var(--foreground)" }}>{rw.corridor}</span>
                    <span style={{ fontFamily: FG, fontSize: "var(--text-2xs)", color: "var(--muted-foreground)" }}>\u2014 {rw.threatClass}</span>
                  </div>
                  <span style={{ fontFamily: FG, fontSize: "var(--text-xs)", color: "var(--muted-foreground)" }}>
                    {rw.whyNow}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </Card>

        {/* C2: Next Best Defence Move (Hero Rec) */}
        <Card style={{ ...widgetCardStyle, borderLeft: `3px solid ${urgencyBorder(ELEVATE_RECS[0].urgency)}` }}>
          <div style={hdrStyle}>
            <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
              <Zap size={16} style={{ color: "var(--badge-warning-text)" }} />
              <span style={titleStyle}>Next Best Defence Move</span>
            </div>
          </div>
          <div style={bodyStyle}>
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
              <span style={{ fontFamily: FG, fontSize: "var(--text-sm)", fontWeight: 600, color: "var(--foreground)", lineHeight: 1.4 }}>
                {ELEVATE_RECS[0].title}
              </span>
              <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)", flexWrap: "wrap" }}>
                <StatusBadge label={ELEVATE_RECS[0].category} color={categoryBadgeColor(ELEVATE_RECS[0].category)} />
                {ELEVATE_RECS[0].urgency && <StatusBadge label={ELEVATE_RECS[0].urgency} color={urgencyBadgeColor(ELEVATE_RECS[0].urgency)} dot />}
                <span style={{ fontFamily: FG, fontSize: "var(--text-xs)", color: "var(--muted-foreground)" }}>
                  {ELEVATE_RECS[0].confidence}% confidence
                </span>
              </div>
              <div style={{ padding: "var(--space-2) var(--space-3)", borderRadius: "var(--radius)", backgroundColor: "var(--secondary)", fontSize: "var(--text-xs)", fontFamily: FG, color: "var(--foreground)" }}>
                <strong>Impact:</strong> {ELEVATE_RECS[0].expectedImpact}
              </div>
              <div style={{ fontSize: "var(--text-xs)", fontFamily: FG, color: "var(--muted-foreground)" }}>
                <strong>Why now:</strong> {ELEVATE_RECS[0].whyNow}
              </div>
              <ul style={{ margin: 0, paddingLeft: 16, fontSize: "var(--text-xs)", fontFamily: FG, color: "var(--muted-foreground)", display: "flex", flexDirection: "column", gap: 4 }}>
                {ELEVATE_RECS[0].evidenceBullets.map((b, i) => <li key={i}>{b}</li>)}
              </ul>
              <div style={{ display: "flex", gap: "var(--space-2)", flexWrap: "wrap", marginTop: "var(--space-1)" }}>
                <button
                  onClick={() => setDetailId(ELEVATE_RECS[0].id)}
                  style={{
                    padding: "var(--space-2) var(--space-3)", borderRadius: "var(--radius)",
                    border: "1px solid var(--border)", background: "var(--card)",
                    fontFamily: FG, fontSize: "var(--text-xs)", cursor: "pointer", color: "var(--foreground)",
                    display: "flex", alignItems: "center", gap: 4,
                  }}
                >
                  <Eye size={12} /> Review details
                </button>
                <button
                  onClick={() => handleAccept(ELEVATE_RECS[0].id)}
                  style={{
                    padding: "var(--space-2) var(--space-3)", borderRadius: "var(--radius)",
                    border: "none", background: "var(--badge-success-bg)",
                    fontFamily: FG, fontSize: "var(--text-xs)", cursor: "pointer", color: "var(--badge-success-text)",
                    fontWeight: 600,
                  }}
                >
                  Accept as Plan
                </button>
                <button
                  onClick={() => handleConvertToTask(ELEVATE_RECS[0].id)}
                  style={{
                    padding: "var(--space-2) var(--space-3)", borderRadius: "var(--radius)",
                    border: "1px solid var(--badge-indigo-border)", background: "var(--badge-indigo-bg)",
                    fontFamily: FG, fontSize: "var(--text-xs)", cursor: "pointer", color: "var(--badge-indigo-text)",
                  }}
                >
                  Convert to Task
                </button>
                <button
                  onClick={() => handleDismiss(ELEVATE_RECS[0].id)}
                  style={{
                    padding: "var(--space-2) var(--space-3)", borderRadius: "var(--radius)",
                    border: "1px solid var(--border)", background: "none",
                    fontFamily: FG, fontSize: "var(--text-xs)", cursor: "pointer", color: "var(--muted-foreground)",
                  }}
                >
                  Dismiss
                </button>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* ============================================================ */}
      {/*  SECTION D — Threat Landscape Trends                          */}
      {/* ============================================================ */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-5)" }}>
        {/* Stacked area chart */}
        <Card style={widgetCardStyle}>
          <div style={hdrStyle}>
            <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
              <BarChart3 size={16} style={{ color: "var(--muted-foreground)" }} />
              <span style={titleStyle}>Threat Volume Trends (7 Day)</span>
            </div>
          </div>
          <div style={bodyStyle}>
            {chartReady && (
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={THREAT_TREND_DATA} margin={cMargin}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="day" tick={tick} tickLine={false} axisLine={false} />
                  <YAxis tick={tick} tickLine={false} axisLine={false} />
                  <RechartsTooltip contentStyle={ttStyle} />
                  <Legend wrapperStyle={{ fontSize: "var(--text-2xs)", fontFamily: FG, paddingTop: "var(--space-2)" }} />
                  <Area type="monotone" dataKey="commercial" stackId="1" stroke={AREA_COLORS.commercial} fill={AREA_COLORS.commercial} fillOpacity={0.6} />
                  <Area type="monotone" dataKey="surveillance" stackId="1" stroke={AREA_COLORS.surveillance} fill={AREA_COLORS.surveillance} fillOpacity={0.6} />
                  <Area type="monotone" dataKey="loitering" stackId="1" stroke={AREA_COLORS.loitering} fill={AREA_COLORS.loitering} fillOpacity={0.6} />
                  <Area type="monotone" dataKey="tactical" stackId="1" stroke={AREA_COLORS.tactical} fill={AREA_COLORS.tactical} fillOpacity={0.6} />
                  <Area type="monotone" dataKey="swarm" stackId="1" stroke={AREA_COLORS.swarm} fill={AREA_COLORS.swarm} fillOpacity={0.6} />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>

        {/* Top corridors */}
        <Card style={widgetCardStyle}>
          <div style={hdrStyle}>
            <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
              <Target size={16} style={{ color: "var(--muted-foreground)" }} />
              <span style={titleStyle}>Top Approach Corridors</span>
            </div>
          </div>
          <div style={bodyStyle}>
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
              {/* Header */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 60px 60px 80px", gap: "var(--space-2)" }}>
                <span style={colHdrStyle}>Corridor</span>
                <span style={{ ...colHdrStyle, textAlign: "right" }}>Threats</span>
                <span style={{ ...colHdrStyle, textAlign: "center" }}>Trend</span>
                <span style={{ ...colHdrStyle, textAlign: "right" }}>Last</span>
              </div>
              {TOP_CORRIDORS.map((c, i) => (
                <div key={c.name} style={{ display: "grid", gridTemplateColumns: "1fr 60px 60px 80px", gap: "var(--space-2)", alignItems: "center", padding: "var(--space-2) 0", borderTop: i > 0 ? "1px solid var(--border)" : "none" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
                    <span style={{ fontFamily: FG, fontSize: "var(--text-xs)", fontWeight: 500, color: "var(--foreground)" }}>{c.name}</span>
                  </div>
                  <span style={{ fontFamily: FG, fontSize: "var(--text-sm)", fontWeight: 600, color: "var(--foreground)", textAlign: "right" }}>{c.threats}</span>
                  <div style={{ display: "flex", justifyContent: "center" }}>
                    {c.trend === "up" && <TrendingUp size={14} style={{ color: "var(--badge-error-text)" }} />}
                    {c.trend === "down" && <TrendingDown size={14} style={{ color: "var(--badge-success-text)" }} />}
                    {c.trend === "stable" && <Activity size={14} style={{ color: "var(--muted-foreground)" }} />}
                  </div>
                  <span style={{ fontFamily: FG, fontSize: "var(--text-xs)", color: "var(--muted-foreground)", textAlign: "right" }}>{c.lastIncursion}</span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>

      {/* ============================================================ */}
      {/*  SECTION E — Coverage & Constraint Intelligence                */}
      {/* ============================================================ */}
      <Card style={widgetCardStyle}>
        <div style={hdrStyle}>
          <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
            <Layers size={16} style={{ color: "var(--muted-foreground)" }} />
            <span style={titleStyle}>Coverage & Constraint Intelligence</span>
          </div>
        </div>
        <div style={bodyStyle}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: "var(--space-4)" }}>
            {/* Coverage Gaps */}
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
              <span style={colHdrStyle}>Coverage Gaps</span>
              {[
                { label: "SW Approach — 1.8km blind spot", severity: "high" },
                { label: "NE-7 zone thinning after 06:30", severity: "medium" },
              ].map((g, i) => (
                <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: "var(--space-2)", fontSize: "var(--text-xs)", fontFamily: FG, color: "var(--foreground)" }}>
                  <span style={{ width: 6, height: 6, borderRadius: "50%", backgroundColor: severityBorderColor(g.severity), flexShrink: 0, marginTop: 4 }} />
                  <span>{g.label}</span>
                </div>
              ))}
              <button
                onClick={() => toast.info("Opening coverage gap analysis...")}
                style={{ background: "none", border: "none", padding: 0, cursor: "pointer", fontFamily: FG, fontSize: "var(--text-xs)", color: "var(--badge-indigo-text)", display: "flex", alignItems: "center", gap: 4, marginTop: "var(--space-1)" }}
              >
                View all <ChevronRight size={12} />
              </button>
            </div>

            {/* Frequency Conflicts */}
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
              <span style={colHdrStyle}>Frequency Conflicts</span>
              {[
                { label: "Block B — Jammer Alpha/Charlie overlap (5.8 GHz)", severity: "high" },
                { label: "Block A — Minor 2.4 GHz congestion", severity: "low" },
              ].map((g, i) => (
                <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: "var(--space-2)", fontSize: "var(--text-xs)", fontFamily: FG, color: "var(--foreground)" }}>
                  <span style={{ width: 6, height: 6, borderRadius: "50%", backgroundColor: severityBorderColor(g.severity), flexShrink: 0, marginTop: 4 }} />
                  <span>{g.label}</span>
                </div>
              ))}
              <button
                onClick={() => toast.info("Opening frequency conflict details...")}
                style={{ background: "none", border: "none", padding: 0, cursor: "pointer", fontFamily: FG, fontSize: "var(--text-xs)", color: "var(--badge-indigo-text)", display: "flex", alignItems: "center", gap: 4, marginTop: "var(--space-1)" }}
              >
                View all <ChevronRight size={12} />
              </button>
            </div>

            {/* EM Overlap */}
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
              <span style={colHdrStyle}>EM Overlap</span>
              {[
                { label: "Sector 3 — radar + jammer co-channel interference", severity: "medium" },
                { label: "SE boundary — comm link degradation during engagement", severity: "low" },
              ].map((g, i) => (
                <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: "var(--space-2)", fontSize: "var(--text-xs)", fontFamily: FG, color: "var(--foreground)" }}>
                  <span style={{ width: 6, height: 6, borderRadius: "50%", backgroundColor: severityBorderColor(g.severity), flexShrink: 0, marginTop: 4 }} />
                  <span>{g.label}</span>
                </div>
              ))}
              <button
                onClick={() => toast.info("Opening EM overlap analysis...")}
                style={{ background: "none", border: "none", padding: 0, cursor: "pointer", fontFamily: FG, fontSize: "var(--text-xs)", color: "var(--badge-indigo-text)", display: "flex", alignItems: "center", gap: 4, marginTop: "var(--space-1)" }}
              >
                View all <ChevronRight size={12} />
              </button>
            </div>

            {/* Asset Congestion */}
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
              <span style={colHdrStyle}>Asset Congestion</span>
              {[
                { label: "NE corridor — 2 interceptors, 1 jammer in 800m radius", severity: "medium" },
                { label: "Block B — 3 assets competing for engagement window", severity: "low" },
              ].map((g, i) => (
                <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: "var(--space-2)", fontSize: "var(--text-xs)", fontFamily: FG, color: "var(--foreground)" }}>
                  <span style={{ width: 6, height: 6, borderRadius: "50%", backgroundColor: severityBorderColor(g.severity), flexShrink: 0, marginTop: 4 }} />
                  <span>{g.label}</span>
                </div>
              ))}
              <button
                onClick={() => toast.info("Opening asset congestion view...")}
                style={{ background: "none", border: "none", padding: 0, cursor: "pointer", fontFamily: FG, fontSize: "var(--text-xs)", color: "var(--badge-indigo-text)", display: "flex", alignItems: "center", gap: 4, marginTop: "var(--space-1)" }}
              >
                View all <ChevronRight size={12} />
              </button>
            </div>
          </div>
        </div>
      </Card>

      {/* ============================================================ */}
      {/*  SECTION F — Elevate AI Recommendation Queue                   */}
      {/* ============================================================ */}
      <Card style={widgetCardStyle}>
        <div style={hdrStyle}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
              <Brain size={16} style={{ color: "var(--badge-indigo-text)" }} />
              <span style={titleStyle}>Elevate AI Recommendation Queue</span>
              <span style={{
                fontSize: "var(--text-2xs)", fontFamily: FG, color: "var(--muted-foreground)",
                backgroundColor: "var(--secondary)", borderRadius: "var(--radius)",
                padding: "0px 8px",
              }}>
                {filteredRecs.length}
              </span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
              {/* Search */}
              <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
                <Search size={12} style={{ position: "absolute", left: 8, color: "var(--muted-foreground)" }} />
                <input
                  value={searchQ}
                  onChange={(e) => setSearchQ(e.target.value)}
                  placeholder="Search recommendations..."
                  style={{
                    fontFamily: FG, fontSize: "var(--text-xs)", padding: "var(--space-1) var(--space-2) var(--space-1) 24px",
                    borderRadius: "var(--radius)", border: "1px solid var(--edge-gray-300)", background: "var(--card)",
                    color: "var(--foreground)", outline: "none", width: 200,
                  }}
                />
              </div>
              {/* Status filter (column funnel) */}
              <StatusColumnFilter
                values={Array.from(new Set(recs.map((r) => r.status))).sort()}
                selected={filterStatus}
                onSelect={setFilterStatus}
              />
            </div>
          </div>
        </div>
        <div style={bodyStyle}>
          <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
            {filteredRecs.length === 0 && (
              <div style={{ padding: "var(--space-5)", textAlign: "center", fontFamily: FG, fontSize: "var(--text-sm)", color: "var(--muted-foreground)" }}>
                No recommendations match the current filters.
              </div>
            )}
            {filteredRecs.map((rec) => {
              const isExpanded = expandedId === rec.id;
              return (
                <div
                  key={rec.id}
                  style={{
                    padding: "var(--space-3) var(--space-4)",
                    borderRadius: "var(--radius)",
                    border: "1px solid var(--border)",
                    borderLeft: `3px solid ${urgencyBorder(rec.urgency)}`,
                    backgroundColor: "var(--card)",
                    display: "flex", flexDirection: "column", gap: "var(--space-2)",
                  }}
                >
                  {/* Title row */}
                  <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "var(--space-3)" }}>
                    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-1)", flex: 1 }}>
                      <span style={{ fontFamily: FG, fontSize: "var(--text-sm)", fontWeight: 600, color: "var(--foreground)", lineHeight: 1.4 }}>
                        {rec.title}
                      </span>
                      <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)", flexWrap: "wrap" }}>
                        <StatusBadge label={rec.category} color={categoryBadgeColor(rec.category)} />
                        <StatusBadge label={rec.status} color={statusBadgeColor(rec.status)} dot />
                        {rec.urgency && <StatusBadge label={rec.urgency} color={urgencyBadgeColor(rec.urgency)} />}
                        <span style={{ fontFamily: FG, fontSize: "var(--text-xs)", color: "var(--muted-foreground)" }}>
                          {rec.confidence}% confidence
                        </span>
                      </div>
                    </div>
                    <span style={{ fontFamily: FG, fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", whiteSpace: "nowrap", flexShrink: 0 }}>
                      {rec.id}
                    </span>
                  </div>

                  {/* Impact + Why now */}
                  <div style={{ fontSize: "var(--text-xs)", fontFamily: FG, color: "var(--foreground)" }}>
                    <strong>Impact:</strong> {rec.expectedImpact}
                  </div>
                  <div style={{ fontSize: "var(--text-xs)", fontFamily: FG, color: "var(--muted-foreground)" }}>
                    <strong>Why now:</strong> {rec.whyNow}
                  </div>

                  {/* Trigger chips */}
                  <div style={{ display: "flex", gap: "var(--space-1)", flexWrap: "wrap" }}>
                    {rec.triggerChips.map((chip) => (
                      <span
                        key={chip}
                        style={{
                          fontFamily: FG, fontSize: "var(--text-2xs)", padding: "0px 8px",
                          borderRadius: 999, backgroundColor: "var(--secondary)", color: "var(--muted-foreground)",
                          border: "1px solid var(--border)",
                        }}
                      >
                        {chip}
                      </span>
                    ))}
                  </div>

                  {/* Evidence toggle */}
                  <button
                    onClick={() => setExpandedId(isExpanded ? null : rec.id)}
                    style={{
                      background: "none", border: "none", padding: 0, cursor: "pointer",
                      fontFamily: FG, fontSize: "var(--text-xs)", color: "var(--badge-indigo-text)",
                      display: "flex", alignItems: "center", gap: 4,
                    }}
                  >
                    <ChevronDown size={12} style={{ transform: isExpanded ? "rotate(180deg)" : "none", transition: "transform 0.2s" }} />
                    {isExpanded ? "Hide evidence" : "Show evidence"}
                  </button>
                  {isExpanded && (
                    <ul style={{ margin: 0, paddingLeft: 16, fontSize: "var(--text-xs)", fontFamily: FG, color: "var(--muted-foreground)", display: "flex", flexDirection: "column", gap: 4 }}>
                      {rec.evidenceBullets.map((b, i) => <li key={i}>{b}</li>)}
                    </ul>
                  )}

                  {/* CTAs */}
                  <div style={{ display: "flex", gap: "var(--space-2)", flexWrap: "wrap", marginTop: "var(--space-1)" }}>
                    {rec.status !== "Accepted" && rec.status !== "Dismissed" && rec.status !== "Implemented" && (
                      <button
                        onClick={() => handleAccept(rec.id)}
                        style={{
                          padding: "var(--space-1) var(--space-3)", borderRadius: "var(--radius)",
                          border: "none", background: "var(--badge-success-bg)",
                          fontFamily: FG, fontSize: "var(--text-xs)", cursor: "pointer", color: "var(--badge-success-text)", fontWeight: 600,
                        }}
                      >
                        Accept
                      </button>
                    )}
                    <button
                      onClick={() => setDetailId(rec.id)}
                      style={{
                        padding: "var(--space-1) var(--space-3)", borderRadius: "var(--radius)",
                        border: "1px solid var(--border)", background: "var(--card)",
                        fontFamily: FG, fontSize: "var(--text-xs)", cursor: "pointer", color: "var(--foreground)",
                        display: "flex", alignItems: "center", gap: 4,
                      }}
                    >
                      <Eye size={12} /> Review details
                    </button>
                    {rec.status !== "Accepted" && rec.status !== "Dismissed" && rec.status !== "Implemented" && (
                      <button
                        onClick={() => handleDismiss(rec.id)}
                        style={{
                          padding: "var(--space-1) var(--space-3)", borderRadius: "var(--radius)",
                          border: "1px solid var(--border)", background: "none",
                          fontFamily: FG, fontSize: "var(--text-xs)", cursor: "pointer", color: "var(--muted-foreground)",
                        }}
                      >
                        Dismiss
                      </button>
                    )}
                    <button
                      onClick={() => handleConvertToTask(rec.id)}
                      style={{
                        padding: "var(--space-1) var(--space-3)", borderRadius: "var(--radius)",
                        border: "1px solid var(--badge-indigo-border)", background: "var(--badge-indigo-bg)",
                        fontFamily: FG, fontSize: "var(--text-xs)", cursor: "pointer", color: "var(--badge-indigo-text)",
                      }}
                    >
                      Convert to Task
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </Card>

      {/* ============================================================ */}
      {/*  SECTION G — Recommendation Detail (inline)                    */}
      {/* ============================================================ */}
      {detailRec && (
        <Card style={{ ...widgetCardStyle, borderLeft: `3px solid ${urgencyBorder(detailRec.urgency)}` }}>
          <div style={hdrStyle}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
                <FileText size={16} style={{ color: "var(--badge-indigo-text)" }} />
                <span style={titleStyle}>Recommendation Detail — {detailRec.id}</span>
              </div>
              <button
                onClick={() => setDetailId(null)}
                style={{ background: "none", border: "none", cursor: "pointer", padding: "var(--space-1)", color: "var(--muted-foreground)" }}
              >
                <X size={16} />
              </button>
            </div>
          </div>
          <div style={bodyStyle}>
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
              {/* Summary */}
              <div>
                <span style={colHdrStyle}>Summary</span>
                <p style={{ fontFamily: FG, fontSize: "var(--text-sm)", color: "var(--foreground)", fontWeight: 600, margin: "var(--space-1) 0", lineHeight: 1.4 }}>
                  {detailRec.title}
                </p>
                <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)", flexWrap: "wrap" }}>
                  <StatusBadge label={detailRec.category} color={categoryBadgeColor(detailRec.category)} />
                  <StatusBadge label={detailRec.status} color={statusBadgeColor(detailRec.status)} dot />
                  {detailRec.urgency && <StatusBadge label={detailRec.urgency} color={urgencyBadgeColor(detailRec.urgency)} />}
                  <span style={{ fontFamily: FG, fontSize: "var(--text-xs)", color: "var(--muted-foreground)" }}>
                    {detailRec.confidence}% confidence
                  </span>
                </div>
                <div style={{ marginTop: "var(--space-2)", padding: "var(--space-2) var(--space-3)", borderRadius: "var(--radius)", backgroundColor: "var(--secondary)", fontSize: "var(--text-xs)", fontFamily: FG }}>
                  <strong>Expected Impact:</strong> {detailRec.expectedImpact}
                </div>
              </div>

              {/* AI Reasoning */}
              <div>
                <span style={colHdrStyle}>AI Reasoning</span>
                <p style={{ fontFamily: FG, fontSize: "var(--text-xs)", color: "var(--foreground)", margin: "var(--space-1) 0", lineHeight: 1.6 }}>
                  {detailRec.aiReasoning}
                </p>
              </div>

              {/* Supporting Evidence */}
              <div>
                <span style={colHdrStyle}>Supporting Evidence</span>
                <ul style={{ margin: "var(--space-1) 0 0 0", paddingLeft: 16, fontSize: "var(--text-xs)", fontFamily: FG, color: "var(--foreground)", display: "flex", flexDirection: "column", gap: 4 }}>
                  {detailRec.evidenceBullets.map((b, i) => <li key={i}>{b}</li>)}
                </ul>
                {/* Linked entities */}
                <div style={{ display: "flex", gap: "var(--space-2)", flexWrap: "wrap", marginTop: "var(--space-2)" }}>
                  {detailRec.linkedMissions.map((m) => (
                    <button
                      key={m}
                      onClick={() => openDrawer("mission-detail", m)}
                      style={{
                        background: "var(--badge-indigo-bg)", border: "1px solid var(--badge-indigo-border)",
                        borderRadius: "var(--radius)", padding: "0px 8px", cursor: "pointer",
                        fontFamily: FG, fontSize: "var(--text-2xs)", color: "var(--badge-indigo-text)",
                        display: "flex", alignItems: "center", gap: 4,
                      }}
                    >
                      <ExternalLink size={10} /> {m}
                    </button>
                  ))}
                  {detailRec.linkedThreats.map((t) => (
                    <button
                      key={t}
                      onClick={() => openDrawer("threat-detail", t)}
                      style={{
                        background: "var(--badge-error-bg)", border: "1px solid var(--badge-error-border)",
                        borderRadius: "var(--radius)", padding: "0px 8px", cursor: "pointer",
                        fontFamily: FG, fontSize: "var(--text-2xs)", color: "var(--badge-error-text)",
                        display: "flex", alignItems: "center", gap: 4,
                      }}
                    >
                      <ExternalLink size={10} /> {t}
                    </button>
                  ))}
                  {detailRec.linkedAssets.map((a) => (
                    <button
                      key={a}
                      onClick={() => openDrawer("asset-detail", a)}
                      style={{
                        background: "var(--badge-success-bg)", border: "1px solid var(--badge-success-border)",
                        borderRadius: "var(--radius)", padding: "0px 8px", cursor: "pointer",
                        fontFamily: FG, fontSize: "var(--text-2xs)", color: "var(--badge-success-text)",
                        display: "flex", alignItems: "center", gap: 4,
                      }}
                    >
                      <ExternalLink size={10} /> {a}
                    </button>
                  ))}
                </div>
              </div>

              {/* Alternative considered */}
              {detailRec.alternativeConsidered && (
                <div>
                  <span style={colHdrStyle}>Alternative Considered</span>
                  <div style={{ marginTop: "var(--space-1)", padding: "var(--space-2) var(--space-3)", borderRadius: "var(--radius)", border: "1px solid var(--border)", fontSize: "var(--text-xs)", fontFamily: FG }}>
                    <strong>{detailRec.alternativeConsidered.title}</strong>
                    <span style={{ color: "var(--muted-foreground)" }}> — {detailRec.alternativeConsidered.whyLower}</span>
                  </div>
                </div>
              )}

              {/* Suggested Action Plan */}
              <div>
                <span style={colHdrStyle}>Suggested Action Plan</span>
                <ol style={{ margin: "var(--space-1) 0 0 0", paddingLeft: 20, fontSize: "var(--text-xs)", fontFamily: FG, color: "var(--foreground)", display: "flex", flexDirection: "column", gap: 4 }}>
                  {detailRec.suggestedSteps.map((s, i) => <li key={i}>{s}</li>)}
                </ol>
              </div>

              {/* Risks / Guardrails */}
              <div>
                <span style={colHdrStyle}>Risks & Guardrails</span>
                <ul style={{ margin: "var(--space-1) 0 0 0", paddingLeft: 16, fontSize: "var(--text-xs)", fontFamily: FG, color: "var(--badge-warning-text)", display: "flex", flexDirection: "column", gap: 4 }}>
                  {detailRec.risks.map((r, i) => (
                    <li key={i} style={{ display: "flex", alignItems: "flex-start", gap: 4 }}>
                      <AlertTriangle size={12} style={{ flexShrink: 0, marginTop: 0 }} />
                      <span>{r}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Decision Panel */}
              <div style={{ padding: "var(--space-3)", borderRadius: "var(--radius)", border: "1px solid var(--border)", backgroundColor: "var(--secondary)" }}>
                <span style={colHdrStyle}>Decision Panel</span>
                {detailRec.decisionNote ? (
                  <div style={{ marginTop: "var(--space-2)", fontSize: "var(--text-xs)", fontFamily: FG }}>
                    <div style={{ color: "var(--foreground)" }}><strong>Decision:</strong> {detailRec.decisionNote}</div>
                    <div style={{ color: "var(--muted-foreground)", marginTop: 4 }}>By {detailRec.decidedBy} at {detailRec.decidedAt ? fmtDateTime(detailRec.decidedAt) : "N/A"}</div>
                  </div>
                ) : (
                  <div style={{ marginTop: "var(--space-2)", display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
                    <textarea
                      placeholder="Add decision note (optional)..."
                      style={{
                        fontFamily: FG, fontSize: "var(--text-xs)", padding: "var(--space-2)",
                        borderRadius: "var(--radius)", border: "1px solid var(--edge-gray-300)", background: "var(--card)",
                        color: "var(--foreground)", outline: "none", resize: "vertical", minHeight: 48, width: "100%",
                      }}
                    />
                    <div style={{ display: "flex", gap: "var(--space-2)" }}>
                      <button
                        onClick={() => { handleAccept(detailRec.id); setDetailId(null); }}
                        style={{
                          padding: "var(--space-2) var(--space-4)", borderRadius: "var(--radius)",
                          border: "none", background: "var(--badge-success-bg)",
                          fontFamily: FG, fontSize: "var(--text-xs)", cursor: "pointer", color: "var(--badge-success-text)", fontWeight: 600,
                          display: "flex", alignItems: "center", gap: 4,
                        }}
                      >
                        <ThumbsUp size={12} /> Accept
                      </button>
                      <button
                        onClick={() => { handleDismiss(detailRec.id); setDetailId(null); }}
                        style={{
                          padding: "var(--space-2) var(--space-4)", borderRadius: "var(--radius)",
                          border: "1px solid var(--border)", background: "none",
                          fontFamily: FG, fontSize: "var(--text-xs)", cursor: "pointer", color: "var(--muted-foreground)",
                          display: "flex", alignItems: "center", gap: 4,
                        }}
                      >
                        <ThumbsDown size={12} /> Dismiss
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Audit Trail / Versions */}
              <div>
                <span style={colHdrStyle}>Audit Trail</span>
                <div style={{ marginTop: "var(--space-1)", display: "flex", flexDirection: "column", gap: "var(--space-1)" }}>
                  {detailRec.versions.map((v) => (
                    <div key={v.version} style={{ display: "flex", alignItems: "center", gap: "var(--space-2)", fontSize: "var(--text-xs)", fontFamily: FG }}>
                      <span style={{ fontWeight: 600, color: "var(--foreground)", flexShrink: 0 }}>v{v.version}</span>
                      <span style={{ color: "var(--muted-foreground)", flexShrink: 0 }}>
                        {new Date(v.date).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
                          + " · "
                          + new Date(v.date).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </span>
                      <span style={{ color: "var(--foreground)" }}>{v.change}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* ============================================================ */}
      {/*  SECTION H — AAR Intelligence                                  */}
      {/* ============================================================ */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-5)" }}>
        {/* H1: Top recurring failure causes */}
        <Card style={widgetCardStyle}>
          <div style={hdrStyle}>
            <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
              <XCircle size={16} style={{ color: "var(--badge-error-text)" }} />
              <span style={titleStyle}>Top Failure Causes (AAR)</span>
            </div>
          </div>
          <div style={bodyStyle}>
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
              {sortedFailureCauses.length === 0 ? (
                <span style={{ fontFamily: FG, fontSize: "var(--text-xs)", color: "var(--muted-foreground)" }}>No failures recorded</span>
              ) : (
                sortedFailureCauses.map(([cause, count], i) => (
                  <div key={cause} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "var(--space-1) 0", borderTop: i > 0 ? "1px solid var(--border)" : "none" }}>
                    <span style={{ fontFamily: FG, fontSize: "var(--text-xs)", color: "var(--foreground)" }}>{cause}</span>
                    <span style={{ fontFamily: FG, fontSize: "var(--text-sm)", fontWeight: 600, color: "var(--badge-error-text)" }}>{count}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </Card>

        {/* H2: Success drivers */}
        <Card style={widgetCardStyle}>
          <div style={hdrStyle}>
            <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
              <CheckCircle size={16} style={{ color: "var(--badge-success-text)" }} />
              <span style={titleStyle}>Success Drivers (AAR)</span>
            </div>
          </div>
          <div style={bodyStyle}>
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
              {sortedSuccessDrivers.length === 0 ? (
                <span style={{ fontFamily: FG, fontSize: "var(--text-xs)", color: "var(--muted-foreground)" }}>No successes recorded</span>
              ) : (
                sortedSuccessDrivers.map(([driver, count], i) => (
                  <div key={driver} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "var(--space-1) 0", borderTop: i > 0 ? "1px solid var(--border)" : "none" }}>
                    <span style={{ fontFamily: FG, fontSize: "var(--text-xs)", color: "var(--foreground)" }}>{driver}</span>
                    <span style={{ fontFamily: FG, fontSize: "var(--text-sm)", fontWeight: 600, color: "var(--badge-success-text)" }}>{count}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </Card>

        {/* H3: Operator response patterns */}
        <Card style={widgetCardStyle}>
          <div style={hdrStyle}>
            <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
              <Activity size={16} style={{ color: "var(--muted-foreground)" }} />
              <span style={titleStyle}>Operator Response Patterns</span>
            </div>
          </div>
          <div style={bodyStyle}>
            {chartReady && (
              <ResponsiveContainer width="100%" height={160}>
                <BarChart data={operatorBarData} margin={cMargin}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="name" tick={tick} tickLine={false} axisLine={false} />
                  <YAxis tick={tick} tickLine={false} axisLine={false} label={{ value: "Avg s", angle: -90, position: "insideLeft", style: { ...tick, fontSize: 12 } }} />
                  <RechartsTooltip contentStyle={ttStyle} />
                  <Bar dataKey="avgDuration" fill="#6366f1" radius={[3, 3, 0, 0]}>
                    {operatorBarData.map((_, i) => (
                      <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>

        {/* H4: Predicted vs Actual */}
        <Card style={widgetCardStyle}>
          <div style={hdrStyle}>
            <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
              <BarChart3 size={16} style={{ color: "var(--muted-foreground)" }} />
              <span style={titleStyle}>Predicted vs Actual Performance</span>
            </div>
          </div>
          <div style={bodyStyle}>
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)", padding: "var(--space-2) 0" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span style={{ fontFamily: FG, fontSize: "var(--text-xs)", color: "var(--muted-foreground)" }}>Success Rate</span>
                <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontFamily: FG, fontSize: "var(--text-2xs)", color: "var(--muted-foreground)" }}>Predicted</div>
                    <div style={{ fontFamily: FG, fontSize: "var(--text-sm)", fontWeight: 600, color: "var(--badge-indigo-text)" }}>75%</div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontFamily: FG, fontSize: "var(--text-2xs)", color: "var(--muted-foreground)" }}>Actual</div>
                    <div style={{ fontFamily: FG, fontSize: "var(--text-sm)", fontWeight: 600, color: successRate >= 75 ? "var(--badge-success-text)" : "var(--badge-warning-text)" }}>{successRate}%</div>
                  </div>
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span style={{ fontFamily: FG, fontSize: "var(--text-xs)", color: "var(--muted-foreground)" }}>Avg Response Time</span>
                <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontFamily: FG, fontSize: "var(--text-2xs)", color: "var(--muted-foreground)" }}>Predicted</div>
                    <div style={{ fontFamily: FG, fontSize: "var(--text-sm)", fontWeight: 600, color: "var(--badge-indigo-text)" }}>42s</div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontFamily: FG, fontSize: "var(--text-2xs)", color: "var(--muted-foreground)" }}>Actual</div>
                    <div style={{ fontFamily: FG, fontSize: "var(--text-sm)", fontWeight: 600, color: "var(--badge-success-text)" }}>38s</div>
                  </div>
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span style={{ fontFamily: FG, fontSize: "var(--text-xs)", color: "var(--muted-foreground)" }}>Neutralization Rate</span>
                <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontFamily: FG, fontSize: "var(--text-2xs)", color: "var(--muted-foreground)" }}>Predicted</div>
                    <div style={{ fontFamily: FG, fontSize: "var(--text-sm)", fontWeight: 600, color: "var(--badge-indigo-text)" }}>80%</div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontFamily: FG, fontSize: "var(--text-2xs)", color: "var(--muted-foreground)" }}>Actual</div>
                    <div style={{ fontFamily: FG, fontSize: "var(--text-sm)", fontWeight: 600, color: "var(--badge-warning-text)" }}>73%</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* ============================================================ */}
      {/*  SECTION I — AI System Health                                  */}
      {/* ============================================================ */}
      <Card style={widgetCardStyle}>
        <div style={hdrStyle}>
          <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
            <Radio size={16} style={{ color: "var(--muted-foreground)" }} />
            <span style={titleStyle}>AI System Health</span>
          </div>
        </div>
        <div style={bodyStyle}>
          {/* Row 1: Metric cards */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: "var(--space-3)", marginBottom: "var(--space-4)" }}>
            <div style={{ padding: "var(--space-3)", borderRadius: "var(--radius)", border: "1px solid var(--border)", display: "flex", flexDirection: "column", gap: 4 }}>
              <span style={colHdrStyle}>Intel Ingestion</span>
              <span style={{ fontFamily: FG, fontSize: "var(--text-lg)", fontWeight: 700, color: "var(--foreground)" }}>
                {AI_HEALTH.intelIngestionRate.value}<span style={{ fontSize: "var(--text-xs)", fontWeight: 400 }}>{AI_HEALTH.intelIngestionRate.unit}</span>
              </span>
              <span style={{ fontFamily: FG, fontSize: "var(--text-2xs)", color: "var(--muted-foreground)" }}>{AI_HEALTH.intelIngestionRate.trend}</span>
            </div>
            <div style={{ padding: "var(--space-3)", borderRadius: "var(--radius)", border: "1px solid var(--border)", display: "flex", flexDirection: "column", gap: 4 }}>
              <span style={colHdrStyle}>Correlation Rate</span>
              <span style={{ fontFamily: FG, fontSize: "var(--text-lg)", fontWeight: 700, color: "var(--foreground)" }}>
                {AI_HEALTH.correlationRate.value}<span style={{ fontSize: "var(--text-xs)", fontWeight: 400 }}>{AI_HEALTH.correlationRate.unit}</span>
              </span>
              <span style={{ fontFamily: FG, fontSize: "var(--text-2xs)", color: "var(--muted-foreground)" }}>{AI_HEALTH.correlationRate.trend}</span>
            </div>
            <div style={{ padding: "var(--space-3)", borderRadius: "var(--radius)", border: "1px solid var(--border)", display: "flex", flexDirection: "column", gap: 4 }}>
              <span style={colHdrStyle}>Track Stability</span>
              <div style={{ fontFamily: FG, fontSize: "var(--text-xs)", color: "var(--foreground)", display: "flex", gap: "var(--space-2)" }}>
                <span>Lost: <strong style={{ color: "var(--badge-error-text)" }}>{AI_HEALTH.trackStability.lost}</strong></span>
                <span>Merged: <strong>{AI_HEALTH.trackStability.merged}</strong></span>
                <span>Split: <strong>{AI_HEALTH.trackStability.split}</strong></span>
              </div>
            </div>
            <div style={{ padding: "var(--space-3)", borderRadius: "var(--radius)", border: "1px solid var(--border)", display: "flex", flexDirection: "column", gap: 4 }}>
              <span style={colHdrStyle}>Mission Conversion</span>
              <span style={{ fontFamily: FG, fontSize: "var(--text-lg)", fontWeight: 700, color: "var(--foreground)" }}>
                {AI_HEALTH.missionConversionRate.value}<span style={{ fontSize: "var(--text-xs)", fontWeight: 400 }}>{AI_HEALTH.missionConversionRate.unit}</span>
              </span>
              <span style={{ fontFamily: FG, fontSize: "var(--text-2xs)", color: "var(--badge-success-text)" }}>{AI_HEALTH.missionConversionRate.trend}</span>
            </div>
            <div style={{ padding: "var(--space-3)", borderRadius: "var(--radius)", border: "1px solid var(--border)", display: "flex", flexDirection: "column", gap: 4 }}>
              <span style={colHdrStyle}>Review Backlog</span>
              <span style={{ fontFamily: FG, fontSize: "var(--text-lg)", fontWeight: 700, color: AI_HEALTH.reviewBacklog.value > 5 ? "var(--badge-error-text)" : "var(--foreground)" }}>
                {AI_HEALTH.reviewBacklog.value}
              </span>
              <span style={{ fontFamily: FG, fontSize: "var(--text-2xs)", color: "var(--muted-foreground)" }}>{AI_HEALTH.reviewBacklog.label}</span>
            </div>
          </div>

          {/* Row 2: Latency pipeline bar chart */}
          <div>
            <span style={{ ...colHdrStyle, display: "block", marginBottom: "var(--space-2)" }}>Latency Pipeline (seconds)</span>
            {chartReady && (
              <ResponsiveContainer width="100%" height={160}>
                <BarChart data={LATENCY_PIPELINE} layout="vertical" margin={{ ...cMargin, left: 100 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis type="number" tick={tick} tickLine={false} axisLine={false} />
                  <YAxis type="category" dataKey="stage" tick={tick} tickLine={false} axisLine={false} width={100} />
                  <RechartsTooltip contentStyle={ttStyle} />
                  <Legend wrapperStyle={{ fontSize: "var(--text-2xs)", fontFamily: FG, paddingTop: "var(--space-2)" }} />
                  <Bar dataKey="avg" fill="#6366f1" name="Avg (s)" radius={[0, 3, 3, 0]} />
                  <Bar dataKey="p95" fill="#f59e0b" name="P95 (s)" radius={[0, 3, 3, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </Card>

      {/* ============================================================ */}
      {/*  SECTION J — Demo Tools                                       */}
      {/* ============================================================ */}
      <div style={{ display: "flex", justifyContent: "center" }}>
        <button
          onClick={() => setShowDemoTools((v) => !v)}
          style={{
            background: "none", border: "none", cursor: "pointer",
            fontFamily: FG, fontSize: "var(--text-2xs)", color: "var(--muted-foreground)",
            display: "flex", alignItems: "center", gap: 4, opacity: 0.6,
          }}
        >
          {showDemoTools ? "Hide" : "Show"} Demo Tools
        </button>
      </div>
      {showDemoTools && (
        <Card style={{ ...widgetCardStyle, border: "1px dashed var(--badge-warning-border)" }}>
          <div style={hdrStyle}>
            <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
              <AlertTriangle size={16} style={{ color: "var(--badge-warning-text)" }} />
              <span style={titleStyle}>Demo Tools — Scenario Playback</span>
              <StatusBadge label="DEV ONLY" color="warning" />
            </div>
          </div>
          <div style={bodyStyle}>
            <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
              <button
                onClick={() => toast.success("Simulated intel injected — check Intel and Threat pages for new entries")}
                style={{
                  padding: "var(--space-2) var(--space-4)", borderRadius: "var(--radius)",
                  border: "1px solid var(--badge-warning-border)", background: "var(--badge-warning-bg)",
                  fontFamily: FG, fontSize: "var(--text-xs)", cursor: "pointer", color: "var(--badge-warning-text)",
                  fontWeight: 600, display: "flex", alignItems: "center", gap: 4,
                }}
              >
                <Zap size={12} /> Inject Simulated Intel
              </button>
              <span style={{ fontFamily: FG, fontSize: "var(--text-2xs)", color: "var(--muted-foreground)" }}>
                Injects a mock threat + intel object for scenario testing
              </span>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}

import React from "react";
import {
  Shield, Activity, AlertTriangle, Radio, Zap, Wrench,
  ChevronRight, ChevronDown, Search, ExternalLink, MapPin,
  Battery, Wifi, WifiOff, ListFilter, Check,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, ResponsiveContainer,
  Tooltip as RechartsTooltip, Legend, BarChart, Bar, Cell,
} from "recharts";
import {
  assets, missions, deviations, assetUsageHistory,
  assetUtilizationSummary, neutralizationEvents,
  formatTimestamp, getReadinessStyle,
  type Asset,
} from "../../data/mock-data";
import { SummaryCard } from "../ui/summary-card";
import { StatusBadge, statusToColor } from "../shared/StatusBadge";
import { useDrawer } from "../drawers/DrawerContext";
import {
  Table, TableHeader, TableBody, TableHead, TableRow, TableCell,
} from "../ui/table";

const FG = "'Figtree', sans-serif";

/* ------------------------------------------------------------------ */
/*  Header column-filter (funnel) — mirrors EdgeTable's per-column     */
/*  filter affordance: a ListFilter icon opening an "All" + values     */
/*  single-select popover.                                             */
/* ------------------------------------------------------------------ */

function HeaderColumnFilter({ label, values, selected, onSelect }: {
  label: string;
  values: string[];
  selected: string;          // "all" when no filter
  onSelect: (v: string) => void;
}) {
  const [open, setOpen] = React.useState(false);
  const active = selected !== "all";
  return (
    <span style={{ position: "relative", display: "inline-flex", alignItems: "center", gap: 4 }}>
      {label}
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
              padding: 4, fontFamily: FG, textTransform: "none",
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
/*  Shared style constants                                              */
/* ------------------------------------------------------------------ */

const widgetCardStyle: React.CSSProperties = {
  boxShadow: "var(--elevation-card)",
  borderRadius: "var(--radius-card)",
};
const hdrStyle: React.CSSProperties = { padding: "var(--space-5) var(--space-5) 0 var(--space-5)" };
const bodyStyle: React.CSSProperties = { padding: "var(--space-3) var(--space-5) var(--space-5) var(--space-5)" };
const titleStyle: React.CSSProperties = { fontSize: "var(--text-sm)", fontWeight: 600, color: "var(--foreground)", fontFamily: FG, letterSpacing: "-0.01em" };
const tick: any = { fontSize: "var(--text-2xs)", fill: "var(--muted-foreground)", fontFamily: FG };
const ttStyle: React.CSSProperties = { background: "var(--card)", border: "1px solid var(--border)", borderRadius: "var(--radius)", fontSize: "var(--text-xs)", fontFamily: FG };
const legStyle: React.CSSProperties = { fontSize: "var(--text-2xs)", fontFamily: FG, paddingTop: "var(--space-2)" };
const colHdrStyle: React.CSSProperties = {
  fontSize: "var(--text-2xs)", fontFamily: FG, fontWeight: 500,
  color: "var(--muted-foreground)", textTransform: "uppercase", letterSpacing: "0.04em",
};
const cMargin = { top: 4, right: 4, bottom: 0, left: 0 };

/* ------------------------------------------------------------------ */
/*  Readiness badge helper                                              */
/* ------------------------------------------------------------------ */

function ReadinessBadge({ status }: { status: string }) {
  const s = getReadinessStyle(status as any);
  return (
    <span style={{
      fontSize: "var(--text-2xs)", fontFamily: FG, fontWeight: 500, lineHeight: "16px",
      padding: "0px var(--space-2)", borderRadius: "999px",
      backgroundColor: s.bg, color: s.text, border: `1px solid ${s.border}`,
      whiteSpace: "nowrap",
    }}>
      {status}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  Mock supplementary data                                             */
/* ------------------------------------------------------------------ */

const OPERATIONAL_TEMPO_DATA = [
  { time: "00:00", deployments: 1, engagements: 0, neutralizations: 0, downtime: 0 },
  { time: "04:00", deployments: 0, engagements: 0, neutralizations: 0, downtime: 1 },
  { time: "06:00", deployments: 2, engagements: 1, neutralizations: 0, downtime: 0 },
  { time: "07:00", deployments: 3, engagements: 2, neutralizations: 1, downtime: 0 },
  { time: "08:00", deployments: 4, engagements: 3, neutralizations: 2, downtime: 0 },
  { time: "09:00", deployments: 2, engagements: 1, neutralizations: 1, downtime: 1 },
  { time: "12:00", deployments: 1, engagements: 0, neutralizations: 0, downtime: 0 },
  { time: "15:00", deployments: 3, engagements: 2, neutralizations: 2, downtime: 0 },
  { time: "18:00", deployments: 2, engagements: 1, neutralizations: 1, downtime: 0 },
  { time: "21:00", deployments: 1, engagements: 0, neutralizations: 0, downtime: 0 },
];

const FREQ_OCCUPANCY_DATA = [
  { band: "2.4 GHz", occupancy: 78, conflicts: 2 },
  { band: "5.8 GHz", occupancy: 65, conflicts: 3 },
  { band: "C-Band", occupancy: 42, conflicts: 0 },
  { band: "L-Band", occupancy: 30, conflicts: 1 },
];

const COVERAGE_GAPS = [
  { zone: "NW Corridor", gapType: "Coverage", severity: "High", impactedZone: "Protected Zone Alpha" },
  { zone: "SE Boundary", gapType: "Altitude Band", severity: "Medium", impactedZone: "Radar SE-4 sector" },
  { zone: "SW Approach", gapType: "Corridor Gap", severity: "Low", impactedZone: "Protected Zone Beta" },
];

const READINESS_BOTTLENECKS = [
  { asset: "Recon Falcon", issue: "Maintenance overdue", daysUnavail: 4 },
  { asset: "Interceptor Echo", issue: "Cooldown congestion", daysUnavail: 1 },
];

/* ------------------------------------------------------------------ */
/*  Component                                                           */
/* ------------------------------------------------------------------ */

export function AssetDashboardPage() {
  const { openDrawer } = useDrawer();
  const [chartReady, setChartReady] = React.useState(false);
  const [search, setSearch] = React.useState("");
  const [readinessFilter, setReadinessFilter] = React.useState("all");
  const [typeFilter, setTypeFilter] = React.useState("all");
  const [sortCol, setSortCol] = React.useState<string>("name");
  const [sortDir, setSortDir] = React.useState<"asc" | "desc">("asc");

  React.useEffect(() => {
    const frame = requestAnimationFrame(() => setChartReady(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  /* ================================================================ */
  /*  Computed data                                                    */
  /* ================================================================ */

  const deployed = assets.filter(a => a.readiness === "Deployed");
  const standby = assets.filter(a => a.readiness === "Standby");
  const operational = assets.filter(a => a.readiness === "Operational");
  const maintenance = assets.filter(a => a.readiness === "Maintenance");

  const avgEnergy = Math.round(
    assets.reduce((s, a) => s + (parseInt(a.energy) || 0), 0) / assets.length
  );

  const activeEngagements = missions.filter(m =>
    m.status === "Active" && m.assignedAssets.some(id => assets.some(a => a.id === id))
  );

  const coverageGapCount = COVERAGE_GAPS.length;
  const freqConflictCount = FREQ_OCCUPANCY_DATA.reduce((s, f) => s + f.conflicts, 0);

  // Filtered asset list for directory
  const filteredAssets = assets.filter(a => {
    if (readinessFilter !== "all" && a.readiness !== readinessFilter) return false;
    if (typeFilter !== "all" && a.type !== typeFilter) return false;
    if (search) {
      const q = search.toLowerCase();
      return a.name.toLowerCase().includes(q) || a.id.toLowerCase().includes(q) || a.type.toLowerCase().includes(q);
    }
    return true;
  });

  // Sort
  const sortedAssets = [...filteredAssets].sort((a, b) => {
    let va: string | number = "";
    let vb: string | number = "";
    if (sortCol === "name") { va = a.name; vb = b.name; }
    else if (sortCol === "type") { va = a.type; vb = b.type; }
    else if (sortCol === "readiness") { va = a.readiness; vb = b.readiness; }
    else if (sortCol === "energy") { va = parseInt(a.energy) || 0; vb = parseInt(b.energy) || 0; }
    else if (sortCol === "band") { va = a.frequencyBand; vb = b.frequencyBand; }
    if (typeof va === "number" && typeof vb === "number") return sortDir === "asc" ? va - vb : vb - va;
    return sortDir === "asc" ? String(va).localeCompare(String(vb)) : String(vb).localeCompare(String(va));
  });

  function toggleSort(col: string) {
    if (sortCol === col) setSortDir(d => d === "asc" ? "desc" : "asc");
    else { setSortCol(col); setSortDir("asc"); }
  }

  // Distinct values for column header filters
  const readinessValues = Array.from(new Set(assets.map(a => a.readiness).filter(Boolean))).sort();
  const typeValues = Array.from(new Set(assets.map(a => a.type).filter(Boolean))).sort();

  // Deviations linked to assets
  const assetDeviationCount: Record<string, number> = {};
  deviations.forEach(d => {
    d.impactedAssets.forEach(id => {
      assetDeviationCount[id] = (assetDeviationCount[id] || 0) + 1;
    });
  });

  // Assets with low energy
  const lowEnergyAssets = assets.filter(a => (parseInt(a.energy) || 0) < 30);

  // Maintenance-due assets
  const maintenanceAssets = assets.filter(a => a.readiness === "Maintenance");

  /* ================================================================ */
  /*  Render                                                           */
  /* ================================================================ */

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-5)" }}>

      {/* ================================================================
          A) Summary KPI Cards
      ================================================================ */}
      <div className="grid" style={{ gridTemplateColumns: "repeat(4, 1fr)", gap: "var(--space-4)" }}>
        <SummaryCard
          title="Total Assets"
          value={assets.length.toString()}
          subtitle={`${deployed.length} deployed · ${operational.length} operational`}
          onClick={() => setReadinessFilter("all")}
        />
        <SummaryCard
          title="Deployed Now"
          value={deployed.length.toString()}
          trendValue={`${standby.length} standby`}
          trendDirection="up"
          trendLabel="ready to deploy"
          subtitle="Active on the field"
          onClick={() => setReadinessFilter("Deployed")}
        />
        <SummaryCard
          title="Maintenance / Offline"
          value={maintenance.length.toString()}
          trendValue={maintenance.length > 0 ? "Attention" : "Clear"}
          trendDirection={maintenance.length > 0 ? "down" : "up"}
          trendLabel="assets unavailable"
          subtitle={`${lowEnergyAssets.length} energy below 30%`}
          onClick={() => setReadinessFilter("Maintenance")}
        />
        <SummaryCard
          title="Avg Energy State"
          value={`${avgEnergy}%`}
          subtitle={`${activeEngagements.length} active engagements`}
          onClick={() => {}}
        />
      </div>

      <div className="grid" style={{ gridTemplateColumns: "repeat(4, 1fr)", gap: "var(--space-4)" }}>
        <SummaryCard
          title="Standby"
          value={standby.length.toString()}
          subtitle="Ready for deployment"
        />
        <SummaryCard
          title="Active Engagements"
          value={activeEngagements.length.toString()}
          subtitle="Assets currently engaged"
        />
        <SummaryCard
          title="Coverage Gaps"
          value={coverageGapCount.toString()}
          trendValue={coverageGapCount > 0 ? "Open" : "None"}
          trendDirection={coverageGapCount > 0 ? "down" : "up"}
          trendLabel="gaps detected"
          subtitle="Zones with reduced coverage"
        />
        <SummaryCard
          title="Frequency Conflicts"
          value={freqConflictCount.toString()}
          trendValue={freqConflictCount > 0 ? "Active" : "None"}
          trendDirection={freqConflictCount > 0 ? "down" : "up"}
          trendLabel="conflicts"
          subtitle="EM interference patterns"
        />
      </div>

      {/* ================================================================
          B) Asset Utilization Summary Table
      ================================================================ */}
      <Card className="border border-border" style={widgetCardStyle}>
        <CardHeader style={hdrStyle}>
          <div className="flex items-center justify-between">
            <div className="flex items-center" style={{ gap: "var(--space-2)" }}>
              <Activity style={{ width: 14, height: 14, color: "var(--accent)" }} />
              <CardTitle style={titleStyle}>Asset Utilization Summary</CardTitle>
            </div>
          </div>
        </CardHeader>
        <CardContent style={bodyStyle}>
          <div style={{ border: "1px solid var(--border)", borderRadius: "var(--radius)", overflow: "hidden" }}>
            <div style={{ overflowX: "auto" }}>
              <Table>
                <TableHeader>
                  <TableRow>
                    {["Asset", "Status", "Deployments", "Avg Active Duration", "Detections", "Resolutions", "Deviations"].map(h => (
                      <TableHead key={h} style={{ ...colHdrStyle, padding: "var(--space-3)" }}>{h}</TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {assetUtilizationSummary.map(row => (
                    <TableRow
                      key={row.assetId}
                      className="cursor-pointer hover:bg-secondary/40 transition-colors"
                      onClick={() => openDrawer("catalogue-asset", row.assetId)}
                    >
                      <TableCell style={{ fontSize: "var(--text-sm)", fontFamily: FG, fontWeight: 500, color: "var(--foreground)", padding: "var(--space-3)" }}>
                        {row.name}
                      </TableCell>
                      <TableCell style={{ padding: "var(--space-3)" }}>
                        <StatusBadge label={row.status} color={statusToColor(row.status)} />
                      </TableCell>
                      <TableCell style={{ fontSize: "var(--text-sm)", fontFamily: FG, color: "var(--foreground)", padding: "var(--space-3)", fontVariantNumeric: "tabular-nums" }}>
                        {row.deployments}
                      </TableCell>
                      <TableCell style={{ fontSize: "var(--text-sm)", fontFamily: FG, color: "var(--muted-foreground)", padding: "var(--space-3)" }}>
                        {row.avgActiveTime}
                      </TableCell>
                      <TableCell style={{ fontSize: "var(--text-sm)", fontFamily: FG, color: "var(--foreground)", padding: "var(--space-3)", fontVariantNumeric: "tabular-nums" }}>
                        {row.detections}
                      </TableCell>
                      <TableCell style={{ fontSize: "var(--text-sm)", fontFamily: FG, color: "var(--foreground)", padding: "var(--space-3)", fontVariantNumeric: "tabular-nums" }}>
                        {row.resolutions}
                      </TableCell>
                      <TableCell style={{ fontSize: "var(--text-sm)", fontFamily: FG, color: "var(--foreground)", padding: "var(--space-3)", fontVariantNumeric: "tabular-nums" }}>
                        {assetDeviationCount[row.assetId] || 0}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ================================================================
          C) Operational Tempo (Last 24h)
      ================================================================ */}
      <Card className="border border-border" style={widgetCardStyle}>
        <CardHeader style={hdrStyle}>
          <div className="flex items-center" style={{ gap: "var(--space-2)" }}>
            <Zap style={{ width: 14, height: 14, color: "var(--chart-amber)" }} />
            <CardTitle style={titleStyle}>Operational Tempo (Last 24h)</CardTitle>
          </div>
        </CardHeader>
        <CardContent style={bodyStyle}>
          {chartReady && (
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={OPERATIONAL_TEMPO_DATA} margin={cMargin}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="time" tick={tick} />
                <YAxis tick={tick} allowDecimals={false} />
                <RechartsTooltip contentStyle={ttStyle} />
                <Legend wrapperStyle={legStyle} />
                <Area type="monotone" dataKey="deployments" name="Deployments" stroke="var(--chart-indigo)" fill="var(--chart-indigo)" fillOpacity={0.15} strokeWidth={2} />
                <Area type="monotone" dataKey="engagements" name="Engagements" stroke="var(--chart-amber)" fill="var(--chart-amber)" fillOpacity={0.1} strokeWidth={2} />
                <Area type="monotone" dataKey="neutralizations" name="Neutralizations" stroke="var(--chart-green)" fill="var(--chart-green)" fillOpacity={0.1} strokeWidth={2} />
                <Area type="monotone" dataKey="downtime" name="Downtime" stroke="var(--chart-red)" fill="var(--chart-red)" fillOpacity={0.1} strokeWidth={1.5} strokeDasharray="4 3" />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      {/* ================================================================
          D) Coverage & Readiness Gaps
      ================================================================ */}
      <div className="grid grid-cols-2" style={{ gap: "var(--space-4)" }}>
        {/* Coverage gaps */}
        <Card className="border border-border" style={widgetCardStyle}>
          <CardHeader style={hdrStyle}>
            <div className="flex items-center" style={{ gap: "var(--space-2)" }}>
              <AlertTriangle style={{ width: 14, height: 14, color: "var(--chart-red)" }} />
              <CardTitle style={titleStyle}>Coverage Gaps</CardTitle>
            </div>
          </CardHeader>
          <CardContent style={bodyStyle}>
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
              {COVERAGE_GAPS.map((g, i) => {
                const sevColor = g.severity === "High" ? "var(--chart-red)" : g.severity === "Medium" ? "var(--chart-amber)" : "var(--chart-slate)";
                return (
                  <div
                    key={i}
                    className="flex items-center cursor-pointer hover:bg-secondary/40 transition-colors"
                    style={{
                      gap: "var(--space-3)", padding: "var(--space-3) var(--space-4)",
                      borderRadius: "var(--radius)", border: "1px solid var(--border)",
                    }}
                  >
                    <div style={{ width: 8, height: 8, borderRadius: "50%", backgroundColor: sevColor, flexShrink: 0 }} />
                    <div className="flex-1 min-w-0">
                      <div style={{ fontSize: "var(--text-sm)", fontFamily: FG, fontWeight: 500, color: "var(--foreground)" }}>{g.zone}</div>
                      <div style={{ fontSize: "var(--text-xs)", fontFamily: FG, color: "var(--muted-foreground)" }}>
                        {g.gapType} · {g.severity} · {g.impactedZone}
                      </div>
                    </div>
                    <button
                      style={{
                        fontSize: "var(--text-2xs)", fontFamily: FG, fontWeight: 500, color: "var(--accent)",
                        background: "none", border: "none", cursor: "pointer", whiteSpace: "nowrap",
                      }}
                    >
                      Open map
                    </button>
                  </div>
                );
              })}
              {COVERAGE_GAPS.length === 0 && (
                <div style={{ padding: "var(--space-6)", textAlign: "center", fontSize: "var(--text-sm)", fontFamily: FG, color: "var(--muted-foreground)" }}>
                  No coverage gaps detected
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Readiness bottlenecks */}
        <Card className="border border-border" style={widgetCardStyle}>
          <CardHeader style={hdrStyle}>
            <div className="flex items-center" style={{ gap: "var(--space-2)" }}>
              <Wrench style={{ width: 14, height: 14, color: "var(--chart-amber)" }} />
              <CardTitle style={titleStyle}>Readiness Bottlenecks</CardTitle>
            </div>
          </CardHeader>
          <CardContent style={bodyStyle}>
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
              {READINESS_BOTTLENECKS.map((b, i) => (
                <div
                  key={i}
                  className="flex items-center"
                  style={{
                    gap: "var(--space-3)", padding: "var(--space-3) var(--space-4)",
                    borderRadius: "var(--radius)", border: "1px solid var(--border)",
                  }}
                >
                  <AlertTriangle style={{ width: 14, height: 14, color: "var(--chart-amber)", flexShrink: 0 }} />
                  <div className="flex-1 min-w-0">
                    <div style={{ fontSize: "var(--text-sm)", fontFamily: FG, fontWeight: 500, color: "var(--foreground)" }}>{b.asset}</div>
                    <div style={{ fontSize: "var(--text-xs)", fontFamily: FG, color: "var(--muted-foreground)" }}>
                      {b.issue} · Unavailable {b.daysUnavail}d
                    </div>
                  </div>
                </div>
              ))}
              {READINESS_BOTTLENECKS.length === 0 && (
                <div style={{ padding: "var(--space-6)", textAlign: "center", fontSize: "var(--text-sm)", fontFamily: FG, color: "var(--muted-foreground)" }}>
                  No bottlenecks
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* ================================================================
          E) Frequency Occupancy + Conflicts
      ================================================================ */}
      <Card className="border border-border" style={widgetCardStyle}>
        <CardHeader style={hdrStyle}>
          <div className="flex items-center" style={{ gap: "var(--space-2)" }}>
            <Radio style={{ width: 14, height: 14, color: "var(--chart-indigo)" }} />
            <CardTitle style={titleStyle}>Frequency Occupancy & Conflicts</CardTitle>
          </div>
        </CardHeader>
        <CardContent style={bodyStyle}>
          <div className="grid grid-cols-2" style={{ gap: "var(--space-5)" }}>
            {/* Bar chart */}
            <div>
              {chartReady && (
                <ResponsiveContainer width="100%" height={180}>
                  <BarChart data={FREQ_OCCUPANCY_DATA} margin={cMargin}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                    <XAxis dataKey="band" tick={tick} />
                    <YAxis tick={tick} domain={[0, 100]} />
                    <RechartsTooltip contentStyle={ttStyle} />
                    <Bar dataKey="occupancy" name="Occupancy %" radius={[4, 4, 0, 0]}>
                      {FREQ_OCCUPANCY_DATA.map((entry, idx) => (
                        <Cell key={idx} fill={entry.occupancy > 70 ? "var(--chart-red)" : entry.occupancy > 50 ? "var(--chart-amber)" : "var(--chart-indigo)"} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>

            {/* Conflict list */}
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
              <div style={{ fontSize: "var(--text-xs)", fontFamily: FG, fontWeight: 600, color: "var(--foreground)", marginBottom: "var(--space-1)" }}>
                Active Conflict Patterns
              </div>
              {FREQ_OCCUPANCY_DATA.filter(f => f.conflicts > 0).map((f, i) => (
                <div
                  key={i}
                  className="flex items-center"
                  style={{
                    gap: "var(--space-3)", padding: "var(--space-3) var(--space-4)",
                    borderRadius: "var(--radius)", border: "1px solid var(--border)",
                  }}
                >
                  <WifiOff style={{ width: 14, height: 14, color: "var(--chart-red)", flexShrink: 0 }} />
                  <div className="flex-1 min-w-0">
                    <div style={{ fontSize: "var(--text-sm)", fontFamily: FG, fontWeight: 500, color: "var(--foreground)" }}>
                      {f.band} — {f.conflicts} conflict{f.conflicts > 1 ? "s" : ""}
                    </div>
                    <div style={{ fontSize: "var(--text-xs)", fontFamily: FG, color: "var(--muted-foreground)" }}>
                      Occupancy {f.occupancy}% — interference detected
                    </div>
                  </div>
                </div>
              ))}
              {FREQ_OCCUPANCY_DATA.filter(f => f.conflicts > 0).length === 0 && (
                <div style={{ padding: "var(--space-6)", textAlign: "center", fontSize: "var(--text-sm)", fontFamily: FG, color: "var(--muted-foreground)" }}>
                  No active conflicts
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ================================================================
          F) Asset Health & Maintenance
      ================================================================ */}
      <Card className="border border-border" style={widgetCardStyle}>
        <CardHeader style={hdrStyle}>
          <div className="flex items-center" style={{ gap: "var(--space-2)" }}>
            <Wrench style={{ width: 14, height: 14, color: "var(--chart-amber)" }} />
            <CardTitle style={titleStyle}>Asset Health & Maintenance</CardTitle>
          </div>
        </CardHeader>
        <CardContent style={bodyStyle}>
          <div className="grid grid-cols-3" style={{ gap: "var(--space-4)" }}>
            {/* Maintenance due */}
            <div>
              <div style={{ fontSize: "var(--text-xs)", fontFamily: FG, fontWeight: 600, color: "var(--foreground)", marginBottom: "var(--space-3)" }}>
                Maintenance Due
              </div>
              {maintenanceAssets.length === 0 ? (
                <div style={{ padding: "var(--space-4)", textAlign: "center", fontSize: "var(--text-xs)", fontFamily: FG, color: "var(--muted-foreground)", border: "1px solid var(--border)", borderRadius: "var(--radius)" }}>
                  No assets in maintenance
                </div>
              ) : (
                maintenanceAssets.map(a => (
                  <div
                    key={a.id}
                    className="cursor-pointer hover:bg-secondary/40 transition-colors"
                    onClick={() => openDrawer("catalogue-asset", a.id)}
                    style={{
                      padding: "var(--space-3)", borderRadius: "var(--radius)", border: "1px solid var(--border)",
                      marginBottom: "var(--space-2)",
                    }}
                  >
                    <div style={{ fontSize: "var(--text-sm)", fontFamily: FG, fontWeight: 500, color: "var(--foreground)" }}>{a.name}</div>
                    <div style={{ fontSize: "var(--text-xs)", fontFamily: FG, color: "var(--muted-foreground)" }}>{a.id} · {a.type}</div>
                  </div>
                ))
              )}
            </div>

            {/* Low energy */}
            <div>
              <div style={{ fontSize: "var(--text-xs)", fontFamily: FG, fontWeight: 600, color: "var(--foreground)", marginBottom: "var(--space-3)" }}>
                Energy Below Threshold
              </div>
              {lowEnergyAssets.length === 0 ? (
                <div style={{ padding: "var(--space-4)", textAlign: "center", fontSize: "var(--text-xs)", fontFamily: FG, color: "var(--muted-foreground)", border: "1px solid var(--border)", borderRadius: "var(--radius)" }}>
                  All assets above threshold
                </div>
              ) : (
                lowEnergyAssets.map(a => (
                  <div
                    key={a.id}
                    className="cursor-pointer hover:bg-secondary/40 transition-colors"
                    onClick={() => openDrawer("catalogue-asset", a.id)}
                    style={{
                      padding: "var(--space-3)", borderRadius: "var(--radius)", border: "1px solid var(--border)",
                      marginBottom: "var(--space-2)",
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <span style={{ fontSize: "var(--text-sm)", fontFamily: FG, fontWeight: 500, color: "var(--foreground)" }}>{a.name}</span>
                      <span style={{
                        fontSize: "var(--text-xs)", fontFamily: FG, fontWeight: 600,
                        color: parseInt(a.energy) < 15 ? "var(--chart-red)" : "var(--chart-amber)",
                      }}>
                        {a.energy}
                      </span>
                    </div>
                    <div style={{ fontSize: "var(--text-xs)", fontFamily: FG, color: "var(--muted-foreground)" }}>{a.id}</div>
                  </div>
                ))
              )}
            </div>

            {/* Degraded / recently failed */}
            <div>
              <div style={{ fontSize: "var(--text-xs)", fontFamily: FG, fontWeight: 600, color: "var(--foreground)", marginBottom: "var(--space-3)" }}>
                Degraded Performance
              </div>
              {assets.filter(a => a.atmosAiFlag).map(a => (
                <div
                  key={a.id}
                  className="cursor-pointer hover:bg-secondary/40 transition-colors"
                  onClick={() => openDrawer("catalogue-asset", a.id)}
                  style={{
                    padding: "var(--space-3)", borderRadius: "var(--radius)", border: "1px solid var(--border)",
                    marginBottom: "var(--space-2)",
                  }}
                >
                  <div style={{ fontSize: "var(--text-sm)", fontFamily: FG, fontWeight: 500, color: "var(--foreground)" }}>{a.name}</div>
                  <div style={{ fontSize: "var(--text-xs)", fontFamily: FG, color: "var(--chart-amber)" }}>{a.atmosAiFlag}</div>
                </div>
              ))}
              {assets.filter(a => a.atmosAiFlag).length === 0 && (
                <div style={{ padding: "var(--space-4)", textAlign: "center", fontSize: "var(--text-xs)", fontFamily: FG, color: "var(--muted-foreground)", border: "1px solid var(--border)", borderRadius: "var(--radius)" }}>
                  No degraded assets
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ================================================================
          G) Asset Directory Table (full list)
      ================================================================ */}
      <Card className="border border-border" style={widgetCardStyle}>
        <CardHeader style={hdrStyle}>
          <div className="flex items-center justify-between">
            <div className="flex items-center" style={{ gap: "var(--space-2)" }}>
              <Shield style={{ width: 14, height: 14, color: "var(--accent)" }} />
              <CardTitle style={titleStyle}>Asset Directory</CardTitle>
              <span style={{ fontSize: "var(--text-xs)", fontFamily: FG, color: "var(--muted-foreground)", marginLeft: "var(--space-2)" }}>
                {sortedAssets.length} of {assets.length}
              </span>
            </div>
            <div className="flex items-center" style={{ gap: "var(--space-3)" }}>
              {/* Search */}
              <div style={{ position: "relative" }}>
                <Search style={{ position: "absolute", left: 10, top: 9, width: 14, height: 14, color: "var(--muted-foreground)" }} />
                <input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search assets..."
                  style={{
                    height: 32, width: 180, borderRadius: "var(--radius-button)",
                    border: "1px solid var(--edge-gray-300)", backgroundColor: "var(--card)",
                    paddingLeft: 32, paddingRight: "var(--space-3)",
                    fontSize: "var(--text-xs)", fontFamily: FG, color: "var(--foreground)",
                  }}
                />
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent style={bodyStyle}>
          <div style={{ border: "1px solid var(--border)", borderRadius: "var(--radius)", overflow: "hidden" }}>
            <div style={{ overflowX: "auto" }}>
              <Table>
                <TableHeader>
                  <TableRow>
                    {[
                      { key: "name", label: "Asset" },
                      { key: "id", label: "ID" },
                      { key: "type", label: "Type" },
                      { key: "readiness", label: "Readiness" },
                      { key: "location", label: "Location" },
                      { key: "band", label: "Band" },
                      { key: "coverage", label: "Coverage" },
                      { key: "power", label: "Power" },
                      { key: "energy", label: "Energy" },
                      { key: "mode", label: "Mode" },
                    ].map(col => (
                      <TableHead
                        key={col.key}
                        className="cursor-pointer select-none"
                        onClick={() => toggleSort(col.key)}
                        style={{ ...colHdrStyle, padding: "var(--space-3)", whiteSpace: "nowrap", position: "relative" }}
                      >
                        {col.key === "type" ? (
                          <HeaderColumnFilter label="Type" values={typeValues} selected={typeFilter} onSelect={setTypeFilter} />
                        ) : col.key === "readiness" ? (
                          <HeaderColumnFilter label="Readiness" values={readinessValues} selected={readinessFilter} onSelect={setReadinessFilter} />
                        ) : (
                          col.label
                        )}
                        {sortCol === col.key && (
                          <span style={{ marginLeft: 4 }}>{sortDir === "asc" ? "↑" : "↓"}</span>
                        )}
                      </TableHead>
                    ))}
                    <TableHead style={{ ...colHdrStyle, padding: "var(--space-3)" }}>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sortedAssets.map(a => (
                    <TableRow
                      key={a.id}
                      className="cursor-pointer hover:bg-secondary/40 transition-colors"
                      onClick={() => openDrawer("catalogue-asset", a.id)}
                    >
                      <TableCell style={{ fontSize: "var(--text-xs)", fontFamily: FG, fontWeight: 500, color: "var(--foreground)", padding: "var(--space-3)", whiteSpace: "nowrap" }}>
                        {a.name}
                      </TableCell>
                      <TableCell style={{ fontSize: "var(--text-xs)", fontFamily: FG, color: "var(--muted-foreground)", padding: "var(--space-3)", whiteSpace: "nowrap" }}>
                        {a.id}
                      </TableCell>
                      <TableCell style={{ fontSize: "var(--text-xs)", fontFamily: FG, color: "var(--muted-foreground)", padding: "var(--space-3)", whiteSpace: "nowrap" }}>
                        {a.type}
                      </TableCell>
                      <TableCell style={{ padding: "var(--space-3)" }}>
                        <ReadinessBadge status={a.readiness} />
                      </TableCell>
                      <TableCell style={{ fontSize: "var(--text-xs)", fontFamily: FG, color: "var(--muted-foreground)", padding: "var(--space-3)", whiteSpace: "nowrap" }}>
                        {a.position ? `${a.position.lat.toFixed(3)}, ${a.position.lng.toFixed(3)}` : "—"}
                      </TableCell>
                      <TableCell style={{ fontSize: "var(--text-xs)", fontFamily: FG, color: "var(--muted-foreground)", padding: "var(--space-3)", whiteSpace: "nowrap" }}>
                        {a.frequencyBand}
                      </TableCell>
                      <TableCell style={{ fontSize: "var(--text-xs)", fontFamily: FG, color: "var(--muted-foreground)", padding: "var(--space-3)", whiteSpace: "nowrap" }}>
                        {a.coverageRadius}m
                      </TableCell>
                      <TableCell style={{ fontSize: "var(--text-xs)", fontFamily: FG, color: "var(--muted-foreground)", padding: "var(--space-3)", whiteSpace: "nowrap" }}>
                        {a.power}
                      </TableCell>
                      <TableCell style={{ padding: "var(--space-3)" }}>
                        <div className="flex items-center" style={{ gap: "var(--space-2)" }}>
                          <div style={{
                            width: 40, height: 6, borderRadius: 3, backgroundColor: "var(--secondary)", overflow: "hidden",
                          }}>
                            <div style={{
                              width: `${parseInt(a.energy) || 0}%`, height: "100%", borderRadius: 3,
                              backgroundColor: (parseInt(a.energy) || 0) < 30 ? "var(--chart-red)" : (parseInt(a.energy) || 0) < 60 ? "var(--chart-amber)" : "var(--chart-green)",
                            }} />
                          </div>
                          <span style={{ fontSize: "var(--text-2xs)", fontFamily: FG, color: "var(--muted-foreground)", fontVariantNumeric: "tabular-nums" }}>
                            {a.energy}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell style={{ fontSize: "var(--text-xs)", fontFamily: FG, color: "var(--muted-foreground)", padding: "var(--space-3)", whiteSpace: "nowrap" }}>
                        {a.engagementMode}
                      </TableCell>
                      <TableCell style={{ padding: "var(--space-3)" }} onClick={e => e.stopPropagation()}>
                        <div className="flex items-center" style={{ gap: "var(--space-2)" }}>
                          <button
                            onClick={() => openDrawer("catalogue-asset", a.id)}
                            style={{
                              background: "none", border: "none", cursor: "pointer", padding: 4,
                              color: "var(--muted-foreground)", display: "flex", alignItems: "center",
                            }}
                            title="Open detail"
                          >
                            <ExternalLink style={{ width: 14, height: 14 }} />
                          </button>
                          {(a.readiness === "Deployed" || a.readiness === "Standby") && (
                            <button
                              style={{
                                background: "none", border: "none", cursor: "pointer", padding: 4,
                                color: "var(--muted-foreground)", display: "flex", alignItems: "center",
                              }}
                              title="Pin on map"
                            >
                              <MapPin style={{ width: 14, height: 14 }} />
                            </button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        </CardContent>
      </Card>

    </div>
  );
}

/**
 * SitesDashboardPage — protected-site posture & coverage gaps.
 *
 * Layout:
 *   • KPI strip (6)
 *   • Exposure callout (when present)
 *   • Coverage matrix (Priority × ADC) — full-width table grid
 *   • Row : Sector donut · ADC donut · Population-by-threat bars
 *   • Exposed watchlist table (full width)
 *   • Row : Sector ADC parity bar · Geo clusters table
 */

import React, { useMemo } from "react";
import { AlertOctagon } from "lucide-react";
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip as RTooltip, Cell, PieChart, Pie, Legend, LabelList,
} from "recharts";
import {
  Panel, StatStrip, Pill, InsightCallout, CHART,
  DataTable, THead, TR, TD,
} from "./dashboard-primitives";
import { sites } from "../../data/mock-data";

const FG = "'Figtree', sans-serif";

const PRIORITY_RANK: Record<string, number> = { Critical: 4, High: 3, Medium: 2, Low: 1 };
const THREAT_RANK:   Record<string, number> = { Severe: 4, High: 3, Medium: 2, Low: 1 };

/** Semantic colours per ADC level (traffic-light) */
const ADC_HUE: Record<string, string> = {
  Full:    "var(--chart-green)",
  Partial: "var(--chart-amber)",
  None:    "var(--chart-red)",
};

/** Threat severity */
const THREAT_HUE: Record<string, string> = {
  Severe: "var(--chart-red)",
  High:   "var(--chart-amber)",
  Medium: "var(--chart-indigo)",
  Low:    "var(--chart-green)",
};

/** Sector palette */
const SECTOR_HUE: Record<string, string> = {
  "Civilian":                "var(--chart-indigo)",
  "Government":              "#8B5CF6",
  "Critical Infrastructure": "var(--chart-amber)",
  "Military":                "var(--chart-slate)",
};

const OCC_POP: Record<string, number> = {
  "Very High (>2000)": 3000,
  "High (500–2000)":   1250,
  "Medium (50–500)":   275,
  "Low (<50)":         25,
};

function distKm(a: { lat: number; lon: number }, b: { lat: number; lon: number }) {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lon - a.lon);
  const x =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}

export function SitesDashboardPage() {
  /* ---------------- Coverage matrix (Priority × ADC) ---------------- */
  const priorities = ["Critical", "High", "Medium", "Low"];
  const adcCols    = ["Full", "Partial", "None"];

  const coverageMatrix = useMemo(() => priorities.map((p) => ({
    priority: p,
    cells: adcCols.map((adc) => {
      const list = sites.filter((s) => s.priority === p && s.airDefenceCoverage === adc);
      const isExposure = (p === "Critical" || p === "High") && adc === "None";
      return {
        adc,
        count: list.length,
        ids: list.map((s) => s.siteId),
        isExposure,
      };
    }),
  })), []);

  /* ---------------- Exposed watchlist ---------------- */
  const exposed = useMemo(() => {
    return sites
      .filter((s) =>
        (s.priority === "Critical" || s.priority === "High") &&
        (s.threatLevel === "Severe" || s.threatLevel === "High") &&
        s.airDefenceCoverage !== "Full",
      )
      .map((s) => ({
        ...s,
        score: (PRIORITY_RANK[s.priority] || 0) * 5 +
               (THREAT_RANK[s.threatLevel] || 0) * 3 +
               (s.airDefenceCoverage === "None" ? 4 : 2),
      }))
      .sort((a, b) => b.score - a.score);
  }, []);

  /* ---------------- Population-weighted ---------------- */
  const popAtRisk = useMemo(() => {
    const high = sites.filter((s) => s.threatLevel === "Severe" || s.threatLevel === "High");
    const total = high.reduce((sum, s) => sum + (OCC_POP[s.occupancy] ?? 0), 0);
    return { siteCount: high.length, total };
  }, []);

  const popByThreat = useMemo(() => {
    const bands = ["Severe", "High", "Medium", "Low"];
    return bands.map((t) => {
      const list = sites.filter((s) => s.threatLevel === t);
      return {
        name: t,
        people: list.reduce((sum, s) => sum + (OCC_POP[s.occupancy] ?? 0), 0),
        sites: list.length,
      };
    });
  }, []);

  /* ---------------- Sector mix ---------------- */
  const sectorData = useMemo(() => {
    const m: Record<string, number> = {};
    for (const s of sites) m[s.sector] = (m[s.sector] || 0) + 1;
    return Object.entries(m).map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, []);

  /* ---------------- ADC distribution ---------------- */
  const adcData = useMemo(() => {
    return adcCols.map((adc) => ({
      name: adc,
      value: sites.filter((s) => s.airDefenceCoverage === adc).length,
    }));
  }, []);

  /* ---------------- Sector ADC parity ---------------- */
  const sectorParity = useMemo(() => {
    const sectors = Array.from(new Set(sites.map((s) => s.sector)));
    return sectors.map((sec) => {
      const list = sites.filter((s) => s.sector === sec);
      const full = list.filter((s) => s.airDefenceCoverage === "Full").length;
      return {
        name: sec,
        total: list.length,
        full,
        pct: list.length ? Math.round((full / list.length) * 100) : 0,
      };
    }).sort((a, b) => a.pct - b.pct);
  }, []);

  /* ---------------- Geographic clusters ---------------- */
  const clusters = useMemo(() => {
    const visited = new Set<string>();
    const out: { center: typeof sites[number]; members: typeof sites }[] = [];
    for (const s of sites) {
      if (visited.has(s.id)) continue;
      const members = sites.filter((o) => distKm(s, o) <= 5);
      if (members.length >= 3) {
        members.forEach((m) => visited.add(m.id));
        out.push({ center: s, members });
      }
    }
    return out
      .map((c) => ({
        ...c,
        riskScore: c.members.reduce(
          (sum, m) => sum + (PRIORITY_RANK[m.priority] || 0) * (THREAT_RANK[m.threatLevel] || 0),
          0,
        ),
      }))
      .sort((a, b) => b.riskScore - a.riskScore);
  }, []);

  /* ---------------- Stat strip ---------------- */
  const exposureCells = coverageMatrix
    .flatMap((r) => r.cells.filter((c) =>
      c.count > 0 && c.isExposure,
    ));
  const exposedCount = exposureCells.reduce((s, c) => s + c.count, 0);
  const fullADC = sites.filter((s) => s.airDefenceCoverage === "Full").length;
  const adcCoveragePct = Math.round((fullADC / sites.length) * 100);
  const afterHours = sites.filter((s) => s.operationalHours === "24/7" && s.airDefenceCoverage !== "Full");

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, fontFamily: FG }}>
      {/* === STAT STRIP === */}
      <StatStrip items={[
        { label: "Exposed (P-1/P-2 · No ADC)", value: exposedCount, hint: exposedCount > 0 ? "address before threat windows" : "no exposure", tone: exposedCount > 0 ? "danger" : "good" },
        { label: "Watchlist",                  value: exposed.length, hint: "high-priority + active threat + sub-full ADC", tone: exposed.length > 0 ? "warn" : "good" },
        { label: "ADC Coverage",               value: `${adcCoveragePct}%`, hint: `${fullADC}/${sites.length} fully covered`, tone: adcCoveragePct >= 50 ? "good" : "warn" },
        { label: "People at Risk",             value: popAtRisk.total.toLocaleString(), hint: `est. across ${popAtRisk.siteCount} sites`, tone: popAtRisk.total > 5000 ? "danger" : "warn" },
        { label: "After-hours Gaps",           value: afterHours.length, hint: "24/7 sites without full ADC", tone: afterHours.length > 0 ? "warn" : "good" },
        { label: "Geo Clusters (5 km)",        value: clusters.length, hint: "concentration zones — strike risk" },
      ]} />

      {exposed.length > 0 && (
        <InsightCallout tone="danger" icon={<AlertOctagon style={{ width: 14, height: 14 }} />}>
          <strong>{exposed.length} high-value sites are exposed.</strong>{" "}
          {exposed.slice(0, 3).map((s) => `${s.siteId} ${s.name.split(" (")[0]}`).join(" · ")}
          {exposed.length > 3 ? ` · +${exposed.length - 3} more` : ""}.
        </InsightCallout>
      )}

      {/* === COVERAGE MATRIX === */}
      <Panel title="Coverage matrix" subtitle="Priority × Air-defence · cells highlighted in red are an exposure" padded={false}>
        <DataTable>
          <THead columns={[
            { label: "Priority" },
            ...adcCols.map((a) => ({ label: `ADC: ${a}`, align: "center" as const })),
            { label: "Total", align: "right" as const, width: 90 },
          ]} />
          <tbody>
            {coverageMatrix.map((row, i) => {
              const total = row.cells.reduce((s, c) => s + c.count, 0);
              return (
                <TR key={row.priority} last={i === coverageMatrix.length - 1}>
                  <TD bold>{row.priority}</TD>
                  {row.cells.map((c) => {
                    if (c.count === 0) {
                      return <TD key={c.adc} align="center" muted>—</TD>;
                    }
                    const hue = ADC_HUE[c.adc] ?? "var(--foreground)";
                    return (
                      <TD key={c.adc} align="center">
                        <div style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                          <span style={{
                            display: "inline-block",
                            padding: "4px 12px",
                            borderRadius: 999,
                            fontSize: 14, fontWeight: 700,
                            fontVariantNumeric: "tabular-nums",
                            backgroundColor: `color-mix(in srgb, ${hue} 14%, transparent)`,
                            color: hue,
                            border: c.isExposure ? `1px solid ${hue}` : "none",
                          }}>
                            {c.count}
                          </span>
                          <span style={{ fontSize: 12, color: "var(--muted-foreground)" }}>
                            {c.ids.join(" · ")}
                          </span>
                        </div>
                      </TD>
                    );
                  })}
                  <TD align="right" mono bold>{total}</TD>
                </TR>
              );
            })}
          </tbody>
        </DataTable>
      </Panel>

      {/* === ROW: SECTOR · ADC · POPULATION === */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16 }}>
        <Panel title="Sector mix" subtitle="Composition of the protected register">
          <ResponsiveContainer width="100%" height={210}>
            <PieChart>
              <Pie
                data={sectorData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={80}
                paddingAngle={2}
                strokeWidth={0}
              >
                {sectorData.map((d, i) => (
                  <Cell key={i} fill={SECTOR_HUE[d.name] ?? CHART.palette[i % CHART.palette.length]} />
                ))}
              </Pie>
              <RTooltip contentStyle={CHART.tooltip} />
              <Legend verticalAlign="bottom" iconType="circle" iconSize={7} wrapperStyle={CHART.legend} />
            </PieChart>
          </ResponsiveContainer>
        </Panel>

        <Panel title="ADC coverage" subtitle="Distribution across Full / Partial / None">
          <ResponsiveContainer width="100%" height={210}>
            <PieChart>
              <Pie
                data={adcData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={80}
                paddingAngle={2}
                strokeWidth={0}
              >
                {adcData.map((d, i) => (
                  <Cell key={i} fill={ADC_HUE[d.name] ?? CHART.ramp[i % CHART.ramp.length]} />
                ))}
              </Pie>
              <RTooltip contentStyle={CHART.tooltip} />
              <Legend verticalAlign="bottom" iconType="circle" iconSize={7} wrapperStyle={CHART.legend} />
            </PieChart>
          </ResponsiveContainer>
        </Panel>

        <Panel title="Population at risk" subtitle="Estimated occupancy by threat level">
          <ResponsiveContainer width="100%" height={210}>
            <BarChart data={popByThreat} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
              <CartesianGrid {...CHART.grid} vertical={false} />
              <XAxis dataKey="name" tick={CHART.tick} axisLine={false} tickLine={false} />
              <YAxis tick={CHART.tick} axisLine={false} tickLine={false} />
              <RTooltip contentStyle={CHART.tooltip} cursor={{ fill: "color-mix(in srgb, var(--foreground) 4%, transparent)" }} formatter={(v: any) => [v.toLocaleString(), "People"]} />
              <Bar dataKey="people" radius={[3, 3, 0, 0]} maxBarSize={28}>
                {popByThreat.map((b, i) => (
                  <Cell key={i} fill={THREAT_HUE[b.name] ?? CHART.bar} />
                ))}
                <LabelList dataKey="people" position="top" formatter={(v: any) => v.toLocaleString()} style={{ fontSize: 12, fontWeight: 600, fill: "var(--foreground)", fontFamily: FG }} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Panel>
      </div>

      {/* === EXPOSED WATCHLIST TABLE === */}
      <Panel title="Exposed watchlist" subtitle="High-value sites with active threat and sub-full ADC, ranked by score" padded={false}>
        {exposed.length === 0 ? (
          <div style={{ padding: 16, fontSize: 12, color: "var(--muted-foreground)" }}>
            No exposed high-value sites.
          </div>
        ) : (
          <DataTable>
            <THead columns={[
              { label: "Site" },
              { label: "Area" },
              { label: "Priority", align: "center", width: 90 },
              { label: "Threat",   align: "center", width: 90 },
              { label: "ADC",      align: "center", width: 90 },
              { label: "Score",    align: "right",  width: 70 },
            ]} />
            <tbody>
              {exposed.map((s, i) => (
                <TR key={s.id} last={i === exposed.length - 1}>
                  <TD bold>
                    {s.siteId} <span style={{ color: "var(--muted-foreground)", fontWeight: 400 }}>· {s.name.split(" (")[0]}</span>
                  </TD>
                  <TD muted>{s.areaName}</TD>
                  <TD align="center">
                    <Pill
                      label={s.priority}
                      color={
                        s.priority === "Critical" ? "var(--chart-red)"
                        : s.priority === "High"   ? "var(--chart-amber)"
                        : "var(--muted-foreground)"
                      }
                    />
                  </TD>
                  <TD align="center">
                    <Pill label={s.threatLevel} color={THREAT_HUE[s.threatLevel] ?? "var(--muted-foreground)"} />
                  </TD>
                  <TD align="center">
                    <Pill label={s.airDefenceCoverage} color={ADC_HUE[s.airDefenceCoverage] ?? "var(--muted-foreground)"} />
                  </TD>
                  <TD align="right" mono bold>{s.score}</TD>
                </TR>
              ))}
            </tbody>
          </DataTable>
        )}
      </Panel>

      {/* === ROW: SECTOR PARITY · GEO CLUSTERS === */}
      <div style={{ display: "grid", gridTemplateColumns: "3fr 2fr", gap: 16 }}>
        <Panel title="Sector ADC parity" subtitle="% of each sector with full ADC — lowest first">
          <ResponsiveContainer width="100%" height={Math.max(160, sectorParity.length * 40)}>
            <BarChart
              data={sectorParity}
              layout="vertical"
              margin={{ top: 4, right: 32, bottom: 4, left: 0 }}
            >
              <CartesianGrid {...CHART.grid} horizontal={false} />
              <XAxis type="number" domain={[0, 100]} tick={CHART.tick} axisLine={false} tickLine={false} unit="%" />
              <YAxis type="category" dataKey="name" tick={CHART.tick} axisLine={false} tickLine={false} width={140} />
              <RTooltip contentStyle={CHART.tooltip} cursor={{ fill: "color-mix(in srgb, var(--foreground) 4%, transparent)" }} formatter={(_v: any, _n: any, item: any) => [`${item.payload.full}/${item.payload.total} (${item.payload.pct}%)`, "Full ADC"]} />
              <Bar dataKey="pct" radius={[0, 3, 3, 0]} maxBarSize={18}>
                {sectorParity.map((s, i) => (
                  <Cell
                    key={i}
                    fill={s.pct < 25 ? CHART.danger : s.pct < 60 ? CHART.warning : CHART.success}
                  />
                ))}
                <LabelList dataKey="pct" position="right" formatter={(v: any) => `${v}%`} style={{ fontSize: 12, fontWeight: 600, fill: "var(--foreground)", fontFamily: FG }} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Panel>

        <Panel title="Geographic clusters" subtitle="≥3 sites within 5 km — single-strike vulnerability" padded={false}>
          {clusters.length === 0 ? (
            <div style={{ padding: 16, fontSize: 12, color: "var(--muted-foreground)" }}>
              No clusters detected.
            </div>
          ) : (
            <DataTable>
              <THead columns={[
                { label: "Area" },
                { label: "Sites", align: "right", width: 60 },
                { label: "Risk",  align: "right", width: 70 },
              ]} />
              <tbody>
                {clusters.map((c, i) => (
                  <TR key={c.center.id} last={i === clusters.length - 1}>
                    <TD bold>
                      {c.center.areaName.split(",")[0]}
                      <div style={{ fontSize: 12, color: "var(--muted-foreground)", fontWeight: 400, marginTop: 4 }}>
                        {c.members.map((m) => m.siteId).join(" · ")}
                      </div>
                    </TD>
                    <TD align="right" mono>{c.members.length}</TD>
                    <TD align="right" mono bold>{c.riskScore}</TD>
                  </TR>
                ))}
              </tbody>
            </DataTable>
          )}
        </Panel>
      </div>
    </div>
  );
}

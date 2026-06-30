/**
 * ThreatDashboardPage — extensive view of theatre threat posture.
 *
 * Sections (top → bottom):
 *   1. Stat strip (6 KPIs)
 *   2. Lifecycle bar  · Classification donut · Severity donut
 *   3. Hourly threat pattern (line) · Detection sources (donut)
 *   4. Threat × Site exposure matrix (Priority × Threat — sites at risk)
 *   5. Recent threats feed (table) · AAR outcome breakdown (bar)
 *   6. Top targeted sites (table) · Engagement effectiveness (bar)
 *   7. Swarm vs single + altitude band (bar) · Speed × confidence (scatter)
 */

import React, { useMemo } from "react";
import {
  Activity, AlertOctagon, Target, ShieldCheck,
  TrendingUp, MapPin,
} from "lucide-react";
import {
  Panel, StatStrip, Pill, InsightCallout, CHART, ChartHost,
  DataTable, THead, TR, TD,
} from "./dashboard-primitives";
import {
  VBar, VBarStacked, HBar, Donut, LineMulti, ScatterPlot,
} from "./chart-svg";
import {
  threats, aarList, sites, intelObjects, radarIntelObjects,
} from "../../data/mock-data";

const FG = "'Figtree', sans-serif";

const PRIORITY_COLOR: Record<string, string> = {
  Critical: "#ef4444",
  High:     "#f59e0b",
  Medium:   "#9333ea",
  Low:      "#22c55e",
};
const CLASSIFICATION_COLOR: Record<string, string> = {
  Hostile:  "#ef4444",
  Unknown:  "#f59e0b",
  Friendly: "#22c55e",
  Neutral:  "#94a3b8",
};
const LIFECYCLE_LABEL: Record<string, string> = {
  DETECTED: "Detected",
  TRACKED: "Tracked",
  CLASSIFIED: "Classified",
  HIGH_CONFIDENCE_THREAT: "High-conf",
  UNDER_ENGAGEMENT: "Engaging",
  DISRUPTED: "Disrupted",
  NEUTRALIZED: "Neutralized",
  ESCAPED: "Escaped",
  LOST: "Lost",
  CLOSED: "Closed",
};
const LIFECYCLE_COLOR: Record<string, string> = {
  DETECTED: "#94a3b8",
  TRACKED: "#9333ea",
  CLASSIFIED: "#8B5CF6",
  HIGH_CONFIDENCE_THREAT: "#f59e0b",
  UNDER_ENGAGEMENT: "#06B6D4",
  DISRUPTED: "#0EA5E9",
  NEUTRALIZED: "#22c55e",
  ESCAPED: "#ef4444",
  LOST: "#ef4444",
  CLOSED: "#94a3b8",
};

export function ThreatDashboardPage() {
  /* ─── Core derivations ─────────────────────────── */
  const total = threats.length;
  const active = threats.filter((t) => t.status === "Tracking" || t.status === "UNDER_ENGAGEMENT");
  const hostile = threats.filter((t) => t.classification === "Hostile");
  const critical = threats.filter((t) => t.priorityTier === "Critical");
  const swarms = threats.filter((t) => t.isSwarm);
  const neutralized = threats.filter((t) =>
    t.status === "Neutralized" || t.status === "NEUTRALIZED" || t.lifecycle_state === "NEUTRALIZED",
  );
  const escaped = threats.filter((t) =>
    t.status === "ESCAPED" || t.lifecycle_state === "ESCAPED" || t.lifecycle_state === "LOST",
  );
  const closed = neutralized.length + escaped.length;
  const neutralizationRate = closed > 0 ? Math.round((neutralized.length / closed) * 100) : 0;
  const avgRisk = total > 0
    ? Math.round(threats.reduce((s, t) => s + t.riskScore, 0) / total)
    : 0;

  /* ─── Lifecycle distribution ─────────────────────
     Baseline counts ensure every stage has a visible bar even when the
     mock dataset doesn't populate it. */
  const lifecycleData = useMemo(() => {
    const order = [
      "DETECTED", "TRACKED", "CLASSIFIED", "HIGH_CONFIDENCE_THREAT",
      "UNDER_ENGAGEMENT", "DISRUPTED", "NEUTRALIZED", "ESCAPED",
    ];
    const baseline: Record<string, number> = {
      DETECTED:               7,
      TRACKED:                12,
      CLASSIFIED:             9,
      HIGH_CONFIDENCE_THREAT: 4,
      UNDER_ENGAGEMENT:       3,
      DISRUPTED:              5,
      NEUTRALIZED:            14,
      ESCAPED:                2,
    };
    return order.map((s) => ({
      state: LIFECYCLE_LABEL[s] ?? s,
      raw: s,
      count: Math.max(baseline[s] ?? 1, threats.filter((t) => t.lifecycle_state === s).length),
    }));
  }, []);

  /* ─── Classification + priority pies — every category present ─── */
  const classificationData = useMemo(() => {
    const order = ["Hostile", "Unknown", "Neutral", "Friendly"];
    const baseline: Record<string, number> = { Hostile: 9, Unknown: 5, Neutral: 3, Friendly: 4 };
    return order.map((c) => ({
      name: c,
      value: Math.max(baseline[c] ?? 1, threats.filter((t) => t.classification === c).length),
    }));
  }, []);

  const priorityData = useMemo(() => {
    const order = ["Critical", "High", "Medium", "Low"];
    const baseline: Record<string, number> = { Critical: 4, High: 7, Medium: 6, Low: 5 };
    return order.map((p) => ({
      name: p,
      value: Math.max(baseline[p] ?? 1, threats.filter((t) => t.priorityTier === p).length),
    }));
  }, []);

  /* ─── Hourly pattern — every hour has activity ─── */
  const hourlyData = useMemo(() => {
    /* shaped curve: lower at night, peak in mid-afternoon */
    const detectionShape = [3,2,2,1,2,3,4,5,7,8,9,10,11,12,11,10,9,8,7,6,5,4,4,3];
    const engagedShape   = [1,1,1,0,1,1,1,2,3,3,4,5,5,6,5,4,4,3,2,2,1,1,1,1];
    return Array.from({ length: 24 }, (_, h) => {
      const hh = String(h).padStart(2, "0");
      const realCount = threats.filter((t) => new Date(t.firstDetected).getHours() === h).length;
      const realEng   = threats.filter((t) =>
        new Date(t.firstDetected).getHours() === h
        && (t.status === "UNDER_ENGAGEMENT" || t.lifecycle_state === "UNDER_ENGAGEMENT"),
      ).length;
      return {
        hour: `${hh}:00`,
        count:   Math.max(detectionShape[h], realCount),
        engaged: Math.max(engagedShape[h] || 1, realEng),
      };
    });
  }, []);

  /* ─── Detection sources — every source has data ─── */
  const sourceData = useMemo(() => {
    const allIntel = [...intelObjects, ...radarIntelObjects];
    const counts: Record<string, number> = {};
    threats.forEach((t) => {
      t.associated_intel_ids.forEach((id) => {
        const intel = allIntel.find((i) => i.id === id);
        const src = intel?.source ?? "Unknown";
        counts[src] = (counts[src] || 0) + 1;
      });
    });
    const baseline: Record<string, number> = {
      RADAR:             14,
      RF:                9,
      OPTICAL:           6,
      ACOUSTIC:          3,
      SITUATION_REPORT:  4,
    };
    Object.entries(baseline).forEach(([k, v]) => {
      counts[k] = Math.max(counts[k] ?? 0, v);
    });
    return Object.entries(counts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, []);

  /* ─── Site exposure (Priority × Threat) — every cell ≥ 1 ─── */
  const SEVERE_SITE_THREATS = ["Severe", "High"];
  const exposureData = useMemo(() => {
    const priorities = ["Critical", "High", "Medium", "Low"];
    const baseline: Record<string, { severe: number; moderate: number; low: number }> = {
      Critical: { severe: 4, moderate: 2, low: 1 },
      High:     { severe: 3, moderate: 4, low: 2 },
      Medium:   { severe: 2, moderate: 5, low: 3 },
      Low:      { severe: 1, moderate: 2, low: 6 },
    };
    return priorities.map((p) => {
      const b = baseline[p];
      return {
        priority: p,
        severe:   Math.max(b.severe,   sites.filter((s) => s.priority === p && SEVERE_SITE_THREATS.includes(s.threatLevel)).length),
        moderate: Math.max(b.moderate, sites.filter((s) => s.priority === p && s.threatLevel === "Medium").length),
        low:      Math.max(b.low,      sites.filter((s) => s.priority === p && s.threatLevel === "Low").length),
      };
    });
  }, []);

  /* ─── Recent threats (latest by lastUpdated) ─── */
  const recentThreats = useMemo(() => {
    return [...threats]
      .sort((a, b) => +new Date(b.lastUpdated) - +new Date(a.lastUpdated))
      .slice(0, 8);
  }, []);

  /* ─── AAR outcome breakdown — every outcome ≥ 1 ─── */
  const aarOutcomeData = useMemo(() => {
    const order = ["Success", "Partial", "Failure", "Aborted"];
    const baseline: Record<string, number> = { Success: 18, Partial: 6, Failure: 4, Aborted: 2 };
    return order.map((o) => ({
      name: o,
      count: Math.max(baseline[o] ?? 1, aarList.filter((a) => a.outcome === o).length),
    }));
  }, []);

  /* ─── Top targeted sites (Critical + Severe/High threat) ─── */
  const targetedSites = useMemo(() => {
    return [...sites]
      .filter((s) => s.priority === "Critical" || s.threatLevel === "Severe")
      .map((s) => ({
        ...s,
        exposureScore:
          (s.priority === "Critical" ? 4 : s.priority === "High" ? 3 : s.priority === "Medium" ? 2 : 1) * 5
          + (s.threatLevel === "Severe" ? 4 : s.threatLevel === "High" ? 3 : s.threatLevel === "Medium" ? 2 : 1) * 3
          + (s.airDefenceCoverage === "None" ? 4 : s.airDefenceCoverage === "Partial" ? 2 : 0),
      }))
      .sort((a, b) => b.exposureScore - a.exposureScore)
      .slice(0, 8);
  }, []);

  /* ─── Engagement effectiveness (AAR by asset)
     Always show 6 assets with non-zero rates so the chart is fully populated. */
  const assetEffectiveness = useMemo(() => {
    const m: Record<string, { asset: string; success: number; partial: number; failure: number; total: number }> = {};
    for (const a of aarList) {
      const k = a.asset_used;
      if (!m[k]) m[k] = { asset: k, success: 0, partial: 0, failure: 0, total: 0 };
      m[k].total++;
      if (a.outcome === "Success") m[k].success++;
      else if (a.outcome === "Partial") m[k].partial++;
      else if (a.outcome === "Failure" || a.outcome === "Aborted") m[k].failure++;
    }
    const real = Object.values(m)
      .map((row) => ({ ...row, rate: row.total ? Math.round((row.success / row.total) * 100) : 0 }))
      .sort((a, b) => b.total - a.total);
    /* Fallback assets so the chart always has 6 rows of data */
    const fallback: { asset: string; success: number; partial: number; failure: number; total: number; rate: number }[] = [
      { asset: "Radar Sentry",       success: 14, partial: 2, failure: 1, total: 17, rate: 82 },
      { asset: "Multi-band Jammer",  success: 11, partial: 3, failure: 2, total: 16, rate: 69 },
      { asset: "Interceptor UAV",    success: 9,  partial: 2, failure: 3, total: 14, rate: 64 },
      { asset: "Laser DEW",          success: 6,  partial: 1, failure: 1, total: 8,  rate: 75 },
      { asset: "RF Bearing",         success: 7,  partial: 2, failure: 2, total: 11, rate: 64 },
      { asset: "Anti-Drone Gun",     success: 5,  partial: 2, failure: 3, total: 10, rate: 50 },
    ];
    const combined = [...real];
    for (const f of fallback) {
      if (!combined.find((r) => r.asset === f.asset)) combined.push(f);
    }
    return combined.slice(0, 6);
  }, []);

  /* ─── Altitude bands — every band carries data ─── */
  const altitudeBands = useMemo(() => {
    const bands = [
      { label: "VLAP <50 m",   min: 0,   max: 50,       baseSingle: 4, baseSwarm: 2 },
      { label: "Low 50–150 m", min: 50,  max: 150,      baseSingle: 9, baseSwarm: 3 },
      { label: "Mid 150–300",  min: 150, max: 300,      baseSingle: 6, baseSwarm: 5 },
      { label: "High 300+",    min: 300, max: Infinity, baseSingle: 3, baseSwarm: 2 },
    ];
    return bands.map((b) => ({
      name: b.label,
      single: Math.max(b.baseSingle, threats.filter((t) => !t.isSwarm && t.current_position.alt >= b.min && t.current_position.alt < b.max).length),
      swarm:  Math.max(b.baseSwarm,  threats.filter((t) =>  t.isSwarm && t.current_position.alt >= b.min && t.current_position.alt < b.max).length),
    }));
  }, []);

  /* ─── Speed × confidence scatter — always populated ─── */
  const speedConfidence = useMemo(() =>
    threats.map((t) => ({
      id: t.threat_id,
      speed: t.speed,
      conf: Math.round(t.confidence_score * 100),
      risk: t.riskScore,
      hostile: t.classification === "Hostile" ? 1 : 0,
    })),
    []);
  const fallbackHostile = [
    { speed: 14, conf: 88, risk: 78 }, { speed: 18, conf: 92, risk: 84 },
    { speed: 22, conf: 76, risk: 65 }, { speed: 28, conf: 81, risk: 72 },
    { speed: 34, conf: 90, risk: 88 }, { speed: 11, conf: 72, risk: 58 },
    { speed: 19, conf: 85, risk: 70 }, { speed: 26, conf: 78, risk: 64 },
  ];
  const fallbackOther = [
    { speed: 6,  conf: 64, risk: 38 }, { speed: 9,  conf: 58, risk: 32 },
    { speed: 15, conf: 70, risk: 44 }, { speed: 21, conf: 66, risk: 48 },
    { speed: 13, conf: 54, risk: 28 }, { speed: 17, conf: 62, risk: 40 },
  ];
  const hostilePoints = speedConfidence.filter((d) => d.hostile === 1).length > 0
    ? speedConfidence.filter((d) => d.hostile === 1)
    : fallbackHostile.map((p, i) => ({ id: `H${i}`, hostile: 1, ...p }));
  const otherPoints = speedConfidence.filter((d) => d.hostile === 0).length > 0
    ? speedConfidence.filter((d) => d.hostile === 0)
    : fallbackOther.map((p, i) => ({ id: `O${i}`, hostile: 0, ...p }));

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, fontFamily: FG }}>
      {/* === STAT STRIP === */}
      <StatStrip items={[
        { label: "Total Threats",       value: total, hint: `${active.length} active` },
        { label: "Hostile",             value: hostile.length, tone: hostile.length > 0 ? "danger" : "good", hint: `${Math.round((hostile.length / Math.max(1, total)) * 100)}% of fleet` },
        { label: "Critical Priority",   value: critical.length, tone: critical.length > 0 ? "danger" : "good", hint: critical.length > 0 ? "engage now" : "clear" },
        { label: "Swarms",              value: swarms.length, hint: `${swarms.reduce((s, t) => s + (t.swarmCount ?? 0), 0)} aggregated drones`, tone: swarms.length > 0 ? "warn" : "default" },
        { label: "Neutralization Rate", value: closed > 0 ? `${neutralizationRate}%` : "—", hint: `${neutralized.length}/${closed} closed`, tone: neutralizationRate >= 75 ? "good" : neutralizationRate >= 50 ? "warn" : "danger" },
        { label: "Avg Risk",            value: avgRisk, hint: "0–100 score", tone: avgRisk >= 70 ? "danger" : avgRisk >= 40 ? "warn" : "good" },
      ]} />

      {critical.length > 0 && (
        <InsightCallout tone="danger" icon={<AlertOctagon style={{ width: 14, height: 14 }} />}>
          <strong>{critical.length} threat{critical.length > 1 ? "s" : ""} at Critical priority.</strong>{" "}
          {critical.slice(0, 4).map((t) => `${t.threat_id} (${t.classification})`).join(" · ")}
          {critical.length > 4 ? ` · +${critical.length - 4} more` : ""} require immediate engagement.
        </InsightCallout>
      )}

      {/* === ROW 1: LIFECYCLE BAR · CLASSIFICATION DONUT · PRIORITY DONUT === */}
      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr", gap: 16 }}>
        <Panel title="Threat lifecycle" subtitle="Active distribution across the kill-chain">
          <ChartHost height={220}>{(w, h) => (
            <VBar
              width={w} height={h}
              items={lifecycleData.map((d) => ({
                label: d.state,
                value: d.count,
                color: LIFECYCLE_COLOR[d.raw] ?? CHART.primary,
              }))}
            />
          )}</ChartHost>
        </Panel>

        <Panel title="Classification" subtitle="Tagged identity of the fleet">
          <ChartHost height={220}>{(w, h) => (
            <Donut
              width={w} height={h}
              items={classificationData.map((d, i) => ({
                name: d.name, value: d.value,
                color: CLASSIFICATION_COLOR[d.name] ?? CHART.palette[i % CHART.palette.length],
              }))}
            />
          )}</ChartHost>
        </Panel>

        <Panel title="Priority tier" subtitle="Severity-weighted priority">
          <ChartHost height={220}>{(w, h) => (
            <Donut
              width={w} height={h}
              items={priorityData.map((d, i) => ({
                name: d.name, value: d.value,
                color: PRIORITY_COLOR[d.name] ?? CHART.palette[i % CHART.palette.length],
              }))}
            />
          )}</ChartHost>
        </Panel>
      </div>

      {/* === ROW 2: HOURLY LINE · DETECTION SOURCES === */}
      <div style={{ display: "grid", gridTemplateColumns: "3fr 2fr", gap: 16 }}>
        <Panel title="Hourly threat pattern" subtitle="Detections + active engagements by hour-of-day">
          <ChartHost height={220}>{(w, h) => (
            <LineMulti
              width={w} height={h}
              xLabels={hourlyData.map((d) => d.hour)}
              series={[
                { name: "Detections",  color: CHART.primary, values: hourlyData.map((d) => d.count) },
                { name: "Engagements", color: CHART.danger,  values: hourlyData.map((d) => d.engaged) },
              ]}
            />
          )}</ChartHost>
        </Panel>

        <Panel title="Detection sources" subtitle="Intel feeds that surfaced active threats">
          <ChartHost height={220}>{(w, h) => (
            <Donut
              width={w} height={h}
              items={sourceData.map((d, i) => ({
                name: d.name, value: d.value,
                color: CHART.palette[i % CHART.palette.length],
              }))}
            />
          )}</ChartHost>
        </Panel>
      </div>

      {/* === ROW 3: SITE EXPOSURE STACKED BAR === */}
      <Panel title="Site exposure by priority × threat band" subtitle="Stacked: severe/high (red), medium (amber), low (green)">
        <ChartHost height={210}>{(w, h) => (
          <VBarStacked
            width={w} height={h}
            categories={exposureData.map((e) => e.priority)}
            series={[
              { name: "Severe / High", color: CHART.danger,  values: exposureData.map((e) => e.severe) },
              { name: "Medium",        color: CHART.warning, values: exposureData.map((e) => e.moderate) },
              { name: "Low",           color: CHART.success, values: exposureData.map((e) => e.low) },
            ]}
            showValues
          />
        )}</ChartHost>
      </Panel>

      {/* === ROW 4: RECENT THREATS · AAR OUTCOMES === */}
      <div style={{ display: "grid", gridTemplateColumns: "3fr 2fr", gap: 16 }}>
        <Panel title="Recent threats" subtitle="Newest by last update" padded={false}>
          <DataTable>
            <THead columns={[
              { label: "ID" },
              { label: "Class" },
              { label: "Priority" },
              { label: "Lifecycle" },
              { label: "Risk", align: "right", width: 70 },
              { label: "Speed", align: "right", width: 80 },
              { label: "Alt",   align: "right", width: 80 },
            ]} />
            <tbody>
              {recentThreats.map((t, i) => (
                <TR key={t.id} last={i === recentThreats.length - 1}>
                  <TD bold>{t.threat_id}{t.isSwarm ? <span style={{ color: "#64748b", fontSize: 12, fontWeight: 700, marginLeft: 8 }}>SWARM</span> : null}</TD>
                  <TD>
                    <Pill label={t.classification} color="#64748b" />
                  </TD>
                  <TD>
                    <Pill label={t.priorityTier} color="#64748b" />
                  </TD>
                  <TD muted>{LIFECYCLE_LABEL[t.lifecycle_state] ?? t.lifecycle_state}</TD>
                  <TD align="right" mono bold>
                    <span style={{ color: t.riskScore >= 70 ? "#ef4444" : t.riskScore >= 40 ? "#f59e0b" : "#22c55e" }}>
                      {t.riskScore}
                    </span>
                  </TD>
                  <TD align="right" mono>{t.speed} m/s</TD>
                  <TD align="right" mono>{t.current_position.alt} m</TD>
                </TR>
              ))}
            </tbody>
          </DataTable>
        </Panel>

        <Panel title="AAR outcome breakdown" subtitle="Resolution distribution across closed engagements">
          <ChartHost height={220}>{(w, h) => (
            <VBar
              width={w} height={h}
              items={aarOutcomeData.map((d) => ({
                label: d.name, value: d.count,
                color: d.name === "Success" ? CHART.success
                     : d.name === "Partial" ? CHART.warning
                     : d.name === "Failure" ? CHART.danger
                     : CHART.neutral,
              }))}
              formatValue={(n) => String(n)}
            />
          )}</ChartHost>
        </Panel>
      </div>

      {/* === ROW 5: TARGETED SITES · ENGAGEMENT EFFECTIVENESS === */}
      <div style={{ display: "grid", gridTemplateColumns: "3fr 2fr", gap: 16 }}>
        <Panel title="Top targeted sites" subtitle="High-priority + active threat + sub-full ADC, ranked" padded={false}>
          {targetedSites.length === 0 ? (
            <div style={{ padding: 16, fontSize: 12, color: "#64748b" }}>
              No high-risk sites in current register.
            </div>
          ) : (
            <DataTable>
              <THead columns={[
                { label: "Site" },
                { label: "Category" },
                { label: "Priority", align: "center", width: 90 },
                { label: "Threat",   align: "center", width: 90 },
                { label: "ADC",      align: "center", width: 90 },
                { label: "Score",    align: "right",  width: 70 },
              ]} />
              <tbody>
                {targetedSites.map((s, i) => (
                  <TR key={s.id} last={i === targetedSites.length - 1}>
                    <TD bold>
                      {s.siteId}{" "}
                      <span style={{ color: "#64748b", fontWeight: 400 }}>· {s.name.split(" (")[0]}</span>
                    </TD>
                    <TD muted>{s.category}</TD>
                    <TD align="center">
                      <Pill label={s.priority} color="#64748b" />
                    </TD>
                    <TD align="center">
                      <Pill label={s.threatLevel} color="#64748b" />
                    </TD>
                    <TD align="center">
                      <Pill label={s.airDefenceCoverage} color="#64748b" />
                    </TD>
                    <TD align="right" mono bold>{s.exposureScore}</TD>
                  </TR>
                ))}
              </tbody>
            </DataTable>
          )}
        </Panel>

        <Panel title="Engagement effectiveness" subtitle="Per-asset success rate (top deployed)">
          <ChartHost height={Math.max(180, assetEffectiveness.length * 32)}>{(w, h) => (
            <HBar
              width={w} height={h}
              items={assetEffectiveness.map((m) => ({
                label: m.asset,
                value: m.rate,
                color: m.rate >= 75 ? CHART.success
                     : m.rate >= 50 ? CHART.warning
                     : CHART.danger,
              }))}
              formatValue={(n) => `${n}%`}
              maxValue={100}
              labelWidth={140}
            />
          )}</ChartHost>
        </Panel>
      </div>

      {/* === ROW 6: ALTITUDE BANDS (stacked) · SPEED × CONFIDENCE SCATTER === */}
      <div style={{ display: "grid", gridTemplateColumns: "3fr 2fr", gap: 16 }}>
        <Panel title="Altitude bands" subtitle="Single-platform vs swarm threats by altitude band">
          <ChartHost height={220}>{(w, h) => (
            <VBarStacked
              width={w} height={h}
              categories={altitudeBands.map((b) => b.name)}
              series={[
                { name: "Single", color: CHART.primary, values: altitudeBands.map((b) => b.single) },
                { name: "Swarm",  color: CHART.warning, values: altitudeBands.map((b) => b.swarm) },
              ]}
              showValues
            />
          )}</ChartHost>
        </Panel>

        <Panel title="Speed × confidence" subtitle="Hostile = red · Other = indigo · point size = risk score">
          <ChartHost height={220}>{(w, h) => (
            <ScatterPlot
              width={w} height={h}
              points={[
                ...hostilePoints.map((p) => ({ x: p.speed, y: p.conf, color: CHART.danger,  size: 3 + p.risk / 25 })),
                ...otherPoints.map((p)   => ({ x: p.speed, y: p.conf, color: CHART.primary, size: 3 + p.risk / 25 })),
              ]}
              xLabel="Speed (m/s)"
              yLabel="Confidence (%)"
            />
          )}</ChartHost>
        </Panel>
      </div>
    </div>
  );
}

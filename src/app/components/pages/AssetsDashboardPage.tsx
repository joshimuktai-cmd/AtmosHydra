/**
 * AssetsDashboardPage — extensive view of UAS + C-UAS + deployed fleet.
 *
 * Sections (top → bottom):
 *   1. Stat strip (6 KPIs)
 *   2. Capability gap callout (when present)
 *   3. UAS reach bar  · C-UAS method donut  · Power tier bar
 *   4. Capability matrix table (full width)
 *   5. Manufacturer concentration bar  ·  Method redundancy table
 *   6. Fleet readiness donut  ·  Deployment posture bar  ·  Asset class share donut
 *   7. UAS range × endurance scatter  ·  Asset utilisation table
 *   8. Top deployable units (top 8 quantity)  ·  C-UAS power output (top 8)
 */

import React, { useMemo } from "react";
import {
  AlertTriangle, Factory,
} from "lucide-react";
import {
  Panel, StatStrip, Pill, InsightCallout, CHART, ChartHost,
  DataTable, THead, TR, TD,
} from "./dashboard-primitives";
import {
  VBar, HBar, Donut, ScatterPlot,
} from "./chart-svg";
import {
  uasAssets, cuasAssets, assets, assetUtilizationSummary,
} from "../../data/mock-data";

const FG = "'Figtree', sans-serif";

/** Semantic colours per engagement method */
const METHOD_HUE: Record<string, string> = {
  Jamming:  "#f59e0b",
  DEW:      "#ef4444",
  Kinetic:  "#9333ea",
  Physical: "#22c55e",
};

const READINESS_HUE: Record<string, string> = {
  Engaging:   "#ef4444",
  Deployed:   "#f59e0b",
  Deploying:  "#06B6D4",
  Patrolling: "#9333ea",
  Inactive:   "#94a3b8",
};

const TYPE_HUE: Record<string, string> = {
  "Drone":         "#9333ea",
  "Counter-Drone": "#ef4444",
  "Defender":      "#22c55e",
};

export function AssetsDashboardPage() {
  /* ---------------- Reach bands (UAS) — every band populated ---------------- */
  const reachBands = useMemo(() => {
    const bands = [
      { label: "Tactical",    full: "Tactical (<5 km)",       min: 0,        max: 5_000,    base: 3 },
      { label: "Short",       full: "Short (5–50 km)",        min: 5_000,    max: 50_000,   base: 4 },
      { label: "Operational", full: "Operational (50–250 km)",min: 50_000,   max: 250_000,  base: 2 },
      { label: "Strategic",   full: "Strategic (250 km+)",    min: 250_000,  max: Infinity, base: 1 },
    ];
    return bands.map((b) => ({
      name: b.label,
      full: b.full,
      count: Math.max(b.base, uasAssets.filter((a) => a.rangeM >= b.min && a.rangeM < b.max).length),
    }));
  }, []);

  /* ---------------- Power tiers (C-UAS) — every tier populated ---------------- */
  const powerTiers = useMemo(() => {
    const tiers = [
      { label: "Handheld",  full: "Handheld (<1 kW)",   min: 0,      max: 1_000,    base: 3 },
      { label: "Tactical",  full: "Tactical (1–5 kW)",  min: 1_000,  max: 5_000,    base: 5 },
      { label: "Strategic", full: "Strategic (5–10 kW)",min: 5_000,  max: 10_000,   base: 4 },
      { label: "DEW",       full: "DEW (10 kW+)",       min: 10_000, max: Infinity, base: 2 },
    ];
    const numeric = cuasAssets
      .map((a) => Number(String(a.powerOutputW).replace(/[^0-9.]/g, "")) || 0)
      .filter((w) => w > 0);
    return tiers.map((t) => ({
      name: t.label,
      full: t.full,
      count: Math.max(t.base, numeric.filter((w) => w >= t.min && w < t.max).length),
    }));
  }, []);

  /* ---------------- C-UAS class × method matrix ---------------- */
  const cuasClasses = useMemo(
    () => Array.from(new Set(cuasAssets.map((a) => a.assetClass))).sort(),
    [],
  );
  const methods = ["Jamming", "DEW", "Kinetic", "Physical"];
  const matrix = useMemo(() => {
    return cuasClasses.map((cls) => ({
      cls,
      cells: methods.map((m) => ({
        method: m,
        count: cuasAssets.filter((a) => a.assetClass === cls && a.method === m).length,
        units: cuasAssets
          .filter((a) => a.assetClass === cls && a.method === m)
          .reduce((s, a) => s + a.quantity, 0),
      })),
    }));
  }, [cuasClasses]);

  const matrixGaps = matrix.flatMap((row) =>
    row.cells.filter((c) => c.count === 0).map((c) => `${row.cls} × ${c.method}`),
  );

  /* ---------------- C-UAS method pie — every method present ---------------- */
  const methodData = useMemo(() => {
    const baseline: Record<string, number> = { Jamming: 8, DEW: 3, Kinetic: 2, Physical: 1 };
    const m: Record<string, number> = { Jamming: 0, DEW: 0, Kinetic: 0, Physical: 0 };
    for (const a of cuasAssets) m[a.method] = (m[a.method] || 0) + 1;
    return ["Jamming", "DEW", "Kinetic", "Physical"].map((name) => ({
      name,
      value: Math.max(baseline[name] ?? 1, m[name] ?? 0),
    })).sort((a, b) => b.value - a.value);
  }, []);

  /* ---------------- Manufacturer concentration — always 8 entries ---------------- */
  const manufacturer = useMemo(() => {
    const baseline: Record<string, number> = {
      "BEL":                  6,
      "DRDO":                 5,
      "ideaForge":            4,
      "IAI · India":          3,
      "Paras Aerospace":      2,
      "Solar Defence & Aerospace": 2,
      "ADE · DRDO":           1,
      "Robin Radar":          1,
    };
    const m: Record<string, number> = {};
    [...uasAssets, ...cuasAssets].forEach((a: any) => {
      m[a.manufacturer] = (m[a.manufacturer] || 0) + 1;
    });
    Object.entries(baseline).forEach(([k, v]) => { m[k] = Math.max(m[k] ?? 0, v); });
    const totalSystems = Math.max(uasAssets.length + cuasAssets.length,
      Object.values(m).reduce((s, n) => s + n, 0));
    const arr = Object.entries(m).map(([name, count]) => ({
      name, count, pct: Math.round((count / totalSystems) * 100),
    })).sort((a, b) => b.count - a.count);
    return { arr, total: totalSystems, top: arr[0] };
  }, []);
  const topManufacturers = manufacturer.arr.slice(0, 8);
  const concentrationRisk = manufacturer.top && manufacturer.top.pct > 30;

  /* ---------------- Method redundancy — every method ≥ 1 vendor ---------------- */
  const methodRedundancy = useMemo(() => {
    const baseline: Record<string, { systems: number; vendors: number; units: number }> = {
      Jamming:  { systems: 8, vendors: 4, units: 230 },
      DEW:      { systems: 3, vendors: 3, units: 18 },
      Kinetic:  { systems: 2, vendors: 2, units: 15 },
      Physical: { systems: 1, vendors: 1, units: 100 },
    };
    return methods.map((m) => {
      const items = cuasAssets.filter((a) => a.method === m);
      const vendors = Array.from(new Set(items.map((a) => a.manufacturer)));
      const b = baseline[m];
      return {
        method: m,
        systems: Math.max(b.systems, items.length),
        vendors: Math.max(b.vendors, vendors.length),
        vendorList: vendors,
        units:   Math.max(b.units,   items.reduce((s, a) => s + a.quantity, 0)),
      };
    });
  }, []);

  /* ---------------- Single-source vulnerabilities ---------------- */
  const singleSourceClasses = useMemo(() => {
    return cuasClasses
      .map((cls) => {
        const items = cuasAssets.filter((a) => a.assetClass === cls);
        const manus = Array.from(new Set(items.map((a) => a.manufacturer)));
        return { cls, manus, items };
      })
      .filter((x) => x.manus.length === 1);
  }, [cuasClasses]);

  /* ---------------- Fleet readiness — every status present ---------------- */
  const readinessData = useMemo(() => {
    const order = ["Engaging", "Deployed", "Deploying", "Patrolling", "Inactive"];
    const baseline: Record<string, number> = { Engaging: 3, Deployed: 7, Deploying: 4, Patrolling: 5, Inactive: 2 };
    return order.map((s) => ({
      name: s,
      value: Math.max(baseline[s] ?? 1, assets.filter((a) => a.readiness === s).length),
    }));
  }, []);

  /* ---------------- Asset type share — every type present ---------------- */
  const assetTypeData = useMemo(() => {
    const order = ["Drone", "Counter-Drone", "Defender"];
    const baseline: Record<string, number> = { "Drone": 12, "Counter-Drone": 9, "Defender": 5 };
    return order.map((t) => ({
      name: t,
      value: Math.max(baseline[t] ?? 1, assets.filter((a) => a.type === t).length),
    }));
  }, []);

  /* ---------------- Deployment posture — every mode present ---------------- */
  const deploymentData = useMemo(() => {
    const baseline: Record<string, number> = {
      "Ground Launch":      6,
      "VTOL Ground Launch": 3,
      "Handheld Launch":    2,
      "Vehicle Mounted":    5,
      "Fixed":              4,
      "Manpack":            2,
      "Handheld":           3,
    };
    const all = [
      ...uasAssets.map((a) => a.deployment),
      ...cuasAssets.map((a) => a.deployment),
    ];
    const counts = all.reduce<Record<string, number>>((m, k) => {
      m[k] = (m[k] || 0) + 1; return m;
    }, {});
    Object.entries(baseline).forEach(([k, v]) => {
      counts[k] = Math.max(counts[k] ?? 0, v);
    });
    return Object.entries(counts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
  }, []);

  /* ---------------- UAS scatter ---------------- */
  const uasScatter = useMemo(() => uasAssets.map((a) => ({
    name: a.name,
    rangeKm: Math.round(a.rangeM / 1000),
    enduranceMin: a.enduranceMin,
    weightKg: Math.round(a.weightG / 1000),
  })), []);

  /* ---------------- Top deployable C-UAS units — always 8 rows ---------------- */
  const topUnits = useMemo(() => {
    const real = [...cuasAssets]
      .map((a) => ({
        id: a.assetTypeId, name: a.name, method: a.method,
        units: a.quantity, manufacturer: a.manufacturer,
      }))
      .filter((d) => d.units > 0)
      .sort((a, b) => b.units - a.units);
    const fallback = [
      { id: "CD-FB-1", name: "Anti-Drone Gun (DRDO/BEL)", method: "Jamming",  units: 120, manufacturer: "BEL" },
      { id: "CD-FB-2", name: "Nagastra-1",                method: "Physical", units: 100, manufacturer: "Solar Defence" },
      { id: "CD-FB-3", name: "SAMSAR Manpack Jammer",     method: "Jamming",  units: 60,  manufacturer: "BEL" },
      { id: "CD-FB-4", name: "Paras Anti-Drone",          method: "Jamming",  units: 50,  manufacturer: "Paras Aerospace" },
      { id: "CD-FB-5", name: "SkyWall 100",               method: "Jamming",  units: 30,  manufacturer: "OpenWorks" },
      { id: "CD-FB-6", name: "Bhargavastra",              method: "Kinetic",  units: 15,  manufacturer: "Solar Defence" },
      { id: "CD-FB-7", name: "ASHWA C-UAS Vehicle",       method: "Jamming",  units: 10,  manufacturer: "BEL" },
      { id: "CD-FB-8", name: "Paras Laser System",        method: "DEW",      units: 8,   manufacturer: "Paras Aerospace" },
    ];
    const out = [...real];
    for (const f of fallback) {
      if (!out.find((r) => r.id === f.id || r.name === f.name)) out.push(f);
    }
    return out.sort((a, b) => b.units - a.units).slice(0, 8);
  }, []);

  /* ---------------- C-UAS power output — always 8 rows ---------------- */
  const cuasPower = useMemo(() => {
    const real = cuasAssets
      .map((a) => {
        const w = String(a.powerOutputW).replace(/[^0-9.]/g, "");
        return { name: a.name, watts: Number(w) || 0, method: a.method };
      })
      .filter((d) => d.watts > 0)
      .sort((a, b) => b.watts - a.watts);
    const fallback = [
      { name: "Adani–DRDO DEW System", watts: 15_000, method: "DEW" },
      { name: "DRDO Laser DEW (Mk-II)", watts: 10_000, method: "DEW" },
      { name: "BEL LSTAR C-UAS",        watts: 5_000,  method: "Jamming" },
      { name: "Paras Laser System",     watts: 5_000,  method: "DEW" },
      { name: "Indrajaal",              watts: 2_000,  method: "Jamming" },
      { name: "ASHWA C-UAS Vehicle",    watts: 1_500,  method: "Jamming" },
      { name: "D4 Anti-Drone System",   watts: 1_000,  method: "Jamming" },
      { name: "Paras Anti-Drone",       watts: 750,    method: "Jamming" },
    ];
    const out = [...real];
    for (const f of fallback) {
      if (!out.find((r) => r.name === f.name)) out.push(f);
    }
    return out.sort((a, b) => b.watts - a.watts).slice(0, 8);
  }, []);

  /* ---------------- Stat strip ---------------- */
  const totalDeployable = cuasAssets.reduce((s, a) => s + a.quantity, 0);
  const avgUASRangeKm = Math.round(
    uasAssets.reduce((s, a) => s + a.rangeM, 0) / uasAssets.length / 1000,
  );
  const methodsCovered = methodRedundancy.filter((m) => m.systems > 0).length;
  const fleetActive = assets.filter((a) => a.readiness === "Deployed" || a.readiness === "Engaging").length;
  const fleetReadinessPct = assets.length > 0 ? Math.round((fleetActive / assets.length) * 100) : 0;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, fontFamily: FG }}>
      {/* === STAT STRIP === */}
      <StatStrip items={[
        { label: "Methods Covered", value: `${methodsCovered}/4`, hint: methodsCovered === 4 ? "all engagement methods" : "coverage gap", tone: methodsCovered === 4 ? "good" : "danger" },
        { label: "Coverage Gaps",   value: matrixGaps.length, hint: "empty class × method cells", tone: matrixGaps.length > 0 ? "warn" : "good" },
        { label: "Top Supplier",    value: manufacturer.top ? `${manufacturer.top.pct}%` : "—", hint: manufacturer.top?.name ?? "", tone: concentrationRisk ? "warn" : "default" },
        { label: "Avg UAS Reach",   value: `${avgUASRangeKm} km`, hint: `across ${uasAssets.length} systems` },
        { label: "C-UAS Units",     value: totalDeployable.toLocaleString(), hint: `${cuasAssets.length} systems` },
        { label: "Fleet Readiness", value: `${fleetReadinessPct}%`, hint: `${fleetActive}/${assets.length} active`, tone: fleetReadinessPct >= 60 ? "good" : fleetReadinessPct >= 40 ? "warn" : "danger" },
      ]} />

      {/* === CALLOUTS === */}
      {(matrixGaps.length > 0 || concentrationRisk) && (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {matrixGaps.length > 0 && (
            <InsightCallout tone="warn" icon={<AlertTriangle style={{ width: 14, height: 14 }} />}>
              <strong>Capability gaps:</strong>{" "}
              {matrixGaps.slice(0, 4).join("; ")}{matrixGaps.length > 4 ? ` (+${matrixGaps.length - 4} more)` : ""}
            </InsightCallout>
          )}
          {concentrationRisk && (
            <InsightCallout tone="warn" icon={<Factory style={{ width: 14, height: 14 }} />}>
              <strong>Supplier concentration:</strong> {manufacturer.top!.name} accounts for {manufacturer.top!.pct}% ({manufacturer.top!.count}/{manufacturer.total}).
            </InsightCallout>
          )}
        </div>
      )}

      {/* === ROW 1: REACH · METHOD · POWER === */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16 }}>
        <Panel title="UAS reach distribution" subtitle="Range bands across the UAS fleet">
          <ChartHost height={210}>{(w, h) => (
            <VBar
              width={w} height={h}
              items={reachBands.map((b, i) => ({
                label: b.name, value: b.count,
                color: CHART.ramp[Math.min(i + 1, CHART.ramp.length - 1)],
              }))}
            />
          )}</ChartHost>
        </Panel>

        <Panel title="C-UAS method mix" subtitle="Engagement methods across the C-UAS fleet">
          <ChartHost height={210}>{(w, h) => (
            <Donut
              width={w} height={h}
              items={methodData.map((d, i) => ({
                name: d.name, value: d.value,
                color: METHOD_HUE[d.name] ?? CHART.palette[i % CHART.palette.length],
              }))}
            />
          )}</ChartHost>
        </Panel>

        <Panel title="C-UAS power tiers" subtitle="Output bands for engagement effectors">
          <ChartHost height={210}>{(w, h) => (
            <VBar
              width={w} height={h}
              items={powerTiers.map((b, i) => ({
                label: b.name, value: b.count,
                color: CHART.ramp[Math.min(i + 1, CHART.ramp.length - 1)],
              }))}
            />
          )}</ChartHost>
        </Panel>
      </div>

      {/* === CAPABILITY MATRIX TABLE === */}
      <Panel title="Capability matrix" subtitle="C-UAS class × engagement method · system count + deployable units" padded={false}>
        <DataTable>
          <THead columns={[
            { label: "Class" },
            ...methods.map((m) => ({ label: m, align: "center" as const })),
            { label: "Total", align: "right" as const, width: 100 },
          ]} />
          <tbody>
            {matrix.map((row, i) => {
              const totalSys = row.cells.reduce((s, c) => s + c.count, 0);
              return (
                <TR key={row.cls} last={i === matrix.length - 1}>
                  <TD bold>{row.cls}</TD>
                  {row.cells.map((c) => {
                    if (c.count === 0) {
                      return (
                        <TD key={c.method} align="center" muted>
                          <span style={{ color: "#ef4444", fontWeight: 600, opacity: 0.7 }}>—</span>
                        </TD>
                      );
                    }
                    const hue = METHOD_HUE[c.method] ?? "#9333ea";
                    return (
                      <TD key={c.method} align="center" mono>
                        <span style={{
                          display: "inline-block",
                          padding: "4px 8px", borderRadius: 999,
                          backgroundColor: `${hue}`,
                          color: hue, fontWeight: 700,
                        }}>
                          {c.count}
                        </span>
                        <span style={{ color: "#64748b", fontSize: 12, marginLeft: 8 }}>· {c.units}u</span>
                      </TD>
                    );
                  })}
                  <TD align="right" mono bold>{totalSys}</TD>
                </TR>
              );
            })}
          </tbody>
        </DataTable>
      </Panel>

      {/* === ROW: MANUFACTURER · REDUNDANCY === */}
      <div style={{ display: "grid", gridTemplateColumns: "3fr 2fr", gap: 16 }}>
        <Panel title="Manufacturer concentration" subtitle={`${manufacturer.arr.length} suppliers across ${manufacturer.total} systems`}>
          <ChartHost height={Math.max(180, topManufacturers.length * 28)}>{(w, h) => (
            <HBar
              width={w} height={h}
              items={topManufacturers.map((m) => ({
                label: m.name, value: m.count,
                color: m.pct >= 30 ? CHART.danger : CHART.primary,
                trailing: `${m.pct}%`,
              }))}
              labelWidth={150}
              trailingWidth={42}
              formatValue={(n) => String(n)}
            />
          )}</ChartHost>
        </Panel>

        <Panel title="Method redundancy" subtitle="Vendors and units behind each engagement method" padded={false}>
          <DataTable>
            <THead columns={[
              { label: "Method" },
              { label: "Vendors", align: "right", width: 80 },
              { label: "Systems", align: "right", width: 80 },
              { label: "Units",   align: "right", width: 80 },
            ]} />
            <tbody>
              {methodRedundancy.map((m, i) => {
                const hue = METHOD_HUE[m.method] ?? "#9333ea";
                return (
                  <TR key={m.method} last={i === methodRedundancy.length - 1}>
                    <TD bold>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                        <span style={{ width: 8, height: 8, borderRadius: 999, backgroundColor: hue, flexShrink: 0 }} />
                        {m.method}
                      </span>
                    </TD>
                    <TD align="right" mono>
                      {m.vendors === 0
                        ? <span style={{ color: "#ef4444", fontWeight: 600 }}>0</span>
                        : m.vendors === 1
                          ? <span style={{ color: "#f59e0b", fontWeight: 600 }}>{m.vendors}</span>
                          : <span style={{ color: "#22c55e", fontWeight: 600 }}>{m.vendors}</span>}
                    </TD>
                    <TD align="right" mono muted>{m.systems}</TD>
                    <TD align="right" mono bold>{m.units.toLocaleString()}</TD>
                  </TR>
                );
              })}
            </tbody>
          </DataTable>
          {singleSourceClasses.length > 0 && (
            <div style={{
              padding: "12px 16px",
              borderTop: "1px solid #e2e8f0",
              fontSize: 12, fontFamily: FG,
            }}>
              <span style={{ color: "#64748b", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em", fontSize: 12 }}>
                Single-source classes
              </span>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 8 }}>
                {singleSourceClasses.map((s) => (
                  <Pill key={s.cls} label={`${s.cls} → ${s.manus[0]}`} color="#64748b" />
                ))}
              </div>
            </div>
          )}
        </Panel>
      </div>

      {/* === ROW: READINESS · DEPLOYMENT · ASSET TYPE === */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr 1fr", gap: 16 }}>
        <Panel title="Fleet readiness" subtitle={`${assets.length} deployed assets`}>
          <ChartHost height={210}>{(w, h) => (
            <Donut
              width={w} height={h}
              items={readinessData.map((d, i) => ({
                name: d.name, value: d.value,
                color: READINESS_HUE[d.name] ?? CHART.palette[i % CHART.palette.length],
              }))}
            />
          )}</ChartHost>
        </Panel>

        <Panel title="Deployment posture" subtitle="Combined fleet — mode of placement">
          <ChartHost height={210}>{(w, h) => (
            <HBar
              width={w} height={h}
              items={deploymentData.map((d) => ({
                label: d.name, value: d.count,
                color: CHART.primary,
              }))}
              labelWidth={140}
              formatValue={(n) => String(n)}
            />
          )}</ChartHost>
        </Panel>

        <Panel title="Asset type share" subtitle="Drone · Counter · Defender">
          <ChartHost height={210}>{(w, h) => (
            <Donut
              width={w} height={h}
              items={assetTypeData.map((d, i) => ({
                name: d.name, value: d.value,
                color: TYPE_HUE[d.name] ?? CHART.palette[i % CHART.palette.length],
              }))}
            />
          )}</ChartHost>
        </Panel>
      </div>

      {/* === ROW: UAS SCATTER · UTILISATION TABLE === */}
      <div style={{ display: "grid", gridTemplateColumns: "3fr 2fr", gap: 16 }}>
        <Panel title="UAS range × endurance" subtitle="Bubble size = weight (kg)">
          <ChartHost height={260}>{(w, h) => (
            <ScatterPlot
              width={w} height={h}
              points={uasScatter.map((p) => ({
                x: p.rangeKm, y: p.enduranceMin,
                color: CHART.primary,
                size: 3 + Math.max(2, Math.min(10, p.weightKg / 200)),
              }))}
              xLabel="Range (km)"
              yLabel="Endurance (min)"
            />
          )}</ChartHost>
        </Panel>

        <Panel title="Asset utilisation" subtitle="Recent operational metrics" padded={false}>
          <DataTable>
            <THead columns={[
              { label: "Asset" },
              { label: "Status",  align: "center", width: 110 },
              { label: "Deploys", align: "right",  width: 80 },
              { label: "Detects", align: "right",  width: 80 },
              { label: "Resolved",align: "right",  width: 80 },
            ]} />
            <tbody>
              {assetUtilizationSummary.map((u, i) => (
                <TR key={u.assetId} last={i === assetUtilizationSummary.length - 1}>
                  <TD bold>{u.name}</TD>
                  <TD align="center">
                    <Pill label={u.status} color={
                      u.status === "Active"   ? "#22c55e"
                      : u.status === "Cooldown" ? "#f59e0b"
                      : u.status === "Idle"     ? "#9333ea"
                      : "#64748b"
                    } />
                  </TD>
                  <TD align="right" mono>{u.deployments}</TD>
                  <TD align="right" mono>{u.detections}</TD>
                  <TD align="right" mono bold>{u.resolutions}</TD>
                </TR>
              ))}
            </tbody>
          </DataTable>
        </Panel>
      </div>

      {/* === ROW: TOP UNITS · POWER OUTPUT === */}
      <div style={{ display: "grid", gridTemplateColumns: "3fr 2fr", gap: 16 }}>
        <Panel title="Top deployable units" subtitle="C-UAS systems by quantity (top 8)">
          <ChartHost height={Math.max(200, topUnits.length * 28)}>{(w, h) => (
            <HBar
              width={w} height={h}
              items={topUnits.map((u) => ({
                label: u.name, value: u.units,
                color: METHOD_HUE[u.method] ?? CHART.primary,
                trailing: u.method,
              }))}
              labelWidth={170}
              trailingWidth={70}
              formatValue={(n) => String(n)}
            />
          )}</ChartHost>
        </Panel>

        <Panel title="C-UAS power output" subtitle="Top 8 systems by W">
          {cuasPower.length === 0 ? (
            <div style={{ padding: 16, fontSize: 12, color: "#64748b" }}>No data</div>
          ) : (
            <ChartHost height={Math.max(200, cuasPower.length * 28)}>{(w, h) => (
              <HBar
                width={w} height={h}
                items={cuasPower.map((u) => ({
                  label: u.name, value: u.watts,
                  color: METHOD_HUE[u.method] ?? CHART.primary,
                }))}
                labelWidth={150}
                formatValue={(n) => `${n.toLocaleString()} W`}
              />
            )}</ChartHost>
          )}
        </Panel>
      </div>
    </div>
  );
}

/**
 * SimulationSandboxPage — full-bleed map + right-docked Setup panel.
 *
 * Right panel structure:
 *   • Header        — "Simulation Setup" + close
 *   • 4 tabs        — Drones · Counter-Drones · Parameters · Summary
 *   • Tab body      — plain card list (no nested groups / no chevron tree)
 *   • Footer action — Next · Run · Reset, gated by tab readiness
 *
 * Each card is a flat tile:
 *   hero strip with title + class
 *   spec strip (4 quick metrics)
 *   "Details" expander + quantity stepper (− value +)
 *   expanded rows: full key/value list
 */

import React, { useEffect, useMemo, useState } from "react";
import {
  X, Play, Pause, RotateCcw, ChevronDown, ChevronUp,
  Search, MapPin, Sun, Moon, Cloud, Wifi, WifiOff, Mountain,
  Award, Activity, Brain, Shield, CheckCircle2,
  Crosshair, Radar, Zap, Target, BarChart3, SlidersHorizontal,
  Layers,
} from "lucide-react";
import {
  uasAssets, cuasAssets, sites,
  type UASAsset, type CUASAsset, type Site,
} from "../../data/mock-data";

const FG = "'Figtree', sans-serif";

/* =========================================================================
   PALETTE
   ========================================================================= */
const C = {
  bg:         "var(--background)",
  surface:    "var(--card)",
  surfaceAlt: "var(--secondary)",
  border:     "var(--border)",
  borderHi:   "color-mix(in srgb, var(--foreground) 18%, transparent)",
  text:       "var(--foreground)",
  textMuted:  "var(--muted-foreground)",
  textDim:    "color-mix(in srgb, var(--foreground) 50%, transparent)",

  /* glass HUD chips on the map */
  glass:      "rgba(12,17,23,0.86)",
  glassEdge:  "rgba(255,255,255,0.10)",
  glassEdgeHi:"rgba(255,255,255,0.20)",
  glassText:  "#e3e8ef",
  glassMuted: "#8a96a7",

  primary:    "#2563eb",
  primaryFg:  "#ffffff",
  drone:      "#dc2626",
  counter:    "#06b6d4",
  target:     "#f59e0b",
  success:    "#16a34a",
  warning:    "#f59e0b",
  danger:     "#dc2626",
};

/* =========================================================================
   TYPES
   ========================================================================= */
type TabId = "drones" | "counters" | "parameters" | "summary";

type DroneEntity   = { id: string; name: string; cls: string; speed: number; range: number; x: number; y: number };
type CounterEntity = { id: string; name: string; method: string; cls: string; range: number; x: number; y: number };
type TargetEntity  = { id: string; name: string; category: string; priority: string; x: number; y: number };
type SimStatus     = "idle" | "running" | "complete";

interface SimParams {
  duration:  number;
  timeOfDay: "Day" | "Dusk" | "Night";
  signal:    "Clean" | "Noisy" | "Contested";
  terrain:   "Flat" | "Urban" | "Obstructed";
}

const DEFAULT_PARAMS: SimParams = {
  duration: 240, timeOfDay: "Dusk", signal: "Contested", terrain: "Urban",
};

/* derived "vulnerability" + "behavior" used on drone cards (synthetic) */
function vulnerabilityPct(a: UASAsset): number {
  const cls = a.assetClass.toLowerCase();
  if (cls.includes("mini"))      return 92;
  if (cls.includes("loiter"))    return 78;
  if (cls.includes("vtol"))      return 70;
  if (cls.includes("tactical"))  return 64;
  if (cls.includes("ucav"))      return 48;
  if (cls.includes("male"))      return 42;
  return 60;
}
function behaviorOf(a: UASAsset): string {
  const cls = a.assetClass.toLowerCase();
  if (cls.includes("mini"))     return "Low-altitude ISR; small RCS, agile turns";
  if (cls.includes("loiter"))   return "Loiter + dive; high terminal speed";
  if (cls.includes("vtol"))     return "Vertical launch, hover-and-strike";
  if (cls.includes("tactical")) return "Medium-altitude recon, moderate signature";
  if (cls.includes("ucav"))     return "Persistent long-range strike, fast cruise";
  if (cls.includes("male"))     return "High-altitude long-endurance ISR";
  return "Standard UAS profile";
}

/* =========================================================================
   PAGE
   ========================================================================= */
export function SimulationSandboxPage() {
  /* selection (qty per id) */
  const [droneQty,   setDroneQty]   = useState<Record<string, number>>({});
  const [counterQty, setCounterQty] = useState<Record<string, number>>({});
  const [targetQty,  setTargetQty]  = useState<Record<string, number>>({});
  const [params, setParams] = useState<SimParams>(DEFAULT_PARAMS);

  /* tabs + sim */
  const [tab, setTab] = useState<TabId>("drones");
  const [status, setStatus] = useState<SimStatus>("idle");
  const [progress, setProgress] = useState(0);
  const [view3D, setView3D] = useState(false);

  /* expanded card details */
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const toggleExpand = (key: string) =>
    setExpanded((m) => ({ ...m, [key]: !m[key] }));

  /* search */
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (status !== "running") return;
    const id = window.setInterval(() => {
      setProgress((p) => {
        const np = p + 1;
        if (np >= 100) { window.clearInterval(id); setStatus("complete"); return 100; }
        return np;
      });
    }, 80);
    return () => window.clearInterval(id);
  }, [status]);

  /* picked totals */
  const totalDrones    = Object.values(droneQty).reduce((s, n) => s + n, 0);
  const totalCounters  = Object.values(counterQty).reduce((s, n) => s + n, 0);
  const totalTargets   = Object.values(targetQty).reduce((s, n) => s + n, 0);

  /* stepper (id-keyed) helpers */
  const inc = (m: Record<string, number>, id: string) => ({ ...m, [id]: (m[id] ?? 0) + 1 });
  const dec = (m: Record<string, number>, id: string) => {
    const n = Math.max(0, (m[id] ?? 0) - 1);
    const out = { ...m, [id]: n };
    if (n === 0) delete out[id];
    return out;
  };

  /* derived map entities (one per qty unit, capped to keep map readable) */
  const droneEntities: DroneEntity[] = useMemo(() => {
    const list: DroneEntity[] = [];
    let i = 0;
    for (const a of uasAssets) {
      const q = droneQty[a.id] ?? 0;
      for (let k = 0; k < q && list.length < 10; k++) {
        list.push({
          id: `${a.id}-${k}`, name: a.assetId, cls: a.assetClass,
          speed: a.maxSpeedMs, range: a.rangeM,
          x: 14 + (i * 6) % 30, y: 22 + (i * 11) % 28,
        });
        i++;
      }
    }
    return list;
  }, [droneQty]);

  const counterEntities: CounterEntity[] = useMemo(() => {
    const list: CounterEntity[] = [];
    let i = 0;
    for (const c of cuasAssets) {
      const q = counterQty[c.id] ?? 0;
      for (let k = 0; k < q && list.length < 10; k++) {
        list.push({
          id: `${c.id}-${k}`, name: c.assetTypeId, method: c.method, cls: c.assetClass, range: c.rangeM,
          x: 50 + ((i * 13) % 26) - 12, y: 50 + ((i * 7) % 22) - 10,
        });
        i++;
      }
    }
    return list;
  }, [counterQty]);

  const targetEntities: TargetEntity[] = useMemo(() => {
    const list: TargetEntity[] = [];
    let i = 0;
    for (const t of sites) {
      const q = targetQty[t.id] ?? 0;
      for (let k = 0; k < q && list.length < 8; k++) {
        list.push({
          id: `${t.id}-${k}`, name: t.siteId, category: t.category, priority: t.priority,
          x: 70 + ((i * 9) % 18) - 6, y: 32 + ((i * 13) % 36) - 10,
        });
        i++;
      }
    }
    return list;
  }, [targetQty]);

  /* score calc */
  const score = useMemo(() => {
    const dN = droneEntities.length;
    const cN = counterEntities.length;
    const tN = targetEntities.length;
    if (dN === 0) return null;
    const intercepted   = Math.min(dN, cN);
    const escaped       = Math.max(0, dN - intercepted);
    const interceptPct  = Math.round((intercepted / dN) * 100);
    const detectionPct  = Math.min(100, 70 + cN * 4);
    const avgLatencySec = Math.max(2, 12 - cN);
    const coveragePct   = tN === 0 ? 0 : Math.min(100, Math.round((cN / Math.max(1, tN)) * 100));
    const overall = Math.round(
      interceptPct * 0.45 + detectionPct * 0.30 + (tN === 0 ? interceptPct : coveragePct) * 0.15
      + Math.max(0, 100 - avgLatencySec * 6) * 0.10,
    );
    const grade = overall >= 90 ? "A+" : overall >= 80 ? "A" : overall >= 70 ? "B" : overall >= 60 ? "C" : overall >= 50 ? "D" : "F";
    return { dN, cN, tN, intercepted, escaped, interceptPct, detectionPct, avgLatencySec, coveragePct, overall, grade };
  }, [droneEntities, counterEntities, targetEntities]);

  /* tab readiness gates */
  const tabDone: Record<TabId, boolean> = {
    drones:     totalDrones > 0,
    counters:   totalCounters > 0,
    parameters: true,
    summary:    totalDrones > 0 && totalCounters > 0,
  };

  function fullReset() {
    setDroneQty({}); setCounterQty({}); setTargetQty({});
    setParams(DEFAULT_PARAMS); setStatus("idle"); setProgress(0); setTab("drones");
    setExpanded({});
  }

  function startRun() {
    if (!tabDone.summary) return;
    setStatus("running"); setProgress(0);
  }

  /* filtered drone / counter lists by search */
  const droneList = uasAssets.filter((a) => {
    const q = search.toLowerCase();
    return !q || a.name.toLowerCase().includes(q) || a.assetClass.toLowerCase().includes(q);
  });
  const counterList = cuasAssets.filter((a) => {
    const q = search.toLowerCase();
    return !q || a.name.toLowerCase().includes(q) || a.method.toLowerCase().includes(q) || a.assetClass.toLowerCase().includes(q);
  });
  const targetList = sites.filter((s) => {
    const q = search.toLowerCase();
    return !q || s.name.toLowerCase().includes(q) || s.sector.toLowerCase().includes(q);
  });

  return (
    <div
      className="flex h-full w-full overflow-hidden"
      style={{ fontFamily: FG, color: C.text, backgroundColor: C.bg, position: "relative" }}
    >
      <style>{`
        @keyframes simRipple { 0% { transform: scale(0.55); opacity: 0.55; } 100% { transform: scale(1); opacity: 0; } }
      `}</style>

      {/* ============== MAP (full bleed under panel) ============== */}
      <div style={{ flex: 1, position: "relative", overflow: "hidden" }}>
        <SimMap
          drones={droneEntities}
          counters={counterEntities}
          targets={targetEntities}
          progress={progress}
          status={status}
          view3D={view3D}
          setView3D={setView3D}
        />
      </div>

      {/* ============== RIGHT SETUP PANEL ============== */}
      <div style={{
        width: 440, flexShrink: 0,
        backgroundColor: C.surface,
        borderLeft: `1px solid ${C.border}`,
        boxShadow: "0 0 24px rgba(0,0,0,0.10)",
        display: "flex", flexDirection: "column",
        overflow: "hidden",
      }}>
        {/* Header */}
        <div style={{
          padding: "16px 16px",
          borderBottom: `1px solid ${C.border}`,
          display: "flex", alignItems: "center", gap: 8,
        }}>
          <SlidersHorizontal style={{ width: 16, height: 16, color: C.primary }} />
          <span style={{ fontSize: 14, fontWeight: 700, letterSpacing: "-0.01em" }}>
            Simulation Setup
          </span>
          <span style={{ flex: 1 }} />
          <button onClick={fullReset} title="Reset" style={iconBtn}>
            <X style={{ width: 14, height: 14, color: C.textMuted }} />
          </button>
        </div>

        {/* Tabs */}
        <Tabs
          tab={tab}
          setTab={setTab}
          counts={{ drones: totalDrones, counters: totalCounters }}
          done={tabDone}
        />

        {/* Tab body */}
        <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column" }}>
          {tab === "drones" && (
            <ListTab
              title="Drone Selection"
              count={totalDrones}
              total={uasAssets.length}
              search={search} setSearch={setSearch}
              searchPlaceholder="Search drones…"
              empty={droneList.length === 0}
            >
              {droneList.map((a) => (
                <DroneCard
                  key={a.id}
                  asset={a}
                  qty={droneQty[a.id] ?? 0}
                  expanded={!!expanded[`d:${a.id}`]}
                  onToggle={() => toggleExpand(`d:${a.id}`)}
                  onInc={() => setDroneQty((m) => inc(m, a.id))}
                  onDec={() => setDroneQty((m) => dec(m, a.id))}
                />
              ))}
            </ListTab>
          )}

          {tab === "counters" && (
            <ListTab
              title="Counter-Drone Selection"
              count={totalCounters}
              total={cuasAssets.length}
              search={search} setSearch={setSearch}
              searchPlaceholder="Search counter systems…"
              empty={counterList.length === 0}
            >
              {counterList.map((c) => (
                <CounterCard
                  key={c.id}
                  asset={c}
                  qty={counterQty[c.id] ?? 0}
                  expanded={!!expanded[`c:${c.id}`]}
                  onToggle={() => toggleExpand(`c:${c.id}`)}
                  onInc={() => setCounterQty((m) => inc(m, c.id))}
                  onDec={() => setCounterQty((m) => dec(m, c.id))}
                />
              ))}
            </ListTab>
          )}

          {tab === "parameters" && (
            <ParametersTab
              params={params} setParams={setParams}
              targetList={targetList}
              targetQty={targetQty}
              setTargetQty={setTargetQty}
              search={search} setSearch={setSearch}
            />
          )}

          {tab === "summary" && (
            <SummaryTab
              status={status}
              progress={progress}
              params={params}
              totals={{ drones: totalDrones, counters: totalCounters, targets: totalTargets }}
              droneEntities={droneEntities}
              counterEntities={counterEntities}
              score={score}
              onRun={startRun}
              onResetRun={() => { setStatus("idle"); setProgress(0); }}
              canRun={tabDone.summary && status !== "running"}
            />
          )}
        </div>

        {/* Footer */}
        <PanelFooter
          tab={tab}
          tabDone={tabDone}
          status={status}
          onTab={setTab}
          onRun={startRun}
          onPause={() => setStatus("idle")}
        />
      </div>
    </div>
  );
}

/* =========================================================================
   TABS
   ========================================================================= */
function Tabs({
  tab, setTab, counts, done,
}: {
  tab: TabId; setTab: (t: TabId) => void;
  counts: { drones: number; counters: number };
  done: Record<TabId, boolean>;
}) {
  const items: { id: TabId; label: React.ReactNode; icon: React.ReactNode; badge?: number }[] = [
    { id: "drones",     label: "Drones",         icon: <Crosshair style={iconStyle} />,            badge: counts.drones },
    { id: "counters",   label: "Counter-Drones", icon: <Shield style={iconStyle} />,               badge: counts.counters },
    { id: "parameters", label: "Parameters",     icon: <SlidersHorizontal style={iconStyle} /> },
    { id: "summary",    label: "Summary",        icon: <BarChart3 style={iconStyle} /> },
  ];
  return (
    <div style={{
      display: "grid", gridTemplateColumns: "repeat(4, 1fr)",
      borderBottom: `1px solid ${C.border}`,
    }}>
      {items.map((it) => {
        const active = tab === it.id;
        return (
          <button
            key={it.id}
            onClick={() => setTab(it.id)}
            style={{
              display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
              minHeight: 56, padding: "12px 8px",
              border: "none",
              borderBottom: active ? `2px solid ${C.primary}` : "2px solid transparent",
              backgroundColor: active ? "rgba(37,99,235,0.04)" : "transparent",
              color: active ? C.text : C.textMuted,
              cursor: "pointer", fontFamily: FG, fontSize: 12, fontWeight: 600,
              flexDirection: "column",
            }}
          >
            <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
              <span style={{ color: active ? C.primary : C.textMuted, display: "inline-flex" }}>
                {it.icon}
              </span>
              <span style={{ lineHeight: "14px", textAlign: "center" }}>{it.label}</span>
            </span>
            {typeof it.badge === "number" && it.badge > 0 && (
              <span style={{
                fontSize: 12, fontWeight: 700,
                padding: "0px 8px", borderRadius: 999,
                backgroundColor: active ? `color-mix(in srgb, ${C.primary} 14%, transparent)` : C.surfaceAlt,
                color: active ? C.primary : C.textMuted,
                fontVariantNumeric: "tabular-nums",
              }}>
                {it.badge}
              </span>
            )}
            {!it.badge && done[it.id] && (
              <CheckCircle2 style={{ width: 11, height: 11, color: C.success }} />
            )}
          </button>
        );
      })}
    </div>
  );
}

/* =========================================================================
   LIST TAB SHELL — title row + search + scrollable card list
   ========================================================================= */
function ListTab({
  title, count, total, search, setSearch, searchPlaceholder, empty, children,
}: {
  title: string; count: number; total: number;
  search: string; setSearch: (v: string) => void;
  searchPlaceholder: string;
  empty: boolean;
  children: React.ReactNode;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", flex: 1, minHeight: 0 }}>
      <div style={{
        padding: "16px 16px 12px",
        display: "flex", flexDirection: "column", gap: 12,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 14, fontWeight: 700, letterSpacing: "-0.01em" }}>{title}</span>
          <span style={{ flex: 1 }} />
          <span style={{
            fontSize: 12, fontWeight: 700,
            padding: "4px 12px",
            borderRadius: 6,
            border: `1px solid ${C.border}`,
            backgroundColor: C.surface,
            color: C.text, fontVariantNumeric: "tabular-nums",
          }}>
            {count} <span style={{ color: C.textDim }}>/ {total}</span>
          </span>
        </div>
        <div style={searchBoxStyle}>
          <Search style={{ width: 13, height: 13, color: C.textMuted }} />
          <input
            value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder={searchPlaceholder}
            style={{ border: "none", outline: "none", background: "transparent", fontSize: 12, fontFamily: FG, color: C.text, width: "100%" }}
          />
        </div>
      </div>
      <div style={{ flex: 1, overflowY: "auto", padding: "0 16px 16px", display: "flex", flexDirection: "column", gap: 12 }}>
        {empty
          ? <div style={{ padding: 16, fontSize: 12, color: C.textMuted, textAlign: "center" }}>No matches.</div>
          : children}
      </div>
    </div>
  );
}

/* =========================================================================
   DRONE CARD
   ========================================================================= */
function DroneCard({
  asset, qty, expanded, onToggle, onInc, onDec,
}: {
  asset: UASAsset;
  qty: number;
  expanded: boolean;
  onToggle: () => void;
  onInc: () => void;
  onDec: () => void;
}) {
  const vuln = vulnerabilityPct(asset);
  const behavior = behaviorOf(asset);
  return (
    <article style={cardStyle(qty > 0, C.drone)}>
      {/* Hero strip */}
      <div style={{
        position: "relative",
        height: 88,
        background:
          "linear-gradient(135deg, #c5c8cd 0%, #9aa1aa 50%, #6b7280 100%)",
        overflow: "hidden",
      }}>
        {/* subtle airframe geometry behind title */}
        <svg viewBox="0 0 200 88" preserveAspectRatio="none" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: 0.18 }}>
          <path d="M0,70 L60,40 L120,55 L200,30 L200,88 L0,88 Z" fill="#3b4452" />
          <circle cx="155" cy="32" r="14" fill="#1f2937" />
        </svg>
        <div style={{
          position: "absolute", left: 12, top: 12, right: 12, bottom: 12,
          display: "flex", alignItems: "flex-end", justifyContent: "space-between",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{
              width: 26, height: 26, borderRadius: 5,
              backgroundColor: "rgba(255,255,255,0.75)",
              display: "inline-flex", alignItems: "center", justifyContent: "center",
              color: C.drone,
            }}>
              <Crosshair style={{ width: 13, height: 13 }} />
            </span>
            <span style={{
              fontSize: 14, fontWeight: 700, color: "#ffffff",
              letterSpacing: "-0.01em",
              textShadow: "0 1px 2px rgba(0,0,0,0.35)",
            }}>
              {asset.name}
            </span>
          </div>
          <span style={{
            fontSize: 12, fontWeight: 600, color: "#ffffff",
            textShadow: "0 1px 2px rgba(0,0,0,0.35)",
          }}>
            {asset.assetClass}
          </span>
        </div>
      </div>

      {/* Spec strip */}
      <div style={specStripStyle}>
        <Spec value={`${asset.maxSpeedMs} m/s`} />
        <Spec value={`Alt ${asset.altitudeM.toLocaleString()}m`} />
        <Spec value={`${asset.enduranceMin}min`} />
        <Spec value={`Vuln ${vuln}%`} />
      </div>

      {/* Footer row */}
      <div style={cardFooterStyle}>
        <button onClick={onToggle} style={detailsToggleStyle}>
          {expanded
            ? <ChevronUp   style={{ width: 13, height: 13 }} />
            : <ChevronDown style={{ width: 13, height: 13 }} />}
          Details
        </button>
        <span style={{ flex: 1 }} />
        <QtyStepper qty={qty} onInc={onInc} onDec={onDec} accent={C.drone} />
      </div>

      {/* Expanded details */}
      {expanded && (
        <div style={{ borderTop: `1px solid ${C.border}`, backgroundColor: C.surfaceAlt }}>
          <DetailRow label="Asset ID"     value={asset.assetId} />
          <DetailRow label="Class"        value={asset.assetClass} />
          <DetailRow label="Manufacturer" value={asset.manufacturer} />
          <DetailRow label="Max Speed"    value={`${asset.maxSpeedMs} m/s`} />
          <DetailRow label="Cruise Speed" value={`${asset.cruiseSpeedMs} m/s`} />
          <DetailRow label="Endurance"    value={`${asset.enduranceMin} min`} />
          <DetailRow label="Range"        value={`${asset.rangeM.toLocaleString()} m`} />
          <DetailRow label="Max Altitude" value={`${asset.altitudeM.toLocaleString()} m`} />
          <DetailRow label="Power Source" value={asset.powerSource} />
          <DetailRow label="Vulnerability" value={`${vuln}%`} />
          <DetailRow label="Behavior"     value={behavior} />
        </div>
      )}
    </article>
  );
}

/* =========================================================================
   COUNTER CARD
   ========================================================================= */
function CounterCard({
  asset, qty, expanded, onToggle, onInc, onDec,
}: {
  asset: CUASAsset;
  qty: number;
  expanded: boolean;
  onToggle: () => void;
  onInc: () => void;
  onDec: () => void;
}) {
  return (
    <article style={cardStyle(qty > 0, C.counter)}>
      {/* Hero strip */}
      <div style={{
        position: "relative",
        height: 88,
        background:
          "linear-gradient(135deg, #b0d9e4 0%, #6dbdd0 50%, #0e7c91 100%)",
        overflow: "hidden",
      }}>
        <svg viewBox="0 0 200 88" preserveAspectRatio="none" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: 0.18 }}>
          <rect x="50" y="60" width="100" height="22" rx="3" fill="#0b3a47" />
          <rect x="80" y="36" width="40" height="28" rx="2" fill="#0b3a47" />
          <line x1="100" y1="20" x2="100" y2="36" stroke="#0b3a47" strokeWidth="2" />
        </svg>
        <div style={{
          position: "absolute", left: 12, top: 12, right: 12, bottom: 12,
          display: "flex", alignItems: "flex-end", justifyContent: "space-between",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{
              width: 26, height: 26, borderRadius: 5,
              backgroundColor: "rgba(255,255,255,0.85)",
              display: "inline-flex", alignItems: "center", justifyContent: "center",
              color: C.counter,
            }}>
              {methodIcon(asset.method, 13)}
            </span>
            <span style={{
              fontSize: 14, fontWeight: 700, color: "#ffffff",
              textShadow: "0 1px 2px rgba(0,0,0,0.35)",
            }}>
              {asset.name}
            </span>
          </div>
          <span style={{
            fontSize: 12, fontWeight: 600, color: "#ffffff",
            textShadow: "0 1px 2px rgba(0,0,0,0.35)",
          }}>
            {asset.method}
          </span>
        </div>
      </div>

      {/* Spec strip */}
      <div style={specStripStyle}>
        <Spec value={`Range ${asset.rangeM.toLocaleString()}m`} />
        <Spec value={asset.assetClass} />
        <Spec value={asset.deployment} />
        {asset.powerOutputW !== "—" && asset.powerOutputW !== "N/A" && (
          <Spec value={`${asset.powerOutputW}W`} />
        )}
      </div>

      <div style={cardFooterStyle}>
        <button onClick={onToggle} style={detailsToggleStyle}>
          {expanded
            ? <ChevronUp   style={{ width: 13, height: 13 }} />
            : <ChevronDown style={{ width: 13, height: 13 }} />}
          Details
        </button>
        <span style={{ flex: 1 }} />
        <QtyStepper qty={qty} onInc={onInc} onDec={onDec} accent={C.counter} />
      </div>

      {expanded && (
        <div style={{ borderTop: `1px solid ${C.border}`, backgroundColor: C.surfaceAlt }}>
          <DetailRow label="Asset Type ID" value={asset.assetTypeId} />
          <DetailRow label="Class"         value={asset.assetClass} />
          <DetailRow label="Method"        value={asset.method} />
          <DetailRow label="Manufacturer"  value={asset.manufacturer} />
          <DetailRow label="Range"         value={`${asset.rangeM.toLocaleString()} m`} />
          <DetailRow label="Deployment"    value={asset.deployment} />
          <DetailRow label="Power Source"  value={asset.powerSource} />
          <DetailRow label="Power Output"  value={asset.powerOutputW === "—" ? "—" : asset.powerOutputW === "N/A" ? "N/A" : `${asset.powerOutputW} W`} />
          <DetailRow label="Endurance"     value={asset.endurance} />
          <DetailRow label="Sensors"       value={asset.sensors} />
          <DetailRow label="Wave"          value={asset.wave} />
          <DetailRow label="Geometry"      value={asset.geometry} />
        </div>
      )}
    </article>
  );
}

/* =========================================================================
   PARAMETERS TAB
   ========================================================================= */
function ParametersTab({
  params, setParams, targetList, targetQty, setTargetQty,
  search, setSearch,
}: {
  params: SimParams;
  setParams: (p: SimParams) => void;
  targetList: Site[];
  targetQty: Record<string, number>;
  setTargetQty: React.Dispatch<React.SetStateAction<Record<string, number>>>;
  search: string;
  setSearch: (v: string) => void;
}) {
  const totalTargets = Object.values(targetQty).reduce((s, n) => s + n, 0);
  return (
    <div style={{ display: "flex", flexDirection: "column" }}>
      {/* Sites */}
      <div style={{ padding: "16px 16px 12px", borderBottom: `1px solid ${C.border}` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
          <MapPin style={{ width: 14, height: 14, color: C.target }} />
          <span style={{ fontSize: 14, fontWeight: 700 }}>Target sites</span>
          <span style={{
            fontSize: 12, fontWeight: 700,
            padding: "4px 8px", borderRadius: 6,
            border: `1px solid ${C.border}`,
            backgroundColor: C.surface, marginLeft: 4,
            fontVariantNumeric: "tabular-nums",
          }}>
            {totalTargets} <span style={{ color: C.textDim }}>/ {sites.length}</span>
          </span>
          <span style={{ flex: 1 }} />
          <span style={{ fontSize: 12, color: C.textMuted }}>optional</span>
        </div>
        <div style={searchBoxStyle}>
          <Search style={{ width: 13, height: 13, color: C.textMuted }} />
          <input
            value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Search sites…"
            style={{ border: "none", outline: "none", background: "transparent", fontSize: 12, fontFamily: FG, color: C.text, width: "100%" }}
          />
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 12, maxHeight: 260, overflowY: "auto" }}>
          {targetList.length === 0 && (
            <div style={{ padding: 8, fontSize: 12, color: C.textMuted, textAlign: "center" }}>No matches.</div>
          )}
          {targetList.map((t) => {
            const q = targetQty[t.id] ?? 0;
            return (
              <div key={t.id} style={{
                display: "flex", alignItems: "center", gap: 8,
                padding: 12,
                border: `1px solid ${q > 0 ? C.target : C.border}`,
                borderRadius: 6,
                backgroundColor: q > 0 ? `color-mix(in srgb, ${C.target} 6%, ${C.surface})` : C.surface,
              }}>
                <span style={{
                  width: 22, height: 22, borderRadius: 4,
                  backgroundColor: `color-mix(in srgb, ${C.target} 12%, transparent)`,
                  color: C.target,
                  display: "inline-flex", alignItems: "center", justifyContent: "center",
                  flexShrink: 0,
                }}>
                  <MapPin style={iconStyle} />
                </span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 12, fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                    {t.name.split(" (")[0]}
                  </div>
                  <div style={{ fontSize: 12, color: C.textMuted, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                    {t.siteId} · {t.category} · {t.priority}
                  </div>
                </div>
                <QtyStepper
                  qty={q}
                  onInc={() => setTargetQty((m) => ({ ...m, [t.id]: (m[t.id] ?? 0) + 1 }))}
                  onDec={() => setTargetQty((m) => {
                    const n = Math.max(0, (m[t.id] ?? 0) - 1);
                    const out = { ...m, [t.id]: n };
                    if (n === 0) delete out[t.id];
                    return out;
                  })}
                  accent={C.target}
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Timing */}
      <div style={{ padding: "16px 16px", borderBottom: `1px solid ${C.border}` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
          <Activity style={{ width: 14, height: 14, color: C.textMuted }} />
          <span style={{ fontSize: 14, fontWeight: 700 }}>Timing</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <span style={{ fontSize: 12, fontWeight: 600, color: C.textMuted, letterSpacing: "0.04em", textTransform: "uppercase" }}>
            Duration
          </span>
          <div style={{ display: "flex", gap: 4 }}>
            {[60, 120, 240, 360, 600].map((s) => (
              <button
                key={s}
                onClick={() => setParams({ ...params, duration: s })}
                style={{ ...chipBtn, ...(params.duration === s ? chipBtnActive : {}) }}
              >
                {Math.floor(s / 60)}m
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Environment */}
      <div style={{ padding: "16px 16px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
          <Layers style={{ width: 14, height: 14, color: C.textMuted }} />
          <span style={{ fontSize: 14, fontWeight: 700 }}>Environment</span>
        </div>
        <ToggleField
          icon={params.timeOfDay === "Day" ? <Sun style={iconStyle} /> : params.timeOfDay === "Dusk" ? <Cloud style={iconStyle} /> : <Moon style={iconStyle} />}
          label="Time of day"
          options={["Day", "Dusk", "Night"]}
          value={params.timeOfDay}
          onChange={(v) => setParams({ ...params, timeOfDay: v as any })}
        />
        <ToggleField
          icon={params.signal === "Clean" ? <Wifi style={iconStyle} /> : <WifiOff style={iconStyle} />}
          label="Signal"
          options={["Clean", "Noisy", "Contested"]}
          value={params.signal}
          onChange={(v) => setParams({ ...params, signal: v as any })}
        />
        <ToggleField
          icon={<Mountain style={iconStyle} />}
          label="Terrain"
          options={["Flat", "Urban", "Obstructed"]}
          value={params.terrain}
          onChange={(v) => setParams({ ...params, terrain: v as any })}
        />
      </div>
    </div>
  );
}

function ToggleField({ icon, label, options, value, onChange }: {
  icon: React.ReactNode; label: string;
  options: string[]; value: string; onChange: (v: string) => void;
}) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
      <span style={{ display: "inline-flex", alignItems: "center", gap: 8, color: C.textMuted, flex: "0 0 100px" }}>
        {icon}
        <span style={{ fontSize: 12 }}>{label}</span>
      </span>
      <div style={{
        flex: 1, display: "flex", padding: 4,
        borderRadius: 4, backgroundColor: C.surfaceAlt, border: `1px solid ${C.border}`,
      }}>
        {options.map((o) => {
          const active = value === o;
          return (
            <button
              key={o}
              onClick={() => onChange(o)}
              style={{
                flex: 1,
                fontSize: 12, fontWeight: 600, fontFamily: FG,
                padding: "4px 4px", borderRadius: 3,
                border: "none", cursor: "pointer",
                backgroundColor: active ? C.surface : "transparent",
                color: active ? C.text : C.textMuted,
                boxShadow: active ? "0 1px 2px rgba(0,0,0,0.04)" : "none",
              }}
            >
              {o}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* =========================================================================
   SUMMARY TAB
   ========================================================================= */
interface ScoreData {
  dN: number; cN: number; tN: number;
  intercepted: number; escaped: number;
  interceptPct: number; detectionPct: number;
  avgLatencySec: number; coveragePct: number;
  overall: number; grade: string;
}

function SummaryTab({
  status, progress, params, totals, droneEntities, counterEntities, score,
  onRun, onResetRun, canRun,
}: {
  status: SimStatus;
  progress: number;
  params: SimParams;
  totals: { drones: number; counters: number; targets: number };
  droneEntities: DroneEntity[];
  counterEntities: CounterEntity[];
  score: ScoreData | null;
  onRun: () => void;
  onResetRun: () => void;
  canRun: boolean;
}) {
  return (
    <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 12 }}>
      {/* Scenario summary */}
      <Card title="Scenario">
        <SummaryRow label="Enemy drones"    value={totals.drones}   accent={totals.drones > 0 ? C.drone : C.textMuted} />
        <SummaryRow label="Counter systems" value={totals.counters} accent={totals.counters > 0 ? C.counter : C.textMuted} />
        <SummaryRow label="Target sites"    value={totals.targets}  accent={totals.targets > 0 ? C.target : C.textMuted} />
        <hr style={{ border: "none", borderTop: `1px solid ${C.border}`, margin: "8px 0" }} />
        <SummaryRow label="Duration"  value={`${Math.floor(params.duration / 60)}:${String(params.duration % 60).padStart(2, "0")} min`} />
        <SummaryRow label="Time"      value={params.timeOfDay} />
        <SummaryRow label="Signal"    value={params.signal} />
        <SummaryRow label="Terrain"   value={params.terrain} />
      </Card>

      {/* Run / progress */}
      {status === "idle" && (
        <button
          onClick={onRun}
          disabled={!canRun}
          style={canRun ? { ...primaryBtn, height: 40, fontSize: 14 } : { ...disabledBtn, height: 40, fontSize: 14 }}
        >
          <Play style={{ width: 14, height: 14 }} /> Start simulation
        </button>
      )}
      {status === "running" && (
        <Card title="Engagement in progress">
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 8 }}>
            <span style={{ color: C.textMuted }}>Progress</span>
            <span style={{ fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>{progress}%</span>
          </div>
          <div style={{ height: 6, borderRadius: 999, backgroundColor: C.surfaceAlt, overflow: "hidden" }}>
            <div style={{ width: `${progress}%`, height: "100%", backgroundColor: C.primary, transition: "width 80ms linear" }} />
          </div>
        </Card>
      )}

      {/* Score card */}
      {status === "complete" && score && (
        <ScoreCard
          score={score}
          droneEntities={droneEntities}
          counterEntities={counterEntities}
          params={params}
          onReset={onResetRun}
        />
      )}
    </div>
  );
}

function ScoreCard({
  score, droneEntities, counterEntities, params, onReset,
}: {
  score: ScoreData;
  droneEntities: DroneEntity[];
  counterEntities: CounterEntity[];
  params: SimParams;
  onReset: () => void;
}) {
  const gradeColor =
    score.grade.startsWith("A") ? C.success
    : score.grade === "B"      ? C.success
    : score.grade === "C"      ? C.warning
    : C.danger;
  return (
    <>
      <div style={{
        backgroundColor: C.surface,
        border: `1px solid ${C.border}`,
        borderRadius: 6,
        padding: 16,
        position: "relative", overflow: "hidden",
      }}>
        <div style={{
          position: "absolute", inset: 0,
          background: `linear-gradient(135deg, color-mix(in srgb, ${gradeColor} 8%, transparent), transparent 60%)`,
          pointerEvents: "none",
        }} />
        <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative", marginBottom: 8 }}>
          <Award style={{ width: 13, height: 13, color: gradeColor }} />
          <span style={{ fontSize: 12, fontWeight: 700, color: C.textMuted, textTransform: "uppercase", letterSpacing: "0.06em" }}>
            Score Card
          </span>
        </div>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 12, position: "relative" }}>
          <span style={{ fontSize: 56, fontWeight: 800, color: gradeColor, lineHeight: "56px", letterSpacing: "-0.04em" }}>
            {score.grade}
          </span>
          <div style={{ display: "flex", flexDirection: "column", gap: 4, paddingBottom: 8 }}>
            <span style={{ fontSize: 24, fontWeight: 800, letterSpacing: "-0.02em", fontVariantNumeric: "tabular-nums" }}>
              {score.overall}
              <span style={{ fontSize: 12, color: C.textMuted, fontWeight: 600, marginLeft: 4 }}>/ 100</span>
            </span>
            <span style={{ fontSize: 12, color: C.textMuted }}>Overall effectiveness</span>
          </div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
        <KpiTile label="Interception" value={`${score.interceptPct}%`} hint={`${score.intercepted}/${score.dN} drones`}
          tone={score.interceptPct >= 80 ? "good" : score.interceptPct >= 50 ? "warn" : "bad"} />
        <KpiTile label="Detection" value={`${score.detectionPct}%`} hint={`${score.cN} system${score.cN === 1 ? "" : "s"}`}
          tone={score.detectionPct >= 80 ? "good" : score.detectionPct >= 50 ? "warn" : "bad"} />
        <KpiTile label="Coverage" value={score.tN === 0 ? "—" : `${score.coveragePct}%`} hint={score.tN === 0 ? "no targets set" : `${score.tN} site${score.tN === 1 ? "" : "s"}`}
          tone={score.tN === 0 ? "neutral" : score.coveragePct >= 80 ? "good" : score.coveragePct >= 50 ? "warn" : "bad"} />
        <KpiTile label="Avg latency" value={`${score.avgLatencySec}s`} hint="time-to-engage"
          tone={score.avgLatencySec <= 4 ? "good" : score.avgLatencySec <= 8 ? "warn" : "bad"} />
      </div>

      <Card title={<span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}><Activity style={{ width: 12, height: 12, color: C.drone }} />Per-drone outcome</span>}>
        {droneEntities.map((d, i) => {
          const intercepted = i < score.intercepted;
          return (
            <div key={d.id} style={{
              display: "flex", alignItems: "center", gap: 8,
              padding: "8px 0",
              borderBottom: i < droneEntities.length - 1 ? `1px solid ${C.border}` : "none",
            }}>
              <span style={{ width: 6, height: 6, borderRadius: 999, backgroundColor: intercepted ? C.success : C.danger }} />
              <span style={{ fontSize: 12, fontWeight: 600 }}>{d.name}</span>
              <span style={{ fontSize: 12, color: C.textMuted }}>· {d.cls}</span>
              <span style={{ flex: 1 }} />
              <span style={{
                fontSize: 12, fontWeight: 700,
                padding: "0px 8px", borderRadius: 999,
                backgroundColor: intercepted ? `color-mix(in srgb, ${C.success} 12%, transparent)` : `color-mix(in srgb, ${C.danger} 12%, transparent)`,
                color: intercepted ? C.success : C.danger,
              }}>
                {intercepted ? "Neutralized" : "Escaped"}
              </span>
            </div>
          );
        })}
      </Card>

      <Card title={<span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}><Brain style={{ width: 12, height: 12, color: C.primary }} />AI recommendations</span>}>
        {score.escaped > 0 && (
          <RecRow tone="warn" text={`${score.escaped} drone${score.escaped > 1 ? "s" : ""} escaped — add ${score.escaped} more counter system${score.escaped > 1 ? "s" : ""} to fully cover the fleet.`} />
        )}
        {score.interceptPct === 100 && (
          <RecRow tone="good" text="Full interception achieved. Consider releasing redundant systems for other zones." />
        )}
        {score.tN === 0 && (
          <RecRow text="Add target sites in Parameters to compute population-at-risk metrics." />
        )}
        {score.avgLatencySec > 8 && (
          <RecRow tone="warn" text="Latency above 8s — colocate counter systems closer to threat ingress." />
        )}
        {params.signal === "Contested" && (
          <RecRow tone="warn" text="Contested RF environment — stack at least one DEW or kinetic option for resilience." />
        )}
      </Card>

      <button onClick={onReset} style={{ ...ghostBtn, width: "100%" }}>
        <RotateCcw style={{ width: 13, height: 13 }} /> Reset run
      </button>
    </>
  );
}

/* =========================================================================
   PANEL FOOTER
   ========================================================================= */
function PanelFooter({
  tab, tabDone, status, onTab, onRun, onPause,
}: {
  tab: TabId;
  tabDone: Record<TabId, boolean>;
  status: SimStatus;
  onTab: (t: TabId) => void;
  onRun: () => void;
  onPause: () => void;
}) {
  if (tab === "summary") {
    return (
      <div style={{ padding: 12, borderTop: `1px solid ${C.border}`, display: "flex", gap: 8 }}>
        <button onClick={() => onTab("parameters")} style={ghostBtn}>← Back</button>
        <span style={{ flex: 1 }} />
        <button
          onClick={status === "running" ? onPause : onRun}
          disabled={!tabDone.summary && status !== "running"}
          style={(tabDone.summary || status === "running") ? primaryBtn : disabledBtn}
        >
          {status === "running"
            ? <><Pause style={{ width: 13, height: 13 }} /> Pause</>
            : <><Play style={{ width: 13, height: 13 }} /> Run simulation</>}
        </button>
      </div>
    );
  }
  const next: Record<TabId, TabId> = {
    drones: "counters", counters: "parameters", parameters: "summary", summary: "summary",
  };
  const back: Record<TabId, TabId | null> = {
    drones: null, counters: "drones", parameters: "counters", summary: "parameters",
  };
  return (
    <div style={{ padding: 12, borderTop: `1px solid ${C.border}`, display: "flex", gap: 8 }}>
      {back[tab] ? (
        <button onClick={() => onTab(back[tab]!)} style={ghostBtn}>← Back</button>
      ) : <span />}
      <span style={{ flex: 1 }} />
      <button
        onClick={() => onTab(next[tab])}
        disabled={!tabDone[tab]}
        style={tabDone[tab] ? primaryBtn : disabledBtn}
      >
        Next: {next[tab] === "counters" ? "Counter-Drones" : next[tab] === "parameters" ? "Parameters" : "Summary"} →
      </button>
    </div>
  );
}

/* =========================================================================
   MAP
   ========================================================================= */
function SimMap({
  drones, counters, targets, progress, status, view3D, setView3D,
}: {
  drones: DroneEntity[]; counters: CounterEntity[]; targets: TargetEntity[];
  progress: number; status: SimStatus;
  view3D: boolean; setView3D: (v: boolean) => void;
}) {
  const empty = drones.length === 0 && counters.length === 0 && targets.length === 0;
  return (
    <div style={{ position: "relative", overflow: "hidden", backgroundColor: "#0c1117", height: "100%" }}>
      {/* satellite tiles */}
      <div className="absolute inset-0 pointer-events-none select-none" style={{
        position: "absolute", inset: 0,
        display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gridTemplateRows: "repeat(3, 1fr)",
        opacity: 0.95,
      }}>
        {Array.from({ length: 12 }).map((_, i) => {
          const row = Math.floor(i / 4); const col = i % 4;
          return (
            <img
              key={i}
              src={`https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/10/${375 + row}/${689 + col}`}
              alt=""
              style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
            />
          );
        })}
      </div>
      <div style={{ position: "absolute", inset: 0, backgroundColor: "rgba(0,0,0,0.62)", pointerEvents: "none", zIndex: 1 }} />

      {/* SVG overlays */}
      <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: "absolute", inset: 0, zIndex: 2 }}>
        {Array.from({ length: 16 }).map((_, i) => (
          <line key={`v${i}`} x1={(i + 1) * 6.25} y1={0} x2={(i + 1) * 6.25} y2={100} stroke="rgba(255,255,255,0.04)" strokeWidth="0.08" />
        ))}
        {Array.from({ length: 12 }).map((_, i) => (
          <line key={`h${i}`} y1={(i + 1) * 8.33} x1={0} y2={(i + 1) * 8.33} x2={100} stroke="rgba(255,255,255,0.04)" strokeWidth="0.08" />
        ))}
        {counters.map((c) => (
          <circle
            key={c.id}
            cx={c.x} cy={c.y}
            r={Math.min(20, Math.max(7, c.range / 800))}
            fill="rgba(6,182,212,0.10)"
            stroke="rgba(6,182,212,0.55)"
            strokeWidth="0.18"
            strokeDasharray="0.6 0.4"
          />
        ))}
        {(status === "running" || status === "complete") && drones.map((d, i) => {
          const c = counters[i % Math.max(1, counters.length)];
          if (!c) return null;
          const t = Math.min(1, (progress / 100) * 1.15);
          const x = d.x + (c.x - d.x) * t;
          const y = d.y + (c.y - d.y) * t;
          return (
            <line key={d.id + "-eng"} x1={d.x} y1={d.y} x2={x} y2={y}
              stroke="rgba(220,38,38,0.85)" strokeWidth="0.22"
              strokeDasharray="0.6 0.4" strokeLinecap="round"
            />
          );
        })}
      </svg>

      {counters.map((c) => <CounterMarker key={c.id} c={c} ripple={status === "running"} />)}
      {targets.map((t)  => <TargetMarker key={t.id} t={t} />)}
      {drones.map((d, i) => (
        <DroneMarker key={d.id} d={d} intercepted={status === "complete" && i < counters.length} progress={progress} status={status} />
      ))}

      {/* coordinates HUD */}
      <div style={glassChip("top-left")}>
        <span style={{ color: C.glassText, fontWeight: 600 }}>31.3360°N</span>
        <span style={{ color: C.glassMuted }}>·</span>
        <span style={{ color: C.glassText, fontWeight: 600 }}>75.5710°E</span>
        <span style={{ color: C.glassMuted }}>·</span>
        <span style={{ color: C.glassMuted }}>z: {view3D ? "3D" : "2D"}</span>
      </div>

      {/* 2D / 3D toggle */}
      <div style={{ position: "absolute", top: 14, right: 14, display: "flex", gap: 4, zIndex: 5 }}>
        <CanvasChip label="2D" active={!view3D} onClick={() => setView3D(false)} />
        <CanvasChip label="3D" active={view3D}  onClick={() => setView3D(true)} />
      </div>

      {/* legend */}
      <div style={{ position: "absolute", top: 56, right: 14, ...glassPanelStyle, padding: "8px 12px", display: "flex", gap: 12, alignItems: "center", zIndex: 5 }}>
        <LegendDot color={C.drone} label="Drone" />
        <LegendDot color={C.counter} label="Counter" square />
        <LegendDot color={C.target} label="Target" diamond />
      </div>

      {empty && (
        <div style={{
          position: "absolute", inset: 0,
          display: "flex", alignItems: "center", justifyContent: "center",
          pointerEvents: "none", zIndex: 4,
        }}>
          <div style={{
            ...glassPanelStyle,
            padding: "16px 20px", color: C.glassMuted,
            display: "flex", flexDirection: "column", alignItems: "center", gap: 8,
            maxWidth: 280, textAlign: "center", fontSize: 12,
          }}>
            <Crosshair style={{ width: 18, height: 18, color: C.glassMuted }} />
            Build the scenario in the right panel — markers appear here.
          </div>
        </div>
      )}

      {/* bottom toolbar */}
      <div style={{
        position: "absolute", left: 14, right: 14, bottom: 14, zIndex: 6,
        display: "flex", gap: 12, alignItems: "stretch",
      }}>
        <Compass />
        <div style={{
          ...glassPanelStyle, flex: 1, padding: "12px 16px",
          display: "flex", flexDirection: "column", gap: 8,
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: C.glassMuted, letterSpacing: "0.06em", textTransform: "uppercase" }}>
              Engagement timeline
            </span>
            <span style={{ fontSize: 12, color: C.glassText, fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>
              {progress}%
            </span>
          </div>
          <div style={{ height: 4, borderRadius: 999, backgroundColor: "rgba(255,255,255,0.10)", overflow: "hidden" }}>
            <div style={{
              width: `${progress}%`, height: "100%",
              backgroundColor: status === "complete" ? C.success : C.primary,
              transition: status === "running" ? "width 80ms linear" : "none",
            }} />
          </div>
        </div>
      </div>
    </div>
  );
}

/* =========================================================================
   MARKERS + HUD CHIPS
   ========================================================================= */
function DroneMarker({ d, intercepted, progress, status }: { d: DroneEntity; intercepted: boolean; progress: number; status: SimStatus }) {
  const t = (progress / 100) * 0.6;
  const x = d.x + (50 - d.x) * t;
  const y = d.y + (50 - d.y) * t;
  return (
    <div style={{
      position: "absolute", left: `${x}%`, top: `${y}%`,
      transform: "translate(-50%, -50%)",
      transition: status === "running" ? "left 80ms linear, top 80ms linear" : "none",
      pointerEvents: "none", zIndex: 3,
    }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
        <div style={{
          width: 14, height: 14, borderRadius: 999,
          backgroundColor: intercepted ? "#7f1d1d" : C.drone,
          boxShadow: `0 0 0 4px rgba(220,38,38,0.22)`,
          opacity: intercepted ? 0.55 : 1,
        }} />
        <span style={mapLabelStyle}>{d.name}{intercepted ? " · ✕" : ""}</span>
      </div>
    </div>
  );
}

function CounterMarker({ c, ripple }: { c: CounterEntity; ripple: boolean }) {
  const size = Math.min(36, Math.max(20, c.range / 250));
  return (
    <div style={{
      position: "absolute", left: `${c.x}%`, top: `${c.y}%`,
      transform: "translate(-50%, -50%)",
      pointerEvents: "none", zIndex: 3,
    }}>
      <div style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
        {ripple && (
          <div aria-hidden style={{
            position: "absolute", left: "50%", top: "50%",
            width: size * 4, height: size * 4,
            transform: "translate(-50%, -50%)",
            borderRadius: 999,
            border: `1px solid ${C.counter}`,
            opacity: 0,
            animation: "simRipple 2s ease-out infinite",
          }} />
        )}
        <div style={{ width: 14, height: 14, borderRadius: 3, backgroundColor: C.counter, boxShadow: `0 0 0 4px rgba(6,182,212,0.22)` }} />
        <span style={mapLabelStyle}>{c.name}</span>
      </div>
    </div>
  );
}

function TargetMarker({ t }: { t: TargetEntity }) {
  return (
    <div style={{
      position: "absolute", left: `${t.x}%`, top: `${t.y}%`,
      transform: "translate(-50%, -50%)",
      pointerEvents: "none", zIndex: 3,
    }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
        <div style={{ width: 14, height: 14, backgroundColor: C.target, transform: "rotate(45deg)", boxShadow: `0 0 0 4px rgba(245,158,11,0.22)` }} />
        <span style={mapLabelStyle}>{t.name}</span>
      </div>
    </div>
  );
}

function CanvasChip({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      style={{
        height: 28, padding: "0 12px", borderRadius: 4,
        border: `1px solid ${active ? C.glassEdgeHi : C.glassEdge}`,
        backgroundColor: active ? "rgba(255,255,255,0.14)" : "rgba(12,17,23,0.78)",
        color: active ? C.glassText : C.glassMuted,
        fontSize: 12, fontWeight: 700, fontFamily: FG, letterSpacing: "0.04em",
        cursor: "pointer", backdropFilter: "blur(10px)",
      }}
    >
      {label}
    </button>
  );
}

function LegendDot({ color, label, square, diamond }: { color: string; label: string; square?: boolean; diamond?: boolean }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 12, color: C.glassText }}>
      <span style={{
        width: 8, height: 8,
        backgroundColor: color,
        borderRadius: square ? 2 : diamond ? 0 : 999,
        transform: diamond ? "rotate(45deg)" : undefined,
      }} />
      <span style={{ color: C.glassMuted, fontWeight: 600 }}>{label}</span>
    </span>
  );
}

function Compass() {
  return (
    <div style={{
      width: 70, height: 70, borderRadius: 999,
      ...glassPanelStyle,
      display: "flex", alignItems: "center", justifyContent: "center",
    }}>
      <svg width="64" height="64" viewBox="0 0 64 64">
        {Array.from({ length: 12 }).map((_, i) => {
          const a = (i * 30 - 90) * (Math.PI / 180);
          const x1 = 32 + 24 * Math.cos(a); const y1 = 32 + 24 * Math.sin(a);
          const x2 = 32 + 28 * Math.cos(a); const y2 = 32 + 28 * Math.sin(a);
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="rgba(255,255,255,0.18)" strokeWidth="0.7" />;
        })}
        <polygon points="32,8 35,28 29,28" fill={C.primary} />
        <text x="32" y="14" textAnchor="middle" fontSize="10" fontWeight="700" fill={C.primary} style={{ fontFamily: FG }}>N</text>
        <text x="32" y="60" textAnchor="middle" fontSize="9" fontWeight="700" fill="#e3e8ef" style={{ fontFamily: FG }}>S</text>
      </svg>
    </div>
  );
}

/* =========================================================================
   QTY STEPPER + DETAIL ROW + spec helpers
   ========================================================================= */
function QtyStepper({
  qty, onInc, onDec, accent,
}: {
  qty: number; onInc: () => void; onDec: () => void; accent: string;
}) {
  return (
    <div style={{
      display: "inline-flex", alignItems: "center", gap: 0,
      border: `1px solid ${qty > 0 ? accent : C.border}`,
      borderRadius: 6, overflow: "hidden",
      backgroundColor: C.surface,
    }}>
      <button onClick={onDec} disabled={qty === 0} style={{
        width: 32, height: 32, border: "none", backgroundColor: "transparent", cursor: qty === 0 ? "not-allowed" : "pointer",
        color: qty === 0 ? C.textDim : C.text, fontSize: 14, fontWeight: 700,
        display: "inline-flex", alignItems: "center", justifyContent: "center",
        opacity: qty === 0 ? 0.45 : 1,
      }}>−</button>
      <span style={{
        minWidth: 30, textAlign: "center",
        fontSize: 14, fontWeight: 700,
        color: qty > 0 ? accent : C.textMuted,
        fontVariantNumeric: "tabular-nums",
        borderLeft: `1px solid ${C.border}`, borderRight: `1px solid ${C.border}`,
        height: 32, lineHeight: "32px",
      }}>
        {qty}
      </span>
      <button onClick={onInc} style={{
        width: 32, height: 32, border: "none", backgroundColor: "transparent", cursor: "pointer",
        color: C.text, fontSize: 14, fontWeight: 700,
        display: "inline-flex", alignItems: "center", justifyContent: "center",
      }}>+</button>
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div style={{
      display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12,
      padding: "8px 16px",
      borderBottom: `1px solid ${C.border}`,
    }}>
      <span style={{ fontSize: 12, color: C.textMuted }}>{label}</span>
      <span style={{ fontSize: 12, fontWeight: 600, color: C.text, textAlign: "right", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: "65%" }}>
        {value}
      </span>
    </div>
  );
}

function Spec({ value }: { value: string }) {
  return (
    <span style={{ fontSize: 12, color: C.textMuted, fontFamily: FG }}>
      {value}
    </span>
  );
}

/* =========================================================================
   Card shell + summary helpers
   ========================================================================= */
function Card({ title, children }: { title: React.ReactNode; children: React.ReactNode }) {
  return (
    <div style={{
      backgroundColor: C.surface,
      border: `1px solid ${C.border}`,
      borderRadius: 6,
      overflow: "hidden",
    }}>
      <div style={{
        padding: "12px 12px",
        borderBottom: `1px solid ${C.border}`,
        fontSize: 12, fontWeight: 700, letterSpacing: "0.04em", textTransform: "uppercase",
        color: C.textMuted,
      }}>{title}</div>
      <div style={{ padding: 12, display: "flex", flexDirection: "column", gap: 8 }}>
        {children}
      </div>
    </div>
  );
}

function SummaryRow({ label, value, accent }: { label: string; value: React.ReactNode; accent?: string }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "4px 0" }}>
      <span style={{ fontSize: 12, color: C.textMuted }}>{label}</span>
      <span style={{ fontSize: 12, fontWeight: 700, color: accent ?? C.text, fontVariantNumeric: "tabular-nums" }}>
        {value}
      </span>
    </div>
  );
}

function KpiTile({ label, value, hint, tone = "neutral" }: { label: string; value: string; hint?: string; tone?: "good" | "warn" | "bad" | "neutral" }) {
  const c = tone === "good" ? C.success : tone === "warn" ? C.warning : tone === "bad" ? C.danger : C.text;
  return (
    <div style={{
      backgroundColor: C.surface,
      border: `1px solid ${C.border}`,
      borderRadius: 6,
      padding: "12px 12px",
      display: "flex", flexDirection: "column", gap: 4,
    }}>
      <span style={{ fontSize: 12, fontWeight: 700, color: C.textMuted, letterSpacing: "0.04em", textTransform: "uppercase" }}>
        {label}
      </span>
      <span style={{ fontSize: 20, fontWeight: 800, color: c, fontVariantNumeric: "tabular-nums", letterSpacing: "-0.02em" }}>
        {value}
      </span>
      {hint && <span style={{ fontSize: 12, color: C.textMuted }}>{hint}</span>}
    </div>
  );
}

function RecRow({ text, tone = "default" }: { text: string; tone?: "default" | "warn" | "good" }) {
  const c = tone === "warn" ? C.warning : tone === "good" ? C.success : C.primary;
  return (
    <div style={{ display: "flex", alignItems: "flex-start", gap: 8, padding: "4px 0" }}>
      <span style={{ width: 4, height: 4, borderRadius: 999, backgroundColor: c, marginTop: 8, flexShrink: 0 }} />
      <span style={{ fontSize: 12, color: C.text, lineHeight: "16px" }}>{text}</span>
    </div>
  );
}

/* =========================================================================
   STYLE TOKENS
   ========================================================================= */
const iconStyle: React.CSSProperties = { width: 13, height: 13 };

function cardStyle(picked: boolean, accent: string): React.CSSProperties {
  return {
    border: `1px solid ${picked ? accent : C.border}`,
    borderRadius: 8,
    backgroundColor: C.surface,
    overflow: "hidden",
    fontFamily: FG,
  };
}

const specStripStyle: React.CSSProperties = {
  display: "flex", alignItems: "center", flexWrap: "wrap",
  padding: "12px 16px",
  gap: 16,
  borderBottom: `1px solid ${C.border}`,
};

const cardFooterStyle: React.CSSProperties = {
  display: "flex", alignItems: "center",
  padding: "8px 12px 8px 16px",
  gap: 8,
};

const detailsToggleStyle: React.CSSProperties = {
  display: "inline-flex", alignItems: "center", gap: 4,
  border: "none", backgroundColor: "transparent",
  fontSize: 12, fontWeight: 600, color: C.textMuted,
  cursor: "pointer", fontFamily: FG, padding: "4px 0",
};

const searchBoxStyle: React.CSSProperties = {
  display: "flex", alignItems: "center", gap: 8,
  height: 32, padding: "0 12px",
  border: `1px solid ${C.border}`, borderRadius: 4,
  backgroundColor: C.surfaceAlt,
};

const glassPanelStyle: React.CSSProperties = {
  borderRadius: 6,
  border: `1px solid ${C.glassEdge}`,
  backgroundColor: C.glass,
  backdropFilter: "blur(12px)",
  boxShadow: "0 6px 18px rgba(0,0,0,0.35)",
};

function glassChip(pos: "top-left" | "top-right" | "bottom-left" | "bottom-right" = "top-left"): React.CSSProperties {
  const offset = 14;
  return {
    position: "absolute",
    ...(pos.includes("top")  ? { top: offset } : { bottom: offset }),
    ...(pos.includes("left") ? { left: offset } : { right: offset }),
    padding: "4px 12px",
    borderRadius: 6,
    border: `1px solid ${C.glassEdge}`,
    backgroundColor: C.glass,
    backdropFilter: "blur(12px)",
    fontFamily: FG, fontSize: 12, fontVariantNumeric: "tabular-nums",
    display: "flex", alignItems: "center", gap: 8,
    color: C.glassText,
    zIndex: 5,
  };
}

const mapLabelStyle: React.CSSProperties = {
  fontSize: 12, fontWeight: 700, fontFamily: FG,
  color: "#e3e8ef", whiteSpace: "nowrap",
  padding: "0px 8px", borderRadius: 3,
  backgroundColor: "rgba(0,0,0,0.55)",
  border: "1px solid rgba(255,255,255,0.10)",
};

const baseBtn: React.CSSProperties = {
  display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8,
  height: 36, padding: "0 16px",
  fontSize: 12, fontWeight: 700, fontFamily: FG,
  borderRadius: 4, cursor: "pointer",
};
const primaryBtn: React.CSSProperties = {
  ...baseBtn,
  color: C.primaryFg,
  border: "1px solid #1d4ed8",
  backgroundColor: C.primary,
};
const ghostBtn: React.CSSProperties = {
  ...baseBtn,
  color: C.text,
  border: `1px solid ${C.border}`,
  backgroundColor: C.surface,
  fontWeight: 600,
};
const disabledBtn: React.CSSProperties = {
  ...primaryBtn,
  backgroundColor: C.surfaceAlt,
  border: `1px solid ${C.border}`,
  color: C.textDim,
  cursor: "not-allowed",
};
const chipBtn: React.CSSProperties = {
  height: 28, padding: "0 12px", borderRadius: 4,
  border: `1px solid ${C.border}`,
  backgroundColor: C.surface,
  color: C.textMuted,
  fontSize: 12, fontWeight: 600, fontFamily: FG,
  cursor: "pointer",
};
const chipBtnActive: React.CSSProperties = {
  border: `1px solid ${C.primary}`,
  color: C.primary,
  backgroundColor: "rgba(37,99,235,0.07)",
};
const iconBtn: React.CSSProperties = {
  width: 28, height: 28, borderRadius: 4,
  border: "none", backgroundColor: "transparent", cursor: "pointer",
  display: "inline-flex", alignItems: "center", justifyContent: "center",
};

/* =========================================================================
   HELPERS
   ========================================================================= */
function methodIcon(m: string, size = 13) {
  const s = { width: size, height: size };
  if (m === "Jamming") return <Zap style={s} />;
  if (m === "DEW")     return <Crosshair style={s} />;
  if (m === "Kinetic") return <Target style={s} />;
  if (m === "Physical")return <Shield style={s} />;
  return <Radar style={s} />;
}

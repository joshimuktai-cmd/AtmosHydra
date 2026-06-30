import React, { useState } from "react";
import {
  AlertTriangle, Bell, Crosshair, CheckCircle2, XCircle, X,
} from "lucide-react";

const FG = "'Figtree', sans-serif";

/* ── Shared data ── */
const T0 = new Date("2026-06-24T08:00:00Z").getTime();
type Sev = "High" | "Medium" | "Low";
type EvType = "Threat Detected" | "Warning Triggered" | "Task Dispatched" | "Threat Neutralized" | "Threat Escaped";
interface Ev { id: string; type: EvType; ts: number; sev: Sev; entity: string; summary: string; zone: string }
const EVENTS: Ev[] = [
  { id: "EV-201", type: "Threat Detected",    ts: T0 + 3*60e3,  sev: "High",   entity: "TH-104", summary: "TH-104 detected in Sector East — probable hostile drone",        zone: "Sector East" },
  { id: "EV-202", type: "Threat Detected",    ts: T0 + 7*60e3,  sev: "Medium", entity: "TH-121", summary: "TH-121 detected near Sector North — slow-moving rotary",        zone: "Sector North" },
  { id: "EV-203", type: "Warning Triggered",  ts: T0 + 10*60e3, sev: "High",   entity: "WR-011", summary: "Abort window threshold reached for M-402",                      zone: "Sector East" },
  { id: "EV-204", type: "Task Dispatched",    ts: T0 + 12*60e3, sev: "Medium", entity: "TK-221", summary: "TK-221 dispatched to DroneGun-02 for RF disruption of TH-104",  zone: "Zone Alpha" },
  { id: "EV-205", type: "Warning Triggered",  ts: T0 + 18*60e3, sev: "Medium", entity: "WR-014", summary: "EO/IR-03 operating below threshold — 42% confidence",           zone: "Sector West" },
  { id: "EV-206", type: "Threat Detected",    ts: T0 + 22*60e3, sev: "High",   entity: "TH-138", summary: "TH-138 fast-mover inbound from border crossing",               zone: "Sector South" },
  { id: "EV-207", type: "Task Dispatched",    ts: T0 + 26*60e3, sev: "Medium", entity: "TK-244", summary: "TK-244 dispatched to SkyWall-01 for kinetic intercept of TH-121", zone: "Sector North" },
  { id: "EV-208", type: "Task Dispatched",    ts: T0 + 30*60e3, sev: "High",   entity: "TK-250", summary: "TK-250 dispatched to AUDS-02 for engagement of TH-138",         zone: "Sector South" },
  { id: "EV-209", type: "Threat Neutralized", ts: T0 + 35*60e3, sev: "High",   entity: "TH-104", summary: "TH-104 neutralized after RF engagement in Sector East",         zone: "Sector East" },
  { id: "EV-210", type: "Threat Escaped",     ts: T0 + 39*60e3, sev: "High",   entity: "TH-121", summary: "TH-121 exited engagement zone before intercept completion",     zone: "Sector North" },
  { id: "EV-211", type: "Threat Neutralized", ts: T0 + 44*60e3, sev: "High",   entity: "TH-138", summary: "TH-138 neutralized via kinetic intercept in Sector South",      zone: "Sector South" },
  { id: "EV-212", type: "Warning Triggered",  ts: T0 + 48*60e3, sev: "Low",    entity: "WR-019", summary: "Friendly UAS approaching restricted airspace boundary",         zone: "Zone Charlie" },
  { id: "EV-213", type: "Threat Detected",    ts: T0 + 53*60e3, sev: "Medium", entity: "TH-155", summary: "TH-155 classified as probable surveillance UAS",                zone: "Sector East" },
];

const CFG: Record<EvType, { color: string; icon: React.ComponentType<any>; shape: string }> = {
  "Threat Detected":    { color: "#F59E0B", icon: AlertTriangle, shape: "circle" },
  "Warning Triggered":  { color: "#F97316", icon: Bell, shape: "tri" },
  "Task Dispatched":    { color: "#06AED4", icon: Crosshair, shape: "square" },
  "Threat Neutralized": { color: "#22C55E", icon: CheckCircle2, shape: "ring" },
  "Threat Escaped":     { color: "#EF4444", icon: XCircle, shape: "diamond" },
};
const SEV_COL: Record<Sev, string> = { High: "#EF4444", Medium: "#F59E0B", Low: "#667085" };

function fmtTime(ts: number) {
  const d = new Date(ts);
  return `${String(d.getUTCHours()).padStart(2, "0")}:${String(d.getUTCMinutes()).padStart(2, "0")}`;
}
function timeAgo(ts: number) {
  const m = Math.floor((T0 + 60*60e3 - ts) / 60e3);
  if (m < 1) return "Just now";
  return `${m}m ago`;
}

type Filter = "All" | "Threats" | "Warnings" | "Tasks" | "Outcomes";
const FILTERS: Filter[] = ["All", "Threats", "Warnings", "Tasks", "Outcomes"];
const FMAP: Record<Filter, EvType[] | null> = {
  All: null, Threats: ["Threat Detected"], Warnings: ["Warning Triggered"],
  Tasks: ["Task Dispatched"], Outcomes: ["Threat Neutralized", "Threat Escaped"],
};

/* ── Node shape for option 1 ── */
function NodeShape({ shape, color, size }: { shape: string; color: string; size: number }) {
  switch (shape) {
    case "circle": return <span style={{ width: size, height: size, borderRadius: "50%", background: color, display: "block" }} />;
    case "tri": return <svg width={size} height={size} viewBox="0 0 12 12"><path d="M6 1L11 11H1Z" fill={color} /></svg>;
    case "square": return <span style={{ width: size, height: size, borderRadius: 2, background: color, display: "block" }} />;
    case "ring": return <span style={{ width: size, height: size, borderRadius: "50%", border: `2.5px solid ${color}`, display: "block", boxSizing: "border-box" }} />;
    case "diamond": return <svg width={size} height={size} viewBox="0 0 12 12"><path d="M6 0L12 6L6 12L0 6Z" fill={color} /></svg>;
    default: return <span style={{ width: size, height: size, borderRadius: "50%", background: color, display: "block" }} />;
  }
}

/* ================================================================
   OPTION 1 — Horizontal Rail
   ================================================================ */
function HorizontalRailTimeline() {
  const [filter, setFilter] = useState<Filter>("All");
  const [selected, setSelected] = useState<string | null>(null);
  const endMs = T0 + 60*60e3;
  const rangeMs = 60*60e3;
  const startMs = endMs - rangeMs;

  const filtered = EVENTS.filter((ev) => {
    if (ev.ts < startMs || ev.ts > endMs) return false;
    const allowed = FMAP[filter];
    return !allowed || allowed.includes(ev.type);
  });
  const pct = (ts: number) => ((ts - startMs) / rangeMs) * 100;
  const ticks: number[] = [];
  let t = startMs; while (t <= endMs) { ticks.push(t); t += 10*60e3; }
  const sel = selected ? filtered.find((e) => e.id === selected) : null;

  return (
    <div style={{ fontFamily: FG, backgroundColor: "var(--card)", borderRadius: 8, border: "1px solid var(--border)", overflow: "hidden" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 16px", borderBottom: "1px solid var(--border)", flexWrap: "wrap" }}>
        <span style={{ fontSize: 13, fontWeight: 700 }}>Live Ops Timeline</span>
        <span style={{ width: 1, height: 14, background: "var(--border)" }} />
        {FILTERS.map((f) => {
          const on = filter === f;
          return <button key={f} onClick={() => setFilter(f)} style={{
            padding: "4px 10px", borderRadius: 4, fontSize: 11, fontWeight: 600, fontFamily: FG, cursor: "pointer",
            border: on ? "1px solid #101828" : "1px solid var(--border)",
            background: on ? "#101828" : "transparent", color: on ? "#fff" : "var(--muted-foreground)",
          }}>{f}</button>;
        })}
      </div>
      <div style={{ position: "relative", padding: "32px 24px 20px", minHeight: 72 }}>
        <div style={{ position: "absolute", left: 24, right: 24, top: "50%", height: 2, borderRadius: 1, background: "var(--border)" }} />
        {ticks.map((tk) => {
          const x = pct(tk);
          return <React.Fragment key={tk}>
            <div style={{ position: "absolute", left: `${x}%`, top: "calc(50% - 4px)", width: 1, height: 8, background: "var(--border)" }} />
            <div style={{ position: "absolute", left: `${x}%`, bottom: 4, transform: "translateX(-50%)", fontSize: 9, fontWeight: 600, color: "var(--muted-foreground)", fontVariantNumeric: "tabular-nums" }}>{fmtTime(tk)}</div>
          </React.Fragment>;
        })}
        {filtered.map((ev) => {
          const x = pct(ev.ts);
          const cfg = CFG[ev.type];
          const isSel = ev.id === selected;
          return <div key={ev.id} onClick={() => setSelected(ev.id === selected ? null : ev.id)} title={`${fmtTime(ev.ts)} · ${ev.type} · ${ev.entity}`}
            style={{
              position: "absolute", left: `${x}%`, top: "50%",
              transform: `translate(-50%, -50%) ${isSel ? "scale(1.35)" : "scale(1)"}`,
              zIndex: isSel ? 10 : 2, cursor: "pointer", transition: "transform 150ms ease",
              filter: isSel ? `drop-shadow(0 0 6px ${cfg.color}80)` : "none",
            }}><NodeShape shape={cfg.shape} color={cfg.color} size={isSel ? 16 : 12} /></div>;
        })}
      </div>
      {sel && (
        <div style={{ margin: "0 16px 8px", background: "#F9FAFB", border: `1px solid ${CFG[sel.type].color}40`, borderRadius: 8, overflow: "hidden" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 12px", borderBottom: "1px solid var(--border)" }}>
            <NodeShape shape={CFG[sel.type].shape} color={CFG[sel.type].color} size={10} />
            <span style={{ fontSize: 12, fontWeight: 700, color: CFG[sel.type].color }}>{sel.type}</span>
            <span style={{ fontSize: 10, fontWeight: 700, padding: "2px 8px", borderRadius: 4, background: `${SEV_COL[sel.sev]}20`, color: SEV_COL[sel.sev], border: `1px solid ${SEV_COL[sel.sev]}40` }}>{sel.sev}</span>
            <div style={{ flex: 1 }} />
            <span style={{ fontSize: 11, fontWeight: 600, color: "var(--muted-foreground)", fontVariantNumeric: "tabular-nums" }}>{fmtTime(sel.ts)}</span>
            <button onClick={(e) => { e.stopPropagation(); setSelected(null); }} style={{ width: 22, height: 22, borderRadius: 4, border: "none", background: "#F2F4F7", color: "#667085", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", padding: 0 }}><X size={11} /></button>
          </div>
          <div style={{ padding: "10px 12px" }}>
            <span style={{ fontSize: 13, fontWeight: 700, color: "#101828" }}>{sel.entity}</span>
            <span style={{ fontSize: 10, fontWeight: 600, color: "#98A2B3", padding: "2px 8px", borderRadius: 4, background: "#F2F4F7", marginLeft: 10 }}>{sel.zone}</span>
            <div style={{ fontSize: 12, fontWeight: 500, color: "#475467", lineHeight: 1.4, marginTop: 6 }}>{sel.summary}</div>
          </div>
        </div>
      )}
      <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap", padding: "8px 16px 10px", borderTop: "1px solid var(--border)" }}>
        {(Object.entries(CFG) as [EvType, typeof CFG[EvType]][]).map(([type, cfg]) => (
          <div key={type} style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <NodeShape shape={cfg.shape} color={cfg.color} size={10} />
            <span style={{ fontSize: 10, fontWeight: 600, color: "var(--muted-foreground)" }}>{type}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ================================================================
   OPTION 2 — Ribbon + KPIs
   ================================================================ */
const THREATS = [
  { id: "TH-104", start: 5, phases: [{ p: "Detected", w: 3 }, { p: "Tasked", w: 2 }, { p: "Engaging", w: 2 }, { p: "Neutralized", w: 1 }], outcome: "Neutralized" },
  { id: "TH-121", start: 11.6, phases: [{ p: "Detected", w: 3 }, { p: "Tasked", w: 2 }, { p: "Engaging", w: 2 }, { p: "Escaped", w: 1 }], outcome: "Escaped" },
  { id: "TH-138", start: 36.6, phases: [{ p: "Detected", w: 2 }, { p: "Tasked", w: 2 }, { p: "Engaging", w: 2 }, { p: "Neutralized", w: 1 }], outcome: "Neutralized" },
  { id: "TH-155", start: 88.3, phases: [{ p: "Detected", w: 10 }], outcome: "Active" },
];
const PHASE_COL: Record<string, string> = { Detected: "#F59E0B", Tasked: "#06AED4", Engaging: "#8B5CF6", Neutralized: "#22C55E", Escaped: "#EF4444" };

function RibbonTimeline() {
  return (
    <div style={{ fontFamily: FG, backgroundColor: "var(--card)", borderRadius: 8, border: "1px solid var(--border)", overflow: "hidden" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 16px", borderBottom: "1px solid var(--border)", flexWrap: "wrap" }}>
        <span style={{ fontSize: 13, fontWeight: 700 }}>Live Ops Timeline</span>
        <span style={{ width: 1, height: 14, background: "var(--border)" }} />
        <span style={{ fontSize: 10, fontWeight: 600, padding: "3px 8px", borderRadius: 4, background: "#FEF3C7", color: "#92400E" }}>4 Active</span>
        <span style={{ fontSize: 10, fontWeight: 600, padding: "3px 8px", borderRadius: 4, background: "#DCFCE7", color: "#166534" }}>2 Neutralized</span>
        <span style={{ fontSize: 10, fontWeight: 600, padding: "3px 8px", borderRadius: 4, background: "#FEE2E2", color: "#991B1B" }}>1 Escaped</span>
        <span style={{ fontSize: 10, fontWeight: 600, padding: "3px 8px", borderRadius: 4, background: "#CFFAFE", color: "#155E75" }}>3 Tasks</span>
        <span style={{ fontSize: 10, fontWeight: 500, padding: "3px 8px", borderRadius: 4, background: "var(--secondary)", color: "var(--muted-foreground)" }}>Avg clear: 18m</span>
      </div>
      <div style={{ padding: "12px 24px 8px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 9, color: "var(--muted-foreground)", marginBottom: 8, fontVariantNumeric: "tabular-nums" }}>
          <span>08:00</span><span>08:10</span><span>08:20</span><span>08:30</span><span>08:40</span><span>08:50</span><span>09:00</span>
        </div>
        {THREATS.map((th) => {
          const totalW = th.phases.reduce((s, p) => s + p.w, 0);
          const widthPct = totalW * 5;
          return (
            <div key={th.id} style={{ position: "relative", height: 16, marginBottom: 4 }}>
              <span style={{ position: "absolute", left: 0, top: 2, fontSize: 9, fontWeight: 600, color: "var(--muted-foreground)" }}>{th.id}</span>
              <div style={{ position: "absolute", left: `${th.start}%`, width: `${widthPct}%`, height: 12, borderRadius: 2, display: "flex", overflow: "hidden", top: 2 }}>
                {th.phases.map((p, i) => (
                  <div key={i} style={{ flex: p.w, background: PHASE_COL[p.p] }} title={p.p} />
                ))}
              </div>
              {th.outcome === "Neutralized" && (
                <div style={{ position: "absolute", left: `${th.start + widthPct}%`, top: 3, width: 10, height: 10, borderRadius: "50%", border: "2.5px solid #22C55E", boxSizing: "border-box", marginLeft: 2 }} />
              )}
              {th.outcome === "Escaped" && (
                <div style={{ position: "absolute", left: `${th.start + widthPct}%`, top: 4, width: 8, height: 8, transform: "rotate(45deg)", background: "#EF4444", marginLeft: 2 }} />
              )}
            </div>
          );
        })}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap", padding: "8px 16px 10px", borderTop: "1px solid var(--border)" }}>
        {Object.entries(PHASE_COL).map(([p, c]) => (
          <div key={p} style={{ display: "flex", alignItems: "center", gap: 5 }}>
            <span style={{ width: 10, height: 10, borderRadius: p === "Neutralized" ? "50%" : p === "Escaped" ? 0 : 2, background: p === "Neutralized" ? "transparent" : c, border: p === "Neutralized" ? `2.5px solid ${c}` : "none", boxSizing: "border-box", display: "block", transform: p === "Escaped" ? "rotate(45deg) scale(0.8)" : "none" }} />
            <span style={{ fontSize: 10, fontWeight: 600, color: "var(--muted-foreground)" }}>{p}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ================================================================
   OPTION 3 — Vertical Feed
   ================================================================ */
function VerticalFeedTimeline() {
  const [filter, setFilter] = useState<Filter>("All");
  const [expanded, setExpanded] = useState<string | null>(null);
  const sorted = [...EVENTS].sort((a, b) => b.ts - a.ts);
  const filtered = sorted.filter((ev) => { const a = FMAP[filter]; return !a || a.includes(ev.type); });
  const countFor = (f: Filter) => { const a = FMAP[f]; return a ? sorted.filter((e) => a.includes(e.type)).length : sorted.length; };

  return (
    <div style={{ fontFamily: FG, backgroundColor: "var(--card)", borderRadius: 8, border: "1px solid var(--border)", overflow: "hidden", display: "flex", flexDirection: "column", maxHeight: 520 }}>
      <div style={{ padding: "12px 16px", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ fontSize: 13, fontWeight: 700 }}>Timeline</span>
        <span style={{ fontSize: 11, color: "var(--muted-foreground)" }}>Live ops feed</span>
      </div>
      <div style={{ display: "flex", gap: 6, padding: "10px 16px", borderBottom: "1px solid var(--border)", flexWrap: "wrap" }}>
        {FILTERS.map((f) => {
          const on = filter === f;
          return <button key={f} onClick={() => setFilter(f)} style={{
            display: "inline-flex", alignItems: "center", gap: 5, padding: "4px 10px", borderRadius: 4,
            border: on ? "1px solid #101828" : "1px solid var(--border)",
            backgroundColor: on ? "#101828" : "var(--card)", color: on ? "#fff" : "var(--foreground)",
            fontSize: 11, fontWeight: 600, fontFamily: FG, cursor: "pointer",
          }}>{f} <span style={{ fontSize: 10, fontWeight: 700, opacity: on ? 0.6 : 0.5 }}>{countFor(f)}</span></button>;
        })}
      </div>
      <div style={{ display: "flex", gap: 6, padding: "8px 16px", borderBottom: "1px solid var(--border)", flexWrap: "wrap" }}>
        {[
          { label: "Active", count: sorted.filter((e) => e.type === "Threat Detected").length, bg: "#FEF3C7", color: "#92400E" },
          { label: "Neutralized", count: sorted.filter((e) => e.type === "Threat Neutralized").length, bg: "#DCFCE7", color: "#166534" },
          { label: "Escaped", count: sorted.filter((e) => e.type === "Threat Escaped").length, bg: "#FEE2E2", color: "#991B1B" },
          { label: "Tasks", count: sorted.filter((e) => e.type === "Task Dispatched").length, bg: "#CFFAFE", color: "#155E75" },
        ].map((k) => <span key={k.label} style={{ fontSize: 10, fontWeight: 600, padding: "3px 8px", borderRadius: 4, backgroundColor: k.bg, color: k.color }}>{k.count} {k.label}</span>)}
      </div>
      <div style={{ flex: 1, overflowY: "auto", padding: "12px 16px" }}>
        {filtered.map((ev, i) => {
          const cfg = CFG[ev.type];
          const Icon = cfg.icon;
          const isLast = i === filtered.length - 1;
          const isExp = expanded === ev.id;
          const sevCol = SEV_COL[ev.sev];
          return (
            <div key={ev.id} style={{ display: "flex", gap: 12 }}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 24, flexShrink: 0 }}>
                <div style={{ width: 24, height: 24, borderRadius: 4, flexShrink: 0, backgroundColor: `${cfg.color}18`, border: `1px solid ${cfg.color}30`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Icon style={{ width: 12, height: 12, color: cfg.color }} />
                </div>
                {!isLast && <div style={{ flex: 1, width: 2, minHeight: 12, backgroundColor: "var(--border)" }} />}
              </div>
              <div style={{ flex: 1, minWidth: 0, paddingBottom: isLast ? 0 : 12 }}>
                <div onClick={() => setExpanded(isExp ? null : ev.id)} style={{ cursor: "pointer" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 2 }}>
                    <span style={{ fontSize: 12, fontWeight: 700, color: cfg.color }}>{ev.type}</span>
                    <span style={{ fontSize: 9, fontWeight: 700, padding: "1px 5px", borderRadius: 4, backgroundColor: `${sevCol}18`, color: sevCol, border: `1px solid ${sevCol}30` }}>{ev.sev}</span>
                  </div>
                  <div style={{ fontSize: 12, fontWeight: 500, color: "var(--foreground)", lineHeight: 1.4 }}>{ev.summary}</div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 3, fontSize: 10, color: "var(--muted-foreground)", fontVariantNumeric: "tabular-nums" }}>
                    <span>{fmtTime(ev.ts)}</span>
                    <span style={{ width: 3, height: 3, borderRadius: "50%", backgroundColor: "var(--muted-foreground)", opacity: 0.4 }} />
                    <span>{ev.zone}</span>
                    <span style={{ width: 3, height: 3, borderRadius: "50%", backgroundColor: "var(--muted-foreground)", opacity: 0.4 }} />
                    <span>{timeAgo(ev.ts)}</span>
                  </div>
                </div>
                {isExp && (
                  <div style={{ marginTop: 8, padding: "8px 10px", borderRadius: 4, backgroundColor: "var(--secondary, #F9FAFB)", border: "1px solid var(--border)" }}>
                    <div style={{ fontSize: 10, marginBottom: 6 }}>
                      <span style={{ fontWeight: 600, color: "var(--muted-foreground)" }}>Entity</span>{" "}
                      <span style={{ fontWeight: 500, color: "var(--foreground)" }}>{ev.entity}</span>
                    </div>
                    <button style={{ padding: "4px 12px", borderRadius: 4, fontSize: 11, fontWeight: 600, fontFamily: FG, border: `1px solid ${cfg.color}40`, backgroundColor: `${cfg.color}14`, color: cfg.color, cursor: "pointer" }}>Open {ev.entity.startsWith("TH") ? "Threat" : ev.entity.startsWith("TK") ? "Task" : "Warning"}</button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ================================================================
   PAGE
   ================================================================ */
export function TimelineOptionsPage() {
  const [active, setActive] = useState<1 | 2 | 3>(3);

  return (
    <div style={{ fontFamily: FG, padding: "32px 40px", maxWidth: 1200, margin: "0 auto" }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 20, fontWeight: 700, color: "var(--foreground)", margin: 0 }}>Timeline Options</h1>
        <p style={{ fontSize: 13, color: "var(--muted-foreground)", margin: "4px 0 0" }}>Compare 3 timeline layouts for the map module. Click a tab to preview each option live.</p>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: 8, marginBottom: 24 }}>
        {([
          { n: 1 as const, label: "Horizontal Rail", tag: "Previous" },
          { n: 2 as const, label: "Ribbon + KPIs", tag: "New" },
          { n: 3 as const, label: "Vertical Feed", tag: "Active" },
        ]).map((t) => (
          <button key={t.n} onClick={() => setActive(t.n)} style={{
            display: "flex", alignItems: "center", gap: 8,
            padding: "10px 20px", borderRadius: 8, cursor: "pointer", fontFamily: FG,
            border: active === t.n ? "2px solid #6172F3" : "1px solid var(--border)",
            backgroundColor: active === t.n ? "#6172F310" : "var(--card)",
            color: "var(--foreground)", fontSize: 13, fontWeight: 600,
          }}>
            <span style={{
              width: 22, height: 22, borderRadius: "50%", display: "inline-flex",
              alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700, flexShrink: 0,
              backgroundColor: active === t.n ? "#6172F3" : "var(--secondary)",
              color: active === t.n ? "#fff" : "var(--muted-foreground)",
            }}>{t.n}</span>
            {t.label}
            <span style={{
              fontSize: 10, padding: "2px 8px", borderRadius: 4, fontWeight: 600, marginLeft: 4,
              backgroundColor: t.tag === "Active" ? "#DCFCE7" : t.tag === "New" ? "#EEF4FF" : "var(--secondary)",
              color: t.tag === "Active" ? "#166534" : t.tag === "New" ? "#3538CD" : "var(--muted-foreground)",
            }}>{t.tag}</span>
          </button>
        ))}
      </div>

      {/* Description */}
      <div style={{
        padding: "12px 16px", marginBottom: 16, borderRadius: 8,
        backgroundColor: "var(--secondary, #F9FAFB)", border: "1px solid var(--border)",
        fontSize: 12, color: "var(--muted-foreground)", lineHeight: 1.5,
      }}>
        {active === 1 && "Bottom overlay bar on the map. Single horizontal rail with shaped event nodes (circle, triangle, square, diamond). Click a node to expand its detail card. Filter by type and switch time range (15m / 1h / 6h)."}
        {active === 2 && "Bottom overlay bar. Each threat rendered end-to-end as a phase-colored ribbon (Detected → Tasked → Engaging → Outcome). KPI summary chips at the top show active, neutralized, escaped counts and average clear time. Lane-packed for compactness."}
        {active === 3 && "Side panel (consistent with Friendly / Foe / Tasks panels). Scrollable vertical feed, newest event first. Each event on a colored icon spine. Click to expand detail with entity links. Filter chips + KPI summary strip."}
      </div>

      {/* Live preview */}
      <div style={{ minHeight: 300 }}>
        {active === 1 && <HorizontalRailTimeline />}
        {active === 2 && <RibbonTimeline />}
        {active === 3 && <VerticalFeedTimeline />}
      </div>

      {/* Comparison table */}
      <div style={{ marginTop: 32, borderRadius: 8, border: "1px solid var(--border)", overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: FG, fontSize: 12 }}>
          <thead>
            <tr style={{ backgroundColor: "var(--secondary, #F9FAFB)" }}>
              <th style={{ padding: "10px 16px", textAlign: "left", fontWeight: 600, borderBottom: "1px solid var(--border)" }}></th>
              <th style={{ padding: "10px 16px", textAlign: "center", fontWeight: 600, borderBottom: "1px solid var(--border)" }}>1. Horizontal Rail</th>
              <th style={{ padding: "10px 16px", textAlign: "center", fontWeight: 600, borderBottom: "1px solid var(--border)" }}>2. Ribbon + KPIs</th>
              <th style={{ padding: "10px 16px", textAlign: "center", fontWeight: 600, borderBottom: "1px solid var(--border)", color: "#6172F3" }}>3. Vertical Feed</th>
            </tr>
          </thead>
          <tbody>
            {[
              { label: "Position", v1: "Bottom overlay", v2: "Bottom overlay", v3: "Side panel" },
              { label: "Shows lifecycle", v1: "No", v2: "Yes (ribbons)", v3: "No (event list)" },
              { label: "High density", v1: "Clusters overlap", v2: "Lane-packed", v3: "Scrollable" },
              { label: "KPI summary", v1: "No", v2: "Yes", v3: "Yes" },
              { label: "Detail on click", v1: "Inline card", v2: "Tooltip", v3: "Expandable card" },
              { label: "Filters", v1: "Type + time range", v2: "Priority", v3: "Type" },
              { label: "Panel consistent", v1: "No (custom bar)", v2: "No (custom bar)", v3: "Yes (PanelShell)" },
            ].map((r) => (
              <tr key={r.label}>
                <td style={{ padding: "8px 16px", fontWeight: 600, color: "var(--muted-foreground)", borderBottom: "1px solid var(--border)" }}>{r.label}</td>
                <td style={{ padding: "8px 16px", textAlign: "center", borderBottom: "1px solid var(--border)" }}>{r.v1}</td>
                <td style={{ padding: "8px 16px", textAlign: "center", borderBottom: "1px solid var(--border)" }}>{r.v2}</td>
                <td style={{ padding: "8px 16px", textAlign: "center", borderBottom: "1px solid var(--border)", fontWeight: 600 }}>{r.v3}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default TimelineOptionsPage;

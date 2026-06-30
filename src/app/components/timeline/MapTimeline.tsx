/**
 * MapTimeline — Two-level horizontal rail overlay above the bottom toolbar.
 *
 * Level 1 (overview): a 24h strip of 96 thin stacked bars, one per 15-min
 *   bucket, stacking Threats / Warnings / Tasks — the whole day's tempo.
 * Level 2 (detail): clicking a bar drills into that 15-min window and shows a
 *   single aggregate engagement phase train (Detected → … → Cleared) with
 *   per-phase counts + outcome tally.
 *
 * All data is local and deterministic — counts are derived from the bucket
 * index (layered sines, no Date.now()/Math.random() at module load).
 */
import React, { useState, useRef, useEffect } from "react";
import { X, ChevronLeft, ChevronRight, Radio, Calendar as CalendarIcon } from "lucide-react";
import { EdgeSelect } from "../shared/EdgeSelect";

const FG = "'Figtree', sans-serif";

/* =====================================================================
   TIME GRID — 24h split into 96 fifteen-minute buckets
   ===================================================================== */
const DAY0 = new Date("2026-01-24T00:00:00Z").getTime();
const BUCKETS = 96;            // 24h / 15min
const BUCKET_MIN = 15;
const WINDOW_MIN = 15;         // detail-view window width (one bucket)
const DAY_MIN = 24 * 60;       // 1440
const NOW_MIN = 13 * 60 + 20;  // fixed "now" mid-afternoon (13:20)
const NOW_BUCKET = Math.floor(NOW_MIN / BUCKET_MIN); // boundary: actual ≤ here, scheduled after

/** Deterministic 0..1 from an integer + salt (sine hash — no RNG). */
function hash(i: number, salt: number) {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/** Day-shaped weight — quiet at night, busy mid-afternoon. */
function dayWeight(i: number) {
  const h = (i * BUCKET_MIN) / 60; // 0..24
  return 0.12 + 0.88 * Math.max(0, Math.sin(((h - 3) / 24) * Math.PI));
}

interface Series { threats: number; cuasTasks: number; uasTasks: number }

/**
 * Deterministic activity counts for a bucket. Temporal rule:
 *   • Past / live (i ≤ NOW_BUCKET): actual Threats + dispatched CUAS / UAS tasks.
 *   • Future (i > NOW_BUCKET): NO threats — only SCHEDULED CUAS / UAS tasks.
 * A threat is a real-time detection; it cannot exist ahead of NOW. Only planned
 * tasks live in the future.
 */
function bucketActivity(i: number): Series {
  if (i > NOW_BUCKET) {
    // scheduled windows always carry at least one of each task type
    return { threats: 0, cuasTasks: 1 + schedTaskCount(i, 21), uasTasks: 1 + schedTaskCount(i, 22) };
  }
  const w = dayWeight(i);
  return {
    // busy jurisdiction: a peak 15-min window sees ~12-14 threats
    threats:   Math.round((0.35 + 0.65 * hash(i, 1)) * w * 14),
    cuasTasks: Math.round(hash(i, 3) * w * 4),
    uasTasks:  Math.round(hash(i, 2) * w * 4),
  };
}

/** Scheduled (future) task count for a series — sparser than live; planned ops cluster. */
function schedTaskCount(i: number, salt: number): number {
  const r = hash(i, salt);
  return r > 0.82 ? 2 : r > 0.5 ? 1 : 0;
}

function fmtMin(min: number) {
  const m = ((min % DAY_MIN) + DAY_MIN) % DAY_MIN;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
}
function bucketLabel(i: number) {
  return `${fmtMin(i * BUCKET_MIN)} – ${fmtMin((i + 1) * BUCKET_MIN)}`;
}
/* =====================================================================
   SERIES COLORS + L1 FILTERS
   ===================================================================== */
// Chart palette — Threat (red) · CUAS Task (teal) · UAS Task (blue)
const SERIES_C = { threats: "#F97066", cuasTasks: "#2ED3B7", uasTasks: "#2E90FA" };
// Scheduled (future) tasks reuse the live task hues, just lighter — so they
// read as "the same tasks, planned" without introducing new colours.
const SCHED_COL: Record<"cuasTasks" | "uasTasks", string> = { cuasTasks: "#9CEADD", uasTasks: "#A9CBFB" };
const SCHED_C = "#667085"; // scheduled zone outline tint
const FIGMA_SHADOW = "0 8px 20px -2px rgba(112,121,143,0.12)"; // Shadows/shadow-md
const SERIES_LABEL = { threats: "Threat", cuasTasks: "CUAS Task", uasTasks: "UAS Task" };

type Filter = "All" | "Threats" | "CUAS Tasks" | "UAS Tasks";
const FILTERS: Filter[] = ["All", "Threats", "CUAS Tasks", "UAS Tasks"];
const FILTER_KEYS: Record<Filter, (keyof Series)[]> = {
  All: ["threats", "cuasTasks", "uasTasks"],
  Threats: ["threats"],
  "CUAS Tasks": ["cuasTasks"],
  "UAS Tasks": ["uasTasks"],
};

const UAS_TYPES = ["Quadcopter", "Bayraktar TB2", "Orlan-10", "Shahed-136", "DJI Mavic 3", "Fixed-wing"];
const CUAS_SYS = ["CU0001 · DroneShield", "CU0002 · AUDS Mk2", "CU0003 · SkyWall", "CU0004 · SkyWiper"];

/* =====================================================================
   SHARED UI BITS
   ===================================================================== */
function IconBtn({ onClick, title, children }: { onClick?: () => void; title?: string; children: React.ReactNode }) {
  return (
    <button onClick={onClick} title={title} style={{
      width: 28, height: 28, padding: 0, borderRadius: 4, flexShrink: 0,
      border: "1px solid var(--border)", backgroundColor: "transparent",
      color: "var(--muted-foreground)", cursor: "pointer",
      display: "inline-flex", alignItems: "center", justifyContent: "center",
    }}>{children}</button>
  );
}
function Pill({ children }: { children: React.ReactNode }) {
  return (
    <span style={{
      fontSize: 12, fontWeight: 600, color: "var(--foreground)",
      padding: "4px 10px", borderRadius: 4, whiteSpace: "nowrap", flexShrink: 0,
      backgroundColor: "var(--secondary, #F9FAFB)", border: "1px solid var(--border)",
      fontVariantNumeric: "tabular-nums",
    }}>{children}</span>
  );
}

/* =====================================================================
   DATE PICKER — calendar popover (EDGE design-library style)
   ===================================================================== */
const DP_MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DP_WD = ["Mo", "Tu", "We", "Th", "Fr", "Sat", "Su"];
const pad2 = (n: number) => String(n).padStart(2, "0");
const toIso = (y: number, m: number, d: number) => `${y}-${pad2(m + 1)}-${pad2(d)}`;
function parseIso(s: string): { y: number; m: number; d: number } {
  const [y, m, d] = s.split("-").map(Number);
  return { y, m: (m || 1) - 1, d: d || 1 };
}

function DatePicker({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(value);                 // provisional selection
  const sel = parseIso(draft);
  const [vm, setVm] = useState({ y: sel.y, m: sel.m });       // visible month
  const ref = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [rect, setRect] = useState<DOMRect | null>(null);

  const openMenu = () => {
    setRect(triggerRef.current?.getBoundingClientRect() ?? null);
    setDraft(value); const p = parseIso(value); setVm({ y: p.y, m: p.m }); setOpen(true);
  };

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  // Build a 6×7 grid (Monday-first), with leading/trailing days from sibling months.
  const firstDow = (new Date(vm.y, vm.m, 1).getDay() + 6) % 7;  // 0 = Monday
  const daysInMonth = new Date(vm.y, vm.m + 1, 0).getDate();
  const cells: { y: number; m: number; d: number; out: boolean }[] = [];
  for (let i = 0; i < 42; i++) {
    const dayNum = i - firstDow + 1;
    const dt = new Date(vm.y, vm.m, dayNum);
    cells.push({ y: dt.getFullYear(), m: dt.getMonth(), d: dt.getDate(), out: dt.getMonth() !== vm.m });
  }

  const p = parseIso(value);
  const triggerLabel = `${pad2(p.d)} ${DP_MONTHS[p.m].slice(0, 3)} ${p.y}`;
  const shiftMonth = (delta: number) => setVm((s) => { const dt = new Date(s.y, s.m + delta, 1); return { y: dt.getFullYear(), m: dt.getMonth() }; });

  const cellBtn = (c: { y: number; m: number; d: number; out: boolean }) => {
    const isSel = c.y === sel.y && c.m === sel.m && c.d === sel.d;
    return (
      <button key={`${c.y}-${c.m}-${c.d}`}
        onClick={() => setDraft(toIso(c.y, c.m, c.d))}
        style={{
          width: 34, height: 34, border: "none", background: isSel ? "#101828" : "transparent",
          borderRadius: 999, cursor: "pointer", fontFamily: FG, fontSize: 13, fontWeight: 500,
          color: isSel ? "#fff" : c.out ? "#98A2B3" : "#101828",
          display: "inline-flex", alignItems: "center", justifyContent: "center",
        }}
        onMouseEnter={(e) => { if (!isSel) e.currentTarget.style.background = "#F2F4F7"; }}
        onMouseLeave={(e) => { if (!isSel) e.currentTarget.style.background = "transparent"; }}>
        {c.d}
      </button>
    );
  };

  return (
    <div ref={ref} style={{ position: "relative", flexShrink: 0 }}>
      <button ref={triggerRef} onClick={() => (open ? setOpen(false) : openMenu())} aria-label="Select date" style={{
        height: 28, display: "inline-flex", alignItems: "center", gap: 6, borderRadius: 4, padding: "0 10px",
        border: "1px solid var(--border)", background: "var(--card)", color: "var(--foreground)",
        fontFamily: FG, fontSize: 11, fontWeight: 600, cursor: "pointer", fontVariantNumeric: "tabular-nums",
      }}>
        <CalendarIcon style={{ width: 13, height: 13, color: "var(--muted-foreground)" }} />
        {triggerLabel}
      </button>

      {open && rect && (
        <div style={{
          position: "fixed", bottom: window.innerHeight - rect.top + 8, left: rect.left, zIndex: 1001,
          width: 300, background: "#fff", border: "1px solid #EAECF0", borderRadius: 12,
          boxShadow: "0 16px 40px rgba(16,24,40,0.16)", fontFamily: FG, overflow: "hidden",
        }}>
          {/* header */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 16px 6px" }}>
            <button onClick={() => shiftMonth(-1)} style={dpNav}><ChevronLeft style={{ width: 16, height: 16 }} /></button>
            <span style={{ fontSize: 14, fontWeight: 600, color: "#101828" }}>{DP_MONTHS[vm.m]} {vm.y}</span>
            <button onClick={() => shiftMonth(1)} style={dpNav}><ChevronRight style={{ width: 16, height: 16 }} /></button>
          </div>
          {/* weekday row */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", padding: "6px 8px 2px" }}>
            {DP_WD.map((w) => (
              <span key={w} style={{ textAlign: "center", fontSize: 12, fontWeight: 500, color: "#475467" }}>{w}</span>
            ))}
          </div>
          {/* day grid */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", justifyItems: "center", padding: "2px 8px 8px", rowGap: 2 }}>
            {cells.map(cellBtn)}
          </div>
          {/* footer */}
          <div style={{ display: "flex", gap: 8, padding: "12px 16px", borderTop: "1px solid #EAECF0" }}>
            <button onClick={() => setOpen(false)} style={{ ...dpFooterBtn, border: "1px solid #D0D5DD", background: "#fff", color: "#344054" }}>Cancel</button>
            <button onClick={() => { onChange(draft); setOpen(false); }} style={{ ...dpFooterBtn, border: "none", background: "#101828", color: "#fff" }}>Apply</button>
          </div>
        </div>
      )}
    </div>
  );
}
const dpNav: React.CSSProperties = {
  width: 28, height: 28, borderRadius: 8, border: "none", background: "transparent",
  color: "#475467", cursor: "pointer", display: "inline-flex", alignItems: "center", justifyContent: "center",
};
const dpFooterBtn: React.CSSProperties = {
  flex: 1, height: 40, borderRadius: 8, fontFamily: FG, fontSize: 14, fontWeight: 600, cursor: "pointer",
};

/* =====================================================================
   COMPONENT
   ===================================================================== */
export function MapTimeline({ onClose, onOpenThreat, onOpenTask }: {
  onClose: () => void;
  /** Clicking a threat glyph on the 15-min rail → open the threat side panel. */
  onOpenThreat?: (id: string) => void;
  /** Clicking a CUAS/UAS task glyph on the 15-min rail → open the task side panel. */
  onOpenTask?: (id: string) => void;
}) {
  const THREAT_KINDS: EvKind[] = ["threatDetected", "threatNeutralised", "threatEscaped"];
  const handlePickEvent = (ev: RailEv) => {
    if (THREAT_KINDS.includes(ev.kind)) onOpenThreat?.(ev.id);
    else onOpenTask?.(ev.id);
  };
  const [filter, setFilter] = useState<Filter>("All");
  const [isLive, setIsLive] = useState(true);
  const [date, setDate] = useState("2026-01-24");
  const [view, setView] = useState<"overview" | "detail">("overview");
  const [selectedBucket, setSelectedBucket] = useState<number | null>(null);
  const [hovered, setHovered] = useState<number | null>(null);

  const keys = FILTER_KEYS[filter];
  const buckets = React.useMemo(() => Array.from({ length: BUCKETS }, (_, i) => bucketActivity(i)), []);
  const maxTotal = React.useMemo(
    () => Math.max(1, ...buckets.map((b) => keys.reduce((s, k) => s + b[k], 0))),
    [buckets, keys],
  );

  const nowFrac = NOW_MIN / DAY_MIN;

  const goDetail = (i: number) => { setSelectedBucket(i); setView("detail"); };
  const goOverview = () => { setView("overview"); setSelectedBucket(null); };

  return (
    <div style={{
      backgroundColor: "var(--card)",
      borderRadius: 4,
      border: "1px solid var(--border)",
      boxShadow: "0 8px 32px rgba(0,0,0,0.14), 0 0 0 1px rgba(0,0,0,0.04)",
      fontFamily: FG,
      overflow: "hidden",
    }}>
      {/* ── Top bar ── */}
      <div style={{
        display: "flex", alignItems: "center", gap: 8,
        padding: "8px 12px", borderBottom: "1px solid var(--border)",
      }}>
        {view === "detail" ? (
          <button onClick={goOverview} style={{
            display: "inline-flex", alignItems: "center", gap: 4,
            height: 28, padding: "0 10px", borderRadius: 4, flexShrink: 0,
            border: "1px solid var(--border)", backgroundColor: "transparent",
            color: "var(--foreground)", cursor: "pointer",
            fontSize: 11, fontWeight: 600, fontFamily: FG,
          }}>
            <ChevronLeft style={{ width: 13, height: 13 }} /> 24h
          </button>
        ) : (
          <IconBtn onClick={onClose} title="Back"><ChevronLeft style={{ width: 14, height: 14 }} /></IconBtn>
        )}

        {/* Date selector — calendar popover */}
        <DatePicker value={date} onChange={setDate} />
        {view === "detail" && selectedBucket != null
          ? <Pill>{bucketLabel(selectedBucket)}</Pill>
          : <Pill>00:00 — 24:00</Pill>}

        <div style={{ flex: 1 }} />

        {!isLive && (
          <button onClick={() => setIsLive(true)} style={{
            display: "inline-flex", alignItems: "center", gap: 6,
            padding: "4px 12px", borderRadius: 4, flexShrink: 0,
            border: "1px solid #22C55E", backgroundColor: "#22C55E",
            color: "#fff", fontSize: 11, fontWeight: 600, fontFamily: FG, cursor: "pointer",
          }}>
            <Radio style={{ width: 10, height: 10 }} /> Go Live
          </button>
        )}

        {/* Series filter — shared EdgeSelect for product-wide consistency */}
        <div style={{ flexShrink: 0 }}>
          <EdgeSelect
            value={filter}
            onChange={(v) => setFilter(v as Filter)}
            options={FILTERS as unknown as string[]}
            height={32}
            width={132}
            ariaLabel="Series filter"
          />
        </div>

        <IconBtn onClick={onClose} title="Close"><X style={{ width: 12, height: 12 }} /></IconBtn>
      </div>

      {view === "overview"
        ? <Overview
            buckets={buckets} keys={keys} maxTotal={maxTotal}
            filter={filter} setFilter={setFilter}
            hovered={hovered} setHovered={setHovered}
            nowFrac={nowFrac} onPick={goDetail}
            isLive={isLive} setIsLive={setIsLive}
          />
        : <Detail bucket={selectedBucket!} filter={filter} onPickEvent={handlePickEvent} />}
    </div>
  );
}

/* =====================================================================
   LEVEL 1 — 24h stacked histogram
   ===================================================================== */
const Y_AXIS_W = 32;
const PLOT_H = 78;

/** Shared X-axis strip — identical for the 24h overview and the 15-min rail:
 *  a grey baseline line at top, thin minor ticks between, taller labelled major
 *  ticks. Positions are fractions (0..1) of the plot width. */
function AxisStrip({ majors, minors, labelFor }: {
  majors: number[]; minors: number[]; labelFor: (frac: number) => string;
}) {
  return (
    <div style={{ display: "flex", padding: "8px 16px 6px" }}>
      <div style={{ width: Y_AXIS_W, flexShrink: 0 }} />
      <div style={{ position: "relative", flex: 1, height: 22 }}>
        {/* grey baseline */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 1, background: "var(--border)" }} />
        {/* minor ticks — dark grey */}
        {minors.map((f, i) => (
          <div key={`mn-${i}`} style={{
            position: "absolute", left: `${f * 100}%`, top: 0, width: 1, height: 5,
            background: "#667085", transform: "translateX(-50%)",
          }} />
        ))}
        {/* major ticks + labels */}
        {majors.map((f, i) => (
          <React.Fragment key={`mj-${i}`}>
            <div style={{
              position: "absolute", left: `${f * 100}%`, top: 0, width: 1, height: 7,
              background: "var(--muted-foreground)", transform: "translateX(-50%)", opacity: 0.7,
            }} />
            <span style={{
              position: "absolute", left: `${f * 100}%`, top: 9,
              transform: f <= 0 ? "none" : f >= 1 ? "translateX(-100%)" : "translateX(-50%)",
              fontSize: 10, fontWeight: 600, color: "var(--muted-foreground)", fontVariantNumeric: "tabular-nums",
            }}>{labelFor(f)}</span>
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}

function Overview({
  buckets, keys, maxTotal, filter, setFilter, hovered, setHovered, nowFrac, onPick, isLive, setIsLive,
}: {
  buckets: Series[]; keys: (keyof Series)[]; maxTotal: number;
  filter: Filter; setFilter: (f: Filter) => void;
  hovered: number | null; setHovered: (i: number | null) => void;
  nowFrac: number; onPick: (i: number) => void;
  isLive: boolean; setIsLive: (v: boolean) => void;
}) {
  // Y-axis is data-driven: the top reflects the day's actual peak (not a fixed
  // scale), so a quiet day reads ~6 and a heavy day reads ~40+.
  const peak = Math.max(1, maxTotal);
  const niceMax = peak;
  const yTicks = peak <= 1 ? [0, peak] : [0, Math.round(peak / 2), peak];
  const hourTicks = [0, 3, 6, 9, 12, 15, 18, 21, 24];
  const stackOrder = (["uasTasks", "cuasTasks", "threats"] as (keyof Series)[]).filter((k) => keys.includes(k));
  const hov = hovered != null ? buckets[hovered] : null;
  const hovTotal = hov ? keys.reduce((s, k) => s + hov[k], 0) : 0;
  const leftPct = hovered != null ? ((hovered + 0.5) / BUCKETS) * 100 : 0;

  return (
    <>
      {/* Chart — y-axis + plot */}
      <div style={{ display: "flex", padding: "12px 16px 0" }}>
        {/* y-axis labels */}
        <div style={{ position: "relative", width: Y_AXIS_W, height: PLOT_H, flexShrink: 0 }}>
          {yTicks.map((t) => (
            <span key={t} style={{
              position: "absolute", right: 8, bottom: `calc(${(t / niceMax) * 100}% - 6px)`,
              fontSize: 9, fontWeight: 600, color: "var(--muted-foreground)", fontVariantNumeric: "tabular-nums",
            }}>{t}</span>
          ))}
        </div>

        {/* plot */}
        <div style={{ position: "relative", flex: 1, height: PLOT_H }}>
          {/* future zone — scheduled, ahead of NOW */}
          <div style={{
            position: "absolute", left: `${nowFrac * 100}%`, right: 0, top: -6, bottom: 0,
            background: "rgba(46,211,183,0.05)",
            borderLeft: "1px dashed rgba(16,24,40,0.18)", pointerEvents: "none",
          }}>
            <span style={{
              position: "absolute", top: -6, right: 2, fontSize: 8, fontWeight: 700,
              letterSpacing: 0.3, color: "var(--muted-foreground)",
            }}>SCHEDULED</span>
          </div>

          {/* gridlines */}
          {yTicks.map((t) => (
            <div key={t} style={{
              position: "absolute", left: 0, right: 0, bottom: `${(t / niceMax) * 100}%`,
              height: 1, background: t === 0 ? "var(--border)" : "#F2F4F7",
            }} />
          ))}

          {/* bars */}
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "flex-end", gap: 0 }}>
            {buckets.map((b, i) => {
              const isHov = hovered === i;
              const future = i > NOW_BUCKET;
              return (
                // full-slot hit target; the visible bar inside is a thin rounded capsule
                <div key={i}
                  onMouseEnter={() => setHovered(i)}
                  onMouseLeave={() => setHovered(null)}
                  onClick={() => onPick(i)}
                  style={{
                    flex: 1, height: "100%", display: "flex", flexDirection: "column-reverse",
                    alignItems: "center", cursor: "pointer", minWidth: 0,
                  }}>
                  <div style={{
                    // the bar: thin rounded rectangle; hovered = wider + dark ring
                    width: isHov ? 6 : 4, display: "flex", flexDirection: "column-reverse",
                    borderRadius: 3, overflow: "hidden", border: "none",
                    boxShadow: isHov ? "0 0 0 1.5px #101828" : "none",
                    transition: "width 120ms",
                  }}>
                    {stackOrder.map((k) => {
                      const h = (b[k] / niceMax) * PLOT_H;
                      if (h <= 0) return null;
                      // future = scheduled tasks → prominent 2-colour palette
                      const col = future && (k === "cuasTasks" || k === "uasTasks") ? SCHED_COL[k] : SERIES_C[k];
                      return <div key={k} style={{
                        width: "100%", height: Math.max(2, h), background: col,
                      }} />;
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {/* NOW line */}
          <div style={{
            position: "absolute", left: `${nowFrac * 100}%`, top: -6, bottom: 0,
            width: 2, background: "#101828", borderRadius: 1,
          }}>
            <span style={{
              position: "absolute", top: -10, left: "50%", transform: "translateX(-50%)",
              fontSize: 8, fontWeight: 800, color: "#101828", whiteSpace: "nowrap",
            }}>NOW</span>
          </div>

          {/* hover indicator — thin grey line at the hovered bar */}
          {hovered != null && (
            <div style={{
              position: "absolute", left: `${leftPct}%`, top: -6, bottom: 0,
              width: 1, background: "#98A2B3", transform: "translateX(-50%)",
              pointerEvents: "none", zIndex: 11,
            }} />
          )}

          {/* tooltip card — sits next to the hovered bar */}
          {hov && hovered != null && (
            <div style={{
              position: "absolute", top: 4, left: `${leftPct}%`,
              transform: leftPct > 70 ? "translateX(calc(-100% - 8px))" : "translateX(8px)",
              zIndex: 12, pointerEvents: "none",
              minWidth: 150, background: "var(--card)", border: "1px solid var(--border)",
              borderRadius: 4, boxShadow: FIGMA_SHADOW, padding: "8px 10px",
              fontFamily: FG,
            }}>
              <div style={{ fontSize: 10, fontWeight: 600, color: "var(--muted-foreground)", marginBottom: 4, fontVariantNumeric: "tabular-nums" }}>
                {bucketLabel(hovered)}
              </div>
              <div style={{
                display: "flex", alignItems: "baseline", justifyContent: "space-between",
                paddingBottom: 6, marginBottom: 6, borderBottom: "1px solid var(--border)",
              }}>
                <span style={{ fontSize: 11, fontWeight: 600, color: "var(--muted-foreground)" }}>Total activity</span>
                <span style={{ fontSize: 13, fontWeight: 800, color: "#101828", fontVariantNumeric: "tabular-nums" }}>{hovTotal}</span>
              </div>
              {keys.map((k) => (
                <div key={k} style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 4 }}>
                  <span style={{ width: 10, height: 10, borderRadius: 3, background: SERIES_C[k], flexShrink: 0 }} />
                  <span style={{ fontSize: 11, fontWeight: 500, color: "var(--foreground)", flex: 1 }}>{SERIES_LABEL[k]}</span>
                  <span style={{ fontSize: 11, fontWeight: 700, color: "#101828", fontVariantNumeric: "tabular-nums" }}>{hov[k]}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Scrubber rail — NOW handle */}
      <div style={{ display: "flex", alignItems: "center", padding: "6px 16px 0" }}>
        <div style={{ width: Y_AXIS_W, flexShrink: 0 }} />
        <div style={{ position: "relative", flex: 1, height: 4 }}>
          <div style={{ position: "absolute", top: "50%", left: 0, right: 0, height: 3, transform: "translateY(-50%)", background: "var(--border)", borderRadius: 2 }} />
          <div style={{
            position: "absolute", top: "50%", left: `${nowFrac * 100}%`,
            transform: "translate(-50%, -50%)", width: 12, height: 12, borderRadius: "50%",
            background: "var(--card)", border: "2px solid #101828", boxShadow: "0 1px 3px rgba(16,24,40,0.2)",
          }} />
        </div>
      </div>

      {/* X-axis — shared strip: minor tick every 15 min, label every 3 h */}
      <AxisStrip
        majors={hourTicks.map((h) => h / 24)}
        minors={Array.from({ length: BUCKETS - 1 }, (_, k) => (k + 1) / BUCKETS).filter((f) => Math.abs((f * 24) % 3) > 1e-6)}
        labelFor={(f) => String(Math.round(f * 24))}
      />

      {/* Legend — centered, with Actual vs Scheduled distinction */}
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "flex-start", gap: 16, flexWrap: "wrap",
        padding: "7px 16px 16px", borderTop: "1px solid var(--border)", marginTop: 4,
      }}>
        {(["threats", "cuasTasks", "uasTasks"] as (keyof Series)[]).map((k) => (
          <div key={k} style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ width: 14, height: 8, borderRadius: 3, background: SERIES_C[k] }} />
            <span style={{ fontSize: 11, fontWeight: 600, color: "var(--foreground)" }}>{SERIES_LABEL[k]}</span>
          </div>
        ))}
        <span style={{ width: 1, height: 14, background: "var(--border)" }} />
        {/* Scheduled (after now) — its own prominent 2-colour palette */}
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <span style={{ width: 14, height: 8, borderRadius: 3, background: SCHED_COL.cuasTasks }} />
          <span style={{ fontSize: 11, fontWeight: 600, color: "var(--foreground)" }}>Scheduled CUAS Task</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <span style={{ width: 14, height: 8, borderRadius: 3, background: SCHED_COL.uasTasks }} />
          <span style={{ fontSize: 11, fontWeight: 600, color: "var(--foreground)" }}>Scheduled UAS Task</span>
        </div>
      </div>
    </>
  );
}

/* =====================================================================
   LEVEL 2 — 15-min window = discrete event rail.
   Four event types plotted at their exact time-into-window:
     • Threat detected
     • Threat neutralised / escaped  (the threat's outcome)
     • UAS task start
     • CUAS task start
   Past windows carry threats + tasks; future windows carry only the
   scheduled task starts (a threat can't exist ahead of NOW).
   ===================================================================== */
const RAIL_TICKS = [0, 3, 6, 9, 12, 15]; // minute offsets into the window
const xp = (m: number) => `${(m / WINDOW_MIN) * 100}%`;

type EvKind = "threatDetected" | "threatNeutralised" | "threatEscaped" | "uasTask" | "cuasTask";
// Threat is red in every state — the SHAPE carries the state
// (▲ detected · ◯ neutralised · ◆ escaped). Tasks keep their series colours.
const THREAT_RED = "#F04438";
const EV_CFG: Record<EvKind, { color: string; shape: string; label: string }> = {
  threatDetected:    { color: THREAT_RED, shape: "circle",  label: "Threat Detected" },
  threatNeutralised: { color: THREAT_RED, shape: "cross",   label: "Threat Neutralised" },
  threatEscaped:     { color: THREAT_RED, shape: "triRight", label: "Threat Escaped" },
  uasTask:           { color: "#2E90FA",  shape: "square",  label: "UAS Task Start" },
  cuasTask:          { color: "#2ED3B7",  shape: "square",  label: "CUAS Task Start" },
};
const EV_ORDER: EvKind[] = ["threatDetected", "threatNeutralised", "threatEscaped", "uasTask", "cuasTask"];

interface RailEv { kind: EvKind; at: number; id: string; info: string; scheduled?: boolean }

/** Shaped glyph plotted on the rail. A white separator keeps overlapping
    instances distinguishable when they pile up on the single line. */
function Glyph({ shape, color, size = 17 }: { shape: string; color: string; size?: number }) {
  // All glyphs are SVGs inscribed to the same box (x,y ∈ [1.8, 10.2], ~8.4/12 of
  // the viewBox) centred in a 12×12 viewBox, so every shape reads the same size.
  // Default render size 17 → the inscribed symbol itself reads ~12px on the rail.
  const svg = (body: React.ReactNode) => <svg width={size} height={size} viewBox="0 0 12 12">{body}</svg>;
  const fill = { fill: color, stroke: "#fff", strokeWidth: 1.2, strokeLinejoin: "round" as const };
  switch (shape) {
    case "circle":   return svg(<circle cx="6" cy="6" r="4.2" {...fill} />);
    case "square":   return svg(<rect x="2" y="2" width="8" height="8" rx="1.6" {...fill} />);
    case "tri":      return svg(<path d="M6 1.9 L10.2 10.1 H1.8 Z" {...fill} />);
    case "triRight": return svg(<path d="M2.6 1.9 L10.2 6 L2.6 10.1 Z" {...fill} />);
    case "diamond":  return svg(<path d="M6 1.8 L10.2 6 L6 10.2 L1.8 6 Z" {...fill} />);
    case "ring":     return svg(<circle cx="6" cy="6" r="3.6" fill="#fff" stroke={color} strokeWidth="2.4" />);
    case "cross":    return svg(<g strokeLinecap="round"><path d="M3 3 L9 9 M9 3 L3 9" stroke="#fff" strokeWidth={3.4} /><path d="M3 3 L9 9 M9 3 L3 9" stroke={color} strokeWidth={2.2} /></g>);
    default:         return svg(<circle cx="6" cy="6" r="4.2" {...fill} />);
  }
}

/** Discrete events for a window:
 *  - each threat → a "detected" event + an outcome (neutralised | escaped)
 *  - each CUAS / UAS task → a single "task start" event
 *  Future windows (i > NOW): tasks are scheduled; no threats. */
function windowEvents(bucket: number): RailEv[] {
  const a = bucketActivity(bucket);
  const future = bucket > NOW_BUCKET;
  const evs: RailEv[] = [];

  // CUAS task starts
  for (let j = 0; j < a.cuasTasks; j++) {
    const seed = bucket * 31 + j;
    evs.push({
      kind: "cuasTask", at: +(hash(seed, 51) * WINDOW_MIN).toFixed(1),
      id: `CT-${100 + ((bucket * 3 + j) % 90)}`,
      info: CUAS_SYS[Math.floor(hash(seed, 52) * CUAS_SYS.length)], scheduled: future,
    });
  }
  // UAS task starts
  for (let j = 0; j < a.uasTasks; j++) {
    const seed = bucket * 37 + j;
    evs.push({
      kind: "uasTask", at: +(hash(seed, 53) * WINDOW_MIN).toFixed(1),
      id: `UT-${100 + ((bucket * 4 + j) % 90)}`,
      info: UAS_TYPES[Math.floor(hash(seed, 54) * UAS_TYPES.length)], scheduled: future,
    });
  }
  // Threats — detected + outcome (past windows only)
  if (!future) {
    for (let j = 0; j < a.threats; j++) {
      const seed = bucket * 23 + j;
      const id = `TH-${100 + ((bucket * 5 + j) % 90)}`;
      const uas = UAS_TYPES[Math.floor(hash(seed, 8) * UAS_TYPES.length)];
      const det = +(hash(seed, 9) * (WINDOW_MIN - 4)).toFixed(1); // 0 .. 11 min
      evs.push({ kind: "threatDetected", at: det, id, info: uas });
      const out: EvKind = hash(seed, 12) > 0.72 ? "threatEscaped" : "threatNeutralised";
      const at2 = Math.min(WINDOW_MIN - 0.2, det + 0.8 + hash(seed, 11) * 3);
      evs.push({ kind: out, at: +at2.toFixed(1), id, info: uas });
    }
  }
  return evs;
}

/** Single-line rail — events plotted on one centre thread at their time;
    pile-ups overlap with a white separator so instances stay readable.
    The axis bar below mirrors the 24h overview. Scheduled markers read hollow. */
function EventRail({ winStart, events, nowInWindow, nowFrac, onPick }: {
  winStart: number; events: RailEv[]; nowInWindow: boolean; nowFrac: number;
  onPick?: (ev: RailEv) => void;
}) {
  const sorted = [...events].sort((a, b) => a.at - b.at);
  const [hov, setHov] = useState<number | null>(null);

  return (
    <>
      {/* rail — same plot height as the 24h chart; centre thread + glyphs */}
      <div style={{ display: "flex", padding: "12px 16px 0" }}>
        <div style={{ width: Y_AXIS_W, flexShrink: 0 }} />
        <div style={{ position: "relative", flex: 1, height: PLOT_H }}>
          {/* the single thread */}
          <div style={{ position: "absolute", top: "50%", left: 0, right: 0, height: 2, transform: "translateY(-50%)", background: "var(--border)", borderRadius: 1 }} />
          {/* NOW */}
          {nowInWindow && (
            <div style={{ position: "absolute", left: `${nowFrac * 100}%`, top: 4, bottom: 4, width: 2, background: "#101828", zIndex: 1 }}>
              <span style={{ position: "absolute", top: -10, left: "50%", transform: "translateX(-50%)", fontSize: 8, fontWeight: 800, color: "#101828" }}>NOW</span>
            </div>
          )}
          {/* glyphs on the centre line */}
          {sorted.map((ev, i) => {
            const cfg = EV_CFG[ev.kind];
            // scheduled task starts use the prominent scheduled palette
            const col = ev.scheduled && (ev.kind === "cuasTask" || ev.kind === "uasTask") ? SCHED_COL[ev.kind] : cfg.color;
            const isHov = hov === i;
            return (
              <button key={`${ev.id}-${ev.kind}-${i}`}
                onClick={() => onPick?.(ev)}
                onMouseEnter={() => setHov(i)}
                onMouseLeave={() => setHov(null)}
                style={{
                  position: "absolute", top: "50%", left: xp(ev.at), transform: "translate(-50%, -50%)",
                  border: "none", background: "transparent", padding: 2, cursor: "pointer", lineHeight: 0,
                  // hover affordance: the symbol itself gets a light ring border (no vertical line)
                  borderRadius: 999, boxShadow: isHov ? "0 0 0 1.5px #D0D5DD" : "none",
                  zIndex: isHov ? 30 : 2 + i,
                }}>
                <Glyph shape={cfg.shape} color={col} />
              </button>
            );
          })}

          {/* hover — white tooltip card (same as the 24h overview) */}
          {hov != null && (() => {
            const ev = sorted[hov];
            const cfg = EV_CFG[ev.kind];
            const col = ev.scheduled && (ev.kind === "cuasTask" || ev.kind === "uasTask") ? SCHED_COL[ev.kind] : cfg.color;
            const leftPct = (ev.at / WINDOW_MIN) * 100;
            return (
              <>
                <div style={{
                  position: "absolute", top: 0, left: `${leftPct}%`,
                  transform: leftPct > 70 ? "translateX(calc(-100% - 8px))" : "translateX(8px)",
                  zIndex: 12, pointerEvents: "none",
                  minWidth: 150, background: "var(--card)", border: "1px solid var(--border)",
                  borderRadius: 4, boxShadow: FIGMA_SHADOW, padding: "8px 10px", fontFamily: FG,
                }}>
                  <div style={{ fontSize: 10, fontWeight: 600, color: "var(--muted-foreground)", marginBottom: 4, fontVariantNumeric: "tabular-nums" }}>
                    {fmtMin(winStart + Math.floor(ev.at))}
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, paddingBottom: 6, marginBottom: 6, borderBottom: "1px solid var(--border)" }}>
                    <span style={{ width: 10, height: 10, borderRadius: 3, background: col, flexShrink: 0 }} />
                    <span style={{ fontSize: 11, fontWeight: 700, color: "#101828" }}>{cfg.label}{ev.scheduled ? " · scheduled" : ""}</span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, marginTop: 4 }}>
                    <span style={{ fontSize: 11, fontWeight: 500, color: "var(--muted-foreground)" }}>ID</span>
                    <span style={{ fontSize: 11, fontWeight: 700, color: "#101828" }}>{ev.id}</span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, marginTop: 4 }}>
                    <span style={{ fontSize: 11, fontWeight: 500, color: "var(--muted-foreground)" }}>Type</span>
                    <span style={{ fontSize: 11, fontWeight: 600, color: "var(--foreground)" }}>{ev.info}</span>
                  </div>
                </div>
              </>
            );
          })()}
        </div>
      </div>

      {/* spacer tuned so the detail matches the 24h overview height exactly */}
      <div style={{ height: 6 }} />
      {/* x-axis — shared strip: minor tick every 1 min, label every 3 min */}
      <AxisStrip
        majors={RAIL_TICKS.map((m) => m / WINDOW_MIN)}
        minors={Array.from({ length: WINDOW_MIN - 1 }, (_, k) => (k + 1) / WINDOW_MIN).filter((f) => Math.abs((f * WINDOW_MIN) % 3) > 1e-6)}
        labelFor={(f) => fmtMin(winStart + f * WINDOW_MIN)}
      />
    </>
  );
}

/** 15-min window — discrete events on one rail. Past = threats + tasks,
    future = scheduled task starts only. */
/** Map a header filter to the detail event-kinds it keeps. */
const FILTER_EVENTS: Record<Filter, EvKind[] | null> = {
  All: null,
  Threats: ["threatDetected", "threatNeutralised", "threatEscaped"],
  "CUAS Tasks": ["cuasTask"],
  "UAS Tasks": ["uasTask"],
};

function Detail({ bucket, filter, onPickEvent }: { bucket: number; filter: Filter; onPickEvent?: (ev: RailEv) => void }) {
  const allEvents = React.useMemo(() => windowEvents(bucket), [bucket]);
  const keep = FILTER_EVENTS[filter];
  const events = keep ? allEvents.filter((e) => keep.includes(e.kind)) : allEvents;
  const future = bucket > NOW_BUCKET;
  const winStart = bucket * BUCKET_MIN;
  const nowInWindow = NOW_MIN >= winStart && NOW_MIN < winStart + WINDOW_MIN;
  const nowFrac = (NOW_MIN - winStart) / WINDOW_MIN;

  if (events.length === 0) {
    return (
      <div style={{ padding: "32px 16px", textAlign: "center" }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: "#344054", marginBottom: 4 }}>
          {future ? "No scheduled tasks" : "No activity"}
        </div>
        <div style={{ fontSize: 12, color: "var(--muted-foreground)" }}>
          {future ? "Nothing is on the schedule for" : "Nothing happened during"} {bucketLabel(bucket)}.
        </div>
      </div>
    );
  }

  return (
    <>
      <div style={{ paddingTop: 4 }}>
        <EventRail winStart={winStart} events={events} nowInWindow={nowInWindow} nowFrac={nowFrac} onPick={onPickEvent} />
      </div>

      {/* Legend — identical style to the 24h legend (gap / font / colour) */}
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "flex-start", gap: 16, flexWrap: "wrap",
        padding: "7px 16px 16px", borderTop: "1px solid var(--border)", marginTop: 4,
      }}>
        {EV_ORDER.map((k) => (
          <div key={k} style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <Glyph shape={EV_CFG[k].shape} color={EV_CFG[k].color} size={11} />
            <span style={{ fontSize: 11, fontWeight: 600, color: "var(--foreground)" }}>{EV_CFG[k].label}</span>
          </div>
        ))}
      </div>
    </>
  );
}

export default MapTimeline;

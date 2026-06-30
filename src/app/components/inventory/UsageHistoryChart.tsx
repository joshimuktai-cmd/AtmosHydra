/**
 * UsageHistoryChart — shared health/uptime chart for inventory detail panels.
 *
 * Each day is a full 24h column on an "Hours / day" axis: the bottom is ACTIVE
 * uptime (green) and the top is DOWNTIME (red). Everything plotted is hours, so
 * the axis and the colours stay consistent — green is always the base, red only
 * ever means downtime, and a taller red cap = a worse day, which keeps the eye
 * on the non-active zone. A dashed "healthy minimum uptime" line and a downtime
 * summary add context. X labels are real calendar dates.
 *
 * Data is a per-day active-hours array (oldest → today); `usageHours(id)`
 * produces a deterministic 30-day series so a record always renders the same.
 */
import { useState } from "react";
import { EdgeSelect } from "../shared/EdgeSelect";

const FG = "'Figtree', sans-serif";
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function usageHash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = ((h << 5) - h + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

/** Deterministic daily active-hours history (default 30 days, 5–24 h/day). */
export function usageHours(id: string, days = 30): number[] {
  return Array.from({ length: days }, (_, i) => 5 + (usageHash(`${id}#${i}`) % 20));
}

const MAX_H = 24;
const Y_TICKS = [24, 18, 12, 6, 0];
const CHART_H = 140;

const UPTIME = "#17B26A";   // green — active hours (always the base)
const DOWNTIME = "#F04438"; // red — downtime hours (always on top); height encodes amount

export function UsageHistoryChart({ data }: { data: number[] }) {
  const [range, setRange] = useState("7");
  const n = range === "7" ? 7 : range === "15" ? 15 : 30;
  const series = data.slice(-n);

  // Real calendar labels — the last bar is today, earlier bars step back a day.
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const dateFor = (daysAgo: number) => { const d = new Date(today); d.setDate(d.getDate() - daysAgo); return d; };
  const dateFull = (daysAgo: number) => { const d = dateFor(daysAgo); return `${d.getDate()} ${MON[d.getMonth()]}`; };
  const xLabel = (daysAgo: number): string => {
    const d = dateFor(daysAgo);
    if (n <= 7) return dateFull(daysAgo);                              // 12 Jun
    if (n <= 15) return daysAgo % 2 === 0 ? String(d.getDate()) : "";  // 12, 14, …
    return daysAgo % 5 === 0 ? dateFull(daysAgo) : "";                 // 5 Jun
  };

  const avgUp = series.length ? Math.round(series.reduce((s, h) => s + h, 0) / series.length) : 0;
  const avgDown = MAX_H - avgUp;
  const upPct = Math.round((avgUp / MAX_H) * 100);

  return (
    <div style={{ marginTop: 4 }}>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, marginBottom: 24 }}>
        <div>
          <div style={{ fontSize: 12, color: "var(--muted-foreground)", fontFamily: FG }}>History · uptime vs downtime</div>
          <div style={{ fontSize: 11, fontFamily: FG, marginTop: 3, color: "var(--muted-foreground)", fontWeight: 600 }}>
            {upPct}% avg uptime · ~{avgDown}h downtime / day
          </div>
        </div>
        <div style={{ width: 150, flexShrink: 0 }}>
          <EdgeSelect value={range} onChange={setRange} height={36}
            options={[
              { label: "Last 7 days", value: "7" },
              { label: "Last 15 days", value: "15" },
              { label: "1 Month", value: "30" },
            ]} />
        </div>
      </div>

      {/* Plot — Y axis title + ticks · gridlines + stacked bars */}
      <div style={{ display: "flex", alignItems: "stretch", gap: 8 }}>
        {/* Y axis title (rotated) */}
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "center",
          writingMode: "vertical-rl", transform: "rotate(180deg)",
          fontSize: 11, fontWeight: 500, color: "var(--muted-foreground)", fontFamily: FG, height: CHART_H,
        }}>Hours / day</div>

        {/* Y tick labels */}
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", height: CHART_H }}>
          {Y_TICKS.map((t) => (
            <div key={t} style={{ fontSize: 10, color: "var(--muted-foreground)", fontFamily: FG, lineHeight: 1, textAlign: "right", minWidth: 16 }}>{t}</div>
          ))}
        </div>

        {/* Plot area + X labels */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ position: "relative", height: CHART_H }}>
            {/* gridlines */}
            {Y_TICKS.map((t) => (
              <div key={t} style={{
                position: "absolute", left: 0, right: 0, bottom: `${(t / MAX_H) * 100}%`,
                borderTop: "1px solid var(--border)", opacity: t === 0 ? 1 : 0.5,
              }} />
            ))}

            {/* stacked bars: uptime (green, base) + downtime (red, top) */}
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "stretch", gap: n > 15 ? 2 : n > 7 ? 4 : 8 }}>
              {series.map((h, i) => {
                const daysAgo = series.length - 1 - i;
                const down = MAX_H - h;
                const downColor = down > 0 ? DOWNTIME : "transparent";
                return (
                  <div key={i} title={`${dateFull(daysAgo)} · ${h}h up · ${down}h down`}
                    style={{ flex: 1, minWidth: 0, height: "100%", display: "flex", justifyContent: "center" }}>
                    <div style={{ width: "100%", maxWidth: n > 15 ? 9 : 16, height: "100%", display: "flex", flexDirection: "column", borderRadius: "3px 3px 0 0", overflow: "hidden" }}>
                      <div style={{ height: `${(down / MAX_H) * 100}%`, backgroundColor: downColor }} />
                      <div style={{ height: `${(h / MAX_H) * 100}%`, backgroundColor: UPTIME }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* X tick labels (dates) */}
          <div style={{ display: "flex", gap: n > 15 ? 2 : n > 7 ? 4 : 8, marginTop: 6 }}>
            {series.map((_, i) => (
              <div key={i} style={{ flex: 1, minWidth: 0, textAlign: "center", fontSize: 9, color: "var(--muted-foreground)", fontFamily: FG, whiteSpace: "nowrap", overflow: "hidden" }}>
                {xLabel(series.length - 1 - i)}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Legend */}
      <div style={{ display: "flex", gap: 16, justifyContent: "center", alignItems: "center", marginTop: 14, flexWrap: "wrap" }}>
        {[{ c: UPTIME, l: "Uptime" }, { c: DOWNTIME, l: "Downtime" }].map((e) => (
          <span key={e.l} style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 11, color: "var(--muted-foreground)", fontFamily: FG }}>
            <span style={{ width: 10, height: 10, borderRadius: 2, backgroundColor: e.c }} />
            {e.l}
          </span>
        ))}
      </div>
    </div>
  );
}

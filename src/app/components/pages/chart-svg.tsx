/**
 * Hybrid HTML + SVG chart primitives — Figma-export friendly.
 *
 *   • Shapes (bars, slices, paths, circles, gridlines) → SVG.
 *   • Every text label (ticks, categories, values, legends) → HTML divs
 *     positioned absolutely.
 *
 *   Bars are placed in equal-width SLOTS across the inner width — never
 *   clustered in the middle. Labels live in the same slot so they never
 *   bleed into a neighbour.
 */

import React from "react";

const FG = "'Figtree', sans-serif";

/* =========================================================================
   THEME TOKENS
   ========================================================================= */
const TXT_TICK   = 10;
const TXT_LABEL  = 10;
const TXT_VALUE  = 11;
const COL_AXIS   = "#64748b";
const COL_GRID   = "#e2e8f0";
const COL_VAL    = "#101828";

/* =========================================================================
   UTILITIES
   ========================================================================= */
function niceTicks(maxValue: number, count = 4): number[] {
  if (maxValue <= 0) return [0, 1];
  const raw = maxValue / count;
  const pow10 = Math.pow(10, Math.floor(Math.log10(raw)));
  const norm = raw / pow10;
  const nice = norm < 1.5 ? 1 : norm < 3 ? 2 : norm < 7 ? 5 : 10;
  const step = nice * pow10;
  const top = Math.ceil(maxValue / step) * step;
  const ticks: number[] = [];
  for (let v = 0; v <= top + step / 2; v += step) ticks.push(Math.round(v * 1000) / 1000);
  return ticks;
}

function fmtCompact(n: number): string {
  if (Math.abs(n) >= 1_000_000) return (n / 1_000_000).toFixed(1).replace(/\.0$/, "") + "M";
  if (Math.abs(n) >= 1_000)     return (n / 1_000).toFixed(1).replace(/\.0$/, "") + "k";
  return String(n);
}

const labelBase: React.CSSProperties = {
  position: "absolute",
  fontFamily: FG,
  pointerEvents: "none",
};

/* =========================================================================
   VBAR — vertical bar chart, equal-slot distribution
   ========================================================================= */
export interface VBarItem {
  label: string;
  value: number;
  color?: string;
  topText?: string;
}

export function VBar({
  width, height, items,
  defaultColor = "#9333ea",
  showValues = true,
  showXAxis = true,
  showYAxis = true,
  formatValue = (n) => fmtCompact(n),
  formatTick  = (n) => fmtCompact(n),
  maxBarWidth = 44,
}: {
  width: number; height: number;
  items: VBarItem[];
  defaultColor?: string;
  showValues?: boolean;
  showXAxis?: boolean;
  showYAxis?: boolean;
  formatValue?: (n: number) => string;
  formatTick?:  (n: number) => string;
  maxBarWidth?: number;
}) {
  const padTop    = showValues ? 22 : 8;
  const padBottom = showXAxis  ? 24 : 4;
  const padLeft   = showYAxis  ? 32 : 4;
  const padRight  = 8;
  const innerW    = Math.max(0, width  - padLeft - padRight);
  const innerH    = Math.max(0, height - padTop  - padBottom);
  if (innerW <= 0 || innerH <= 0 || items.length === 0) {
    return <div style={{ width, height }} />;
  }

  const max   = Math.max(0.0001, ...items.map((i) => i.value));
  const ticks = niceTicks(max, 4);
  const yMax  = ticks[ticks.length - 1] || 1;

  /* Equal-slot distribution: each bar owns slotWidth = innerW / n */
  const n = items.length;
  const slotWidth = innerW / n;
  const barWidth  = Math.min(maxBarWidth, slotWidth * 0.65);
  const labelFont = slotWidth >= 60 ? TXT_LABEL : slotWidth >= 44 ? 9 : 8;
  const xForBar  = (i: number) => padLeft + i * slotWidth + (slotWidth - barWidth) / 2;

  return (
    <div style={{ position: "relative", width, height }}>
      {/* SVG: gridlines + bars */}
      <svg
        width={width} height={height}
        style={{ display: "block", position: "absolute", left: 0, top: 0 }}
      >
        {showYAxis && ticks.map((t, i) => {
          const y = padTop + innerH - (t / yMax) * innerH;
          return (
            <line key={i}
              x1={padLeft} x2={padLeft + innerW} y1={y} y2={y}
              stroke={COL_GRID} strokeDasharray="2 4" strokeWidth="1"
            />
          );
        })}
        {items.map((it, i) => {
          const h = (it.value / yMax) * innerH;
          const x = xForBar(i);
          const y = padTop + innerH - h;
          const c = it.color ?? defaultColor;
          return (
            <rect key={i}
              x={x} y={y}
              width={barWidth} height={Math.max(0, h)}
              fill={c} rx={3}
            />
          );
        })}
      </svg>

      {/* HTML: y-axis tick labels */}
      {showYAxis && ticks.map((t, i) => {
        const y = padTop + innerH - (t / yMax) * innerH;
        return (
          <div key={i} style={{
            ...labelBase,
            left: 0, top: y - 7,
            width: padLeft - 4,
            textAlign: "right",
            fontSize: TXT_TICK, color: COL_AXIS,
            lineHeight: "14px",
          }}>
            {formatTick(t)}
          </div>
        );
      })}

      {/* HTML: top value label + x-axis label per slot */}
      {items.map((it, i) => {
        const h = (it.value / yMax) * innerH;
        const slotLeft = padLeft + i * slotWidth;
        const yBarTop = padTop + innerH - h;
        return (
          <React.Fragment key={i}>
            {showValues && it.value > 0 && (
              <div style={{
                ...labelBase,
                left: slotLeft, top: yBarTop - 18,
                width: slotWidth,
                textAlign: "center",
                fontSize: TXT_VALUE, fontWeight: 600,
                color: COL_VAL, lineHeight: "14px",
                whiteSpace: "nowrap",
              }}>
                {it.topText ?? formatValue(it.value)}
              </div>
            )}
            {showXAxis && (
              <div style={{
                ...labelBase,
                left: slotLeft, top: padTop + innerH + 6,
                width: slotWidth,
                textAlign: "center",
                fontSize: labelFont, color: COL_AXIS,
                lineHeight: "14px",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
                paddingLeft: 4, paddingRight: 4,
                boxSizing: "border-box",
              }}>
                {it.label}
              </div>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}

/* =========================================================================
   VBAR STACKED — same slot distribution
   ========================================================================= */
export function VBarStacked({
  width, height, categories, series,
  showValues = false,
  showXAxis = true,
  showYAxis = true,
  formatValue = (n) => fmtCompact(n),
  maxBarWidth = 56,
}: {
  width: number; height: number;
  categories: string[];
  series:    { name: string; color: string; values: number[] }[];
  showValues?: boolean;
  showXAxis?: boolean;
  showYAxis?: boolean;
  formatValue?: (n: number) => string;
  maxBarWidth?: number;
}) {
  const padTop    = showValues ? 18 : 8;
  const padBottom = showXAxis  ? 24 : 4;
  const padLeft   = showYAxis  ? 32 : 4;
  const padRight  = 8;
  const innerW    = Math.max(0, width  - padLeft - padRight);
  const innerH    = Math.max(0, height - padTop  - padBottom);
  if (innerW <= 0 || innerH <= 0 || categories.length === 0) {
    return <div style={{ width, height }} />;
  }

  const totals = categories.map((_, c) => series.reduce((s, ser) => s + (ser.values[c] ?? 0), 0));
  const max = Math.max(0.0001, ...totals);
  const ticks = niceTicks(max, 4);
  const yMax = ticks[ticks.length - 1] || 1;

  const n = categories.length;
  const slotWidth = innerW / n;
  const barWidth = Math.min(maxBarWidth, slotWidth * 0.6);
  const labelFont = slotWidth >= 80 ? TXT_LABEL : slotWidth >= 56 ? 9 : 8;
  const xForBar = (i: number) => padLeft + i * slotWidth + (slotWidth - barWidth) / 2;

  return (
    <div style={{ position: "relative", width, height }}>
      {/* SVG */}
      <svg
        width={width} height={height}
        style={{ display: "block", position: "absolute", left: 0, top: 0 }}
      >
        {showYAxis && ticks.map((t, i) => {
          const y = padTop + innerH - (t / yMax) * innerH;
          return <line key={i} x1={padLeft} x2={padLeft + innerW} y1={y} y2={y} stroke={COL_GRID} strokeDasharray="2 4" strokeWidth="1" />;
        })}
        {categories.map((cat, c) => {
          const x = xForBar(c);
          let cum = 0;
          return (
            <g key={cat}>
              {series.map((ser) => {
                const v = ser.values[c] ?? 0;
                if (v <= 0) return null;
                const h = (v / yMax) * innerH;
                cum += v;
                const y = padTop + innerH - (cum / yMax) * innerH;
                return <rect key={ser.name} x={x} y={y} width={barWidth} height={Math.max(0, h)} fill={ser.color} rx={2} />;
              })}
            </g>
          );
        })}
      </svg>

      {/* HTML: y-tick labels */}
      {showYAxis && ticks.map((t, i) => {
        const y = padTop + innerH - (t / yMax) * innerH;
        return (
          <div key={i} style={{
            ...labelBase,
            left: 0, top: y - 7,
            width: padLeft - 4,
            textAlign: "right",
            fontSize: TXT_TICK, color: COL_AXIS, lineHeight: "14px",
          }}>
            {fmtCompact(t)}
          </div>
        );
      })}

      {/* HTML: total labels + category labels */}
      {categories.map((cat, c) => {
        const slotLeft = padLeft + c * slotWidth;
        const total = totals[c];
        const yTop = padTop + innerH - (total / yMax) * innerH;
        return (
          <React.Fragment key={cat}>
            {showValues && total > 0 && (
              <div style={{
                ...labelBase,
                left: slotLeft, top: yTop - 16,
                width: slotWidth,
                textAlign: "center",
                fontSize: TXT_VALUE, fontWeight: 600,
                color: COL_VAL, lineHeight: "14px",
                whiteSpace: "nowrap",
              }}>
                {formatValue(total)}
              </div>
            )}
            {showXAxis && (
              <div style={{
                ...labelBase,
                left: slotLeft, top: padTop + innerH + 6,
                width: slotWidth,
                textAlign: "center",
                fontSize: labelFont, color: COL_AXIS, lineHeight: "14px",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
                paddingLeft: 4, paddingRight: 4,
                boxSizing: "border-box",
              }}>
                {cat}
              </div>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}

/* =========================================================================
   HBAR — horizontal bar chart with deterministic columns
   ========================================================================= */
export interface HBarItem {
  label: string;
  value: number;
  color?: string;
  trailing?: string;
}

export function HBar({
  width, height, items,
  defaultColor   = "#9333ea",
  showValues     = true,
  formatValue    = (n) => fmtCompact(n),
  labelWidth     = 130,
  trailingWidth  = 0,
  maxBarHeight   = 14,
  rowHeight      = 28,
  maxValue,
}: {
  width: number; height: number;
  items: HBarItem[];
  defaultColor?: string;
  showValues?: boolean;
  formatValue?: (n: number) => string;
  labelWidth?: number;
  trailingWidth?: number;
  maxBarHeight?: number;
  rowHeight?: number;
  maxValue?: number;
}) {
  const padTop    = 6;
  const padBottom = 6;
  const valueW    = showValues ? 50 : 0;
  const gutter    = 8;             // space between label / bar / value blocks
  const innerW    = Math.max(0, width - labelWidth - valueW - trailingWidth - gutter * 2);
  if (innerW <= 0 || items.length === 0) return <div style={{ width, height }} />;

  const dataMax = Math.max(0.0001, ...items.map((i) => i.value));
  const max = Math.max(dataMax, maxValue ?? 0);

  // Always centre rows vertically when there's spare height.
  const totalH = items.length * rowHeight;
  const startY = padTop + Math.max(0, (height - padTop - padBottom - totalH) / 2);

  const barAreaLeft = labelWidth + gutter;
  const valueLeft   = barAreaLeft + innerW + gutter;

  return (
    <div style={{ position: "relative", width, height }}>
      {/* SVG: bars only (one rect per row) */}
      <svg
        width={width} height={height}
        style={{ display: "block", position: "absolute", left: 0, top: 0 }}
      >
        {items.map((it, i) => {
          const yRow = startY + i * rowHeight;
          const yBar = yRow + (rowHeight - maxBarHeight) / 2;
          const w = (it.value / max) * innerW;
          const c = it.color ?? defaultColor;
          return (
            <rect key={i}
              x={barAreaLeft} y={yBar}
              width={Math.max(0, w)} height={maxBarHeight}
              fill={c} rx={3}
            />
          );
        })}
      </svg>

      {/* HTML: per-row label / value / trailing */}
      {items.map((it, i) => {
        const yRow = startY + i * rowHeight;
        const yText = yRow + (rowHeight - 14) / 2;
        const w = (it.value / max) * innerW;
        return (
          <React.Fragment key={i}>
            {/* left label */}
            <div style={{
              ...labelBase,
              left: 0, top: yText,
              width: labelWidth,
              paddingRight: 4,
              textAlign: "right",
              fontSize: TXT_LABEL, fontWeight: 500,
              color: COL_VAL, lineHeight: "14px",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
              boxSizing: "border-box",
            }}>
              {it.label}
            </div>
            {/* value (immediately after the bar end) */}
            {showValues && (
              <div style={{
                ...labelBase,
                left: valueLeft,
                top: yText,
                width: valueW,
                textAlign: "left",
                fontSize: TXT_VALUE, fontWeight: 600,
                color: COL_VAL, lineHeight: "14px",
                whiteSpace: "nowrap",
              }}>
                {formatValue(it.value)}
              </div>
            )}
            {/* trailing label, right-edge anchored */}
            {it.trailing && trailingWidth > 0 && (
              <div style={{
                ...labelBase,
                right: 0, top: yText,
                width: trailingWidth,
                paddingRight: 4,
                textAlign: "right",
                fontSize: TXT_TICK, color: COL_AXIS,
                lineHeight: "14px",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
                boxSizing: "border-box",
              }}>
                {it.trailing}
              </div>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}

/* =========================================================================
   DONUT
   ========================================================================= */
export function Donut({
  width, height, items,
  innerRatio = 0.55,
  legend = true,
  legendCols = 2,
}: {
  width: number; height: number;
  items: { name: string; value: number; color: string }[];
  innerRatio?: number;
  legend?: boolean;
  legendCols?: number;
}) {
  const total = items.reduce((s, it) => s + it.value, 0);
  if (total <= 0) return <div style={{ width, height }} />;

  const legendRows = legend ? Math.ceil(items.length / legendCols) : 0;
  const legendH = legend ? legendRows * 18 + 8 : 0;
  const chartH = Math.max(0, height - legendH);

  const cx = width / 2;
  const cy = chartH / 2 + 4;
  const rOuter = Math.max(20, Math.min(width, chartH) / 2 - 8);
  const rInner = rOuter * innerRatio;

  let angle = -Math.PI / 2;
  const slices = items.map((it) => {
    const span = (it.value / total) * Math.PI * 2;
    const a0 = angle;
    const a1 = angle + span;
    angle = a1;
    return { ...it, a0, a1, span };
  });

  function arc(a0: number, a1: number, ro: number, ri: number) {
    const sx0 = cx + ro * Math.cos(a0);
    const sy0 = cy + ro * Math.sin(a0);
    const sx1 = cx + ro * Math.cos(a1);
    const sy1 = cy + ro * Math.sin(a1);
    const ix1 = cx + ri * Math.cos(a1);
    const iy1 = cy + ri * Math.sin(a1);
    const ix0 = cx + ri * Math.cos(a0);
    const iy0 = cy + ri * Math.sin(a0);
    const large = a1 - a0 > Math.PI ? 1 : 0;
    return `M ${sx0} ${sy0} A ${ro} ${ro} 0 ${large} 1 ${sx1} ${sy1} L ${ix1} ${iy1} A ${ri} ${ri} 0 ${large} 0 ${ix0} ${iy0} Z`;
  }

  return (
    <div style={{ position: "relative", width, height }}>
      <svg
        width={width} height={chartH}
        style={{ display: "block", position: "absolute", left: 0, top: 0 }}
      >
        {slices.map((s, i) => (
          <path key={i} d={arc(s.a0, s.a1, rOuter, rInner)} fill={s.color} />
        ))}
      </svg>

      {legend && (
        <div style={{
          position: "absolute", left: 8, top: chartH + 4,
          width: width - 16,
          display: "grid",
          gridTemplateColumns: `repeat(${legendCols}, 1fr)`,
          gap: "4px 16px",
          fontFamily: FG,
        }}>
          {items.map((it, i) => (
            <div key={i} style={{
              display: "flex", alignItems: "center", gap: 8,
              minWidth: 0,
              fontSize: TXT_TICK, color: COL_AXIS,
              lineHeight: "14px",
            }}>
              <span style={{
                width: 8, height: 8, borderRadius: 2,
                backgroundColor: it.color, flexShrink: 0,
              }} />
              <span style={{
                flex: 1, minWidth: 0,
                whiteSpace: "nowrap",
                overflow: "hidden", textOverflow: "ellipsis",
              }}>
                {it.name}
              </span>
              <span style={{ color: COL_VAL, fontWeight: 600, flexShrink: 0 }}>
                {it.value}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* =========================================================================
   LINE MULTI
   ========================================================================= */
export function LineMulti({
  width, height, xLabels, series,
  showXAxis = true,
  showYAxis = true,
  legend = true,
  formatTick = (n) => fmtCompact(n),
}: {
  width: number; height: number;
  xLabels: string[];
  series: { name: string; color: string; values: number[] }[];
  showXAxis?: boolean;
  showYAxis?: boolean;
  legend?: boolean;
  formatTick?: (n: number) => string;
}) {
  const legendH   = legend ? 22 : 0;
  const padTop    = 6 + legendH;
  const padBottom = showXAxis ? 22 : 4;
  const padLeft   = showYAxis ? 32 : 4;
  const padRight  = 8;
  const innerW    = Math.max(0, width  - padLeft - padRight);
  const innerH    = Math.max(0, height - padTop  - padBottom);
  if (innerW <= 0 || innerH <= 0 || xLabels.length < 2) return <div style={{ width, height }} />;

  const allVals = series.flatMap((s) => s.values);
  const max = Math.max(0.0001, ...allVals);
  const ticks = niceTicks(max, 4);
  const yMax = ticks[ticks.length - 1] || 1;

  const stepX = innerW / (xLabels.length - 1);
  const cadence = Math.max(1, Math.ceil(xLabels.length / 6));

  return (
    <div style={{ position: "relative", width, height }}>
      {legend && (
        <div style={{
          position: "absolute", left: padLeft, top: 4,
          display: "flex", gap: 16,
          fontFamily: FG, fontSize: TXT_TICK, color: COL_AXIS,
          lineHeight: "16px",
        }}>
          {series.map((s) => (
            <span key={s.name} style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
              <span style={{ width: 10, height: 2, backgroundColor: s.color, display: "inline-block", borderRadius: 1 }} />
              {s.name}
            </span>
          ))}
        </div>
      )}

      <svg
        width={width} height={height}
        style={{ display: "block", position: "absolute", left: 0, top: 0 }}
      >
        {showYAxis && ticks.map((t, i) => {
          const y = padTop + innerH - (t / yMax) * innerH;
          return <line key={i} x1={padLeft} x2={padLeft + innerW} y1={y} y2={y} stroke={COL_GRID} strokeDasharray="2 4" strokeWidth="1" />;
        })}
        {series.map((s) => {
          const d = s.values.map((v, i) => {
            const x = padLeft + i * stepX;
            const y = padTop + innerH - (v / yMax) * innerH;
            return `${i === 0 ? "M" : "L"} ${x} ${y}`;
          }).join(" ");
          return (
            <g key={s.name}>
              <path d={d} stroke={s.color} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
              {s.values.map((v, i) => {
                const x = padLeft + i * stepX;
                const y = padTop + innerH - (v / yMax) * innerH;
                return <circle key={i} cx={x} cy={y} r={2} fill={s.color} />;
              })}
            </g>
          );
        })}
      </svg>

      {showYAxis && ticks.map((t, i) => {
        const y = padTop + innerH - (t / yMax) * innerH;
        return (
          <div key={i} style={{
            ...labelBase,
            left: 0, top: y - 7,
            width: padLeft - 4,
            textAlign: "right",
            fontSize: TXT_TICK, color: COL_AXIS, lineHeight: "14px",
          }}>
            {formatTick(t)}
          </div>
        );
      })}

      {showXAxis && xLabels.map((lab, i) => {
        if (i % cadence !== 0 && i !== xLabels.length - 1) return null;
        const x = padLeft + i * stepX;
        return (
          <div key={i} style={{
            ...labelBase,
            left: x - 24, top: padTop + innerH + 4,
            width: 48,
            textAlign: "center",
            fontSize: TXT_LABEL, color: COL_AXIS, lineHeight: "14px",
            whiteSpace: "nowrap",
          }}>
            {lab}
          </div>
        );
      })}
    </div>
  );
}

/* =========================================================================
   SCATTER
   ========================================================================= */
export function ScatterPlot({
  width, height, points,
  xLabel, yLabel,
  defaultColor = "#9333ea",
  formatTickX = (n) => fmtCompact(n),
  formatTickY = (n) => fmtCompact(n),
}: {
  width: number; height: number;
  points: { x: number; y: number; color?: string; size?: number }[];
  xLabel?: string;
  yLabel?: string;
  defaultColor?: string;
  formatTickX?: (n: number) => string;
  formatTickY?: (n: number) => string;
}) {
  const padTop    = 8;
  const padBottom = xLabel ? 30 : 22;
  const padLeft   = yLabel ? 44 : 32;
  const padRight  = 10;
  const innerW    = Math.max(0, width  - padLeft - padRight);
  const innerH    = Math.max(0, height - padTop  - padBottom);
  if (innerW <= 0 || innerH <= 0 || points.length === 0) return <div style={{ width, height }} />;

  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  const xMaxV = Math.max(0.0001, ...xs);
  const yMaxV = Math.max(0.0001, ...ys);
  const xTicks = niceTicks(xMaxV, 4);
  const yTicks = niceTicks(yMaxV, 4);
  const xMax = xTicks[xTicks.length - 1] || 1;
  const yMax = yTicks[yTicks.length - 1] || 1;

  return (
    <div style={{ position: "relative", width, height }}>
      <svg
        width={width} height={height}
        style={{ display: "block", position: "absolute", left: 0, top: 0 }}
      >
        {yTicks.map((t, i) => {
          const y = padTop + innerH - (t / yMax) * innerH;
          return <line key={i} x1={padLeft} x2={padLeft + innerW} y1={y} y2={y} stroke={COL_GRID} strokeDasharray="2 4" strokeWidth="1" />;
        })}
        {xTicks.map((t, i) => {
          const x = padLeft + (t / xMax) * innerW;
          return <line key={i} x1={x} x2={x} y1={padTop} y2={padTop + innerH} stroke={COL_GRID} strokeDasharray="2 4" strokeWidth="1" />;
        })}
        {points.map((p, i) => {
          const cx = padLeft + (p.x / xMax) * innerW;
          const cy = padTop + innerH - (p.y / yMax) * innerH;
          const r = p.size ?? 4;
          return <circle key={i} cx={cx} cy={cy} r={r} fill={p.color ?? defaultColor} fillOpacity={0.8} />;
        })}
      </svg>

      {yTicks.map((t, i) => {
        const y = padTop + innerH - (t / yMax) * innerH;
        return (
          <div key={i} style={{
            ...labelBase,
            left: 0, top: y - 7,
            width: padLeft - 4,
            textAlign: "right",
            fontSize: TXT_TICK, color: COL_AXIS, lineHeight: "14px",
          }}>
            {formatTickY(t)}
          </div>
        );
      })}
      {xTicks.map((t, i) => {
        const x = padLeft + (t / xMax) * innerW;
        return (
          <div key={i} style={{
            ...labelBase,
            left: x - 24, top: padTop + innerH + 4,
            width: 48,
            textAlign: "center",
            fontSize: TXT_TICK, color: COL_AXIS, lineHeight: "14px",
            whiteSpace: "nowrap",
          }}>
            {formatTickX(t)}
          </div>
        );
      })}

      {xLabel && (
        <div style={{
          ...labelBase,
          left: padLeft, top: height - 16,
          width: innerW,
          textAlign: "center",
          fontSize: TXT_TICK, color: COL_AXIS, lineHeight: "14px",
          whiteSpace: "nowrap",
        }}>
          {xLabel}
        </div>
      )}
      {yLabel && (
        <div style={{
          ...labelBase,
          left: 4, top: padTop + innerH / 2,
          width: 12,
          textAlign: "center",
          fontSize: TXT_TICK, color: COL_AXIS, lineHeight: "14px",
          whiteSpace: "nowrap",
          transform: "rotate(-90deg)",
          transformOrigin: "left center",
        }}>
          {yLabel}
        </div>
      )}
    </div>
  );
}

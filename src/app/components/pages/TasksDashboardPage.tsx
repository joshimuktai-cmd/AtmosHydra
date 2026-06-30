/**
 * TasksDashboardPage — operator throughput, SLA, mission velocity.
 *
 * Layout:
 *   • KPI strip (6)
 *   • SLA banner (only when at risk)
 *   • Row : funnel bar chart  ·  action-type donut
 *   • Row : operator performance table (full width)
 *   • Row : mission velocity bars  ·  acceptance / oldest table
 *   • Row : recent outcomes ribbon table
 */

import React, { useMemo } from "react";
import { AlertTriangle } from "lucide-react";
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip as RTooltip, Cell, PieChart, Pie, Legend, LabelList,
} from "recharts";
import {
  Panel, StatStrip, Pill, InsightCallout, CHART, thresholdColor,
  DataTable, THead, TR, TD,
} from "./dashboard-primitives";
import { operationalTasks, missions } from "../../data/mock-data";

const FG = "'Figtree', sans-serif";

/* Categorise a task's note → action class */
function categorizeAction(note: string | undefined): string {
  if (!note) return "Other";
  const n = note.toLowerCase();
  if (/jamm/.test(n))                                   return "Jamming";
  if (/interceptor|launch|strike/.test(n))              return "Interceptor";
  if (/manual|engagement\s*prep/.test(n))               return "Manual Prep";
  if (/withdraw|abort/.test(n))                         return "Withdraw";
  if (/track|sensor|recon|isr/.test(n))                 return "Track / ISR";
  return "Other";
}

const stateLabel = (s: string) =>
  s.toLowerCase().replace(/_/g, " ").replace(/\b\w/g, (m) => m.toUpperCase());

export function TasksDashboardPage() {
  /* ----- Core derivations ----- */
  const total      = operationalTasks.length;
  const pending    = operationalTasks.filter((t) => t.state === "PENDING_ACCEPTANCE");
  const dispatched = operationalTasks.filter((t) => t.state === "DISPATCHED");
  const inFlight   = operationalTasks.filter((t) =>
    t.state === "IN_PROGRESS" || t.state === "ACCEPTED" || t.state === "DISPATCHED",
  );
  const closed     = operationalTasks.filter((t) => t.outcome === "SUCCESS" || t.outcome === "FAILURE");
  const successes  = closed.filter((t) => t.outcome === "SUCCESS").length;
  const failures   = closed.filter((t) => t.outcome === "FAILURE").length;
  const successRate = closed.length ? Math.round((successes / closed.length) * 100) : 0;

  // Funnel
  const stageDispatched   = total;
  const stageResolvedAcc  = total - operationalTasks.filter((t) => t.state === "DISPATCHED" || t.state === "PENDING_ACCEPTANCE").length;
  const stageEngaged      = operationalTasks.filter((t) =>
    t.state === "IN_PROGRESS" || t.state === "COMPLETED" || t.state === "INTERRUPTED",
  ).length;
  const stageClosed       = operationalTasks.filter((t) =>
    t.state === "COMPLETED" || t.state === "INTERRUPTED" || t.state === "EXPIRED",
  ).length;
  const stageSuccess      = successes;

  const funnelData = [
    { stage: "Dispatched", count: stageDispatched,  fill: CHART.neutral },
    { stage: "Past Accept",count: stageResolvedAcc, fill: CHART.primary },
    { stage: "Engaged",    count: stageEngaged,     fill: CHART.cyan },
    { stage: "Closed",     count: stageClosed,      fill: CHART.warning },
    { stage: "Successful", count: stageSuccess,     fill: CHART.success },
  ];

  // SLA breach
  const slaBreach = pending.filter((t) => (t.timer_remaining_sec ?? Infinity) < 60);
  const acceptanceMedian = (() => {
    const samples = pending.map((t) => t.timer_remaining_sec ?? 0).sort((a, b) => a - b);
    return samples.length ? samples[Math.floor(samples.length / 2)] : null;
  })();

  /* ----- Operator performance table ----- */
  const operatorPerf = useMemo(() => {
    const m: Record<string, { name: string; active: number; success: number; failure: number }> = {};
    for (const t of operationalTasks) {
      if (!m[t.assignee]) m[t.assignee] = { name: t.assignee, active: 0, success: 0, failure: 0 };
      if (t.outcome === "SUCCESS") m[t.assignee].success++;
      else if (t.outcome === "FAILURE") m[t.assignee].failure++;
      else m[t.assignee].active++;
    }
    return Object.values(m).map((o) => {
      const closed = o.success + o.failure;
      const total = o.active + closed;
      return {
        ...o,
        closed,
        total,
        rate: closed > 0 ? Math.round((o.success / closed) * 100) : null,
      };
    }).sort((a, b) => b.total - a.total);
  }, []);

  /* ----- Action-type pie ----- */
  const actionData = useMemo(() => {
    const m: Record<string, number> = {};
    for (const t of operationalTasks) {
      const cat = categorizeAction(t.note);
      m[cat] = (m[cat] || 0) + 1;
    }
    return Object.entries(m).map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, []);

  /* ----- Mission velocity ----- */
  const missionVelocity = useMemo(() => {
    const m: Record<string, { mission: string; total: number; done: number }> = {};
    for (const t of operationalTasks) {
      if (!m[t.linked_mission_id]) m[t.linked_mission_id] = { mission: t.linked_mission_id, total: 0, done: 0 };
      m[t.linked_mission_id].total++;
      if (t.state === "COMPLETED") m[t.linked_mission_id].done++;
    }
    return Object.values(m).map((row) => {
      const mission = missions.find((mm) => mm.id === row.mission);
      return {
        mission: row.mission,
        name: mission?.name ?? row.mission,
        pct: row.total > 0 ? Math.round((row.done / row.total) * 100) : 0,
        total: row.total,
        done: row.done,
      };
    }).sort((a, b) => a.pct - b.pct);
  }, []);

  /* ----- Acceptance queue (sorted) ----- */
  const acceptanceQueue = [...pending].sort((a, b) => (a.timer_remaining_sec ?? 0) - (b.timer_remaining_sec ?? 0));

  /* ----- Recent outcomes table ----- */
  const recentOutcomes = useMemo(() => {
    return operationalTasks.filter((t) =>
      t.state === "COMPLETED" || t.state === "INTERRUPTED" || t.state === "EXPIRED",
    ).slice().reverse();
  }, []);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, fontFamily: FG }}>
      {/* === STAT STRIP === */}
      <StatStrip items={[
        { label: "In Flight",         value: inFlight.length, hint: `${pending.length} awaiting accept · ${dispatched.length} just dispatched` },
        { label: "SLA Risk",          value: slaBreach.length, tone: slaBreach.length > 0 ? "danger" : "good", hint: slaBreach.length > 0 ? "< 60s on timer" : "all within window" },
        { label: "Acceptance Median", value: acceptanceMedian == null ? "—" : `${acceptanceMedian}s`, hint: "pending queue" },
        { label: "Conversion",        value: stageDispatched ? `${Math.round((stageEngaged / stageDispatched) * 100)}%` : "—", hint: `${stageEngaged}/${stageDispatched} engaged` },
        { label: "Success Rate",      value: closed.length ? `${successRate}%` : "—", hint: `${successes}/${closed.length} closed`, tone: successRate >= 50 ? "good" : "warn" },
        { label: "Failure Burden",    value: failures, hint: failures > 0 ? "see outcome table" : "clean window", tone: failures > 0 ? "warn" : "good" },
      ]} />

      {slaBreach.length > 0 && (
        <InsightCallout tone="danger" icon={<AlertTriangle style={{ width: 14, height: 14 }} />}>
          <strong>{slaBreach.length} task{slaBreach.length > 1 ? "s" : ""} will auto-fail in &lt;60s.</strong>{" "}
          {slaBreach.map((t) => `${t.id} (${t.assignee}, ${t.timer_remaining_sec}s)`).join(" · ")}
        </InsightCallout>
      )}

      {/* === ROW: FUNNEL BAR + ACTION PIE === */}
      <div style={{ display: "grid", gridTemplateColumns: "3fr 2fr", gap: 16 }}>
        <Panel title="Throughput funnel" subtitle="Conversion across the task lifecycle">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={funnelData} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
              <CartesianGrid {...CHART.grid} vertical={false} />
              <XAxis dataKey="stage" tick={CHART.tick} axisLine={false} tickLine={false} />
              <YAxis tick={CHART.tick} axisLine={false} tickLine={false} allowDecimals={false} />
              <RTooltip contentStyle={CHART.tooltip} cursor={{ fill: "color-mix(in srgb, var(--foreground) 4%, transparent)" }} />
              <Bar dataKey="count" radius={[3, 3, 0, 0]} maxBarSize={32}>
                {funnelData.map((d, i) => <Cell key={i} fill={d.fill} />)}
                <LabelList dataKey="count" position="top" style={{ fontSize: 12, fontWeight: 600, fill: "var(--foreground)", fontFamily: FG }} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Panel>

        <Panel title="Action mix" subtitle="Categorised from task notes">
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={actionData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={80}
                paddingAngle={2}
                strokeWidth={0}
              >
                {actionData.map((_, i) => (
                  <Cell key={i} fill={CHART.palette[i % CHART.palette.length]} />
                ))}
              </Pie>
              <RTooltip contentStyle={CHART.tooltip} />
              <Legend
                verticalAlign="bottom"
                iconType="circle"
                iconSize={7}
                wrapperStyle={CHART.legend}
              />
            </PieChart>
          </ResponsiveContainer>
        </Panel>
      </div>

      {/* === OPERATOR PERFORMANCE TABLE === */}
      <Panel title="Operator performance" subtitle="Active load + closure outcomes per assignee" padded={false}>
        <DataTable>
          <THead columns={[
            { label: "Operator" },
            { label: "Active",  align: "right", width: 90 },
            { label: "Success", align: "right", width: 90 },
            { label: "Failure", align: "right", width: 90 },
            { label: "Closed",  align: "right", width: 80 },
            { label: "Rate",    align: "right", width: 80 },
            { label: "Status",  align: "right", width: 130 },
          ]} />
          <tbody>
            {operatorPerf.map((op, i) => {
              const rateColor = op.rate == null ? "var(--muted-foreground)"
                : op.rate >= 75 ? "var(--chart-green)"
                : op.rate >= 50 ? "var(--chart-amber)"
                : "var(--chart-red)";
              return (
                <TR key={op.name} last={i === operatorPerf.length - 1}>
                  <TD bold>{op.name}</TD>
                  <TD align="right" mono>{op.active}</TD>
                  <TD align="right" mono>
                    {op.success > 0 ? (
                      <span style={{ color: "var(--chart-green)", fontWeight: 600 }}>{op.success}</span>
                    ) : op.success}
                  </TD>
                  <TD align="right" mono>
                    {op.failure > 0 ? (
                      <span style={{ color: "var(--chart-red)", fontWeight: 600 }}>{op.failure}</span>
                    ) : op.failure}
                  </TD>
                  <TD align="right" mono muted>{op.closed}</TD>
                  <TD align="right" mono bold>
                    {op.rate == null
                      ? <span style={{ color: "var(--muted-foreground)" }}>—</span>
                      : <span style={{ color: rateColor }}>{op.rate}%</span>}
                  </TD>
                  <TD align="right">
                    {op.active > 0
                      ? <Pill label="active" color="var(--muted-foreground)" />
                      : <Pill label="idle" color="var(--muted-foreground)" />
                    }
                  </TD>
                </TR>
              );
            })}
          </tbody>
        </DataTable>
      </Panel>

      {/* === ROW: MISSION VELOCITY + ACCEPTANCE/OLDEST === */}
      <div style={{ display: "grid", gridTemplateColumns: "3fr 2fr", gap: 16 }}>
        <Panel title="Mission velocity" subtitle="Percent of tasks completed per mission">
          <ResponsiveContainer width="100%" height={Math.max(160, missionVelocity.length * 40)}>
            <BarChart
              data={missionVelocity}
              layout="vertical"
              margin={{ top: 4, right: 24, bottom: 4, left: 0 }}
            >
              <CartesianGrid {...CHART.grid} horizontal={false} />
              <XAxis type="number" domain={[0, 100]} tick={CHART.tick} axisLine={false} tickLine={false} unit="%" />
              <YAxis type="category" dataKey="name" tick={CHART.tick} axisLine={false} tickLine={false} width={150} />
              <RTooltip contentStyle={CHART.tooltip} cursor={{ fill: "color-mix(in srgb, var(--foreground) 4%, transparent)" }} formatter={(v: any) => [`${v}%`, "Complete"]} />
              <Bar dataKey="pct" radius={[0, 3, 3, 0]} maxBarSize={18}>
                {missionVelocity.map((m, i) => (
                  <Cell key={i} fill={thresholdColor(m.pct, 33, 66)} />
                ))}
                <LabelList dataKey="pct" position="right" formatter={(v: any) => `${v}%`} style={{ fontSize: 12, fontWeight: 600, fill: "var(--foreground)", fontFamily: FG }} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Panel>

        <Panel title="Acceptance queue" subtitle={pending.length > 0 ? `${pending.length} pending` : "Empty"} padded={false}>
          {pending.length === 0 ? (
            <div style={{ padding: 16, fontSize: 12, color: "var(--muted-foreground)" }}>
              No tasks awaiting acceptance.
            </div>
          ) : (
            <DataTable>
              <THead columns={[
                { label: "Task" },
                { label: "Operator" },
                { label: "Action" },
                { label: "Timer", align: "right", width: 80 },
              ]} />
              <tbody>
                {acceptanceQueue.map((t, i) => {
                  const r = t.timer_remaining_sec ?? 0;
                  const danger = r < 60;
                  return (
                    <TR key={t.id} last={i === acceptanceQueue.length - 1}>
                      <TD bold>{t.id}</TD>
                      <TD muted>{t.assignee}</TD>
                      <TD muted>{categorizeAction(t.note)}</TD>
                      <TD align="right" mono bold>
                        <span style={{ color: danger ? "var(--chart-red)" : "var(--chart-amber)" }}>{r}s</span>
                      </TD>
                    </TR>
                  );
                })}
              </tbody>
            </DataTable>
          )}
        </Panel>
      </div>

      {/* === RECENT OUTCOMES TABLE === */}
      <Panel title="Recent outcomes" subtitle="Newest closure first" padded={false}>
        {recentOutcomes.length === 0 ? (
          <div style={{ padding: 16, fontSize: 12, color: "var(--muted-foreground)" }}>
            No closed tasks yet.
          </div>
        ) : (
          <DataTable>
            <THead columns={[
              { label: "Task" },
              { label: "Mission" },
              { label: "Operator" },
              { label: "State" },
              { label: "Outcome", align: "right", width: 120 },
              { label: "Reason / Note" },
            ]} />
            <tbody>
              {recentOutcomes.map((t, i) => {
                const mission = missions.find((mm) => mm.id === t.linked_mission_id);
                return (
                  <TR key={t.id} last={i === recentOutcomes.length - 1}>
                    <TD bold>{t.id}</TD>
                    <TD muted>{mission?.name ?? t.linked_mission_id}</TD>
                    <TD muted>{t.assignee}</TD>
                    <TD muted>{stateLabel(t.state)}</TD>
                    <TD align="right">
                      {t.outcome === "SUCCESS"
                        ? <Pill label="Success" color="var(--chart-green)" />
                        : t.outcome === "FAILURE"
                          ? <Pill label="Failure" color="var(--chart-red)" />
                          : <Pill label="—" color="var(--muted-foreground)" />}
                    </TD>
                    <TD muted>{t.reason ?? t.note ?? "—"}</TD>
                  </TR>
                );
              })}
            </tbody>
          </DataTable>
        )}
      </Panel>
    </div>
  );
}

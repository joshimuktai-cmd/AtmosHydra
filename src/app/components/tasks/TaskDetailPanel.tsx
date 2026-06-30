/**
 * TaskDetailPanel — one detail surface for every task type × variant × state.
 *
 * Sections vary by (type, variant):
 *   assigned C-UAS → Threat · CUAS · Operator · Engagement
 *   now (cuas/uas) → Asset · Start · Operator
 *   scheduled      → Preference · Asset · General · (EM Field Path | Flight Path)
 * Every variant ends with History + an AAR section (read-only once done, or a
 * submit form while AAR-pending). The footer renders the lifecycle CTAs valid
 * for the current state.
 */

import React, { useState } from "react";
import {
  DetailDrawer, DetailHeader, DetailBody, DetailSection, KV,
  ViewDetailsRow, ChangeLogRows,
  DetailFooter, primaryFooterBtn, ghostFooterBtn,
} from "../shared/DetailDrawer";
import { EdgeSelect } from "../shared/EdgeSelect";
import { historyFor } from "../../data/change-log";
import {
  SPEC_STATE, STATE_COLOR,
  type Task, type TaskOutcome,
} from "../../data/task-view";
import { transitionTask, submitAar } from "../../data/task-transitions";
import { useOperator } from "../operator/OperatorContext";

const FG = "'Figtree', sans-serif";

function fmtDateTime(ms?: number): string {
  if (ms == null) return "—";
  const d = new Date(ms);
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })
    + " · " + d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false });
}

function StatePill({ state }: { state: Task["state"] }) {
  const c = STATE_COLOR[state];
  return (
    <span style={{
      padding: "4px 8px", borderRadius: "var(--radius-tag)",
      backgroundColor: `${c}15`, color: c, border: `1px solid ${c}40`,
      fontSize: 12, fontWeight: 700, letterSpacing: 0.3, fontFamily: FG,
    }}>{SPEC_STATE[state]}</span>
  );
}

/* ── Flight path: one full-width child (start → waypoints → end) ── */
function FlightPathBlock({ fp }: { fp: NonNullable<Task["flightPath"]> }) {
  const chip = (t: string) => (
    <span style={{
      padding: "3px 8px", borderRadius: "var(--radius-tag)",
      backgroundColor: "var(--secondary)", border: "1px solid var(--border)",
      fontSize: 12, fontWeight: 500, color: "#344054", whiteSpace: "nowrap",
    }}>{t}</span>
  );
  const total = fp.waypoints.length + 2;
  const row = (key: string, idx: number, label: string, lat: number, lng: number, chips: React.ReactNode) => (
    <div key={key} style={{
      display: "flex", flexDirection: "column", gap: 8,
      paddingTop: idx === 0 ? 0 : 14, paddingBottom: idx === total - 1 ? 0 : 14,
      borderTop: idx === 0 ? "none" : "1px solid var(--border)",
    }}>
      <div style={{ fontSize: 14, fontWeight: 600, color: "var(--foreground)", fontFamily: FG }}>{label}</div>
      <div style={{ fontSize: 13, color: "var(--muted-foreground)", fontVariantNumeric: "tabular-nums", fontFamily: FG }}>
        {lat.toFixed(6)}, {lng.toFixed(6)}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>{chips}</div>
    </div>
  );
  return (
    <div style={{ gridColumn: "1 / -1", display: "flex", flexDirection: "column" }}>
      {row("start", 0, "Start Point", fp.start.lat, fp.start.lng, chip(fmtDateTime(fp.start.timeMs)))}
      {fp.waypoints.map((w, i) =>
        row(`wp${i}`, i + 1, `Way Point ${i + 1}`, w.lat, w.lng, <>
          {chip(fmtDateTime(w.timeMs))}{chip(`${w.holdMin} Min`)}{chip(`${w.altM} m MSL`)}{chip(w.frequency)}
        </>),
      )}
      {row("end", total - 1, "End Point", fp.end.lat, fp.end.lng, chip(fmtDateTime(fp.end.timeMs)))}
    </div>
  );
}

/* ── per (type,variant) data sections ── */
function DataSections({ task }: { task: Task }) {
  const OperatorCard = (
    <DetailSection title="Operator">
      <KV k="Name" v={task.operator?.name} />
      <KV k="Rank" v={task.operator?.rank} />
      <KV k="Unit" v={task.operator?.unit} />
      <ViewDetailsRow />
    </DetailSection>
  );

  if (task.variant === "assigned" && task.threat) {
    const t = task.threat;
    return (
      <>
        <DetailSection title="Threat">
          <KV k="UAS Model" v={t.uasType} />
          <KV k="Track"     v={t.track} />
          <KV k="Priority"  v={t.priority} />
        </DetailSection>
        {task.cuas && (
          <DetailSection title="CUAS">
            <KV k="ID"       v={task.cuas.id} />
            <KV k="Name"     v={task.cuas.name} />
            <KV k="Location" v={task.cuas.location} />
            <ViewDetailsRow />
          </DetailSection>
        )}
        {OperatorCard}
        <DetailSection title="Engagement">
          <KV k="Method"         v={t.method} />
          <KV k="Ingress Az"     v={`${t.ingressAz}°`} />
          <KV k="Ingress El"     v="20°" />
          <KV k="Time on Target" v={t.totSec > 0 ? `${Math.round(t.totSec)}s` : "—"} />
        </DetailSection>
      </>
    );
  }

  // now + scheduled share ONE section layout — sections without data for this
  // variant simply render empty ("—"), so Start Now and Scheduled stay consistent.
  const asset = task.type === "cuas" ? (
    <DetailSection title="Asset">
      <KV k="Asset Model" v={task.assetCuas?.model} />
      <KV k="Asset ID"    v={task.assetCuas?.assetId} />
      <KV k="Method"      v={task.assetCuas?.method} />
      <KV k="Range"       v={task.assetCuas ? `${task.assetCuas.rangeM} m` : undefined} />
      <KV k="Power"       v={task.assetCuas ? `${task.assetCuas.powerW} w` : undefined} />
      <ViewDetailsRow />
    </DetailSection>
  ) : (
    <DetailSection title="Asset">
      <KV k="Asset Model" v={task.assetUas?.model} />
      <KV k="Asset ID"    v={task.assetUas?.assetId} />
      <KV k="Endurance"   v={task.assetUas ? `${task.assetUas.enduranceMin} min` : undefined} />
      <KV k="Range"       v={task.assetUas ? `${task.assetUas.rangeKm} km` : undefined} />
      <ViewDetailsRow />
    </DetailSection>
  );
  return (
    <>
      {asset}
      {/* Preference isn't its own section — its fields live in Start + General. */}
      <DetailSection title="Start">
        <KV k="Location"            v={task.startLocation} />
        <KV k="Area"                v={task.preference?.area} />
        <KV k="Start date and Time" v={task.preference ? fmtDateTime(task.preference.startMs) : fmtDateTime(task.startMs)} />
        <KV k="End Date and Time"   v={task.preference ? fmtDateTime(task.preference.endMs) : undefined} />
      </DetailSection>
      <DetailSection title="General">
        <KV k="Task Name"     v={task.general?.taskName} />
        <KV k="Task Type"     v={task.general?.taskType} />
        <KV k="Operator"      v={task.general ? `${task.general.operator} · ${task.general.operatorUnit}` : undefined} />
        <KV k="Approver"      v={task.general?.approver} />
        <KV k="Priority"      v={task.general?.priority} />
        <KV k="Frequency"     v={task.preference?.frequency} />
        <KV k="Clearance (m)" v={task.preference ? String(task.preference.clearanceM) : undefined} />
      </DetailSection>
      {OperatorCard}
      {task.type === "cuas" ? (
        <DetailSection title="Electro-Magnetic Field Path">
          <KV k="Location"      v={task.emPath ? `${task.emPath.lat.toFixed(6)}, ${task.emPath.lng.toFixed(6)}` : undefined} />
          <KV k="Altitude"      v={task.emPath ? `${task.emPath.altM} m MSL` : undefined} />
          <KV k="Direction"     v={task.emPath ? `${task.emPath.directionDeg}°` : undefined} />
          <KV k="Azimuth Angle" v={task.emPath ? `${task.emPath.azimuthDeg}°` : undefined} />
        </DetailSection>
      ) : (
        <DetailSection title="Flight Path">
          {task.flightPath
            ? <FlightPathBlock fp={task.flightPath} />
            : <div style={{ gridColumn: "1 / -1", fontSize: 13, color: "var(--muted-foreground)", fontFamily: FG }}>—</div>}
        </DetailSection>
      )}
    </>
  );
}

export function TaskDetailPanel({ task, onClose }: { task: Task; onClose: () => void }) {
  const { can, identity } = useOperator();
  const [aarOutcome, setAarOutcome] = useState<TaskOutcome>("Neutralised");
  const [aarNotes, setAarNotes] = useState("");

  const actor = { role: identity.role, name: identity.name };
  const ownsTask = task.source !== "directive"
    || identity.role !== "CUAS_OPERATOR"
    || identity.assignedCuasId === task.cuas?.id;
  // The AAR is filled by the task's own operator. A teammate's task is read-only
  // (status only) — only the assignee submits the report.
  const isMine = task.operator?.name === identity.name || (task.operatorName ?? "").includes(identity.name);

  const canAccept = can("task.accept");
  const canProgress = can("task.progress");
  const canSubmitAar = can("task.submitAar");

  const isDone = task.state === "Completed" || task.state === "Aborted";

  return (
    <DetailDrawer width={736} onClose={onClose}>
      <DetailHeader
        title={`Task · ${task.id}`}
        subtitle={task.title}
        actions={<StatePill state={task.state} />}
        onClose={onClose}
      />
      <DetailBody>
        {/* AAR-pending on a teammate's task is read-only — they submit their own report. */}
        {task.state === "AARPending" && !isMine && (
          <DetailSection title="After Action Report">
            <KV k="Status" v="AAR pending" />
            <div style={{ gridColumn: "1 / -1", fontSize: 12, color: "var(--muted-foreground)", fontFamily: FG }}>
              Awaiting the after-action report from {task.operator?.name ?? task.operatorName}.
            </div>
          </DetailSection>
        )}

        {/* While AAR-pending the submit form leads the panel (top), per spec. */}
        {task.state === "AARPending" && isMine && (
          <DetailSection title="Submit AAR">
            <div style={{ gridColumn: "1 / -1", display: "flex", flexDirection: "column", gap: 12 }}>
              <span style={{ fontSize: 12, color: "var(--muted-foreground)", fontFamily: FG }}>
                Task ended — record the outcome and notes, then submit the AAR to complete this task.
              </span>
              <label style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <span style={{ fontSize: 14, fontWeight: 500, color: "#475467", fontFamily: FG }}>Outcome</span>
                <EdgeSelect
                  value={aarOutcome}
                  onChange={(v) => setAarOutcome(v as TaskOutcome)}
                  options={["Neutralised", "Escaped", "Lost"]}
                />
              </label>
              <label style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <span style={{ fontSize: 14, fontWeight: 500, color: "#475467", fontFamily: FG }}>Notes</span>
                <textarea
                  value={aarNotes} onChange={(e) => setAarNotes(e.target.value)} rows={3}
                  placeholder="e.g. Target suppressed at 1.2 km; no collateral."
                  style={{
                    width: "100%", boxSizing: "border-box", padding: "10px 12px",
                    borderRadius: "var(--radius-button)", border: "1px solid var(--edge-gray-300)",
                    backgroundColor: "var(--card)", color: "var(--foreground)",
                    boxShadow: "var(--edge-shadow-hairline)", fontFamily: FG, fontSize: 14,
                    outline: "none", resize: "vertical", lineHeight: 1.5,
                  }}
                />
              </label>
            </div>
          </DetailSection>
        )}

        {isDone && (
          <DetailSection title="After Action Report">
            <KV k="Outcome"   v={task.outcome ?? "—"} />
            <KV k="Submitted" v={fmtDateTime(task.completedAtMs)} />
            <KV k="Notes"     v={task.notes?.trim() || "No notes recorded."} />
          </DetailSection>
        )}

        <DataSections task={task} />

        <DetailSection title="History">
          <ChangeLogRows entries={historyFor(task.id, "Task created", task.createdAtMs)} />
        </DetailSection>
      </DetailBody>

      <TaskFooter
        task={task} actor={actor} ownsTask={ownsTask} isMine={isMine}
        canAccept={canAccept} canProgress={canProgress} canSubmitAar={canSubmitAar}
        onAarSubmit={() => submitAar(task, actor, aarOutcome, aarNotes)}
      />
    </DetailDrawer>
  );
}

function TaskFooter({
  task, actor, ownsTask, isMine, canAccept, canProgress, canSubmitAar, onAarSubmit,
}: {
  task: Task; actor: { role: string; name: string }; ownsTask: boolean; isMine: boolean;
  canAccept: boolean; canProgress: boolean; canSubmitAar: boolean;
  onAarSubmit: () => void;
}) {
  if (!ownsTask) return null;
  const btn = (style: React.CSSProperties, label: string, enabled: boolean, onClick: () => void) => (
    <button onClick={onClick} disabled={!enabled}
      style={{ ...style, opacity: enabled ? 1 : 0.5, cursor: enabled ? "pointer" : "not-allowed" }}>
      {label}
    </button>
  );

  switch (task.state) {
    case "Dispatched":
      // Accept / Reject gate — Reject is a black secondary, Accept black primary.
      return (
        <DetailFooter>
          {btn(ghostFooterBtn, "Reject", canAccept, () => transitionTask(task, "Rejected", actor))}
          {btn(primaryFooterBtn, "Accept", canAccept, () => transitionTask(task, "Upcoming", actor))}
        </DetailFooter>
      );
    case "Upcoming":
      return (
        <DetailFooter>
          {btn(ghostFooterBtn, "Abort", canProgress, () => transitionTask(task, "Aborted", actor))}
          {btn(primaryFooterBtn, "Start Task", canProgress, () => transitionTask(task, "Active", actor))}
        </DetailFooter>
      );
    case "Active":
      return (
        <DetailFooter>
          {btn(ghostFooterBtn, "Abort", canProgress, () => transitionTask(task, "Aborted", actor))}
          {btn(primaryFooterBtn, "End Task", canProgress, () => transitionTask(task, "AARPending", actor))}
        </DetailFooter>
      );
    case "AARPending":
      // Only the task's own operator submits its AAR — a teammate sees status only.
      return isMine ? (
        <DetailFooter>
          {btn(primaryFooterBtn, "Complete AAR", canSubmitAar, onAarSubmit)}
        </DetailFooter>
      ) : null;
    default:
      return null;
  }
}

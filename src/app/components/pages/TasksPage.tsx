/**
 * TasksPage — C-UAS and UAS task queues.
 *
 * Both queues read the unified `Task` view-model (`task-view.toTasks()`), which
 * projects two sources into one shape:
 *   • engagement.ts directives → system-ASSIGNED C-UAS tasks (Map dispatch)
 *   • task-store.ts records     → user-created "Start Now" / "Scheduled" tasks
 *
 * Each row opens `TaskDetailPanel`, whose sections vary by type × variant and
 * whose footer exposes the lifecycle actions valid for the current state
 * (Accept / Reject / Start / Abort / End / Submit AAR).
 */

import React, { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router";
import { Crosshair, PlaneTakeoff, Zap, CalendarClock } from "lucide-react";
import {
  toTasks, SPEC_STATE, STATE_FAMILY, TASK_STATES, PRIORITY_FAMILY, ORIGIN_LABEL,
  type Task,
} from "../../data/task-view";
import { subscribeDirectives } from "../../data/engagement";
import { subscribeStoreTasks } from "../../data/task-store";
import { ArchiveCard, ArchiveGrid, HeroIcon } from "../shared/ArchiveCard";
import { PageHeader, PrimaryCTAButton } from "../shared/PageHeader";
import { EdgeTable, MonoCell, TextCell, BadgeListCell, type EdgeColumn } from "../shared/EdgeTable";
import { TaskDetailPanel } from "../tasks/TaskDetailPanel";
import { useOperator } from "../operator/OperatorContext";

const FG = "'Figtree', sans-serif";
type Category = "cuas" | "uas";

/** Secondary CTA (matches PrimaryCTAButton dimensions, white/bordered). */
const secondaryCta: React.CSSProperties = {
  display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8,
  padding: "8px 16px", borderRadius: "var(--radius-button)",
  border: "1px solid var(--border)", backgroundColor: "var(--card)",
  color: "var(--foreground)", cursor: "pointer",
  fontFamily: FG, fontSize: 14, fontWeight: 600,
};

function fmtTaskTime(ms?: number): string {
  if (ms == null) return "—";
  const d = new Date(ms);
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })
    + " · " + d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false });
}
/** Lifecycle order, then most recent start first within a state. */
function rankSort(a: Task, b: Task): number {
  const ra = TASK_STATES.indexOf(a.state), rb = TASK_STATES.indexOf(b.state);
  if (ra !== rb) return ra - rb;
  return (b.startMs ?? b.createdAtMs) - (a.startMs ?? a.createdAtMs);
}

export function TasksPage() {
  const [tick, force] = useState(0);
  useEffect(() => subscribeDirectives(() => force((v) => v + 1)), []);
  useEffect(() => subscribeStoreTasks(() => force((v) => v + 1)), []);
  const location = useLocation();

  const [deeplinkTaskId, setDeeplinkTaskId] = useState<string | null>(null);

  // Deep-link from the global alerts widget → opens that task in the list.
  useEffect(() => {
    const tid = (location.state as { taskId?: string } | null)?.taskId;
    if (tid) {
      setDeeplinkTaskId(tid);
      window.history.replaceState({}, "");
    }
  }, [location.state]);

  // One mixed queue — C-UAS + UAS tasks together (a Type column distinguishes them).
  const all = useMemo(() => toTasks(), [tick]);
  return <TasksView rows={all} initialOpenId={deeplinkTaskId} />;
}

/* =====================================================================
   ARCHIVE LANDING
   ===================================================================== */
function TasksArchive({
  cuasCount, uasCount, onPick,
}: { cuasCount: number; uasCount: number; onPick: (c: Category) => void }) {
  return (
    <div className="flex flex-col h-full" style={{ fontFamily: FG, color: "var(--foreground)" }}>
      <PageHeader
        breadcrumbs={[{ label: "Tasks" }]}
        title="Tasks"
        subtitle="Active operational work. Pick a category to browse the queue."
        showAvatar={false}
      />
      <div style={{ flex: 1, overflow: "auto", backgroundColor: "var(--background)", padding: "24px 28px 36px" }}>
        <div style={{ maxWidth: 1280, margin: "0 auto" }}>
          <ArchiveGrid>
            <ArchiveCard
              title="C-UAS Tasks"
              description={`Counter-UAS engagement queue — assigned, start-now, and scheduled tasks. ${cuasCount} total.`}
              accent="#dc2626" accentSecondary="#991b1b"
              hero={<HeroIcon Icon={Crosshair} accent="#dc2626" />}
              onClick={() => onPick("cuas")}
            />
            <ArchiveCard
              title="UAS Tasks"
              description={`Friendly UAS missions — start-now and scheduled flight programmes. ${uasCount} total.`}
              accent="#3b82f6" accentSecondary="#1d4ed8"
              hero={<HeroIcon Icon={PlaneTakeoff} accent="#3b82f6" />}
              onClick={() => onPick("uas")}
            />
          </ArchiveGrid>
        </div>
      </div>
    </div>
  );
}

/* =====================================================================
   TABLE COLUMNS — differ by type
   ===================================================================== */
const originCell = (t: Task) => <TextCell primary={ORIGIN_LABEL[t.variant]} />;
const statusCell = (t: Task) => (
  <BadgeListCell items={[{ label: SPEC_STATE[t.state], family: STATE_FAMILY[t.state] }]} />
);

const CUAS_COLUMNS: EdgeColumn<Task>[] = [
  { id: "id", header: "ID", sortable: true, sortAccessor: (t) => t.id.toLowerCase(), cell: (t) => <MonoCell id={t.id} /> },
  { id: "origin", header: "Source", filterable: true, filterAccessor: (t) => ORIGIN_LABEL[t.variant], cell: originCell },
  { id: "cuas", header: "C-UAS Name", filterable: true, filterAccessor: (t) => t.assetName, cell: (t) => <TextCell primary={t.assetName} /> },
  { id: "operator", header: "Operator Name", filterable: true, filterAccessor: (t) => t.operatorName, cell: (t) => <TextCell primary={t.operatorName} /> },
  { id: "state", header: "Status", filterable: true, filterAccessor: (t) => SPEC_STATE[t.state], cell: statusCell },
  { id: "priority", header: "Priority", filterable: true, filterAccessor: (t) => t.priority ?? "—", cell: (t) => (
    t.priority ? <BadgeListCell items={[{ label: t.priority, family: PRIORITY_FAMILY[t.priority] }]} /> : <TextCell primary="—" />
  ) },
  { id: "method", header: "Method", filterable: true, filterAccessor: (t) => t.method ?? "—", cell: (t) => <TextCell primary={t.method ?? "—"} /> },
  { id: "start", header: "Start Time", sortable: true, sortAccessor: (t) => t.startMs ?? 0, cell: (t) => <TextCell primary={fmtTaskTime(t.startMs)} /> },
];

const UAS_COLUMNS: EdgeColumn<Task>[] = [
  { id: "id", header: "ID", sortable: true, sortAccessor: (t) => t.id.toLowerCase(), cell: (t) => <MonoCell id={t.id} /> },
  { id: "origin", header: "Source", filterable: true, filterAccessor: (t) => ORIGIN_LABEL[t.variant], cell: originCell },
  { id: "name", header: "Name", sortable: true, sortAccessor: (t) => t.title.toLowerCase(), filterable: true, filterAccessor: (t) => t.title, cell: (t) => <TextCell primary={t.title} /> },
  { id: "operator", header: "Operator Name", filterable: true, filterAccessor: (t) => t.operatorName, cell: (t) => <TextCell primary={t.operatorName} /> },
  { id: "state", header: "Status", filterable: true, filterAccessor: (t) => SPEC_STATE[t.state], cell: statusCell },
  { id: "start", header: "Start Time", sortable: true, sortAccessor: (t) => t.startMs ?? 0, cell: (t) => <TextCell primary={fmtTaskTime(t.startMs)} /> },
  { id: "loc", header: "Start Location", cell: (t) => <TextCell primary={t.startLocation ?? "—"} /> },
];

/* Unified mixed queue — C-UAS + UAS together, distinguished by a Type column. */
const taskTypeLabel = (t: Task) => (t.type === "cuas" ? "C-UAS" : "UAS");
const MIXED_COLUMNS: EdgeColumn<Task>[] = [
  { id: "id", header: "ID", sortable: true, sortAccessor: (t) => t.id.toLowerCase(), cell: (t) => <MonoCell id={t.id} /> },
  { id: "type", header: "Type", filterable: true, filterAccessor: taskTypeLabel, cell: (t) => <TextCell primary={taskTypeLabel(t)} /> },
  { id: "origin", header: "Trigger", filterable: true, filterAccessor: (t) => ORIGIN_LABEL[t.variant], cell: originCell },
  { id: "name", header: "Name", sortable: true, sortAccessor: (t) => (t.title || t.assetName).toLowerCase(), filterable: true, filterAccessor: (t) => t.title || t.assetName, cell: (t) => <TextCell primary={t.title || t.assetName} /> },
  { id: "operator", header: "Operator Name", filterable: true, filterAccessor: (t) => t.operatorName, cell: (t) => <TextCell primary={t.operatorName} /> },
  { id: "state", header: "Status", filterable: true, filterAccessor: (t) => SPEC_STATE[t.state], cell: statusCell },
  { id: "start", header: "Start Time", sortable: true, sortAccessor: (t) => t.startMs ?? 0, cell: (t) => <TextCell primary={fmtTaskTime(t.startMs)} /> },
];

/* =====================================================================
   LIST VIEW (one per category)
   ===================================================================== */
function TasksView({
  rows, initialOpenId,
}: { rows: Task[]; initialOpenId?: string | null }) {
  const { identity } = useOperator();
  const [search, setSearch] = useState("");
  const [view, setView] = useState<"me" | "team">("team");
  const [openId, setOpenId] = useState<string | null>(initialOpenId ?? null);
  useEffect(() => { if (initialOpenId) setOpenId(initialOpenId); }, [initialOpenId]);

  // "Me" = tasks assigned to the current operator; "Team" = the full team queue.
  const isMine = (t: Task) =>
    t.operator?.name === identity.name || (t.operatorName ?? "").includes(identity.name);

  const filtered = rows
    .filter((t) => (view === "me" ? isMine(t) : true))
    .filter((t) => {
      const q = search.trim().toLowerCase();
      if (!q) return true;
      return [t.id, t.title, t.assetName, t.operatorName, ORIGIN_LABEL[t.variant], SPEC_STATE[t.state]]
        .some((v) => v.toLowerCase().includes(q));
    })
    .sort(rankSort);

  const selected = openId ? rows.find((t) => t.id === openId) ?? null : null;

  return (
    <div className="flex flex-col h-full" style={{ fontFamily: FG, color: "var(--foreground)" }}>
      <PageHeader
        breadcrumbs={[{ label: "Tasks" }]}
        title="Tasks"
        subtitle="Active operational queue — C-UAS and UAS tasks (assigned, start-now, scheduled)."
        showAvatar={false}
        search={{ value: search, onChange: setSearch, placeholder: "Search by id, name, asset, operator, status…" }}
        rightActions={
          <>
            <button style={secondaryCta}>
              <CalendarClock size={16} /> Schedule
            </button>
            <PrimaryCTAButton icon={<Zap style={{ width: 16, height: 16 }} />} label="Start Now" />
          </>
        }
      />
      <div style={{ flex: 1, overflow: "auto", backgroundColor: "var(--background)", padding: "20px 24px" }}>
        <div style={{ maxWidth: 1280, margin: "0 auto" }}>
          {/* Me / Team segmented tabs — EDGE "Horizontal tabs" (matches Friend/Foe). */}
          <div style={{
            display: "inline-flex", alignItems: "center", gap: 4,
            padding: 4, borderRadius: 4,
            backgroundColor: "#F9FAFB", border: "1px solid #EAECF0",
            marginBottom: 20,
          }}>
            {([
              { key: "me",   label: "Me" },
              { key: "team", label: "Team" },
            ] as const).map((t) => {
              const active = view === t.key;
              return (
                <button key={t.key} onClick={() => setView(t.key)}
                  style={{
                    display: "inline-flex", alignItems: "center", justifyContent: "center",
                    height: 36, padding: "8px 12px", borderRadius: 4, border: "none",
                    backgroundColor: active ? "#FFFFFF" : "transparent",
                    boxShadow: active ? "0 4px 12px 0 rgba(112,121,143,0.12)" : "none",
                    color: active ? "#344054" : "#667085",
                    fontFamily: FG, fontSize: 14, fontWeight: 600, lineHeight: "20px",
                    cursor: "pointer",
                  }}>
                  {t.label}
                </button>
              );
            })}
          </div>
          <EdgeTable<Task>
            columns={MIXED_COLUMNS}
            rows={filtered}
            rowKey={(t) => t.id}
            onRowClick={(t) => setOpenId(t.id)}
            selectedKey={openId}
            emptyState="No tasks match the current filters."
          />
        </div>
      </div>

      {selected && <TaskDetailPanel task={selected} onClose={() => setOpenId(null)} />}
    </div>
  );
}

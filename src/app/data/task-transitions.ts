/**
 * task-transitions — source-agnostic lifecycle engine for the Tasks module.
 * Stamps the right timestamps per target state, writes back via the Task's own
 * `applyPatch` closure (directive store or task-store), logs an audit entry, and
 * appends a change-log row so the panel History section stays populated.
 *
 * Stamping mirrors the original inline `transition()` in TasksPage:
 *   Upcoming → ackAtMs · Active → engagedAtMs · terminal → completedAtMs.
 *   Aborted carries outcome "Aborted"; Rejected carries no outcome.
 *   Completed is reached only via submitAar (outcome + notes from the form).
 */

import { addChange } from "./change-log";
import { auditTaskTransition, auditAarSubmit } from "./audit-log";
import type { Task, TaskOutcome } from "./task-view";
import type { DirectiveState } from "./engagement";

export interface TaskActor { role: string; name: string }

const NOTE: Partial<Record<DirectiveState, string>> = {
  Upcoming: "Task accepted",
  Active: "Task started",
  AARPending: "Task ended",
  Rejected: "Task rejected",
  Aborted: "Task aborted",
};

export function transitionTask(
  task: Task, next: DirectiveState, actor: TaskActor, outcome?: TaskOutcome,
): void {
  const now = Date.now();
  const patch: Record<string, unknown> = { state: next };
  if (next === "Upcoming") patch.ackAtMs = now;
  if (next === "Active") patch.engagedAtMs = now;
  if (next === "Rejected" || next === "Aborted" || next === "AARPending") {
    patch.completedAtMs = now;
    if (next === "Aborted") patch.outcome = outcome ?? "Aborted";
  }
  task.applyPatch(patch);
  auditTaskTransition(
    { actorId: actor.role, actorName: actor.name, actorRole: actor.role },
    task.id, task.state, next, outcome,
  );
  addChange(task.id, actor.name, NOTE[next] ?? `Status → ${next}`);
}

export function submitAar(
  task: Task, actor: TaskActor, outcome: TaskOutcome, notes: string,
): void {
  task.applyPatch({
    state: "Completed", outcome, notes: notes.trim() || undefined, completedAtMs: Date.now(),
  });
  auditAarSubmit(
    { actorId: actor.role, actorName: actor.name, actorRole: actor.role },
    task.id, outcome,
  );
  addChange(task.id, actor.name, "AAR submitted");
}

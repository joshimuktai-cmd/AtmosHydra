/**
 * FieldHomePage — TASK / SITREP / AAR / MAP nav rows.
 */
import React from "react";
import { useNavigate } from "react-router";
import { operationalTasks } from "../../data/mock-data";
import { ListRow, PageIntro, pageWrap } from "./field-style";

export function FieldHomePage() {
  const nav = useNavigate();

  // Pending counts for badge display.
  const pendingTasks = operationalTasks.filter(t => t.state === "PENDING_ACCEPTANCE" || t.state === "DISPATCHED").length;
  const pendingAAR = operationalTasks.filter(
    t => (t.state === "COMPLETED" || t.state === "INTERRUPTED" || t.state === "EXPIRED") && !t.aar_submitted
  ).length;

  return (
    <div style={pageWrap}>
      <PageIntro
        title="Field Console"
        description="Your tasks, sightings, reports, and map — all in one place."
      />
      <ListRow
        title="TASK"
        badge={pendingTasks > 0 ? (pendingTasks > 99 ? "99" : pendingTasks) : undefined}
        onClick={() => nav("/field/tasks")}
      />
      <ListRow title="SITREP" onClick={() => nav("/field/sitrep")} />
      <ListRow
        title="AAR"
        badge={pendingAAR > 0 ? (pendingAAR > 99 ? "99" : pendingAAR) : undefined}
        onClick={() => nav("/field/aar")}
      />
      <ListRow title="MAP" onClick={() => nav("/field/map")} />
    </div>
  );
}

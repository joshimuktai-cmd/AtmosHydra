/**
 * FieldTasksListPage — list of tasks in new divider style.
 */
import React from "react";
import { useNavigate } from "react-router";
import { operationalTasks, assets } from "../../data/mock-data";
import { ListRow, PageIntro, pageWrap, ACCENT_ORANGE, ACCENT_GREEN, TEXT_MUTED } from "./field-style";

// Strip letters for the shorter "TS 5002" look.
function shortId(id: string) {
  const digits = id.replace(/[^\d]/g, "");
  return digits ? `TS ${digits}` : id;
}

export function FieldTasksListPage() {
  const nav = useNavigate();

  return (
    <div style={pageWrap}>
      <PageIntro title="Tittle will come here" description="Description one liner will come here" />
      {operationalTasks.map(t => {
        const needsAAR =
          (t.state === "COMPLETED" || t.state === "INTERRUPTED" || t.state === "EXPIRED") && !t.aar_submitted;
        const assetName = t.assigned_asset_ids
          .map(id => assets.find(a => a.id === id)?.name || id)
          .join(", ");

        let subtitle: string | undefined;
        let subtitleColor: string | undefined;
        if (needsAAR) {
          subtitle = "Submit AAR";
          subtitleColor = ACCENT_ORANGE;
        } else if (t.state === "IN_PROGRESS") {
          subtitle = "Active";
          subtitleColor = ACCENT_GREEN;
        } else if (t.state === "COMPLETED" || t.state === "INTERRUPTED" || t.state === "EXPIRED") {
          subtitle = assetName || "Completed";
          subtitleColor = TEXT_MUTED;
        } else {
          subtitle = assetName || undefined;
        }

        return (
          <ListRow
            key={t.id}
            title={shortId(t.id)}
            subtitle={subtitle}
            subtitleColor={subtitleColor}
            onClick={() => nav(`/field/task/${t.id}`)}
          />
        );
      })}
    </div>
  );
}

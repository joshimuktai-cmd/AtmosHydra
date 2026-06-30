/**
 * FieldAARListPage — Pending (orange) and Submitted AARs.
 */
import React from "react";
import { useNavigate } from "react-router";
import { operationalTasks, aarList } from "../../data/mock-data";
import {
  ListRow, PageIntro, pageWrap,
  ACCENT_ORANGE, ACCENT_GREEN, ACCENT_RED, TEXT_MUTED,
} from "./field-style";

const OC: Record<string, string> = {
  Success: ACCENT_GREEN,
  Partial: ACCENT_ORANGE,
  Failure: ACCENT_RED,
  Aborted: TEXT_MUTED,
};

function shortId(id: string) {
  const digits = id.replace(/[^\d]/g, "");
  return digits ? `TS ${digits}` : id;
}

export function FieldAARListPage() {
  const nav = useNavigate();
  const pending = operationalTasks.filter(
    t => (t.state === "COMPLETED" || t.state === "INTERRUPTED" || t.state === "EXPIRED") && !t.aar_submitted
  );
  const submitted = aarList.slice(0, 6);

  return (
    <div style={pageWrap}>
      <PageIntro title="After-Action Reports" description="Close out completed tasks and review past outcomes." />

      {pending.map(t => (
        <ListRow
          key={t.id}
          title={shortId(t.id)}
          subtitle="Submit AAR"
          subtitleColor={ACCENT_ORANGE}
          onClick={() => nav(`/field/task/${t.id}`)}
        />
      ))}

      {submitted.map(aar => (
        <ListRow
          key={aar.aar_id}
          title={aar.aar_id}
          subtitle={`${aar.asset_used} · ${aar.outcome}`}
          subtitleColor={OC[aar.outcome] || TEXT_MUTED}
          onClick={() => nav(`/field/aar/${aar.aar_id}`)}
        />
      ))}
    </div>
  );
}

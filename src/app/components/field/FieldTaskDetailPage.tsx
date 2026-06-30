/**
 * FieldTaskDetailPage — stacked Section blocks with blue dividers.
 */
import React, { useState, useEffect } from "react";
import { CheckCircle } from "lucide-react";
import { useParams, useNavigate } from "react-router";
import { operationalTasks, assets, type OperationalTask } from "../../data/mock-data";
import {
  Section, PageIntro, PrimaryButton, SecondaryButton,
  pageWrap, stickyFooter,
  ACCENT_ORANGE, ACCENT_RED, ACCENT_GREEN, TEXT_MUTED, TEXT_DARK, BRAND_BLUE, FONT_FAM,
} from "./field-style";

const TYPE_LABEL: Record<string, string> = {
  RF_JAM: "RF Jam", INTERCEPT_KINETIC: "Intercept", DEW_ENGAGE: "DEW",
  OBSERVE_SURVEIL: "Observe", MANUAL_ENGAGE: "Manual Engage",
  RECOVERY_FORENSIC: "Recovery", PERIMETER_SECURE: "Perimeter", SWARM_RESPONSE: "Swarm",
};

function fmtSec(s: number) {
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

/* --------------------------- AAR (post-task) --------------------------- */
const OUTCOMES = ["SUCCESS", "PARTIAL", "FAILURE", "ABORTED"] as const;
const OC: Record<string, string> = {
  SUCCESS: ACCENT_GREEN, PARTIAL: ACCENT_ORANGE, FAILURE: ACCENT_RED, ABORTED: TEXT_MUTED,
};

function MissionSummaryCard({ task, typeLabel }: { task: OperationalTask; typeLabel: string }) {
  const tc = task.linked_threat_context;
  const bearingDistance = tc
    ? `${tc.bearing_deg}° · ${(tc.distance_m / 1000).toFixed(1)} km`
    : "—";
  const shortId = task.id.replace(/[^\d]/g, "");

  return (
    <div
      style={{
        backgroundColor: `${BRAND_BLUE}08`,
        border: `1.5px solid ${BRAND_BLUE}30`,
        borderRadius: 6,
        padding: "16px 16px",
        margin: "12px 0 4px",
        fontFamily: FONT_FAM,
      }}
    >
      {/* Title row */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
        <span style={{ fontSize: 12, fontWeight: 700, color: BRAND_BLUE, textTransform: "uppercase", letterSpacing: "0.06em" }}>
          Mission Summary
        </span>
        <span
          style={{
            fontSize: 12, fontWeight: 700, color: BRAND_BLUE,
            backgroundColor: `${BRAND_BLUE}18`,
            padding: "4px 12px", borderRadius: 20,
          }}
        >
          TS {shortId}
        </span>
      </div>
      {/* Data rows */}
      {[
        { label: "Type", value: typeLabel },
        { label: "Area", value: "Sector 4 Rooftop" },
        { label: "Bearing / Dist", value: bearingDistance },
        { label: "Altitude", value: `${task.constraints.altitude_band.max} m` },
        { label: "Asset", value: task.assigned_asset_ids[0] || "—" },
        { label: "Status", value: task.state.replace(/_/g, " ") },
      ].map(({ label, value }) => (
        <div
          key={label}
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            paddingTop: 8,
            borderTop: `1px solid ${BRAND_BLUE}18`,
          }}
        >
          <span style={{ fontSize: 12, fontWeight: 600, color: TEXT_MUTED, textTransform: "uppercase", letterSpacing: "0.05em" }}>
            {label}
          </span>
          <span style={{ fontSize: 14, fontWeight: 700, color: TEXT_DARK }}>
            {value}
          </span>
        </div>
      ))}
    </div>
  );
}

function DoneAAR({
  task, typeLabel, onBack,
}: { task: OperationalTask; typeLabel: string; onBack: () => void }) {
  const [step, setStep] = useState<"confirm" | "form" | "done">(task.aar_submitted ? "done" : "confirm");
  const [outcome, setOutcome] = useState<string>(task.outcome || "SUCCESS");
  const [rating, setRating] = useState(3);

  if (step === "confirm") {
    return (
      <>
        <PageIntro title="Task Complete" description={`${task.id} · ${typeLabel}`} />
        <MissionSummaryCard task={task} typeLabel={typeLabel} />
        <Section label="Submit AAR" valueColor={ACCENT_ORANGE}>Pending</Section>
        <div style={stickyFooter}>
          <SecondaryButton onClick={onBack}>Later</SecondaryButton>
          <PrimaryButton onClick={() => setStep("form")}>Submit AAR</PrimaryButton>
        </div>
      </>
    );
  }

  if (step === "form") {
    return (
      <>
        <PageIntro title="Submit AAR" description="Record the outcome and effectiveness" />
        <MissionSummaryCard task={task} typeLabel={typeLabel} />

        <section style={{ padding: "20px 0 24px", borderTop: `2px solid ${BRAND_BLUE}` }}>
          <div style={{ fontSize: 16, fontWeight: 700, color: TEXT_DARK, fontFamily: FONT_FAM, textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 16 }}>Outcome</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            {OUTCOMES.map(o => (
              <button
                key={o}
                onClick={() => setOutcome(o)}
                style={{
                  height: 56, borderRadius: 4,
                  border: outcome === o ? `2px solid ${OC[o]}` : `2px solid #E5E4EA`,
                  backgroundColor: "#FFFFFF",
                  color: outcome === o ? OC[o] : TEXT_MUTED,
                  fontSize: 20, fontWeight: 700, fontFamily: FONT_FAM,
                  cursor: "pointer",
                }}
              >
                {o}
              </button>
            ))}
          </div>
        </section>

        <section style={{ padding: "20px 0 24px", borderTop: `2px solid ${BRAND_BLUE}` }}>
          <div style={{ fontSize: 16, fontWeight: 700, color: TEXT_DARK, fontFamily: FONT_FAM, textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 16 }}>Effectiveness</div>
          <div style={{ display: "flex", gap: 12 }}>
            {[1, 2, 3, 4, 5].map(n => (
              <button
                key={n}
                onClick={() => setRating(n)}
                style={{
                  flex: 1, height: 56, borderRadius: 4,
                  border: rating === n ? `2px solid ${BRAND_BLUE}` : `2px solid #E5E4EA`,
                  backgroundColor: "#FFFFFF",
                  color: rating === n ? BRAND_BLUE : TEXT_MUTED,
                  fontSize: 24, fontWeight: 700, fontFamily: FONT_FAM,
                  cursor: "pointer",
                }}
              >
                {n}
              </button>
            ))}
          </div>
        </section>

        <div style={stickyFooter}>
          <PrimaryButton onClick={() => setStep("done")}>Submit</PrimaryButton>
        </div>
      </>
    );
  }

  // ── AAR done confirmation ───────────────────────────────────────────────
  const outcomeColor = OC[outcome] || TEXT_MUTED;
  const tc = task.linked_threat_context;
  const bearingDistance = tc
    ? `${tc.bearing_deg}° · ${(tc.distance_m / 1000).toFixed(1)} km`
    : "—";
  const submittedAt = new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }) + " Z";

  return (
    <div style={{ fontFamily: FONT_FAM }}>
      {/* ── Hero stamp ── */}
      <div
        style={{
          background: `linear-gradient(160deg, ${outcomeColor}18 0%, ${outcomeColor}06 100%)`,
          borderBottom: `2px solid ${outcomeColor}40`,
          padding: "32px 20px 24px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 12,
        }}
      >
        <div
          style={{
            width: 64, height: 64, borderRadius: "50%",
            backgroundColor: outcomeColor,
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: `0 0 0 8px ${outcomeColor}28`,
          }}
        >
          <CheckCircle style={{ width: 34, height: 34, color: "#fff", strokeWidth: 2.5 }} />
        </div>
        <div style={{ fontSize: 12, fontWeight: 700, color: outcomeColor, textTransform: "uppercase", letterSpacing: "0.1em" }}>
          AAR Filed
        </div>
        <div style={{ fontSize: 28, fontWeight: 800, color: TEXT_DARK, letterSpacing: "-0.01em" }}>
          {outcome}
        </div>
        <div style={{ fontSize: 16, fontWeight: 600, color: TEXT_MUTED }}>
          {task.id} · {typeLabel}
        </div>
      </div>

      {/* ── Effectiveness bar ── */}
      <div style={{ padding: "20px 20px 0", borderBottom: "1px solid #EEEDF2" }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: TEXT_MUTED, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 12 }}>
          Effectiveness
        </div>
        <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
          {[1, 2, 3, 4, 5].map(n => (
            <div
              key={n}
              style={{
                flex: 1,
                height: 8,
                borderRadius: 4,
                backgroundColor: n <= rating ? BRAND_BLUE : "#E5E4EA",
              }}
            />
          ))}
        </div>
        <div style={{ fontSize: 12, fontWeight: 600, color: TEXT_MUTED, marginBottom: 20 }}>
          {rating} / 5
        </div>
      </div>

      {/* ── Data rows ── */}
      <div style={{ padding: "4px 20px 120px" }}>
        {[
          { label: "Area",          value: "Sector 4 Rooftop" },
          { label: "Bearing / Dist", value: bearingDistance },
          { label: "Altitude",      value: `${task.constraints.altitude_band.max} m` },
          { label: "Asset",         value: task.assigned_asset_ids[0] || "—" },
          { label: "Filed at",      value: submittedAt },
        ].map(({ label, value }, i, arr) => (
          <div
            key={label}
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              paddingTop: 16,
              paddingBottom: 16,
              borderBottom: i < arr.length - 1 ? "1px solid #EEEDF2" : "none",
            }}
          >
            <span style={{ fontSize: 12, fontWeight: 600, color: TEXT_MUTED, textTransform: "uppercase", letterSpacing: "0.05em" }}>
              {label}
            </span>
            <span style={{ fontSize: 16, fontWeight: 700, color: TEXT_DARK }}>
              {value}
            </span>
          </div>
        ))}
      </div>

      <div style={stickyFooter}>
        <PrimaryButton onClick={onBack}>Back to Tasks</PrimaryButton>
      </div>
    </div>
  );
}

/* --------------------------- Main --------------------------- */

export function FieldTaskDetailPage() {
  const { taskId } = useParams<{ taskId: string }>();
  const navigate = useNavigate();
  const [localState, setLocalState] = useState<string | null>(null);

  const task = operationalTasks.find(t => t.id === taskId);
  if (!task) {
    return (
      <div style={pageWrap}>
        <PageIntro title="Task not found" />
      </div>
    );
  }

  const state = localState || task.state;
  const tc = task.linked_threat_context;
  const typeLabel = TYPE_LABEL[task.task_type] || task.task_type;
  const equipment = task.assigned_asset_ids.map(id => assets.find(a => a.id === id)?.name || id).join(", ");

  const isBriefing = state === "DISPATCHED" || state === "PENDING_ACCEPTANCE" || state === "ACCEPTED";
  const isActive = state === "IN_PROGRESS";
  const isDone = state === "COMPLETED" || state === "INTERRUPTED" || state === "EXPIRED";
  const alreadyDone =
    (task.state === "COMPLETED" || task.state === "INTERRUPTED" || task.state === "EXPIRED") && !localState;

  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    if (!isActive) return;
    const id = setInterval(() => setElapsed(s => s + 1), 1000);
    return () => clearInterval(id);
  }, [isActive]);

  const timerSec = task.timer_remaining_sec ?? 180;
  const bearingDistance = tc
    ? `${tc.bearing_deg}° N / ${(tc.distance_m / 1000).toFixed(1)} km`
    : "—";

  if (alreadyDone && !task.aar_submitted) {
    return (
      <div style={pageWrap}>
        <DoneAAR task={task} typeLabel={typeLabel} onBack={() => navigate("/field/tasks")} />
      </div>
    );
  }

  if (isBriefing) {
    return (
      <div style={pageWrap}>
        <PageIntro title="Tittle will come here" description="Description one liner will come here" />
        <Section label="Timer" valueColor={ACCENT_ORANGE}>{fmtSec(timerSec)}</Section>
        <Section label="Area">Sector 4 Rooftop</Section>
        <Section label="Bearing / Distance">{bearingDistance}</Section>
        <Section label="Altitude">{task.constraints.altitude_band.max} m</Section>
        <Section label="Asset / Action">
          {equipment || "—"}
          <div style={{ fontSize: 20, fontWeight: 500, color: TEXT_MUTED, marginTop: 8 }}>{typeLabel}</div>
        </Section>

        <div style={stickyFooter}>
          <SecondaryButton variant="red" onClick={() => navigate("/field/tasks")}>Reject</SecondaryButton>
          <PrimaryButton onClick={() => setLocalState("IN_PROGRESS")}>Accept</PrimaryButton>
        </div>
      </div>
    );
  }

  if (isActive) {
    return (
      <div style={pageWrap}>
        <PageIntro title="Tittle will come here" description="Description one liner will come here" />
        <Section label="Timer" valueColor={ACCENT_ORANGE}>{fmtSec(timerSec)}</Section>
        <Section label="Area">Sector 4 Rooftop</Section>
        <Section label="Bearing / Distance">{bearingDistance}</Section>
        <Section label="Asset / Action">
          {equipment || "—"}
          <div style={{ fontSize: 20, fontWeight: 500, color: TEXT_MUTED, marginTop: 8 }}>{typeLabel}</div>
        </Section>
        <Section label="Elapsed" valueColor={ACCENT_GREEN}>{fmtSec(elapsed)}</Section>

        <div style={stickyFooter}>
          <PrimaryButton onClick={() => setLocalState("COMPLETED")}>End Mission</PrimaryButton>
        </div>
      </div>
    );
  }

  if (isDone && !alreadyDone) {
    return (
      <div style={pageWrap}>
        <DoneAAR task={task} typeLabel={typeLabel} onBack={() => navigate("/field/tasks")} />
      </div>
    );
  }

  // Read-only archived task (AAR already submitted)
  return (
    <div style={pageWrap}>
      <PageIntro title="Tittle will come here" description="Description one liner will come here" />
      <Section label="Result" valueColor={state === "COMPLETED" ? ACCENT_GREEN : ACCENT_RED}>
        {task.outcome || state}
      </Section>
      <Section label="Type">{typeLabel}</Section>
      <Section label="Asset">{equipment || "—"}</Section>

      <div style={stickyFooter}>
        <PrimaryButton onClick={() => navigate("/field/aar")}>Create AAR</PrimaryButton>
      </div>
    </div>
  );
}

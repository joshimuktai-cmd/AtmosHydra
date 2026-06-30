/**
 * FieldAARDetailPage — rich read-only view of a submitted AAR.
 */
import React from "react";
import { useParams, useNavigate } from "react-router";
import { CheckCircle, AlertTriangle, Clock, Target, User, Shield } from "lucide-react";
import { aarList } from "../../data/mock-data";
import {
  PrimaryButton, stickyFooter,
  ACCENT_GREEN, ACCENT_ORANGE, ACCENT_RED, TEXT_MUTED, TEXT_DARK, BRAND_BLUE, FONT_FAM,
} from "./field-style";

const OC: Record<string, string> = {
  Success: ACCENT_GREEN,
  Partial: ACCENT_ORANGE,
  Failure: ACCENT_RED,
  Aborted: TEXT_MUTED,
};

function fmtDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
    + "  ·  "
    + d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })
    + " Z";
}

function fmtDuration(s: number) {
  if (s === 0) return "< 1 s";
  if (s < 60) return `${s} s`;
  return `${Math.floor(s / 60)}m ${s % 60}s`;
}

function Row({ label, value, valueColor }: { label: string; value: string; valueColor?: string }) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        paddingTop: 16,
        paddingBottom: 16,
        borderBottom: "1px solid #EEEDF2",
        fontFamily: FONT_FAM,
      }}
    >
      <span style={{ fontSize: 12, fontWeight: 600, color: TEXT_MUTED, textTransform: "uppercase", letterSpacing: "0.05em" }}>
        {label}
      </span>
      <span style={{ fontSize: 16, fontWeight: 700, color: valueColor || TEXT_DARK }}>
        {value}
      </span>
    </div>
  );
}

function GroupCard({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <div
      style={{
        margin: "16px 0 0",
        border: "1.5px solid #EEEDF2",
        borderRadius: 8,
        overflow: "hidden",
        fontFamily: FONT_FAM,
      }}
    >
      {/* Group header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          padding: "12px 16px",
          backgroundColor: "#F7F6FB",
          borderBottom: "1.5px solid #EEEDF2",
        }}
      >
        <span style={{ color: BRAND_BLUE, display: "flex" }}>{icon}</span>
        <span style={{ fontSize: 12, fontWeight: 700, color: TEXT_DARK, textTransform: "uppercase", letterSpacing: "0.07em" }}>
          {title}
        </span>
      </div>
      <div style={{ padding: "0 16px" }}>
        {children}
      </div>
    </div>
  );
}

export function FieldAARDetailPage() {
  const { aarId } = useParams<{ aarId: string }>();
  const nav = useNavigate();
  const aar = aarList.find(a => a.aar_id === aarId);

  if (!aar) {
    return (
      <div style={{ padding: "40px 20px", fontFamily: FONT_FAM, color: TEXT_MUTED, textAlign: "center" }}>
        AAR not found.
      </div>
    );
  }

  const outcomeColor = OC[aar.outcome] || TEXT_MUTED;

  return (
    <div style={{ backgroundColor: "#F7F6FB", minHeight: "100%", paddingBottom: 120 }}>

      {/* ── Hero stamp ── */}
      <div
        style={{
          background: `linear-gradient(160deg, ${outcomeColor}20 0%, ${outcomeColor}08 100%)`,
          borderBottom: `2px solid ${outcomeColor}40`,
          padding: "28px 20px 24px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 12,
          fontFamily: FONT_FAM,
          backgroundColor: "#fff",
        }}
      >
        <div
          style={{
            width: 68, height: 68, borderRadius: "50%",
            backgroundColor: outcomeColor,
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: `0 0 0 10px ${outcomeColor}28`,
          }}
        >
          <CheckCircle style={{ width: 36, height: 36, color: "#fff", strokeWidth: 2.5 }} />
        </div>
        <div style={{ fontSize: 12, fontWeight: 700, color: outcomeColor, textTransform: "uppercase", letterSpacing: "0.1em" }}>
          AAR Finalized
        </div>
        <div style={{ fontSize: 32, fontWeight: 800, color: TEXT_DARK, letterSpacing: "-0.02em" }}>
          {aar.outcome}
        </div>
        <div style={{ fontSize: 14, fontWeight: 600, color: TEXT_MUTED }}>
          {aar.aar_id}  ·  {fmtDate(aar.completion_date)}
        </div>

        {/* Edit status pill */}
        <div
          style={{
            marginTop: 4,
            padding: "4px 16px",
            borderRadius: 20,
            backgroundColor: aar.edit_status === "Operator Edited" ? `${BRAND_BLUE}14` : "#EEEDF2",
            color: aar.edit_status === "Operator Edited" ? BRAND_BLUE : TEXT_MUTED,
            fontSize: 12,
            fontWeight: 700,
            textTransform: "uppercase",
            letterSpacing: "0.05em",
          }}
        >
          {aar.edit_status}
        </div>
      </div>

      {/* ── Escalation banner ── */}
      {aar.elevate_flag && (
        <div
          style={{
            margin: "12px 16px 0",
            backgroundColor: `${ACCENT_RED}10`,
            border: `1.5px solid ${ACCENT_RED}40`,
            borderRadius: 8,
            padding: "12px 16px",
            display: "flex",
            alignItems: "center",
            gap: 12,
            fontFamily: FONT_FAM,
          }}
        >
          <AlertTriangle style={{ width: 18, height: 18, color: ACCENT_RED, flexShrink: 0 }} />
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: ACCENT_RED, textTransform: "uppercase", letterSpacing: "0.05em" }}>
              Flagged for Escalation
            </div>
            <div style={{ fontSize: 12, color: ACCENT_RED, opacity: 0.7, marginTop: 4 }}>
              This report has been marked for senior review.
            </div>
          </div>
        </div>
      )}

      {/* ── Stats strip ── */}
      <div
        style={{
          margin: "16px 16px 0",
          display: "grid",
          gridTemplateColumns: aar.neutralisation_score !== null ? "1fr 1fr" : "1fr",
          gap: 12,
        }}
      >
        <div
          style={{
            backgroundColor: "#fff",
            border: "1.5px solid #EEEDF2",
            borderRadius: 8,
            padding: "16px 16px",
            fontFamily: FONT_FAM,
          }}
        >
          <div style={{ fontSize: 12, fontWeight: 700, color: TEXT_MUTED, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 8 }}>
            Duration
          </div>
          <div style={{ fontSize: 24, fontWeight: 800, color: BRAND_BLUE }}>
            {fmtDuration(aar.engagement_duration_s)}
          </div>
        </div>
        {aar.neutralisation_score !== null && (
          <div
            style={{
              backgroundColor: "#fff",
              border: "1.5px solid #EEEDF2",
              borderRadius: 8,
              padding: "16px 16px",
              fontFamily: FONT_FAM,
            }}
          >
            <div style={{ fontSize: 12, fontWeight: 700, color: TEXT_MUTED, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 8 }}>
              Neut. Score
            </div>
            <div style={{ fontSize: 24, fontWeight: 800, color: ACCENT_GREEN }}>
              {aar.neutralisation_score.toLocaleString()}
            </div>
          </div>
        )}
      </div>

      {/* ── Grouped cards ── */}
      <div style={{ padding: "0 16px" }}>

        <GroupCard icon={<Target style={{ width: 14, height: 14 }} />} title="Mission">
          <Row label="Mission ID" value={aar.mission_id} />
          <Row label="Task ID" value={aar.task_id} />
          <Row label="Zone" value={aar.zone_at_engagement} />
          <Row label="Threat" value={aar.threat_classification} valueColor={ACCENT_RED} />
        </GroupCard>

        <GroupCard icon={<Shield style={{ width: 14, height: 14 }} />} title="Engagement">
          <Row label="Asset Used" value={aar.asset_used} />
          <Row label="Operator Type" value={aar.operator_type} />
        </GroupCard>

        <GroupCard icon={<User style={{ width: 14, height: 14 }} />} title="Operator">
          <Row label="Name" value={aar.operator_name} />
        </GroupCard>

        <GroupCard icon={<Clock style={{ width: 14, height: 14 }} />} title="Timeline">
          <Row label="Completed" value={fmtDate(aar.completion_date)} />
        </GroupCard>

      </div>

      <div style={stickyFooter}>
        <PrimaryButton onClick={() => nav("/field/aar")}>Back to AARs</PrimaryButton>
      </div>
    </div>
  );
}

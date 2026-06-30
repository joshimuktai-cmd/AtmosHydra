/**
 * DecisionDetailPanel — opens when user clicks "View Details" on a decision card.
 * Uses the exact same Section / Row / MiniChain / ValuePill / TrailRow primitives
 * as ThreatDetailDrawer and TaskDetailDrawer.
 */

import React from "react";
import {
  X, ChevronRight,
  Radio, Activity, Sparkles, AlertTriangle, Target, Zap,
  GitBranch, Brain, Eye, MapPin, Clock,
} from "lucide-react";
import type { BoardCardData } from "./DecisionBoardCard";
import { ENTITY_COLOR, ENTITY_LABEL, getStateWord, stateColor } from "./DecisionBoardCard";
import { fmtCountdown } from "./DecisionBoardCard";
import {
  observations, traces, allIntelObjects,
  threats, missions, operationalTasks, assets,
} from "../../data/mock-data";

const FG = "'Figtree', sans-serif";

/* ================================================================== */
/*  PRIMITIVES — identical to TaskDetailDrawer / ThreatDetailDrawer    */
/* ================================================================== */

function Section({ title, right, children }: { title: string; right?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div style={{ border: "1px solid var(--border)", borderRadius: "var(--radius)", backgroundColor: "var(--card)", overflow: "hidden" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 16px", borderBottom: "1px solid var(--border)", backgroundColor: "var(--secondary)" }}>
        <span style={{ fontSize: 12, fontFamily: FG, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase" as const, color: "var(--card-foreground)" }}>{title}</span>
        {right}
      </div>
      <div>{children}</div>
    </div>
  );
}

function Row({ label, value, last = false }: { label: string; value: React.ReactNode; last?: boolean }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, padding: "12px 16px", borderBottom: last ? "none" : "1px solid var(--border)", fontFamily: FG }}>
      <span style={{ fontSize: 12, fontWeight: 500, color: "var(--muted-foreground)", flexShrink: 0 }}>{label}</span>
      <span style={{ fontSize: 14, fontWeight: 600, color: "var(--foreground)", textAlign: "right" as const, wordBreak: "break-word" as const, minWidth: 0 }}>{value}</span>
    </div>
  );
}

function SectionDivider({ label }: { label: string }) {
  return (
    <div style={{ padding: "8px 16px 8px", borderBottom: "1px solid var(--border)", borderTop: "1px solid var(--border)", backgroundColor: "var(--secondary)" }}>
      <span style={{ fontSize: 12, fontFamily: FG, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase" as const, color: "var(--muted-foreground)" }}>{label}</span>
    </div>
  );
}

function ValuePill({ label, bg, color, border }: { label: string; bg: string; color: string; border: string }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", padding: "4px 12px", borderRadius: 20, border: `1.5px solid ${border}`, backgroundColor: bg, fontSize: 12, fontFamily: FG, fontWeight: 700, color, lineHeight: "18px", whiteSpace: "nowrap" as const }}>{label}</span>
  );
}

function ColoredValue({ label, color }: { label: string; color?: string }) {
  return <span style={{ fontSize: 14, fontFamily: FG, fontWeight: 600, color: color || "var(--foreground)" }}>{label}</span>;
}

function Tag({ label, color }: { label: string; color?: string }) {
  return (
    <span style={{ display: "inline-flex", padding: "4px 8px", borderRadius: 4, border: `1px solid ${color || "var(--border)"}`, backgroundColor: color ? `color-mix(in srgb, ${color} 12%, transparent)` : "var(--secondary)", fontSize: 12, fontFamily: FG, fontWeight: 600, color: color || "var(--foreground)", lineHeight: "16px", whiteSpace: "nowrap" as const }}>{label}</span>
  );
}

function TrailRow({ icon: Icon, title, subtitle, first = false }: { icon: React.ElementType; title: string; subtitle?: string; first?: boolean }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, width: "100%", padding: "12px 16px", borderTop: first ? "none" : "1px solid var(--border)", fontFamily: FG }}>
      <div style={{ width: 28, height: 28, borderRadius: "var(--radius)", backgroundColor: "var(--badge-indigo-bg)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        <Icon style={{ width: 14, height: 14, color: "var(--badge-indigo-text)" }} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: "var(--foreground)", lineHeight: "18px" }}>{title}</div>
        {subtitle && <div style={{ fontSize: 12, fontWeight: 500, color: "var(--muted-foreground)", lineHeight: "16px", marginTop: 4 }}>{subtitle}</div>}
      </div>
      <ChevronRight style={{ width: 16, height: 16, color: "var(--muted-foreground)", flexShrink: 0 }} />
    </div>
  );
}

function MiniChain({ steps, current }: { steps: string[]; current: string }) {
  const idx = steps.indexOf(current);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 4, width: "100%", padding: "16px 16px", borderBottom: "1px solid var(--border)" }}>
      {steps.map((step, i) => {
        const active = step === current;
        const past = idx >= 0 && i < idx;
        const color = active ? "var(--chart-blue)" : past ? "var(--chart-green)" : "var(--border)";
        return (
          <React.Fragment key={step}>
            <div title={step.replace(/_/g, " ")} style={{ width: active ? 8 : 6, height: active ? 8 : 6, borderRadius: "50%", backgroundColor: color, flexShrink: 0, boxShadow: active ? `0 0 0 2px color-mix(in srgb, ${color} 25%, transparent)` : "none" }} />
            {i < steps.length - 1 && <div style={{ flex: 1, height: 2, backgroundColor: past ? "var(--chart-green)" : "var(--border)" }} />}
          </React.Fragment>
        );
      })}
    </div>
  );
}

function ProsePad({ text }: { text: string }) {
  return (
    <div style={{ padding: "12px 16px" }}>
      <p style={{ margin: 0, fontSize: 12, fontFamily: FG, fontWeight: 400, color: "var(--muted-foreground)", lineHeight: 1.6 }}>{text}</p>
    </div>
  );
}

/* ================================================================== */
/*  HELPERS                                                            */
/* ================================================================== */

function srcToDiscipline(st: string) {
  const m: Record<string, string> = { RADAR: "MASINT", RF: "SIGINT", SITUATION_REPORT: "HUMINT", SITREP: "HUMINT", OPTICAL: "IMINT", ACOUSTIC: "ACINT" };
  return m[st] || st;
}

function srcToSubtype(st: string) {
  const m: Record<string, string> = { RADAR: "Radar Track", RF: "RF Signal", SITUATION_REPORT: "SITREP Report", OPTICAL: "Optical Track", ACOUSTIC: "Acoustic Signal" };
  return m[st] || st;
}

function fmtT(hash: number, offset = 0): string {
  const base = 52390 + offset;
  const s = (base + (hash % 600)) % 86400;
  return `${String(Math.floor(s / 3600)).padStart(2, "0")}:${String(Math.floor((s % 3600) / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}Z`;
}

function idHash(id: string) { return id.split("").reduce((a, c) => a + c.charCodeAt(0), 0); }

function confBadge(pct: number) {
  if (pct >= 80) return { bg: "var(--badge-success-bg)", color: "var(--badge-success-text)", border: "var(--badge-success-text)" };
  if (pct >= 60) return { bg: "var(--badge-warning-bg)", color: "var(--badge-warning-text)", border: "var(--badge-warning-text)" };
  return { bg: "var(--badge-error-bg)", color: "var(--badge-error-text)", border: "var(--badge-error-text)" };
}

function stateBadgeStyle(sc: string) {
  return { bg: `color-mix(in srgb, ${sc} 14%, transparent)`, color: sc, border: `color-mix(in srgb, ${sc} 30%, transparent)` };
}

/* ================================================================== */
/*  ENTITY CONTENT                                                     */
/* ================================================================== */

function ObsContent({ data }: { data: BoardCardData }) {
  const obs = observations.find(o => o.id === data.id);
  const h = idHash(data.id);
  const conf = data.confidence ?? (obs?.confidence ? Math.round(obs.confidence * 100) : 75);
  const cb = confBadge(conf);
  const srcType = obs?.source_type || data.sourceType || "RADAR";
  const traceId = obs?.promoted_to_trace_id || data.upstreamIds?.[0] || "—";
  const lat = obs?.location.lat ?? 26.9135;
  const lng = obs?.location.lng ?? 75.7872;
  const alt = obs?.location.alt ?? 140;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <Section title="Summary">
        <Row label="Confidence" value={<ValuePill label={`${conf}%`} {...cb} />} />
        <Row label="Discipline" value={srcToDiscipline(srcType)} />
        <Row label="Subtype" value={srcToSubtype(srcType)} />
        <Row label="Source" value={`${srcToSubtype(srcType)} Sensor`} />
        <Row label="Provider" value="EDGE Sensor Grid" />
        <Row label="Source ID" value={`${srcType.slice(0, 5)}-${String(h % 99).padStart(2, "0")}`} last />
      </Section>

      <Section title="Context">
        <Row label="Area" value={<ColoredValue label={data.areaName || "Sector 4"} />} />
        <Row label="Latitude" value={lat.toFixed(4)} />
        <Row label="Longitude" value={lng.toFixed(4)} />
        <Row label="Altitude" value={`${alt} m`} />
        <Row label="Observed at" value={fmtT(h)} />
        <Row label="Received at" value={fmtT(h, 2)} last />
      </Section>

      <Section title="Evidence">
        {obs?.note && <ProsePad text={obs.note} />}
        <SectionDivider label="Linked Trace" />
        <TrailRow icon={Activity} title={traceId !== "—" ? traceId : "No trace linked"} subtitle="Trace object" first />
      </Section>
    </div>
  );
}

function TrcContent({ data }: { data: BoardCardData }) {
  const tr = traces.find(t => t.id === data.id);
  const h = idHash(data.id);
  const conf = data.confidence ?? 80;
  const cb = confBadge(conf);
  const obsIds = tr?.derived_from_obs || data.upstreamIds || [];
  const intelId = tr?.promoted_to_intel_id || "—";
  const pts = tr?.path_points || [];
  const lat = pts[0]?.lat ?? 26.9135;
  const lng = pts[0]?.lng ?? 75.7872;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <Section title="Summary">
        <Row label="Confidence" value={<ValuePill label={`${conf}%`} {...cb} />} />
        <Row label="Direction" value={data.traceDirection || "—"} />
        <Row label="Movement" value={data.traceMovement || "—"} />
        <Row label="Speed" value={data.traceSpeed != null ? `${data.traceSpeed} m/s` : "—"} />
        <Row label="Altitude" value={data.traceAltitude != null ? `${data.traceAltitude} m` : "—"} last />
      </Section>

      <Section title="Context">
        <Row label="Area" value={<ColoredValue label="Sector 4" />} />
        <Row label="Latitude" value={lat.toFixed(4)} />
        <Row label="Longitude" value={lng.toFixed(4)} />
        <Row label="First seen" value={fmtT(h)} />
        <Row label="Last seen" value={fmtT(h, 130)} />
        <Row label="Last updated" value={fmtT(h, 135)} last />
      </Section>

      <Section title="Evidence">
        <SectionDivider label={`Observations (${obsIds.length})`} />
        {obsIds.slice(0, 4).map((oid, i) => (
          <TrailRow key={oid} icon={Radio} title={oid} subtitle="Observation" first={i === 0} />
        ))}
        {intelId !== "—" && (
          <>
            <SectionDivider label="Intel" />
            <TrailRow icon={Sparkles} title={intelId} subtitle="Intel object" first />
          </>
        )}
      </Section>
    </div>
  );
}

function IntContent({ data }: { data: BoardCardData }) {
  const intel = (allIntelObjects as any[]).find((i: any) => (i.id || i.intel_id) === data.id);
  const h = idHash(data.id);
  const conf = data.confidence ?? (intel?.source_confidence ? Math.round(intel.source_confidence * 100) : 88);
  const cb = confBadge(conf);
  const cls = intel?.classification || data.classification || "Hostile";
  const clsColor = cls === "Hostile" ? "var(--badge-error-text)" : cls === "Friendly" ? "var(--badge-success-text)" : "var(--muted-foreground)";
  const linkedThreat = intel?.linked_threat_id || data.linkedItems?.find(l => l.label !== "Trace")?.id || "—";
  const linkedTraces = traces.filter(t => t.promoted_to_intel_id === data.id);
  const linkedObs = linkedTraces.flatMap(t => t.derived_from_obs).slice(0, 3);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <Section title="Summary">
        <Row label="Confidence" value={<ValuePill label={`${conf}%`} {...cb} />} />
        <Row label="Classification" value={<ColoredValue label={cls} color={clsColor} />} />
        <Row label="Analyst" value={`OP-${String(h % 20).padStart(2, "0")}`} />
        <Row label="Assessed at" value={fmtT(h, 5)} last />
      </Section>

      <Section title="Context">
        <Row label="First seen" value={fmtT(h, -130)} />
        <Row label="Last seen" value={fmtT(h, 10)} last />
      </Section>

      <Section title="Evidence">
        {linkedTraces.length > 0 && (
          <>
            <SectionDivider label={`Traces (${linkedTraces.length})`} />
            {linkedTraces.slice(0, 3).map((t, i) => (
              <TrailRow key={t.id} icon={Activity} title={t.id} subtitle="Trace object" first={i === 0} />
            ))}
          </>
        )}
        {linkedObs.length > 0 && (
          <>
            <SectionDivider label={`Observations (${linkedObs.length})`} />
            {linkedObs.map((oid, i) => (
              <TrailRow key={oid} icon={Radio} title={oid} subtitle="Observation" first={i === 0} />
            ))}
          </>
        )}
        {linkedThreat !== "—" && (
          <>
            <SectionDivider label="Threat" />
            <TrailRow icon={AlertTriangle} title={linkedThreat} subtitle="Threat object" first />
          </>
        )}
      </Section>
    </div>
  );
}

function ThrContent({ data }: { data: BoardCardData }) {
  const thr = threats.find(t => t.id === data.id);
  const h = idHash(data.id);
  const conf = data.confidence ?? (thr ? Math.round(thr.confidence_score * 100) : 80);
  const cb = confBadge(conf);
  const cls = data.classification || thr?.classification || "Hostile";
  const clsColor = cls === "Hostile" ? "var(--badge-error-text)" : "var(--muted-foreground)";
  const sev = data.severity || thr?.priorityTier || "High";
  const sevColor = sev === "Critical" ? "var(--badge-error-text)" : sev === "High" ? "var(--badge-warning-text)" : undefined;
  const linkedMsn = missions.find(m => m.linked_threat_id === data.id);
  const intelIds = thr?.associated_intel_ids || data.upstreamIds || [];
  const lat = thr?.current_position.lat ?? 26.91;
  const lng = thr?.current_position.lng ?? 75.78;
  const alt = (thr as any)?.current_position?.alt ?? 140;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <Section title="Summary">
        <Row label="Confidence" value={<ValuePill label={`${conf}%`} {...cb} />} />
        <Row label="Classification" value={<ColoredValue label={cls} color={clsColor} />} />
        <Row label="Priority" value={<ColoredValue label={sev} color={sevColor} />} />
        <Row label="State" value={data.state.replace(/_/g, " ")} last />
      </Section>

      <Section title="Context">
        <Row label="Latitude" value={lat.toFixed(4)} />
        <Row label="Longitude" value={lng.toFixed(4)} />
        <Row label="Altitude" value={`${alt} m`} />
        <Row label="Last update" value={fmtT(h, 10)} last />
      </Section>

      <Section title="Evidence">
        {intelIds.length > 0 && (
          <>
            <SectionDivider label={`Intel (${intelIds.length})`} />
            {intelIds.slice(0, 3).map((iid, i) => (
              <TrailRow key={iid} icon={Sparkles} title={iid} subtitle="Intel object" first={i === 0} />
            ))}
          </>
        )}
        {linkedMsn && (
          <>
            <SectionDivider label="Mission" />
            <TrailRow icon={Target} title={linkedMsn.id} subtitle={linkedMsn.mission_type} first />
          </>
        )}
      </Section>
    </div>
  );
}

function MsnContent({ data, elapsed }: { data: BoardCardData; elapsed: number }) {
  const msn = missions.find(m => m.id === data.id);
  const h = idHash(data.id);
  const msnTasks = operationalTasks.filter(t => t.linked_mission_id === data.id);
  const completedTasks = msnTasks.filter(t => t.state === "COMPLETED").length;
  const taskProgressStr = msnTasks.length > 0 ? `${completedTasks} of ${msnTasks.length} complete` : "—";
  const taskList = msnTasks.map(t => t.id).join(" · ") || "—";
  const msnAssets = msn?.assigned_asset_ids || [];
  const assetNames = msnAssets.map(aid => assets.find(a => a.id === aid)?.name || aid).join(" · ") || "—";
  const linkedThreat = msn?.linked_threat_id || data.linkedItems?.find(l => l.label === "Threat")?.id;
  const linkedIntel = linkedThreat ? ((allIntelObjects as any[]).find((i: any) => i.linked_threat_id === linkedThreat)?.id || (allIntelObjects as any[]).find((i: any) => i.linked_threat_id === linkedThreat)?.intel_id) : undefined;
  const intelObj = linkedThreat ? threats.find(t => t.id === linkedThreat) : undefined;
  const intelIds = intelObj?.associated_intel_ids?.slice(0, 2) || [];
  const linkedTrcIds = linkedIntel ? traces.filter(t => t.promoted_to_intel_id === linkedIntel).map(t => t.id) : [];
  const linkedObsIds = linkedTrcIds.flatMap(tid => traces.find(t => t.id === tid)?.derived_from_obs || []).slice(0, 2);
  const rem = data.timerSec != null ? Math.max(0, data.timerSec - elapsed) : null;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <Section title="Summary">
        <Row label="Operation type" value={msn?.mission_type || data.missionType || "Counter-UAS"} />
        <Row label="Intent" value={msn?.engagementMode || data.engagementMode || "DISRUPT"} />
        <Row label="Platform class" value="DRONE" />
        <Row label="Engagement scope" value={(msn as any)?.isSwarm ? "SWARM" : "SINGLE"} last />
      </Section>

      <Section title="Context">
        {rem !== null && <Row label="Timer" value={<ColoredValue label={`Elapsed ${fmtCountdown(rem)}`} color="var(--muted-foreground)" />} />}
        <Row label="Task progress" value={<ColoredValue label={taskProgressStr} color="var(--chart-green)" />} />
        <Row label="Tasks" value={taskList} last />
      </Section>

      <Section title="Evidence">
        {linkedThreat && (
          <>
            <SectionDivider label="Threat" />
            <TrailRow icon={AlertTriangle} title={linkedThreat} subtitle="Threat object" first />
          </>
        )}
        {intelIds.length > 0 && (
          <>
            <SectionDivider label="Intel" />
            {intelIds.map((iid, i) => <TrailRow key={iid} icon={Sparkles} title={iid} subtitle="Intel object" first={i === 0} />)}
          </>
        )}
        {linkedTrcIds.length > 0 && (
          <>
            <SectionDivider label="Traces" />
            {linkedTrcIds.slice(0, 2).map((tid, i) => <TrailRow key={tid} icon={Activity} title={tid} subtitle="Trace object" first={i === 0} />)}
          </>
        )}
        {linkedObsIds.length > 0 && (
          <>
            <SectionDivider label="Observations" />
            {linkedObsIds.map((oid, i) => <TrailRow key={oid} icon={Radio} title={oid} subtitle="Observation" first={i === 0} />)}
          </>
        )}
      </Section>

      <Section title="Execution">
        <Row label="Zone" value={<ColoredValue label="Zone Alpha" />} />
        <Row label="Authority" value={<ColoredValue label={msn?.mission_type?.includes("RF") || msn?.mission_type?.includes("UAS") ? "RF Permitted" : "Rules of Engagement"} color="var(--chart-green)" />} />
        <Row label="Assets" value={assetNames} />
        <Row label="Operators" value={[msn?.assignee, `OP-${String(h % 20).padStart(2, "0")}`].filter(Boolean).join(" · ") || "—"} last />
      </Section>
    </div>
  );
}

function TskContent({ data, elapsed }: { data: BoardCardData; elapsed: number }) {
  const task = operationalTasks.find(t => t.id === data.id);
  const msn = missions.find(m => m.id === (task?.linked_mission_id || data.linkedItems?.find(l => l.label === "Mission")?.id));
  const assetId = msn?.assigned_asset_ids?.[0];
  const asset = assetId ? assets.find(a => a.id === assetId) : null;
  const rem = task?.timer_remaining_sec != null ? Math.max(0, task.timer_remaining_sec - elapsed) : null;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <Section title="Summary">
        <Row label="Directive" value={data.directive || task?.note || "—"} />
        <Row label="Type" value={data.taskType || "—"} />
        <Row label="State" value={data.state.replace(/_/g, " ")} last />
      </Section>

      <Section title="Context">
        {msn && <Row label="Mission" value={<ColoredValue label={msn.id} color="var(--chart-indigo)" />} />}
        {rem !== null && <Row label="Timer" value={fmtCountdown(rem)} />}
        <Row label="Priority" value={data.severity || "Normal"} last />
      </Section>

      <Section title="Execution">
        <Row label="Assignee" value={data.assignee || task?.assignee || "—"} />
        <Row label="Asset" value={asset?.name || data.assetName || "—"} />
        <Row label="Authority" value={msn?.engagementMode || "Manual"} last />
      </Section>

      {msn && (
        <Section title="Linked Mission">
          <TrailRow icon={Target} title={msn.id} subtitle={msn.mission_type} first />
        </Section>
      )}
    </div>
  );
}

/* ================================================================== */
/*  PANEL SHELL                                                        */
/* ================================================================== */

export function DecisionDetailPanel({
  data, elapsed, onClose,
}: {
  data: BoardCardData;
  elapsed: number;
  onClose: () => void;
}) {
  const ec = ENTITY_COLOR[data.type] || "#6B7280";
  const stWord = getStateWord(data.type, data.state);
  const sc = stateColor(stWord);
  const sbs = stateBadgeStyle(sc);

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        style={{ position: "fixed", inset: 0, zIndex: 50, backgroundColor: "rgba(0,0,0,0.2)", backdropFilter: "blur(2px)" }}
      />

      {/* Panel */}
      <div
        className="db-detail-panel-enter"
        style={{
          position: "fixed", top: 0, right: 0, bottom: 0, zIndex: 51,
          width: "min(400px, 92vw)",
          display: "flex", flexDirection: "column",
          backgroundColor: "var(--card)",
          borderLeft: "1px solid var(--border)",
          boxShadow: "-4px 0 24px rgba(0,0,0,0.12)",
          fontFamily: FG,
          overflow: "hidden",
        }}
      >
        {/* ── Header ── */}
        <div style={{
          flexShrink: 0,
          display: "flex", alignItems: "center", gap: 12,
          padding: "0 16px", height: 56,
          borderBottom: "1px solid var(--border)",
          backgroundColor: "var(--card)",
        }}>
          {/* Entity type + ID */}
          <div style={{ flex: 1, minWidth: 0, display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 12, fontWeight: 800, letterSpacing: "0.05em", color: ec, fontFamily: FG, textTransform: "uppercase" as const, whiteSpace: "nowrap" }}>
              {ENTITY_LABEL[data.type] || data.type}
            </span>
            <span style={{ fontSize: 12, color: "var(--muted-foreground)", fontWeight: 400, fontFamily: FG }}>·</span>
            <span style={{ fontSize: 12, fontWeight: 600, color: "var(--muted-foreground)", fontFamily: FG, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {data.id}
            </span>
          </div>

          {/* State badge */}
          <span style={{
            display: "inline-flex", alignItems: "center", gap: 4,
            padding: "4px 12px", borderRadius: 20,
            backgroundColor: sbs.bg, border: `1px solid ${sbs.border}`,
            fontSize: 12, fontWeight: 700, color: sbs.color,
            fontFamily: FG, whiteSpace: "nowrap" as const, flexShrink: 0,
          }}>
            <span style={{ width: 5, height: 5, borderRadius: "50%", backgroundColor: sc, flexShrink: 0 }} />
            {stWord}
          </span>

          {/* Close */}
          <button
            onClick={onClose}
            style={{
              width: 32, height: 32, borderRadius: "var(--radius)",
              border: "1px solid var(--border)", backgroundColor: "var(--card)",
              display: "flex", alignItems: "center", justifyContent: "center",
              cursor: "pointer", flexShrink: 0,
            }}
            onMouseEnter={e => { e.currentTarget.style.backgroundColor = "var(--secondary)"; }}
            onMouseLeave={e => { e.currentTarget.style.backgroundColor = "var(--card)"; }}
          >
            <X style={{ width: 14, height: 14, color: "var(--muted-foreground)" }} />
          </button>
        </div>

        {/* ── Body ── */}
        <div style={{ flex: 1, overflowY: "auto", padding: 16, display: "flex", flexDirection: "column", gap: 16 }}>
          {data.type === "OBS" && <ObsContent data={data} />}
          {data.type === "TRC" && <TrcContent data={data} />}
          {data.type === "INT" && <IntContent data={data} />}
          {data.type === "THR" && <ThrContent data={data} />}
          {data.type === "MSN" && <MsnContent data={data} elapsed={elapsed} />}
          {data.type === "TSK" && <TskContent data={data} elapsed={elapsed} />}
        </div>
      </div>
    </>
  );
}



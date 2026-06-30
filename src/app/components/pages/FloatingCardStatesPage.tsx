/**
 * FloatingCardStatesPage (/card-states, /floating-cards) — consolidated gallery
 * of the EXACT task/warning card from the map's "My Tasks" / "Team Tasks"
 * decision panels (shared DecisionCard + AlertCta + the real StatusBadge), shown
 * across every lifecycle state for both scopes — My (for me) and Team (my team).
 * Data points mirror the live panels.
 */
import React from "react";
import { useNavigate } from "react-router";
import { ArrowLeft } from "lucide-react";
import { DecisionCard, AlertCta } from "../shared/DecisionCard";

const FG = "'Figtree', sans-serif";
const TASK_ACCENT = "#dc2626";
const WARN_ACCENT = "#f59e0b";

type Scope = "for-me" | "my-team";
type TaskRow = { id: string; state: string; threat: string; payload: string; target: string; last: string; totSec: number };
type WarnRow = { id: string; read: string; threat: string; payload: string; target: string };

/** Exact data points from the live DecisionPanel, extended to cover every state. */
const TASKS: Record<Scope, TaskRow[]> = {
  "for-me": [
    { id: "TS0184", state: "Dispatched",  threat: "TH4421 · DJI Matrice 300",    payload: "Yes · Explosive",   target: "Pathankot AB · VP",    last: "CU0001 · DroneShield",  totSec: 95 },
    { id: "TS0186", state: "Upcoming",     threat: "TH2298 · Unknown quadcopter", payload: "No",                target: "Sector 4 · VA",        last: "CU0002 · AUDS Mk2",     totSec: 60 },
    { id: "TS0187", state: "Accepted",     threat: "TH3360 · Wing Loong II",      payload: "None assessed",     target: "Adampur AB · VP",      last: "CU0004 · SkyWall",      totSec: 80 },
    { id: "TS0185", state: "Active",       threat: "TH3107 · Bayraktar TB2",      payload: "Unknown",          target: "VP Cluster B · VP",    last: "CU0003 · SkyWall Auto", totSec: 110 },
    { id: "TS0181", state: "AAR pending",  threat: "TH2990 · ScanEagle",          payload: "Signals payload",   target: "Sector 7 NFZ · VA",    last: "CU0003 · DSS",          totSec: 0 },
    { id: "TS0178", state: "Completed",    threat: "TH2871 · Shahed-129",         payload: "Munition (susp.)",  target: "Jalandhar Cantt · VA", last: "CU0002 · AUDS Mk2",     totSec: 0 },
    { id: "TS0176", state: "Aborted",      threat: "TH2810 · Orlan-10",           payload: "EO/IR camera",      target: "Mukerian Power · VP",  last: "CU0001 · DroneShield",  totSec: 0 },
    { id: "TS0174", state: "Rejected",     threat: "TH2755 · Wasp III",           payload: "No",                target: "Pathankot AB · VP",    last: "CU0004 · SkyWall",      totSec: 0 },
  ],
  "my-team": [
    { id: "TS0191", state: "Dispatching",  threat: "TH5510 · Orlan-10",       payload: "Yes · ISR",       target: "Adampur AB · VP",    last: "Op. R. Nair · CU0004",  totSec: 18 },
    { id: "TS0194", state: "Dispatched",   threat: "TH5540 · Bayraktar TB2",  payload: "Yes · Explosive", target: "Pathankot AB · VP",  last: "Op. P. Menon · CU0002", totSec: 88 },
    { id: "TS0192", state: "Active",       threat: "TH5520 · DJI Mavic 3",    payload: "Unknown",         target: "Convoy Bravo · VA",  last: "Op. V. Reddy · CU0001", totSec: 100 },
    { id: "TS0193", state: "Completed",    threat: "TH5530 · Shahed-136",     payload: "Yes · Munition",  target: "Mukerian Power · VP", last: "Op. A. Bose · CU0003",  totSec: 0 },
    { id: "TS0189", state: "Aborted",      threat: "TH5505 · ScanEagle",      payload: "Signals payload", target: "Sector 4 · VA",      last: "Op. R. Nair · CU0004",  totSec: 0 },
    { id: "TS0188", state: "Rejected",     threat: "TH5499 · Wing Loong II",  payload: "None assessed",   target: "Jalandhar Cantt · VA", last: "Op. V. Reddy · CU0001", totSec: 0 },
  ],
};

const WARNS: Record<Scope, WarnRow[]> = {
  "for-me": [
    { id: "WN0031", read: "Unread",       threat: "TH4421 · DJI Matrice 300",    payload: "Yes · Explosive", target: "Pathankot AB · VP" },
    { id: "WN0032", read: "Read",         threat: "TH3107 · Bayraktar TB2",      payload: "Unknown",        target: "VP Cluster B · VP" },
    { id: "WN0030", read: "Acknowledged", threat: "TH2298 · Unknown quadcopter", payload: "No",             target: "Sector 4 · VA" },
  ],
  "my-team": [
    { id: "WN0041", read: "Unread",       threat: "TH5510 · Orlan-10",    payload: "Yes · ISR", target: "Adampur AB · VP" },
    { id: "WN0042", read: "Read",         threat: "TH5520 · DJI Mavic 3", payload: "Unknown",   target: "Convoy Bravo · VA" },
  ],
};

/** Same lifecycle CTA logic as the live panel. */
function ctaLabel(state: string): string | null {
  const s = state.toLowerCase();
  if (s === "dispatched" || s === "upcoming" || s === "dispatching") return "Accept task";
  if (s === "accepted") return "Start task";
  if (s === "active") return "End task";
  return null;
}

function TaskCard({ d, scope }: { d: TaskRow; scope: Scope }) {
  const isMy = scope === "for-me";
  const rows = [
    { label: "Threat", value: d.threat },
    { label: "Payload", value: d.payload },
    { label: "Target", value: d.target },
    { label: isMy ? "CUAS" : "Assignee", value: d.last },
  ];
  const lbl = isMy ? ctaLabel(d.state) : null;
  const sl = d.state.toLowerCase();
  return (
    <div style={{ width: 330 }}>
      <DecisionCard id={d.id} state={d.state} accent={TASK_ACCENT} typeLabel="Task" rows={rows} totSec={d.totSec} redBorder>
        <AlertCta label="Review" />
        {isMy && lbl && <AlertCta label={lbl} primary={lbl !== "End task"} danger={lbl === "End task"} />}
        {!isMy && (sl === "dispatching" || sl === "dispatched") && <AlertCta label="Abort" danger />}
      </DecisionCard>
    </div>
  );
}

function WarnCard({ d }: { d: WarnRow }) {
  const rows = [
    { label: "Threat", value: d.threat },
    { label: "Payload", value: d.payload },
    { label: "Target", value: d.target },
  ];
  return (
    <div style={{ width: 330 }}>
      <DecisionCard id={d.id} state={d.read} accent={WARN_ACCENT} typeLabel="Warning" rows={rows}>
        {d.read !== "Acknowledged" && <AlertCta label="Acknowledge" primary />}
        <AlertCta label="Review" />
      </DecisionCard>
    </div>
  );
}

function Section({ title, sub, children }: { title: string; sub: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 44 }}>
      <div style={{ marginBottom: 16, display: "flex", alignItems: "baseline", gap: 10, flexWrap: "wrap" }}>
        <span style={{ fontSize: 16, fontWeight: 700, letterSpacing: -0.1 }}>{title}</span>
        <span style={{ fontSize: 12, color: "var(--muted-foreground)", letterSpacing: 0.2, fontWeight: 500 }}>{sub}</span>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 20, alignItems: "flex-start" }}>{children}</div>
    </div>
  );
}

export function FloatingCardStatesPage() {
  const navigate = useNavigate();
  return (
    <div style={{ minHeight: "100vh", backgroundColor: "var(--background)", fontFamily: FG, color: "var(--foreground)" }}>
      <div style={{
        borderBottom: "1px solid var(--border)", backgroundColor: "var(--card)",
        padding: "20px 28px", display: "flex", alignItems: "center", gap: 12, position: "sticky", top: 0, zIndex: 5,
      }}>
        <button onClick={() => navigate(-1)} aria-label="Back" style={{
          width: 36, height: 36, borderRadius: "var(--radius-button)", border: "1px solid var(--edge-gray-300)",
          backgroundColor: "var(--card)", cursor: "pointer", display: "inline-flex", alignItems: "center", justifyContent: "center",
        }}><ArrowLeft size={16} /></button>
        <div>
          <div style={{ fontSize: 20, fontWeight: 700, letterSpacing: -0.2 }}>Decision cards — all states</div>
          <div style={{ fontSize: 14, color: "var(--muted-foreground)", marginTop: 2, maxWidth: 780 }}>
            The exact task &amp; warning cards from the map's <strong>My Tasks</strong> and <strong>Team Tasks</strong> panels, across every lifecycle state. Tasks (for me): Review + Accept → Start → End. Tasks (team): Review + Abort while dispatching. Warnings: Review + Acknowledge. AAR is submitted from the Tasks table, never on the card.
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 1280, margin: "0 auto", padding: "28px 28px 72px" }}>
        <Section title="My — Tasks" sub="for me · Review + Accept (dispatched) / Start (accepted) / End (active); end-states are Review-only">
          {TASKS["for-me"].map((d) => <TaskCard key={d.id} d={d} scope="for-me" />)}
        </Section>

        <Section title="My — Warnings" sub="for me · Acknowledge + Review">
          {WARNS["for-me"].map((d) => <WarnCard key={d.id} d={d} />)}
        </Section>

        <Section title="Team — Tasks" sub="my team · Review + Abort (only while dispatching); otherwise Review-only">
          {TASKS["my-team"].map((d) => <TaskCard key={d.id} d={d} scope="my-team" />)}
        </Section>

        <Section title="Team — Warnings" sub="my team · Acknowledge + Review">
          {WARNS["my-team"].map((d) => <WarnCard key={d.id} d={d} />)}
        </Section>
      </div>
    </div>
  );
}

export default FloatingCardStatesPage;

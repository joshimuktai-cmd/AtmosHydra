/**
 * V3 Tasks — Brutalist task board with inline mission-creation flow.
 * New Task button opens a 4-step overlay: Type → Location → Details → Review.
 */
import React, { useState } from "react";
import { BG, TEXT, GRAY, LIGHT, RED, AMBER, GREEN, MONO, SANS } from "./v3-tokens";
import { tasks2, type TaskEntry, type TaskPriority, formatHHMM, timeUntil } from "../field-v2/mock-data-v2";

const PRIO: Record<string, string> = { P1: RED, P2: AMBER, P3: GRAY };

/* ─────────────────────────────────────────────────────────────── */
/* Mission Creation Types                                          */
/* ─────────────────────────────────────────────────────────────── */

const MISSION_TYPES = [
  { id: "cuas", label: "C-UAS RESPONSE", sub: "Engage or neutralize threat" },
  { id: "deploy", label: "DEPLOY ASSET", sub: "Position EW / kinetic asset" },
  { id: "visual", label: "VISUAL ID", sub: "Confirm UAS type and intent" },
  { id: "patrol", label: "PATROL", sub: "Sector sweep or observation" },
  { id: "collect", label: "COLLECT DEBRIS", sub: "Post-engagement recovery" },
  { id: "other", label: "OTHER", sub: "Custom mission" },
];

const SECTORS = ["ALPHA", "BRAVO", "CHARLIE", "DELTA", "ECHO"];
const PRIORITIES: TaskPriority[] = ["P1", "P2", "P3"];
const ASSIGNEES = ["ME", "Cpl. Anand", "Sgt. Kumar", "Lt. Mehta", "Cpl. Sharma"];

interface NewMission {
  type: string;
  typeLabel: string;
  sector: string;
  grid: string;
  altitude: string;
  priority: TaskPriority;
  assignee: string;
  dueHHMM: string;
  notes: string;
}

const DEFAULT_MISSION: NewMission = {
  type: "",
  typeLabel: "",
  sector: "",
  grid: "",
  altitude: "",
  priority: "P2",
  assignee: "ME",
  dueHHMM: "",
  notes: "",
};

/* ─────────────────────────────────────────────────────────────── */
/* Primitives                                                      */
/* ─────────────────────────────────────────────────────────────── */

function OptionRow({
  label, sub, selected, onClick,
}: { label: string; sub?: string; selected?: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        width: "100%", padding: "20px 24px",
        border: "none", borderBottom: `1px solid ${LIGHT}`,
        background: selected ? TEXT : BG,
        cursor: "pointer", textAlign: "left",
        transition: "background 0.1s",
      }}
    >
      <div>
        <div style={{ fontSize: 16, fontWeight: 700, fontFamily: MONO, letterSpacing: "0.04em", color: selected ? BG : TEXT }}>{label}</div>
        {sub && <div style={{ fontSize: 12, fontFamily: MONO, color: selected ? "rgba(255,255,255,0.55)" : GRAY, marginTop: 4 }}>{sub}</div>}
      </div>
      <div style={{
        width: 20, height: 20, borderRadius: "50%",
        border: `2px solid ${selected ? BG : LIGHT}`,
        backgroundColor: selected ? BG : "transparent",
        flexShrink: 0,
        display: "flex", alignItems: "center", justifyContent: "center",
      }}>
        {selected && <div style={{ width: 8, height: 8, borderRadius: "50%", backgroundColor: TEXT }} />}
      </div>
    </button>
  );
}

function ChipRow({
  options, selected, onSelect, color,
}: { options: string[]; selected: string; onSelect: (v: string) => void; color?: (v: string) => string }) {
  return (
    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
      {options.map(o => {
        const isSelected = o === selected;
        const c = color ? color(o) : TEXT;
        return (
          <button key={o} onClick={() => onSelect(o)} style={{
            height: 40, padding: "0 20px",
            border: `2px solid ${isSelected ? c : LIGHT}`,
            borderRadius: 0,
            background: isSelected ? c : BG,
            color: isSelected ? BG : c,
            fontSize: 12, fontWeight: 700, fontFamily: MONO,
            letterSpacing: "0.06em", cursor: "pointer",
            transition: "all 0.1s",
          }}>{o}</button>
        );
      })}
    </div>
  );
}

function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ fontSize: 12, fontWeight: 700, fontFamily: MONO, color: GRAY, letterSpacing: "0.18em", marginBottom: 8 }}>
      {children}
    </div>
  );
}

function TextInput({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <input
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      style={{
        width: "100%", height: 48, padding: "0 16px",
        border: `2px solid ${LIGHT}`,
        borderRadius: 0,
        fontSize: 16, fontFamily: MONO, color: TEXT,
        background: BG, outline: "none", boxSizing: "border-box",
      }}
    />
  );
}

function ReviewRow({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", padding: "16px 0", borderBottom: `1px solid ${LIGHT}` }}>
      <span style={{ fontSize: 12, fontFamily: MONO, color: GRAY, letterSpacing: "0.14em" }}>{label}</span>
      <span style={{ fontSize: 16, fontFamily: MONO, fontWeight: 700, color: TEXT, maxWidth: "60%", textAlign: "right" }}>{value || "—"}</span>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────── */
/* Step Panels                                                     */
/* ─────────────────────────────────────────────────────────────── */

function Step1Type({ data, update }: { data: NewMission; update: (k: keyof NewMission, v: string) => void }) {
  return (
    <div>
      <div style={{ padding: "0 0 8px", borderBottom: `1px solid ${LIGHT}` }} />
      {MISSION_TYPES.map(mt => (
        <OptionRow
          key={mt.id}
          label={mt.label}
          sub={mt.sub}
          selected={data.type === mt.id}
          onClick={() => { update("type", mt.id); update("typeLabel", mt.label); }}
        />
      ))}
    </div>
  );
}

function Step2Location({ data, update }: { data: NewMission; update: (k: keyof NewMission, v: string) => void }) {
  return (
    <div style={{ padding: "24px" }}>
      <div style={{ marginBottom: 24 }}>
        <FieldLabel>SECTOR</FieldLabel>
        <ChipRow options={SECTORS} selected={data.sector} onSelect={v => update("sector", v)} />
      </div>
      <div style={{ marginBottom: 24 }}>
        <FieldLabel>GRID REFERENCE (MGRS)</FieldLabel>
        <TextInput value={data.grid} onChange={v => update("grid", v)} placeholder="38TLN 1842 6305" />
      </div>
      <div>
        <FieldLabel>ALTITUDE (m)</FieldLabel>
        <TextInput value={data.altitude} onChange={v => update("altitude", v)} placeholder="150" />
      </div>
    </div>
  );
}

function Step3Details({ data, update }: { data: NewMission; update: (k: keyof NewMission, v: string) => void }) {
  return (
    <div style={{ padding: "24px" }}>
      <div style={{ marginBottom: 24 }}>
        <FieldLabel>PRIORITY</FieldLabel>
        <ChipRow
          options={PRIORITIES}
          selected={data.priority}
          onSelect={v => update("priority", v)}
          color={v => PRIO[v] || GRAY}
        />
      </div>
      <div style={{ marginBottom: 24 }}>
        <FieldLabel>ASSIGNEE</FieldLabel>
        <div style={{ display: "flex", flexDirection: "column", border: `2px solid ${LIGHT}` }}>
          {ASSIGNEES.map((a, i) => (
            <button key={a} onClick={() => update("assignee", a)} style={{
              padding: "16px 16px", border: "none",
              borderTop: i > 0 ? `1px solid ${LIGHT}` : "none",
              background: data.assignee === a ? TEXT : BG,
              color: data.assignee === a ? BG : TEXT,
              fontSize: 14, fontFamily: MONO, fontWeight: data.assignee === a ? 700 : 400,
              textAlign: "left", cursor: "pointer",
              letterSpacing: "0.04em",
            }}>{a}</button>
          ))}
        </div>
      </div>
      <div style={{ marginBottom: 24 }}>
        <FieldLabel>DUE TIME (HH:MM)</FieldLabel>
        <TextInput value={data.dueHHMM} onChange={v => update("dueHHMM", v)} placeholder="06:30" />
      </div>
      <div>
        <FieldLabel>NOTES (OPTIONAL)</FieldLabel>
        <textarea
          value={data.notes}
          onChange={e => update("notes", e.target.value)}
          placeholder="Additional instructions..."
          rows={3}
          style={{
            width: "100%", padding: "12px 16px",
            border: `2px solid ${LIGHT}`, borderRadius: 0,
            fontSize: 14, fontFamily: MONO, color: TEXT,
            background: BG, outline: "none", resize: "none",
            boxSizing: "border-box", lineHeight: "20px",
          }}
        />
      </div>
    </div>
  );
}

function Step4Review({ data }: { data: NewMission }) {
  return (
    <div style={{ padding: "24px" }}>
      <div style={{
        padding: "16px", marginBottom: 24,
        backgroundColor: "#F5F5F5",
        border: `2px solid ${LIGHT}`,
      }}>
        <div style={{ fontSize: 12, fontFamily: MONO, color: GRAY, letterSpacing: "0.16em", marginBottom: 8 }}>MISSION TYPE</div>
        <div style={{ fontSize: 24, fontFamily: MONO, fontWeight: 700, color: TEXT }}>{data.typeLabel || "—"}</div>
      </div>
      <ReviewRow label="SECTOR" value={data.sector} />
      <ReviewRow label="GRID" value={data.grid} />
      <ReviewRow label="ALTITUDE" value={data.altitude ? `${data.altitude} m` : ""} />
      <ReviewRow label="PRIORITY" value={data.priority} />
      <ReviewRow label="ASSIGNEE" value={data.assignee} />
      <ReviewRow label="DUE TIME" value={data.dueHHMM} />
      {data.notes && <ReviewRow label="NOTES" value={data.notes} />}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────── */
/* Creation Overlay                                                */
/* ─────────────────────────────────────────────────────────────── */

const STEPS = ["TYPE", "LOCATION", "DETAILS", "REVIEW"];

function MissionCreateOverlay({
  onClose,
  onCreate,
}: {
  onClose: () => void;
  onCreate: (m: NewMission) => void;
}) {
  const [step, setStep] = useState(0);
  const [data, setData] = useState<NewMission>({ ...DEFAULT_MISSION });

  function update(k: keyof NewMission, v: string) {
    setData(prev => ({ ...prev, [k]: v }));
  }

  function canAdvance() {
    if (step === 0) return !!data.type;
    if (step === 1) return true; // location optional
    if (step === 2) return !!data.dueHHMM;
    return true;
  }

  function handleNext() {
    if (step < 3) { setStep(s => s + 1); }
    else { onCreate(data); }
  }

  const NEXT_LABELS = ["NEXT: LOCATION →", "NEXT: DETAILS →", "NEXT: REVIEW →", "CONFIRM & CREATE"];

  return (
    <div style={{
      position: "absolute", inset: 0, backgroundColor: BG, zIndex: 100,
      display: "flex", flexDirection: "column",
      fontFamily: SANS,
    }}>
      {/* Header */}
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "0 24px",
        height: 56, borderBottom: `1px solid ${LIGHT}`,
        flexShrink: 0,
      }}>
        <button onClick={step === 0 ? onClose : () => setStep(s => s - 1)} style={{
          border: "none", background: "none", padding: "0 0",
          fontSize: 12, fontFamily: MONO, color: GRAY, cursor: "pointer", letterSpacing: "0.06em",
        }}>
          {step === 0 ? "✕ CANCEL" : "← BACK"}
        </button>
        <div style={{ fontSize: 12, fontFamily: MONO, color: GRAY, letterSpacing: "0.2em" }}>
          STEP {step + 1} / {STEPS.length}
        </div>
        <div style={{ width: 60 }} />
      </div>

      {/* Step title */}
      <div style={{ padding: "20px 24px 0", flexShrink: 0 }}>
        <div style={{ fontSize: 12, fontFamily: MONO, color: GRAY, letterSpacing: "0.2em", marginBottom: 4 }}>
          NEW TASK — {STEPS[step]}
        </div>
        <div style={{ fontSize: 28, fontWeight: 700, color: TEXT, letterSpacing: "-0.01em" }}>
          {step === 0 && "Select Mission Type"}
          {step === 1 && "Set Location"}
          {step === 2 && "Task Details"}
          {step === 3 && "Review & Confirm"}
        </div>
        {/* Step progress bar */}
        <div style={{ display: "flex", gap: 4, marginTop: 16 }}>
          {STEPS.map((_, i) => (
            <div key={i} style={{
              flex: 1, height: 3,
              backgroundColor: i <= step ? TEXT : LIGHT,
              transition: "background 0.2s",
            }} />
          ))}
        </div>
      </div>

      {/* Content */}
      <div style={{ flex: 1, overflowY: "auto", WebkitOverflowScrolling: "touch" as any, marginTop: 16 }}>
        {step === 0 && <Step1Type data={data} update={update} />}
        {step === 1 && <Step2Location data={data} update={update} />}
        {step === 2 && <Step3Details data={data} update={update} />}
        {step === 3 && <Step4Review data={data} />}
      </div>

      {/* CTA */}
      <div style={{ padding: "16px 24px", paddingBottom: "calc(16px + env(safe-area-inset-bottom, 0px))", flexShrink: 0, borderTop: `1px solid ${LIGHT}` }}>
        {!canAdvance() && step === 0 && (
          <div style={{ fontSize: 12, fontFamily: MONO, color: GRAY, letterSpacing: "0.12em", marginBottom: 12, textAlign: "center" }}>
            SELECT A TYPE TO CONTINUE
          </div>
        )}
        {!canAdvance() && step === 2 && (
          <div style={{ fontSize: 12, fontFamily: MONO, color: GRAY, letterSpacing: "0.12em", marginBottom: 12, textAlign: "center" }}>
            DUE TIME IS REQUIRED
          </div>
        )}
        <button
          onClick={handleNext}
          disabled={!canAdvance()}
          style={{
            width: "100%", height: 56,
            border: "none", borderRadius: 0,
            backgroundColor: canAdvance() ? TEXT : LIGHT,
            color: canAdvance() ? BG : GRAY,
            fontSize: 14, fontWeight: 700, fontFamily: MONO,
            letterSpacing: "0.08em", cursor: canAdvance() ? "pointer" : "default",
            transition: "background 0.15s",
          }}
        >
          {NEXT_LABELS[step]}
        </button>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────── */
/* Success Flash                                                   */
/* ─────────────────────────────────────────────────────────────── */

function SuccessBanner({ task, onDismiss }: { task: TaskEntry; onDismiss: () => void }) {
  return (
    <div style={{
      position: "absolute", inset: 0, backgroundColor: TEXT, zIndex: 200,
      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
      fontFamily: MONO, padding: 32, gap: 12,
    }}>
      <div style={{ fontSize: 48, lineHeight: 1 }}>✓</div>
      <div style={{ fontSize: 12, color: "rgba(255,255,255,0.5)", letterSpacing: "0.2em" }}>TASK CREATED</div>
      <div style={{ fontSize: 24, fontWeight: 700, color: BG, textAlign: "center", letterSpacing: "0.02em", marginTop: 8 }}>{task.title}</div>
      <div style={{ fontSize: 12, color: "rgba(255,255,255,0.5)", letterSpacing: "0.1em", marginTop: 4 }}>{task.id} · {task.priority} · {task.assignee}</div>
      <button onClick={onDismiss} style={{
        marginTop: 32, height: 52, padding: "0 40px",
        border: "2px solid rgba(255,255,255,0.3)", borderRadius: 0,
        background: "none", color: BG, fontSize: 12, fontWeight: 700,
        fontFamily: MONO, cursor: "pointer", letterSpacing: "0.1em",
      }}>VIEW TASKS</button>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────── */
/* Main Component                                                  */
/* ─────────────────────────────────────────────────────────────── */

export function V3Tasks() {
  const [expanded, setExpanded] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [newTasks, setNewTasks] = useState<TaskEntry[]>([]);
  const [successTask, setSuccessTask] = useState<TaskEntry | null>(null);

  const allTasks = [...tasks2, ...newTasks];

  const sections = [
    { key: "overdue",    label: "OVERDUE",   items: allTasks.filter(t => t.status === "overdue") },
    { key: "active",     label: "ACTIVE",    items: allTasks.filter(t => t.status === "active") },
    { key: "queued",     label: "QUEUED",    items: allTasks.filter(t => t.status === "queued") },
    { key: "done",       label: "COMPLETED", items: allTasks.filter(t => t.status === "completed") },
  ];

  function handleCreate(m: NewMission) {
    const now = new Date();
    const [hh, mm] = (m.dueHHMM || "23:59").split(":");
    const due = new Date(now);
    due.setHours(parseInt(hh || "23"), parseInt(mm || "59"), 0, 0);

    const titleParts = [m.typeLabel];
    if (m.sector) titleParts.push(`in Sector ${m.sector}`);
    if (m.grid) titleParts.push(`at ${m.grid}`);

    const task: TaskEntry = {
      id: `T-${String(100 + newTasks.length + 8).padStart(3, "0")}`,
      title: titleParts.join(" "),
      assignee: m.assignee,
      priority: m.priority,
      status: "queued",
      dueTime: due.toISOString(),
      notes: m.notes || undefined,
    };

    setNewTasks(prev => [task, ...prev]);
    setCreating(false);
    setSuccessTask(task);
  }

  return (
    <div style={{ fontFamily: SANS, minHeight: "100%", position: "relative" }}>
      {/* ── Header with New Task button ── */}
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "20px 24px 16px",
        borderBottom: `1px solid ${LIGHT}`,
      }}>
        <div style={{ fontSize: 24, fontWeight: 700, color: TEXT, letterSpacing: "-0.01em" }}>Tasks</div>
        <button
          onClick={() => setCreating(true)}
          style={{
            height: 36, padding: "0 16px",
            border: "none", borderRadius: 0,
            backgroundColor: TEXT,
            color: BG,
            fontSize: 12, fontWeight: 700, fontFamily: MONO,
            letterSpacing: "0.08em", cursor: "pointer",
          }}
        >
          + NEW TASK
        </button>
      </div>

      {/* ── Task sections ── */}
      {sections.map(sec => {
        if (sec.items.length === 0) return null;
        return (
          <React.Fragment key={sec.key}>
            <div style={{ padding: "20px 24px 8px", fontSize: 12, fontWeight: 400, color: GRAY, letterSpacing: "0.2em", fontFamily: MONO }}>{sec.label}</div>
            {sec.items.map(t => {
              const isOpen = expanded === t.id;
              const isOverdue = t.status === "overdue";
              const isDone = t.status === "completed";
              const isNew = newTasks.some(n => n.id === t.id);
              return (
                <React.Fragment key={t.id}>
                  <div onClick={() => setExpanded(isOpen ? null : t.id)} style={{
                    padding: "16px 24px", borderTop: `1px solid ${LIGHT}`,
                    cursor: "pointer", opacity: isDone ? 0.4 : 1,
                    backgroundColor: isNew && !isDone ? "#FAFFF9" : BG,
                  }}>
                    <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 12 }}>
                      <span style={{ fontSize: 20, fontWeight: 700, color: TEXT, flex: 1 }}>{t.title}</span>
                      <span style={{ fontFamily: MONO, fontSize: 12, fontWeight: 600, color: isOverdue ? RED : GRAY, flexShrink: 0 }}>{formatHHMM(t.dueTime)}</span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 8 }}>
                      <span style={{ fontFamily: MONO, fontSize: 12, color: GRAY }}>{t.assignee}</span>
                      <span style={{ fontFamily: MONO, fontSize: 12, fontWeight: 700, color: PRIO[t.priority] || GRAY }}>{t.priority}</span>
                      <span style={{ fontFamily: MONO, fontSize: 12, color: isOverdue ? RED : GRAY }}>{timeUntil(t.dueTime)}</span>
                      {isNew && <span style={{ fontFamily: MONO, fontSize: 12, fontWeight: 700, color: GREEN, letterSpacing: "0.1em" }}>NEW</span>}
                    </div>
                  </div>
                  {isOpen && (
                    <div style={{ padding: "0 24px 20px", borderTop: "none" }}>
                      {t.linkedThreat && <div style={{ fontFamily: MONO, fontSize: 12, color: RED, marginBottom: 8 }}>LINKED: {t.linkedThreat}</div>}
                      {t.notes && <div style={{ fontSize: 14, color: GRAY, marginBottom: 12, lineHeight: "20px" }}>{t.notes}</div>}
                      {!isDone && (
                        <button style={{ height: 56, border: "none", borderRadius: 0, backgroundColor: TEXT, color: BG, fontSize: 16, fontWeight: 700, fontFamily: MONO, cursor: "pointer", letterSpacing: "0.08em", width: "100%" }}>
                          {isOverdue ? "RESPOND" : t.status === "active" ? "CONTINUE" : "START"}
                        </button>
                      )}
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </React.Fragment>
        );
      })}

      {/* Empty state */}
      {allTasks.length === 0 && (
        <div style={{ padding: "60px 24px", textAlign: "center" }}>
          <div style={{ fontSize: 12, fontFamily: MONO, color: GRAY, letterSpacing: "0.16em" }}>NO TASKS</div>
        </div>
      )}

      {/* ── Overlays ── */}
      {creating && (
        <MissionCreateOverlay
          onClose={() => setCreating(false)}
          onCreate={handleCreate}
        />
      )}
      {successTask && (
        <SuccessBanner task={successTask} onDismiss={() => setSuccessTask(null)} />
      )}
    </div>
  );
}

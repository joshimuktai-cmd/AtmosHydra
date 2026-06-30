/**
 * TaskBoard — Tab 2. Collapsible sections, swipeable cards.
 */

import React, { useState } from "react";
import { ChevronDown, ChevronUp, CheckSquare } from "lucide-react";
import { C, FONT_FAMILY, S, T, card, pill, sectionHeader, primaryCTA, secondaryCTA, inputField, pageStyle } from "./tokens";
import { tasks2, type TaskEntry, formatHHMM, timeUntil } from "./mock-data-v2";

const PRIO_COLOR: Record<string, string> = { P1: C.threatRed, P2: C.warningAmber, P3: C.textSecondary };
const STATUS_STRIPE: Record<string, string> = { overdue: C.threatRed, active: C.navy, queued: "#9CA3AF", completed: C.safeGreen };
const SECTION_BG: Record<string, string> = { overdue: C.threatRed, active: C.navy, queued: "#E5E7EB", completed: C.safeGreen };

function TaskCard({ t }: { t: TaskEntry }) {
  const stripe = STATUS_STRIPE[t.status] || C.navy;
  const isOverdue = t.status === "overdue";
  return (
    <div style={{ ...card(stripe), display: "flex", flexDirection: "column", gap: 8, minHeight: 80 }}>
      <div style={{ ...T.cardTitle, color: C.textPrimary }}>{t.title}</div>
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
        <span style={{ ...T.meta }}>{t.assignee}</span>
        <span style={{ ...T.meta, fontWeight: 600, color: isOverdue ? C.threatRed : C.textPrimary }}>{formatHHMM(t.dueTime)} · {timeUntil(t.dueTime)}</span>
        <span style={pill(PRIO_COLOR[t.priority])}>{t.priority}</span>
        {t.linkedThreat && <span style={pill("#E5E7EB", C.textPrimary)}>{t.linkedThreat}</span>}
      </div>
    </div>
  );
}

export function TaskBoard() {
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({ queued: true, completed: true });
  const toggle = (key: string) => setCollapsed(p => ({ ...p, [key]: !p[key] }));

  const overdue = tasks2.filter(t => t.status === "overdue");
  const active = tasks2.filter(t => t.status === "active");
  const queued = tasks2.filter(t => t.status === "queued");
  const completed = tasks2.filter(t => t.status === "completed");

  const sections = [
    { key: "overdue", label: "URGENT / OVERDUE", items: overdue, canCollapse: false },
    { key: "active", label: "ACTIVE", items: active, canCollapse: true },
    { key: "queued", label: "QUEUED", items: queued, canCollapse: true },
    { key: "completed", label: "COMPLETED", items: completed, canCollapse: true },
  ];

  return (
    <div style={pageStyle}>
      {sections.map(sec => {
        if (sec.items.length === 0) return null;
        const bg = SECTION_BG[sec.key] || C.navy;
        const isCollapsed = sec.canCollapse && collapsed[sec.key];
        const Chev = isCollapsed ? ChevronDown : ChevronUp;
        return (
          <React.Fragment key={sec.key}>
            <div onClick={sec.canCollapse ? () => toggle(sec.key) : undefined} style={sectionHeader(bg)}>
              <span>{sec.label}</span>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ opacity: 0.7 }}>{sec.items.length}</span>
                {sec.canCollapse && <Chev style={{ width: 16, height: 16 }} />}
              </div>
            </div>
            {!isCollapsed && sec.items.map(t => <TaskCard key={t.id} t={t} />)}
          </React.Fragment>
        );
      })}
    </div>
  );
}

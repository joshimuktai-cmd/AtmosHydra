/**
 * AlertsSidePanel — Atmos Web spec §10.1 Alerts View.
 *
 * Renders a time-ordered list of operator alerts (Early Warning + C-UAS Task)
 * on the Map module. Auto-opens whenever a new directive is created.
 * Closing it preserves the operator's underlying map context.
 */

import { confidenceBand } from "../../data/confidence";
import React, { useEffect, useMemo, useState } from "react";
import {
  Bell, AlertTriangle, Crosshair, X, Filter, ChevronRight,
} from "lucide-react";
import {
  getDirectives, subscribeDirectives,
  type EngagementDirective,
} from "../../data/engagement";
import { cuasInventory } from "../../data/edge-atmos-pilot";
import { logAudit } from "../../data/audit-log";
import { useOperator } from "../operator/OperatorContext";

const FG = "'Figtree', sans-serif";

type AlertFilter = "All" | "Early Warning" | "C-UAS Task";

interface AlertRow {
  id: string;
  kind: "Early Warning" | "C-UAS Task";
  timestampMs: number;
  shortBrief: string;
  confidence?: number;
  totSec?: number;
  recommendedCuas?: string;
  recommendedMode?: string;
  linkedTrackId: string;
  directive?: EngagementDirective;
}

export function AlertsSidePanel({
  open, onClose,
  selectedDirectiveId,
  onSelectDirective,
}: {
  open: boolean;
  onClose: () => void;
  selectedDirectiveId?: string | null;
  onSelectDirective?: (d: EngagementDirective) => void;
}) {
  const [, force] = useState(0);
  useEffect(() => subscribeDirectives(() => force((v) => v + 1)), []);
  const { identity } = useOperator();

  const [filter, setFilter] = useState<AlertFilter>("All");
  const [showUnreadOnly, setShowUnreadOnly] = useState(false);
  const [acked, setAcked] = useState<Set<string>>(() => new Set());

  const rows = useMemo<AlertRow[]>(() => {
    const directives = getDirectives();
    const out: AlertRow[] = [];
    directives.forEach((d) => {
      // Synthetic Early Warning (created as the directive was first acted on)
      out.push({
        id: `EW-${d.id}`,
        kind: "Early Warning",
        timestampMs: d.createdAtMs - 60_000,
        shortBrief: `${d.snapshot.threatUasType} closing on ${d.snapshot.targetName}`,
        confidence: 0.82,
        totSec: d.snapshot.totSec,
        linkedTrackId: d.threatTrackId,
        directive: d,
      });
      // C-UAS Task notification — when dispatch happened
      out.push({
        id: `CT-${d.id}`,
        kind: "C-UAS Task",
        timestampMs: d.createdAtMs,
        shortBrief: `Dispatched ${cuasInventory.find((c) => c.id === d.assignedCuasId)?.name ?? d.assignedCuasId}`,
        recommendedCuas: cuasInventory.find((c) => c.id === d.recommendedCuasId)?.name,
        recommendedMode: d.weaponMode,
        linkedTrackId: d.threatTrackId,
        directive: d,
      });
    });
    return out.sort((a, b) => b.timestampMs - a.timestampMs);
  }, []);

  const filtered = rows.filter((r) => {
    if (filter !== "All" && r.kind !== filter) return false;
    if (showUnreadOnly && acked.has(r.id)) return false;
    return true;
  });

  const newCount = rows.filter((r) => !acked.has(r.id)).length;

  if (!open) return null;

  return (
    <div style={{
      position: "absolute", top: 0, right: 0, bottom: 0,
      width: 360, maxWidth: "100%",
      backgroundColor: "var(--card)",
      borderLeft: "1px solid var(--border)",
      boxShadow: "-12px 0 24px rgba(0,0,0,0.18)",
      zIndex: 24,
      display: "flex", flexDirection: "column",
      fontFamily: FG, color: "var(--foreground)",
    }}>
      {/* Header */}
      <div style={{
        display: "flex", alignItems: "center", gap: 8,
        padding: "12px 16px", borderBottom: "1px solid var(--border)",
      }}>
        <Bell size={14} color="#dc2626" />
        <div style={{ fontSize: 14, fontWeight: 700 }}>Warnings</div>
        <span style={{
          padding: "0px 8px", borderRadius: 999,
          backgroundColor: newCount > 0 ? "#dc262615" : "var(--secondary)",
          color: newCount > 0 ? "#dc2626" : "var(--muted-foreground)",
          fontSize: 12, fontWeight: 700, letterSpacing: 0.3,
          fontVariantNumeric: "tabular-nums",
        }}>{newCount} new</span>
        <span style={{ flex: 1 }} />
        <button onClick={onClose} style={iconBtn}><X size={14} /></button>
      </div>

      {/* Filters */}
      <div style={{
        display: "flex", gap: 4, padding: "8px 12px",
        borderBottom: "1px solid var(--border)",
      }}>
        {(["All", "Early Warning", "C-UAS Task"] as AlertFilter[]).map((f) => {
          const active = filter === f;
          const c = f === "Early Warning" ? "#f97316" : f === "C-UAS Task" ? "#dc2626" : "#0f172a";
          return (
            <button key={f} onClick={() => setFilter(f)}
              style={{
                padding: "4px 12px", borderRadius: 4,
                border: `1px solid ${active ? c : "var(--border)"}`,
                backgroundColor: active ? `${c}10` : "transparent",
                color: active ? c : "var(--foreground)",
                fontFamily: FG, fontSize: 12, fontWeight: 600,
                cursor: "pointer",
              }}>{f}</button>
          );
        })}
        <span style={{ flex: 1 }} />
        <button onClick={() => setShowUnreadOnly((v) => !v)}
          style={{
            padding: "4px 12px", borderRadius: 4,
            border: `1px solid ${showUnreadOnly ? "#dc2626" : "var(--border)"}`,
            backgroundColor: showUnreadOnly ? "#dc262610" : "transparent",
            color: showUnreadOnly ? "#dc2626" : "var(--muted-foreground)",
            fontFamily: FG, fontSize: 12, fontWeight: 600, cursor: "pointer",
            display: "inline-flex", alignItems: "center", gap: 4,
          }}>
          <Filter size={10} /> New
        </button>
      </div>

      {/* List */}
      <div style={{ flex: 1, overflow: "auto" }}>
        {filtered.length === 0 ? (
          <div style={{
            padding: 32, textAlign: "center",
            color: "var(--muted-foreground)", fontSize: 12,
          }}>No warnings.</div>
        ) : filtered.map((a, i) => {
          const isNew = !acked.has(a.id);
          const selected = a.directive && selectedDirectiveId === a.directive.id;
          const c = a.kind === "Early Warning" ? "#f97316" : "#dc2626";
          return (
            <button key={a.id}
              onClick={() => {
                if (!acked.has(a.id)) {
                  logAudit({
                    product: "Atmos Web", category: "alert",
                    action: "Alert acknowledged",
                    actorId: identity.role, actorName: identity.name, actorRole: identity.role,
                    subjectId: a.id, subjectLabel: `${a.kind} · ${a.shortBrief}`,
                  });
                }
                setAcked((s) => { const n = new Set(s); n.add(a.id); return n; });
                if (a.directive && onSelectDirective) onSelectDirective(a.directive);
              }}
              style={{
                display: "flex", alignItems: "flex-start", gap: 8,
                width: "100%", padding: "12px 16px",
                border: "none",
                borderBottom: i < filtered.length - 1 ? "1px solid var(--border)" : "none",
                backgroundColor: selected ? "var(--secondary)" : "transparent",
                cursor: "pointer", textAlign: "left", fontFamily: FG,
                position: "relative",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "var(--secondary)")}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = selected ? "var(--secondary)" : "transparent")}
            >
              {isNew && (
                <span style={{
                  position: "absolute", left: 4, top: "50%",
                  transform: "translateY(-50%)",
                  width: 4, height: 26, borderRadius: 2,
                  backgroundColor: c,
                }} />
              )}
              <div style={{
                width: 28, height: 28, borderRadius: 4,
                backgroundColor: `${c}15`,
                border: `1px solid ${c}40`,
                display: "flex", alignItems: "center", justifyContent: "center",
                flexShrink: 0,
              }}>
                {a.kind === "Early Warning"
                  ? <AlertTriangle size={13} color={c} />
                  : <Crosshair    size={13} color={c} />}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                  <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: 0.3,
                    color: c,  }}>{a.kind}</span>
                  <span style={{ fontSize: 12, color: "var(--muted-foreground)" }}>
                    {fmtRelative(a.timestampMs)}
                  </span>
                </div>
                <div style={{ fontSize: 12, fontWeight: 600,
                  overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {a.shortBrief}
                </div>
                <div style={{ fontSize: 12, color: "var(--muted-foreground)", marginTop: 4 }}>
                  Track {a.linkedTrackId}
                  {a.confidence != null && ` · ${confidenceBand(a.confidence)} conf.`}
                  {a.totSec != null && a.totSec > 0 && ` · TOT ${fmtTOT(a.totSec)}`}
                  {a.recommendedMode != null && ` · ${a.recommendedMode}`}
                </div>
              </div>
              <ChevronRight size={14} color="var(--muted-foreground)" />
            </button>
          );
        })}
      </div>
    </div>
  );
}

function fmtRelative(ms: number): string {
  const diff = Math.max(0, Date.now() - ms);
  const m = Math.floor(diff / 60000);
  if (m < 1) return "now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return new Date(ms).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}
function fmtTOT(sec: number): string {
  if (!isFinite(sec) || sec <= 0) return "—";
  if (sec < 60) return `${Math.round(sec)}s`;
  const m = Math.floor(sec / 60);
  return `${m}m ${(sec % 60).toFixed(0).padStart(2, "0")}s`;
}

const iconBtn: React.CSSProperties = {
  display: "inline-flex", alignItems: "center", justifyContent: "center",
  width: 26, height: 26, padding: 0,
  border: "1px solid var(--border)", borderRadius: 4,
  backgroundColor: "var(--card)", color: "var(--foreground)", cursor: "pointer",
};

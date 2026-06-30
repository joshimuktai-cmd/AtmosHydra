/**
 * GlobalAlertsHost — persistent app-wide tactical alerts surface.
 *
 * Mounted once in AppLayout so alerts are visible on every screen.
 *
 * Two pieces:
 *   • The HERO THREAT CARD widget (top-right of viewport)
 *     - Empty: collapses to a quiet "ALL CLEAR" pill
 *     - With alerts: dominant card showing the single most urgent threat
 *       with giant TOT countdown, mini-path preview, urgency stripe, and
 *       inline ACCEPT / OPEN ON MAP / DETAIL actions
 *     - Multi-alert: 1/N pager and a compact stack of the others below
 *     - New alert: scale-up bump + screen-edge red sweep + optional chime
 *
 *   • The ALERT COMMAND CENTRE side panel (opens via "View all")
 *     - Rich cards (not list rows) with mini-path SVG, structured KVs,
 *       and inline ACCEPT / DECLINE / OPEN ON MAP buttons
 *     - Urgency filter pills, sort selector, search
 *     - Collapsed "Closed today" section below a divider
 */

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useLocation } from "react-router";
import { toTasks } from "../../data/task-view";
import { TaskDetailPanel } from "../tasks/TaskDetailPanel";
import {
  Bell, Crosshair, X, ArrowRight, ChevronLeft, ChevronRight,
  Volume2, VolumeX, MapPin, Check, Eye as EyeIcon, ShieldOff,
  Search, ArrowDownAZ, ArrowUpDown, AlertTriangle, CheckCircle2,
} from "lucide-react";
import {
  getDirectives, subscribeDirectives, updateDirective,
  type EngagementDirective, type DirectiveState,
} from "../../data/engagement";
import { cuasInventory } from "../../data/edge-atmos-pilot";
import { logAudit } from "../../data/audit-log";
import { useOperator } from "../operator/OperatorContext";
import { DetailDrawer, DetailHeader, DetailBody, DetailSection, KV as DetailKV } from "./DetailDrawer";
import { EdgeSelect } from "./EdgeSelect";
import { startLifecycle } from "../../data/lifecycle";
import { StatusBadge, statusToColor } from "./StatusBadge";

const FG = "'Figtree', sans-serif";

/* =====================================================================
   URGENCY MODEL
   ===================================================================== */
type Urgency = "CRITICAL" | "HIGH" | "WATCH";
const URGENCY_COLOR: Record<Urgency, string> = {
  CRITICAL: "#dc2626",
  HIGH:     "#f97316",
  WATCH:    "#eab308",
};
function urgencyOf(d: EngagementDirective): Urgency {
  const tot = d.snapshot.totSec;
  if (tot > 0 && tot <= 60) return "CRITICAL";
  if (tot > 0 && tot <= 180) return "HIGH";
  return "WATCH";
}
function urgencyRank(u: Urgency): number {
  return u === "CRITICAL" ? 0 : u === "HIGH" ? 1 : 2;
}

const SPEC_STATE: Record<DirectiveState, string> = {
  Draft:       "Draft",
  Dispatched:  "Dispatched",
  Upcoming:    "Upcoming",
  Active:      "Active",
  Rejected:    "Rejected",
  Aborted:     "Aborted",
  AARPending:  "Completed",
  Completed:   "Completed",
};

/** Assignment routing — every task/notification belongs either to the
 *  operator viewing the panel ("You") or to a specific team. Demo uses
 *  a deterministic hash of the directive id so the assignment is stable
 *  across reloads. */
const ASSIGNEE_TEAMS = ["Bravo team", "Charlie team", "Alpha team", "Delta team"];

export type DirectiveAssignee = { scope: "for-me" | "my-team"; label: string };

export function assigneeOf(d: EngagementDirective): DirectiveAssignee {
  let h = 0;
  for (let i = 0; i < d.id.length; i++) h = ((h << 5) - h + d.id.charCodeAt(i)) | 0;
  const isMine = (Math.abs(h) % 3) === 0;
  if (isMine) return { scope: "for-me", label: "You" };
  // A task is always assigned to a single operator — never a team.
  const op = OPERATOR_NAMES[Math.abs(h) % OPERATOR_NAMES.length];
  return { scope: "my-team", label: `Op. ${op}` };
}

/* ── Floating-widget row values (spec: Threat · Target · Assignee) ── */

/** Stable "TH####" threat identifier derived from the threat track id. */
export function threatLabelOf(d: EngagementDirective): string {
  let h = 0;
  const key = d.threatTrackId || d.id;
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) >>> 0;
  return `TH${1000 + (h % 9000)}`;
}

const OPERATOR_NAMES = [
  "Rajan Kumar", "S. Jadhav", "R. Nair", "V. Reddy", "A. Bose", "P. Menon",
];
/** "Op. <name> · <asset>" — operator persona + assigned C-UAS asset name. */
export function assigneeLabelOf(d: EngagementDirective): string {
  let h = 0;
  for (let i = 0; i < d.id.length; i++) h = (h * 31 + d.id.charCodeAt(i)) >>> 0;
  const op = OPERATOR_NAMES[h % OPERATOR_NAMES.length];
  const cuas = cuasInventory.find((c) => c.id === d.assignedCuasId);
  const asset = cuas?.name.split(" · ")[0] ?? d.assignedCuasId;
  return `Op. ${op} · ${asset}`;
}

const PAYLOAD_OPTS = ["Yes · Explosive", "Yes · ISR", "Yes · Munition", "No", "Unknown"];
export function payloadLabelOf(d: EngagementDirective): string {
  let h = 0;
  const key = d.threatTrackId || d.id;
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) >>> 0;
  return PAYLOAD_OPTS[h % PAYLOAD_OPTS.length];
}

export function cuasLabelOf(d: EngagementDirective): string {
  const cuas = cuasInventory.find((c) => c.id === d.assignedCuasId);
  return cuas ? `${d.assignedCuasId} · ${cuas.name.split(" · ")[0]}` : d.assignedCuasId;
}

/* =====================================================================
   ROOT
   ===================================================================== */
export function GlobalAlertsHost() {
  const navigate = useNavigate();
  const location = useLocation();
  const { identity } = useOperator();
  const [tick, force] = useState(0);
  useEffect(() => subscribeDirectives(() => force((v) => v + 1)), []);

  const onMapPage = location.pathname.startsWith("/map");
  const isMap = onMapPage;
  const isFieldOrBridge = location.pathname.startsWith("/eye")
                       || location.pathname.startsWith("/bridge");

  const [panelOpen, setPanelOpen] = useState(false);
  const [reviewing, setReviewing] = useState<EngagementDirective | null>(null);
  // Drag offset for the floating widget — user can grab the grip handle
  // at the top of the card and move the widget anywhere on screen.
  const [dragOffset, setDragOffset] = useState<{ dx: number; dy: number }>({ dx: 0, dy: 0 });
  const dragStateRef = useRef<{
    startX: number; startY: number; startDx: number; startDy: number;
  } | null>(null);

  // External pages (e.g. the Map toolbar) can request the panel via a window event.
  useEffect(() => {
    const onOpen = () => setPanelOpen(true);
    window.addEventListener("atmos:open-alert-centre", onOpen);
    return () => window.removeEventListener("atmos:open-alert-centre", onOpen);
  }, []);

  // The Map dispatches this whenever one of its side sheets / timeline is open
  // so the floating widget steps aside instead of overlapping it.
  const [mapPanelOpen, setMapPanelOpen] = useState(false);
  useEffect(() => {
    const fn = (e: Event) => setMapPanelOpen(!!(e as CustomEvent).detail?.open);
    window.addEventListener("atmos:map-panel", fn);
    return () => window.removeEventListener("atmos:map-panel", fn);
  }, []);

  // Make sure the lifecycle is running so the widget has alerts/tasks to show.
  useEffect(() => { startLifecycle(); }, []);

  // Alert Command Centre is no longer auto-opened on map entry.
  // It only opens via the floating widget's "View all" CTA, or via the
  // bottom-bar AlertTriangle button (which dispatches atmos:open-alert-centre).
  const [muted, setMuted]         = useState(true);   // alert sound muted by default
  const [bump, setBump]           = useState(false);     // scale-up on new alert
  const [sweep, setSweep]         = useState(false);     // screen-edge red sweep
  const [heroIdx, setHeroIdx]     = useState(0);
  const [acked, setAcked]         = useState<Set<string>>(() => new Set());

  /* ----- live alert pool ----- (recomputes whenever the store ticks) */
  const active = useMemo(() => getDirectives()
    .filter((d) => d.state !== "Completed" && d.state !== "Aborted" && d.state !== "AARPending")
    .sort((a, b) => {
      // Tasks always come before alerts
      const ka = (a.kind ?? "task") === "task" ? 0 : 1;
      const kb = (b.kind ?? "task") === "task" ? 0 : 1;
      if (ka !== kb) return ka - kb;
      // Within a kind: more urgent first, then newest first
      const ua = urgencyRank(urgencyOf(a));
      const ub = urgencyRank(urgencyOf(b));
      if (ua !== ub) return ua - ub;
      return b.createdAtMs - a.createdAtMs;
    }), [tick]);

  /* ----- new-alert detection → bump + sweep + chime ----- */
  const seenRef = useRef<Set<string>>(new Set(active.map((d) => d.id)));
  useEffect(() => {
    const newOnes = active.filter((d) => !seenRef.current.has(d.id));
    if (newOnes.length === 0) return;
    setBump(true);
    setSweep(true);
    if (!muted) playChime();
    const t1 = setTimeout(() => setBump(false), 700);
    const t2 = setTimeout(() => setSweep(false), 1300);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [active, muted]);
  useEffect(() => { seenRef.current = new Set(active.map((d) => d.id)); }, [active]);

  /* ----- auto-cycle the hero through active alerts ----- */
  useEffect(() => {
    if (active.length <= 1) { setHeroIdx(0); return; }
    const t = setInterval(() => setHeroIdx((i) => (i + 1) % active.length), 12000);
    return () => clearInterval(t);
  }, [active.length]);
  // Clamp heroIdx when active count shrinks
  useEffect(() => {
    if (heroIdx >= active.length) setHeroIdx(0);
  }, [active.length, heroIdx]);

  const unreadCount = active.filter((d) => !acked.has(d.id)).length;
  const hero = active[heroIdx] ?? null;
  const critical = active.filter((d) => urgencyOf(d) === "CRITICAL").length;

  // Atmos Eye + Atmos Bridge have their own chrome — hide the host there.
  // (Placed after all hooks to respect the Rules of Hooks.)
  if (isFieldOrBridge) return null;

  const acknowledgeLocal = (d: EngagementDirective) => {
    if (!acked.has(d.id)) {
      logAudit({
        product: "Atmos Web", category: "alert",
        action: "Alert acknowledged",
        actorId: identity.role, actorName: identity.name, actorRole: identity.role,
        subjectId: d.id, subjectLabel: `${d.snapshot.threatUasType} → ${d.snapshot.targetName}`,
      });
    }
    setAcked((s) => { const n = new Set(s); n.add(d.id); return n; });
  };

  /** Inline ACCEPT — same transition as TasksPage. */
  const acceptTask = (d: EngagementDirective) => {
    acknowledgeLocal(d);
    if (d.state === "Dispatched") {
      updateDirective(d.id, { state: "Upcoming", ackAtMs: Date.now() });
      logAudit({
        product: "Atmos Web", category: "task",
        action: "Task Pending → Acknowledged",
        actorId: identity.role, actorName: identity.name, actorRole: identity.role,
        subjectId: d.id, subjectLabel: d.id,
        before: { state: "Dispatched" }, after: { state: "Upcoming" },
        details: "Accepted from global alert widget",
      });
    }
  };

  /** OPEN ON MAP — set the threat as selected on the map and route. */
  const openOnMap = (d: EngagementDirective) => {
    acknowledgeLocal(d);
    setPanelOpen(false);
    navigate("/map", { state: { selectedThreatId: d.threatTrackId } });
  };

  /** REVIEW — open the right-side drawer (same UI as Inventory / Reports). */
  const openDetail = (d: EngagementDirective) => {
    acknowledgeLocal(d);
    setReviewing(d);
  };

  /* =====================================================================
     RENDER
     ===================================================================== */
  return (
    <>
      {/* Screen-edge red sweep — peripheral-vision attention grab */}
      {sweep && (
        <div style={{
          position: "fixed", inset: 0,
          zIndex: 70, pointerEvents: "none",
          boxShadow: "inset 0 0 0 6px #dc2626",
          animation: "atmos-sweep 1.3s ease-out forwards",
        }} />
      )}

      {/* WIDGET — anchored bottom-right, draggable. Only renders when
          there's at least one active alert/task. While the Command Centre
          panel is open the widget animates out (fade + slide-right) so the
          larger panel owns the surface — they swap rather than coexist. */}
      {hero && (() => {
        // Hide/slide the widget away while the command centre OR a map side
        // sheet is open, so it never overlaps the panel/timeline.
        const stepAside = onMapPage && mapPanelOpen;
        const hidden = panelOpen || stepAside;
        return (
        <div
          aria-hidden={hidden}
          style={{
            position: "fixed",
            ...(onMapPage ? { top: 80, right: 16 } : { bottom: 16, right: 16 }),
            zIndex: 65,
            width: 320,
            maxWidth: "calc(100vw - 32px)",
            fontFamily: FG, color: "var(--foreground)",
            // Drag offset is applied as a translate before the bump/panel
            // open animations so dragging composes cleanly. The widget is
            // anchored at right, so dx is negated.
            transform: hidden
              ? `translate(${dragOffset.dx + (stepAside ? 40 : -36)}px, ${dragOffset.dy}px) scale(0.96)`
              : `translate(${dragOffset.dx}px, ${dragOffset.dy}px) ${bump ? "scale(1.04)" : "scale(1)"}`,
            transformOrigin: "top right",
            opacity: hidden ? 0 : 1,
            pointerEvents: hidden ? "none" : "auto",
            transition: dragStateRef.current
              ? "none"
              : "opacity 260ms ease, transform 320ms cubic-bezier(0.34, 1.56, 0.64, 1)",
          }}
        >
          {/* Drag handle — small grip bar at the top of the card. Pointer
              events here move the widget around the screen. */}
          <div
            onPointerDown={(e) => {
              e.preventDefault();
              (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
              dragStateRef.current = {
                startX: e.clientX, startY: e.clientY,
                startDx: dragOffset.dx, startDy: dragOffset.dy,
              };
            }}
            onPointerMove={(e) => {
              const s = dragStateRef.current;
              if (!s) return;
              setDragOffset({
                dx: s.startDx + (e.clientX - s.startX),
                dy: s.startDy + (e.clientY - s.startY),
              });
            }}
            onPointerUp={(e) => {
              dragStateRef.current = null;
              (e.currentTarget as HTMLDivElement).releasePointerCapture(e.pointerId);
            }}
            onPointerCancel={() => { dragStateRef.current = null; }}
            onDoubleClick={() => setDragOffset({ dx: 0, dy: 0 })}
            title="Drag to move · double-click to reset"
            style={{
              height: 18,
              display: "flex", alignItems: "center", justifyContent: "center",
              gap: 4,
              cursor: "grab", userSelect: "none", touchAction: "none",
              backgroundColor: "var(--card)",
              borderTopLeftRadius: 4, borderTopRightRadius: 4,
              borderBottom: "1px solid #EAECF0",
            }}
          >
            <span style={{ width: 3, height: 3, borderRadius: 2, backgroundColor: "#98A2B3" }} />
            <span style={{ width: 3, height: 3, borderRadius: 2, backgroundColor: "#98A2B3" }} />
            <span style={{ width: 3, height: 3, borderRadius: 2, backgroundColor: "#98A2B3" }} />
            <span style={{ width: 3, height: 3, borderRadius: 2, backgroundColor: "#98A2B3" }} />
          </div>
          <HeroThreatCard
            alert={hero}
            cycleIdx={heroIdx}
            cycleTotal={active.length}
            others={active.filter((_, i) => i !== heroIdx)}
            unreadCount={unreadCount}
            criticalCount={critical}
            muted={muted}
            showOpenMap={!onMapPage}
            onToggleMute={() => setMuted((v) => !v)}
            onCyclePrev={() => setHeroIdx((i) => (i - 1 + active.length) % active.length)}
            onCycleNext={() => setHeroIdx((i) => (i + 1) % active.length)}
            onJumpTo={(idx) => setHeroIdx(idx)}
            onAccept={() => acceptTask(hero)}
            onOpenMap={() => openOnMap(hero)}
            onDetail={() => openDetail(hero)}
            onViewAll={() => setPanelOpen(true)}
          />
        </div>
        );
      })()}

      <style>{`
        @keyframes atmos-sweep {
          0%   { box-shadow: inset 0 0 0 0  #dc2626; opacity: 0; }
          15%  { box-shadow: inset 0 0 0 8px #dc2626; opacity: 1; }
          100% { box-shadow: inset 0 0 0 0  #dc2626; opacity: 0; }
        }
        @keyframes atmos-tot-pulse-fast {
          0%, 100% { transform: scale(1);    opacity: 1; }
          50%      { transform: scale(1.06); opacity: 0.92; }
        }
        @keyframes atmos-tot-pulse-slow {
          0%, 100% { transform: scale(1);    opacity: 1; }
          50%      { transform: scale(1.03); opacity: 0.96; }
        }
        @keyframes atmos-stripe-pulse {
          0%, 100% { background-color: #dc2626; }
          50%      { background-color: #ef4444; }
        }
        @keyframes atmos-panel-slide-in {
          0%   { transform: translateX(28px); opacity: 0; }
          100% { transform: translateX(0);    opacity: 1; }
        }
      `}</style>

      {/* COMMAND CENTRE PANEL — full-length, fixed-overlay; opens from the
          floating widget's "View all" CTA on every surface, and stays open
          persistently on the Map module. */}
      {panelOpen && (
        <CommandCentrePanel
          alerts={active}
          acked={acked}
          showOpenMap={!onMapPage}
          onClose={() => setPanelOpen(false)}
          onAccept={(d) => acceptTask(d)}
          onOpenMap={(d) => openOnMap(d)}
          onDetail={(d) => openDetail(d)}
          onAcknowledge={(d) => acknowledgeLocal(d)}
        />
      )}

      {/* REVIEW DRAWER — identical primitive (DetailDrawer) to Inventory + Reports */}
      {reviewing && (
        <DirectiveTaskPanel directive={reviewing} onClose={() => setReviewing(null)} />
      )}
    </>
  );
}

/* =====================================================================
   NOTIFICATION STACK — paginated multi-item widget
   =====================================================================
   Replaces the single-card hero view. Shows up to PAGE_SIZE compact
   rows at once, with prev/next arrows pointing at the next page when
   there are more items than fit. Each row carries the type ribbon
   (TASK / NOTIFICATION), the primary action(s), and tap-to-detail. */
const STACK_PAGE_SIZE = 3;

function NotificationStack({
  items, pageIdx, criticalCount, muted,
  onToggleMute, onPagePrev, onPageNext,
  onAccept, onDetail, onOpenMap, onViewAll, showOpenMap = true,
}: {
  items: EngagementDirective[];
  pageIdx: number;
  criticalCount: number;
  muted: boolean;
  onToggleMute: () => void;
  onPagePrev: () => void;
  onPageNext: (maxIdx: number) => void;
  onAccept: (d: EngagementDirective) => void;
  onDetail: (d: EngagementDirective) => void;
  onOpenMap: (d: EngagementDirective) => void;
  onViewAll: () => void;
  showOpenMap?: boolean;
}) {
  const totalPages = Math.max(1, Math.ceil(items.length / STACK_PAGE_SIZE));
  const safePage   = Math.min(pageIdx, totalPages - 1);
  const start      = safePage * STACK_PAGE_SIZE;
  const slice      = items.slice(start, start + STACK_PAGE_SIZE);

  return (
    <div style={{
      backgroundColor: "var(--card)",
      borderRadius: 4,
      border: "1px solid #EAECF0",
      boxShadow: "0 10px 24px rgba(0,0,0,0.14)",
      overflow: "hidden",
      fontFamily: FG,
    }}>
      {/* Header — title + critical badge + mute */}
      <div style={{
        padding: "12px 12px",
        borderBottom: "1px solid #EAECF0",
        display: "flex", alignItems: "center", gap: 8,
      }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: "#101828",
            letterSpacing: -0.1 }}>Warnings</div>
          <div style={{ fontSize: 12, color: "#667085", marginTop: 0 }}>
            {items.length} active{criticalCount > 0 ? ` · ${criticalCount} critical` : ""}
          </div>
        </div>
        <button onClick={onToggleMute} title={muted ? "Unmute" : "Mute"}
          style={{
            width: 24, height: 24, padding: 0, borderRadius: 4,
            border: "1px solid #EAECF0", backgroundColor: "transparent",
            cursor: "pointer", color: "#475467",
            display: "inline-flex", alignItems: "center", justifyContent: "center",
          }}>
          {muted ? <VolumeX size={12} /> : <Volume2 size={12} />}
        </button>
      </div>

      {/* Paginated rows */}
      <div style={{ display: "flex", flexDirection: "column" }}>
        {slice.map((d, i) => (
          <NotificationRow
            key={d.id}
            directive={d}
            last={i === slice.length - 1}
            showOpenMap={showOpenMap}
            onAccept={() => onAccept(d)}
            onDetail={() => onDetail(d)}
            onOpenMap={() => onOpenMap(d)}
          />
        ))}
      </div>

      {/* Footer — pagination + view all */}
      <div style={{
        padding: "8px 12px",
        borderTop: "1px solid #EAECF0",
        backgroundColor: "#FCFCFD",
        display: "flex", alignItems: "center", gap: 8,
      }}>
        <button onClick={onPagePrev}
          disabled={safePage === 0}
          aria-label="Previous page"
          style={{
            width: 26, height: 26, padding: 0, borderRadius: 4,
            border: "1px solid #EAECF0",
            backgroundColor: "transparent",
            color: safePage === 0 ? "#D0D5DD" : "#475467",
            cursor: safePage === 0 ? "default" : "pointer",
            display: "inline-flex", alignItems: "center", justifyContent: "center",
          }}>
          <ChevronLeft size={14} />
        </button>
        <span style={{
          fontSize: 12, fontWeight: 600, color: "#475467",
          letterSpacing: 0.2,
          fontVariantNumeric: "tabular-nums",
        }}>{safePage + 1} / {totalPages}</span>
        <button onClick={() => onPageNext(totalPages - 1)}
          disabled={safePage >= totalPages - 1}
          aria-label="Next page"
          style={{
            width: 26, height: 26, padding: 0, borderRadius: 4,
            border: "1px solid #EAECF0",
            backgroundColor: "transparent",
            color: safePage >= totalPages - 1 ? "#D0D5DD" : "#475467",
            cursor: safePage >= totalPages - 1 ? "default" : "pointer",
            display: "inline-flex", alignItems: "center", justifyContent: "center",
          }}>
          <ChevronRight size={14} />
        </button>
        <span style={{ flex: 1 }} />
        <button onClick={onViewAll}
          style={{
            display: "inline-flex", alignItems: "center", gap: 4,
            padding: "4px 8px", borderRadius: "var(--radius-button)",
            border: "1px solid var(--primary)", backgroundColor: "var(--primary)",
            color: "var(--primary-foreground)", cursor: "pointer",
            fontFamily: FG, fontSize: 12, fontWeight: 600, letterSpacing: 0.2,
          }}>
          View all <ArrowRight size={11} />
        </button>
      </div>
    </div>
  );
}

/** Compact single row inside the NotificationStack — type ribbon, id,
 *  threat/target, and the primary action(s). */
function NotificationRow({
  directive, last, showOpenMap,
  onAccept, onDetail, onOpenMap,
}: {
  directive: EngagementDirective;
  last: boolean;
  showOpenMap: boolean;
  onAccept: () => void;
  onDetail: () => void;
  onOpenMap: () => void;
}) {
  const urgency = urgencyOf(directive);
  const kind: "alert" | "task" = directive.kind ?? "task";
  const isAlert = kind === "alert";
  const accent  = isAlert ? "#f59e0b" : "#dc2626";
  const typeLabel = isAlert ? "Warning" : "Task";
  const canAccept = directive.state === "Dispatched";
  return (
    <div onClick={onDetail}
      style={{
        padding: "12px 12px",
        borderBottom: last ? "none" : "1px solid #F2F4F7",
        display: "flex", flexDirection: "column", gap: 8,
        cursor: "pointer",
        backgroundColor: urgency === "CRITICAL" ? `${accent}06` : "transparent",
      }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{
          display: "inline-flex", alignItems: "center",
          padding: "4px 8px", borderRadius: 4,
          backgroundColor: `${accent}14`,
          border: `1px solid ${accent}30`,
          fontSize: 12, fontWeight: 800, color: accent, letterSpacing: 0.4,
          lineHeight: 1,
        }}>{typeLabel}</span>
        <span style={{ fontSize: 12, fontWeight: 600, color: "#475467",
          letterSpacing: 0.2 }}>{directive.id}</span>
        <span style={{ flex: 1 }} />
        {urgency === "CRITICAL" && (
          <span style={{
            width: 6, height: 6, borderRadius: 3,
            backgroundColor: accent,
            animation: "atmos-stripe-pulse 1s ease-in-out infinite",
          }} />
        )}
      </div>
      <div style={{
        fontSize: 12, fontWeight: 600, color: "#101828",
        lineHeight: 1.3,
        overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
      }}>
        {directive.snapshot.threatUasType} <span style={{ color: "#98A2B3" }}>→</span>{" "}
        <span style={{ color: accent }}>{directive.snapshot.targetName}</span>
      </div>
      {/* Actions row */}
      <div style={{ display: "flex", gap: 8 }} onClick={(e) => e.stopPropagation()}>
        {!isAlert && canAccept && (
          <button onClick={onAccept} style={rowBtn(true)}>Accept task</button>
        )}
        {showOpenMap && (
          <button onClick={onOpenMap} style={rowBtn(false)}>Open on map</button>
        )}
        <button onClick={onDetail} style={rowBtn(false)}>Review</button>
      </div>
    </div>
  );
}

function rowBtn(primary: boolean): React.CSSProperties {
  return {
    padding: "4px 8px", borderRadius: 2,
    border: primary ? "1px solid #0f172a" : "1px solid #EAECF0",
    backgroundColor: primary ? "var(--primary)" : "#FFFFFF",
    color: primary ? "#FFFFFF" : "#101828",
    cursor: "pointer",
    fontFamily: FG, fontSize: 12, fontWeight: 600, letterSpacing: 0.2,
  };
}

/* =====================================================================
   HERO THREAT CARD
   ===================================================================== */
function HeroThreatCard({
  alert, cycleIdx, cycleTotal, others,
  unreadCount, criticalCount, muted,
  showOpenMap = true, showViewAll = true,
  onToggleMute, onCyclePrev, onCycleNext, onJumpTo,
  onAccept, onOpenMap, onDetail, onViewAll,
}: {
  alert: EngagementDirective;
  cycleIdx: number;
  cycleTotal: number;
  others: EngagementDirective[];
  unreadCount: number;
  criticalCount: number;
  muted: boolean;
  showOpenMap?: boolean;
  showViewAll?: boolean;
  onToggleMute: () => void;
  onCyclePrev: () => void;
  onCycleNext: () => void;
  onJumpTo: (idx: number) => void;
  onAccept: () => void;
  onOpenMap: () => void;
  onDetail: () => void;
  onViewAll: () => void;
}) {
  const urgency = urgencyOf(alert);
  // Type-driven colour:
  //   Task  → red  (action required, attention-grabbing)
  //   Alert → amber/yellow (informational, lower priority)
  const urgencyColor = (alert.kind ?? "task") === "alert" ? "#f59e0b" : "#dc2626";
  const cuas = cuasInventory.find((c) => c.id === alert.assignedCuasId);
  const stateLabel = SPEC_STATE[alert.state];
  const canAccept = alert.state === "Dispatched";
  const pulseAnim = urgency === "CRITICAL" ? "atmos-tot-pulse-fast" : "atmos-tot-pulse-slow";

  // Two flavours: "alert" = FYI (no timer, no action); "task" = action
  // required (Accept → Start → End; TOT timer counts down). AAR is done
  // from the Tasks table, never on the map.
  const kind: "alert" | "task" = alert.kind ?? "task";
  const isAlert = kind === "alert";
  const typeLabel = isAlert ? "Warning" : "Task";
  const assignee = assigneeOf(alert);
  const isMy = assignee.scope === "for-me";
  const rows: { label: string; value: React.ReactNode; tone?: string }[] = isAlert
    ? [
        { label: "Threat",  value: `${threatLabelOf(alert)} · ${alert.snapshot.threatUasType}` },
        { label: "Payload", value: payloadLabelOf(alert) },
        { label: "Target",  value: alert.snapshot.targetName, tone: urgencyColor },
        ...(!isMy ? [{ label: "Assignee", value: assigneeLabelOf(alert), tone: "#475467" }] : []),
      ]
    : [
        { label: "Threat",  value: `${threatLabelOf(alert)} · ${alert.snapshot.threatUasType}` },
        { label: "Payload", value: payloadLabelOf(alert) },
        { label: "Target",  value: alert.snapshot.targetName, tone: urgencyColor },
        ...(isMy
          ? [{ label: "CUAS", value: cuasLabelOf(alert) }]
          : [{ label: "Assignee", value: assigneeLabelOf(alert), tone: "#475467" as string | undefined }]),
      ];

  return (
    <div style={{
      backgroundColor: "var(--card)",
      borderRadius: 4,
      border: `1px solid ${urgencyColor}40`,
      boxShadow: urgency === "CRITICAL"
        ? `0 8px 16px rgba(16,24,40,0.10), 0 0 0 1px ${urgencyColor}30`
        : "0 8px 16px rgba(16,24,40,0.10)",
      overflow: "hidden",
      fontFamily: FG,
    }}>
      {/* Header */}
      <div style={{
        padding: "12px 12px",
        display: "flex", alignItems: "center", gap: 8,
      }}>
        <span style={{
          display: "inline-flex", alignItems: "center",
          padding: "4px 12px", borderRadius: 4,
          backgroundColor: `${urgencyColor}14`,
          border: `1px solid ${urgencyColor}30`,
          lineHeight: 1,
        }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: urgencyColor }}>{typeLabel}</span>
          <span style={{ fontSize: 12, fontWeight: 600, color: urgencyColor, opacity: 0.45, margin: "0 4px" }}>/</span>
          <span style={{ fontSize: 12, fontWeight: 600, color: "var(--foreground)" }}>{alert.id}</span>
        </span>
        <div style={{ flex: 1 }} />
        {!isAlert && (
          <StatusBadge label={stateLabel} color={statusToColor(alert.state)} />
        )}
        <button onClick={onToggleMute} title={muted ? "Unmute" : "Mute"}
          style={{
            width: 22, height: 22, padding: 0, borderRadius: 4,
            border: "1px solid #EAECF0", backgroundColor: "transparent",
            cursor: "pointer", color: "var(--muted-foreground)",
            display: "inline-flex", alignItems: "center", justifyContent: "center",
          }}>
          {muted ? <VolumeX size={11} /> : <Volume2 size={11} />}
        </button>
      </div>

      {/* P0 rows */}
      <div style={{ padding: "12px 12px 0", borderTop: "1px solid #EAECF0" }}
        onClick={onDetail}>
        {rows.map((r) => (
          <div key={r.label} style={{
            display: "flex", alignItems: "baseline", justifyContent: "space-between",
            padding: "8px 0", gap: 16,
          }}>
            <span style={{
              fontSize: 12, fontWeight: 500, color: "var(--muted-foreground)",
              flexShrink: 0,
            }}>{r.label}</span>
            <span style={{
              fontSize: 12, fontWeight: 600,
              color: r.tone ?? "var(--foreground)",
              textAlign: "right",
              overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
              minWidth: 0,
            }}>{r.value}</span>
          </div>
        ))}
      </div>

      {/* TOT timer — tasks only; alerts are FYI with no time pressure */}
      {!isAlert && alert.snapshot.totSec > 0 && (
        <div style={{ padding: "8px 12px 0" }}>
          <div style={{
            borderRadius: 4,
            border: "1px solid #EAECF0",
            padding: "12px 12px",
            display: "flex", flexDirection: "column", gap: 8,
            animation: pulseAnim ? `${pulseAnim} 1.4s ease-in-out infinite` : undefined,
          }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span style={{
                fontSize: 12, fontWeight: 600, color: urgencyColor,
                letterSpacing: 0.4,
              }}>Time on target</span>
              <span style={{
                fontSize: 12, fontWeight: 700, color: urgencyColor,
                fontVariantNumeric: "tabular-nums",
              }}>{fmtTot(alert.snapshot.totSec)}</span>
            </div>
            <div style={{ height: 4, borderRadius: 2, overflow: "hidden", backgroundColor: "#EAECF0" }}>
              <div style={{
                height: "100%", borderRadius: 2,
                backgroundColor: urgencyColor,
                width: `${Math.min(100, Math.max(6, 100 - (alert.snapshot.totSec / 120) * 100))}%`,
                transition: "width 1s linear",
              }} />
            </div>
          </div>
        </div>
      )}

      {/* Footer — branched by kind + state */}
      <div style={{ margin: "12px 12px 0", borderTop: "1px solid #EAECF0" }} />
      <div style={{
        display: "flex", alignItems: "center", gap: 8,
        padding: "12px 12px 12px",
      }}>
        <button onClick={onDetail} style={cardBtnBase}>Review</button>
        {!isAlert && <TaskActionButtons alert={alert} onAccept={onAccept} />}
        {showOpenMap && (
          <button onClick={onOpenMap}
            style={{ ...cardBtnBase, color: "var(--muted-foreground)" }}>
            Open on map
          </button>
        )}
      </div>

      {/* Footer — pager (prev · N of M · next) + View all. The pager
          only renders when there's more than one active item; View all
          can still be hidden on the map. */}
      {(cycleTotal > 1 || showViewAll) && (
        <div style={{
          display: "flex", alignItems: "center", gap: 8,
          padding: "8px 12px",
          borderTop: "1px solid var(--border)",
          backgroundColor: "var(--secondary)",
        }}>
          {cycleTotal > 1 && (
            <>
              <button onClick={onCyclePrev} aria-label="Previous"
                style={{
                  width: 24, height: 24, padding: 0, borderRadius: 4,
                  border: "1px solid var(--border)", backgroundColor: "var(--card)",
                  color: "var(--foreground)", cursor: "pointer",
                  display: "inline-flex", alignItems: "center", justifyContent: "center",
                }}>
                <ChevronLeft size={12} />
              </button>
              <span style={{
                fontSize: 12, fontWeight: 700, color: "var(--muted-foreground)",
                letterSpacing: 0.4, fontVariantNumeric: "tabular-nums",
              }}>{cycleIdx + 1} of {cycleTotal}</span>
              <button onClick={onCycleNext} aria-label="Next"
                style={{
                  width: 24, height: 24, padding: 0, borderRadius: 4,
                  border: "1px solid var(--border)", backgroundColor: "var(--card)",
                  color: "var(--foreground)", cursor: "pointer",
                  display: "inline-flex", alignItems: "center", justifyContent: "center",
                }}>
                <ChevronRight size={12} />
              </button>
            </>
          )}
          <span style={{ flex: 1 }} />
          {showViewAll && (
            <button onClick={onViewAll} style={{
              display: "inline-flex", alignItems: "center", gap: 4,
              padding: "4px 12px", borderRadius: 4,
              border: "1px solid var(--border)", backgroundColor: "var(--card)",
              color: "var(--foreground)", cursor: "pointer",
              fontFamily: FG, fontSize: 12, fontWeight: 700,
            }}>
              View all <ArrowRight size={11} />
            </button>
          )}
        </div>
      )}
    </div>
  );
}

/* =====================================================================
   COMMAND CENTRE PANEL
   ===================================================================== */
type Filter = "All" | "Critical" | "High" | "Watch" | "Closed today";
type SortKey = "Urgency" | "Newest" | "Target";

/**
 * Standalone Alert Command Centre — same right-side panel the floating widget
 * opens, but wired up internally so it can be mounted anywhere (e.g. the Map
 * module's Threat Evaluation slot).
 */
export function AlertCommandCentre({ onClose, embedded = true }: { onClose: () => void; embedded?: boolean }) {
  const [, force] = useState(0);
  useEffect(() => subscribeDirectives(() => force((v) => v + 1)), []);
  const [acked, setAcked] = useState<Set<string>>(new Set());
  const [reviewing, setReviewing] = useState<EngagementDirective | null>(null);
  const active = getDirectives()
    .filter((d) => d.state !== "Completed" && d.state !== "Aborted")
    .sort((a, b) => {
      const ka = (a.kind ?? "task") === "task" ? 0 : 1;
      const kb = (b.kind ?? "task") === "task" ? 0 : 1;
      if (ka !== kb) return ka - kb;
      return b.createdAtMs - a.createdAtMs;
    });
  return (
    <>
      <CommandCentrePanel
        alerts={active}
        acked={acked}
        embedded={embedded}
        showOpenMap={false}
        onClose={onClose}
        onAccept={(d) => updateDirective(d.id, { state: "Active", engagedAtMs: Date.now() })}
        onOpenMap={() => { /* no-op on map page */ }}
        onDetail={(d) => {
          updateDirective(d.id, { state: "Upcoming", ackAtMs: Date.now() });
          setReviewing(d);
        }}
        onAcknowledge={(d) => setAcked((s) => { const next = new Set(s); next.add(d.id); return next; })}
      />
      {reviewing && (
        <DirectiveTaskPanel directive={reviewing} onClose={() => setReviewing(null)} />
      )}
    </>
  );
}

export function CommandCentrePanel({
  alerts, acked, onClose, onAccept, onOpenMap, onDetail, onAcknowledge,
  showOpenMap = true, embedded = false, persistent = false,
}: {
  alerts: EngagementDirective[];
  acked: Set<string>;
  onClose: () => void;
  onAccept: (d: EngagementDirective) => void;
  onOpenMap: (d: EngagementDirective) => void;
  onDetail: (d: EngagementDirective) => void;
  onAcknowledge: (d: EngagementDirective) => void;
  showOpenMap?: boolean;
  embedded?: boolean;     // when true, fills the parent slot instead of fixed-overlay
  persistent?: boolean;   // when true, hide the close button (always-on docked mode)
}) {
  const [filter, setFilter] = useState<Filter>("All");
  const [sortKey, setSortKey] = useState<SortKey>("Urgency");
  const [search, setSearch] = useState("");
  // For Me / My Team — Tasks panel scope (per the operations brief)
  const [scope, setScope] = useState<"for-me" | "my-team">("for-me");

  const closedToday = useMemo(() => getDirectives()
    .filter((d) => (d.state === "Completed" || d.state === "Aborted")
                && d.completedAtMs
                && Date.now() - d.completedAtMs < 24 * 60 * 60_000)
    .sort((a, b) => (b.completedAtMs ?? 0) - (a.completedAtMs ?? 0)),
  [alerts.length]);

  const filtered = useMemo(() => {
    let rows = alerts;
    if (filter === "Critical") rows = rows.filter((d) => urgencyOf(d) === "CRITICAL");
    if (filter === "High")     rows = rows.filter((d) => urgencyOf(d) === "HIGH");
    if (filter === "Watch")    rows = rows.filter((d) => urgencyOf(d) === "WATCH");
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      rows = rows.filter((d) =>
        d.id.toLowerCase().includes(q) ||
        d.snapshot.threatUasType.toLowerCase().includes(q) ||
        d.snapshot.targetName.toLowerCase().includes(q) ||
        d.assignedCuasId.toLowerCase().includes(q),
      );
    }
    // Always keep tasks above alerts as the primary partition.
    const partition = (a: EngagementDirective, b: EngagementDirective) => {
      const ka = (a.kind ?? "task") === "task" ? 0 : 1;
      const kb = (b.kind ?? "task") === "task" ? 0 : 1;
      return ka - kb;
    };
    if (sortKey === "Newest")      rows = [...rows].sort((a, b) => partition(a, b) || (b.createdAtMs - a.createdAtMs));
    else if (sortKey === "Target") rows = [...rows].sort((a, b) => partition(a, b) || a.snapshot.targetName.localeCompare(b.snapshot.targetName));
    else                            rows = [...rows].sort((a, b) => partition(a, b) || (urgencyRank(urgencyOf(a)) - urgencyRank(urgencyOf(b))));
    return rows;
  }, [alerts, filter, sortKey, search]);

  const counts: Record<Filter, number> = {
    "All":           alerts.length,
    "Critical":      alerts.filter((d) => urgencyOf(d) === "CRITICAL").length,
    "High":          alerts.filter((d) => urgencyOf(d) === "HIGH").length,
    "Watch":         alerts.filter((d) => urgencyOf(d) === "WATCH").length,
    "Closed today":  closedToday.length,
  };

  const [showClosed, setShowClosed] = useState(false);

  return (
    <div style={{
      ...(embedded
        ? { position: "absolute" as const, inset: 0, width: "100%", height: "100%" }
        : {
            position: "fixed" as const, top: 0, right: 0, bottom: 0,
            width: 360, maxWidth: "100%",
            boxShadow: "-12px 0 28px rgba(0,0,0,0.22)",
            zIndex: 60,
            borderLeft: "1px solid var(--border)",
            animation: "atmos-panel-slide-in 320ms cubic-bezier(0.22, 0.61, 0.36, 1) both",
          }),
      backgroundColor: "var(--background)",
      display: "flex", flexDirection: "column",
      fontFamily: FG, color: "var(--foreground)",
    }}>
      {/* Header */}
      <div style={{
        padding: "16px 20px",
        borderBottom: "1px solid var(--border)",
        backgroundColor: "var(--card)",
        display: "flex", alignItems: "center", gap: 12,
      }}>
        <Bell size={16} color="#dc2626" />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 14, fontWeight: 800, letterSpacing: 0.1 }}>Tasks</div>
          <div style={{ fontSize: 12, color: "var(--muted-foreground)", marginTop: 0 }}>
            {alerts.length} active · {counts.Critical} critical
          </div>
        </div>
        {!persistent && (
          <button onClick={onClose} style={iconBtn}><X size={13} /></button>
        )}
      </div>

      {/* Scope tabs — For Me / My Team */}
      <div style={{
        display: "flex", gap: 8,
        padding: "12px 16px",
        borderBottom: "1px solid var(--border)",
        backgroundColor: "var(--card)",
      }}>
        {(["for-me", "my-team"] as const).map((s) => {
          const active = scope === s;
          const label = s === "for-me" ? "For Me" : "My Team";
          return (
            <button key={s} onClick={() => setScope(s)} style={{
              flex: 1,
              padding: "8px 12px", borderRadius: 2,
              border: active ? "1px solid #0f172a" : "1px solid var(--border)",
              backgroundColor: active ? "var(--primary)" : "var(--card)",
              color: active ? "#fff" : "#101828",
              fontFamily: FG, fontSize: 12, fontWeight: 600, letterSpacing: 0.2,
              cursor: "pointer",
            }}>
              {label}
            </button>
          );
        })}
      </div>

      {/* Urgency filter pills — secondary row, still useful for triage */}
      <div style={{
        display: "flex", flexWrap: "wrap", gap: 8,
        padding: "8px 16px",
        borderBottom: "1px solid var(--border)",
        backgroundColor: "var(--card)",
      }}>
        {(["All", "Critical", "High", "Watch"] as Filter[]).map((f) => {
          const active = filter === f;
          const c = f === "Critical" ? "#dc2626"
                  : f === "High"     ? "#f97316"
                  : f === "Watch"    ? "#eab308"
                  : "#0f172a";
          return (
            <button key={f} onClick={() => setFilter(f)} style={{
              padding: "4px 8px", borderRadius: 999,
              border: `1px solid ${active ? c : "var(--border)"}`,
              backgroundColor: active ? `${c}12` : "transparent",
              color: active ? c : "var(--foreground)",
              fontFamily: FG, fontSize: 12, fontWeight: 600, letterSpacing: 0.3,
              cursor: "pointer",
              display: "inline-flex", alignItems: "center", gap: 4,
            }}>
              {f}
              <span style={{
                padding: "0 4px", borderRadius: 10,
                backgroundColor: active ? c : "var(--secondary)",
                color: active ? "#fff" : "var(--muted-foreground)",
                fontSize: 12, fontWeight: 700,
                fontVariantNumeric: "tabular-nums",
              }}>{counts[f]}</span>
            </button>
          );
        })}
      </div>

      {/* Search + sort */}
      <div style={{
        display: "flex", alignItems: "center", gap: 8,
        padding: "8px 16px",
        borderBottom: "1px solid var(--border)",
        backgroundColor: "var(--card)",
      }}>
        <div style={{
          flex: 1,
          display: "flex", alignItems: "center", gap: 8,
          padding: "4px 12px", borderRadius: 4,
          border: "1px solid var(--border)", backgroundColor: "var(--background)",
        }}>
          <Search size={11} color="var(--muted-foreground)" />
          <input value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by threat, target, C-UAS, id…"
            style={{
              flex: 1, border: "none", background: "transparent",
              outline: "none", fontFamily: FG, fontSize: 12,
              color: "var(--foreground)",
            }} />
        </div>
        <EdgeSelect value={sortKey} onChange={(v) => setSortKey(v as SortKey)}
          options={[
            { label: "Sort · Urgency", value: "Urgency" },
            { label: "Sort · Newest", value: "Newest" },
            { label: "Sort · By target", value: "Target" },
          ]}
          width={150}
          height={32} />
      </div>

      {/* Active cards */}
      <div style={{ flex: 1, overflow: "auto", padding: 12 }}>
        {filtered.length === 0 ? (
          <div style={{
            padding: 28, textAlign: "center",
            color: "var(--muted-foreground)", fontSize: 12, lineHeight: 1.5,
            border: "1px dashed var(--border)", borderRadius: 8,
          }}>
            <CheckCircle2 size={20} color="#10b981" style={{ display: "block", margin: "0 auto 8px" }} />
            All clear in this filter.
          </div>
        ) : filtered.map((d) => (
          <FullAlertCard key={d.id}
            alert={d}
            isNew={!acked.has(d.id)}
            showOpenMap={showOpenMap}
            onAccept={() => onAccept(d)}
            onOpenMap={() => onOpenMap(d)}
            onDetail={() => onDetail(d)}
            onMouseEnter={() => onAcknowledge(d)}
          />
        ))}

        {/* Closed-today section */}
        {closedToday.length > 0 && (
          <>
            <button onClick={() => setShowClosed((v) => !v)}
              style={{
                display: "flex", alignItems: "center", gap: 8,
                width: "100%", marginTop: 8,
                padding: "8px 12px", borderRadius: 6,
                border: "1px solid var(--border)", backgroundColor: "var(--card)",
                cursor: "pointer", fontFamily: FG,
                fontSize: 12, fontWeight: 700, color: "var(--muted-foreground)",
                letterSpacing: 0.3,
              }}>
              <ShieldOff size={11} />
              Closed today · {closedToday.length}
              <span style={{ flex: 1 }} />
              {showClosed
                ? <ChevronLeft size={11} style={{ transform: "rotate(90deg)" }} />
                : <ChevronRight size={11} style={{ transform: "rotate(90deg)" }} />}
            </button>
            {showClosed && closedToday.map((d) => (
              <div key={d.id} style={{
                marginTop: 8, padding: "8px 12px",
                border: "1px solid var(--border)", borderRadius: 6,
                backgroundColor: "var(--secondary)",
                fontFamily: FG,
                display: "flex", alignItems: "center", gap: 8,
              }}>
                <Check size={11} color="#10b981" />
                <span style={{ fontSize: 12, fontWeight: 700,
                  overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {d.snapshot.threatUasType} → {d.snapshot.targetName}
                </span>
                <span style={{ flex: 1 }} />
                <span style={{ fontSize: 12, color: "var(--muted-foreground)" }}>
                  {d.outcome ?? "Closed"} · {d.completedAtMs ? fmtRelative(d.completedAtMs) : ""}
                </span>
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
}

/* =====================================================================
   FULL ALERT CARD — inside the side panel
   ===================================================================== */
function FullAlertCard({
  alert, isNew, showOpenMap = true,
  onAccept, onOpenMap, onDetail, onMouseEnter,
}: {
  alert: EngagementDirective;
  isNew: boolean;
  showOpenMap?: boolean;
  onAccept: () => void;
  onOpenMap: () => void;
  onDetail: () => void;
  onMouseEnter: () => void;
}) {
  const urgency = urgencyOf(alert);
  const kind: "alert" | "task" = alert.kind ?? "task";
  const isAlert = kind === "alert";
  // Task → red, Alert → yellow
  const c = isAlert ? "#f59e0b" : "#dc2626";
  void urgency;
  const cuas = cuasInventory.find((cu) => cu.id === alert.assignedCuasId);
  const canAccept = alert.state === "Dispatched";
  const stateLabel = SPEC_STATE[alert.state];
  const typeLabel = isAlert ? "Warning" : "Task";
  const assignee  = assigneeOf(alert);
  const isMy = assignee.scope === "for-me";
  const rows: { label: string; value: React.ReactNode; tone?: string }[] = isAlert
    ? [
        { label: "Threat",  value: `${threatLabelOf(alert)} · ${alert.snapshot.threatUasType}` },
        { label: "Payload", value: payloadLabelOf(alert) },
        { label: "Target",  value: alert.snapshot.targetName, tone: c },
        ...(!isMy ? [{ label: "Assignee", value: assigneeLabelOf(alert), tone: "#475467" }] : []),
      ]
    : [
        { label: "Threat",  value: `${threatLabelOf(alert)} · ${alert.snapshot.threatUasType}` },
        { label: "Payload", value: payloadLabelOf(alert) },
        { label: "Target",  value: alert.snapshot.targetName, tone: c },
        ...(isMy
          ? [{ label: "CUAS", value: cuasLabelOf(alert) }]
          : [{ label: "Assignee", value: assigneeLabelOf(alert), tone: "#475467" as string | undefined }]),
      ];

  return (
    <div
      onMouseEnter={onMouseEnter}
      style={{
        backgroundColor: "var(--card)",
        border: `1px solid ${isNew ? c : "#EAECF0"}`,
        borderRadius: 4,
        marginBottom: 12,
        overflow: "hidden",
        boxShadow: isNew ? `0 0 0 3px ${c}18` : "0 1px 3px rgba(0,0,0,0.04)",
        fontFamily: FG,
      }}>
      {/* Header */}
      <div style={{
        padding: "12px 12px",
        display: "flex", alignItems: "center", gap: 8,
      }}>
        <span style={{
          display: "inline-flex", alignItems: "center",
          padding: "4px 12px", borderRadius: 4,
          backgroundColor: `${c}14`, border: `1px solid ${c}30`,
          lineHeight: 1,
        }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: c }}>{typeLabel}</span>
          <span style={{ fontSize: 12, fontWeight: 600, color: c, opacity: 0.45, margin: "0 4px" }}>/</span>
          <span style={{ fontSize: 12, fontWeight: 600, color: "var(--foreground)" }}>{alert.id}</span>
        </span>
        <div style={{ flex: 1 }} />
        {!isAlert && (
          <StatusBadge label={stateLabel} color={statusToColor(alert.state)} />
        )}
      </div>

      {/* P0 rows */}
      <div style={{ padding: "12px 12px 0", borderTop: "1px solid #EAECF0" }}>
        {rows.map((r) => (
          <div key={r.label} style={{
            display: "flex", alignItems: "baseline", justifyContent: "space-between",
            padding: "8px 0", gap: 16,
          }}>
            <span style={{ fontSize: 12, fontWeight: 500, color: "var(--muted-foreground)", flexShrink: 0 }}>{r.label}</span>
            <span style={{
              fontSize: 12, fontWeight: 600,
              color: r.tone ?? "var(--foreground)",
              textAlign: "right",
              overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
              minWidth: 0,
            }}>{r.value}</span>
          </div>
        ))}
      </div>

      {/* TOT timer — tasks only */}
      {!isAlert && alert.snapshot.totSec > 0 && (
        <div style={{ padding: "8px 12px 0" }}>
          <div style={{
            borderRadius: 4, border: "1px solid #EAECF0",
            padding: "12px 12px",
            display: "flex", flexDirection: "column", gap: 8,
          }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: c, letterSpacing: 0.4,  }}>
                Time on target
              </span>
              <span style={{ fontSize: 12, fontWeight: 700, color: c, fontVariantNumeric: "tabular-nums" }}>
                {fmtTot(alert.snapshot.totSec)}
              </span>
            </div>
            <div style={{ height: 4, borderRadius: 2, overflow: "hidden", backgroundColor: "#EAECF0" }}>
              <div style={{
                height: "100%", borderRadius: 2,
                backgroundColor: c,
                width: `${Math.min(100, Math.max(6, 100 - (alert.snapshot.totSec / 120) * 100))}%`,
                transition: "width 1s linear",
              }} />
            </div>
          </div>
        </div>
      )}

      {/* Footer — branched by kind + state */}
      <div style={{ margin: "12px 12px 0", borderTop: "1px solid #EAECF0" }} />
      <div style={{
        display: "flex", alignItems: "center", gap: 8,
        padding: "12px 12px 12px",
      }}>
        <button onClick={onDetail} style={cardBtnBase}>Review</button>
        {!isAlert && <TaskActionButtons alert={alert} onAccept={onAccept} />}
        {showOpenMap && (
          <button onClick={onOpenMap}
            style={{ ...cardBtnBase, color: "var(--muted-foreground)" }}>
            Open on map
          </button>
        )}
      </div>
    </div>
  );
}

/** Shared card button — matches DecisionBoardCard btnBase exactly */
/* ====================================================================
   REVIEW DRAWER — shared shell with Inventory / Reports detail panels
   ==================================================================== */
/** The floating alert cards and the web Tasks list are the same task — open the
 *  same TaskDetailPanel (matched by directive id → Task). Falls back to the
 *  directive review drawer if no projected task exists. */
function DirectiveTaskPanel({ directive, onClose }: { directive: EngagementDirective; onClose: () => void }) {
  const task = toTasks().find((t) => t.id === directive.id);
  return task
    ? <TaskDetailPanel task={task} onClose={onClose} />
    : <ReviewDrawer directive={directive} onClose={onClose} />;
}

function ReviewDrawer({
  directive, onClose,
}: {
  directive: EngagementDirective;
  onClose: () => void;
}) {
  const kind: "alert" | "task" = directive.kind ?? "task";
  const isAlert = kind === "alert";
  const cuas = cuasInventory.find((c) => c.id === directive.assignedCuasId);
  const rec  = cuasInventory.find((c) => c.id === directive.recommendedCuasId);
  // Live state so the buttons re-render as the directive moves through stages.
  const [, force] = useState(0);
  useEffect(() => subscribeDirectives(() => force((v) => v + 1)), []);
  const live = getDirectives().find((d) => d.id === directive.id) ?? directive;
  const accent = isAlert ? "#f59e0b" : "#dc2626";

  return (
    <DetailDrawer width={736} onClose={onClose}>
      <DetailHeader
        title={`${isAlert ? "Alert" : "Task"} · ${live.id}`}
        subtitle={`${live.snapshot.threatUasType} → ${live.snapshot.targetName}`}
        onClose={onClose}
      />
      <DetailBody>
        <DetailSection title="Summary">
          <DetailKV k="Type"    v={isAlert ? "Alert (FYI)" : "Task"} />
          <DetailKV k="State"   v={SPEC_STATE[live.state]} />
          <DetailKV k="Threat"  v={live.snapshot.threatUasType} />
          <DetailKV k="Target"  v={live.snapshot.targetName} />
          <DetailKV k="Created" v={fmtDateTime(live.createdAtMs)} />
          {live.ackAtMs && <DetailKV k="Acknowledged" v={fmtDateTime(live.ackAtMs)} />}
        </DetailSection>

        <DetailSection title="Threat snapshot">
          <DetailKV k="Distance" v={`${live.snapshot.distanceKm.toFixed(1)} km`} />
          <DetailKV k="Bearing"  v={`${live.snapshot.bearingDeg.toFixed(0)}°`} />
          <DetailKV k="Heading"  v={`${live.snapshot.threatHeadingDeg.toFixed(0)}°`} />
          <DetailKV k="Speed"    v={`${live.snapshot.threatSpeedKmh.toFixed(0)} km/h`} />
          <DetailKV k="Altitude" v={`${live.snapshot.threatAltM.toFixed(0)} m`} />
          {!isAlert && <DetailKV k="TOT" v={live.snapshot.totSec > 0 ? fmtTot(live.snapshot.totSec) : "—"} />}
        </DetailSection>

        {!isAlert && (
          <DetailSection title="Engagement">
            <DetailKV k="Assigned C-UAS"    v={cuas?.name ?? live.assignedCuasId} />
            <DetailKV k="Recommended C-UAS" v={rec?.name  ?? live.recommendedCuasId} />
            <DetailKV k="Method"            v={live.method} />
            <DetailKV k="Weapon mode"       v={live.weaponMode} />
            <DetailKV k="Operator"          v={cuas?.crew ?? "—"} />
          </DetailSection>
        )}

        {live.state === "Completed" && (
          <DetailSection title="Outcome">
            <DetailKV k="Outcome"        v={live.outcome ?? "—"} />
            <DetailKV k="Completed"      v={live.completedAtMs ? fmtDateTime(live.completedAtMs) : "—"} />
            <DetailKV k="Operator notes" v={live.notes ?? "—"} />
          </DetailSection>
        )}

        {/* Full task action flow lives here — AAR is done from the Tasks table, never here. */}
        {!isAlert && (
          <div style={{ display: "flex", gap: 8 }}>
            {live.state === "Dispatched" && (
              <button onClick={() => updateDirective(live.id, { state: "Upcoming", ackAtMs: Date.now() })}
                style={drawerActionBtn("#17B26A")}>Accept task</button>
            )}
            {live.state === "Upcoming" && (
              <button onClick={() => updateDirective(live.id, { state: "Active", engagedAtMs: Date.now() })}
                style={drawerActionBtn("#17B26A")}>Start task</button>
            )}
            {live.state === "Active" && (
              <button onClick={() => updateDirective(live.id, { state: "AARPending", completedAtMs: Date.now(), outcome: "Neutralised" })}
                style={drawerActionBtn(accent)}>End task</button>
            )}
          </div>
        )}
      </DetailBody>
    </DetailDrawer>
  );
}

function drawerActionBtn(color: string): React.CSSProperties {
  return {
    padding: "8px 16px", borderRadius: 4,
    border: `1px solid ${color}55`,
    backgroundColor: `${color}10`, color,
    fontFamily: FG, fontSize: 12, fontWeight: 700, letterSpacing: 0.3,
    cursor: "pointer",
  };
}

const cardBtnBase: React.CSSProperties = {
  height: 28, padding: "0 12px", borderRadius: 4,
  border: "1px solid #EAECF0",
  backgroundColor: "transparent",
  color: "var(--foreground)",
  fontSize: 12, fontWeight: 500, fontFamily: FG, cursor: "pointer",
  transition: "all 140ms ease",
  whiteSpace: "nowrap",
};

/**
 * Task action footer — drives the lifecycle CTA next to "Review".
 * Dispatched → "Accept task"  (→ Upcoming)
 * Upcoming   → "Start Task"   (→ Active)
 * Active     → "End Task"     (→ AARPending)
 * Terminal (AARPending / Completed / Aborted / Rejected) → no button.
 * AAR is never offered here — it is submitted from the Tasks table.
 */
function TaskActionButtons({
  alert, onAccept,
}: {
  alert: EngagementDirective;
  onAccept: () => void;   // legacy callback wired by parent
}) {
  const state = alert.state;
  if (state === "Dispatched") {
    return (
      <button onClick={() => {
        updateDirective(alert.id, { state: "Upcoming", ackAtMs: Date.now() });
        onAccept();
      }} style={{ ...cardBtnBase, color: "#17B26A", borderColor: "rgba(23,178,106,0.3)" }}>
        Accept task
      </button>
    );
  }
  if (state === "Upcoming") {
    return (
      <button onClick={() => {
        updateDirective(alert.id, { state: "Active", engagedAtMs: Date.now() });
      }} style={{ ...cardBtnBase, color: "#17B26A", borderColor: "rgba(23,178,106,0.3)" }}>
        Start task
      </button>
    );
  }
  if (state === "Active") {
    return (
      <button onClick={() => {
        updateDirective(alert.id, { state: "AARPending", completedAtMs: Date.now(), outcome: "Neutralised" });
      }} style={{ ...cardBtnBase, color: "#F04438", borderColor: "rgba(240,68,56,0.3)" }}>
        End task
      </button>
    );
  }
  // Terminal / over states → Review only (no AAR on the map).
  return null;
}

/* =====================================================================
   MINI PATH — small SVG showing threat → target
   ===================================================================== */
function MiniPath({ threat, accent }: { threat: EngagementDirective; accent: string }) {
  // Synthesize a 4-point trajectory from snapshot kinematics if no forecast
  const pts = useMemo(() => {
    const startX = 4, startY = 28;
    const endX = 76, endY = 8;
    const midX = (startX + endX) / 2;
    const midY = (startY + endY) / 2 - 6;
    return [
      { x: startX, y: startY },
      { x: midX - 12, y: midY + 8 },
      { x: midX + 12, y: midY - 2 },
      { x: endX, y: endY },
    ];
  }, [threat.id]);

  const d = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");

  return (
    <svg viewBox="0 0 80 36" style={{ width: "100%", height: 36 }}>
      {/* faint grid */}
      <rect x="0" y="0" width="80" height="36" fill="var(--secondary)" rx="3" />
      <line x1="0" y1="18" x2="80" y2="18" stroke="var(--border)" strokeWidth="0.4" strokeDasharray="2 2" />

      {/* threat path */}
      <path d={d} fill="none" stroke={accent} strokeWidth="1.2"
        strokeLinecap="round" strokeDasharray="2.4 1.6" />
      {/* threat icon (start) */}
      <circle cx={pts[0].x} cy={pts[0].y} r="2" fill={accent} stroke="#fff" strokeWidth="0.6" />
      {/* target icon (end) — diamond */}
      <g transform={`translate(${pts[pts.length - 1].x} ${pts[pts.length - 1].y}) rotate(45)`}>
        <rect x="-3" y="-3" width="6" height="6" fill="#0f172a" stroke="#fff" strokeWidth="0.6" />
      </g>
      {/* heading arrow on last segment */}
      <polygon
        points={`${pts[pts.length - 1].x},${pts[pts.length - 1].y - 4} ${pts[pts.length - 1].x + 3},${pts[pts.length - 1].y + 1} ${pts[pts.length - 1].x - 3},${pts[pts.length - 1].y + 1}`}
        fill={accent} opacity="0.7"
      />
    </svg>
  );
}

/* =====================================================================
   UTILITIES + STYLES
   ===================================================================== */

function KV({ k, v }: { k: string; v: string }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 0, minWidth: 0 }}>
      <span style={{ fontSize: 12, fontWeight: 700, color: "var(--muted-foreground)",
        letterSpacing: 0.4,  }}>{k}</span>
      <span style={{ fontSize: 12, fontWeight: 700, color: "var(--foreground)",
        overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{v}</span>
    </div>
  );
}

const iconBtn: React.CSSProperties = {
  width: 26, height: 26, padding: 0, borderRadius: 4,
  border: "1px solid var(--border)", backgroundColor: "var(--card)",
  color: "var(--foreground)", cursor: "pointer",
  display: "inline-flex", alignItems: "center", justifyContent: "center",
};

function primaryBtn(color: string): React.CSSProperties {
  return {
    display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 4,
    padding: "8px 12px", borderRadius: 6, border: "none",
    backgroundColor: color, color: "#fff",
    fontFamily: FG, fontSize: 12, fontWeight: 800, letterSpacing: 0.4,
    cursor: "pointer",
    boxShadow: `0 2px 8px ${color}55`,
  };
}
function secondaryBtn(): React.CSSProperties {
  return {
    display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 4,
    padding: "8px 12px", borderRadius: 6,
    border: "1px solid var(--border)", backgroundColor: "var(--card)",
    color: "var(--foreground)",
    fontFamily: FG, fontSize: 12, fontWeight: 700, letterSpacing: 0.3,
    cursor: "pointer",
  };
}
function cycleBtn(): React.CSSProperties {
  return {
    width: 22, height: 22, padding: 0, borderRadius: 4,
    border: "1px solid var(--border)", backgroundColor: "var(--card)",
    color: "var(--foreground)", cursor: "pointer",
    display: "inline-flex", alignItems: "center", justifyContent: "center",
  };
}

function fmtRelative(ms: number): string {
  const diff = Math.max(0, Date.now() - ms);
  const m = Math.floor(diff / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return new Date(ms).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}
function fmtDateTime(ms: number): string {
  const d = new Date(ms);
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
    + " · "
    + d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
}
function fmtTot(sec: number): string {
  if (!isFinite(sec) || sec <= 0) return "—";
  if (sec < 60) return `0:${Math.round(sec).toString().padStart(2, "0")}`;
  const m = Math.floor(sec / 60);
  return `${m}:${Math.round(sec % 60).toString().padStart(2, "0")}`;
}

/** Web-Audio chime — short two-note up-beep, gracefully no-ops in SSR. */
function playChime() {
  try {
    const AC = (window as any).AudioContext || (window as any).webkitAudioContext;
    if (!AC) return;
    const ctx = new AC();
    const now = ctx.currentTime;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.18, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);
    gain.connect(ctx.destination);
    const tone = (freq: number, t0: number, t1: number) => {
      const osc = ctx.createOscillator();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, t0);
      osc.connect(gain);
      osc.start(t0); osc.stop(t1);
    };
    tone(880,  now,        now + 0.16);
    tone(1320, now + 0.18, now + 0.55);
    setTimeout(() => ctx.close().catch(() => {}), 800);
  } catch { /* ignored */ }
}

/**
 * StrikePanel.tsx — Missions / Strike AI panel for the Atmos Hydra map.
 * LIST view + in-panel DETAIL view with validation, edit mode, and state-gated CTAs.
 */

import React, { useState, useMemo, useEffect } from "react";
import {
  Target, Shield, AlertTriangle, Clock, MapPin, Zap, Radio,
  ChevronRight, ExternalLink, Crosshair, Play, Send, XCircle,
  FileText, Check, Edit, Download, ArrowRight, Sparkles,
  CheckCircle2, AlertOctagon, RefreshCw, Copy, Trash2,
  UserCheck, Ban, AlertCircle, Archive, MessageSquare, PenTool,
  ArrowUpRight, Save,
} from "lucide-react";
import { toast } from "sonner";
import {
  PanelShell, PanelFilterBar, StrikeStateBadge, PriorityBadge, DispatchModeBadge,
  MetaItem, EmptyState, FocusMapButton, ConfirmationDialog, formatTimestamp,
} from "./panel-shared";
import {
  missions, threats, assets, aiSuggestions,
  formatTimeOnly,
  type Mission, type Threat,
} from "../../data/mock-data";
import { useRBAC } from "../shared/RBACContext";
import { Button } from "../ui/button";

/* ================================================================== */
/*  Constants                                                          */
/* ================================================================== */

const FG = "'Figtree', sans-serif";

/* ================================================================== */
/*  Props                                                              */
/* ================================================================== */

export interface StrikePanelProps {
  onClose: () => void;
  initialMissionId?: string | null;
  onFocusMap: (id: string) => void;
  onOpenThreatInSentinel: (threatId: string) => void;
}

/* ================================================================== */
/*  Helpers                                                            */
/* ================================================================== */

function KVPair({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      <span style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", fontFamily: FG }}>
        {label}
      </span>
      <span style={{ fontSize: "var(--text-sm)", fontWeight: 500, color: "var(--foreground)", fontFamily: FG }}>
        {children}
      </span>
    </div>
  );
}

function SectionCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{
      backgroundColor: "var(--card)", border: "1px solid var(--border)",
      borderRadius: "var(--radius-card)", padding: "var(--space-4)",
      boxShadow: "var(--elevation-xs)",
    }}>
      <div style={{
        fontSize: "var(--text-xs)", fontWeight: 600, color: "var(--foreground)", fontFamily: FG,
        marginBottom: "var(--space-3)", textTransform: "uppercase" as const, letterSpacing: "0.04em",
      }}>
        {title}
      </div>
      {children}
    </div>
  );
}

function KVGrid({ children }: { children: React.ReactNode }) {
  return (
    <div style={{
      display: "grid", gridTemplateColumns: "1fr 1fr",
      gap: "var(--space-3)", marginBottom: "var(--space-3)",
    }}>
      {children}
    </div>
  );
}

/** Get the AI suggestion linked to a mission (by threat ID) for dispatch_mode */
function getDispatchMode(m: Mission): "AUTO_DISPATCH_ELIGIBLE" | "REQUIRES_REVIEW" {
  const sug = aiSuggestions.find(s => s.threatId === m.linked_threat_id);
  return sug?.dispatch_mode ?? "REQUIRES_REVIEW";
}

/* ================================================================== */


/* ================================================================== */
/*  Validation checks (mock)                                           */
/* ================================================================== */

const CHECKS: { name: string; status: "pass" | "warn" | "fail" }[] = [
  { name: "Spatial Deconfliction", status: "pass" },
  { name: "Frequency Allocation", status: "pass" },
  { name: "Altitude Clearance", status: "pass" },
  { name: "Temporal Availability", status: "pass" },
  { name: "Asset Coverage", status: "pass" },
  { name: "EM Lobe Overlap", status: "warn" },
  { name: "ROE Compliance", status: "pass" },
];

/* ================================================================== */
/*  Filter chips & sort options                                        */
/* ================================================================== */

const FILTER_CHIPS = ["All", "Planned", "Queued", "Dispatched", "Active", "Completed", "Aborted"];

const SORT_OPTIONS = [
  { label: "Priority", value: "priority" },
  { label: "P(neutralize)", value: "probability" },
  { label: "Recent", value: "recent" },
];

/* ================================================================== */
/*  StrikePanel                                                        */
/* ================================================================== */

export function StrikePanel({
  onClose, initialMissionId, onFocusMap, onOpenThreatInSentinel,
}: StrikePanelProps) {
  /* ---- local state ---- */
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("priority");
  const [detailTab, setDetailTab] = useState("general");
  const [editMode, setEditMode] = useState(false);
  const [validationRun, setValidationRun] = useState(false);
  const [validationPassing, setValidationPassing] = useState(false);
  const [confirmAction, setConfirmAction] = useState<null | { type: "abort" | "reject" | "discard" | "cancel" | "archive"; missionId: string }>(null);

  /* ---- RBAC ---- */
  const { canAbort, canModify, canSubmit, canApprove, canValidate, roleGateTooltip } = useRBAC() as any;

  /* ---- initialMissionId sync ---- */
  useEffect(() => {
    if (initialMissionId) {
      setSelectedId(initialMissionId);
    }
  }, [initialMissionId]);

  /* ---- filtered & sorted missions ---- */
  const filteredMissions = useMemo(() => {
    let list = [...missions];

    // Filter by strike_state
    if (filter !== "All") {
      const stateMap: Record<string, string> = {
        Planned: "PLANNED", Queued: "QUEUED", Dispatched: "DISPATCHED",
        Active: "ACTIVE", Completed: "COMPLETED", Aborted: "ABORTED",
      };
      const targetState = stateMap[filter];
      if (targetState) {
        list = list.filter(m => m.strike_state === targetState);
      }
    }

    // Search
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(m =>
        m.name.toLowerCase().includes(q) ||
        m.id.toLowerCase().includes(q) ||
        m.assignee.toLowerCase().includes(q) ||
        m.linked_threat_id.toLowerCase().includes(q)
      );
    }

    // Sort
    if (sort === "priority") {
      list.sort((a, b) => b.mission_priority - a.mission_priority);
    } else if (sort === "probability") {
      list.sort((a, b) => b.expected_neutralization_probability - a.expected_neutralization_probability);
    } else if (sort === "recent") {
      list.sort((a, b) => new Date(b.lastUpdated).getTime() - new Date(a.lastUpdated).getTime());
    }

    return list;
  }, [filter, search, sort]);

  /* ---- detail data ---- */
  const mission = selectedId ? missions.find(m => m.id === selectedId) : null;
  const linkedThreat = mission ? threats.find(t => t.id === mission.linked_threat_id) : null;
  const assignedAssetData = mission ? assets.filter(a => mission.assigned_asset_ids.includes(a.id)) : [];

  /* ================================================================ */
  /*  LIST VIEW                                                        */
  /* ================================================================ */

  if (!selectedId || !mission) {
    return (
      <PanelShell title="Missions — Strike AI" subtitle="Plans and engagements" onClose={onClose} liveIndicator>
        <PanelFilterBar
          chips={FILTER_CHIPS}
          activeChip={filter}
          onChipChange={setFilter}
          search={search}
          onSearchChange={setSearch}
          searchPlaceholder="Search missions..."
          sortOptions={SORT_OPTIONS}
          activeSort={sort}
          onSortChange={setSort}
        />

        {filteredMissions.length === 0 ? (
          <EmptyState text="No missions match this filter." />
        ) : (
          <div style={{ padding: "var(--space-2) var(--space-4)", display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
            {filteredMissions.map(m => (
              <MissionCard
                key={m.id}
                mission={m}
                onSelect={() => setSelectedId(m.id)}
                onFocusMap={() => onFocusMap(m.id)}
                onOpenThreat={() => onOpenThreatInSentinel(m.linked_threat_id)}
              />
            ))}
          </div>
        )}
      </PanelShell>
    );
  }

  /* ================================================================ */
  /*  DETAIL VIEW                                                      */
  /* ================================================================ */

  const dispatchMode = getDispatchMode(mission);

  // State gating
  const isDraft = (["Detected", "Evaluated", "Declared"].includes(mission.status) || mission.strike_state === "PLANNED") && mission.strike_state !== "QUEUED";
  const isActive = mission.status === "Active" || mission.strike_state === "ACTIVE" || mission.strike_state === "DISPATCHED";
  const isCompleted = mission.status === "Completed" || mission.strike_state === "COMPLETED";
  const isPendingApproval = mission.strike_state === "QUEUED";
  const isAbortable = isActive && mission.abortable_until && new Date(mission.abortable_until) > new Date();

  return (
    <PanelShell
      title={mission.name}
      subtitle={mission.id}
      onClose={onClose}
      onBack={() => { setSelectedId(null); setDetailTab("general"); setEditMode(false); }}
    >
      {/* Tab bar */}
      <div className="flex shrink-0" style={{ borderBottom: "1px solid var(--border)", padding: "0 var(--space-4)" }}>
        {["general", "validate", "connections"].map(t => (
          <button
            key={t}
            onClick={() => setDetailTab(t)}
            style={{
              padding: "var(--space-2) var(--space-3)",
              fontSize: "var(--text-xs)",
              fontFamily: FG,
              fontWeight: detailTab === t ? 600 : 400,
              color: detailTab === t ? "var(--foreground)" : "var(--muted-foreground)",
              borderBottom: detailTab === t ? "2px solid var(--foreground)" : "2px solid transparent",
              cursor: "pointer",
              border: "none",
              backgroundColor: "transparent",
            }}
          >
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {/* Tab content — scrollable */}
      <div className="flex-1 overflow-y-auto" style={{ minHeight: 0, padding: "var(--space-4)", display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
        {detailTab === "general" && (
          <GeneralTab
            mission={mission}
            linkedThreat={linkedThreat}
            assignedAssetData={assignedAssetData}
            dispatchMode={dispatchMode}
            onOpenThreat={() => onOpenThreatInSentinel(mission.linked_threat_id)}
          />
        )}
        {detailTab === "validate" && (
          <ValidateTab
            validationRun={validationRun}
            validationPassing={validationPassing}
            onRunValidation={() => {
              toast("Running validation...");
              setTimeout(() => {
                setValidationRun(true);
                setValidationPassing(true);
                toast.success("Validation complete.");
              }, 1000);
            }}
          />
        )}
        {detailTab === "connections" && (
          <ConnectionsTab
            linkedThreat={linkedThreat}
            assignedAssetData={assignedAssetData}
            assignee={mission.assignee}
            onOpenThreat={() => onOpenThreatInSentinel(mission.linked_threat_id)}
          />
        )}
      </div>

      {/* Confirmation dialog overlay */}
      {confirmAction && confirmAction.type === "abort" && (
        <ConfirmationDialog
          title="Abort Mission"
          description={`You are about to abort mission ${mission.name} (${mission.id}). This action cannot be undone.`}
          reasonRequired
          confirmLabel="Abort Mission"
          confirmDestructive
          onConfirm={(reason) => {
            toast.error(`Mission ${mission.id} aborted. Reason: ${reason}`);
            setConfirmAction(null);
          }}
          onCancel={() => setConfirmAction(null)}
        />
      )}
      {confirmAction && confirmAction.type === "reject" && (
        <ConfirmationDialog
          title="Reject Mission"
          description={`Reject mission ${mission.name} (${mission.id})?`}
          reasonRequired
          confirmLabel="Reject"
          confirmDestructive={false}
          onConfirm={(reason) => {
            toast(`Mission ${mission.id} rejected. Reason: ${reason}`);
            setConfirmAction(null);
          }}
          onCancel={() => setConfirmAction(null)}
        />
      )}
      {confirmAction && confirmAction.type === "discard" && (
        <ConfirmationDialog
          title="Discard Draft"
          description={`Discard draft mission ${mission.name} (${mission.id})? All unsaved changes will be lost.`}
          reasonRequired={false}
          confirmLabel="Discard"
          confirmDestructive
          onConfirm={() => {
            toast.error(`Draft ${mission.id} discarded.`);
            setConfirmAction(null);
            setSelectedId(null);
          }}
          onCancel={() => setConfirmAction(null)}
        />
      )}
      {confirmAction && confirmAction.type === "cancel" && (
        <ConfirmationDialog
          title="Cancel Mission"
          description={`Cancel mission ${mission.name} (${mission.id})? This will remove it from the dispatch queue.`}
          reasonRequired
          confirmLabel="Cancel Mission"
          confirmDestructive
          onConfirm={(reason) => {
            toast.error(`Mission ${mission.id} cancelled. Reason: ${reason}`);
            setConfirmAction(null);
          }}
          onCancel={() => setConfirmAction(null)}
        />
      )}
      {confirmAction && confirmAction.type === "archive" && (
        <ConfirmationDialog
          title="Archive Mission"
          description={`Archive mission ${mission.name} (${mission.id})? Archived missions cannot be modified.`}
          reasonRequired={false}
          confirmLabel="Archive"
          confirmDestructive={false}
          onConfirm={() => {
            toast.success(`Mission ${mission.id} archived.`);
            setConfirmAction(null);
          }}
          onCancel={() => setConfirmAction(null)}
        />
      )}

      {/* Actions footer */}
      <ActionsFooter
        mission={mission}
        isDraft={isDraft}
        isActive={isActive}
        isCompleted={isCompleted}
        isPendingApproval={isPendingApproval}
        isApprovedOrDispatched={mission.strike_state === "DISPATCHED"}
        isAbortable={!!isAbortable}
        validationRun={validationRun}
        validationPassing={validationPassing}
        editMode={editMode}
        canAbort={canAbort}
        canModify={canModify}
        canSubmit={canSubmit}
        canApprove={canApprove}
        roleGateTooltip={roleGateTooltip}
        onEdit={() => {
          setEditMode(true);
          toast("Edit mode enabled (prototype).");
        }}
        onSaveDraft={() => toast.success("Draft saved.")}
        onValidate={() => setDetailTab("validate")}
        onDiscardDraft={() => setConfirmAction({ type: "discard", missionId: mission.id })}
        onSubmit={() => toast.success("Mission submitted for approval.")}
        onApprove={() => toast.success("Mission approved & dispatched.")}
        onReject={() => setConfirmAction({ type: "reject", missionId: mission.id })}
        onEscalate={() => toast("Mission escalated — hold for higher authority.")}
        onReassign={() => toast("Reassignment panel opened (prototype).")}
        onCancelMission={() => setConfirmAction({ type: "cancel", missionId: mission.id })}
        onAbort={() => setConfirmAction({ type: "abort", missionId: mission.id })}
        onMarkIncident={() => toast.warning("Incident flagged on mission " + mission.id)}
        onOpenAAR={() => toast("Opening AAR...")}
        onAddRemarks={() => toast("Command remarks panel opened (prototype).")}
        onArchive={() => setConfirmAction({ type: "archive", missionId: mission.id })}
        onOpenFullMission={() => toast("Navigating to /missions/" + mission.id)}
        onCopyId={() => {
          navigator.clipboard.writeText(mission.id);
          toast.success("Mission ID copied.");
        }}
        onFocusMap={() => onFocusMap(mission.id)}
      />
    </PanelShell>
  );
}

/* ================================================================== */
/*  MissionCard — list item                                            */
/* ================================================================== */

function MissionCard({
  mission, onSelect, onFocusMap, onOpenThreat,
}: {
  mission: Mission;
  onSelect: () => void;
  onFocusMap: () => void;
  onOpenThreat: () => void;
}) {
  const dispatchMode = getDispatchMode(mission);
  const pn = Math.round(mission.expected_neutralization_probability * 100);
  const timeStart = mission.timeWindow?.start ? formatTimestamp(mission.timeWindow.start) : "--";
  const timeEnd = mission.timeWindow?.end ? formatTimestamp(mission.timeWindow.end) : "--";

  const stateColorMap: Record<string, string> = {
    PLANNED: "var(--muted-foreground)", QUEUED: "var(--chart-amber)",
    DISPATCHED: "var(--chart-indigo)", ACTIVE: "var(--chart-green)",
    ABORTED: "var(--chart-red)", COMPLETED: "var(--muted-foreground)",
  };
  const stateColor = stateColorMap[mission.strike_state] || "var(--muted-foreground)";

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onSelect}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onSelect(); } }}
      className="flex items-center"
      style={{
        width: "100%",
        padding: "var(--space-3)", backgroundColor: "var(--card)",
        border: "1px solid var(--border)", borderRadius: "var(--radius-card)",
        borderLeft: `3px solid ${stateColor}`,
        cursor: "pointer", textAlign: "left" as const,
        gap: "var(--space-3)",
        transition: "box-shadow 100ms ease",
      }}
      onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.boxShadow = "var(--elevation-card)"; }}
      onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.boxShadow = "none"; }}
    >
      {/* Left: icon */}
      <Target style={{ width: 16, height: 16, color: stateColor, flexShrink: 0 }} />

      {/* Middle: two rows */}
      <div className="flex flex-col flex-1" style={{ minWidth: 0, gap: 4 }}>
        {/* Row 1: ID + state + priority */}
        <div className="flex items-center" style={{ gap: "var(--space-1)", flexWrap: "wrap" }}>
          <span style={{ fontSize: "var(--text-xs)", fontWeight: 600, color: "var(--foreground)", fontFamily: FG }}>
            {mission.id}
          </span>
          <StrikeStateBadge state={mission.strike_state} />
          <PriorityBadge tier={mission.priorityTier} />
        </div>
        {/* Row 2: compact meta */}
        <span style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", fontFamily: FG }}>
          {mission.name} · P(N) {pn}% · {mission.linked_threat_id}
          {mission.assignee ? ` · ${mission.assignee}` : ""}
        </span>
      </div>

      {/* Right: chevron */}
      <ChevronRight style={{ width: 14, height: 14, color: "var(--muted-foreground)", flexShrink: 0 }} />
    </div>
  );
}

/* ================================================================== */
/*  GeneralTab                                                         */
/* ================================================================== */

function GeneralTab({
  mission, linkedThreat, assignedAssetData, dispatchMode, onOpenThreat,
}: {
  mission: Mission;
  linkedThreat: Threat | undefined;
  assignedAssetData: typeof assets;
  dispatchMode: "AUTO_DISPATCH_ELIGIBLE" | "REQUIRES_REVIEW";
  onOpenThreat: () => void;
}) {
  const pn = Math.round(mission.expected_neutralization_probability * 100);

  return (
    <>
      {/* 1. Mission Summary */}
      <SectionCard title="Mission Summary">
        <KVGrid>
          <KVPair label="Mission Name">{mission.name}</KVPair>
          <KVPair label="Mission ID">{mission.id}</KVPair>
          <KVPair label="State">
            <StrikeStateBadge state={mission.strike_state} />
          </KVPair>
          <KVPair label="Priority Tier">
            <PriorityBadge tier={mission.priorityTier} />
          </KVPair>
          <KVPair label="Mission Type">{mission.mission_type}</KVPair>
          <KVPair label="Theatre">{mission.theatre_id}</KVPair>
        </KVGrid>
        <KVGrid>
          <KVPair label="Linked Threat">
            <button
              onClick={onOpenThreat}
              style={{
                fontSize: "var(--text-sm)", fontFamily: FG, fontWeight: 500,
                color: "var(--chart-indigo)", background: "none", border: "none",
                cursor: "pointer", padding: 0, textDecoration: "underline",
              }}
            >
              {mission.linked_threat_id}
            </button>
          </KVPair>
          <KVPair label="Engagement Mode">{mission.engagementMode}</KVPair>
          <KVPair label="P(Neutralize)">
            <span style={{ color: pn >= 80 ? "var(--chart-green)" : pn >= 60 ? "var(--chart-amber)" : "var(--chart-red)" }}>
              {pn}%
            </span>
          </KVPair>
          <KVPair label="Dispatch Mode">
            <DispatchModeBadge mode={dispatchMode} />
          </KVPair>
        </KVGrid>
        <KVGrid>
          <KVPair label="Start Time">{mission.timeWindow.start ? formatTimestamp(mission.timeWindow.start) : "—"}</KVPair>
          <KVPair label="End Time">{mission.timeWindow.end ? formatTimestamp(mission.timeWindow.end) : "—"}</KVPair>
          <KVPair label="Abortable Until">{mission.abortable_until ? formatTimestamp(mission.abortable_until) : "—"}</KVPair>
          <KVPair label="Last Updated">{formatTimestamp(mission.lastUpdated)}</KVPair>
        </KVGrid>
      </SectionCard>

      {/* 2. Strike Rationale */}
      <SectionCard title="Strike Rationale">
        <div className="flex items-start" style={{ gap: "var(--space-2)" }}>
          <Sparkles style={{ width: 14, height: 14, color: "var(--chart-violet)", flexShrink: 0, marginTop: 4 }} />
          <span style={{ fontSize: "var(--text-xs)", color: "var(--foreground)", fontFamily: FG, lineHeight: 1.5 }}>
            {mission.rationale_summary}
          </span>
        </div>
      </SectionCard>

      {/* 3. Constraints Snapshot */}
      <SectionCard title="Constraints Snapshot">
        <KVGrid>
          <KVPair label="Time Window">
            {mission.timeWindow.start ? `${formatTimestamp(mission.timeWindow.start)} – ${formatTimestamp(mission.timeWindow.end)}` : "—"}
          </KVPair>
          <KVPair label="Altitude Band">
            {mission.altitudeBand.min}–{mission.altitudeBand.max}m AGL
          </KVPair>
          <KVPair label="Frequency Allocation">{mission.frequencyAllocation}</KVPair>
          <KVPair label="EM Sector">
            {mission.emConstraints.azimuthSector}, {mission.emConstraints.elevationBand}
          </KVPair>
        </KVGrid>
        <KVGrid>
          <KVPair label="Geofence Points">{mission.geofence.length}</KVPair>
          <KVPair label="ROE">{mission.roe}</KVPair>
        </KVGrid>
      </SectionCard>

      {/* 4. Assignment */}
      <SectionCard title="Assignment">
        {assignedAssetData.length > 0 ? (
          <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)", marginBottom: "var(--space-3)" }}>
            {assignedAssetData.map(a => (
              <div key={a.id} className="flex items-center" style={{
                gap: "var(--space-2)", padding: "var(--space-2)",
                backgroundColor: "var(--secondary)", borderRadius: "var(--radius)",
              }}>
                <Shield style={{ width: 12, height: 12, color: "var(--chart-indigo)" }} />
                <span style={{ fontSize: "var(--text-xs)", fontFamily: FG, fontWeight: 500, color: "var(--foreground)" }}>
                  {a.name}
                </span>
                <span style={{ fontSize: "var(--text-2xs)", fontFamily: FG, color: "var(--muted-foreground)" }}>
                  {a.type}
                </span>
                <span style={{
                  fontSize: "var(--text-2xs)", fontFamily: FG, fontWeight: 500, marginLeft: "auto",
                  color: a.readiness === "Ready" ? "var(--chart-green)" : "var(--chart-amber)",
                }}>
                  {a.readiness}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <span style={{ fontSize: "var(--text-xs)", color: "var(--muted-foreground)", fontFamily: FG }}>
            No assets assigned.
          </span>
        )}
        <KVPair label="Assignee">{mission.assignee || "—"}</KVPair>
      </SectionCard>

      {/* 5. State Timeline */}
      <SectionCard title="State Timeline">
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
          {mission.timeline.map((entry, i) => (
            <div key={i} className="flex items-start" style={{ gap: "var(--space-3)" }}>
              <span style={{ fontSize: "var(--text-2xs)", fontFamily: FG, fontWeight: 600, color: "var(--muted-foreground)", whiteSpace: "nowrap", minWidth: 36 }}>
                {formatTimestamp(entry.timestamp)}
              </span>
              <span style={{
                fontSize: "var(--text-2xs)", fontFamily: FG, fontWeight: 600,
                color: "var(--foreground)", minWidth: 72,
              }}>
                {entry.state}
              </span>
              <span style={{ fontSize: "var(--text-2xs)", fontFamily: FG, color: "var(--muted-foreground)", flex: 1 }}>
                {entry.actor}{entry.notes ? ` — ${entry.notes}` : ""}
              </span>
            </div>
          ))}
        </div>
      </SectionCard>
    </>
  );
}

/* ================================================================== */
/*  ValidateTab                                                        */
/* ================================================================== */

function ValidateTab({
  validationRun, validationPassing, onRunValidation,
}: {
  validationRun: boolean;
  validationPassing: boolean;
  onRunValidation: () => void;
}) {
  return (
    <>
      <SectionCard title="Validation Checks">
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
          {CHECKS.map((check, i) => {
            const iconProps = { width: 14, height: 14 };
            let icon: React.ReactNode;
            let color: string;
            if (check.status === "pass") {
              icon = <CheckCircle2 style={{ ...iconProps, color: "var(--chart-green)" }} />;
              color = "var(--chart-green)";
            } else if (check.status === "warn") {
              icon = <AlertTriangle style={{ ...iconProps, color: "var(--chart-amber)" }} />;
              color = "var(--chart-amber)";
            } else {
              icon = <XCircle style={{ ...iconProps, color: "var(--chart-red)" }} />;
              color = "var(--chart-red)";
            }

            return (
              <div key={i} className="flex items-center" style={{
                gap: "var(--space-2)", padding: "var(--space-2)",
                backgroundColor: "var(--secondary)", borderRadius: "var(--radius)",
              }}>
                {icon}
                <span style={{ fontSize: "var(--text-xs)", fontFamily: FG, fontWeight: 500, color: "var(--foreground)", flex: 1 }}>
                  {check.name}
                </span>
                <span style={{
                  fontSize: "var(--text-2xs)", fontFamily: FG, fontWeight: 600,
                  color, textTransform: "uppercase" as const,
                }}>
                  {check.status}
                </span>
              </div>
            );
          })}
        </div>
      </SectionCard>

      {/* Run validation button */}
      {!validationRun && (
        <Button onClick={onRunValidation} size="sm" className="w-full justify-center">
          <RefreshCw style={{ width: 12, height: 12 }} />
          Run Validation
        </Button>
      )}

      {/* Summary */}
      {validationRun && validationPassing && (
        <div className="flex items-center" style={{
          gap: "var(--space-2)", padding: "var(--space-3)",
          backgroundColor: "color-mix(in srgb, var(--chart-green) 8%, var(--card))",
          border: "1px solid color-mix(in srgb, var(--chart-green) 20%, var(--border))",
          borderRadius: "var(--radius-card)",
        }}>
          <CheckCircle2 style={{ width: 16, height: 16, color: "var(--chart-green)" }} />
          <span style={{ fontSize: "var(--text-xs)", fontFamily: FG, fontWeight: 500, color: "var(--chart-green)" }}>
            All checks passed. Mission is ready for submission.
          </span>
        </div>
      )}

      {validationRun && !validationPassing && (
        <div className="flex items-center" style={{
          gap: "var(--space-2)", padding: "var(--space-3)",
          backgroundColor: "color-mix(in srgb, var(--chart-red) 8%, var(--card))",
          border: "1px solid color-mix(in srgb, var(--chart-red) 20%, var(--border))",
          borderRadius: "var(--radius-card)",
        }}>
          <AlertOctagon style={{ width: 16, height: 16, color: "var(--chart-red)" }} />
          <span style={{ fontSize: "var(--text-xs)", fontFamily: FG, fontWeight: 500, color: "var(--chart-red)" }}>
            Validation failed. Resolve conflicts before submission.
          </span>
        </div>
      )}
    </>
  );
}

/* ================================================================== */
/*  ConnectionsTab                                                     */
/* ================================================================== */

function ConnectionsTab({
  linkedThreat, assignedAssetData, assignee, onOpenThreat,
}: {
  linkedThreat: Threat | undefined;
  assignedAssetData: typeof assets;
  assignee: string;
  onOpenThreat: () => void;
}) {
  return (
    <>
      {/* Linked Threat */}
      <SectionCard title="Linked Threat">
        {linkedThreat ? (
          <button
            onClick={onOpenThreat}
            style={{
              display: "flex", flexDirection: "column", gap: "var(--space-2)",
              padding: "var(--space-3)", backgroundColor: "var(--secondary)",
              borderRadius: "var(--radius)", border: "1px solid var(--border)",
              cursor: "pointer", width: "100%", textAlign: "left" as const,
            }}
          >
            <div className="flex items-center" style={{ gap: "var(--space-2)" }}>
              <AlertTriangle style={{ width: 12, height: 12, color: "var(--chart-red)" }} />
              <span style={{ fontSize: "var(--text-xs)", fontFamily: FG, fontWeight: 600, color: "var(--foreground)" }}>
                {linkedThreat.id} — {linkedThreat.classification}
              </span>
              <ExternalLink style={{ width: 10, height: 10, color: "var(--chart-indigo)", marginLeft: "auto" }} />
            </div>
            <div className="flex items-center" style={{ gap: "var(--space-3)" }}>
              <MetaItem icon={<Radio style={{ width: 10, height: 10 }} />} label={linkedThreat.lifecycle_state.replace(/_/g, " ")} />
              <MetaItem icon={<Zap style={{ width: 10, height: 10 }} />} label={`Severity ${linkedThreat.severity_score}`} />
              <MetaItem icon={<MapPin style={{ width: 10, height: 10 }} />} label={`${linkedThreat.current_position.lat.toFixed(3)}, ${linkedThreat.current_position.lng.toFixed(3)}`} />
            </div>
          </button>
        ) : (
          <span style={{ fontSize: "var(--text-xs)", color: "var(--muted-foreground)", fontFamily: FG }}>
            No linked threat found.
          </span>
        )}
      </SectionCard>

      {/* Assigned Assets */}
      <SectionCard title="Assigned Assets">
        {assignedAssetData.length > 0 ? (
          <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
            {assignedAssetData.map(a => (
              <div key={a.id} className="flex items-center" style={{
                gap: "var(--space-2)", padding: "var(--space-2)",
                backgroundColor: "var(--secondary)", borderRadius: "var(--radius)",
              }}>
                <Shield style={{ width: 12, height: 12, color: "var(--chart-indigo)" }} />
                <div className="flex flex-col flex-1" style={{ minWidth: 0 }}>
                  <span style={{ fontSize: "var(--text-xs)", fontFamily: FG, fontWeight: 500, color: "var(--foreground)" }}>
                    {a.name}
                  </span>
                  <span style={{ fontSize: "var(--text-2xs)", fontFamily: FG, color: "var(--muted-foreground)" }}>
                    {a.type} &middot; {a.id}
                  </span>
                </div>
                <span style={{
                  fontSize: "var(--text-2xs)", fontFamily: FG, fontWeight: 500,
                  color: a.readiness === "Ready" ? "var(--chart-green)" : "var(--chart-amber)",
                }}>
                  {a.readiness}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <span style={{ fontSize: "var(--text-xs)", color: "var(--muted-foreground)", fontFamily: FG }}>
            No assets assigned.
          </span>
        )}
      </SectionCard>

      {/* Assignee */}
      <SectionCard title="Assignee">
        <KVPair label="Operator">
          {assignee || "—"}
        </KVPair>
      </SectionCard>
    </>
  );
}

/* ================================================================== */
/*  ActionsFooter                                                      */
/* ================================================================== */

function ActionsFooter({
  mission, isDraft, isActive, isCompleted, isPendingApproval,
  isApprovedOrDispatched, isAbortable,
  validationRun, validationPassing, editMode,
  canAbort, canModify, canSubmit, canApprove, roleGateTooltip,
  onEdit, onSaveDraft, onValidate, onDiscardDraft,
  onSubmit, onApprove, onReject, onEscalate,
  onReassign, onCancelMission, onAbort, onMarkIncident,
  onOpenAAR, onAddRemarks, onArchive,
  onOpenFullMission, onCopyId, onFocusMap,
}: {
  mission: Mission;
  isDraft: boolean;
  isActive: boolean;
  isCompleted: boolean;
  isPendingApproval: boolean;
  isApprovedOrDispatched: boolean;
  isAbortable: boolean;
  validationRun: boolean;
  validationPassing: boolean;
  editMode: boolean;
  canAbort: boolean;
  canModify: boolean;
  canSubmit: boolean;
  canApprove: boolean;
  roleGateTooltip: (action: string) => string | undefined;
  onEdit: () => void;
  onSaveDraft: () => void;
  onValidate: () => void;
  onDiscardDraft: () => void;
  onSubmit: () => void;
  onApprove: () => void;
  onReject: () => void;
  onEscalate: () => void;
  onReassign: () => void;
  onCancelMission: () => void;
  onAbort: () => void;
  onMarkIncident: () => void;
  onOpenAAR: () => void;
  onAddRemarks: () => void;
  onArchive: () => void;
  onOpenFullMission: () => void;
  onCopyId: () => void;
  onFocusMap: () => void;
}) {
  const submitDisabled = !validationRun || !validationPassing;
  const ICO = { width: 12, height: 12 };

  return (
    <div
      className="shrink-0 flex flex-col"
      style={{
        borderTop: "1px solid var(--border)",
        backgroundColor: "var(--card)",
      }}
    >
      {/* ---- Global CTAs (always visible) ---- */}
      <div
        className="flex items-center"
        style={{
          padding: "var(--space-2) var(--space-4)",
          gap: "var(--space-2)",
          borderBottom: "1px solid var(--border)",
        }}
      >
        <Button variant="outline" size="sm" onClick={onFocusMap} title="Focus on map">
          <Crosshair style={ICO} /> Focus
        </Button>
        <Button variant="outline" size="sm" onClick={onOpenFullMission} title="Open full mission page">
          <ArrowUpRight style={ICO} /> Full Mission
        </Button>
        <Button variant="outline" size="sm" onClick={onCopyId} title="Copy Mission ID">
          <Copy style={ICO} /> Copy ID
        </Button>
      </div>

      {/* ---- State-gated CTAs ---- */}
      <div
        className="flex items-center"
        style={{
          padding: "var(--space-2) var(--space-4)",
          gap: "var(--space-2)",
          flexWrap: "wrap",
        }}
      >
        {/* ── Draft / Planned ── */}
        {isDraft && canModify && (
          <Button variant="outline" size="sm" onClick={onEdit} title="Modify in builder">
            <Edit style={ICO} /> Modify
          </Button>
        )}
        {isDraft && canModify && editMode && (
          <Button variant="outline" size="sm" onClick={onSaveDraft} title="Save draft">
            <Save style={ICO} /> Save Draft
          </Button>
        )}
        {isDraft && (
          <Button variant="outline" size="sm" onClick={onValidate} title="Run validation">
            <RefreshCw style={ICO} /> Validate
          </Button>
        )}
        {isDraft && canModify && (
          <Button variant="outline" size="sm" onClick={onDiscardDraft} title="Discard Draft">
            <Trash2 style={ICO} /> Discard
          </Button>
        )}

        {/* ── Ready for Approval (Submit) ── */}
        {isDraft && canSubmit && (
          <Button
            size="sm"
            onClick={onSubmit}
            disabled={submitDisabled}
            title={submitDisabled ? "Run validation first" : (roleGateTooltip("submit") || "Submit for approval")}
          >
            <Send style={ICO} /> Submit
          </Button>
        )}

        {/* ── Approval Pending (Authority view) ── */}
        {isPendingApproval && (
          <Button variant="outline" size="sm" onClick={onValidate} title="Run validation">
            <RefreshCw style={ICO} /> Validate
          </Button>
        )}
        {canApprove && isPendingApproval && (
          <Button size="sm" onClick={onApprove} title="Approve & dispatch">
            <Check style={ICO} /> Approve
          </Button>
        )}
        {!canApprove && isPendingApproval && (
          <Button size="sm" disabled title={roleGateTooltip("approve")}>
            <Check style={ICO} /> Approve
          </Button>
        )}
        {canApprove && isPendingApproval && (
          <Button variant="outline" size="sm" onClick={onReject} title="Reject mission">
            <XCircle style={ICO} /> Reject
          </Button>
        )}
        {canApprove && isPendingApproval && (
          <Button variant="outline" size="sm" onClick={onEscalate} title="Escalate / hold for higher authority">
            <AlertCircle style={ICO} /> Escalate
          </Button>
        )}

        {/* ── Approved / Dispatched ── */}
        {isApprovedOrDispatched && !isActive && (
          <>
            <Button variant="outline" size="sm" onClick={onReassign} title={roleGateTooltip("modify") || "Reassign operator"}>
              <UserCheck style={ICO} /> Reassign
            </Button>
            <Button variant="outline" size="sm" onClick={onCancelMission} title="Cancel Mission">
              <Ban style={ICO} /> Cancel
            </Button>
          </>
        )}

        {/* ── Active ── */}
        {isActive && (
          <>
            {canAbort && isAbortable && (
              <Button variant="outline" size="sm" onClick={onAbort} title="Abort Mission">
                <AlertOctagon style={ICO} /> Abort
              </Button>
            )}
            {!canAbort && isAbortable && (
              <Button variant="outline" size="sm" disabled title={roleGateTooltip("abort")}>
                <AlertOctagon style={ICO} /> Abort
              </Button>
            )}
            <Button variant="outline" size="sm" onClick={onMarkIncident} title="Flag incident / create note">
              <AlertTriangle style={ICO} /> Incident
            </Button>
          </>
        )}

        {/* ── Completed ── */}
        {isCompleted && (
          <>
            <Button variant="outline" size="sm" onClick={onOpenAAR} title="Open After-Action Report">
              <FileText style={ICO} /> AAR
            </Button>
            <Button variant="outline" size="sm" onClick={onAddRemarks} title="Add Command Remarks">
              <MessageSquare style={ICO} /> Remarks
            </Button>
            {canApprove && (
              <Button variant="outline" size="sm" onClick={onArchive} title="Archive mission (authority only)">
                <Archive style={ICO} /> Archive
              </Button>
            )}
          </>
        )}
      </div>
    </div>
  );
}

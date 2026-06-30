/**
 * IntelPanel — Intel Stream panel for the Atmos Hydra map.
 *
 * Replaces the Intel tab from the old AIStreamPanel.
 * Supports LIST view + in-panel DETAIL view with full intel object inspection.
 */

import React, { useState, useMemo, useEffect } from "react";
import {
  PanelShell,
  PanelFilterBar,
  SourceBadge,
  MetaItem,
  EmptyState,
  FocusMapButton,
  ConfirmationDialog,
  formatTimestamp,
} from "./panel-shared";
import {
  allIntelObjects,
  threats,
  missions,
  formatTimeOnly,
  type IntelObject,
} from "../../data/mock-data";
import { toast } from "sonner";
import {
  Radio,
  MapPin,
  AlertTriangle,
  Link2,
  Eye,
  FileText,
  Clock,
  Activity,
  ExternalLink,
  Crosshair,
  ChevronRight,
} from "lucide-react";

const FG = "'Figtree', sans-serif";

/* ================================================================== */
/*  Props                                                              */
/* ================================================================== */

export interface IntelPanelProps {
  onClose: () => void;
  filterIntelIds: string[] | null;
  onFocusMap: (id: string) => void;
  onOpenThreatInSentinel: (threatId: string) => void;
}

/* ================================================================== */
/*  Correlation helpers                                                */
/* ================================================================== */

function correlationLabel(status: string): string {
  switch (status) {
    case "AWAITING_CORRELATION":
      return "Awaiting correlation";
    case "ATTACHED_TO_THREAT":
      return "Correlated";
    case "REJECTED_LOW_CONFIDENCE":
      return "Invalid / Rejected";
    default:
      return status.replace(/_/g, " ");
  }
}

function correlationColor(status: string): string {
  switch (status) {
    case "AWAITING_CORRELATION":
      return "var(--chart-amber)";
    case "ATTACHED_TO_THREAT":
      return "var(--chart-green)";
    case "REJECTED_LOW_CONFIDENCE":
      return "var(--chart-red)";
    default:
      return "var(--muted-foreground)";
  }
}

/* ================================================================== */
/*  KVPair micro-component                                             */
/* ================================================================== */

function KVPair({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      <span
        style={{
          fontSize: "var(--text-2xs)",
          color: "var(--muted-foreground)",
          fontFamily: FG,
        }}
      >
        {label}
      </span>
      <span
        style={{
          fontSize: "var(--text-sm)",
          fontWeight: 500,
          color: "var(--foreground)",
          fontFamily: FG,
        }}
      >
        {children}
      </span>
    </div>
  );
}

/* ================================================================== */
/*  Section Card wrapper                                               */
/* ================================================================== */

function SectionCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div
      style={{
        backgroundColor: "var(--card)",
        border: "1px solid var(--border)",
        borderRadius: "var(--radius-card)",
        padding: "var(--space-4)",
        boxShadow: "var(--elevation-xs)",
      }}
    >
      <div
        style={{
          fontSize: "var(--text-xs)",
          fontWeight: 600,
          color: "var(--foreground)",
          fontFamily: FG,
          marginBottom: "var(--space-3)",
          textTransform: "uppercase" as const,
          letterSpacing: "0.04em",
        }}
      >
        {title}
      </div>
      {children}
    </div>
  );
}

/* ================================================================== */
/*  Inline action button                                               */
/* ================================================================== */

const actionBtnStyle: React.CSSProperties = {
  height: 34,
  padding: "0 var(--space-3)",
  borderRadius: "var(--radius)",
  border: "1px solid var(--border)",
  backgroundColor: "var(--card)",
  fontSize: "var(--text-xs)",
  fontFamily: FG,
  fontWeight: 500,
  cursor: "pointer",
  color: "var(--card-foreground)",
  display: "inline-flex",
  alignItems: "center",
  gap: "var(--space-2)",
  flex: 1,
  justifyContent: "center",
};

/* ================================================================== */
/*  MAIN COMPONENT                                                     */
/* ================================================================== */

export function IntelPanel({
  onClose,
  filterIntelIds,
  onFocusMap,
  onOpenThreatInSentinel,
}: IntelPanelProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [showInvalidDialog, setShowInvalidDialog] = useState(false);

  /* Auto-select when filterIntelIds has exactly 1 item */
  useEffect(() => {
    if (filterIntelIds && filterIntelIds.length === 1) {
      setSelectedId(filterIntelIds[0]);
    }
  }, [filterIntelIds]);

  /* ---------------------------------------------------------------- */
  /*  Filtered + searched items                                        */
  /* ---------------------------------------------------------------- */
  const filteredItems = useMemo(() => {
    let items = allIntelObjects;

    // Pre-filter by IDs if provided
    if (filterIntelIds && filterIntelIds.length > 0) {
      const idSet = new Set(filterIntelIds);
      items = items.filter((i) => idSet.has(i.id));
    }

    // Filter by correlation status chip
    if (filter === "Awaiting") {
      items = items.filter((i) => i.correlation_status === "AWAITING_CORRELATION");
    } else if (filter === "Correlated") {
      items = items.filter((i) => i.correlation_status === "ATTACHED_TO_THREAT");
    } else if (filter === "Invalid") {
      items = items.filter((i) => i.correlation_status === "REJECTED_LOW_CONFIDENCE");
    }

    // Search by intel_id, source_type, or description
    if (search.trim()) {
      const q = search.toLowerCase();
      items = items.filter(
        (i) =>
          i.intel_id.toLowerCase().includes(q) ||
          i.source_type.toLowerCase().includes(q) ||
          i.description.toLowerCase().includes(q)
      );
    }

    return items;
  }, [filter, search, filterIntelIds]);

  /* ================================================================ */
  /*  DETAIL VIEW                                                      */
  /* ================================================================ */
  if (selectedId) {
    const intel = allIntelObjects.find((i) => i.id === selectedId);

    if (!intel) {
      return (
        <PanelShell
          title="Intel not found"
          onClose={onClose}
          onBack={() => setSelectedId(null)}
          backLabel="Back to list"
        >
          <EmptyState text="Intel object not found." />
        </PanelShell>
      );
    }

    const linkedThreat = intel.linked_threat_id
      ? threats.find((t) => t.id === intel.linked_threat_id)
      : null;

    return (
      <PanelShell
        title={intel.intel_id}
        subtitle={`${intel.source_type.replace(/_/g, " ")} observation`}
        onClose={onClose}
        onBack={() => setSelectedId(null)}
        backLabel="Back to list"
      >
        <div
          className="flex flex-col"
          style={{ gap: "var(--space-3)", padding: "var(--space-4)" }}
        >
          {/* 1. Intel Identity */}
          <SectionCard title="Intel Identity">
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "var(--space-4)",
              }}
            >
              <KVPair label="Intel ID">{intel.intel_id}</KVPair>
              <KVPair label="Source Type">
                <SourceBadge type={intel.source_type} />
              </KVPair>
              <KVPair label="Classification">
                {intel.classification.replace(/_/g, " ")}
              </KVPair>
              <KVPair label="Source Confidence">
                <span
                  style={{
                    color:
                      intel.source_confidence >= 80
                        ? "var(--chart-green)"
                        : intel.source_confidence >= 50
                        ? "var(--chart-amber)"
                        : "var(--chart-red)",
                  }}
                >
                  {intel.source_confidence}%
                </span>
              </KVPair>
              <KVPair label="Observed At">
                {new Date(intel.observation_timestamp).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
                  + " · "
                  + new Date(intel.observation_timestamp).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}
              </KVPair>
              <KVPair label="Operator">{intel.sourceOperator}</KVPair>
            </div>
            <div style={{ marginTop: "var(--space-3)" }}>
              <KVPair label="Description">{intel.description}</KVPair>
            </div>
          </SectionCard>

          {/* 2. Position & Kinematics */}
          <SectionCard title="Position & Kinematics">
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "var(--space-4)",
              }}
            >
              <KVPair label="Position">
                {intel.location_coordinates.lat.toFixed(3)}&deg;N,{" "}
                {intel.location_coordinates.lng.toFixed(3)}&deg;E
              </KVPair>
              <KVPair label="Altitude">
                {intel.location_coordinates.alt}m
              </KVPair>
              <KVPair label="Heading">
                {intel.heading !== null ? `${intel.heading}\u00B0` : "\u2014"}
              </KVPair>
              <KVPair label="Speed">
                {intel.speed !== null ? `${intel.speed} m/s` : "\u2014"}
              </KVPair>
            </div>
          </SectionCard>

          {/* 3. Correlation */}
          <SectionCard title="Correlation">
            <div
              className="flex flex-col"
              style={{ gap: "var(--space-3)" }}
            >
              <KVPair label="Correlation Status">
                <span style={{ color: correlationColor(intel.correlation_status) }}>
                  {correlationLabel(intel.correlation_status)}
                </span>
              </KVPair>

              {linkedThreat && (
                <>
                  <KVPair label="Linked Threat">
                    <button
                      onClick={() => onOpenThreatInSentinel(linkedThreat.id)}
                      className="flex items-center"
                      style={{
                        gap: "var(--space-1)",
                        color: "var(--chart-indigo)",
                        background: "none",
                        border: "none",
                        cursor: "pointer",
                        padding: 0,
                        fontFamily: FG,
                        fontSize: "var(--text-sm)",
                        fontWeight: 500,
                      }}
                    >
                      {linkedThreat.threat_id}
                      <ExternalLink style={{ width: 12, height: 12 }} />
                    </button>
                  </KVPair>

                  {/* Entity link card */}
                  <button
                    onClick={() => onOpenThreatInSentinel(linkedThreat.id)}
                    className="flex items-center"
                    style={{
                      width: "100%",
                      gap: "var(--space-2)",
                      padding: "var(--space-3)",
                      borderRadius: "var(--radius)",
                      border: "1px solid var(--border)",
                      backgroundColor: "color-mix(in srgb, var(--chart-indigo) 5%, var(--card))",
                      cursor: "pointer",
                      fontFamily: FG,
                      fontSize: "var(--text-xs)",
                      fontWeight: 500,
                      color: "var(--chart-indigo)",
                      justifyContent: "center",
                    }}
                  >
                    Open Threat {linkedThreat.threat_id} in Intel AI
                    <ExternalLink style={{ width: 12, height: 12 }} />
                  </button>
                </>
              )}

              {!linkedThreat && intel.correlation_status !== "ATTACHED_TO_THREAT" && (
                <KVPair label="Linked Threat">
                  <span style={{ color: "var(--muted-foreground)" }}>{"\u2014"} None</span>
                </KVPair>
              )}
            </div>
          </SectionCard>

          {/* 4. Media */}
          <SectionCard title="Media">
            <div className="flex items-center" style={{ gap: "var(--space-4)" }}>
              <div className="flex items-center" style={{ gap: "var(--space-2)" }}>
                <Eye style={{ width: 14, height: 14, color: "var(--muted-foreground)" }} />
                <span
                  style={{
                    fontSize: "var(--text-xs)",
                    fontFamily: FG,
                    color: "var(--foreground)",
                  }}
                >
                  {intel.attached_media.images} images
                </span>
              </div>
              <div className="flex items-center" style={{ gap: "var(--space-2)" }}>
                <Activity style={{ width: 14, height: 14, color: "var(--muted-foreground)" }} />
                <span
                  style={{
                    fontSize: "var(--text-xs)",
                    fontFamily: FG,
                    color: "var(--foreground)",
                  }}
                >
                  {intel.attached_media.video} video
                </span>
              </div>
              <div className="flex items-center" style={{ gap: "var(--space-2)" }}>
                <Radio style={{ width: 14, height: 14, color: "var(--muted-foreground)" }} />
                <span
                  style={{
                    fontSize: "var(--text-xs)",
                    fontFamily: FG,
                    color: "var(--foreground)",
                  }}
                >
                  {intel.attached_media.audio} audio
                </span>
              </div>
            </div>

            {/* Placeholder thumbnails */}
            {(intel.attached_media.images > 0 ||
              intel.attached_media.video > 0) && (
              <div
                className="flex items-center"
                style={{
                  gap: "var(--space-2)",
                  marginTop: "var(--space-3)",
                  flexWrap: "wrap",
                }}
              >
                {Array.from({ length: Math.min(intel.attached_media.images + intel.attached_media.video, 4) }).map(
                  (_, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-center"
                      style={{
                        width: 56,
                        height: 42,
                        borderRadius: "var(--radius)",
                        border: "1px solid var(--border)",
                        backgroundColor: "var(--secondary)",
                      }}
                    >
                      <FileText
                        style={{
                          width: 16,
                          height: 16,
                          color: "var(--muted-foreground)",
                        }}
                      />
                    </div>
                  )
                )}
              </div>
            )}
          </SectionCard>

          {/* 5. Actions */}
          <div
            style={{
              padding: "var(--space-3) 0",
              borderTop: "1px solid var(--border)",
              marginTop: "var(--space-1)",
            }}
          >
            <div className="flex items-center" style={{ gap: "var(--space-2)" }}>
              <button
                onClick={() => onFocusMap(intel.id)}
                style={actionBtnStyle}
              >
                <Crosshair style={{ width: 13, height: 13 }} />
                Focus on Map
              </button>

              {intel.correlation_status === "AWAITING_CORRELATION" && (
                <button
                  onClick={() => {
                    toast.success("Link to Threat requested", {
                      description: `Intel ${intel.intel_id} queued for correlation.`,
                    });
                  }}
                  style={{
                    ...actionBtnStyle,
                    color: "var(--chart-indigo)",
                    borderColor: "var(--chart-indigo)",
                  }}
                >
                  <Link2 style={{ width: 13, height: 13 }} />
                  Link to Threat
                </button>
              )}

              <button
                onClick={() => setShowInvalidDialog(true)}
                style={{
                  ...actionBtnStyle,
                  color: "var(--chart-red)",
                  borderColor: "var(--chart-red)",
                }}
              >
                <AlertTriangle style={{ width: 13, height: 13 }} />
                Mark Invalid
              </button>
            </div>
          </div>

          {/* Mark Invalid confirmation dialog */}
          {showInvalidDialog && (
            <ConfirmationDialog
              title="Mark Intel as Invalid"
              description={`This will mark ${intel.intel_id} as rejected / low confidence. This action requires a reason.`}
              reasonRequired
              confirmLabel="Mark Invalid"
              confirmDestructive
              onConfirm={(reason) => {
                setShowInvalidDialog(false);
                toast.success("Intel marked invalid", {
                  description: `${intel.intel_id}: ${reason}`,
                });
              }}
              onCancel={() => setShowInvalidDialog(false)}
            />
          )}
        </div>
      </PanelShell>
    );
  }

  /* ================================================================ */
  /*  LIST VIEW                                                        */
  /* ================================================================ */
  return (
    <PanelShell
      title="Intel Stream"
      subtitle="Live observations (raw inputs)"
      liveIndicator
      onClose={onClose}
    >
      <PanelFilterBar
        chips={["All", "Awaiting", "Correlated", "Invalid"]}
        activeChip={filter}
        onChipChange={setFilter}
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search intel ID, source, description..."
      />

      {/* Filtered-to info bar */}
      {filterIntelIds && filterIntelIds.length > 0 && (
        <div
          className="flex items-center"
          style={{
            padding: "var(--space-2) var(--space-4)",
            gap: "var(--space-2)",
            backgroundColor: "color-mix(in srgb, var(--chart-indigo) 6%, var(--card))",
            borderBottom: "1px solid var(--border)",
          }}
        >
          <Eye style={{ width: 12, height: 12, color: "var(--chart-indigo)" }} />
          <span
            style={{
              fontSize: "var(--text-2xs)",
              fontFamily: FG,
              fontWeight: 500,
              color: "var(--chart-indigo)",
            }}
          >
            Filtered to {filterIntelIds.length} item{filterIntelIds.length !== 1 ? "s" : ""}
          </span>
        </div>
      )}

      {/* Card list */}
      <div
        className="flex flex-col"
        style={{ padding: "var(--space-3) var(--space-4)", gap: "var(--space-2)" }}
      >
        {filteredItems.length === 0 && <EmptyState text="No intel objects match the current filter." />}

        {filteredItems.map((intel) => (
          <IntelCard
            key={intel.id}
            intel={intel}
            onSelect={() => setSelectedId(intel.id)}
            onFocusMap={() => onFocusMap(intel.id)}
            onOpenThreat={
              intel.linked_threat_id
                ? () => onOpenThreatInSentinel(intel.linked_threat_id!)
                : undefined
            }
          />
        ))}
      </div>
    </PanelShell>
  );
}

/* ================================================================== */
/*  IntelCard — list item                                              */
/* ================================================================== */

function IntelCard({
  intel,
  onSelect,
  onFocusMap,
  onOpenThreat,
}: {
  intel: IntelObject;
  onSelect: () => void;
  onFocusMap: () => void;
  onOpenThreat?: () => void;
}) {
  const linkedThreat = intel.linked_threat_id
    ? threats.find((t) => t.id === intel.linked_threat_id)
    : null;

  const corrColor = correlationColor(intel.correlation_status);

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onSelect}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onSelect(); } }}
      className="flex items-center"
      style={{
        width: "100%",
        textAlign: "left",
        padding: "var(--space-3)",
        borderRadius: "var(--radius-card)",
        border: "1px solid var(--border)",
        borderLeft: `3px solid ${corrColor}`,
        backgroundColor: "var(--card)",
        cursor: "pointer",
        gap: "var(--space-3)",
        transition: "border-color 100ms ease, box-shadow 100ms ease",
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLElement).style.boxShadow = "var(--elevation-card)";
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLElement).style.boxShadow = "none";
      }}
    >
      {/* Left: icon */}
      <Radio style={{ width: 16, height: 16, color: corrColor, flexShrink: 0 }} />

      {/* Middle: two rows */}
      <div className="flex flex-col flex-1" style={{ minWidth: 0, gap: 4 }}>
        {/* Row 1: ID + source badge */}
        <div className="flex items-center" style={{ gap: "var(--space-2)" }}>
          <span style={{ fontSize: "var(--text-xs)", fontWeight: 600, color: "var(--foreground)", fontFamily: FG }}>
            {intel.intel_id}
          </span>
          <SourceBadge type={intel.source_type} />
          {intel.correlation_status === "ATTACHED_TO_THREAT" && linkedThreat ? (
            <span
              role="link"
              onClick={(e) => { e.stopPropagation(); onOpenThreat?.(); }}
              style={{
                fontSize: "var(--text-2xs)", fontFamily: FG, fontWeight: 500,
                color: "var(--chart-indigo)", cursor: "pointer",
                textDecoration: "underline", textUnderlineOffset: 2,
              }}
            >
              → {linkedThreat.threat_id}
            </span>
          ) : (
            <span style={{
              fontSize: 12, fontFamily: FG, fontWeight: 500,
              padding: "0px 4px", borderRadius: "var(--radius)",
              color: corrColor,
              backgroundColor: `color-mix(in srgb, ${corrColor} 8%, transparent)`,
              border: `1px solid color-mix(in srgb, ${corrColor} 20%, transparent)`,
            }}>
              {correlationLabel(intel.correlation_status)}
            </span>
          )}
        </div>
        {/* Row 2: compact meta */}
        <span style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", fontFamily: FG }}>
          {intel.location_coordinates.lat.toFixed(3)}°N, {intel.location_coordinates.lng.toFixed(3)}°E
          {" · "}{intel.location_coordinates.alt}m
          {" · "}{intel.source_confidence}%
          {" · "}{formatTimeOnly(intel.observation_timestamp)}
        </span>
      </div>

      {/* Right: chevron */}
      <ChevronRight style={{ width: 14, height: 14, color: "var(--muted-foreground)", flexShrink: 0 }} />
    </div>
  );
}

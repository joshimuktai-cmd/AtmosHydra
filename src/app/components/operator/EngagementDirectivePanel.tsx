/**
 * EngagementDirectivePanel — what a CUAS_OPERATOR sees.
 *
 * Pinned to a single C-UAS asset. Shows only directives routed to that
 * asset. Task lifecycle: Dispatched → Upcoming → Active → AARPending →
 * Completed (AAR itself is submitted from the Tasks table, not here).
 */

import React, { useEffect, useState } from "react";
import {
  X, Shield, Clock, Crosshair, CheckCircle2, Activity, AlertTriangle,
  ChevronRight, Plane, Ban,
} from "lucide-react";
import {
  getDirectives, subscribeDirectives, updateDirective,
  type EngagementDirective, type DirectiveState,
} from "../../data/engagement";
import { useOperator } from "./OperatorContext";
import { cuasInventory, tracks } from "../../data/edge-atmos-pilot";

const FG = "'Figtree', sans-serif";

const STATE_COLOR: Record<DirectiveState, string> = {
  Draft:       "#64748b",
  Dispatched:  "#6366f1",
  Upcoming:    "#6366f1",
  Active:      "#10b981",
  Rejected:    "#dc2626",
  Aborted:     "#dc2626",
  AARPending:  "#eab308",
  Completed:   "#10b981",
};

export function EngagementDirectivePanel({ onClose }: { onClose: () => void }) {
  const { identity } = useOperator();

  // Subscribe to directive store
  const [, force] = useState(0);
  useEffect(() => subscribeDirectives(() => force((v) => v + 1)), []);

  const myCuasId = identity.assignedCuasId;
  const myCuas = cuasInventory.find((c) => c.id === myCuasId);
  const all = getDirectives();
  const mine = myCuasId
    ? all.filter((d) => d.assignedCuasId === myCuasId)
    : all;

  return (
    <div style={{
      width: 360, height: "100%",
      backgroundColor: "var(--card)",
      display: "flex", flexDirection: "column",
      fontFamily: FG, color: "var(--foreground)",
    }}>
      <div style={{
        padding: "16px 16px",
        borderBottom: "1px solid var(--border)",
        display: "flex", alignItems: "center", gap: 8,
      }}>
        <Shield size={16} color="#dc2626" />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 14, fontWeight: 700 }}>Engagement Directives</div>
          <div style={{ fontSize: 12, color: "var(--muted-foreground)", marginTop: 0 }}>
            {myCuas ? `Routed to ${myCuas.name}` : "All directives (no operator pinned)"}
          </div>
        </div>
        <button onClick={onClose} style={{
          width: 28, height: 28, border: "none", backgroundColor: "transparent",
          display: "flex", alignItems: "center", justifyContent: "center",
          cursor: "pointer", color: "var(--muted-foreground)",
        }}>
          <X size={14} />
        </button>
      </div>

      <div style={{ flex: 1, overflow: "auto" }}>
        {mine.length === 0 ? (
          <div style={{
            padding: 40, textAlign: "center",
            color: "var(--muted-foreground)", fontSize: 12,
          }}>
            No directives routed to this asset.
          </div>
        ) : mine.map((d) => <DirectiveCard key={d.id} d={d} />)}
      </div>
    </div>
  );
}

function DirectiveCard({ d }: { d: EngagementDirective }) {
  const stateColor = STATE_COLOR[d.state];
  const track = tracks.find((t) => t.id === d.threatTrackId);
  const isHot = d.weaponMode === "Weapon Free";

  function transition(next: DirectiveState, outcome?: EngagementDirective["outcome"]) {
    const patch: Partial<EngagementDirective> = { state: next };
    if (next === "Upcoming") patch.ackAtMs = Date.now();
    if (next === "Active")   patch.engagedAtMs = Date.now();
    if (next === "AARPending" || next === "Aborted" || next === "Rejected" || next === "Completed") {
      patch.completedAtMs = Date.now();
      if (next === "Aborted")  patch.outcome = outcome ?? "Aborted";
      else if (next === "AARPending" || next === "Completed") patch.outcome = outcome ?? "Neutralised";
    }
    updateDirective(d.id, patch);
  }

  const actions: Array<{ label: string; to: DirectiveState; primary?: boolean; danger?: boolean; outcome?: EngagementDirective["outcome"] }> = [];
  if (d.state === "Dispatched") {
    actions.push({ label: "Accept task", to: "Upcoming", primary: true });
    actions.push({ label: "Reject",      to: "Rejected", danger: true });
  } else if (d.state === "Upcoming") {
    actions.push({ label: "Start Task", to: "Active", primary: true });
    actions.push({ label: "Abort", to: "Aborted", danger: true });
  } else if (d.state === "Active") {
    actions.push({ label: "End Task", to: "AARPending", primary: true, outcome: "Neutralised" });
    actions.push({ label: "Abort",   to: "Aborted",  danger: true });
  }
  // AARPending / Completed / Aborted / Rejected → terminal: Review only (no AAR).
  // AAR is submitted from the Tasks table, never on the map.

  return (
    <div style={{
      padding: "16px 16px",
      borderBottom: "1px solid var(--border)",
      display: "flex", flexDirection: "column", gap: 12,
      backgroundColor: d.state === "Dispatched" ? `${stateColor}06` : "var(--card)",
    }}>
      {/* State + ID */}
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
        <span style={{
          padding: "4px 8px", borderRadius: 3,
          fontSize: 12, fontWeight: 800, letterSpacing: 0.4,
          backgroundColor: stateColor, color: "#fff",
          textTransform: "uppercase", fontFamily: FG,
          display: "inline-flex", alignItems: "center", gap: 4,
        }}>
          {d.state === "Dispatched" && <AlertTriangle size={10} />}
          {d.state === "Active" && <Crosshair size={10} />}
          {d.state === "Completed" && <CheckCircle2 size={10} />}
          {d.state}
        </span>
        <span style={{ fontSize: 12, fontWeight: 700 }}>{d.id}</span>
        <span style={{
          marginLeft: "auto",
          padding: "4px 8px", borderRadius: 3,
          fontSize: 12, fontWeight: 700,
          backgroundColor: isHot ? "#dc262610" : "#10b98110",
          color: isHot ? "#dc2626" : "#10b981",
          border: `1px solid ${isHot ? "#dc262640" : "#10b98140"}`,
          textTransform: "uppercase", letterSpacing: 0.3,
        }}>
          {d.weaponMode}
        </span>
      </div>

      {/* Threat snapshot */}
      <div style={{
        padding: "12px 12px",
        backgroundColor: "var(--secondary)",
        border: "1px solid var(--border)",
        borderRadius: 4,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
          <Plane size={11} color="#dc2626" />
          <strong style={{ fontSize: 12, fontWeight: 700, color: "var(--foreground)" }}>
            {d.snapshot.threatUasType}
          </strong>
          <span style={{ fontSize: 12, color: "var(--muted-foreground)" }}>
            · track {d.threatTrackId}
          </span>
        </div>
        <div style={{
          display: "grid", gridTemplateColumns: "1fr 1fr 1fr",
          gap: 8, fontSize: 12, fontFamily: FG,
        }}>
          <Metric label="Distance" value={`${d.snapshot.distanceKm.toFixed(1)} km`} />
          <Metric label="Bearing"  value={`${d.snapshot.bearingDeg}°`} />
          <Metric label="Altitude" value={`${d.snapshot.threatAltM} m`} />
          <Metric label="Heading"  value={`${d.snapshot.threatHeadingDeg}°`} />
          <Metric label="Speed"    value={`${d.snapshot.threatSpeedKmh} km/h`} />
          <Metric label="Target"   value={d.snapshot.targetName} />
        </div>
      </div>

      {/* Method line */}
      <div style={{
        display: "flex", alignItems: "center", gap: 8,
        fontSize: 12, color: "var(--foreground)",
      }}>
        <Shield size={11} color="#3b82f6" />
        <span style={{ fontWeight: 600 }}>Method:</span>
        <span style={{ fontWeight: 700 }}>{d.method}</span>
      </div>

      {/* Status timeline */}
      {(d.ackAtMs || d.engagedAtMs || d.completedAtMs) && (
        <div style={{
          display: "flex", flexDirection: "column", gap: 4,
          padding: "8px 12px",
          backgroundColor: "var(--card)",
          border: "1px solid var(--border)",
          borderRadius: 4,
          fontSize: 12, color: "var(--muted-foreground)",
        }}>
          <Timestamp label="Dispatched"   ms={d.createdAtMs} />
          {d.ackAtMs       && <Timestamp label="Acknowledged" ms={d.ackAtMs} />}
          {d.engagedAtMs   && <Timestamp label="Engagement begins" ms={d.engagedAtMs} />}
          {d.completedAtMs && <Timestamp label={d.state === "Aborted" ? "Aborted" : `Complete · ${d.outcome ?? "—"}`} ms={d.completedAtMs} />}
        </div>
      )}

      {/* Actions — always a Review button; primary action is state-driven. */}
      <div style={{ display: "flex", gap: 8 }}>
        <button
          onClick={() => {/* Review — opens detail, no state change */}}
          style={{
            flex: 1,
            padding: "8px 12px",
            borderRadius: 4,
            border: "1px solid var(--border)",
            backgroundColor: "var(--secondary)",
            color: "var(--foreground)",
            fontFamily: FG, fontSize: 12, fontWeight: 700,
            cursor: "pointer",
            display: "flex", alignItems: "center", justifyContent: "center", gap: 4,
          }}>
          Review
        </button>
        {actions.map((a, i) => (
            <button key={i}
              onClick={() => transition(a.to, a.outcome)}
              style={{
                flex: a.primary ? 2 : 1,
                padding: "8px 12px",
                borderRadius: 4,
                border: a.danger ? "1px solid #dc2626" : "none",
                backgroundColor: a.primary ? stateColor : a.danger ? "var(--card)" : "var(--secondary)",
                color: a.primary ? "#fff" : a.danger ? "#dc2626" : "var(--foreground)",
                fontFamily: FG, fontSize: 12, fontWeight: 700,
                cursor: "pointer",
                display: "flex", alignItems: "center", justifyContent: "center", gap: 4,
              }}>
              {a.danger && <Ban size={11} />}
              {a.primary && a.to === "Active" && <Crosshair size={11} />}
              {a.primary && a.to === "Upcoming" && <CheckCircle2 size={11} />}
              {a.label}
            </button>
          ))}
      </div>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ minWidth: 0 }}>
      <div style={{ fontSize: 12, fontWeight: 700, color: "var(--muted-foreground)",
        textTransform: "uppercase", letterSpacing: 0.3 }}>{label}</div>
      <div style={{ fontSize: 12, fontWeight: 600, color: "var(--foreground)",
        fontVariantNumeric: "tabular-nums",
        overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
      }}>{value}</div>
    </div>
  );
}

function Timestamp({ label, ms }: { label: string; ms: number }) {
  const d = new Date(ms);
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  const ss = String(d.getSeconds()).padStart(2, "0");
  return (
    <div style={{ display: "flex", justifyContent: "space-between" }}>
      <span>{label}</span>
      <span style={{ fontVariantNumeric: "tabular-nums", fontWeight: 600 }}>
        {hh}:{mm}:{ss}
      </span>
    </div>
  );
}

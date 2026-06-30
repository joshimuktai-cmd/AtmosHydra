/**
 * ThreatEvaluationPanel — priority-sorted threat list for the C-UAS loop.
 *
 * For each Foe / Unknown track:
 *   • Find nearest Vulnerable Point or Vulnerable Area
 *   • Compute closing speed (heading · target bearing)
 *   • Compute Time on Target (TOT) at closing speed
 *   • Score: payload · speed · proximity · closing · confidence · VP criticality
 *   • Map to Critical / High / Medium / Low band
 *
 * The list is the operator's primary triage surface and feeds the
 * Weapon Assignment / Engagement screens.
 */

import React, { useMemo } from "react";
import {
  AlertTriangle, Crosshair, Clock, MapPin, X, Activity, ChevronRight, Plane,
} from "lucide-react";
import {
  tracks, vulnerablePoints, vulnerableAreas,
  CLASS_COLOR, CRIT_COLOR,
  type UASTrack, type VulnerablePoint, type VulnerableArea, type VPCriticality,
  type EngagementPhase,
} from "../../data/edge-atmos-pilot";
import { useScenario } from "./ScenarioContext";
import { buildScenarioTracks } from "../../data/scenarios";

const FG = "'Figtree', sans-serif";

type ThreatBand = "Critical" | "High" | "Medium" | "Low";
const BAND_COLOR: Record<ThreatBand, string> = {
  Critical: "#dc2626",
  High:     "#f97316",
  Medium:   "#f59e0b",
  Low:      "#64748b",
};

interface ThreatRow {
  track: UASTrack;
  target: VulnerablePoint | { id: string; name: string; lat: number; lng: number; criticality: VPCriticality; isArea: true };
  targetKind: "VP" | "VA";
  distanceKm: number;
  closingSpeedKmh: number;
  totSec: number;             // time on target in seconds
  score: number;              // 0..100
  band: ThreatBand;
}

/* ───── helpers ───── */
function haversineKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const la1 = (a.lat * Math.PI) / 180;
  const la2 = (b.lat * Math.PI) / 180;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(la1) * Math.cos(la2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

function bearingDeg(from: { lat: number; lng: number }, to: { lat: number; lng: number }): number {
  const φ1 = (from.lat * Math.PI) / 180;
  const φ2 = (to.lat   * Math.PI) / 180;
  const Δλ = ((to.lng - from.lng) * Math.PI) / 180;
  const y = Math.sin(Δλ) * Math.cos(φ2);
  const x = Math.cos(φ1) * Math.sin(φ2) - Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ);
  return (((Math.atan2(y, x) * 180) / Math.PI) + 360) % 360;
}

function vaCentroid(va: VulnerableArea): { lat: number; lng: number } {
  const lat = va.polygon.reduce((s, p) => s + p.lat, 0) / va.polygon.length;
  const lng = va.polygon.reduce((s, p) => s + p.lng, 0) / va.polygon.length;
  return { lat, lng };
}

function critWeight(c: VPCriticality): number {
  return c === "Critical" ? 1 : c === "High" ? 0.75 : 0.5;
}

function scoreToBand(score: number): ThreatBand {
  if (score >= 70) return "Critical";
  if (score >= 50) return "High";
  if (score >= 30) return "Medium";
  return "Low";
}

function fmtTOT(sec: number): string {
  if (!isFinite(sec) || sec <= 0) return "—";
  if (sec < 60) return `${Math.round(sec)}s`;
  const m = Math.floor(sec / 60);
  const s = Math.round(sec % 60);
  if (m < 60) return `${m}m ${s.toString().padStart(2, "0")}s`;
  return `${Math.floor(m / 60)}h ${(m % 60).toString().padStart(2, "0")}m`;
}

/* ───── scoring ───── */
export function evaluateThreats(source?: UASTrack[]): ThreatRow[] {
  const targets: Array<VulnerablePoint | { id: string; name: string; lat: number; lng: number; criticality: VPCriticality; isArea: true }> = [
    ...vulnerablePoints,
    ...vulnerableAreas.map((va) => ({
      id: va.id, name: va.name, criticality: va.criticality, ...vaCentroid(va), isArea: true as const,
    })),
  ];

  const pool = source ?? tracks;
  const threats = pool.filter((t) => t.classification === "Foe" || t.classification === "Unknown");

  const rows = threats.map<ThreatRow>((track) => {
    // Find nearest target
    let best = targets[0];
    let bestDist = Infinity;
    for (const tg of targets) {
      const d = haversineKm({ lat: track.lat, lng: track.lng }, { lat: tg.lat, lng: tg.lng });
      if (d < bestDist) { bestDist = d; best = tg; }
    }

    const bear = bearingDeg({ lat: track.lat, lng: track.lng }, { lat: best.lat, lng: best.lng });
    const deltaDeg = Math.min(360 - Math.abs(track.headingDeg - bear), Math.abs(track.headingDeg - bear));
    const closingKmh = Math.max(0, track.speedKmh * Math.cos((deltaDeg * Math.PI) / 180));
    const totSec = closingKmh > 1 ? (bestDist / closingKmh) * 3600 : Infinity;

    // Sub-scores 0..1
    const sizeN     = Math.min(1, (track.payloadKg ?? 50) / 400);
    const speedN    = Math.min(1, Math.max(0, (track.speedKmh - 50) / 150));
    const proxN     = 1 - Math.min(1, bestDist / 50);
    const closingN  = Math.min(1, closingKmh / 200);
    const confN     = track.confidence;
    const critN     = critWeight(best.criticality);

    // Weighted (sums to ~1 for max possible)
    const score =
      (sizeN     * 0.10 +
       speedN    * 0.15 +
       proxN     * 0.25 +
       closingN  * 0.20 +
       confN     * 0.15 +
       critN     * 0.15) * 100;

    return {
      track, target: best,
      targetKind: "isArea" in best && best.isArea ? "VA" : "VP",
      distanceKm: bestDist,
      closingSpeedKmh: closingKmh,
      totSec,
      score: Math.round(score),
      band: scoreToBand(score),
    };
  });

  // sort by score desc (Critical first)
  return rows.sort((a, b) => b.score - a.score);
}

/* ===================================================================
   PANEL
   =================================================================== */
export function ThreatEvaluationPanel({
  onClose, onEngage, onTrack,
}: {
  onClose: () => void;
  onEngage?: (trackId: string) => void;
  onTrack?: (trackId: string) => void;
}) {
  const scenario = useScenario();
  // Threats = seeded foes + (when a scenario is active) scenario drones at the
  // current step. So as the operator steps Detected → Classified → … the
  // panel updates with the same tracks they see on the map.
  const merged = useMemo<UASTrack[]>(() => {
    const scenarioTracks = scenario.active && scenario.step !== "Idle"
      ? buildScenarioTracks(scenario.active, scenario.step as EngagementPhase)
      : [];
    return [...tracks, ...scenarioTracks];
  }, [scenario.active, scenario.step]);

  const rows = useMemo(() => evaluateThreats(merged), [merged]);
  const counts = useMemo(() => ({
    Critical: rows.filter((r) => r.band === "Critical").length,
    High:     rows.filter((r) => r.band === "High").length,
    Medium:   rows.filter((r) => r.band === "Medium").length,
    Low:      rows.filter((r) => r.band === "Low").length,
  }), [rows]);

  return (
    <div style={{
      width: 360, height: "100%",
      backgroundColor: "var(--secondary)",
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
        <div style={{
          width: 32, height: 32, borderRadius: 6,
          backgroundColor: "#dc262610",
          border: "1px solid #dc262640",
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <AlertTriangle size={15} color="#dc2626" />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: "var(--foreground)" }}>
            Threat Evaluation
          </div>
          <div style={{ fontSize: 12, color: "var(--muted-foreground)", marginTop: 4 }}>
            {rows.length} active
            {counts.Critical > 0 ? ` · ${counts.Critical} critical` : ""}
            {counts.High > 0 ? ` · ${counts.High} high` : ""}
          </div>
        </div>
        <button onClick={onClose} style={{
          width: 28, height: 28, border: "none", background: "transparent",
          color: "var(--muted-foreground)", cursor: "pointer",
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <X size={14} />
        </button>
      </div>

      {/* Rows */}
      <div style={{ flex: 1, overflow: "auto", padding: "4px 0" }}>
        {rows.length === 0 ? (
          <div style={{
            padding: "40px 28px", textAlign: "center",
            color: "var(--muted-foreground)", fontSize: 12, lineHeight: 1.6,
          }}>
            No active threats.
            <div style={{ marginTop: 8, fontSize: 12, color: "var(--muted-foreground)" }}>
              Run a scenario from the toolbar to see threats appear here as
              they are classified.
            </div>
          </div>
        ) : rows.map((r, idx) => (
          <ThreatRowCard
            key={r.track.id}
            r={r}
            rank={idx + 1}
            onEngage={() => onEngage?.(r.track.id)}
            onTrack={() => onTrack?.(r.track.id)}
          />
        ))}
      </div>
    </div>
  );
}

function ThreatRowCard({
  r, rank, onEngage, onTrack,
}: {
  r: ThreatRow; rank: number;
  onEngage: () => void;
  onTrack: () => void;
}) {
  const bandColor = BAND_COLOR[r.band];

  // Three P0 rows (DecisionBoardCard pattern)
  const rows = [
    { label: "Target",   value: `${r.target.name} (${r.targetKind})`, highlight: true },
    { label: "Distance", value: `${r.distanceKm.toFixed(1)} km · ${r.track.speedKmh} km/h` },
    { label: "Sources",  value: r.track.sources.join(" · ") },
  ];

  return (
    <div style={{
      margin: "12px 12px",
      borderRadius: 6,
      backgroundColor: "var(--card)",
      border: `1px solid ${r.band === "Critical" ? `${bandColor}40` : "#EAECF0"}`,
      boxShadow: r.band === "Critical"
        ? `0 0 0 1px ${bandColor}08, 0 1px 3px rgba(0,0,0,0.04)`
        : "0 1px 3px rgba(0,0,0,0.04)",
      overflow: "hidden",
      fontFamily: FG,
      transition: "box-shadow 200ms, border-color 200ms",
    }}>
      {/* HEADER — rank · severity · ID  |  score */}
      <div style={{
        display: "flex", alignItems: "center", gap: 8,
        padding: "16px 16px 12px",
      }}>
        <span style={{
          display: "inline-flex", alignItems: "center",
          padding: "4px 12px", borderRadius: 4,
          backgroundColor: `${bandColor}14`,
          border: `1px solid ${bandColor}28`,
          fontFamily: FG, lineHeight: 1, gap: 8,
        }}>
          <span style={{ fontSize: 12, fontWeight: 800, color: bandColor,
            fontVariantNumeric: "tabular-nums" }}>#{rank}</span>
          <span style={{ fontSize: 12, fontWeight: 600, color: bandColor, opacity: 0.5 }}>/</span>
          <span style={{ fontSize: 12, fontWeight: 700, color: bandColor,
            letterSpacing: 0.4 }}>
            {r.band}
          </span>
        </span>

        <span style={{ fontSize: 12, fontWeight: 700, color: "var(--foreground)" }}>
          {r.track.id}
        </span>

        <div style={{ flex: 1 }} />

        <span style={{
          fontSize: 14, fontWeight: 800, color: bandColor,
          fontVariantNumeric: "tabular-nums",
        }}>{r.score}</span>
      </div>

      {/* SUBHEAD — UAS type */}
      <div style={{
        padding: "0 16px 12px",
        fontSize: 12, color: "var(--foreground)",
        fontFamily: FG,
        display: "flex", alignItems: "center", gap: 4,
      }}>
        <Plane size={11} color="var(--muted-foreground)" />
        <span style={{ fontWeight: 600 }}>{r.track.uasType}</span>
        <span style={{ color: "var(--muted-foreground)", fontSize: 12 }}>
          · {Math.round(r.track.confidence * 100)}% conf
        </span>
      </div>

      {/* P0 ROWS */}
      <div style={{
        padding: "0 16px",
        borderTop: "1px solid #EAECF0",
      }}>
        {rows.map((row) => (
          <div key={row.label} style={{
            display: "flex", alignItems: "baseline", justifyContent: "space-between",
            padding: "8px 0", gap: 16,
          }}>
            <span style={{
              fontSize: 12, fontWeight: 500, color: "var(--muted-foreground)",
              flexShrink: 0,
            }}>{row.label}</span>
            <span style={{
              fontSize: 12, fontWeight: 600,
              color: row.highlight ? "var(--foreground)" : "var(--foreground)",
              textAlign: "right",
              overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
              minWidth: 0,
            }}>{row.value}</span>
          </div>
        ))}
      </div>

      {/* TOT CALLOUT */}
      <div style={{ padding: "0 16px 12px" }}>
        <div style={{
          borderRadius: 4,
          backgroundColor: `${bandColor}08`,
          border: `1px solid ${bandColor}26`,
          padding: "12px 12px",
          display: "flex", alignItems: "center", justifyContent: "space-between",
        }}>
          <span style={{
            display: "flex", alignItems: "center", gap: 4,
            fontSize: 12, fontWeight: 700, color: bandColor,
            letterSpacing: 0.4,
          }}>
            <Clock size={11} /> Time on Target
          </span>
          <span style={{
            fontSize: 16, fontWeight: 800, color: bandColor,
            fontVariantNumeric: "tabular-nums",
          }}>
            {fmtTOT(r.totSec)}
          </span>
        </div>
      </div>

      {/* FOOTER — Engage / Track */}
      <div style={{
        display: "flex", gap: 8,
        padding: "12px 16px 16px",
        borderTop: "1px solid #EAECF0",
      }}>
        <button onClick={onTrack} style={{
          flex: 1, padding: "8px 0",
          borderRadius: 4,
          backgroundColor: "var(--card)",
          color: "var(--foreground)",
          border: "1px solid #EAECF0",
          fontFamily: FG, fontSize: 12, fontWeight: 600,
          cursor: "pointer",
          display: "flex", alignItems: "center", justifyContent: "center", gap: 4,
        }}>
          Track
        </button>
        <button onClick={onEngage} style={{
          flex: 2, padding: "8px 0",
          borderRadius: 4,
          backgroundColor: bandColor,
          color: "#fff",
          border: "none",
          fontFamily: FG, fontSize: 12, fontWeight: 700,
          cursor: "pointer",
          display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
        }}>
          <Crosshair size={12} /> Engage
        </button>
      </div>
    </div>
  );
}

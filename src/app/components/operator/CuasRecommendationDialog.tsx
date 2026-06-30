/**
 * CUAS recommendation dialog — Command operator dispatches one C-UAS.
 *
 * Opened from the Threat Evaluation panel's Engage button. Shows ranked
 * C-UAS list with a clearly-marked Recommended row. Operator picks one
 * + Weapon Free / Weapon Tight, then dispatches.
 */

import React, { useMemo, useState } from "react";
import { X, CheckCircle2, Shield, AlertTriangle, Radio } from "lucide-react";
import {
  recommendCuas, createDirective,
  type WeaponMode, type CuasRanking,
} from "../../data/engagement";
import { tracks, READINESS_COLOR } from "../../data/edge-atmos-pilot";

const FG = "'Figtree', sans-serif";

export function CuasRecommendationDialog({
  threatTrackId, onClose, onDispatched,
}: {
  threatTrackId: string;
  onClose: () => void;
  onDispatched: (directiveId: string, cuasId: string) => void;
}) {
  const track = useMemo(() => tracks.find((t) => t.id === threatTrackId), [threatTrackId]);
  const ranking = useMemo(() => track ? recommendCuas(track) : [], [track]);

  const recommended = ranking.find((r) => r.eligible);
  const [selectedId, setSelectedId] = useState<string | null>(recommended?.cuas.id ?? null);
  const [weaponMode, setWeaponMode] = useState<WeaponMode>("Weapon Tight");

  if (!track) return null;

  function dispatch() {
    const sel = ranking.find((r) => r.cuas.id === selectedId);
    if (!sel || !recommended) return;
    const d = createDirective({
      threatTrackId,
      assignedCuasId: sel.cuas.id,
      recommendedCuasId: recommended.cuas.id,
      method: sel.cuas.method,
      weaponMode,
    });
    onDispatched(d.id, sel.cuas.id);
  }

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed", inset: 0, zIndex: 80,
        backgroundColor: "rgba(15,23,42,0.55)",
        display: "flex", alignItems: "center", justifyContent: "center",
        padding: 24, fontFamily: FG,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: 520, maxHeight: "88vh",
          backgroundColor: "var(--card)",
          borderRadius: 8,
          boxShadow: "0 24px 48px rgba(0,0,0,0.25)",
          overflow: "hidden",
          display: "flex", flexDirection: "column",
        }}
      >
        {/* Header */}
        <div style={{
          display: "flex", alignItems: "center", gap: 8,
          padding: "16px 20px", borderBottom: "1px solid var(--border)",
        }}>
          <AlertTriangle size={16} color="#dc2626" />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: "var(--foreground)" }}>
              Assign C-UAS to {track.id}
            </div>
            <div style={{ fontSize: 12, color: "var(--muted-foreground)", marginTop: 4 }}>
              {track.uasType} · {Math.round(track.confidence * 100)}% conf · {track.speedKmh} km/h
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

        {/* Body */}
        <div style={{ overflow: "auto", padding: "12px 20px", flex: 1 }}>
          {/* Weapon mode toggle */}
          <div style={{ marginBottom: 16 }}>
            <div style={{
              fontSize: 12, fontWeight: 700, color: "var(--muted-foreground)",
              textTransform: "uppercase", letterSpacing: 0.4, marginBottom: 8,
            }}>Rules of engagement</div>
            <div style={{ display: "flex", gap: 8 }}>
              {(["Weapon Tight", "Weapon Free"] as WeaponMode[]).map((m) => {
                const on = weaponMode === m;
                const isHot = m === "Weapon Free";
                return (
                  <button key={m} onClick={() => setWeaponMode(m)} style={{
                    flex: 1, padding: "12px 8px",
                    border: `1px solid ${on ? (isHot ? "#dc2626" : "#10b981") : "var(--border)"}`,
                    backgroundColor: on ? (isHot ? "#dc262610" : "#10b98110") : "var(--card)",
                    color: on ? (isHot ? "#dc2626" : "#10b981") : "var(--foreground)",
                    borderRadius: "var(--radius-button)", cursor: "pointer",
                    fontFamily: FG, fontSize: 12, fontWeight: 700,
                    display: "flex", flexDirection: "column", alignItems: "center", gap: 4,
                  }}>
                    {m}
                    <span style={{ fontSize: 12, fontWeight: 500, color: "var(--muted-foreground)" }}>
                      {isHot ? "Engage on operator decision" : "Authorisation required"}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Ranking */}
          <div style={{
            fontSize: 12, fontWeight: 700, color: "var(--muted-foreground)",
            textTransform: "uppercase", letterSpacing: 0.4, marginBottom: 8,
          }}>
            Available C-UAS · ranked by suitability
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {ranking.map((r) => (
              <CuasOptionCard
                key={r.cuas.id}
                r={r}
                selected={selectedId === r.cuas.id}
                isRecommended={r.cuas.id === recommended?.cuas.id}
                onSelect={() => r.eligible && setSelectedId(r.cuas.id)}
              />
            ))}
          </div>
        </div>

        {/* Footer */}
        <div style={{
          display: "flex", gap: 8,
          padding: "12px 20px", borderTop: "1px solid var(--border)",
          backgroundColor: "var(--secondary)",
        }}>
          <button onClick={onClose} style={{
            flex: 1, padding: "12px 0",
            borderRadius: "var(--radius-button)", border: "1px solid var(--border)",
            backgroundColor: "var(--card)", color: "var(--foreground)",
            fontFamily: FG, fontSize: 12, fontWeight: 600, cursor: "pointer",
          }}>Cancel</button>
          <button onClick={dispatch} disabled={!selectedId} style={{
            flex: 2, padding: "12px 0",
            borderRadius: "var(--radius-button)", border: "none",
            backgroundColor: selectedId ? "var(--primary)" : "#94a3b8",
            color: "var(--primary-foreground)",
            fontFamily: FG, fontSize: 12, fontWeight: 700,
            cursor: selectedId ? "pointer" : "not-allowed",
            display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
          }}>
            <Shield size={12} /> Dispatch directive
          </button>
        </div>
      </div>
    </div>
  );
}

function CuasOptionCard({
  r, selected, isRecommended, onSelect,
}: {
  r: CuasRanking; selected: boolean; isRecommended: boolean; onSelect: () => void;
}) {
  const readiness = READINESS_COLOR[r.cuas.readiness];
  const disabled = !r.eligible;

  return (
    <button
      onClick={onSelect}
      disabled={disabled}
      style={{
        textAlign: "left", width: "100%",
        padding: "12px 12px",
        border: `1px solid ${selected ? "#0f172a" : "var(--border)"}`,
        backgroundColor: selected ? "#0f172a06" : disabled ? "#f8fafc" : "var(--card)",
        opacity: disabled ? 0.55 : 1,
        borderRadius: 6,
        cursor: disabled ? "not-allowed" : "pointer",
        fontFamily: FG,
        display: "flex", flexDirection: "column", gap: 8,
      }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <div style={{
          width: 30, height: 30, borderRadius: 4,
          backgroundColor: "var(--secondary)",
          border: `2px solid ${readiness}`,
          display: "flex", alignItems: "center", justifyContent: "center",
          flexShrink: 0,
        }}>
          <Shield size={14} color="#0f172a" />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <span style={{ fontSize: 14, fontWeight: 700, color: "var(--foreground)" }}>
              {r.cuas.name}
            </span>
            {isRecommended && r.eligible && (
              <span style={{
                padding: "0px 8px", borderRadius: 3,
                backgroundColor: "#0f172a", color: "#fff",
                fontSize: 12, fontWeight: 800, letterSpacing: 0.4,
              }}>
                ★ RECOMMENDED
              </span>
            )}
            {!r.eligible && (
              <span style={{
                padding: "0px 8px", borderRadius: 3,
                backgroundColor: "#fef2f2", color: "#dc2626",
                fontSize: 12, fontWeight: 700, letterSpacing: 0.3,
                border: "1px solid #fee2e2",
              }}>
                INELIGIBLE
              </span>
            )}
          </div>
          <div style={{ fontSize: 12, color: "var(--muted-foreground)", marginTop: 0 }}>
            {r.cuas.type} · {r.cuas.method} · {r.cuas.rangeKm} km range
          </div>
        </div>
        <div style={{ textAlign: "right", flexShrink: 0 }}>
          <div style={{
            fontSize: 16, fontWeight: 800, color: "var(--foreground)",
            fontVariantNumeric: "tabular-nums",
          }}>
            {r.score}
          </div>
          <div style={{ fontSize: 8, color: "var(--muted-foreground)", fontWeight: 700,
            textTransform: "uppercase", letterSpacing: 0.3 }}>
            score
          </div>
        </div>
      </div>

      {/* metrics row */}
      <div style={{
        display: "grid", gridTemplateColumns: "1fr 1fr 1fr",
        gap: 8, fontSize: 12,
      }}>
        <Metric label="Distance" value={`${r.distanceKm.toFixed(1)} km`} />
        <Metric label="Readiness" value={r.cuas.readiness} color={readiness} />
        <Metric label="Reach"     value={r.reachable ? "Yes" : "No"}
          color={r.reachable ? "#10b981" : "#dc2626"} />
      </div>

      {/* rationale */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
        {r.rationale.map((line, i) => (
          <span key={i} style={{
            padding: "0px 8px", borderRadius: 2,
            backgroundColor: "var(--secondary)",
            border: "1px solid var(--border)",
            fontSize: 12, color: "var(--muted-foreground)",
          }}>{line}</span>
        ))}
      </div>
    </button>
  );
}

function Metric({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div style={{ minWidth: 0 }}>
      <div style={{ fontSize: 8, fontWeight: 700, color: "var(--muted-foreground)",
        textTransform: "uppercase", letterSpacing: 0.3 }}>{label}</div>
      <div style={{ fontSize: 12, fontWeight: 700, color: color ?? "var(--foreground)",
        fontVariantNumeric: "tabular-nums" }}>{value}</div>
    </div>
  );
}

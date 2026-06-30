/**
 * ScenarioPanel — toolbar-launched control surface for scenario mode.
 *
 * Three preset threat scenarios + transport controls (Play / Pause / Step /
 * Reset) + a horizontal step-progress strip showing the engagement loop.
 */

import React from "react";
import {
  Play, Pause, ChevronRight, ChevronLeft, RotateCcw, X,
  Target, Users, Layers,
} from "lucide-react";
import { useScenario } from "./ScenarioContext";
import { scenarios, SCENARIO_STEPS, type ScenarioId } from "../../data/scenarios";
import type { EngagementPhase } from "../../data/edge-atmos-pilot";

const FG = "'Figtree', sans-serif";

const STEP_COLOR: Record<EngagementPhase, string> = {
  Detected:   "#22d3ee",
  Classified: "#f59e0b",
  Broadcast:  "#fbbf24",
  Locked:     "#dc2626",
  Engaging:   "#dc2626",
  Cleared:    "#10b981",
};

const SCENARIO_META: Record<ScenarioId, { icon: React.ComponentType<{ size?: number }>; count: string }> = {
  solo:  { icon: Target, count: "1 drone" },
  pair:  { icon: Users,  count: "2 drones" },
  swarm: { icon: Layers, count: "4 drones" },
};

export function ScenarioPanel({ onClose }: { onClose: () => void }) {
  const sc = useScenario();
  const active = sc.active;

  return (
    <div style={{
      position: "absolute",
      left: 96, right: 96, bottom: 64,
      zIndex: 20,
      backgroundColor: "rgba(15,23,42,0.96)",
      border: "1px solid #475569",
      borderRadius: 8,
      boxShadow: "0 12px 32px rgba(0,0,0,0.5)",
      fontFamily: FG, color: "#f1f5f9",
      pointerEvents: "auto",
      overflow: "hidden",
    }}>
      {/* Header */}
      <div style={{
        display: "flex", alignItems: "center",
        padding: "12px 16px",
        borderBottom: "1px solid #334155",
      }}>
        <span style={{
          fontSize: 12, fontWeight: 800, letterSpacing: 0.5,
          color: "#22d3ee", textTransform: "uppercase",
        }}>
          Scenario mode
        </span>
        <span style={{ flex: 1 }} />
        {active && (
          <button onClick={sc.reset} style={{
            display: "flex", alignItems: "center", gap: 4,
            padding: "4px 12px", borderRadius: 4,
            backgroundColor: "transparent",
            border: "1px solid #475569",
            color: "#cbd5e1", cursor: "pointer",
            fontFamily: FG, fontSize: 12, fontWeight: 600,
            marginRight: 8,
          }}>
            <RotateCcw size={10} /> Reset
          </button>
        )}
        <button onClick={onClose} style={{
          width: 24, height: 24, display: "flex",
          alignItems: "center", justifyContent: "center",
          border: "none", background: "transparent",
          color: "#94a3b8", cursor: "pointer",
        }}>
          <X size={14} />
        </button>
      </div>

      {/* Scenario picker — only shown when nothing is running */}
      {!active && (
        <div style={{
          padding: "16px",
          display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12,
        }}>
          {(Object.keys(scenarios) as ScenarioId[]).map((id) => {
            const meta = SCENARIO_META[id];
            const s = scenarios[id];
            const Icon = meta.icon;
            return (
              <button key={id} onClick={() => sc.start(id)} style={{
                padding: "12px 16px",
                borderRadius: 6,
                border: "1px solid #475569",
                backgroundColor: "rgba(34,211,238,0.04)",
                color: "#f1f5f9",
                cursor: "pointer",
                fontFamily: FG, textAlign: "left",
                display: "flex", flexDirection: "column", gap: 8,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = "#22d3ee";
                e.currentTarget.style.backgroundColor = "rgba(34,211,238,0.10)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "#475569";
                e.currentTarget.style.backgroundColor = "rgba(34,211,238,0.04)";
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <div style={{
                    width: 28, height: 28, borderRadius: 6,
                    backgroundColor: "rgba(34,211,238,0.18)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                  }}>
                    <Icon size={14} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 14, fontWeight: 700 }}>{s.label}</div>
                    <div style={{ fontSize: 12, color: "#22d3ee", fontWeight: 700,
                      letterSpacing: 0.3, textTransform: "uppercase" }}>
                      {meta.count}
                    </div>
                  </div>
                </div>
                <div style={{ fontSize: 12, color: "#94a3b8", lineHeight: 1.45 }}>
                  {s.description}
                </div>
                <div style={{
                  marginTop: 4,
                  display: "inline-flex", alignItems: "center", gap: 4,
                  fontSize: 12, fontWeight: 700, color: "#22d3ee",
                }}>
                  <Play size={10} /> Start scenario
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Running scenario — step progress + transport */}
      {active && (
        <div style={{ padding: "16px" }}>
          {/* Active scenario label */}
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
            <span style={{
              padding: "4px 8px", borderRadius: 3,
              backgroundColor: "rgba(34,211,238,0.18)",
              color: "#22d3ee",
              fontSize: 12, fontWeight: 800, letterSpacing: 0.3,
              textTransform: "uppercase",
            }}>
              {SCENARIO_META[active.id].count}
            </span>
            <span style={{ fontSize: 14, fontWeight: 700, color: "#f1f5f9" }}>
              {active.label}
            </span>
            <span style={{ fontSize: 12, color: "#94a3b8", marginLeft: "auto" }}>
              Step {sc.stepIndex + 1} of {SCENARIO_STEPS.length}
            </span>
          </div>

          {/* Step progress strip */}
          <div style={{
            display: "grid",
            gridTemplateColumns: `repeat(${SCENARIO_STEPS.length}, 1fr)`,
            gap: 4, marginBottom: 12,
          }}>
            {SCENARIO_STEPS.map((s, i) => {
              const active2 = i === sc.stepIndex;
              const done    = i < sc.stepIndex;
              const color   = STEP_COLOR[s];
              return (
                <button key={s} onClick={() => sc.goto(i)} style={{
                  textAlign: "left", padding: "8px 8px",
                  borderRadius: 4,
                  border: `1px solid ${active2 ? color : done ? `${color}50` : "#334155"}`,
                  backgroundColor: active2 ? `${color}24` : done ? `${color}10` : "transparent",
                  cursor: "pointer", fontFamily: FG,
                  color: active2 ? color : done ? color : "#94a3b8",
                }}>
                  <div style={{
                    fontSize: 12, fontWeight: 700, letterSpacing: 0.3,
                    textTransform: "uppercase",
                    opacity: active2 ? 1 : done ? 0.85 : 0.6,
                  }}>
                    {i + 1}
                  </div>
                  <div style={{ fontSize: 12, fontWeight: 700, marginTop: 0 }}>
                    {s}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Transport controls */}
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <button onClick={sc.prev} disabled={sc.stepIndex <= 0} style={transportBtn(sc.stepIndex <= 0)}>
              <ChevronLeft size={14} /> Prev
            </button>
            {sc.playing ? (
              <button onClick={sc.pause} style={transportPrimaryBtn("#fbbf24")}>
                <Pause size={14} /> Pause
              </button>
            ) : (
              <button onClick={sc.play}
                disabled={sc.stepIndex >= SCENARIO_STEPS.length - 1}
                style={transportPrimaryBtn(sc.stepIndex >= SCENARIO_STEPS.length - 1 ? "#475569" : "#10b981")}>
                <Play size={14} /> Play
              </button>
            )}
            <button onClick={sc.next} disabled={sc.stepIndex >= SCENARIO_STEPS.length - 1}
              style={transportBtn(sc.stepIndex >= SCENARIO_STEPS.length - 1)}>
              Next <ChevronRight size={14} />
            </button>
            <span style={{ flex: 1 }} />
            <span style={{
              fontSize: 12, color: "#cbd5e1", fontFamily: FG,
            }}>
              {active.drones.length} drone{active.drones.length > 1 ? "s" : ""} on map ·
              <span style={{ color: STEP_COLOR[SCENARIO_STEPS[sc.stepIndex]], fontWeight: 700, marginLeft: 4 }}>
                {SCENARIO_STEPS[sc.stepIndex]?.toUpperCase()}
              </span>
            </span>
          </div>

          {/* Step hint text */}
          <div style={{
            marginTop: 12, padding: "8px 12px",
            backgroundColor: "rgba(34,211,238,0.06)",
            border: "1px solid #1e3a5f",
            borderRadius: 4,
            fontSize: 12, color: "#cbd5e1", lineHeight: 1.5,
          }}>
            {STEP_HINT[SCENARIO_STEPS[sc.stepIndex]]}
          </div>
        </div>
      )}
    </div>
  );
}

const STEP_HINT: Record<EngagementPhase, string> = {
  Detected:
    "Sensors (Radar / RF / EO/IR) acquire raw returns. Classification is pending — the drone shows as Unknown with pulse rings around it.",
  Classified:
    "Fusion engine resolves IFF. The track is marked as Foe and a projected threat path appears.",
  Broadcast:
    "Every available C-UAS is notified of the hostile contact. A yellow dashed fan goes out to all candidates.",
  Locked:
    "The best-matched C-UAS is assigned. A solid red lock chain connects the threat to the engaging asset.",
  Engaging:
    "Active engagement underway. Lock chain pulses and the assigned C-UAS is dispatched.",
  Cleared:
    "Engagement complete. Outcome recorded to the After Action Report.",
};

function transportBtn(disabled: boolean): React.CSSProperties {
  return {
    display: "flex", alignItems: "center", gap: 4,
    padding: "8px 12px", borderRadius: 4,
    border: "1px solid #475569",
    backgroundColor: "transparent",
    color: disabled ? "#475569" : "#cbd5e1",
    cursor: disabled ? "not-allowed" : "pointer",
    fontFamily: FG, fontSize: 12, fontWeight: 600,
    opacity: disabled ? 0.5 : 1,
  };
}
function transportPrimaryBtn(color: string): React.CSSProperties {
  return {
    display: "flex", alignItems: "center", gap: 4,
    padding: "8px 16px", borderRadius: 4,
    border: "none",
    backgroundColor: color, color: "#0f172a",
    cursor: "pointer",
    fontFamily: FG, fontSize: 12, fontWeight: 800,
  };
}

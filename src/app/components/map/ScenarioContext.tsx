/**
 * Scenario context — drives the C-UAS engagement loop demo on the map.
 *
 * State machine:  Idle → Detected → Classified → Broadcast → Locked → Engaging → Cleared → Idle
 *
 * Play  : auto-advance through steps at a fixed cadence
 * Step  : manual advance one step
 * Reset : back to Idle (clears scenario from the map)
 */

import React, { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import {
  scenarios, SCENARIO_STEPS,
  type Scenario, type ScenarioId,
} from "../../data/scenarios";
import type { EngagementPhase } from "../../data/edge-atmos-pilot";

type ScenarioStep = EngagementPhase | "Idle";
const STEP_DURATION_MS = 3500;

interface ScenarioStateShape {
  active: Scenario | null;
  step: ScenarioStep;
  stepIndex: number;          // -1 when Idle, 0..SCENARIO_STEPS.length-1 otherwise
  playing: boolean;

  start: (id: ScenarioId) => void;
  reset: () => void;
  play: () => void;
  pause: () => void;
  next: () => void;
  prev: () => void;
  goto: (idx: number) => void;
}

const ScenarioCtx = createContext<ScenarioStateShape | null>(null);

export function ScenarioProvider({ children }: { children: ReactNode }) {
  const [active, setActive] = useState<Scenario | null>(null);
  const [stepIndex, setStepIndex] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const timerRef = useRef<number | null>(null);

  const step: ScenarioStep = stepIndex < 0 ? "Idle" : SCENARIO_STEPS[stepIndex];

  // Auto-advance while playing
  useEffect(() => {
    if (!playing || !active) return;
    if (stepIndex >= SCENARIO_STEPS.length - 1) {
      setPlaying(false);
      return;
    }
    timerRef.current = window.setTimeout(() => {
      setStepIndex((i) => Math.min(i + 1, SCENARIO_STEPS.length - 1));
    }, STEP_DURATION_MS);
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [playing, stepIndex, active]);

  function start(id: ScenarioId) {
    setActive(scenarios[id]);
    setStepIndex(0);
    setPlaying(true);
  }
  function reset() {
    setActive(null); setStepIndex(-1); setPlaying(false);
  }
  function play()  { setPlaying(true); }
  function pause() { setPlaying(false); }
  function next()  { setStepIndex((i) => Math.min(i + 1, SCENARIO_STEPS.length - 1)); }
  function prev()  { setStepIndex((i) => Math.max(i - 1, 0)); }
  function goto(idx: number) { setStepIndex(Math.max(0, Math.min(idx, SCENARIO_STEPS.length - 1))); }

  return (
    <ScenarioCtx.Provider value={{ active, step, stepIndex, playing,
      start, reset, play, pause, next, prev, goto,
    }}>
      {children}
    </ScenarioCtx.Provider>
  );
}

export function useScenario(): ScenarioStateShape {
  const v = useContext(ScenarioCtx);
  if (!v) throw new Error("useScenario must be used inside ScenarioProvider");
  return v;
}

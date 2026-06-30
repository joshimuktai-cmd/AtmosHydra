/**
 * useDynamicThreats — live simulation engine for map threat lifecycle.
 *
 * Manages a pool of dynamic threat markers that:
 *  - Spawn at random edge positions and drift inward
 *  - Transition states: Unknown → Detected → Confirmed → (Neutralized|Lost|Escaped)
 *  - Record position trail history for path rendering
 *  - Expose manual simulation trigger actions
 *  - Maintain realistic headings, altitudes, confidence
 *
 * Also provides positional drift for existing static markers.
 */

import { useState, useEffect, useRef, useCallback } from "react";
import type { DroneMarkerState, DroneAllegiance } from "../map-markers";

export interface TrailPoint {
  x: number;
  y: number;
  t: number;
}

/** AI-predicted target that the drone is approaching */
export interface PredictedTarget {
  x: number;
  y: number;
  label: string;         // e.g. "Command HQ", "Radar Station"
  confidence: number;    // AI confidence 0–100
}

export interface DynamicThreat {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  state: DroneMarkerState;
  allegiance: DroneAllegiance;
  heading: number;
  altitude: number;
  confidence: number;
  sensorType: string;
  spawnedAt: number;
  stateChangedAt: number;
  size: 20 | 24 | 32;
  opacity: number;
  phase: "entering" | "active" | "exiting";
  trail: TrailPoint[];
  target?: PredictedTarget;
}

export interface DynamicIntel {
  id: string;
  x: number;
  y: number;
  sourceType: string;
  confidence: number;
  opacity: number;
  spawnedAt: number;
  phase: "entering" | "active" | "exiting";
}

const SENSOR_TYPES = ["Radar", "RF", "Optical", "Acoustic", "ELINT", "IR"];
const ALLEGIANCES: DroneAllegiance[] = ["Hostile", "Unknown", "Hostile", "Unknown", "Hostile"];

/** Strategic locations that drones may be targeting */
const STRATEGIC_TARGETS: PredictedTarget[] = [
  { x: 50, y: 50, label: "Command HQ", confidence: 88 },
  { x: 35, y: 30, label: "Radar Station Alpha", confidence: 76 },
  { x: 70, y: 75, label: "Ammo Depot", confidence: 82 },
  { x: 25, y: 65, label: "FOB West", confidence: 71 },
  { x: 80, y: 25, label: "Comms Tower", confidence: 79 },
  { x: 55, y: 85, label: "Airstrip South", confidence: 85 },
  { x: 45, y: 20, label: "Supply Route", confidence: 67 },
  { x: 65, y: 45, label: "Fuel Depot", confidence: 73 },
];

const STATE_TIMINGS: Record<string, number> = {
  Unknown: 3000,
  Detected: 5000,
  Confirmed: 8000,
};

const TERMINAL_STATES: DroneMarkerState[] = ["Neutralized", "Lost", "Escaped"];
const TERMINAL_OPTIONS: DroneMarkerState[] = ["Neutralized", "Lost", "Escaped", "Neutralized", "Neutralized"];

/** Counter-drone zones — threats entering these are affected */
export interface CDZone {
  id: string;
  baseX: number;   // % position
  baseY: number;
  range: number;    // in % map units
  effect: "detect" | "track" | "jam" | "neutralize";
  moves?: boolean;
}

export const COUNTER_DRONE_ZONES: CDZone[] = [
  { id: "CD_RADAR_01", baseX: 16, baseY: 68, range: 14, effect: "detect" },
  { id: "CD_RFDET_04", baseX: 72, baseY: 18, range: 12, effect: "detect" },
  { id: "CD_EOIR_05",  baseX: 38, baseY: 82, range: 10, effect: "track" },
  { id: "CD_JAMR_06",  baseX: 68, baseY: 75, range: 12, effect: "jam" },
  { id: "CD_INTC_08",  baseX: 55, baseY: 45, range: 8,  effect: "neutralize", moves: true },
];

let _idCounter = 5100;
function nextId() { return `T_${_idCounter++}`; }

let _intelCounter = 100;
function nextIntelId() { return `INT_${String(_intelCounter++).padStart(3, "0")}`; }

function randomBetween(a: number, b: number) {
  return a + Math.random() * (b - a);
}

const MAX_TRAIL = 80;

function pickTarget(x: number, y: number): PredictedTarget {
  // Pick the target that's most "ahead" of the drone (inside the map, far enough away)
  const candidates = STRATEGIC_TARGETS.filter(t => {
    const dist = Math.sqrt((t.x - x) ** 2 + (t.y - y) ** 2);
    return dist > 25 && dist < 90; // not too close, not too far
  });
  if (candidates.length === 0) return STRATEGIC_TARGETS[Math.floor(Math.random() * STRATEGIC_TARGETS.length)];
  return { ...candidates[Math.floor(Math.random() * candidates.length)], confidence: Math.round(randomBetween(62, 94)) };
}

function spawnThreat(overrides?: Partial<DynamicThreat>): DynamicThreat {
  const edge = Math.floor(Math.random() * 4);
  let x: number, y: number;

  switch (edge) {
    case 0: x = randomBetween(15, 85); y = randomBetween(-2, 3); break;
    case 1: x = randomBetween(97, 102); y = randomBetween(15, 85); break;
    case 2: x = randomBetween(15, 85); y = randomBetween(97, 102); break;
    default: x = randomBetween(-2, 3); y = randomBetween(15, 85); break;
  }

  // Pick a target and steer velocity toward it (with some randomness)
  const target = pickTarget(x, y);
  const dx = target.x - x;
  const dy = target.y - y;
  const dist = Math.sqrt(dx * dx + dy * dy) || 1;
  const speed = randomBetween(0.035, 0.06);
  // Add ±15° wobble to heading so path isn't perfectly straight
  const wobble = (Math.random() - 0.5) * 0.5;
  const vx = (dx / dist) * speed + wobble * (dy / dist) * speed;
  const vy = (dy / dist) * speed - wobble * (dx / dist) * speed;

  const heading = Math.atan2(vy, vx) * (180 / Math.PI) - 90;
  const now = Date.now();

  return {
    id: nextId(), x, y, vx, vy,
    state: "Unknown",
    allegiance: ALLEGIANCES[Math.floor(Math.random() * ALLEGIANCES.length)],
    heading,
    altitude: Math.round(randomBetween(80, 520)),
    confidence: Math.round(randomBetween(20, 45)),
    sensorType: SENSOR_TYPES[Math.floor(Math.random() * SENSOR_TYPES.length)],
    spawnedAt: now, stateChangedAt: now,
    size: ([20, 24, 24] as const)[Math.floor(Math.random() * 3)],
    opacity: 0, phase: "entering",
    trail: [{ x, y, t: now }],
    target,
    ...overrides,
  };
}

function spawnIntel(baseX?: number, baseY?: number): DynamicIntel {
  const now = Date.now();
  return {
    id: nextIntelId(),
    x: baseX ?? randomBetween(15, 85),
    y: baseY ?? randomBetween(15, 85),
    sourceType: SENSOR_TYPES[Math.floor(Math.random() * SENSOR_TYPES.length)],
    confidence: Math.round(randomBetween(30, 88)),
    opacity: 0,
    spawnedAt: now,
    phase: "entering",
  };
}

/** History of closed threats for timeline/replay */
export interface ClosedThreat {
  id: string;
  closedAt: number;
  lastState: DroneMarkerState;
  trail: TrailPoint[];
}

/* ── Seeded "static" threats that become live dynamic threats ── */
function buildSeedTrail(points: [number, number][], startAge: number): TrailPoint[] {
  const now = Date.now();
  return points.map((p, i) => ({
    x: p[0], y: p[1],
    t: now - startAge + (i / (points.length - 1)) * startAge,
  }));
}

function makeSeedThreats(): DynamicThreat[] {
  const now = Date.now();
  return [
    // T_2322 — Critical, entered from NE edge, curving SW toward protected zone
    {
      id: "T_2322", x: 76, y: 62,
      vx: -0.04, vy: 0.03,
      state: "Confirmed" as DroneMarkerState,
      allegiance: "Hostile" as DroneAllegiance,
      heading: 220, altitude: 280, confidence: 92,
      sensorType: "Radar",
      spawnedAt: now - 40000, stateChangedAt: now,
      size: 24, opacity: 1, phase: "active" as const,
      trail: buildSeedTrail([
        [98, 8], [96, 12], [94, 16], [92, 19], [90, 22],
        [88, 25], [87, 28], [86, 31], [85, 34], [84.5, 37],
        [84, 40], [83, 43], [82.5, 45], [82, 47], [81, 49],
        [80, 51], [79.5, 53], [79, 55], [78, 57], [77.5, 59],
        [77, 60], [76.5, 61], [76, 62],
      ], 35000),
      target: { x: 50, y: 50, label: "Command HQ", confidence: 91 },
    },
    // T_2324 — Medium, entered from W edge, heading NE across the theatre
    {
      id: "T_2324", x: 32, y: 50,
      vx: 0.035, vy: -0.025,
      state: "Detected" as DroneMarkerState,
      allegiance: "Unknown" as DroneAllegiance,
      heading: 320, altitude: 180, confidence: 58,
      sensorType: "RF",
      spawnedAt: now - 30000, stateChangedAt: now,
      size: 24, opacity: 1, phase: "active" as const,
      trail: buildSeedTrail([
        [2, 78], [4, 76], [6, 74], [8, 72], [10, 70],
        [12, 68], [14, 66], [16, 64], [18, 62.5], [20, 61],
        [22, 59], [24, 57.5], [26, 56], [27, 55], [28, 54],
        [29, 53], [30, 52], [31, 51], [32, 50],
      ], 25000),
      target: { x: 65, y: 45, label: "Fuel Depot", confidence: 74 },
    },
    // T_2325 — Low, entered from S, sweeping NE surveillance pattern
    {
      id: "T_2325", x: 60, y: 38,
      vx: 0.03, vy: -0.02,
      state: "Detected" as DroneMarkerState,
      allegiance: "Unknown" as DroneAllegiance,
      heading: 60, altitude: 95, confidence: 42,
      sensorType: "Optical",
      spawnedAt: now - 25000, stateChangedAt: now,
      size: 20, opacity: 1, phase: "active" as const,
      trail: buildSeedTrail([
        [42, 92], [43, 88], [44, 84], [45, 80], [46, 76],
        [47, 72], [48, 68], [49, 65], [50, 62], [51, 59],
        [52, 56], [53, 53], [54, 50], [55, 48], [56, 46],
        [57, 44], [58, 42], [59, 40], [60, 38],
      ], 22000),
      target: { x: 80, y: 25, label: "Comms Tower", confidence: 68 },
    },
  ];
}

export function useDynamicThreats(enabled: boolean = true) {
  const [threats, setThreats] = useState<DynamicThreat[]>(() => makeSeedThreats());
  const [intels, setIntels] = useState<DynamicIntel[]>([]);
  const [closedThreats, setClosedThreats] = useState<ClosedThreat[]>([]);
  const [staticDrifts, setStaticDrifts] = useState<Record<string, { dx: number; dy: number }>>({});
  const rafRef = useRef<number>(0);
  const lastTickRef = useRef<number>(Date.now());
  const nextSpawnRef = useRef<number>(Date.now() + 2000);

  const tick = useCallback(() => {
    const now = Date.now();
    const dt = Math.min(now - lastTickRef.current, 200);
    lastTickRef.current = now;

    setThreats((prev) => {
      const closing: ClosedThreat[] = [];
      let updated = prev.map((t) => {
        const copy = { ...t, trail: [...t.trail] };
        const elapsed = now - copy.stateChangedAt;

        if (copy.phase === "entering") {
          copy.opacity = Math.min(1, copy.opacity + dt * 0.003);
          if (copy.opacity >= 1) copy.phase = "active";
        }

        if (copy.phase === "exiting") {
          copy.opacity = Math.max(0, copy.opacity - dt * 0.002);
          if (copy.opacity <= 0.01) {
            closing.push({ id: copy.id, closedAt: now, lastState: copy.state, trail: copy.trail });
          }
          return copy;
        }

        // Move
        const speed = copy.state === "Confirmed" ? 1.3 : copy.state === "Lost" ? 0.3 : 1;
        copy.x += copy.vx * speed * (dt / 50);
        copy.y += copy.vy * speed * (dt / 50);

        // Heading: point toward target if available, otherwise use velocity direction
        if (copy.target) {
          const dx = copy.target.x - copy.x;
          const dy = copy.target.y - copy.y;
          const targetAngle = Math.atan2(dx, -dy) * (180 / Math.PI); // SVG: 0° = up, CW positive
          // Smooth lerp toward target heading with small random jitter
          const angleDiff = ((targetAngle - copy.heading + 540) % 360) - 180;
          copy.heading += angleDiff * 0.08 + (Math.random() - 0.5) * 0.5;
        } else {
          copy.heading += (Math.random() - 0.5) * 2;
        }

        // Record trail every ~300ms
        const lastTrail = copy.trail[copy.trail.length - 1];
        if (!lastTrail || now - lastTrail.t > 300) {
          copy.trail.push({ x: copy.x, y: copy.y, t: now });
          if (copy.trail.length > MAX_TRAIL) copy.trail = copy.trail.slice(-MAX_TRAIL);
        }

        // State progression
        if (!TERMINAL_STATES.includes(copy.state)) {
          const timing = STATE_TIMINGS[copy.state] || 5000;
          if (elapsed > timing) {
            if (copy.state === "Unknown") {
              copy.state = "Detected";
              copy.confidence = Math.round(randomBetween(40, 65));
            } else if (copy.state === "Detected") {
              copy.state = "Confirmed";
              copy.confidence = Math.round(randomBetween(70, 95));
              copy.allegiance = Math.random() > 0.3 ? "Hostile" : "Unknown";
            } else if (copy.state === "Confirmed") {
              copy.state = TERMINAL_OPTIONS[Math.floor(Math.random() * TERMINAL_OPTIONS.length)];
              if (copy.state === "Neutralized") copy.confidence = 100;
            }
            copy.stateChangedAt = now;
          }
        }

        // ── Counter-drone proximity effects ──
        if (!TERMINAL_STATES.includes(copy.state)) {
          for (const cd of COUNTER_DRONE_ZONES) {
            // For the moving interceptor, approximate position from drift
            const cdX = cd.moves
              ? cd.baseX + Math.sin(sec / 4) * 4.5 + Math.cos(sec / 9) * 3
              : cd.baseX;
            const cdY = cd.moves
              ? cd.baseY + Math.cos(sec / 5) * 4 + Math.sin(sec / 11) * 2.5
              : cd.baseY;
            const dist = Math.sqrt((copy.x - cdX) ** 2 + (copy.y - cdY) ** 2);

            if (dist < cd.range) {
              if (cd.effect === "detect" && copy.state === "Unknown") {
                copy.state = "Detected";
                copy.confidence = Math.round(randomBetween(50, 70));
                copy.stateChangedAt = now;
              } else if (cd.effect === "track" && (copy.state === "Unknown" || copy.state === "Detected")) {
                copy.state = "Confirmed";
                copy.confidence = Math.round(randomBetween(75, 92));
                copy.allegiance = "Hostile";
                copy.stateChangedAt = now;
              } else if (cd.effect === "jam" && copy.state !== "Neutralized") {
                // Jammer disrupts — slow down then neutralize after brief exposure
                copy.vx *= 0.92;
                copy.vy *= 0.92;
                if (dist < cd.range * 0.6) {
                  copy.state = "Neutralized";
                  copy.confidence = 100;
                  copy.stateChangedAt = now;
                }
              } else if (cd.effect === "neutralize") {
                // Hard-kill interceptor — immediate neutralize on close approach
                if (dist < cd.range * 0.7) {
                  copy.state = "Neutralized";
                  copy.confidence = 100;
                  copy.stateChangedAt = now;
                }
              }
              break; // Only one CD effect per tick
            }
          }
        }

        // Terminal exit
        if (TERMINAL_STATES.includes(copy.state) && elapsed > 6000) {
          copy.phase = "exiting";
        }

        if (copy.x < -10 || copy.x > 110 || copy.y < -10 || copy.y > 110) {
          copy.phase = "exiting";
        }

        return copy;
      });

      updated = updated.filter((t) => t.opacity > 0.01);

      if (closing.length > 0) {
        setClosedThreats((prev) => [...prev, ...closing].slice(-20));
      }

      if (now > nextSpawnRef.current && updated.length < 6) {
        updated.push(spawnThreat());
        nextSpawnRef.current = now + randomBetween(6000, 14000);
      }

      return updated;
    });

    // Intel fade lifecycle
    setIntels((prev) => {
      return prev.map((i) => {
        const copy = { ...i };
        const age = now - copy.spawnedAt;
        if (copy.phase === "entering") {
          copy.opacity = Math.min(1, copy.opacity + dt * 0.004);
          if (copy.opacity >= 1) copy.phase = "active";
        }
        if (age > 30000 && copy.phase === "active") copy.phase = "exiting";
        if (copy.phase === "exiting") {
          copy.opacity = Math.max(0, copy.opacity - dt * 0.001);
        }
        return copy;
      }).filter((i) => i.opacity > 0.01);
    });

    /* Engagement-cluster drifts — threats + counter-drones orbit together.
       Uses bounded oscillation (sin/cos) so they never leave the map. */
    const sec = now / 1000;
    setStaticDrifts({
      // Static threats — gentle drifts
      T_2319:      { dx: Math.sin(sec / 6) * 8 + Math.sin(sec / 15) * 12, dy: Math.cos(sec / 7) * 6 + Math.cos(sec / 18) * 10 },
      T_2320:      { dx: Math.sin(sec / 5) * 10 + Math.cos(sec / 12) * 8, dy: Math.cos(sec / 6.5) * 7 + Math.sin(sec / 20) * 12 },
      T_2321:      { dx: Math.sin(sec / 7) * 6 + Math.sin(sec / 16) * 10, dy: Math.cos(sec / 5) * 8 + Math.cos(sec / 14) * 10 },
      T_2323:      { dx: Math.sin(sec / 10) * 1, dy: Math.cos(sec / 12) * 0.8 },

      // ── Counter-drone systems ──
      CD_RADAR_01: { dx: Math.sin(sec / 25) * 1.5, dy: Math.cos(sec / 30) * 1 },
      CD_RFDET_04: { dx: Math.sin(sec / 22) * 1, dy: Math.cos(sec / 28) * 1.2 },
      CD_EOIR_05:  { dx: Math.sin(sec / 20) * 1.5, dy: Math.cos(sec / 24) * 1 },
      CD_JAMR_06:  { dx: Math.sin(sec / 3) * 1.5 + Math.sin(sec / 18) * 1, dy: Math.cos(sec / 3.5) * 1.2 + Math.cos(sec / 20) * 0.8 },
      // Interceptor — wide patrol (matches proximity calculation)
      CD_INTC_08:  { dx: Math.sin(sec / 4) * 45 + Math.cos(sec / 9) * 30, dy: Math.cos(sec / 5) * 40 + Math.sin(sec / 11) * 25 },
    });

    rafRef.current = requestAnimationFrame(tick);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [enabled, tick]);

  /* ---- Manual simulation actions ---- */
  const simInjectThreat = useCallback(() => {
    setThreats((prev) => [...prev, spawnThreat()]);
  }, []);

  const simUpdateThreat = useCallback(() => {
    setThreats((prev) => {
      const active = prev.filter((t) => t.phase !== "exiting" && !TERMINAL_STATES.includes(t.state));
      if (active.length === 0) return prev;
      const target = active[Math.floor(Math.random() * active.length)];
      return prev.map((t) =>
        t.id === target.id
          ? { ...t, vx: t.vx + randomBetween(-0.04, 0.04), vy: t.vy + randomBetween(-0.04, 0.04), heading: t.heading + randomBetween(-30, 30) }
          : t
      );
    });
  }, []);

  const simLostThreat = useCallback(() => {
    setThreats((prev) => {
      const active = prev.filter((t) => t.phase !== "exiting" && !TERMINAL_STATES.includes(t.state));
      if (active.length === 0) return prev;
      const target = active[Math.floor(Math.random() * active.length)];
      return prev.map((t) =>
        t.id === target.id ? { ...t, state: "Lost" as DroneMarkerState, stateChangedAt: Date.now() } : t
      );
    });
  }, []);

  const simCloseThreat = useCallback(() => {
    setThreats((prev) => {
      const terminal = prev.filter((t) => TERMINAL_STATES.includes(t.state) && t.phase !== "exiting");
      const active = terminal.length > 0 ? terminal : prev.filter((t) => t.phase !== "exiting");
      if (active.length === 0) return prev;
      const target = active[Math.floor(Math.random() * active.length)];
      return prev.map((t) => t.id === target.id ? { ...t, phase: "exiting" as const } : t);
    });
  }, []);

  const simIntelBurst = useCallback(() => {
    const cx = randomBetween(25, 75);
    const cy = randomBetween(25, 75);
    const count = Math.floor(randomBetween(3, 6));
    const burst: DynamicIntel[] = [];
    for (let i = 0; i < count; i++) {
      burst.push(spawnIntel(cx + randomBetween(-8, 8), cy + randomBetween(-8, 8)));
    }
    setIntels((prev) => [...prev, ...burst]);
  }, []);

  const simMissionActivation = useCallback(() => {
    // Placeholder — just injects a threat with a mission-like label for now
    simInjectThreat();
  }, [simInjectThreat]);

  const activeCount = threats.filter(
    (t) => t.phase !== "exiting" && !TERMINAL_STATES.includes(t.state)
  ).length;

  return {
    threats, intels, closedThreats, staticDrifts, activeCount,
    simInjectThreat, simUpdateThreat, simLostThreat, simCloseThreat,
    simIntelBurst, simMissionActivation,
  };
}

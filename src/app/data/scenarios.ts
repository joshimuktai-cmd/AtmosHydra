/**
 * Atmos Hydra pilot scenarios.
 *
 * Three preset threat scenarios the operator can play through. Each one
 * walks every drone in the scenario through the C-UAS Detection → Engagement
 * loop in synchronised steps:
 *
 *   1. Detected   — sensors pick up a return
 *   2. Classified — IFF call; drone marked Foe
 *   3. Broadcast  — all candidate C-UAS notified
 *   4. Locked     — one C-UAS assigned per drone
 *   5. Engaging   — engagement underway
 *   6. Cleared    — outcome recorded
 *
 * Scenarios are deliberately minimal so each step reads cleanly on the map.
 */

import type { SensorSource, UASTrack, EngagementPhase } from "./edge-atmos-pilot";

export type ScenarioId = "solo" | "pair" | "swarm";

export interface ScenarioDrone {
  /** Position the drone starts at (where it appears on first Detect tick) */
  lat: number;
  lng: number;
  altM: number;
  speedKmh: number;
  headingDeg: number;
  uasType: string;
  payloadKg: number;
  confidence: number;
  sources: SensorSource[];
  detectedByIds: string[];          // which sensor IDs picked it up
  assignedCuasId: string;           // which C-UAS gets the lock at Stage 4
  forecast: Array<{ lat: number; lng: number }>;
}

export interface Scenario {
  id: ScenarioId;
  label: string;
  description: string;
  drones: ScenarioDrone[];
}

export const SCENARIO_STEPS: EngagementPhase[] = [
  "Detected", "Classified", "Broadcast", "Locked", "Engaging", "Cleared",
];

export const SCENARIO_OUTCOMES = ["Neutralised", "Lost", "Escaped"] as const;

export const scenarios: Record<ScenarioId, Scenario> = {
  solo: {
    id: "solo",
    label: "Solo Strike",
    description: "Single drone heading for Pathankot. Cleanest path to demonstrate the full loop.",
    drones: [
      {
        lat: 32.380, lng: 74.760,
        altM: 900, speedKmh: 145, headingDeg: 120,
        uasType: "Bayraktar TB2 (probable)", payloadKg: 150,
        confidence: 0.87,
        sources: ["RADAR", "RF"],
        detectedByIds: ["RDR-1", "RF-1"],
        assignedCuasId: "CU0001",
        forecast: [
          { lat: 32.380, lng: 74.760 },
          { lat: 32.330, lng: 74.880 },
          { lat: 32.280, lng: 75.000 },
          { lat: 32.230, lng: 75.140 },
        ],
      },
    ],
  },

  pair: {
    id: "pair",
    label: "Recon Pair",
    description: "Two drones in formation — one toward Pathankot, one toward Adampur.",
    drones: [
      {
        lat: 32.300, lng: 74.700,
        altM: 1100, speedKmh: 130, headingDeg: 110,
        uasType: "Heron-class (probable)", payloadKg: 180,
        confidence: 0.83,
        sources: ["RADAR", "EO/IR"],
        detectedByIds: ["RDR-1", "EO-1"],
        assignedCuasId: "CU0001",
        forecast: [
          { lat: 32.300, lng: 74.700 },
          { lat: 32.260, lng: 74.860 },
          { lat: 32.220, lng: 75.020 },
        ],
      },
      {
        lat: 31.700, lng: 74.700,
        altM: 800, speedKmh: 120, headingDeg: 75,
        uasType: "ANKA-S (probable)", payloadKg: 200,
        confidence: 0.79,
        sources: ["RADAR", "RF"],
        detectedByIds: ["RDR-2", "RF-1"],
        assignedCuasId: "CU0003",
        forecast: [
          { lat: 31.700, lng: 74.700 },
          { lat: 31.770, lng: 74.880 },
          { lat: 31.830, lng: 75.060 },
        ],
      },
    ],
  },

  swarm: {
    id: "swarm",
    label: "Swarm Attack",
    description: "Four-drone swarm crossing the IB. Each C-UAS is assigned its closest hostile.",
    drones: [
      {
        lat: 32.380, lng: 74.700,
        altM: 950, speedKmh: 140, headingDeg: 125,
        uasType: "Bayraktar TB2 (probable)", payloadKg: 150,
        confidence: 0.86,
        sources: ["RADAR", "RF"],
        detectedByIds: ["RDR-1", "RF-1"],
        assignedCuasId: "CU0001",
        forecast: [
          { lat: 32.380, lng: 74.700 }, { lat: 32.330, lng: 74.840 },
          { lat: 32.280, lng: 74.980 }, { lat: 32.230, lng: 75.120 },
        ],
      },
      {
        lat: 32.180, lng: 74.660,
        altM: 1300, speedKmh: 165, headingDeg: 100,
        uasType: "Shahed-129 (probable)", payloadKg: 400,
        confidence: 0.81,
        sources: ["RADAR", "EO/IR"],
        detectedByIds: ["RDR-1", "EO-1"],
        assignedCuasId: "CU0004",
        forecast: [
          { lat: 32.180, lng: 74.660 }, { lat: 32.160, lng: 74.820 },
          { lat: 32.140, lng: 74.980 }, { lat: 32.110, lng: 75.140 },
        ],
      },
      {
        lat: 31.900, lng: 74.640,
        altM: 700, speedKmh: 110, headingDeg: 90,
        uasType: "Unknown MALE", payloadKg: 80,
        confidence: 0.72,
        sources: ["RADAR"],
        detectedByIds: ["RDR-2"],
        assignedCuasId: "CU0002",
        forecast: [
          { lat: 31.900, lng: 74.640 }, { lat: 31.900, lng: 74.800 },
          { lat: 31.900, lng: 74.960 }, { lat: 31.900, lng: 75.120 },
        ],
      },
      {
        lat: 31.620, lng: 74.700,
        altM: 1100, speedKmh: 130, headingDeg: 70,
        uasType: "ANKA-S (probable)", payloadKg: 200,
        confidence: 0.77,
        sources: ["RF", "EO/IR"],
        detectedByIds: ["RF-1", "EO-1"],
        assignedCuasId: "CU0003",
        forecast: [
          { lat: 31.620, lng: 74.700 }, { lat: 31.680, lng: 74.860 },
          { lat: 31.740, lng: 75.020 }, { lat: 31.800, lng: 75.180 },
        ],
      },
    ],
  },
};

/**
 * Build live UASTrack objects from a scenario at a given step.
 * Used by the map layer when scenario mode is active.
 */
export function buildScenarioTracks(scenario: Scenario, step: EngagementPhase): UASTrack[] {
  const now = Date.now();
  // At step 5+ the engagement ends — one outcome per drone (deterministic seed)
  const isCleared = step === "Cleared";

  return scenario.drones.map((d, idx) => {
    const candidateCuas = scenario.drones[idx].assignedCuasId;
    // For Broadcast and beyond, mark all CUAS as notified candidates
    const notified = ["CU0001", "CU0002", "CU0003", "CU0004"];
    const phaseIndex = SCENARIO_STEPS.indexOf(step);

    return {
      id: `SC-${scenario.id.toUpperCase()}-${idx + 1}`,
      lat: d.lat, lng: d.lng,
      altM: d.altM, speedKmh: d.speedKmh, headingDeg: d.headingDeg,
      sources: d.sources,
      classification: phaseIndex >= 1 ? "Foe" : "Unknown",
      confidence: d.confidence,
      uasType: d.uasType,
      rangeKm: 300,
      payloadKg: d.payloadKg,
      firstSeenMs: now, lastSeenMs: now,
      phase: step,
      detectedByIds: d.detectedByIds,
      notifiedCuasIds: phaseIndex >= 2 ? notified : undefined,
      lockedCuasId: phaseIndex >= 3 ? candidateCuas : undefined,
      forecast: phaseIndex >= 1 ? d.forecast : undefined,
      // At Cleared, attach an outcome via uasType label tweak
      // (the panel reads this off the scenario state, not the track)
      ...(isCleared ? {} : {}),
    } as UASTrack;
  });
}

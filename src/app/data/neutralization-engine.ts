/**
 * Atmos Hydra — Neutralization Computation Engine (Sections 18–19)
 *
 * Implements the formal EM field model and neutralization scoring
 * from the AOS architecture document. All formulas match the spec:
 *
 *  - EM field containment (range + azimuth + elevation)
 *  - Distance attenuation: I(R) = Ppeak / (1 + (R/R0)^α)
 *  - Directional gain: G(θ,φ) = cos^n(θ_offset) * cos^m(φ_offset)
 *  - Effective intensity: I_eff = I(R) * G(θ,φ) * F_match
 *  - Exposure accumulation: E(t+dt) = E(t) + I_eff * dt
 *  - Resistance: R = M_mat * (1−V_em) * (1+0.01*speed) * (1+0.001*altitude)
 *  - Score: S = (E * V_em) / Resist
 *  - Thresholds: S<8 → ENGAGED, 8≤S<16 → DISRUPTED, S≥16 → NEUTRALIZED
 */

// ===== TYPES =====

export type EngagementState = "CLEAR" | "ENGAGED" | "DISRUPTED" | "NEUTRALIZED";

export interface JammerPosition {
  x: number; // meters (local coord or projected)
  y: number;
  z: number;
}

export interface DronePosition {
  x: number;
  y: number;
  z: number;
}

export interface JammerParams {
  /** Peak transmitter power (Watts) */
  peakPower: number;
  /** Maximum operational range (meters) */
  maxRange: number;
  /** Reference distance R0 (meters) */
  referenceDistance: number;
  /** Attenuation coefficient α */
  attenuationCoeff: number;
  /** Azimuth coverage half-angle (degrees) — full = ±coverage/2 */
  azimuthCoverageDeg: number;
  /** Elevation coverage half-angle (degrees) */
  elevationCoverageDeg: number;
  /** Antenna type: directional or omnidirectional */
  antennaType: "directional" | "omnidirectional";
  /** Directional gain exponent n (azimuth) */
  gainExponentN: number;
  /** Directional gain exponent m (elevation) */
  gainExponentM: number;
  /** Supported frequencies — for F_match calculation */
  supportedFrequencies: string[];
}

export interface DroneParams {
  /** Speed in m/s */
  speed: number;
  /** Altitude in meters */
  altitude: number;
  /** EM vulnerability coefficient (0–1, higher = more vulnerable) */
  emVulnerabilityCoeff: number;
  /** Material robustness coefficient (typically 1.0–2.0) */
  materialRobustness: number;
  /** Communication frequency */
  communicationFrequency: string;
}

export interface EngagementSnapshot {
  /** Time step (seconds from start) */
  timeS: number;
  /** Distance between jammer and drone */
  distance: number;
  /** Signal intensity at distance */
  signalIntensity: number;
  /** Directional gain factor */
  directionalGain: number;
  /** Frequency match factor */
  frequencyMatch: number;
  /** Effective EM intensity */
  effectiveIntensity: number;
  /** Cumulative exposure */
  cumulativeExposure: number;
  /** Drone resistance */
  resistance: number;
  /** Neutralization score */
  neutralizationScore: number;
  /** Current state */
  state: EngagementState;
  /** Is drone inside EM field? */
  insideField: boolean;
}

// ===== CORE COMPUTATIONS =====

/** Compute Euclidean distance between jammer J and drone D */
export function computeDistance(j: JammerPosition, d: DronePosition): number {
  return Math.sqrt(
    (d.x - j.x) ** 2 +
    (d.y - j.y) ** 2 +
    (d.z - j.z) ** 2
  );
}

/** Compute horizontal azimuth angle (radians) */
export function computeAzimuth(j: JammerPosition, d: DronePosition): number {
  return Math.atan2(d.y - j.y, d.x - j.x);
}

/** Compute elevation angle (radians) */
export function computeElevation(j: JammerPosition, d: DronePosition): number {
  const horizontalDist = Math.sqrt((d.x - j.x) ** 2 + (d.y - j.y) ** 2);
  return Math.atan2(d.z - j.z, horizontalDist);
}

/** Check if drone is inside the EM field volume */
export function isInsideEMField(
  j: JammerPosition,
  d: DronePosition,
  params: JammerParams,
): boolean {
  const R = computeDistance(j, d);
  if (R > params.maxRange) return false;

  if (params.antennaType === "omnidirectional") return true;

  const azimuthDeg = (computeAzimuth(j, d) * 180) / Math.PI;
  const elevDeg = (computeElevation(j, d) * 180) / Math.PI;

  const azHalf = params.azimuthCoverageDeg / 2;
  const elHalf = params.elevationCoverageDeg / 2;

  return Math.abs(azimuthDeg) <= azHalf && Math.abs(elevDeg) <= elHalf;
}

/**
 * Distance attenuation (Section 18)
 * I(R) = Ppeak / (1 + (R / R0)^α)
 */
export function distanceAttenuation(
  R: number,
  peakPower: number,
  R0: number,
  alpha: number,
): number {
  return peakPower / (1 + (R / R0) ** alpha);
}

/**
 * Directional gain (Section 18)
 * G(θ,φ) = cos^n(θ_offset) * cos^m(φ_offset)
 * For omnidirectional: G = 1
 */
export function directionalGain(
  azimuthOffsetRad: number,
  elevationOffsetRad: number,
  n: number,
  m: number,
  antennaType: "directional" | "omnidirectional",
): number {
  if (antennaType === "omnidirectional") return 1;
  return Math.pow(Math.cos(azimuthOffsetRad), n) * Math.pow(Math.cos(elevationOffsetRad), m);
}

/**
 * Frequency match factor (Section 18)
 * F_match ∈ [0, 1] — 1.0 if jammer covers drone frequency, 0 otherwise.
 * Partial match possible for broadband jammers.
 */
export function frequencyMatchFactor(
  droneFreq: string,
  jammerFreqs: string[],
): number {
  const droneFreqLower = droneFreq.toLowerCase();
  // Exact or partial match
  for (const jf of jammerFreqs) {
    if (jf.toLowerCase().includes(droneFreqLower) || droneFreqLower.includes(jf.toLowerCase())) {
      return 1.0;
    }
  }
  // Multi-band jammers get partial match
  if (jammerFreqs.some((f) => f.toLowerCase().includes("multi"))) return 0.8;
  // Satellite / inertial — very resistant to RF jamming
  if (droneFreqLower.includes("satellite") || droneFreqLower.includes("inertial")) return 0.15;
  // Encrypted links — partial vulnerability
  if (droneFreqLower.includes("encrypted")) return 0.4;
  return 0;
}

/**
 * Effective EM intensity (Section 18)
 * I_eff = I(R) * G(θ,φ) * F_match
 */
export function effectiveIntensity(
  signalI: number,
  gain: number,
  fMatch: number,
): number {
  return signalI * gain * fMatch;
}

/**
 * Drone resistance (Section 19)
 * Resist = M_mat * (1 − V_em) * (1 + 0.01 * speed) * (1 + 0.001 * altitude)
 */
export function droneResistance(drone: DroneParams): number {
  return (
    drone.materialRobustness *
    (1 - drone.emVulnerabilityCoeff) *
    (1 + 0.01 * drone.speed) *
    (1 + 0.001 * drone.altitude)
  );
}

/**
 * Neutralization score (Section 19)
 * S = (E * V_em) / Resist
 */
export function neutralizationScore(
  cumulativeExposure: number,
  emVulnerability: number,
  resistance: number,
): number {
  if (resistance <= 0) return Infinity;
  return (cumulativeExposure * emVulnerability) / resistance;
}

/**
 * State from score (Section 19)
 * S < 8 → ENGAGED
 * 8 ≤ S < 16 → DISRUPTED
 * S ≥ 16 → NEUTRALIZED
 */
export function engagementStateFromScore(score: number): EngagementState {
  if (score < 8) return "ENGAGED";
  if (score < 16) return "DISRUPTED";
  return "NEUTRALIZED";
}

// ===== HIGH-LEVEL SIMULATION =====

/**
 * Simulate an engagement over time.
 * Returns an array of snapshots at each time step.
 *
 * @param jammerPos  Jammer origin position
 * @param dronePositions  Array of drone positions at each dt step
 * @param jammer  Jammer parameters
 * @param drone  Drone parameters
 * @param dt  Time step in seconds (default 1)
 */
export function simulateEngagement(
  jammerPos: JammerPosition,
  dronePositions: DronePosition[],
  jammer: JammerParams,
  drone: DroneParams,
  dt: number = 1,
): EngagementSnapshot[] {
  const snapshots: EngagementSnapshot[] = [];
  let cumulativeE = 0;

  for (let i = 0; i < dronePositions.length; i++) {
    const dPos = dronePositions[i];
    const R = computeDistance(jammerPos, dPos);
    const inside = isInsideEMField(jammerPos, dPos, jammer);

    const I_R = inside ? distanceAttenuation(R, jammer.peakPower, jammer.referenceDistance, jammer.attenuationCoeff) : 0;
    const azOff = computeAzimuth(jammerPos, dPos);
    const elOff = computeElevation(jammerPos, dPos);
    const G = inside ? directionalGain(azOff, elOff, jammer.gainExponentN, jammer.gainExponentM, jammer.antennaType) : 0;
    const F = frequencyMatchFactor(drone.communicationFrequency, jammer.supportedFrequencies);
    const I_eff = effectiveIntensity(I_R, G, F);

    // Exposure accumulates only while inside
    if (inside) {
      cumulativeE += I_eff * dt;
    }

    const resist = droneResistance(drone);
    const score = neutralizationScore(cumulativeE, drone.emVulnerabilityCoeff, resist);
    const state: EngagementState = inside ? engagementStateFromScore(score) : (cumulativeE > 0 ? "ENGAGED" : "CLEAR");

    snapshots.push({
      timeS: i * dt,
      distance: R,
      signalIntensity: I_R,
      directionalGain: G,
      frequencyMatch: F,
      effectiveIntensity: I_eff,
      cumulativeExposure: cumulativeE,
      resistance: resist,
      neutralizationScore: score,
      state,
      insideField: inside,
    });

    // Once neutralized, stop
    if (state === "NEUTRALIZED") break;
  }

  return snapshots;
}

// ===== SAMPLE SCENARIO (Section 19.1) =====
// DJI Mavic 3 vs DroneGun Tactical Jammer at 300m

export const sampleScenarioResult = (() => {
  const jammerPos: JammerPosition = { x: 0, y: 0, z: 0 };
  // Drone at 300m range, 120m altitude
  const dronePos: DronePosition[] = Array.from({ length: 10 }, (_, i) => ({
    x: 300, y: 0, z: 120,
  }));

  const jammer: JammerParams = {
    peakPower: 500,
    maxRange: 2000,
    referenceDistance: 100,
    attenuationCoeff: 2,
    azimuthCoverageDeg: 50,
    elevationCoverageDeg: 35,
    antennaType: "directional",
    gainExponentN: 2,
    gainExponentM: 2,
    supportedFrequencies: ["2.4 GHz", "5.8 GHz"],
  };

  const drone: DroneParams = {
    speed: 14,
    altitude: 120,
    emVulnerabilityCoeff: 0.92,
    materialRobustness: 1.2,
    communicationFrequency: "2.4 GHz",
  };

  return simulateEngagement(jammerPos, dronePos, jammer, drone, 1);
})();

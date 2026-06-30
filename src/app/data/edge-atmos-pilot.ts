/**
 * Atmos Hydra Pilot — single source of truth for the C-UAS Detection
 * to Engagement Loop demo.
 *
 * Scope constraints applied in seed data:
 *   • UAS range > 20 km
 *   • Altitude 50 – 2000 m AGL
 *   • UAS speed 50 – 200 km/h
 *   • Up to 6 friendly UAS, up to 4 foe UAS, up to 4 C-UAS assets
 *   • Sensors limited to Active Radar / Passive RF / Electro-Optical
 *
 * Classification rules (auto):
 *   1. Track has live GCS telemetry      → Friendly
 *   2. Track matches a planned flight    → Friendly
 *   3. Otherwise (and range > 20 km)     → Foe
 *   4. Insufficient data to classify     → Unknown
 */

export type SensorSource = "RADAR" | "RF" | "EO/IR";
export type Classification = "Friendly" | "Foe" | "Unknown";
export type Readiness = "High" | "Medium" | "Low";
export type VPCriticality = "Critical" | "High" | "Medium";

/** Engagement loop stage — drives the map animation per threat */
export type EngagementPhase =
  | "Detected"      // raw sensor return, not yet classified
  | "Classified"    // friend/foe call made
  | "Broadcast"     // all candidate C-UAS notified
  | "Locked"        // one C-UAS assigned, others stand down
  | "Engaging"      // active engagement
  | "Cleared";      // post-engagement, ready to archive

/* =====================================================================
   TRACKS — fused UAS contacts from sensor pipeline
   ===================================================================== */
export interface Waypoint {
  lat: number; lng: number;
  altM: number;
  sphereRadiusKm: number;        // visualisation hint — translucent sphere around WP
  label: string;
}

export interface UASTrack {
  id: string;
  callsign?: string;            // only for Friendly (from GCS telemetry)
  lat: number;
  lng: number;
  altM: number;                  // metres AGL, clamped 50–2000
  speedKmh: number;              // 50–200
  headingDeg: number;            // 0–360
  sources: SensorSource[];       // which sensors contributed
  classification: Classification;
  confidence: number;            // 0..1
  uasType: string;               // "Bayraktar TB2", "Heron Mk2", etc.
  rangeKm: number;               // operational range, > 20
  payloadKg?: number;
  firstSeenMs: number;
  lastSeenMs: number;
  hasGcsTelemetry?: boolean;     // Friendly rule 1
  matchedPlan?: string;          // Friendly rule 2 — task ID
  waypoints?: Waypoint[];        // flight programme — only for Friendly
  trail?: Array<{ lat: number; lng: number }>; // last N positions for drone trail

  // Engagement-loop lifecycle (Foe / Unknown only)
  phase?: EngagementPhase;
  notifiedCuasIds?: string[];     // candidate set during Broadcast
  lockedCuasId?: string;          // chosen engager once phase ≥ Locked
  detectedByIds?: string[];       // sensor IDs that produced the initial fix

  // Forecast threat path (Foe only) — projected positions ahead
  forecast?: Array<{ lat: number; lng: number }>;
}

/* =====================================================================
   SENSORS — emitters of the detection pings on the map
   ===================================================================== */
export interface SensorEmitter {
  id: string;
  name: string;
  kind: SensorSource;
  lat: number;
  lng: number;
  rangeKm: number;
}

export const sensors: SensorEmitter[] = [
  { id: "RDR-1", name: "Pathankot Acquisition Radar", kind: "RADAR", lat: 32.225, lng: 75.650, rangeKm: 60 },
  { id: "RDR-2", name: "Adampur Acquisition Radar",   kind: "RADAR", lat: 31.440, lng: 75.760, rangeKm: 50 },
  { id: "RF-1",  name: "Jalandhar Passive RF",        kind: "RF",    lat: 31.330, lng: 75.580, rangeKm: 35 },
  { id: "EO-1",  name: "Mukerian EO/IR Mast",            kind: "EO/IR",    lat: 31.955, lng: 75.625, rangeKm: 18 },
];

/* Ground Control Stations — friendly + intel-derived foe. */
export interface GroundStation {
  id: string; name: string; lat: number; lng: number; side: "friendly" | "foe";
}
export const groundStations: GroundStation[] = [
  { id: "GCS-1",  name: "Adampur GCS",        lat: 31.560, lng: 75.470, side: "friendly" },
  { id: "E-GCS-1", name: "Suspected hostile GCS", lat: 32.330, lng: 75.910, side: "foe" },
];

/* =====================================================================
   EW WAVE FAMILIES — 9 canonical shapes from Atmos Hydra catalogue
   ===================================================================== */
export type WaveFamilyId = "M1" | "M2" | "M3" | "M4" | "M5" | "M6" | "M7" | "M8" | "M9";

export interface WaveFamily {
  id: WaveFamilyId;
  name: string;
  geometry: "Cone" | "Sector" | "Beam" | "Hemisphere";
  distribution: "Centerline" | "Layered" | "Radial";
  behaviour: "Static" | "Hold" | "Sweep" | "Pulse";
  rangeM: number;
  azDeg: number;
  elDeg: number;
}

export const WAVE_FAMILIES: Record<WaveFamilyId, WaveFamily> = {
  M1: { id: "M1", name: "Fixed Directional Beam",     geometry: "Cone",       distribution: "Centerline", behaviour: "Static", rangeM: 3000, azDeg: 40,  elDeg: 30 },
  M2: { id: "M2", name: "Tracking Beam",              geometry: "Cone",       distribution: "Centerline", behaviour: "Hold",   rangeM: 3000, azDeg: 40,  elDeg: 30 },
  M3: { id: "M3", name: "Sweeping Sector Scan",       geometry: "Sector",     distribution: "Centerline", behaviour: "Sweep",  rangeM: 5000, azDeg: 90,  elDeg: 60 },
  M4: { id: "M4", name: "Layered Sector Control",     geometry: "Sector",     distribution: "Layered",    behaviour: "Static", rangeM: 5000, azDeg: 90,  elDeg: 60 },
  M5: { id: "M5", name: "Adaptive Sector Sweep",      geometry: "Sector",     distribution: "Layered",    behaviour: "Sweep",  rangeM: 5000, azDeg: 90,  elDeg: 60 },
  M6: { id: "M6", name: "Precision Beam Strike",      geometry: "Beam",       distribution: "Centerline", behaviour: "Hold",   rangeM: 2500, azDeg: 2,   elDeg: 2  },
  M7: { id: "M7", name: "Pulsed Beam Strike",         geometry: "Beam",       distribution: "Centerline", behaviour: "Pulse",  rangeM: 2500, azDeg: 2,   elDeg: 2  },
  M8: { id: "M8", name: "Static Dome Coverage",       geometry: "Hemisphere", distribution: "Radial",     behaviour: "Static", rangeM: 4000, azDeg: 360, elDeg: 90 },
  M9: { id: "M9", name: "Reinforced Dome Layering",   geometry: "Hemisphere", distribution: "Layered",    behaviour: "Static", rangeM: 4000, azDeg: 360, elDeg: 90 },
};

/** Magenta wave colour from final.html */
export const WAVE_COLOR = "#BF00FF";

/* =====================================================================
   VULNERABLE POINTS / AREAS
   ===================================================================== */
export interface VulnerablePoint {
  id: string;
  name: string;
  lat: number;
  lng: number;
  criticality: VPCriticality;
  category: "Command" | "Logistics" | "Airfield" | "Comms" | "Power";
  // Optional enrichment (geo / protection / governance)
  elevationM?: number;
  protectionRadiusM?: number;
  noFlyCeilingM?: number;
  defendedSector?: string;
  custodian?: string;
  pointOfContact?: string;
  remarks?: string;
}

export interface VulnerableArea {
  id: string;
  name: string;
  criticality: VPCriticality;
  polygon: Array<{ lat: number; lng: number }>;
  // Optional enrichment
  areaType?: string;
  approxAreaKm2?: number;
  noFlyCeilingM?: number;
  custodian?: string;
  pointOfContact?: string;
  remarks?: string;
}

/* =====================================================================
   C-UAS INVENTORY (Weapon Assignment view source)
   ===================================================================== */
export interface CUASInventoryItem {
  id: string;
  name: string;
  lat: number;
  lng: number;
  type: "Soft Kill" | "Hard Kill" | "Hybrid";
  bands: string[];               // RF bands jammed (Soft Kill)
  rangeKm: number;
  readiness: Readiness;
  ammoOrCapacity?: string;       // "12 rounds", "100% capacity"
  status: "Online" | "Offline" | "Maintenance";
  method: "RF Jamming" | "GPS Spoofing" | "Net Capture" | "Kinetic Interceptor" | "Laser DEW" | "Cyber Takeover";
  wave: WaveFamilyId;            // visual wave family (M1–M9)
  bearingDeg: number;            // pointing direction for Cone / Sector / Beam
}

/* =====================================================================
   ENGAGEMENT MODES
   ===================================================================== */
export type WeaponMode = "Weapon Free" | "Weapon Tight";

/* =====================================================================
   SEED DATA — Pathankot / Jalandhar theatre
   Bounds approx: lat 31.5 – 32.5 N, lng 74.7 – 75.9 E
   ===================================================================== */
const now = Date.now();

export const tracks: UASTrack[] = [
  /* ───────── 6 FRIENDLY UAS (telemetry live) ───────── */
  {
    id: "FR-1", callsign: "Enfield-1", lat: 31.580, lng: 75.480,
    altM: 1200, speedKmh: 120, headingDeg: 45,
    sources: ["RADAR", "RF"], classification: "Friendly", confidence: 0.99,
    uasType: "Heron Mk2", rangeKm: 350, payloadKg: 250,
    firstSeenMs: now - 4500000, lastSeenMs: now,
    hasGcsTelemetry: true, matchedPlan: "FT-1024",
    waypoints: [
      { lat: 31.480, lng: 75.360, altM: 1000, sphereRadiusKm: 1.2, label: "WP1" },
      { lat: 31.580, lng: 75.480, altM: 1200, sphereRadiusKm: 2.0, label: "WP2" },
      { lat: 31.720, lng: 75.560, altM: 1400, sphereRadiusKm: 2.5, label: "WP3" },
      { lat: 31.840, lng: 75.500, altM: 1300, sphereRadiusKm: 2.2, label: "WP4" },
      { lat: 31.910, lng: 75.380, altM: 1100, sphereRadiusKm: 1.6, label: "WP5" },
    ],
    trail: [
      { lat: 31.470, lng: 75.350 }, { lat: 31.510, lng: 75.395 },
      { lat: 31.545, lng: 75.435 }, { lat: 31.580, lng: 75.480 },
    ],
  },
  {
    id: "FR-2", callsign: "Falcon-3", lat: 31.380, lng: 75.760,
    altM: 1800, speedKmh: 150, headingDeg: 90,
    sources: ["RADAR", "RF", "EO/IR"], classification: "Friendly", confidence: 0.97,
    uasType: "Hermes 900", rangeKm: 1000, payloadKg: 350,
    firstSeenMs: now - 6300000, lastSeenMs: now,
    hasGcsTelemetry: true, matchedPlan: "FT-1027",
    waypoints: [
      { lat: 31.300, lng: 75.620, altM: 1500, sphereRadiusKm: 1.5, label: "WP1" },
      { lat: 31.380, lng: 75.760, altM: 1800, sphereRadiusKm: 2.6, label: "WP2" },
      { lat: 31.470, lng: 75.900, altM: 1700, sphereRadiusKm: 2.4, label: "WP3" },
      { lat: 31.530, lng: 76.020, altM: 1500, sphereRadiusKm: 1.8, label: "WP4" },
    ],
    trail: [
      { lat: 31.300, lng: 75.620 }, { lat: 31.340, lng: 75.690 },
      { lat: 31.380, lng: 75.760 },
    ],
  },
  {
    id: "FR-3", callsign: "Cobra-7", lat: 32.180, lng: 75.640,
    altM: 900, speedKmh: 105, headingDeg: 220,
    sources: ["RADAR", "RF"], classification: "Friendly", confidence: 0.96,
    uasType: "Nishant", rangeKm: 160, payloadKg: 45,
    firstSeenMs: now - 3000000, lastSeenMs: now,
    hasGcsTelemetry: true, matchedPlan: "FT-1031",
  },
  {
    id: "FR-4", callsign: "Dagger-2", lat: 31.770, lng: 75.920,
    altM: 1500, speedKmh: 175, headingDeg: 60,
    sources: ["RF", "EO/IR"], classification: "Friendly", confidence: 0.95,
    uasType: "TAPAS-BH", rangeKm: 250, payloadKg: 350,
    firstSeenMs: now - 9000000, lastSeenMs: now,
    hasGcsTelemetry: true, matchedPlan: "FT-1042",
  },
  {
    id: "FR-5", callsign: "Viper-4", lat: 31.940, lng: 75.180,
    altM: 500, speedKmh: 80, headingDeg: 180,
    sources: ["RF"], classification: "Friendly", confidence: 0.92,
    uasType: "Switch UAV", rangeKm: 60, payloadKg: 5,
    firstSeenMs: now - 1500000, lastSeenMs: now,
    hasGcsTelemetry: true, matchedPlan: "FT-1055",
  },
  {
    id: "FR-6", callsign: "Sentry-9", lat: 31.480, lng: 75.310,
    altM: 1700, speedKmh: 145, headingDeg: 110,
    sources: ["RADAR", "EO/IR"], classification: "Friendly", confidence: 0.94,
    uasType: "Rustom-II", rangeKm: 250, payloadKg: 350,
    firstSeenMs: now - 5400000, lastSeenMs: now,
    hasGcsTelemetry: true, matchedPlan: "FT-1058",
  },

  // Default map shows only Friendly UAS. Foes appear via Scenario Mode.
];

/* =====================================================================
   VULNERABLE POINTS — 4 critical assets in the theatre
   ===================================================================== */
export const vulnerablePoints: VulnerablePoint[] = [
  {
    id: "VP-1", name: "Pathankot AB", lat: 32.234, lng: 75.634,
    criticality: "Critical", category: "Airfield",
  },
  {
    id: "VP-2", name: "Jalandhar Cantt", lat: 31.326, lng: 75.576,
    criticality: "Critical", category: "Command",
  },
  {
    id: "VP-3", name: "Adampur AB", lat: 31.430, lng: 75.760,
    criticality: "High", category: "Airfield",
  },
  {
    id: "VP-4", name: "Mukerian Power", lat: 31.953, lng: 75.617,
    criticality: "Medium", category: "Power",
  },
];

/* =====================================================================
   VULNERABLE AREAS — 2 large protected polygons
   ===================================================================== */
export const vulnerableAreas: VulnerableArea[] = [
  {
    id: "VA-1", name: "Pathankot Sector NFZ", criticality: "Critical",
    polygon: [
      { lat: 32.310, lng: 75.560 },
      { lat: 32.310, lng: 75.760 },
      { lat: 32.160, lng: 75.760 },
      { lat: 32.160, lng: 75.560 },
    ],
  },
  {
    id: "VA-2", name: "Jalandhar Defensive Zone", criticality: "High",
    polygon: [
      { lat: 31.420, lng: 75.480 },
      { lat: 31.420, lng: 75.680 },
      { lat: 31.230, lng: 75.680 },
      { lat: 31.230, lng: 75.480 },
    ],
  },
];

/* =====================================================================
   C-UAS INVENTORY — 4 assets with readiness
   ===================================================================== */
export const cuasInventory: CUASInventoryItem[] = [
  {
    id: "CU0001", name: "MPCDS · Pathankot", lat: 32.220, lng: 75.640,
    type: "Soft Kill", method: "RF Jamming",
    bands: ["GPS L1", "GPS L2", "ISM 2.4", "ISM 5.8"],
    rangeKm: 8, readiness: "High",
    ammoOrCapacity: "100% capacity", status: "Online",
    wave: "M3", bearingDeg: 270,                  // Sweeping Sector Scan, west-facing
  },
  {
    id: "CU0002", name: "IDDIS · Jalandhar", lat: 31.330, lng: 75.580,
    type: "Hybrid", method: "Net Capture",
    bands: ["ISM 2.4", "ISM 5.8"],
    rangeKm: 3, readiness: "Medium",
    ammoOrCapacity: "6 nets · 50%", status: "Online",
    wave: "M8", bearingDeg: 0,                    // Static Dome Coverage
  },
  {
    id: "CU0003", name: "DSS · Adampur", lat: 31.435, lng: 75.755,
    type: "Soft Kill", method: "GPS Spoofing",
    bands: ["GPS L1", "GPS L2"],
    rangeKm: 12, readiness: "High",
    ammoOrCapacity: "100% capacity", status: "Online",
    wave: "M1", bearingDeg: 290,                  // Fixed Directional Beam, NW
  },
  {
    id: "CU0004", name: "DJR · Mukerian", lat: 31.950, lng: 75.620,
    type: "Hard Kill", method: "Kinetic Interceptor",
    bands: [],
    rangeKm: 5, readiness: "Low",
    ammoOrCapacity: "2 rounds remaining", status: "Online",
    wave: "M6", bearingDeg: 310,                  // Precision Beam Strike, NW
  },
];

/* =====================================================================
   CONSTANTS
   ===================================================================== */
export const PILOT_CONSTRAINTS = {
  uasMinRangeKm: 20,
  uasMinAltM: 50,
  uasMaxAltM: 2000,
  uasMinSpeedKmh: 50,
  uasMaxSpeedKmh: 200,
  maxFriendly: 6,
  maxFoe: 4,
  maxCuas: 4,
  maxActiveTotal: 4,
} as const;

/* =====================================================================
   COLOR PALETTE — classification + criticality
   ===================================================================== */
export const CLASS_COLOR: Record<Classification, string> = {
  Friendly: "#10b981",
  Foe:      "#dc2626",
  Unknown:  "#f59e0b",
};

export const CRIT_COLOR: Record<VPCriticality, string> = {
  Critical: "#dc2626",
  High:     "#f97316",
  Medium:   "#f59e0b",
};

export const READINESS_COLOR: Record<Readiness, string> = {
  High:   "#10b981",
  Medium: "#f59e0b",
  Low:    "#dc2626",
};

/* =====================================================================
   MAP PROJECTION — shared lat/lng → percentage box used by both
   EdgeAtmosLayers and any future overlay components.
   ===================================================================== */
export const MAP_BOUNDS = { latMin: 30.8, latMax: 32.6, lngMin: 74.5, lngMax: 76.5 };

export function projectToPct(lat: number, lng: number): { x: number; y: number } {
  const x = ((lng - MAP_BOUNDS.lngMin) / (MAP_BOUNDS.lngMax - MAP_BOUNDS.lngMin)) * 100;
  const y = ((MAP_BOUNDS.latMax - lat) / (MAP_BOUNDS.latMax - MAP_BOUNDS.latMin)) * 100;
  return { x, y };
}

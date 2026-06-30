/**
 * Enemy-element overlay data for the Map.
 *
 * Phase-1 Pilot picture: a fixed Punjab AOR with a notional International
 * Border (IB) running NW→SE and a small set of assessed enemy elements
 * sitting just across that border. These are intel-driven references that
 * the operator may toggle in the Layers popover — clearly distinguished
 * from live tracked objects and from own-force protected sites.
 *
 * See Map Visualisation Reference v2.0 §1, §4, §5.
 */

export type EnemyStatus = "Tentative" | "Assessed" | "Confirmed";

export interface EnemyCuas {
  id: string;
  name: string;
  type: string;          // "RF Jammer", "Kinetic", "GNSS Spoofer", "Surveillance"
  lat: number;
  lng: number;
  rangeKm: number;
  bearingDeg?: number;   // sector orientation when applicable
  status: EnemyStatus;
  confidence: number;    // 0..1
  sourceType: "HUMINT" | "SIGINT" | "IMINT" | "OSINT" | "GEOINT";
}

export interface EnemyVp {
  id: string;
  name: string;
  type: string;          // "Command", "Logistics", "Comms", "Power", "Airfield"
  lat: number;
  lng: number;
  status: EnemyStatus;
  confidence: number;
  sourceType: "HUMINT" | "SIGINT" | "IMINT" | "OSINT" | "GEOINT";
}

export interface EnemyVa {
  id: string;
  name: string;
  type: string;          // "Staging", "Logistics corridor", "Buffer", "Restricted"
  polygon: Array<{ lat: number; lng: number }>;
  status: EnemyStatus;
  confidence: number;
  sourceType: "HUMINT" | "SIGINT" | "IMINT" | "OSINT" | "GEOINT";
}

/** Notional International Border line. Lat/lng pairs in operational order
 *  (NW corner → SE corner of the pilot AOR). */
export const INTERNATIONAL_BORDER: Array<{ lat: number; lng: number }> = [
  { lat: 32.610, lng: 74.350 },
  { lat: 32.520, lng: 74.480 },
  { lat: 32.420, lng: 74.560 },
  { lat: 32.330, lng: 74.640 },
  { lat: 32.240, lng: 74.720 },
  { lat: 32.150, lng: 74.820 },
  { lat: 32.040, lng: 74.940 },
  { lat: 31.910, lng: 75.060 },
];

/** Own-force jurisdiction boundary polygon — closed shape east of the IB. */
export const JURISDICTION_POLYGON: Array<{ lat: number; lng: number }> = [
  { lat: 32.610, lng: 74.350 },
  { lat: 31.910, lng: 75.060 },
  { lat: 31.700, lng: 75.350 },
  { lat: 31.700, lng: 76.000 },
  { lat: 32.500, lng: 76.000 },
  { lat: 32.700, lng: 75.000 },
];

const ENEMY_CUAS: EnemyCuas[] = [
  { id: "E-CUAS-01", name: "Sialkot Bn HQ EW",   type: "RF Jammer",     lat: 32.482, lng: 74.535, rangeKm: 12, bearingDeg: 110, status: "Assessed",  confidence: 0.78, sourceType: "SIGINT" },
  { id: "E-CUAS-02", name: "Shakargarh AD post", type: "Kinetic",       lat: 32.265, lng: 74.978, rangeKm:  8, bearingDeg:  90, status: "Confirmed", confidence: 0.91, sourceType: "HUMINT" },
  { id: "E-CUAS-03", name: "Daska mobile EW",    type: "GNSS Spoofer",  lat: 32.330, lng: 74.348, rangeKm: 10, bearingDeg: 135, status: "Tentative", confidence: 0.52, sourceType: "OSINT"  },
  { id: "E-CUAS-04", name: "Pasrur radar mast",  type: "Surveillance",  lat: 32.260, lng: 74.671, rangeKm: 25, bearingDeg:  60, status: "Assessed",  confidence: 0.66, sourceType: "IMINT"  },
];

const ENEMY_VPS: EnemyVp[] = [
  { id: "E-VP-01", name: "Pasrur supply node", type: "Logistics", lat: 32.262, lng: 74.673, status: "Assessed",  confidence: 0.74, sourceType: "HUMINT" },
  { id: "E-VP-02", name: "Sialkot HQ",         type: "Command",   lat: 32.480, lng: 74.529, status: "Confirmed", confidence: 0.95, sourceType: "SIGINT" },
  { id: "E-VP-03", name: "Daska radio mast",   type: "Comms",     lat: 32.331, lng: 74.349, status: "Tentative", confidence: 0.41, sourceType: "OSINT"  },
];

const ENEMY_VAS: EnemyVa[] = [
  {
    id: "E-VA-01", name: "Shakargarh staging zone", type: "Staging",
    polygon: [
      { lat: 32.290, lng: 74.940 }, { lat: 32.290, lng: 75.020 },
      { lat: 32.200, lng: 75.020 }, { lat: 32.200, lng: 74.940 },
    ],
    status: "Assessed", confidence: 0.68, sourceType: "IMINT",
  },
  {
    id: "E-VA-02", name: "Sialkot logistics corridor", type: "Logistics corridor",
    polygon: [
      { lat: 32.510, lng: 74.490 }, { lat: 32.510, lng: 74.610 },
      { lat: 32.420, lng: 74.610 }, { lat: 32.420, lng: 74.490 },
    ],
    status: "Tentative", confidence: 0.47, sourceType: "OSINT",
  },
];

export function getEnemyCuas(): EnemyCuas[] { return ENEMY_CUAS; }
export function getEnemyVps():  EnemyVp[]   { return ENEMY_VPS; }
export function getEnemyVas():  EnemyVa[]   { return ENEMY_VAS; }

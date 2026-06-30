/**
 * Sensor TYPE catalogue — Atmos Web spec §10.5 (folded into Catalogue).
 *
 * Sensor types live alongside UAS Type and C-UAS Type in the Catalogue
 * module. Each integrated sensor instance in Inventory references a type
 * from here.
 */

export type SensorKind = "RADAR" | "RF" | "EO/IR";

export interface SensorType {
  // Identity
  id: string;             // "SEN-RDR-PIRADA"
  typeName: string;       // "Pirada Acquisition Radar"
  make: string;           // surfaced as Manufacturer
  model: string;
  kind: SensorKind;       // surfaced as Type
  country?: string;       // owning/operating country
  internalRef?: string;
  deployment?: string;    // Fixed mast | Vehicle-mounted | ...
  // Physical
  weightKg?: number;
  lengthMm?: number;
  breadthMm?: number;
  heightMm?: number;
  // Specifications
  typicalRangeKm: number;
  azimuthCoverageDeg: number;   // 360 for omni (Coverage Az)
  elevationCoverageDeg?: number; // Coverage El
  fieldOfViewNote?: string;
  // Engagement / Integration
  outputProtocol: string;       // e.g. "Asterix CAT-48"
  dataFormat?: string;
  // Operational
  powerSource?: string;
  deploymentNote?: string;
  // Governance
  source?: string;              // authority / approval
  notes?: string;
}

/** Mutable in-memory store + pub-sub. Pilot Admin create/edit flows mutate it. */
let _sensorTypes: SensorType[] = [
  {
    id: "SEN-RDR-PIRADA",
    typeName: "Pirada Acquisition Radar",
    make: "BEL", model: "Pirada-Mk2",
    kind: "RADAR",
    internalRef: "BEL-PIR-MK2",
    typicalRangeKm: 60,
    azimuthCoverageDeg: 360,
    elevationCoverageDeg: 30,
    fieldOfViewNote: "Hemispherical acquisition radar with rotating S-band antenna",
    outputProtocol: "Asterix CAT-48",
    dataFormat: "Asterix UAP",
    powerSource: "Mains AC / generator 30 kVA",
    deploymentNote: "Pedestal-mounted, fixed or vehicle-towed",
    source: "BEL Bangalore",
    notes: "Primary acquisition layer for the pilot AOR",
  },
  {
    id: "SEN-RDR-ASLESHA",
    typeName: "Aslesha Short-range Radar",
    make: "DRDO LRDE", model: "Aslesha-3D",
    kind: "RADAR",
    internalRef: "LRDE-ASL-3D",
    typicalRangeKm: 50,
    azimuthCoverageDeg: 360,
    elevationCoverageDeg: 25,
    fieldOfViewNote: "3D short-range acquisition radar, hostile UAS scope",
    outputProtocol: "Asterix CAT-48",
    powerSource: "Vehicle 24V + APU",
    deploymentNote: "Vehicle-mounted, mobile",
    source: "DRDO LRDE",
  },
  {
    id: "SEN-RF-SAMYUKTA",
    typeName: "Samyukta Passive RF",
    make: "DLRL", model: "Samyukta-Lite",
    kind: "RF",
    internalRef: "DLRL-SMY-L",
    typicalRangeKm: 35,
    azimuthCoverageDeg: 360,
    fieldOfViewNote: "Passive RF interceptor covering 70 MHz – 6 GHz",
    outputProtocol: "AMQP",
    dataFormat: "JSON over AMQP 1.0",
    powerSource: "Mains AC",
    deploymentNote: "Static mast, antenna array",
    source: "DRDO DLRL",
    notes: "Identifies UAS control links by RF fingerprint",
  },
  {
    id: "SEN-EO-DRISHTI",
    typeName: "Drishti EO/IR Mast",
    make: "Tonbo Imaging", model: "Drishti-MWIR",
    kind: "EO/IR",
    internalRef: "TONBO-DSH-MW",
    typicalRangeKm: 18,
    azimuthCoverageDeg: 360,
    elevationCoverageDeg: 90,
    fieldOfViewNote: "EO/IR mast with MWIR + colour day camera, slew-to-cue",
    outputProtocol: "RTSP",
    dataFormat: "H.265 video + MISB KLV metadata",
    powerSource: "Mains AC / solar hybrid",
    deploymentNote: "Mast or vehicle mount, slew-to-cue from RASP",
    source: "Tonbo Imaging",
  },
  {
    id: "SEN-RDR-INDRA",
    typeName: "Indra-II Surveillance Radar",
    make: "BEL", model: "Indra-II",
    kind: "RADAR",
    internalRef: "BEL-INDRA-2",
    typicalRangeKm: 90,
    azimuthCoverageDeg: 360,
    elevationCoverageDeg: 40,
    fieldOfViewNote: "Long-range D-band primary surveillance radar with MTI processing",
    outputProtocol: "Asterix CAT-34/48",
    dataFormat: "Asterix multi-category UAP",
    powerSource: "Mains AC, 45 kVA",
    deploymentNote: "Fixed installation with hardened shelter and tower",
    source: "BEL Bangalore",
    notes: "Wide-area acquisition layer; cues short-range radars",
  },
  {
    id: "SEN-RDR-SWORDFISH",
    typeName: "Swordfish LRTR",
    make: "DRDO LRDE", model: "Swordfish-LR",
    kind: "RADAR",
    internalRef: "LRDE-SWF-LR",
    typicalRangeKm: 200,
    azimuthCoverageDeg: 360,
    elevationCoverageDeg: 70,
    fieldOfViewNote: "L-band AESA long-range tracking radar — high-altitude cueing",
    outputProtocol: "Asterix CAT-48",
    dataFormat: "Asterix UAP",
    powerSource: "Mains AC, 80 kVA",
    deploymentNote: "Fixed strategic installation",
    source: "DRDO LRDE",
    notes: "Strategic-tier sensor; only one or two per AOR",
  },
  {
    id: "SEN-RF-DIVYA-DRISHTI",
    typeName: "Divya-Drishti SIGINT Suite",
    make: "DLRL", model: "DD-Compact",
    kind: "RF",
    internalRef: "DLRL-DD-CMP",
    typicalRangeKm: 50,
    azimuthCoverageDeg: 360,
    elevationCoverageDeg: 90,
    fieldOfViewNote: "Wide-band SIGINT array covering 30 MHz – 18 GHz",
    outputProtocol: "AMQP",
    dataFormat: "Protobuf over AMQP 1.0",
    powerSource: "Mains AC + UPS",
    deploymentNote: "Containerised, vehicle-towed",
    source: "DRDO DLRL",
    notes: "Detects swarm controller links and burst telemetry",
  },
  {
    id: "SEN-RF-RAVI",
    typeName: "Ravi Direction Finder",
    make: "BEL", model: "Ravi-DF",
    kind: "RF",
    internalRef: "BEL-RAVI-DF",
    typicalRangeKm: 25,
    azimuthCoverageDeg: 360,
    fieldOfViewNote: "Cylindrical DF array with 8-element azimuth resolution",
    outputProtocol: "AMQP",
    dataFormat: "JSON over AMQP 1.0",
    powerSource: "Mains AC / vehicle 24V",
    deploymentNote: "Pole-mounted, mobile",
    source: "BEL Hyderabad",
  },
  {
    id: "SEN-EO-NETRA-EO",
    typeName: "Netra EO/IR Tracker",
    make: "Optronics India", model: "Netra-Lite",
    kind: "EO/IR",
    internalRef: "OPT-NTR-L",
    typicalRangeKm: 12,
    azimuthCoverageDeg: 360,
    elevationCoverageDeg: 80,
    fieldOfViewNote: "Daylight + LWIR pan/tilt tracker, AI-assisted classification",
    outputProtocol: "RTSP",
    dataFormat: "H.264 video + ONVIF metadata",
    powerSource: "Mains AC / 24V battery",
    deploymentNote: "Pole or vehicle mount",
    source: "Optronics India",
  },
];

const _subs = new Set<() => void>();
function notify() { _subs.forEach((fn) => fn()); }

// Demo-only: pad the seed list to ≥15 entries by cloning templates.
while (_sensorTypes.length < 15) {
  const i = _sensorTypes.length;
  const template = _sensorTypes[i % 9];
  _sensorTypes.push({
    ...template,
    id: `${template.id}-${i + 1}`,
    typeName: `${template.typeName} Mk${(i % 5) + 1}`,
  });
}

// Country-of-origin seeding. Indian makers (BEL/DRDO/DLRL/Tonbo/Optronics)
// stay "India"; anything else gets a deterministic neighbour spread.
const _SENSOR_COUNTRIES = [
  "India", "Pakistan", "Bangladesh", "China",
  "Nepal", "Bhutan", "Myanmar", "Sri Lanka", "Afghanistan",
];
for (const s of _sensorTypes) {
  if (s.country != null) continue;
  const m = s.make.toLowerCase();
  const indian =
    m.includes("bel") || m.includes("drdo") || m.includes("lrde") ||
    m.includes("dlrl") || m.includes("tonbo") || m.includes("optronics") ||
    m.includes("india");
  if (indian) { s.country = "India"; continue; }
  let h = 0;
  for (let i = 0; i < s.id.length; i++) h = (h * 31 + s.id.charCodeAt(i)) >>> 0;
  s.country = (h % 2 === 0) ? "India" : _SENSOR_COUNTRIES[1 + (h % 8)];
}

export const sensorTypes = _sensorTypes;     // legacy alias for read-only consumers

export function getSensorTypes(): SensorType[] { return _sensorTypes; }
export function subscribeSensorTypes(fn: () => void): () => void {
  _subs.add(fn);
  return () => { _subs.delete(fn); };
}
export function upsertSensorType(rec: SensorType): void {
  const i = _sensorTypes.findIndex((t) => t.id === rec.id);
  if (i === -1) _sensorTypes.unshift(rec);
  else _sensorTypes[i] = rec;
  notify();
}
export function removeSensorType(id: string): void {
  const i = _sensorTypes.findIndex((t) => t.id === id);
  if (i !== -1) _sensorTypes.splice(i, 1);
  notify();
}
export function getSensorTypeById(id: string): SensorType | undefined {
  return _sensorTypes.find((t) => t.id === id);
}

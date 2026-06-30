/**
 * InventoryPage — Atmos Web spec §10.4.
 *
 * Per-instance management of deployed UAS / C-UAS assets, plus controlled
 * protected-site admin (VPs + VAs). The Inventory module is the live operator
 * surface; the Catalogue holds type definitions.
 *
 * Sub-tabs: UAS Instances · C-UAS Instances · VPs · VAs.
 *
 * Auto-driven status rules (§10.4):
 *   • C-UAS: Available / Assigned / Engaged / Offline
 *   • UAS:   On Ground / In Flight / Telemetry Lost / Offline
 *
 * Manual override (Pilot Admin only) records before/after values + reason.
 */

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  PlaneTakeoff, Shield, MapPin, Layers,
  Plus, Pencil, X, AlertTriangle, Power, Activity,
  Copy, Download, CheckCircle2, XCircle, Loader, KeyRound, Upload,
  ArrowRight, ChevronRight, ChevronDown, Crosshair, Trash2, Check, Search,
} from "lucide-react";
import { useOperator } from "../operator/OperatorContext";
import { addChange } from "../../data/change-log";
import {
  vulnerablePoints as seedVPs,
  vulnerableAreas  as seedVAs,
  cuasInventory    as seedCuasInst,
  sensors          as seedSensors,
  type CUASInventoryItem,
  type VPCriticality, type SensorEmitter,
} from "../../data/edge-atmos-pilot";
import { sensorTypes, getSensorTypeById, type SensorType } from "../../data/sensor-types";
import { uasAssets } from "../../data/mock-data";
import { bridgeIdForZone, bridgeById, BRIDGE_REGISTRY, type BridgeRecord, type BridgeId } from "../../data/sensor-bridge";
import {
  FormCard, FormField,
  formInputSty, formPrimaryBtn, formGhostBtn, formGhostRowBtn,
  WizardDrawer, type WizardStep,
} from "../shared/FormPrimitives";
import { Radio, Network, ExternalLink } from "lucide-react";
import { ArchiveCard, ArchiveGrid, HeroIcon } from "../shared/ArchiveCard";
import { auditInventoryOverride, auditVpVa, auditSensor } from "../../data/audit-log";
import { RemoveDialog } from "../shared/RemoveDialog";
import { SearchSelect } from "../shared/SearchSelect";
import { CreatedDialog } from "../shared/CreatedDialog";
import { ImportButton } from "../shared/ImportButton";
import {
  UasInstanceDetailPanel, CuasInstanceDetailPanel,
  VpVaDetailPanel, SensorInstanceDetailPanel, FoeSensorDetailPanel,
  type VpVaRecord, type FoeSensorRecord,
} from "../inventory/InventoryDetailPanel";
import { UsageHistoryChart } from "../inventory/UsageHistoryChart";
import {
  EdgeTable, MonoCell, TextCell, BadgeListCell,
  type EdgeColumn,
} from "../shared/EdgeTable";
import { EdgeSelect } from "../shared/EdgeSelect";
import { type BadgeColorFamily } from "../shared/StatusBadge";
import { PageHeader, PrimaryCTAButton } from "../shared/PageHeader";
import { MapPicker, type LatLng } from "../shared/MapPicker";
import {
  DetailDrawer, DetailHeader, DetailBody, DetailSection, KV, Note,
  DetailFooter, primaryFooterBtn,
} from "../shared/DetailDrawer";

const FG = "'Figtree', sans-serif";

/* ─── Dummy-data pools (prototype) — pick deterministically per record so
   no user-facing cell or side-panel field ever renders an empty "—". ─── */
const DUMMY_CREW = ["Maj S. Jadhav", "Capt R. Nair", "Lt A. Bose", "Sgt V. Rao", "Hav M. Singh", "Nb Sub D. Kale"];
const DUMMY_OPERATORS = ["Maj S. Jadhav", "Capt R. Nair", "Lt A. Bose", "Sgt V. Rao", "Hav M. Singh", "Lt R. Sharma"];

/** Short record id — 2–3 letter prefix + 3 base36 chars (5–6 chars, alphanumeric). */
function shortId(prefix: string): string {
  return `${prefix}${Date.now().toString(36).slice(-3).toUpperCase()}`;
}
const DUMMY_SECTORS = ["Sector 4", "Sector 5", "Sector 6", "Sector 7", "Sector 8", "Sector 9"];
const DUMMY_PLACES  = ["Pathankot · 32.234, 75.634", "Adampur · 31.435, 75.755", "Jalandhar · 31.326, 75.576", "Mukerian · 31.953, 75.617"];
const DUMMY_AREA_TYPES = ["Restricted", "Buffer", "Corridor", "Airfield", "Command"];
const DUMMY_UNITS = ["14 Sqn", "11 ISR Wing", "8 AD Regt", "33 AD Bde", "2 Sqn"];
/* ─── Creation-wizard dropdown option pools (prototype) — relevant dummy
   values so creating a record is a few clicks, not free typing. ─── */
const ROSTER = [
  "Maj S. Jadhav · 14 Sqn", "Capt R. Kapoor · 14 Sqn", "Maj S. Iyer · 11 ISR Wing",
  "Lt A. Bose · 14 Sqn", "Sgt V. Rao · 8 AD Regt", "Hav M. Singh · 8 AD Regt",
];
const SECTOR_OPTS = ["Sector 4", "Sector 5", "Sector 6", "Sector 7", "Sector 8", "Sector 9"];
/* VP/VA classification — high-level Sector, with a Category list that depends
   on the chosen sector (e.g. Civilian → School / Bank / Hospital). */
const VP_SECTOR_OPTS = ["Army", "Civilian", "Administration"];
const VP_CATEGORY_BY_SECTOR: Record<string, string[]> = {
  Army:           ["Airfield", "Command Post", "Radar Station", "Ammunition Depot", "Barracks", "Logistics Hub"],
  Civilian:       ["School", "Bank", "Hospital", "Market", "Power Plant", "Water Works"],
  Administration: ["Government Office", "Police HQ", "Court", "Municipal Office", "Telecom Exchange"],
};
function vpSector(id: string): string {
  return VP_SECTOR_OPTS[poolIdx(id, VP_SECTOR_OPTS.length)];
}
function vpCategory(id: string): string {
  const list = VP_CATEGORY_BY_SECTOR[vpSector(id)];
  return list[poolIdx(id + "c", list.length)];
}
const TELEMETRY_OPTS = ["GCS · Pathankot", "GCS · Adampur", "GCS · Jalandhar", "GCS · Mukerian"];
/* ─── Owning country for FOE assets (which enemy country owns it) — the
   neighbour list WITHOUT India, since foes are never India. ─── */
const FOE_COUNTRY_OPTS = ["Pakistan", "Bangladesh", "China", "Nepal", "Bhutan", "Myanmar", "Sri Lanka", "Afghanistan"];
/** Deterministically seed a foe owning country per index — a spread of
   non-India neighbours so the table filter has > 1 value. */
function seedFoeCountry(i: number): string {
  return FOE_COUNTRY_OPTS[i % FOE_COUNTRY_OPTS.length];
}
/** Stable index into a pool, derived from a record id's char codes. */
function poolIdx(id: string, len: number): number {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h + id.charCodeAt(i)) % 9973;
  return h % len;
}
function pick(pool: string[], id: string): string {
  return pool[poolIdx(id, pool.length)];
}

type SubTab = "uas" | "cuas" | "vpva" | "sensor" | "bridge"
            | "enemy-cuas" | "enemy-vpva" | "enemy-sensor";

/* ─── Synthetic UAS instance shape (no UAS instances modelled yet) ─── */
interface UasInstance {
  id: string;
  assetId: string;        // tail / call sign
  catalogueTypeId: string;
  callSign: string;       // Name
  operator?: string;      // Operator Name
  operatorRank?: string;  // Operator Rank
  operatorUnit?: string;  // Operator Unit
  deploymentPosition: string; // Location
  unit?: string;          // General → Unit
  zone?: string;
  telemetrySource?: string;
  status: "In flight" | "Idle" | "Under maintenance";
  history?: string;       // Health → History
  lastInspectionMs?: number; // Health → Last Inspection
}
const _UAS_INSTANCES_BASE: UasInstance[] = [
  { id: "UI-001", assetId: "FR-1", catalogueTypeId: "DD_1", callSign: "Enfield-1",
    operator: "Lt R. Sharma", deploymentPosition: "Pathankot · 32.234, 75.634",
    zone: "Sector 4", telemetrySource: "GCS · Pathankot", status: "In flight" },
  { id: "UI-002", assetId: "FR-2", catalogueTypeId: "DD_4", callSign: "Falcon-3",
    operator: "Capt P. Mehta", deploymentPosition: "Jalandhar · 31.326, 75.576",
    zone: "Sector 7", telemetrySource: "GCS · Jalandhar", status: "In flight" },
  { id: "UI-003", assetId: "FR-5", catalogueTypeId: "DD_2", callSign: "Viper-4",
    operator: "Lt N. Singh",   deploymentPosition: "Mukerian · 31.953, 75.617",
    zone: "Sector 9", telemetrySource: "GCS · Mukerian", status: "Idle" },
  { id: "UI-004", assetId: "FR-6", catalogueTypeId: "DD_3", callSign: "Sentry-9",
    operator: "Sgt A. Pawar",   deploymentPosition: "Adampur · 31.435, 75.755",
    zone: "Sector 7", telemetrySource: "GCS · Adampur", status: "Under maintenance" },
];

/**
 * Pad a seed array up to `target` entries by cloning the template entries
 * with bumped id suffixes. Demo-only: gives every table 15+ rows.
 */
function padTo<T extends { id: string }>(items: T[], target: number, decorate?: (clone: T, i: number) => T): T[] {
  if (items.length >= target) return items;
  const out: T[] = [...items];
  let i = 1;
  while (out.length < target) {
    const template = items[i % items.length];
    const suffix = `-${i.toString().padStart(2, "0")}`;
    const clone = { ...template, id: `${template.id}${suffix}` } as T;
    out.push(decorate ? decorate(clone, i) : clone);
    i++;
  }
  return out;
}

const UAS_STATES: UasInstance["status"][] = ["In flight", "Idle", "Under maintenance"];
const SEED_UAS_INSTANCES: UasInstance[] = padTo(_UAS_INSTANCES_BASE, 15, (c, i) => ({
  ...c, assetId: `FR-${10 + i}`, callSign: `${c.callSign?.split("-")[0] ?? "Falcon"}-${10 + i}`,
  status: UAS_STATES[i % UAS_STATES.length],
})).map((c, i) => ({
  ...c,
  unit: c.unit ?? pick(DUMMY_UNITS, c.id),
  operatorRank: c.operatorRank ?? operatorSpec(c.operator || pick(DUMMY_OPERATORS, c.id), c.id).rank,
  operatorUnit: c.operatorUnit ?? operatorSpec(c.operator || pick(DUMMY_OPERATORS, c.id), c.id).unit,
  history: c.history ?? `${1 + poolIdx(c.id, 9)} sorties · 0 incidents`,
  lastInspectionMs: c.lastInspectionMs ?? Date.parse("2026-06-01") - (poolIdx(c.id, 90) + 5) * 86_400_000,
}));

/* ─── C-UAS instance shape — extends pilot inventory + crew + readiness ─── */
type CuasStatus = "Idle" | "Engaged" | "Under maintenance";
const CUAS_STATES: CuasStatus[] = ["Idle", "Engaged", "Under maintenance"];
interface CuasInstance extends CUASInventoryItem {
  callSign?: string;
  crew?: string;          // Operator Name source
  operatorRank?: string;
  operatorUnit?: string;
  zone?: string;          // Location source
  unit?: string;          // General → Unit
  history?: string;
  lastInspectionMs?: number;
  derivedStatus: CuasStatus;
  override?: { reason: string; at: number; by: string };
}

/* C-UAS catalogue model presets — picking a model sets Name/Class/Range/Method. */
const CUAS_MODELS: { name: string; cls: CUASInventoryItem["type"]; rangeKm: number; method: CUASInventoryItem["method"] }[] = [
  { name: "Mark-1 EW",     cls: "Soft Kill", rangeKm: 8,  method: "RF Jamming" },
  { name: "NetCatcher-2",  cls: "Hybrid",    rangeKm: 3,  method: "Net Capture" },
  { name: "Spoofer-3",     cls: "Soft Kill", rangeKm: 12, method: "GPS Spoofing" },
  { name: "Hammer-4",      cls: "Hard Kill", rangeKm: 5,  method: "Kinetic Interceptor" },
  { name: "Laser-Shield",  cls: "Hard Kill", rangeKm: 6,  method: "Laser DEW" },
];

const _CUAS_INSTANCES_BASE: CuasInstance[] = seedCuasInst.map((c, i) => {
  const crewRaw = ["Maj S. Jadhav · 8 AD Regt", "Capt R. Nair · 8 AD Regt", "Lt A. Bose · 33 AD Bde", "Sgt V. Rao · 8 AD Regt"][i] ?? DUMMY_CREW[i % DUMMY_CREW.length];
  const op = operatorSpec(crewRaw, c.id);
  return {
    ...c,
    callSign: ["Shield-1", "Net-2", "Spoof-3", "Hammer-4"][i] ?? c.id,
    crew: op.name,
    operatorRank: op.rank,
    operatorUnit: op.unit,
    zone: c.name.split(" · ")[1] ?? DUMMY_SECTORS[i % DUMMY_SECTORS.length],
    unit: op.unit,
    history: `${1 + (i % 5)} engagements · 0 faults`,
    lastInspectionMs: Date.parse("2026-06-01") - ((i * 13) % 90 + 5) * 86_400_000,
    derivedStatus: CUAS_STATES[i % CUAS_STATES.length],
  };
});

/* ─── Sensor instances — each references a SensorType in the Catalogue ─── */
interface SensorInstance extends SensorEmitter {
  status: "active" | "inactive" | "degraded" | "offline";
  catalogueTypeId: string;                 // links to SensorType in Catalogue
  protocol: string;                        // Data → Data Protocol
  zoneLabel?: string;                      // Location source
  bridgeName?: string;                     // explicit parent-bridge label (sensors pulled in via a bridge)
  unit?: string;                           // General → Unit
  azimuthDeg?: number;
  liveDataAvailable: boolean;
  integrationRef?: string;
  notes?: string;
  source?: string;                         // Operator Name source
  operatorRank?: string;
  operatorUnit?: string;
  history?: string;
  lastInspectionMs?: number;
  dataStream?: string;                     // Data → Data Stream
  videoStream?: string;                    // Data → Video Stream
}
const _SENSOR_INSTANCES_BASE: SensorInstance[] = [
  { ...seedSensors[0], status: "active",   catalogueTypeId: "SEN-RDR-PIRADA",   protocol: "Asterix CAT-48",
    zoneLabel: "Sector 4", azimuthDeg: 90,  liveDataAvailable: true,
    integrationRef: "kafka://sensor-pipeline" },
  { ...seedSensors[1], status: "degraded", catalogueTypeId: "SEN-RDR-ASLESHA",  protocol: "Asterix CAT-48",
    zoneLabel: "Sector 7", azimuthDeg: 180, liveDataAvailable: true,
    integrationRef: "kafka://sensor-pipeline" },
  { ...seedSensors[2], status: "active",   catalogueTypeId: "SEN-RF-SAMYUKTA",  protocol: "AMQP",
    zoneLabel: "Sector 7", liveDataAvailable: true,
    integrationRef: "amqp://rf-feed" },
  { ...seedSensors[3], status: "offline",  catalogueTypeId: "SEN-EO-DRISHTI",   protocol: "RTSP",
    zoneLabel: "Sector 9", azimuthDeg: 0,   liveDataAvailable: false,
    integrationRef: "rtsp://eo-feed" },
];

// Bridge mapping is owned by src/app/data/sensor-bridge.ts so both the
// Web inventory (server view) and Atmos Bridge (edge view) stay aligned.

const SEED_SENSOR_INSTANCES: SensorInstance[] = padTo(_SENSOR_INSTANCES_BASE, 15, (c, i) => ({
  ...c, zoneLabel: `Sector ${(i % 9) + 1}`,
})).map((c, i) => {
  const op = operatorSpec(c.source ?? pick(DUMMY_OPERATORS, c.id), c.id);
  return {
    ...c,
    source: c.source ?? op.name,
    operatorRank: op.rank,
    operatorUnit: op.unit,
    unit: c.unit ?? pick(DUMMY_UNITS, c.id),
    history: c.history ?? `${95 + poolIdx(c.id, 5)}% uptime · 14d`,
    lastInspectionMs: c.lastInspectionMs ?? Date.parse("2026-06-01") - (poolIdx(c.id, 80) + 5) * 86_400_000,
    dataStream: c.dataStream ?? c.integrationRef ?? "kafka://sensor-pipeline",
    videoStream: c.videoStream ?? (c.kind === "EO/IR" ? "rtsp://eo-feed/stream1" : "N/A"),
  };
});
const SEED_CUAS_INSTANCES:  CuasInstance[]   = padTo(_CUAS_INSTANCES_BASE,  15, (c, i) => ({
  ...c, callSign: `${(c.callSign ?? "Shield").split("-")[0]}-${10 + i}`,
}));

/* Shared resolver so other surfaces (e.g. the Map) can open the SAME C-UAS
   instance side panel by id instead of a map-specific detail. */
export function cuasInstanceById(id: string): CuasInstance | undefined {
  return SEED_CUAS_INSTANCES.find((c) => c.id === id);
}

/* ─── VP & VA merged into one list (kind: "Point" | "Area") ─── */
const _VPVA_POINTS: VpVaRecord[] = padTo(seedVPs, 9, (p, i) => ({
  ...p, name: `${p.name} ${i + 1}`,
  lat: p.lat + (i % 5) * 0.02 - 0.04, lng: p.lng + ((i + 2) % 5) * 0.02 - 0.04,
})).map((p) => ({
  id: p.id, name: p.name, kind: "Point",
  criticality: p.criticality, category: vpCategory(p.id),
  alias: `${p.name.split(" ")[0]} ${["Node", "Post", "Station", "Site"][poolIdx(p.id, 4)]}`,
  defendedSector: vpSector(p.id),
  areaName: pick(DUMMY_PLACES, p.id).split(" · ")[0],
  lat: p.lat, lng: p.lng,
  occupancy: ["Manned", "Unmanned", "Intermittent"][poolIdx(p.id, 3)],
  operationalHours: ["24/7", "Day only", "Night only"][poolIdx(p.id + "h", 3)],
  structureType: ["Permanent", "Hardened", "Temporary"][poolIdx(p.id + "s", 3)],
}));
const _VPVA_AREAS: VpVaRecord[] = padTo(seedVAs, 7, (a, i) => ({
  ...a, name: `${a.name} ${i + 1}`,
})).map((a) => ({
  id: a.id, name: a.name, kind: "Area",
  criticality: a.criticality, category: vpCategory(a.id),
  alias: `${a.name.split(" ")[0]} ${["Zone", "Belt", "Corridor", "Box"][poolIdx(a.id, 4)]}`,
  defendedSector: vpSector(a.id),
  areaName: pick(DUMMY_PLACES, a.id).split(" · ")[0],
  areaType: a.areaType, polygon: a.polygon,
  occupancy: ["Manned", "Unmanned", "Intermittent"][poolIdx(a.id, 3)],
  operationalHours: ["24/7", "Day only", "On demand"][poolIdx(a.id + "h", 3)],
  structureType: ["Permanent", "Mobile", "Temporary"][poolIdx(a.id + "s", 3)],
}));
const SEED_VPVA: VpVaRecord[] = [..._VPVA_POINTS, ..._VPVA_AREAS];

/* ─── Foe Sensors — intel-driven, read-only ─── */
const SEED_FOE_SENSORS: FoeSensorRecord[] = [
  { id: "F-SEN-01", name: "Sialkot acquisition radar", kind: "RADAR", model: "YLC-6 (assessed)", country: "Pakistan",
    lat: 32.493, lng: 74.531, coverageRadiusKm: 40, status: "Assessed", confidence: 0.74,
    sourceType: "SIGINT", sourceRef: "INT-2402-R21", lastAssessedMs: Date.now() - 4 * 3600_000 },
  { id: "F-SEN-02", name: "Pasrur EO/IR mast", kind: "EO/IR", model: "Unknown gimbal", country: "Pakistan",
    lat: 32.261, lng: 74.669, coverageRadiusKm: 12, status: "Tentative", confidence: 0.48,
    sourceType: "IMINT", sourceRef: "IMINT-S3-2402", lastAssessedMs: Date.now() - 11 * 3600_000 },
  { id: "F-SEN-03", name: "Daska RF DF site", kind: "RF", model: "Mobile DF array", country: "China",
    lat: 32.331, lng: 74.351, coverageRadiusKm: 25, status: "Confirmed", confidence: 0.88,
    sourceType: "ELINT", sourceRef: "ELINT-Q3-118", lastAssessedMs: Date.now() - 2 * 3600_000 },
  { id: "F-SEN-04", name: "Shakargarh EYEREC node", kind: "EYEREC", model: "Optical watch post", country: "Bangladesh",
    lat: 32.272, lng: 74.978, coverageRadiusKm: 8, status: "Assessed", confidence: 0.63,
    sourceType: "HUMINT", sourceRef: "INT-2402-H44", lastAssessedMs: Date.now() - 9 * 3600_000 },
  { id: "F-SEN-05", name: "Zafarwal surveillance radar", kind: "RADAR", model: "Low-level (assessed)", country: "China",
    lat: 32.342, lng: 74.901, coverageRadiusKm: 35, status: "Tentative", confidence: 0.41,
    sourceType: "OSINT", sourceRef: "OSINT-Q3-2410", lastAssessedMs: Date.now() - 20 * 3600_000 },
  { id: "F-SEN-06", name: "Narowal RF intercept", kind: "RF", model: "Fixed intercept", country: "Pakistan",
    lat: 32.101, lng: 74.872, coverageRadiusKm: 18, status: "Assessed", confidence: 0.69,
    sourceType: "SIGINT", sourceRef: "INT-2402-R29", lastAssessedMs: Date.now() - 6 * 3600_000 },
];

export function InventoryPage() {
  const [active, setActive] = useState<SubTab | null>(null);

  // TEMP (Figma capture): deep-link the active inventory sub-view via ?cat=
  useEffect(() => {
    const cat = new URLSearchParams(window.location.search).get("cat") as SubTab | null;
    const valid: SubTab[] = ["uas", "cuas", "sensor", "vpva", "enemy-cuas", "enemy-vpva", "enemy-sensor"];
    if (cat && valid.includes(cat)) setActive(cat);
  }, []);

  const counts: Record<SubTab, number> = {
    uas:             SEED_UAS_INSTANCES.length,
    cuas:            SEED_CUAS_INSTANCES.length,
    sensor:          SEED_SENSOR_INSTANCES.length,
    bridge:          BRIDGE_REGISTRY.length,
    vpva:            SEED_VPVA.length,
    "enemy-cuas":    SEED_ENEMY_CUAS.length,
    "enemy-vpva":    SEED_ENEMY_VPVA.length,
    "enemy-sensor":  SEED_FOE_SENSORS.length,
  };

  if (!active) {
    return <InventoryArchive counts={counts} onPick={setActive} />;
  }

  const onBack = () => setActive(null);

  return (
    <div className="flex flex-col h-full" style={{ fontFamily: FG, color: "var(--foreground)" }}>
      {active === "uas"    && <UasInstancesView onBack={onBack} />}
      {active === "cuas"   && <CuasInstancesView onBack={onBack} />}
      {active === "sensor" && <SensorInstancesView onBack={onBack} />}
      {active === "bridge" && <BridgesView onBack={onBack} />}
      {active === "vpva"   && <VpVaView  onBack={onBack} />}
      {active === "enemy-cuas"   && <EnemyElementsView kind="cuas" onBack={onBack} />}
      {active === "enemy-vpva"   && <EnemyElementsView kind="vpva" onBack={onBack} />}
      {active === "enemy-sensor" && <FoeSensorsView onBack={onBack} />}
    </div>
  );
}

/* Shared scroll container for every list sub-view (replaces the per-tab
   wrapper that used to live in InventoryPage). Each view renders its own
   <PageHeader> above this. */
function ViewScroll({ children }: { children: React.ReactNode }) {
  return (
    <div style={{
      flex: 1, overflow: "auto",
      backgroundColor: "var(--background)",
      padding: "20px 24px",
    }}>
      <div style={{ maxWidth: 1280, margin: "0 auto" }}>
        {children}
      </div>
    </div>
  );
}

/* ───────────────────────── ARCHIVE LANDING ───────────────────────── */
const INVENTORY_META: Record<SubTab, {
  title: string;
  subtitle: string;
  blurb: string;
  hero: string;
  heroSecondary: string;
  Icon: React.ComponentType<{ size?: number; color?: string }>;
}> = {
  uas: {
    title: "UAS",
    subtitle: "Friendly UAS assets deployed in the pilot AOR",
    blurb: "Call signs, operators, deployment positions, telemetry sources, and live status.",
    hero: "#3b82f6", heroSecondary: "#1d4ed8",
    Icon: PlaneTakeoff,
  },
  cuas: {
    title: "C-UAS",
    subtitle: "Counter-UAS systems deployed in the pilot AOR",
    blurb: "Deployed C-UAS assets with crew, readiness, capacity, and live derived status.",
    hero: "#bf00ff", heroSecondary: "#7e22ce",
    Icon: Shield,
  },
  sensor: {
    title: "Sensors",
    subtitle: "Integrated sensors feeding the fused RASP",
    blurb: "Deployed sensors with kind, catalogue type, output protocol, zone, and live data state.",
    hero: "#0ea5e9", heroSecondary: "#0369a1",
    Icon: Radio,
  },
  bridge: {
    title: "Bridges",
    subtitle: "Sensor bridges ingesting and forwarding across the AOR",
    blurb: "Deployed sensor bridges per AOR — open one to see its info and the sensors attached.",
    hero: "#f97316", heroSecondary: "#9a3412",
    Icon: Network,
  },
  vpva: {
    title: "VP & VA",
    subtitle: "Protected-site points and areas within the pilot jurisdiction",
    blurb: "Combined VP/VA records — points (lat/lng) and areas (polygon) with category and criticality. Tightly permissioned.",
    hero: "#dc2626", heroSecondary: "#991b1b",
    Icon: MapPin,
  },
  "enemy-cuas": {
    title: "C-UAS",
    subtitle: "Tentative foe counter-drone placements (intel-driven)",
    blurb: "Assessed foe C-UAS positions across the border with confidence and source provenance.",
    hero: "#dc2626", heroSecondary: "#7f1d1d",
    Icon: Crosshair,
  },
  "enemy-vpva": {
    title: "VP & VA",
    subtitle: "Tentative foe points and areas of interest",
    blurb: "Assessed foe points and areas with confidence band and intel attribution.",
    hero: "#dc2626", heroSecondary: "#7f1d1d",
    Icon: MapPin,
  },
  "enemy-sensor": {
    title: "Sensors",
    subtitle: "Assessed foe sensor emplacements (intel-driven)",
    blurb: "Read-only foe sensor records — radar / EO/IR / RF / EYEREC — with confidence and source provenance.",
    hero: "#dc2626", heroSecondary: "#7f1d1d",
    Icon: Radio,
  },
};

const FRIEND_SUBTABS: SubTab[] = ["uas", "cuas", "sensor", "bridge", "vpva"];
const FOE_SUBTABS:    SubTab[] = ["enemy-cuas", "enemy-vpva", "enemy-sensor"];

function InventoryArchive({
  counts, onPick,
}: { counts: Record<SubTab, number>; onPick: (t: SubTab) => void }) {
  const [team, setTeam] = useState<"friend" | "foe">("friend");
  const order = team === "friend" ? FRIEND_SUBTABS : FOE_SUBTABS;
  return (
    <div className="flex flex-col h-full" style={{ fontFamily: FG, color: "var(--foreground)" }}>
      <PageHeader
        breadcrumbs={[{ label: "Inventory" }]}
        title="Inventory"
        subtitle="Live deployed assets + protected-site administration. Pick a category to browse the records."
        showAvatar={false}
      />
      <div style={{
        flex: 1, overflow: "auto",
        backgroundColor: "var(--background)",
        padding: "24px 28px 36px",
      }}>
      <div style={{ maxWidth: 1280, margin: "0 auto" }}>
        {/* Friend / Foe segmented tabs — EDGE "Horizontal tabs" */}
        <div style={{
          display: "inline-flex", alignItems: "center", gap: 4,
          padding: 4, borderRadius: 4,
          backgroundColor: "#F9FAFB",
          border: "1px solid #EAECF0",
          marginBottom: 24,
        }}>
          {([
            { key: "friend", label: "Friend" },
            { key: "foe",    label: "Foe" },
          ] as const).map((t) => {
            const active = team === t.key;
            return (
              <button key={t.key} onClick={() => setTeam(t.key as "friend" | "foe")}
                style={{
                  display: "inline-flex", alignItems: "center", justifyContent: "center",
                  height: 36, padding: "8px 12px", borderRadius: 4, border: "none",
                  backgroundColor: active ? "#FFFFFF" : "transparent",
                  boxShadow: active ? "0 4px 12px 0 rgba(112,121,143,0.12)" : "none",
                  color: active ? "#344054" : "#667085",
                  fontFamily: FG, fontSize: 14, fontWeight: 600, lineHeight: "20px",
                  cursor: "pointer",
                }}>
                {t.label}
              </button>
            );
          })}
        </div>

        <ArchiveGrid>
          {order.map((id) => {
            const meta = INVENTORY_META[id];
            return (
              <ArchiveCard key={id}
                title={meta.title}
                description={meta.blurb}
                accent={meta.hero}
                accentSecondary={meta.heroSecondary}
                hero={<HeroIcon Icon={meta.Icon} accent={meta.hero} />}
                onClick={() => onPick(id)}
              />
            );
          })}
        </ArchiveGrid>
      </div>
      </div>
    </div>
  );
}

/* ───────────────────────── EDGE TABLE HELPERS ─────────────────────────
   Status → StatusBadge family maps. Each preserves the legacy hex semantics
   from the old <Pill> helpers below (success=#10b981, info=#3b82f6,
   warning=#f59e0b/#f97316, error=#dc2626, gray=#64748b). */
function uasStatusFamily(s: UasInstance["status"]): BadgeColorFamily {
  // In flight→green, Idle→indigo/gray, Under maintenance→yellow.
  return s === "In flight"         ? "success"
       : s === "Idle"              ? "gray"
       :                             "warning"; // Under maintenance
}
function cuasStatusFamily(s: CuasStatus): BadgeColorFamily {
  // Idle→indigo/gray, Engaged→green, Under maintenance→yellow.
  return s === "Engaged" ? "success"
       : s === "Idle"    ? "gray"
       :                   "warning"; // Under maintenance
}
function sensorStatusFamily(s: SensorInstance["status"]): BadgeColorFamily {
  return s === "active" ? "success" : s === "degraded" ? "warning" : s === "inactive" ? "gray" : "error";
}
function readinessFamily(r: "High" | "Medium" | "Low"): BadgeColorFamily {
  return r === "High" ? "success" : r === "Medium" ? "warning" : "error";
}
function critFamily(c: VPCriticality): BadgeColorFamily {
  // Critical=red→error, High & Medium are both amber/orange→warning.
  return c === "Critical" ? "error" : "warning";
}
function enemyStatusFamily(s: EnemyCommon["status"]): BadgeColorFamily {
  return s === "Confirmed" ? "error" : s === "Assessed" ? "warning" : "gray";
}
function confidenceBadge(v: number): { label: string; family: BadgeColorFamily } {
  return v >= 0.8  ? { label: "High", family: "success" }
       : v >= 0.55 ? { label: "Med",  family: "warning" }
       :             { label: "Low",  family: "gray" };
}
/** Bold name cell — foreground, weight 500, matching the legacy bold() helper. */
function NameCell({ value }: { value: string }) {
  return <span style={{ fontSize: 14, fontWeight: 500, color: "var(--foreground)" }}>{value}</span>;
}

/* ── Model-name resolvers — map a linked-type id to the model's Name,
   matching the side-panel "Model" field. ── */
/** UAS instance → linked UAS-catalogue model name (e.g. "DD_1" → "Heron"). */
function uasModelName(catalogueTypeId?: string): string {
  if (!catalogueTypeId) return "Heron Mk-II";
  return uasAssets.find((a) => a.id === catalogueTypeId)?.name ?? catalogueTypeId;
}
/** Sensor instance → linked sensor-type model name (side panel: `${make} ${model}`). */
function sensorModelName(catalogueTypeId: string): string {
  const t = getSensorTypeById(catalogueTypeId);
  return t ? `${t.make} ${t.model}` : catalogueTypeId;
}

/* ── Model spec resolvers — derive the spec's Model fields from the linked
   catalogue entry, used by both the form (read-only once picked) and the
   side panel. ── */
interface UasModelSpec { name: string; cls: string; range: string; maxSpeed: string; }
function uasModelSpec(catalogueTypeId?: string): UasModelSpec {
  const a = uasAssets.find((x) => x.id === catalogueTypeId);
  if (!a) return { name: catalogueTypeId ?? "Heron", cls: "MALE UAV", range: "350 km", maxSpeed: "55 m/s" };
  return {
    name: a.name,
    cls: a.assetClass ?? "UAV",
    range: a.rangeM != null ? `${Math.round(a.rangeM / 1000)} km` : "—",
    maxSpeed: a.maxSpeedMs != null ? `${a.maxSpeedMs} m/s` : "—",
  };
}
interface CuasModelSpec { name: string; cls: string; range: string; method: string; }
function cuasModelSpec(r: CuasInstance): CuasModelSpec {
  return {
    name: r.name.split(" · ")[0] || "Mark-1 EW",
    cls: r.type,
    range: `${r.rangeKm} km`,
    method: r.method,
  };
}
interface SensorModelSpec { name: string; type: string; range: string; }
function sensorModelSpec(catalogueTypeId: string): SensorModelSpec {
  const t = getSensorTypeById(catalogueTypeId);
  if (!t) return { name: catalogueTypeId, type: "RADAR", range: "—" };
  return {
    name: `${t.make} ${t.model}`,
    type: t.kind,
    range: `${t.typicalRangeKm} km`,
  };
}

/* Asset Details card — appears under the Model select once a model is picked,
   surfacing the linked catalogue model's key properties (EDGE spec). */
function AssetDetailsCard({ title, subtitle, badges }: {
  title: string; subtitle: string; badges: string[];
}) {
  return (
    <div style={{
      display: "flex", flexDirection: "column", gap: 12,
      padding: 16, borderRadius: "var(--radius-button)",
      border: "1px solid #EAECF0", backgroundColor: "#fff",
      boxShadow: "0 4px 6px rgba(112,121,143,0.12)",
    }}>
      <div style={{ fontSize: 14, fontWeight: 500, color: "#101828", fontFamily: FG }}>Asset Details</div>
      <div style={{ height: 1, backgroundColor: "#EAECF0" }} />
      <div style={{
        display: "flex", flexDirection: "column", gap: 8,
        padding: 16, borderRadius: "var(--radius-button)",
        border: "1px solid #EAECF0", backgroundColor: "#fff",
      }}>
        <div style={{ fontSize: 14, fontWeight: 600, color: "#101828", fontFamily: FG }}>{title}</div>
        <div style={{ fontSize: 12, color: "#344054", fontFamily: FG }}>{subtitle}</div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {badges.filter(Boolean).map((b, i) => (
            <span key={i} style={{
              display: "inline-flex", alignItems: "center",
              padding: "4px 6px", borderRadius: 6,
              border: "0.5px solid #D0D5DD", backgroundColor: "#fff",
              fontSize: 12, fontWeight: 500, color: "#667085", fontFamily: FG, whiteSpace: "nowrap",
            }}>{b}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ── Operator resolvers — split a roster string ("Maj S. Jadhav · 14 Sqn")
   into Name / Rank / Unit for the spec's Operator section. ── */
function splitRank(name: string): { rank: string; person: string } {
  const m = name.match(/^(Maj|Capt|Lt|Sgt|Hav|Nb Sub|Col|Wg Cdr|Sqn Ldr)\s+(.*)$/);
  return m ? { rank: m[1], person: m[2] } : { rank: "Operator", person: name };
}
interface OperatorSpec { name: string; rank: string; unit: string; }
function operatorSpec(raw: string, id: string): OperatorSpec {
  // raw may be "Maj S. Jadhav · 14 Sqn" or "MPCDS-A · Maj S. Jadhav" or plain.
  const parts = raw.split(" · ").map((s) => s.trim());
  const namePart = parts.find((p) => /^(Maj|Capt|Lt|Sgt|Hav|Nb Sub|Col)\s/.test(p)) ?? parts[parts.length - 1] ?? raw;
  const unitPart = parts.find((p) => /Sqn|Regt|Wing|ISR|AD/.test(p)) ?? pick(DUMMY_UNITS, id);
  const { rank } = splitRank(namePart);
  return { name: namePart, rank, unit: unitPart };
}

/** "12 June 2026" date format used across the panels. */
function fmtSpecDate(ms: number): string {
  return new Date(ms).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}
/** Deterministic last-inspection date keyed off an id. */
function lastInspection(id: string): string {
  const T0 = Date.parse("2026-06-01T00:00:00Z");
  const days = (Math.abs(hashStrLocal(id)) % 120) + 5;
  return fmtSpecDate(T0 - days * 86_400_000);
}
function hashStrLocal(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = ((h << 5) - h + s.charCodeAt(i)) | 0;
  return h;
}

/* ───────────────────────── UAS INSTANCES ───────────────────────── */
function UasInstancesView({ onBack }: { onBack: () => void }) {
  const { can, identity } = useOperator();
  const canEdit = can("inventory.edit") || can("inventory.create");
  const canRemove = can("inventory.remove") || canEdit;
  const [rows, setRows]       = useState<UasInstance[]>(SEED_UAS_INSTANCES);
  const [q, setQ]             = useState("");
  const [editing, setEditing] = useState<UasInstance | "new" | null>(null);
  const [viewing, setViewing] = useState<UasInstance | null>(null);
  const [deleting, setDeleting] = useState<UasInstance | null>(null);
  const [created, setCreated] = useState<{ title: string; view: () => void } | null>(null);
  useEffect(() => { const o = new URLSearchParams(window.location.search).get("open"); if (o === "create") setEditing("new"); else if (o === "detail") setViewing(rows[0] ?? null); }, []);

  const filtered = rows.filter((r) => {
    const query = q.trim().toLowerCase();
    if (!query) return true;
    return r.id.toLowerCase().includes(query) ||
           r.assetId.toLowerCase().includes(query) ||
           r.callSign.toLowerCase().includes(query) ||
           (r.operator?.toLowerCase().includes(query) ?? false) ||
           r.deploymentPosition.toLowerCase().includes(query);
  });

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: "Inventory", onClick: onBack }, { label: INVENTORY_META.uas.title }]}
        title={INVENTORY_META.uas.title}
        count={filtered.length}
        subtitle={INVENTORY_META.uas.blurb}
        rightActions={canEdit ? (
          <>
            <ImportButton />
            <PrimaryCTAButton icon={<Plus style={{ width: 16, height: 16 }} />} label="New UAS"
            onClick={() => setEditing("new")} />
          </>
        ) : undefined}
        search={{ value: q, onChange: setQ, placeholder: "Search UAS by name…" }}
      />
      <ViewScroll>
      <EdgeTable<UasInstance>
        columns={[
          { id: "id", header: "ID", width: 110, sortable: true, sortAccessor: (r) => r.id, cell: (r) => <MonoCell id={r.id} /> },
          { id: "name", header: "Name", width: 180, sortable: true, sortAccessor: (r) => (r.callSign ?? "").toLowerCase(), cell: (r) => <NameCell value={r.callSign} /> },
          { id: "status", header: "Status", width: 160,
            filterable: true, filterAccessor: (r) => r.status,
            cell: (r) => <BadgeListCell items={[{ label: r.status, family: uasStatusFamily(r.status) }]} /> },
          { id: "operator", header: "Operator Name", width: 180, filterable: true, filterAccessor: (r) => operatorSpec(r.operator || pick(DUMMY_OPERATORS, r.id), r.id).name, cell: (r) => <TextCell primary={operatorSpec(r.operator || pick(DUMMY_OPERATORS, r.id), r.id).name} /> },
          { id: "model", header: "Model Name", width: 180, filterable: true, filterAccessor: (r) => uasModelName(r.catalogueTypeId), cell: (r) => <TextCell primary={uasModelName(r.catalogueTypeId)} /> },
        ]}
        rows={filtered}
        rowKey={(r) => r.id}
        onRowClick={(r) => setViewing(r)}
        selectedKey={viewing?.id ?? null}
      />
      </ViewScroll>
      {viewing && (
        <UasInstanceDetailPanel record={viewing}
          onClose={() => setViewing(null)}
          onEdit={canEdit ? () => { const v = viewing; setViewing(null); setEditing(v); } : undefined}
          onDelete={canRemove ? () => { const v = viewing; setViewing(null); setDeleting(v); } : undefined}
        />
      )}
      {editing && (
        <UasInstanceForm record={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onSave={(rec) => {
            const isNew = editing === "new";
            addChange(rec.id, identity.name, isNew ? "Registered" : "Record edited");
            setRows((arr) => {
              const i = arr.findIndex((x) => x.id === rec.id);
              return i === -1 ? [rec, ...arr] : arr.map((x, j) => j === i ? rec : x);
            });
            setEditing(null);
            if (isNew) setCreated({ title: "New UAS Registered", view: () => setViewing(rec) });
          }}
        />
      )}
      {created && (
        <CreatedDialog title={created.title}
          onClose={() => setCreated(null)}
          onViewDetails={() => { const v = created.view; setCreated(null); v(); }} />
      )}
      <RemoveDialog
        open={!!deleting}
        recordTypeLabel="UAS"
        recordLabel={deleting ? `${deleting.id} · ${deleting.callSign}` : ""}
        warningText="This permanently removes the UAS from the inventory."
        onCancel={() => setDeleting(null)}
        onConfirm={() => {
          if (!deleting) return;
          setRows((arr) => arr.filter((x) => x.id !== deleting.id));
          setDeleting(null);
        }}
      />
    </>
  );
}

function UasInstanceForm({
  record, onClose, onSave,
}: { record: UasInstance | null; onClose: () => void; onSave: (r: UasInstance) => void }) {
  const isEdit = !!record;
  const [d, setD] = useState<UasInstance>(() => record ?? {
    id: shortId("UI"),
    assetId: "", catalogueTypeId: uasAssets[0]?.id ?? "DD_1", callSign: "",
    operator: "Maj S. Jadhav", operatorRank: "Maj", operatorUnit: DUMMY_UNITS[0],
    deploymentPosition: "", unit: DUMMY_UNITS[0], zone: SECTOR_OPTS[0],
    telemetrySource: TELEMETRY_OPTS[0], status: "Idle",
    history: "Commissioned, 0 incidents", lastInspectionMs: Date.parse("2026-05-10"),
  });
  const model = uasModelSpec(d.catalogueTypeId);
  const steps: WizardStep[] = [
    { title: "General",
      canNext: !!d.callSign,
      content: (
        <>
          <Field label="Name *" value={d.callSign} onChange={(v) => setD({ ...d, callSign: v })} placeholder="e.g. Falcon-3" />
          <Field label="Location (lat, long)" value={d.deploymentPosition} onChange={(v) => setD({ ...d, deploymentPosition: v })} placeholder="e.g. 32.234, 75.634" />
          <Select label="Unit" value={d.unit || DUMMY_UNITS[0]} onChange={(v) => setD({ ...d, unit: v })} options={DUMMY_UNITS} />
        </>
      ) },
    { title: "Operator",
      content: (
        <SearchSelect label="Name" value={d.operator || DUMMY_OPERATORS[0]} onChange={(v) => setD({ ...d, operator: v })} options={DUMMY_OPERATORS} />
      ) },
    { title: "Model",
      content: (
        <>
          <SearchSelect label="Name" value={d.catalogueTypeId || (uasAssets[0]?.id ?? "DD_1")}
            onChange={(v) => setD({ ...d, catalogueTypeId: v })}
            options={uasAssets.length ? uasAssets.map((a) => ({ label: a.name, value: a.id })) : [{ label: "DD_1", value: "DD_1" }]} />
          <AssetDetailsCard
            title={d.catalogueTypeId || (uasAssets[0]?.id ?? "DD_1")}
            subtitle={`${model.name} · ${model.cls}`}
            badges={[`Type: ${model.cls}`, `Range: ${model.range}`]} />
        </>
      ) },
  ];
  return (
    <WizardDrawer
      title={isEdit ? `Edit UAS · ${record!.callSign}` : "Register UAS"}
      completeLabel={isEdit ? "Save Changes" : "Submit"}
      steps={steps}
      onClose={onClose}
      onComplete={() => onSave(d)} />
  );
}

/* ───────────────────────── C-UAS INSTANCES ───────────────────────── */
function CuasInstancesView({ onBack }: { onBack: () => void }) {
  const { can, identity } = useOperator();
  const canEdit = can("inventory.edit") || can("inventory.create");
  const canOverride = can("inventory.override");
  const auditActor = { actorId: identity.role, actorName: identity.name, actorRole: identity.role };
  const canRemove = can("inventory.remove") || canEdit;
  const [rows, setRows] = useState<CuasInstance[]>(SEED_CUAS_INSTANCES);
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState<CuasInstance | "new" | null>(null);
  useEffect(() => { const o = new URLSearchParams(window.location.search).get("open"); if (o === "create") setEditing("new"); else if (o === "detail") setViewing(rows[0] ?? null); }, []);
  const [override, setOverride] = useState<CuasInstance | null>(null);
  const [viewing, setViewing] = useState<CuasInstance | null>(null);
  const [created, setCreated] = useState<{ title: string; view: () => void } | null>(null);
  const [deleting, setDeleting] = useState<CuasInstance | null>(null);

  const filtered = rows.filter((r) => {
    const query = q.trim().toLowerCase();
    if (!query) return true;
    return r.id.toLowerCase().includes(query) ||
           r.name.toLowerCase().includes(query) ||
           (r.callSign?.toLowerCase().includes(query) ?? false) ||
           r.type.toLowerCase().includes(query);
  });

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: "Inventory", onClick: onBack }, { label: INVENTORY_META.cuas.title }]}
        title={INVENTORY_META.cuas.title}
        count={filtered.length}
        subtitle={INVENTORY_META.cuas.blurb}
        rightActions={canEdit ? (
          <>
            <ImportButton />
            <PrimaryCTAButton icon={<Plus style={{ width: 16, height: 16 }} />} label="New C-UAS"
            onClick={() => setEditing("new")} />
          </>
        ) : undefined}
        search={{ value: q, onChange: setQ, placeholder: "Search C-UAS by name…" }}
      />
      <ViewScroll>
      <EdgeTable<CuasInstance>
        columns={[
          { id: "id", header: "ID", width: 110, sortable: true, sortAccessor: (r) => r.id, cell: (r) => <MonoCell id={r.id} /> },
          { id: "name", header: "Name", width: 180, sortable: true, sortAccessor: (r) => (r.name ?? r.callSign ?? "").toLowerCase(), cell: (r) => <NameCell value={r.name} /> },
          { id: "status", header: "Status", width: 160,
            filterable: true, filterAccessor: (r) => r.derivedStatus,
            cell: (r) => <BadgeListCell items={[{ label: r.derivedStatus, family: cuasStatusFamily(r.derivedStatus) }]} /> },
          { id: "operator", header: "Operator Name", width: 180, filterable: true, filterAccessor: (r) => operatorSpec(r.crew || pick(DUMMY_CREW, r.id), r.id).name, cell: (r) => <TextCell primary={operatorSpec(r.crew || pick(DUMMY_CREW, r.id), r.id).name} /> },
          { id: "model", header: "Model Name", width: 180, filterable: true, filterAccessor: (r) => cuasModelSpec(r).name,
            cell: (r) => <TextCell primary={cuasModelSpec(r).name} /> },
        ]}
        rows={filtered}
        rowKey={(r) => r.id}
        onRowClick={(r) => setViewing(r)}
        selectedKey={viewing?.id ?? null}
      />
      </ViewScroll>
      {viewing && (
        <CuasInstanceDetailPanel record={viewing}
          onClose={() => setViewing(null)}
          onEdit={canEdit ? () => { const v = viewing; setViewing(null); setEditing(v); } : undefined}
          onOverride={canOverride ? () => { const v = viewing; setViewing(null); setOverride(v); } : undefined}
          onDelete={canRemove ? () => { const v = viewing; setViewing(null); setDeleting(v); } : undefined}
        />
      )}
      {editing && (
        <CuasInstanceForm record={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onSave={(rec) => {
            const isNew = editing === "new";
            addChange(rec.id, identity.name, isNew ? "Registered" : "Record edited");
            setRows((arr) => {
              const i = arr.findIndex((x) => x.id === rec.id);
              return i === -1 ? [rec, ...arr] : arr.map((x, j) => j === i ? rec : x);
            });
            setEditing(null);
            if (isNew) setCreated({ title: "New C-UAS Registered", view: () => setViewing(rec) });
          }}
        />
      )}
      {created && (
        <CreatedDialog title={created.title}
          onClose={() => setCreated(null)}
          onViewDetails={() => { const v = created.view; setCreated(null); v(); }} />
      )}
      <RemoveDialog
        open={!!deleting}
        recordTypeLabel="C-UAS"
        recordLabel={deleting ? `${deleting.id} · ${deleting.name}` : ""}
        warningText="This permanently removes the C-UAS from the inventory."
        onCancel={() => setDeleting(null)}
        onConfirm={() => {
          if (!deleting) return;
          setRows((arr) => arr.filter((x) => x.id !== deleting.id));
          setDeleting(null);
        }}
      />
      {override && (
        <CuasOverrideForm record={override}
          onClose={() => setOverride(null)}
          onSave={(rec, reason) => {
            const before = rows.find((x) => x.id === rec.id);
            setRows((arr) => arr.map((x) => x.id === rec.id ? rec : x));
            auditInventoryOverride(
              auditActor, rec.id, rec.name,
              before ? { status: before.derivedStatus, readiness: before.readiness } : {},
              { status: rec.derivedStatus, readiness: rec.readiness },
              reason,
            );
            setOverride(null);
          }}
        />
      )}
    </>
  );
}

function CuasInstanceForm({
  record, onClose, onSave,
}: { record: CuasInstance | null; onClose: () => void; onSave: (r: CuasInstance) => void }) {
  const isEdit = !!record;
  const [d, setD] = useState<CuasInstance>(() => record ?? {
    id: shortId("CU"),
    name: "Mark-1 EW",
    lat: 31.5, lng: 75.5,
    type: "Soft Kill",
    bands: [], rangeKm: 8, readiness: "Medium",
    ammoOrCapacity: "", status: "Online",
    method: "RF Jamming", wave: "RF_COMPOSITE" as any, bearingDeg: 0,
    callSign: "", crew: "Maj S. Jadhav", operatorRank: "Maj", operatorUnit: DUMMY_UNITS[2],
    zone: SECTOR_OPTS[0], unit: DUMMY_UNITS[2],
    history: "Commissioned · 0 incidents", lastInspectionMs: Date.parse("2026-05-12"),
    derivedStatus: "Idle",
  });
  const model = cuasModelSpec(d);
  /** Apply a catalogue model preset to the instance. */
  const pickModel = (name: string) => {
    const m = CUAS_MODELS.find((x) => x.name === name);
    if (!m) { setD({ ...d, name }); return; }
    setD({ ...d, name: m.name, type: m.cls, rangeKm: m.rangeKm, method: m.method });
  };
  const steps: WizardStep[] = [
    { title: "General",
      canNext: !!d.name,
      content: (
        <>
          <Field label="Name *" value={d.name} onChange={(v) => setD({ ...d, name: v })} placeholder="e.g. Mark-1 EW · Sector 7" />
          <Field label="Location (lat, long)" value={d.zone ?? ""} onChange={(v) => setD({ ...d, zone: v })} placeholder="e.g. 32.234, 75.634" />
          <Select label="Unit" value={d.unit || DUMMY_UNITS[2]} onChange={(v) => setD({ ...d, unit: v })} options={DUMMY_UNITS} />
        </>
      ) },
    { title: "Operator",
      content: (
        <SearchSelect label="Name" value={d.crew || DUMMY_CREW[0]} onChange={(v) => setD({ ...d, crew: v })} options={DUMMY_CREW} />
      ) },
    { title: "Model",
      content: (
        <>
          <SearchSelect label="Name" value={model.name} onChange={pickModel}
            options={CUAS_MODELS.map((m) => m.name)} />
          <AssetDetailsCard
            title={model.name}
            subtitle={`${model.cls} · C-UAS`}
            badges={[`Type: ${model.cls}`, `Range: ${model.range}`]} />
        </>
      ) },
  ];
  return (
    <WizardDrawer
      title={isEdit ? `Edit C-UAS · ${record!.name}` : "Register C-UAS"}
      completeLabel={isEdit ? "Save Changes" : "Submit"}
      steps={steps}
      onClose={onClose}
      onComplete={() => onSave(d)} />
  );
}

function CuasOverrideForm({
  record, onClose, onSave,
}: { record: CuasInstance; onClose: () => void; onSave: (r: CuasInstance, reason: string) => void }) {
  const [next, setNext] = useState<CuasStatus>(record.derivedStatus);
  const [readiness, setReadiness] = useState(record.readiness);
  const [capacity, setCapacity] = useState(record.ammoOrCapacity ?? "");
  const [reason, setReason] = useState("");
  return (
    <DrawerShell title={`Override · ${record.name}`}
      meta={`Currently ${record.derivedStatus} · ${record.readiness} readiness`}
      onClose={onClose}
      onSave={() => onSave({
        ...record,
        derivedStatus: next,
        readiness,
        ammoOrCapacity: capacity,
        override: { reason, at: Date.now(), by: "current operator" },
      }, reason)}
      saveLabel="Apply override">
      <FieldGroup title="Override Status">
        <Select label="New status" value={next} onChange={(v) => setNext(v as CuasStatus)}
          options={["Idle", "Engaged", "Under maintenance"]} />
        <Row>
          <Select label="Readiness" value={readiness} onChange={(v) => setReadiness(v as any)}
            options={["High", "Medium", "Low"]} />
          <Field label="Remaining capacity" value={capacity} onChange={setCapacity} placeholder="e.g. 4 rounds remaining" />
        </Row>
      </FieldGroup>
      <FieldGroup title="Justification">
        <Field label="Reason (logged to audit)" value={reason} onChange={setReason}
          placeholder="e.g. unscheduled maintenance, redeployment, BIT failure" />
      </FieldGroup>
    </DrawerShell>
  );
}

/* ───────────────────────── VP & VA (merged) ───────────────────────── */
/* ─── Sensor state → badge family/label for the bridge detail list ─── */
function sensorStateFamily(s: SensorInstance["status"]): BadgeColorFamily {
  return s === "active" ? "success" : s === "degraded" ? "warning" : s === "offline" ? "error" : "gray";
}
function sensorStateLabel(s: SensorInstance["status"]): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/* =====================================================================
   BRIDGES VIEW — sensor bridges across the AOR. Each row opens a panel
   with the bridge's info and the sensors attached to it.
   ===================================================================== */
function sensorsForBridge(id: BridgeId): SensorInstance[] {
  return SEED_SENSOR_INSTANCES.filter((s) => bridgeIdForZone(s.zoneLabel) === id);
}

/* ── Bridge inventory model (Atmos Web). Seeded from the shared registry and
   enriched with the inventory field-spec attributes (unit, status, protocol,
   location, daily active-hours history). New bridges live in local state. ── */
const BRIDGE_UNIT_OPTS = ["11 ISR Wing", "14 Sqn", "8 AD Regt", "33 AD Bde", "2 Sqn"];
const BRIDGE_PROTOCOL_OPTS = ["STANAG 4586", "MAVLink", "ASTERIX CAT-240", "Cursor-on-Target", "Custom TCP"];
type BridgeStatus = "Online" | "Idle" | "Degraded" | "Offline";

interface LocalBridge {
  id: string;
  name: string;
  lat: number;
  lng: number;
  unit: string;
  status: BridgeStatus;
  dataProtocol: string;
  aor: string;
  zoneFloor: number;
  zoneCeiling: number;
  activeHours: number[];   // last 15 days, hours active per day (0–24); last index = today
}

function bridgeHash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = ((h << 5) - h + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}
/** Deterministic 30-day active-hours history for a bridge (5–24 h/day). */
function bridgeActiveHours(id: string): number[] {
  return Array.from({ length: 30 }, (_, i) => 5 + (bridgeHash(`${id}#${i}`) % 20));
}
function bridgeStatusFamily(s: BridgeStatus): BadgeColorFamily {
  return s === "Online" ? "success" : s === "Degraded" ? "warning" : s === "Offline" ? "error" : "gray";
}
function sensorDotColor(s: SensorInstance["status"]): string {
  return s === "active" ? "#12b76a" : s === "offline" ? "#f04438" : "#f79009";
}

const BRIDGE_COORDS: Record<string, { lat: number; lng: number }> = {
  Pathankot: { lat: 32.234, lng: 75.634 },
  Adampur:   { lat: 31.435, lng: 75.755 },
  Jalandhar: { lat: 31.326, lng: 75.576 },
};

const SEED_BRIDGES: LocalBridge[] = BRIDGE_REGISTRY.map((b, i) => {
  const coord = BRIDGE_COORDS[b.aor] ?? { lat: 31.5, lng: 75.6 };
  const online = sensorsForBridge(b.id).some((s) => s.status === "active");
  return {
    id: b.id,
    name: `${b.aor} Bridge`,
    lat: coord.lat, lng: coord.lng,
    unit: BRIDGE_UNIT_OPTS[i % BRIDGE_UNIT_OPTS.length],
    status: (online ? "Online" : "Idle") as BridgeStatus,
    dataProtocol: BRIDGE_PROTOCOL_OPTS[i % BRIDGE_PROTOCOL_OPTS.length],
    aor: b.aor, zoneFloor: b.zoneFloor, zoneCeiling: b.zoneCeiling,
    activeHours: bridgeActiveHours(b.id),
  };
});

function BridgesView({ onBack }: { onBack: () => void }) {
  const [rows, setRows] = useState<LocalBridge[]>(SEED_BRIDGES);
  const [q, setQ] = useState("");
  const [viewing, setViewing] = useState<LocalBridge | null>(null);
  const [creating, setCreating] = useState(false);
  const [created, setCreated] = useState<{ title: string; view: () => void } | null>(null);

  const filtered = rows.filter((b) => {
    const query = q.trim().toLowerCase();
    if (!query) return true;
    return b.id.toLowerCase().includes(query) ||
           b.name.toLowerCase().includes(query) ||
           b.unit.toLowerCase().includes(query) ||
           b.aor.toLowerCase().includes(query);
  });

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: "Inventory", onClick: onBack }, { label: INVENTORY_META.bridge.title }]}
        title={INVENTORY_META.bridge.title}
        count={filtered.length}
        subtitle={INVENTORY_META.bridge.blurb}
        rightActions={
          <>
            <ImportButton />
            <PrimaryCTAButton icon={<Plus style={{ width: 16, height: 16 }} />} label="Add New Bridge"
            onClick={() => setCreating(true)} />
          </>
        }
        search={{ value: q, onChange: setQ, placeholder: "Search bridges by id, name or unit…" }}
      />
      <ViewScroll>
        <EdgeTable<LocalBridge>
          columns={[
            { id: "id", header: "ID", width: 130, sortable: true, sortAccessor: (b) => b.id, cell: (b) => <MonoCell id={b.id} /> },
            { id: "name", header: "Name", width: 200, sortable: true, sortAccessor: (b) => b.name.toLowerCase(), cell: (b) => <NameCell value={b.name} /> },
            { id: "location", header: "Location", width: 170, cell: (b) => <TextCell primary={`${b.lat.toFixed(3)}, ${b.lng.toFixed(3)}`} /> },
            { id: "unit", header: "Unit", width: 150, filterable: true, filterAccessor: (b) => b.unit, cell: (b) => <TextCell primary={b.unit} /> },
            { id: "status", header: "Status", width: 130, filterable: true, filterAccessor: (b) => b.status, cell: (b) => <BadgeListCell items={[{ label: b.status, family: bridgeStatusFamily(b.status) }]} /> },
          ]}
          rows={filtered}
          rowKey={(b) => b.id}
          onRowClick={(b) => setViewing(b)}
          selectedKey={viewing?.id ?? null}
          emptyState="No bridges match your search."
        />
      </ViewScroll>
      {viewing && <BridgeDetailPanel bridge={viewing} onClose={() => setViewing(null)} />}
      {creating && (
        <BridgeForm
          onClose={() => setCreating(false)}
          onSave={(b) => {
            setRows((arr) => [b, ...arr]);
            setCreating(false);
            setCreated({ title: `${b.name} added`, view: () => setViewing(b) });
          }}
        />
      )}
      {created && (
        <CreatedDialog title={created.title}
          onClose={() => setCreated(null)}
          onViewDetails={() => { const v = created.view; setCreated(null); v(); }} />
      )}
    </>
  );
}

/* Bridge creation — ID is auto-generated (alphanumeric); the operator supplies
   Name + Location, and picks Unit + Data Protocol. */
/** Deterministic opaque auth key the operator copies into the Atmos Bridge device. */
function genBridgeAuthKey(id: string): string {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = ((h << 5) - h + id.charCodeAt(i)) | 0;
  const seg = (n: number) => (Math.abs((h ^ (n * 2654435761)) >>> 0)).toString(16).padStart(8, "0");
  return `edge_brg_${seg(1)}${seg(2)}${seg(3)}${seg(4)}`;
}

function BridgeForm({ onClose, onSave }: { onClose: () => void; onSave: (b: LocalBridge) => void }) {
  const [d, setD] = useState<LocalBridge>(() => ({
    id: shortId("BR-AT"),
    name: "",
    lat: 31.5, lng: 75.6,
    unit: BRIDGE_UNIT_OPTS[0],
    status: "Idle",
    dataProtocol: BRIDGE_PROTOCOL_OPTS[0],
    aor: "", zoneFloor: 1, zoneCeiling: 9,
    activeHours: [],
  }));
  // Authentication — commission the bridge with its issued auth key, then test
  // the device. Atmos Web GENERATES the key here; the operator copies it and
  // pastes it into the Atmos Bridge product to pair the two.
  const [authKey] = useState(() => genBridgeAuthKey(d.id));
  const [copied, setCopied] = useState(false);
  const copyKey = () => {
    navigator.clipboard?.writeText(authKey).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const steps: WizardStep[] = [
    { title: "General",
      canNext: !!d.name.trim(),
      content: (
        <>
          <Field label="Name" required value={d.name} onChange={(v) => setD({ ...d, name: v })} placeholder="e.g. Pathankot Bridge" />
          <Row>
            <FieldNum label="Lat (°)"  value={d.lat} onChange={(v) => setD({ ...d, lat: v })} placeholder="e.g. 32.234" />
            <FieldNum label="Long (°)" value={d.lng} onChange={(v) => setD({ ...d, lng: v })} placeholder="e.g. 75.634" />
          </Row>
          <Select label="Unit" value={d.unit} onChange={(v) => setD({ ...d, unit: v })} options={BRIDGE_UNIT_OPTS} />
        </>
      ) },
    { title: "Authentication",
      content: (
        <>
          <div style={{
            padding: "12px", borderRadius: "var(--radius-button)",
            border: "1px dashed var(--border)", backgroundColor: "var(--muted)",
            fontSize: 12, color: "var(--muted-foreground)", lineHeight: 1.5,
            display: "flex", gap: 8,
          }}>
            <KeyRound size={14} style={{ flexShrink: 0, marginTop: 2, color: "#7839EE" }} />
            <div>This bridge's auth key is generated below. <strong style={{ color: "var(--foreground)" }}>Copy it</strong> and paste it into the Atmos Bridge device (Servers → Connect to Server) to pair the two.</div>
          </div>
          <label style={{ display: "flex", flexDirection: "column", fontFamily: FG }}>
            <span style={formLabel}>Auth Key</span>
            <div style={{
              display: "flex", alignItems: "center", gap: 8,
              padding: "10px 12px", borderRadius: "var(--radius-button)",
              border: "1px solid var(--edge-gray-300)", backgroundColor: "var(--secondary)",
            }}>
              <code style={{ flex: 1, minWidth: 0, fontFamily: "ui-monospace, monospace", fontSize: 13, color: "var(--foreground)", wordBreak: "break-all", lineHeight: 1.5 }}>{authKey}</code>
              <button type="button" onClick={copyKey} style={{ ...formGhostRowBtn, flexShrink: 0 }}>
                {copied ? <Check size={13} /> : <Copy size={13} />} {copied ? "Copied" : "Copy"}
              </button>
            </div>
          </label>
        </>
      ) },
  ];
  return (
    <WizardDrawer
      title="Add New Bridge"
      completeLabel="Submit"
      steps={steps}
      onClose={onClose}
      onComplete={() => onSave({ ...d, name: d.name.trim(), activeHours: bridgeActiveHours(d.id) })}
    />
  );
}

function BridgeDetailPanel({ bridge, onClose }: { bridge: LocalBridge; onClose: () => void }) {
  const sensors = sensorsForBridge(bridge.id as BridgeId);
  // The bridge's pairing key is generated on demand — a fresh random key each
  // time, so every generation is unique (issuing a new key invalidates the old).
  const [authKey, setAuthKey] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const generateKey = () => {
    let hex = "";
    for (let i = 0; i < 32; i++) hex += Math.floor(Math.random() * 16).toString(16);
    setAuthKey(`edge_brg_${hex}`);
    setCopied(false);
  };
  const copyKey = () => {
    if (!authKey) return;
    navigator.clipboard?.writeText(authKey).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  const downloadKey = () => {
    if (!authKey) return;
    const blob = new Blob([authKey], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `${bridge.id.toLowerCase()}-auth-key.txt`; a.click();
    URL.revokeObjectURL(url);
  };
  return (
    <DetailDrawer width={736} onClose={onClose}>
      <DetailHeader title={bridge.id} subtitle={`Sensor Bridge · ${bridge.name}`} onClose={onClose} />
      <DetailBody>
        <DetailSection title="General">
          <KV k="ID"       v={bridge.id} />
          <KV k="Name"     v={bridge.name} />
          <KV k="Location" v={`${bridge.lat.toFixed(3)}, ${bridge.lng.toFixed(3)}`} />
          <KV k="Unit"     v={bridge.unit} />
        </DetailSection>

        <DetailSection title="Authentication">
          <div style={{ gridColumn: "1 / -1" }}>
            {!authKey ? (
              <>
                <div style={{ fontSize: 12, color: "var(--muted-foreground)", fontFamily: FG, marginBottom: 8 }}>
                  Generate a single-use key to pair this bridge. Each key is unique.
                </div>
                <button onClick={generateKey}
                  style={{
                    display: "inline-flex", alignItems: "center", gap: 8,
                    padding: "9px 14px", borderRadius: "var(--radius-button)",
                    border: "1px solid var(--edge-gray-300)", background: "var(--card)",
                    color: "var(--foreground)", fontFamily: FG, fontSize: 13, fontWeight: 600, cursor: "pointer",
                  }}>
                  <KeyRound size={14} /> Generate key
                </button>
              </>
            ) : (
              <>
                <div style={{ fontSize: 12, color: "var(--muted-foreground)", fontFamily: FG, marginBottom: 6 }}>
                  Authentication key
                </div>
                <code style={{
                  display: "block", padding: "12px 12px", borderRadius: "var(--radius-tag)",
                  border: "1px solid var(--border)", backgroundColor: "#FAFBFC",
                  fontFamily: "ui-monospace, monospace", fontSize: 13, color: "var(--foreground)",
                  wordBreak: "break-all", lineHeight: 1.5,
                }}>{authKey}</code>
                <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
                  <button onClick={copyKey} style={formGhostRowBtn}>
                    <Copy size={12} /> {copied ? "Copied" : "Copy"}
                  </button>
                  <button onClick={downloadKey} style={formGhostRowBtn}>
                    <Download size={12} /> Download
                  </button>
                  <button onClick={generateKey} style={formGhostRowBtn}>
                    <KeyRound size={12} /> Regenerate
                  </button>
                </div>
                <div style={{ fontSize: 12, color: "var(--muted-foreground)", fontFamily: FG, marginTop: 8 }}>
                  Generating a new key replaces the previous one.
                </div>
              </>
            )}
          </div>
        </DetailSection>

        <DetailSection title="Health">
          <KV k="Status" v={<BadgeListCell items={[{ label: bridge.status, family: bridgeStatusFamily(bridge.status) }]} />} />
          <div style={{ gridColumn: "1 / -1" }}>
            <UsageHistoryChart data={bridge.activeHours} />
          </div>
        </DetailSection>

        <DetailSection title="Data">
          <KV k="Data Protocol" v={bridge.dataProtocol} />
          <div style={{ gridColumn: "1 / -1" }}>
            <div style={{ fontSize: 12, color: "var(--muted-foreground)", fontFamily: FG, marginBottom: 8 }}>Sensors</div>
            {sensors.length === 0 ? (
              <div style={{ fontSize: 14, color: "var(--muted-foreground)", fontFamily: FG }}>No sensors attached to this bridge.</div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column" }}>
                {sensors.map((s, i) => (
                  <div key={s.id} style={{
                    display: "flex", alignItems: "center", gap: 10,
                    padding: "12px 0", borderTop: i ? "1px solid var(--border)" : "none",
                  }}>
                    <span style={{ width: 10, height: 10, borderRadius: 999, flexShrink: 0, backgroundColor: sensorDotColor(s.status) }} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 14, fontWeight: 600, color: "var(--foreground)", fontFamily: FG,
                        overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{s.name}</div>
                      <div style={{ fontSize: 12, color: "var(--muted-foreground)", fontFamily: FG, marginTop: 2 }}>
                        {s.kind} · {s.id}{s.zoneLabel ? ` · ${s.zoneLabel}` : ""}
                      </div>
                    </div>
                    <BadgeListCell items={[{ label: sensorStateLabel(s.status), family: sensorStateFamily(s.status) }]} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </DetailSection>
      </DetailBody>
    </DetailDrawer>
  );
}

function VpVaView({ onBack }: { onBack: () => void }) {
  const { can, identity } = useOperator();
  const canEdit   = can("vpva.edit") || can("vpva.create");
  const canRemove = can("vpva.remove") || canEdit;
  const auditActor = { actorId: identity.role, actorName: identity.name, actorRole: identity.role };
  const [rows, setRows] = useState<VpVaRecord[]>(SEED_VPVA);
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState<VpVaRecord | "new" | null>(null);
  useEffect(() => { const o = new URLSearchParams(window.location.search).get("open"); if (o === "create") setEditing("new"); else if (o === "detail") setViewing(rows[0] ?? null); }, []);
  const [deleting, setDeleting] = useState<VpVaRecord | null>(null);
  const [viewing, setViewing] = useState<VpVaRecord | null>(null);
  const [created, setCreated] = useState<{ title: string; view: () => void } | null>(null);

  const filtered = rows.filter((r) => {
    const query = q.trim().toLowerCase();
    if (!query) return true;
    return r.id.toLowerCase().includes(query) ||
           r.name.toLowerCase().includes(query) ||
           r.category.toLowerCase().includes(query) ||
           r.kind.toLowerCase().includes(query) ||
           (r.defendedSector?.toLowerCase().includes(query) ?? false);
  });

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: "Inventory", onClick: onBack }, { label: INVENTORY_META.vpva.title }]}
        title={INVENTORY_META.vpva.title}
        count={filtered.length}
        subtitle={INVENTORY_META.vpva.blurb}
        rightActions={canEdit ? (
          <>
            <ImportButton />
            <PrimaryCTAButton icon={<Plus style={{ width: 16, height: 16 }} />} label="New VP / VA"
            onClick={() => setEditing("new")} />
          </>
        ) : undefined}
        search={{ value: q, onChange: setQ, placeholder: "Search VP & VA by name…" }}
      />
      <ViewScroll>
      <div style={{ marginBottom: 12, fontSize: 12, color: "var(--muted-foreground)" }}>
        Spec §10.4 — VP/VA changes are controlled, infrequent, and fully audited because the
        pilot operates within a fixed jurisdiction.
      </div>
      <EdgeTable<VpVaRecord>
        columns={[
          { id: "id", header: "ID", width: 110, sortable: true, sortAccessor: (r) => r.id, cell: (r) => <MonoCell id={r.id} /> },
          { id: "name", header: "Name", width: 220, sortable: true, sortAccessor: (r) => (r.name ?? "").toLowerCase(), cell: (r) => <NameCell value={r.name} /> },
          { id: "sector", header: "Sector", width: 140, filterable: true, filterAccessor: (r) => r.defendedSector || vpSector(r.id), cell: (r) => <TextCell primary={r.defendedSector || vpSector(r.id)} /> },
          { id: "category", header: "Category", width: 150, filterable: true, filterAccessor: (r) => r.category || vpCategory(r.id), cell: (r) => <TextCell primary={r.category || vpCategory(r.id)} /> },
          { id: "areaName", header: "Area Name", width: 180, sortable: true, sortAccessor: (r) => (r.areaName ?? r.defendedSector ?? "").toLowerCase(), cell: (r) => <TextCell primary={r.areaName ?? r.defendedSector ?? "—"} /> },
          { id: "priority", header: "Priority", width: 140,
            filterable: true, filterAccessor: (r) => r.criticality,
            cell: (r) => <BadgeListCell items={[{ label: r.criticality, family: critFamily(r.criticality) }]} /> },
        ]}
        rows={filtered}
        rowKey={(r) => r.id}
        onRowClick={(r) => setViewing(r)}
        selectedKey={viewing?.id ?? null}
      />
      </ViewScroll>
      {viewing && (
        <VpVaDetailPanel record={viewing}
          onClose={() => setViewing(null)}
          onEdit={canEdit ? () => { const v = viewing; setViewing(null); setEditing(v); } : undefined}
          onDelete={canRemove ? () => { const v = viewing; setViewing(null); setDeleting(v); } : undefined}
        />
      )}
      {editing && (
        <VpVaForm record={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onSave={(rec) => {
            const isNew = !rows.find((x) => x.id === rec.id);
            setRows((arr) => {
              const i = arr.findIndex((x) => x.id === rec.id);
              return i === -1 ? [rec, ...arr] : arr.map((x, j) => j === i ? rec : x);
            });
            auditVpVa(auditActor, rec.id, rec.name, isNew ? "created" : "edited");
            setEditing(null);
            if (isNew) setCreated({ title: `New ${rec.kind === "Area" ? "VA" : "VP"} Created`, view: () => setViewing(rec) });
          }}
        />
      )}
      {created && (
        <CreatedDialog title={created.title}
          onClose={() => setCreated(null)}
          onViewDetails={() => { const v = created.view; setCreated(null); v(); }} />
      )}
      <RemoveDialog
        open={!!deleting}
        recordTypeLabel={deleting?.kind === "Area" ? "Vulnerable Area" : "Vulnerable Point"}
        recordLabel={deleting ? `${deleting.id} · ${deleting.name}` : ""}
        warningText="The pilot jurisdiction is fixed. Deleting a VP/VA affects the shared map picture for every operator on shift."
        onCancel={() => setDeleting(null)}
        onConfirm={(reason) => {
          if (!deleting) return;
          setRows((arr) => arr.filter((x) => x.id !== deleting.id));
          auditVpVa(auditActor, deleting.id, deleting.name, "removed", reason);
          setDeleting(null);
        }}
      />
    </>
  );
}

/* Secondary "create on map" CTA — opens the MapPicker; coordinates remain
   the primary/exact path below it. Dashed style marks it as the optional
   visual alternative. */
function MapDropCTA({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick}
      style={{
        display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8,
        width: "100%", padding: "10px 12px", borderRadius: "var(--radius-button)",
        border: "1px dashed #D0D5DD", background: "#FAFBFC", color: "#344054",
        fontFamily: FG, fontSize: 13, fontWeight: 600, cursor: "pointer",
      }}>
      <MapPin size={15} /> {label}
    </button>
  );
}

function VpVaForm({
  record, onClose, onSave,
}: { record: VpVaRecord | null; onClose: () => void; onSave: (r: VpVaRecord) => void }) {
  const isEdit = !!record;
  const DEFAULT_VPVA_POLY = [
    { lat: 32.24, lng: 75.62 }, { lat: 32.24, lng: 75.70 },
    { lat: 32.18, lng: 75.70 }, { lat: 32.18, lng: 75.62 },
  ];
  const [d, setD] = useState<VpVaRecord>(() => record ?? {
    id: shortId("VP"), name: "", kind: "Point",
    criticality: "Medium",
    defendedSector: VP_SECTOR_OPTS[0], category: VP_CATEGORY_BY_SECTOR[VP_SECTOR_OPTS[0]][0],
    alias: "", areaName: "",
    lat: 31.5, lng: 75.5,
    occupancy: "Manned", operationalHours: "24/7", structureType: "Permanent",
  });
  // Boundary entered as "lat, long" vertices — one per line (Area only).
  const [polyText, setPolyText] = useState<string>(() =>
    ((record as any)?.polygon ?? DEFAULT_VPVA_POLY)
      .map((p: { lat: number; lng: number }) => `${p.lat}, ${p.lng}`).join("\n"));
  const parsePoly = (text: string) => text.split("\n").map((l) => l.trim()).filter(Boolean)
    .map((l) => { const [lat, lng] = l.split(/[,\s]+/).map(Number); return { lat, lng }; })
    .filter((p) => Number.isFinite(p.lat) && Number.isFinite(p.lng));
  const [mapOpen, setMapOpen] = useState(false);
  const steps: WizardStep[] = [
    { title: "General",
      canNext: !!d.name,
      content: (
        <>
          <Select label="Type" value={d.kind}
            onChange={(v) => setD({ ...d, kind: v as "Point" | "Area", id: isEdit ? d.id : shortId(v === "Area" ? "VA" : "VP") })}
            options={["Point", "Area"]} />
          <Field label="Name *" value={d.name} onChange={(v) => setD({ ...d, name: v })} placeholder="e.g. Pathankot Airfield" />
          <Field label="Alias" value={d.alias ?? ""} onChange={(v) => setD({ ...d, alias: v })} placeholder="e.g. Air Station North" />
          <Select label="Sector" value={d.defendedSector || VP_SECTOR_OPTS[0]}
            onChange={(v) => setD({ ...d, defendedSector: v, category: VP_CATEGORY_BY_SECTOR[v][0] })}
            options={VP_SECTOR_OPTS} />
          <Select label="Category" value={d.category}
            onChange={(v) => setD({ ...d, category: v })}
            options={VP_CATEGORY_BY_SECTOR[d.defendedSector || VP_SECTOR_OPTS[0]] ?? []} />
        </>
      ) },
    { title: d.kind === "Area" ? "Area" : "Point",
      content: d.kind === "Area" ? (
        /* ── Area flow: name + multi-vertex boundary polygon ── */
        <>
          <Field label="Area Name" value={d.areaName ?? ""} onChange={(v) => setD({ ...d, areaName: v })} placeholder="e.g. Pathankot AOR" />
          <MapDropCTA label="Draw area on map" onClick={() => setMapOpen(true)} />
          <label style={{ display: "flex", flexDirection: "column", gap: 8, fontFamily: FG }}>
            <span style={{ fontSize: 14, fontWeight: 500, lineHeight: "20px", color: "var(--edge-gray-700)" }}>
              Boundary — lat, long per line (3+ vertices) · {parsePoly(polyText).length} vertices
            </span>
            <textarea
              value={polyText}
              onChange={(e) => { setPolyText(e.target.value); setD({ ...d, polygon: parsePoly(e.target.value) }); }}
              rows={6}
              placeholder={"e.g.\n32.24, 75.62\n32.24, 75.70\n32.18, 75.70\n32.18, 75.62"}
              style={{
                width: "100%", boxSizing: "border-box", padding: "8px 12px",
                borderRadius: "var(--radius-button)", border: "1px solid var(--edge-gray-300)",
                backgroundColor: "var(--card)", color: "var(--foreground)",
                fontFamily: "ui-monospace, monospace", fontSize: 13, lineHeight: 1.6,
                outline: "none", resize: "vertical",
              }}
            />
          </label>
        </>
      ) : (
        /* ── Point flow: drop a pin (primary) or enter lat/long (secondary) ── */
        <>
          <MapDropCTA label="Drop pin on map" onClick={() => setMapOpen(true)} />
          <Row>
            <FieldNum label="Lat (°)"  value={d.lat ?? 0} onChange={(v) => setD({ ...d, lat: v })} placeholder="e.g. 32.234" />
            <FieldNum label="Long (°)" value={d.lng ?? 0} onChange={(v) => setD({ ...d, lng: v })} placeholder="e.g. 75.634" />
          </Row>
        </>
      ) },
    { title: "Operations",
      content: (
        <>
          <FieldNum label="Occupancy" value={Number(d.occupancy) || 0} onChange={(v) => setD({ ...d, occupancy: String(v) })} placeholder="e.g. 75" />
          <Select label="Operational Hours" value={d.operationalHours || "24/7"} onChange={(v) => setD({ ...d, operationalHours: v })}
            options={["24/7", "Day only", "Night only", "On demand"]} />
          <Select label="Structure Type" value={d.structureType || "Permanent"} onChange={(v) => setD({ ...d, structureType: v })}
            options={["Permanent", "Temporary", "Hardened", "Mobile"]} />
          <Select label="Priority" value={d.criticality}
            onChange={(v) => setD({ ...d, criticality: v as VPCriticality })}
            options={["Critical", "High", "Medium"]} />
        </>
      ) },
  ];
  return (
    <>
      <WizardDrawer
        title={isEdit ? `Edit VP / VA · ${record!.name}` : "Create VP / VA"}
        completeLabel={isEdit ? "Save Changes" : "Submit"}
        steps={steps}
        onClose={onClose}
        onComplete={() => {
          // VP = single point; VA = 3+ boundary vertices. Kind is derived here.
          const poly = parsePoly(polyText);
          const isAreaNow = poly.length >= 3;
          onSave({ ...d, kind: isAreaNow ? "Area" : "Point", polygon: isAreaNow ? poly : undefined });
        }} />
      {mapOpen && (d.kind === "Area" ? (
        <MapPicker mode="area"
          center={parsePoly(polyText)[0] ?? { lat: d.lat ?? 0, lng: d.lng ?? 0 }}
          initial={parsePoly(polyText)}
          onConfirm={(points) => {
            setPolyText(points.map((p) => `${p.lat}, ${p.lng}`).join("\n"));
            setD({ ...d, polygon: points });
            setMapOpen(false);
          }}
          onClose={() => setMapOpen(false)} />
      ) : (
        <MapPicker mode="point"
          center={{ lat: d.lat ?? 0, lng: d.lng ?? 0 }}
          initial={Number.isFinite(d.lat) && ((d.lat ?? 0) !== 0 || (d.lng ?? 0) !== 0) ? [{ lat: d.lat!, lng: d.lng! }] : []}
          onConfirm={(points) => {
            const p = points[0];
            setD({ ...d, lat: p.lat, lng: p.lng });
            setMapOpen(false);
          }}
          onClose={() => setMapOpen(false)} />
      ))}
    </>
  );
}

/* ───────────────────────── SENSORS ───────────────────────── */
/* Add-Sensors intro — sensors are never added one by one; they are pulled
   in through a bridge. This explainer panel sits between the "Add New Sensor"
   button and the bridge flow, surfacing the "Add Bridge" CTA. */
function AddSensorsIntroDrawer({
  onClose, onAddBridge,
}: { onClose: () => void; onAddBridge: () => void }) {
  const steps = [
    { icon: <Network size={14} />, title: "Connect a bridge", body: "A bridge is the gateway that ingests sensor feeds from a forward post." },
    { icon: <Radio size={14} />,   title: "Sensors are populated here", body: "Every sensor wired to that bridge is listed on this page automatically — for visibility." },
    { icon: <ExternalLink size={14} />, title: "Managed in Atmos Bridge", body: "Sensors aren't configured from here. To add, edit or remove them, use the Atmos Bridge product." },
  ];
  return (
    <div onClick={onClose}
      style={{
        position: "fixed", inset: 0, zIndex: 80,
        backgroundColor: "rgba(15,23,42,0.45)",
        display: "flex", justifyContent: "flex-end", fontFamily: FG,
      }}>
      <div onClick={(e) => e.stopPropagation()}
        style={{
          width: 360, maxWidth: "100%", height: "100%",
          backgroundColor: "#FFFFFF",
          boxShadow: "-12px 0 28px rgba(0,0,0,0.25)",
          display: "flex", flexDirection: "column",
        }}>
        {/* Header */}
        <div style={{
          padding: "20px 20px", borderBottom: "1px solid #EAECF0",
          display: "flex", alignItems: "flex-start", gap: 12,
        }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 20, fontWeight: 700, color: "#101828", letterSpacing: -0.2 }}>
              Add Sensors
            </div>
            <div style={{ fontSize: 14, color: "#667085", marginTop: 4 }}>
              Sensors are added through a bridge
            </div>
          </div>
          <button onClick={onClose} aria-label="Close"
            style={{
              width: 28, height: 28, padding: 0, borderRadius: "var(--radius-button)",
              border: "none", backgroundColor: "transparent",
              color: "#667085", cursor: "pointer",
              display: "inline-flex", alignItems: "center", justifyContent: "center",
            }}>
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div style={{
          flex: 1, overflow: "auto", padding: "20px 16px",
          display: "flex", flexDirection: "column", gap: 16,
          backgroundColor: "#FFFFFF",
        }}>
          <div style={{
            border: "1px solid #EAECF0", borderRadius: 12,
            backgroundColor: "#FFFFFF", overflow: "hidden",
          }}>
            {steps.map((s, i) => (
              <div key={i} style={{
                display: "flex", gap: 10, alignItems: "flex-start",
                padding: "12px 14px",
                borderTop: i > 0 ? "1px solid #F2F4F7" : "none",
              }}>
                <div style={{ color: "#98A2B3", flexShrink: 0, marginTop: 1, lineHeight: 0 }}>{s.icon}</div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: "#101828" }}>{s.title}</div>
                  <div style={{ fontSize: 12, color: "#667085", lineHeight: 1.5, marginTop: 1 }}>{s.body}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div style={{
          padding: "16px 16px", borderTop: "1px solid #EAECF0",
          backgroundColor: "#FFFFFF",
          display: "flex", flexDirection: "column", gap: 8,
        }}>
          <button onClick={onAddBridge} style={formPrimaryBtn}>
            <Plus size={15} /> Add Bridge
          </button>
          <button onClick={onClose} style={formGhostBtn}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

function SensorInstancesView({ onBack }: { onBack: () => void }) {
  const { can, identity } = useOperator();
  const canEdit   = can("sensor.edit") || can("sensor.create");
  const canRemove = can("sensor.remove");
  const auditActor = { actorId: identity.role, actorName: identity.name, actorRole: identity.role };

  const [rows, setRows] = useState<SensorInstance[]>(SEED_SENSOR_INSTANCES);
  const [q, setQ] = useState("");
  const [viewing, setViewing] = useState<SensorInstance | null>(null);
  const [editing, setEditing] = useState<SensorInstance | null>(null);
  const [removing, setRemoving] = useState<SensorInstance | null>(null);
  const [created, setCreated] = useState<{ title: string; view: () => void } | null>(null);
  // Add-sensor flow: intro explainer → bridge integration drawer.
  const [addStep, setAddStep] = useState<null | "intro" | "bridge">(null);

  const filtered = rows.filter((r) => {
    const query = q.trim().toLowerCase();
    if (!query) return true;
    return r.id.toLowerCase().includes(query) ||
           r.name.toLowerCase().includes(query) ||
           r.protocol.toLowerCase().includes(query) ||
           r.catalogueTypeId.toLowerCase().includes(query);
  });

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: "Inventory", onClick: onBack }, { label: INVENTORY_META.sensor.title }]}
        title={INVENTORY_META.sensor.title}
        count={filtered.length}
        subtitle={INVENTORY_META.sensor.blurb}
        rightActions={canEdit ? (
          <>
            <ImportButton />
            <PrimaryCTAButton icon={<Plus style={{ width: 16, height: 16 }} />} label="Add New Sensor"
              onClick={() => setAddStep("intro")} />
          </>
        ) : <ImportButton />}
        search={{ value: q, onChange: setQ, placeholder: "Search sensors by name…" }}
      />
      <ViewScroll>
      <EdgeTable<SensorInstance>
        columns={[
          { id: "id", header: "ID", width: 130, sortable: true, sortAccessor: (r) => r.id, cell: (r) => <MonoCell id={r.id} /> },
          { id: "name", header: "Name", width: 200, sortable: true, sortAccessor: (r) => (r.name ?? "").toLowerCase(), cell: (r) => <NameCell value={r.name} /> },
          { id: "bridge", header: "Bridge Name", width: 150,
            filterable: true, filterAccessor: (r) => r.bridgeName ?? bridgeById(bridgeIdForZone(r.zoneLabel))?.aor ?? "—",
            cell: (r) => <TextCell primary={r.bridgeName ?? bridgeById(bridgeIdForZone(r.zoneLabel))?.aor ?? "—"} /> },
          { id: "status", header: "Status", width: 150,
            filterable: true, filterAccessor: (r) => r.status,
            cell: (r) => <BadgeListCell items={[{ label: r.status, family: sensorStatusFamily(r.status) }]} /> },
          { id: "operator", header: "Operator Name", width: 180,
            filterable: true,
            filterAccessor: (r) => operatorSpec(r.source ?? pick(DUMMY_OPERATORS, r.id), r.id).name,
            cell: (r) => <TextCell primary={operatorSpec(r.source ?? pick(DUMMY_OPERATORS, r.id), r.id).name} /> },
          { id: "model", header: "Model Name", width: 200,
            filterable: true, filterAccessor: (r) => sensorModelName(r.catalogueTypeId),
            cell: (r) => <TextCell primary={sensorModelName(r.catalogueTypeId)} /> },
        ]}
        rows={filtered}
        rowKey={(r) => r.id}
        onRowClick={(r) => setViewing(r)}
        selectedKey={viewing?.id ?? null}
      />
      </ViewScroll>
      {viewing && (
        <SensorInstanceDetailPanel record={viewing}
          onClose={() => setViewing(null)}
          onEdit={canEdit ? () => { const v = viewing; setViewing(null); setEditing(v); } : undefined}
          onDelete={canRemove ? () => { const v = viewing; setViewing(null); setRemoving(v); } : undefined}
        />
      )}
      {editing && (
        <SensorInstanceForm record={editing}
          onClose={() => setEditing(null)}
          onSave={(rec) => {
            const isNew = !rows.find((x) => x.id === rec.id);
            addChange(rec.id, identity.name, isNew ? "Registered" : "Record edited");
            setRows((arr) => {
              const i = arr.findIndex((x) => x.id === rec.id);
              return i === -1 ? [rec, ...arr] : arr.map((x, j) => j === i ? rec : x);
            });
            auditSensor(auditActor, rec.id, rec.name ?? rec.id, isNew ? "created" : "edited");
            setEditing(null);
            if (isNew) setCreated({ title: "New Sensor Registered", view: () => setViewing(rec) });
          }}
        />
      )}
      {created && (
        <CreatedDialog title={created.title}
          onClose={() => setCreated(null)}
          onViewDetails={() => { const v = created.view; setCreated(null); v(); }} />
      )}
      <RemoveDialog
        open={!!removing}
        recordTypeLabel="Sensor"
        recordLabel={removing ? `${removing.id} · ${removing.name}` : ""}
        warningText="Removing a sensor cuts its contribution to the fused RASP. Confirm this is the right action before proceeding."
        onCancel={() => setRemoving(null)}
        onConfirm={(reason) => {
          if (!removing) return;
          setRows((arr) => arr.filter((x) => x.id !== removing.id));
          auditSensor(auditActor, removing.id, removing.name ?? removing.id, "removed", undefined, undefined, reason);
          setRemoving(null);
        }}
      />
      {/* Add-Sensor flow: explainer → bridge integration → sensors pulled in. */}
      {addStep === "intro" && (
        <AddSensorsIntroDrawer
          onClose={() => setAddStep(null)}
          onAddBridge={() => setAddStep("bridge")}
        />
      )}
      {addStep === "bridge" && (
        <BridgeIntegrationDrawer
          onClose={() => setAddStep(null)}
          onConnected={(bridgeId, label, sensorCount) => {
            // A bridge brings ALL its connected sensors into the inventory.
            const tmpl = SEED_SENSOR_INSTANCES;
            const fresh: SensorInstance[] = Array.from({ length: sensorCount }, (_, i) => ({
              ...tmpl[i % tmpl.length],
              id: `${bridgeId}-S${i + 1}`,
              name: `${label} · Sensor ${i + 1}`,
              status: "active",
              zoneLabel: label,
              bridgeName: label,
            }));
            fresh.forEach((s) => {
              addChange(s.id, identity.name, "Registered via bridge");
              auditSensor(auditActor, s.id, s.name ?? s.id, "created");
            });
            setRows((arr) => [...fresh, ...arr]);
            setAddStep(null);
            setCreated({
              title: `Bridge connected · ${sensorCount} sensors added`,
              view: () => setViewing(fresh[0] ?? null),
            });
          }}
        />
      )}
    </>
  );
}

/* =====================================================================
   BRIDGE INTEGRATION — side panel that wires a new bridge (which in
   turn brings sensors into the inventory). Per the ops brief the flow
   is 6 conceptual steps; we collapse them into a single, simple
   side-panel form with vertically stacked cards so it matches every
   other addition flow in the app:
     • Identity         — give the bridge a name + location
     • Authentication   — generate the key, copy / download
     • Connection test  — run the test, show success (sensor count) /
                          failure (retry)
   ===================================================================== */
function BridgeIntegrationDrawer({
  onClose, onConnected,
}: {
  onClose: () => void;
  onConnected: (bridgeId: string, label: string, sensorCount: number) => void;
}) {
  const [name, setName]         = useState("");
  const [location, setLocation] = useState("");
  const [authKey, setAuthKey]   = useState<string | null>(null);
  const [phase, setPhase]       = useState<"form" | "testing" | "success" | "failed">("form");
  const [sensorCount, setSensorCount] = useState(0);

  // Bridge ID is derived from the name once the key is created so it
  // stays stable across re-renders.
  const bridgeId = useMemo(() => {
    if (!authKey) return null;
    return `BR-${(name + authKey).replace(/[^A-Z0-9]/gi, "").slice(0, 4).toUpperCase()}`;
  }, [name, authKey]);

  const generateKey = () => {
    if (!name.trim()) return;
    // Demo-only key — looks like a real base64 token.
    const bytes = Array.from({ length: 32 }, () =>
      "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/"[
        Math.floor(Math.random() * 64)
      ]).join("");
    setAuthKey(`atm-bridge-${bytes}=`);
  };

  const checkConnection = () => {
    setPhase("testing");
    setTimeout(() => {
      const ok = Math.random() > 0.2;
      if (ok) {
        setSensorCount(2 + Math.floor(Math.random() * 4));
        setPhase("success");
      } else {
        setPhase("failed");
      }
    }, 1500);
  };

  const finish = () => {
    if (phase === "success" && bridgeId) {
      onConnected(bridgeId, name.trim(), sensorCount);
    } else {
      onClose();
    }
  };

  const copyKey = () => {
    if (!authKey) return;
    try { navigator.clipboard.writeText(authKey); } catch { /* noop */ }
  };
  const downloadKey = () => {
    if (!authKey) return;
    const blob = new Blob([authKey], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${(bridgeId ?? "atmos-bridge").toLowerCase()}-key.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Footer CTA changes by phase
  let primaryLabel = "Generate authentication key";
  let primaryAction: () => void = generateKey;
  let primaryDisabled = name.trim().length === 0;
  if (authKey && phase === "form")  { primaryLabel = "Check connection";     primaryAction = checkConnection; primaryDisabled = false; }
  if (phase === "testing")          { primaryLabel = "Checking…";             primaryAction = () => {};         primaryDisabled = true;  }
  if (phase === "failed")           { primaryLabel = "Re-test Connection";   primaryAction = checkConnection;  primaryDisabled = false; }
  if (phase === "success")          { primaryLabel = "Add bridge";           primaryAction = finish;           primaryDisabled = false; }

  return (
    <div onClick={onClose}
      style={{
        position: "fixed", inset: 0, zIndex: 80,
        backgroundColor: "rgba(15,23,42,0.45)",
        display: "flex", justifyContent: "flex-end", fontFamily: FG,
      }}>
      <div onClick={(e) => e.stopPropagation()}
        style={{
          width: 360, maxWidth: "100%", height: "100%",
          backgroundColor: "#FFFFFF",
          boxShadow: "-12px 0 28px rgba(0,0,0,0.25)",
          display: "flex", flexDirection: "column",
        }}>
        {/* Header */}
        <div style={{
          padding: "20px 20px", borderBottom: "1px solid #EAECF0",
          display: "flex", alignItems: "flex-start", gap: 12,
        }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 20, fontWeight: 700, color: "#101828", letterSpacing: -0.2 }}>
              Add a new bridge
            </div>
            <div style={{ fontSize: 14, color: "#667085", marginTop: 4 }}>
              Sensors are wired in through a bridge
            </div>
          </div>
          <button onClick={onClose} aria-label="Close"
            style={{
              width: 28, height: 28, padding: 0, borderRadius: "var(--radius-button)",
              border: "none", backgroundColor: "transparent",
              color: "#667085", cursor: "pointer",
              display: "inline-flex", alignItems: "center", justifyContent: "center",
            }}>
            <X size={18} />
          </button>
        </div>

        {/* Body — stacked cards, no tabs */}
        <div style={{
          flex: 1, overflow: "auto", padding: "16px 16px 24px",
          display: "flex", flexDirection: "column", gap: 20,
          backgroundColor: "#FFFFFF",
        }}>
          {/* Identity */}
          <FormCard title="Identity">
            <FormField label="Bridge name">
              <input value={name} onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Pathankot North Bridge"
                style={formInputSty} autoFocus />
            </FormField>
            <FormField label="Location">
              <input value={location} onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Sector 4 · Forward post"
                style={formInputSty} />
            </FormField>
          </FormCard>

          {/* Authentication */}
          <FormCard title="Authentication">
            {!authKey && (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <div style={{ fontSize: 12, color: "#667085", lineHeight: 1.5 }}>
                  Generate a single-use authentication key for this bridge.
                  You'll paste it into the bridge product to pair it.
                </div>
              </div>
            )}
            {authKey && (
              <>
                <FormField label="Authentication key">
                  <div style={{
                    padding: "12px 12px", borderRadius: "var(--radius-tag)",
                    border: "1px solid var(--border)", backgroundColor: "#FAFBFC",
                    fontFamily: FG, fontSize: 12,
                    color: "#101828", letterSpacing: 0.2,
                    wordBreak: "break-all", lineHeight: 1.5,
                  }}>
                    {authKey}
                  </div>
                </FormField>
                <div style={{ display: "flex", gap: 8 }}>
                  <button onClick={copyKey} style={formGhostRowBtn}>
                    <Copy size={12} /> Copy
                  </button>
                  <button onClick={downloadKey} style={formGhostRowBtn}>
                    <Download size={12} /> Download
                  </button>
                </div>
                <div style={{
                  marginTop: 12,
                  padding: "12px 12px", borderRadius: "var(--radius-tag)",
                  border: "1px dashed #D0D5DD", backgroundColor: "#FAFBFC",
                  fontSize: 12, color: "#475467", lineHeight: 1.5,
                  display: "flex", gap: 8,
                }}>
                  <KeyRound size={14} style={{ flexShrink: 0, marginTop: 2, color: "#a855f7" }} />
                  <div>
                    <div style={{ fontWeight: 600, color: "#101828", marginBottom: 6 }}>
                      Finish pairing in Atmos Bridge
                    </div>
                    <ol style={{ margin: 0, paddingLeft: 18, listStyleType: "decimal", listStylePosition: "outside", display: "flex", flexDirection: "column", gap: 4 }}>
                      <li style={{ listStyleType: "decimal" }}>Open the Atmos Bridge product and add a new bridge.</li>
                      <li style={{ listStyleType: "decimal" }}>Paste this authentication key to complete pairing.</li>
                      <li style={{ listStyleType: "decimal" }}>Return here and check the connection.</li>
                    </ol>
                  </div>
                </div>
              </>
            )}
          </FormCard>

          {/* Connection test result */}
          {(phase === "testing" || phase === "success" || phase === "failed") && (
            <FormCard title="Connection Test">
              <div style={{
                padding: "12px 4px",
                display: "flex", flexDirection: "column", alignItems: "center", gap: 8,
              }}>
                {phase === "testing" && (
                  <>
                    <div style={{
                      width: 36, height: 36, borderRadius: 999,
                      backgroundColor: "#a855f714",
                      border: "1px solid #a855f740",
                      display: "inline-flex", alignItems: "center", justifyContent: "center",
                      color: "#a855f7",
                      animation: "atmos-bridge-spin 1s linear infinite",
                    }}>
                      <Loader size={16} />
                    </div>
                    <div style={{ fontSize: 12, color: "#475467" }}>
                      Probing bridge {bridgeId}…
                    </div>
                  </>
                )}
                {phase === "success" && (
                  <>
                    <div style={{
                      width: 44, height: 44, borderRadius: 999,
                      backgroundColor: "#10b98115",
                      border: "1px solid #10b98140",
                      display: "inline-flex", alignItems: "center", justifyContent: "center",
                      color: "#10b981",
                    }}>
                      <CheckCircle2 size={20} />
                    </div>
                    <div style={{ fontSize: 14, fontWeight: 600, color: "#101828" }}>
                      Bridge connected
                    </div>
                    <div style={{ fontSize: 12, color: "#667085", textAlign: "center", maxWidth: 250 }}>
                      <strong>{sensorCount} sensors</strong> are now listed on this page. Manage them from the Atmos Bridge product.
                    </div>
                  </>
                )}
                {phase === "failed" && (
                  <>
                    <div style={{
                      width: 44, height: 44, borderRadius: 999,
                      backgroundColor: "#dc262615",
                      border: "1px solid #dc262640",
                      display: "inline-flex", alignItems: "center", justifyContent: "center",
                      color: "#dc2626",
                    }}>
                      <XCircle size={20} />
                    </div>
                    <div style={{ fontSize: 14, fontWeight: 600, color: "#101828" }}>
                      Connection failed
                    </div>
                    <div style={{ fontSize: 12, color: "#667085", textAlign: "center", maxWidth: 240 }}>
                      Confirm the key has been pasted into the bridge product, then re-test.
                    </div>
                  </>
                )}
              </div>
            </FormCard>
          )}
        </div>

        {/* Footer */}
        <div style={{
          padding: "16px 16px", borderTop: "1px solid #EAECF0",
          backgroundColor: "#FFFFFF",
          display: "flex", flexDirection: "column", gap: 8,
        }}>
          <button onClick={primaryAction} disabled={primaryDisabled}
            style={{
              ...formPrimaryBtn,
              opacity: primaryDisabled ? 0.5 : 1,
              cursor: primaryDisabled ? "not-allowed" : "pointer",
            }}>
            {primaryLabel}
          </button>
          <button onClick={onClose}
            style={formGhostBtn}>
            Cancel
          </button>
        </div>
      </div>

      <style>{`
        @keyframes atmos-bridge-spin {
          from { transform: rotate(0deg); }
          to   { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}


function SensorInstanceForm({
  record, onClose, onSave,
}: { record: SensorInstance | null; onClose: () => void; onSave: (r: SensorInstance) => void }) {
  const isEdit = !!record;
  const [d, setD] = useState<SensorInstance>(() => record ?? blankSensorInstance());
  const typeOptions = sensorTypes.map((t) => t.id);
  const model = sensorModelSpec(d.catalogueTypeId);
  const steps: WizardStep[] = [
    { title: "General",
      canNext: !!d.name,
      content: (
        <>
          <Field label="Name *" value={d.name ?? ""} onChange={(v) => setD({ ...d, name: v })} placeholder="e.g. Adampur EO/IR Mast" />
          <Field label="Location (lat, long)" value={d.zoneLabel ?? ""} onChange={(v) => setD({ ...d, zoneLabel: v })} placeholder="e.g. 31.43, 75.76" />
          <Select label="Unit" value={d.unit || DUMMY_UNITS[0]} onChange={(v) => setD({ ...d, unit: v })} options={DUMMY_UNITS} />
        </>
      ) },
    { title: "Operator",
      content: (
        <SearchSelect label="Name" value={d.source || DUMMY_OPERATORS[0]} onChange={(v) => setD({ ...d, source: v })} options={DUMMY_OPERATORS} />
      ) },
    { title: "Model",
      content: (() => {
        const sm = sensorModelSpec(d.catalogueTypeId);
        return (
          <>
            <SearchSelect label="Name" value={d.catalogueTypeId} onChange={(v) => setD({ ...d, catalogueTypeId: v })}
              options={sensorTypes.map((t) => ({ label: t.typeName, value: t.id }))} />
            <AssetDetailsCard
              title={d.catalogueTypeId}
              subtitle={`${sm.name} · ${sm.type}`}
              badges={[`Type: ${sm.type}`, `Range: ${sm.range}`]} />
          </>
        );
      })() },
  ];
  return (
    <WizardDrawer
      title={isEdit ? `Edit sensor · ${record!.id}` : "Register sensor"}
      completeLabel={isEdit ? "Save Changes" : "Submit"}
      steps={steps}
      onClose={onClose}
      onComplete={() => onSave(d)} />
  );
}

function blankSensorInstance(): SensorInstance {
  return {
    id: shortId("SI"),
    name: "", kind: "RADAR",
    lat: 31.5, lng: 75.5, rangeKm: 30,
    status: "active",
    catalogueTypeId: sensorTypes[0]?.id ?? "",
    protocol: "Asterix CAT-48",
    liveDataAvailable: true,
    zoneLabel: SECTOR_OPTS[0], unit: DUMMY_UNITS[0],
    source: "Maj S. Jadhav", operatorRank: "Maj", operatorUnit: DUMMY_UNITS[0],
    history: "99.2% uptime / 14d", lastInspectionMs: Date.parse("2026-05-08"),
    dataStream: "kafka://sensor-pipeline", videoStream: "rtsp://eo-feed/stream1",
  };
}

function SensorStatusPill({ status }: { status: SensorInstance["status"] }) {
  const c = status === "active" ? "#10b981"
          : status === "degraded" ? "#f59e0b"
          : status === "offline"  ? "#dc2626"
          : "#64748b";
  return (
    <span style={{
      padding: "4px 12px", borderRadius: 3,
      backgroundColor: `${c}15`, color: c,
      border: `1px solid ${c}40`,
      fontSize: 14, fontWeight: 600, letterSpacing: 0.2,
      fontFamily: FG, textTransform: "uppercase",
    }}>{status}</span>
  );
}

/* ───────────────────────── SHARED PRIMITIVES ───────────────────────── */
const iconBtn: React.CSSProperties = {
  display: "inline-flex", alignItems: "center", justifyContent: "center",
  width: 26, height: 26, padding: 0,
  border: "1px solid var(--border)", borderRadius: "var(--radius-button)",
  backgroundColor: "var(--card)",
  color: "var(--foreground)", cursor: "pointer",
};
const hintStyle: React.CSSProperties = {
  display: "flex", alignItems: "flex-start", gap: 8,
  padding: "8px 8px",
  fontSize: 12, color: "var(--muted-foreground)",
  backgroundColor: "var(--secondary)",
  borderRadius: "var(--radius-tag)",
};
// Unified primary CTA — black background, 2px radius. The `color` arg is
// retained for call-site compatibility but no longer affects the visual.
function primaryBtn(_color?: string): React.CSSProperties {
  void _color;
  return {
    display: "inline-flex", alignItems: "center", gap: 4,
    padding: "8px 16px", borderRadius: "var(--radius-button)", border: "none",
    backgroundColor: "var(--primary)", color: "var(--primary-foreground)",
    fontFamily: FG, fontSize: 12, fontWeight: 700,
    cursor: "pointer",
  };
}

function DrawerShell({
  title, meta, onClose, onSave, saveLabel, children,
}: {
  title: string; meta?: string;
  onClose: () => void; onSave: () => void;
  saveLabel: string;
  children: React.ReactNode;
}) {
  return (
    <div onClick={onClose}
      style={{
        position: "fixed", inset: 0, zIndex: 80,
        backgroundColor: "rgba(15,23,42,0.45)",
        display: "flex", justifyContent: "flex-end", fontFamily: FG,
      }}>
      <div onClick={(e) => e.stopPropagation()}
        style={{
          width: 360, maxWidth: "100%", height: "100%",
          backgroundColor: "var(--card)",
          boxShadow: "-12px 0 28px rgba(0,0,0,0.25)",
          display: "flex", flexDirection: "column",
        }}>
        <div style={{
          padding: "20px 20px", borderBottom: "1px solid var(--border)",
          display: "flex", alignItems: "flex-start", gap: 12,
        }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 20, fontWeight: 700, color: "#101828", letterSpacing: -0.2 }}>{title}</div>
            {meta && <div style={{ fontSize: 14, color: "#667085", marginTop: 4 }}>{meta}</div>}
          </div>
          <button onClick={onClose} style={iconBtn}><X size={14} /></button>
        </div>
        <div style={{ flex: 1, overflow: "auto", padding: "16px 20px",
          display: "flex", flexDirection: "column", gap: 16,
          backgroundColor: "var(--background)" }}>
          {children}
        </div>
        <div style={{
          padding: "16px 20px", borderTop: "1px solid var(--border)",
          backgroundColor: "var(--card)",
          display: "flex", flexDirection: "column", gap: 8,
        }}>
          <button onClick={onSave} style={{
            width: "100%", height: 44, borderRadius: "var(--radius-button)",
            border: "none",
            backgroundColor: "var(--primary)", color: "var(--primary-foreground)",
            fontFamily: FG, fontSize: 14, fontWeight: 600, cursor: "pointer",
          }}>{saveLabel}</button>
          <button onClick={onClose} style={{
            width: "100%", height: 44, borderRadius: "var(--radius-button)",
            border: "1px solid #D0D5DD",
            backgroundColor: "#fff", color: "#101828",
            fontFamily: FG, fontSize: 14, fontWeight: 600, cursor: "pointer",
          }}>Cancel</button>
        </div>
      </div>
    </div>
  );
}

function FieldGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{
      border: "1px solid #F2F4F7", borderRadius: "var(--radius-card)",
      backgroundColor: "#fff",
      padding: "20px 24px",
      boxShadow: "0 1px 2px rgba(16,24,40,0.03), 0 6px 16px -4px rgba(16,24,40,0.04)",
    }}>
      <div style={{
        fontSize: 14, fontWeight: 700, color: "#101828",
        paddingBottom: 16, marginBottom: 4,
        borderBottom: "1px solid #EAECF0",
      }}>{title}</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 16, paddingTop: 16 }}>
        {children}
      </div>
    </div>
  );
}
function Row({ children }: { children: React.ReactNode }) {
  // One field per line (full width) to match the 360px form spec.
  return <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>{children}</div>;
}
/* Shared form styling — large labels + roomy rounded inputs per the spec. */
const formLabel: React.CSSProperties = {
  fontSize: 14, fontWeight: 500, color: "#475467", marginBottom: 8,
};
const formInput: React.CSSProperties = {
  width: "100%", height: 44, boxSizing: "border-box",
  padding: "0 12px", borderRadius: "var(--radius-button)",
  border: "1px solid var(--edge-gray-300)",
  backgroundColor: "#fff", color: "#1d2939",
  boxShadow: "var(--edge-shadow-hairline)",
  fontFamily: FG, fontSize: 14,
  outline: "none",
};
function Field({ label, value, onChange, placeholder, required }: {
  label: string; value: string; onChange: (v: string) => void;
  placeholder?: string; required?: boolean;
}) {
  return (
    <label style={{ display: "flex", flexDirection: "column", fontFamily: FG }}>
      <span style={formLabel}>
        {label}{required && <span style={{ color: "#dc2626" }}> *</span>}
      </span>
      <input value={value} onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder} style={formInput} />
    </label>
  );
}
/** Read-only field — shows a derived/catalogue value the operator can't edit. */
function ReadOnlyField({ label, value }: { label: string; value: string }) {
  return (
    <label style={{ display: "flex", flexDirection: "column", fontFamily: FG }}>
      <span style={formLabel}>{label}</span>
      <div style={{
        ...formInput,
        display: "flex", alignItems: "center",
        backgroundColor: "#F9FAFB", color: "#475467",
      }}>{value || "—"}</div>
    </label>
  );
}
function FieldNum({ label, value, onChange, placeholder }: {
  label: string; value: number; onChange: (v: number) => void; placeholder?: string;
}) {
  return (
    <label style={{ display: "flex", flexDirection: "column", fontFamily: FG }}>
      <span style={formLabel}>{label}</span>
      <input type="number" value={value}
        onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
        placeholder={placeholder} style={formInput} />
    </label>
  );
}
/* SearchSelect now lives in ../shared/SearchSelect (search-icon + searchbar UX). */

function Select({ label, value, onChange, options }: {
  label?: string; value: string; onChange: (v: string) => void; options: string[];
}) {
  const inner = (
    <EdgeSelect value={value} onChange={onChange} options={options} />
  );
  if (!label) return inner;
  return (
    <label style={{ display: "flex", flexDirection: "column", fontFamily: FG }}>
      <span style={formLabel}>{label}</span>
      {inner}
    </label>
  );
}

/* ============================================================
   ENEMY ELEMENTS — PRD §10.4 enemy C-UAS / enemy VP / enemy VA
   Intel-driven situational-awareness records with confidence + source.
   ============================================================ */

interface EnemyCommon {
  id: string;
  name: string;
  category?: string;
  country: string;          // owning enemy country (non-India)
  status: "Tentative" | "Assessed" | "Confirmed";
  confidence: number;       // 0..1
  sourceType: string;
  sourceRef?: string;
  sourceTimestampMs?: number;
  lastAssessedMs: number;
  notes?: string;
  active: boolean;
}
interface EnemyCuasRecord extends EnemyCommon {
  lat: number; lng: number;
  cuasType?: string;
  effectRadiusKm?: number;
  orientationDeg?: number;
}
/** Merged foe VP & VA — `vpKind` discriminates Point vs Area. */
interface EnemyVpVaRecord extends EnemyCommon {
  vpKind: "Point" | "Area";
  sector?: string;
  significance?: string;
  // Point geometry
  lat?: number; lng?: number;
  // Area geometry
  polygon?: Array<{ lat: number; lng: number }>;
}

const SEED_ENEMY_CUAS: EnemyCuasRecord[] = padEnemy([
  { id: "E-CUAS-01", name: "Sialkot Bn HQ EW",     cuasType: "RF Jammer",     country: "Pakistan",    lat: 32.482, lng: 74.535, effectRadiusKm: 12, orientationDeg: 90,
    status: "Assessed",  confidence: 0.78, sourceType: "SIGINT", sourceRef: "INT-2402-K12", sourceTimestampMs: Date.now() - 26*3600_000, lastAssessedMs: Date.now() - 2*3600_000, notes: "Active jammer at cross-border post.", active: true },
  { id: "E-CUAS-02", name: "Shakargarh AD post",   cuasType: "Kinetic",       country: "Pakistan",    lat: 32.265, lng: 74.978, effectRadiusKm: 8,
    status: "Confirmed", confidence: 0.91, sourceType: "HUMINT", sourceRef: "INT-2402-K13", sourceTimestampMs: Date.now() - 48*3600_000, lastAssessedMs: Date.now() - 1*3600_000, notes: "Confirmed AD post.", active: true },
  { id: "E-CUAS-03", name: "Daska mobile EW",      cuasType: "GNSS Spoofer",  country: "China",       lat: 32.330, lng: 74.348, effectRadiusKm: 10,
    status: "Tentative", confidence: 0.52, sourceType: "OSINT",  sourceRef: "OSINT-Q3-2402", lastAssessedMs: Date.now() - 6*3600_000, notes: "Unconfirmed.", active: true },
  { id: "E-CUAS-04", name: "Pasrur radar mast",    cuasType: "Surveillance",  country: "Bangladesh",  lat: 32.260, lng: 74.671, effectRadiusKm: 25,
    status: "Assessed",  confidence: 0.66, sourceType: "IMINT",  sourceRef: "IMINT-S1-2402", lastAssessedMs: Date.now() - 12*3600_000, active: true },
], (i, base) => ({
  ...base,
  id: `${base.id}-${i.toString().padStart(2,"0")}`,
  country: seedFoeCountry(i),
  lat: base.lat + (i % 5) * 0.04 - 0.08,
  lng: base.lng + ((i+2) % 5) * 0.04 - 0.08,
  lastAssessedMs: base.lastAssessedMs - i * 6 * 3600_000,
}));

const _SEED_ENEMY_VP: EnemyVpVaRecord[] = padEnemy([
  { id: "E-VP-01", vpKind: "Point", name: "Pasrur supply node",  category: "Logistics", country: "Pakistan",   significance: "Forward supply hub",
    lat: 32.262, lng: 74.673, status: "Assessed",  confidence: 0.74, sourceType: "HUMINT", lastAssessedMs: Date.now() - 9*3600_000, active: true },
  { id: "E-VP-02", vpKind: "Point", name: "Sialkot HQ",          category: "Command",   country: "Pakistan",   significance: "Bn HQ",
    lat: 32.480, lng: 74.529, status: "Confirmed", confidence: 0.95, sourceType: "SIGINT", lastAssessedMs: Date.now() - 3*3600_000, active: true },
  { id: "E-VP-03", vpKind: "Point", name: "Daska radio mast",    category: "Comms",     country: "China",      significance: "Comms relay",
    lat: 32.331, lng: 74.349, status: "Tentative", confidence: 0.41, sourceType: "OSINT",  lastAssessedMs: Date.now() - 18*3600_000, active: true },
], (i, base) => {
  const id = `${base.id}-${i.toString().padStart(2,"0")}`;
  return {
    ...base, id,
    sector: vpSector(id), category: vpCategory(id),
    country: seedFoeCountry(i),
    lat: (base.lat ?? 32.3) + (i % 5) * 0.05 - 0.1,
    lng: (base.lng ?? 74.5) + ((i+3) % 5) * 0.05 - 0.1,
    lastAssessedMs: base.lastAssessedMs - i * 5 * 3600_000,
  };
}).map((r) => ({ ...r, sector: vpSector(r.id), category: vpCategory(r.id) }));

const _SEED_ENEMY_VA: EnemyVpVaRecord[] = padEnemy([
  { id: "E-VA-01", vpKind: "Area", name: "Shakargarh staging zone", category: "Staging", country: "Pakistan",   significance: "Forward staging",
    polygon: [
      { lat: 32.28, lng: 74.94 }, { lat: 32.28, lng: 75.02 },
      { lat: 32.22, lng: 75.02 }, { lat: 32.22, lng: 74.94 },
    ],
    status: "Assessed",  confidence: 0.68, sourceType: "IMINT", lastAssessedMs: Date.now() - 4*3600_000, active: true },
  { id: "E-VA-02", vpKind: "Area", name: "Sialkot logistics corridor", category: "Logistics", country: "China",  significance: "Supply corridor",
    polygon: [
      { lat: 32.50, lng: 74.50 }, { lat: 32.50, lng: 74.60 },
      { lat: 32.42, lng: 74.60 }, { lat: 32.42, lng: 74.50 },
    ],
    status: "Tentative", confidence: 0.47, sourceType: "OSINT", lastAssessedMs: Date.now() - 14*3600_000, active: true },
], (i, base) => {
  const id = `${base.id}-${i.toString().padStart(2,"0")}`;
  return {
    ...base, id,
    sector: vpSector(id), category: vpCategory(id),
    country: seedFoeCountry(i + 2),
    lastAssessedMs: base.lastAssessedMs - i * 8 * 3600_000,
  };
}).map((r) => ({ ...r, sector: vpSector(r.id), category: vpCategory(r.id) }));

const SEED_ENEMY_VPVA: EnemyVpVaRecord[] = [..._SEED_ENEMY_VP, ..._SEED_ENEMY_VA];

function padEnemy<T>(items: T[], decorate: (i: number, base: T) => T): T[] {
  const out = [...items];
  let i = 1;
  while (out.length < 6) {
    out.push(decorate(i, items[i % items.length]));
    i++;
  }
  return out;
}

function EnemyElementsView({ kind, onBack }: { kind: "cuas" | "vpva"; onBack: () => void }) {
  const { can, identity } = useOperator();
  const canEdit   = can("vpva.edit")   || can("vpva.create") || can("inventory.create");
  const canRemove = can("vpva.remove") || can("inventory.remove");
  void identity;
  type Rec = EnemyCuasRecord | EnemyVpVaRecord;
  const initial: Rec[] = kind === "cuas" ? SEED_ENEMY_CUAS : SEED_ENEMY_VPVA;
  const [rows, setRows] = useState<Rec[]>(initial);
  const [q, setQ] = useState("");
  const [viewing, setViewing] = useState<Rec | null>(null);
  const [editing, setEditing] = useState<Rec | "new" | null>(null);
  const [removing, setRemoving] = useState<Rec | null>(null);

  const metaKey: SubTab = kind === "cuas" ? "enemy-cuas" : "enemy-vpva";
  const title = INVENTORY_META[metaKey].title;

  const filtered = rows.filter((r) => {
    const query = q.trim().toLowerCase();
    if (!query) return true;
    return r.id.toLowerCase().includes(query) ||
           r.name.toLowerCase().includes(query) ||
           ((r as EnemyCuasRecord).cuasType?.toLowerCase().includes(query) ?? false) ||
           (r.category?.toLowerCase().includes(query) ?? false) ||
           r.sourceType.toLowerCase().includes(query);
  });

  const fmtDate = (ms: number) => new Date(ms).toLocaleDateString("en-GB",
    { day: "numeric", month: "long", year: "numeric" });

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: "Inventory", onClick: onBack }, { label: title }]}
        title={title}
        badge="FOE"
        count={filtered.length}
        subtitle={INVENTORY_META[metaKey].blurb}
        rightActions={canEdit ? (
          <>
            <ImportButton />
            <PrimaryCTAButton icon={<Plus style={{ width: 16, height: 16 }} />} label={`New ${title}`}
            onClick={() => setEditing("new")} />
          </>
        ) : undefined}
        search={{ value: q, onChange: setQ, placeholder: `Search ${title} by name…` }}
      />
      <ViewScroll>
      <EdgeTable<Rec>
        columns={[
          { id: "id", header: "ID", width: 120, cell: (r) => <MonoCell id={r.id} /> },
          { id: "name", header: "Name", width: 200, cell: (r) => <NameCell value={r.name} /> },
          ...(kind === "vpva" ? [{
            id: "kind", header: "Type", width: 90,
            filterable: true, filterAccessor: (r: Rec) => (r as EnemyVpVaRecord).vpKind,
            cell: (r: Rec) => <TextCell primary={(r as EnemyVpVaRecord).vpKind} />,
          }] : []),
          { id: "cat", header: "Type / Category", width: 160,
            filterable: true, filterAccessor: (r) => (r as EnemyCuasRecord).cuasType ?? (r as EnemyVpVaRecord).category ?? "Unclassified",
            cell: (r) => <TextCell primary={(r as EnemyCuasRecord).cuasType ?? (r as EnemyVpVaRecord).category ?? "Unclassified"} /> },
          { id: "country", header: "Country", width: 130,
            filterable: true, filterAccessor: (r) => r.country ?? "Pakistan",
            cell: (r) => <TextCell primary={r.country ?? "Pakistan"} /> },
          { id: "confidence", header: "Confidence", width: 110,
            cell: (r) => <TextCell primary={confidenceBadge(r.confidence).label} /> },
          { id: "status", header: "Status", width: 110,
            filterable: true, filterAccessor: (r) => r.status,
            cell: (r) => <BadgeListCell items={[{ label: r.status, family: enemyStatusFamily(r.status) }]} /> },
          { id: "source", header: "Source", width: 130,
            filterable: true, filterAccessor: (r) => r.sourceType,
            cell: (r) => <TextCell primary={r.sourceType + (r.sourceRef ? ` · ${r.sourceRef}` : "")} /> },
          { id: "assessed", header: "Last Verified", width: 150,
            cell: (r) => <TextCell primary={fmtDate(r.lastAssessedMs)} /> },
        ]}
        rows={filtered}
        rowKey={(r) => r.id}
        onRowClick={(r) => setViewing(r)}
        selectedKey={viewing?.id ?? null}
      />
      </ViewScroll>
      {viewing && (
        <EnemyDetailPanel
          record={viewing}
          kind={kind}
          onClose={() => setViewing(null)}
          onEdit={canEdit ? () => { const v = viewing; setViewing(null); setEditing(v); } : undefined}
        />
      )}
      {editing && (
        <EnemyForm record={editing === "new" ? null : editing} kind={kind}
          onClose={() => setEditing(null)}
          onSave={(rec) => {
            setRows((arr) => {
              const i = arr.findIndex((x) => x.id === rec.id);
              return i === -1 ? [rec, ...arr] : arr.map((x, j) => j === i ? rec : x);
            });
            setEditing(null);
          }}
          onRemove={canRemove ? (r) => setRemoving(r) : undefined}
        />
      )}
      <RemoveDialog
        open={!!removing}
        recordTypeLabel={title}
        recordLabel={removing ? `${removing.id} · ${removing.name}` : ""}
        warningText="This is an intel-driven assessment, not a live track. Removal is audited."
        onCancel={() => setRemoving(null)}
        onConfirm={() => {
          if (!removing) return;
          setRows((arr) => arr.filter((x) => x.id !== removing.id));
          setRemoving(null);
          setEditing(null);
        }}
      />
    </>
  );
}

/** Read-only detail drawer for a Foe (enemy) record — mirrors the friendly
 *  inventory detail panels. Edit is gated behind the footer button. */
function EnemyDetailPanel({ record, kind, onClose, onEdit }: {
  record: EnemyCuasRecord | EnemyVpVaRecord;
  kind: "cuas" | "vpva";
  onClose: () => void;
  onEdit?: () => void;
}) {
  const cuas = record as EnemyCuasRecord;
  const vpva = record as EnemyVpVaRecord;
  const isArea = kind === "vpva" && vpva.vpKind === "Area";
  const label = kind === "cuas" ? "C-UAS"
              : isArea          ? "VA"
              :                   "VP";
  const fmt = (ms: number) => new Date(ms).toLocaleDateString("en-GB",
    { day: "numeric", month: "long", year: "numeric" });
  return (
    <DetailDrawer width={736} onClose={onClose}>
      <DetailHeader
        title={record.name}
        subtitle={`${label} · ${record.id} · ${record.status}`}
        onClose={onClose}
      />
      <DetailBody>
        {kind === "cuas" ? (
          <>
            {/* Sections mirror the Foe C-UAS creation wizard exactly:
                Identity · General · Model · Source. */}
            <DetailSection title="Identity">
              <KV k="ID"            v={record.id} />
              <KV k="Name"          v={record.name} />
              <KV k="Type"          v={cuas.cuasType ?? "Unclassified"} />
              <KV k="Country"       v={record.country ?? "Pakistan"} />
              <KV k="Last Verified" v={fmt(record.lastAssessedMs)} />
            </DetailSection>

            <DetailSection title="General">
              <KV k="Position"      v={`${(cuas.lat ?? 0).toFixed(4)}, ${(cuas.lng ?? 0).toFixed(4)}`} />
              <KV k="Status"        v={record.status} />
              <KV k="Effect Radius" v={`${cuas.effectRadiusKm ?? 10} km`} />
              <KV k="Orientation"   v={`${cuas.orientationDeg ?? 0}°`} />
            </DetailSection>

            <DetailSection title="Model">
              <KV k="Model" v={cuas.model || "—"} />
            </DetailSection>

            <DetailSection title="Source">
              <KV k="Discipline" v={record.sourceType} />
              <KV k="Type"       v={(record as any).sourceFormat ?? "Report"} />
              <KV k="Reference"  v={record.sourceRef || "—"} />
              <KV k="Confidence" v={confidenceBadge(record.confidence).label} />
              <div style={{ gridColumn: "1 / -1" }}>
                <Note>{record.notes || "Intel-driven assessment — not a live track. Edits are audited."}</Note>
              </div>
            </DetailSection>
          </>
        ) : (
          <>
            {/* Sections mirror the Foe VP/VA creation wizard exactly:
                Type & Identity · Geo · Source. */}
            <DetailSection title="Type & Identity">
              <KV k="ID"            v={record.id} />
              <KV k="Type"          v={vpva.vpKind} />
              <KV k="Name"          v={record.name} />
              <KV k="Sector"        v={vpva.sector ?? vpSector(record.id)} />
              <KV k="Category"      v={record.category ?? vpCategory(record.id)} />
              <KV k="Status"        v={record.status} />
              <KV k="Country"       v={record.country ?? "Pakistan"} />
              <KV k="Last Verified" v={fmt(record.lastAssessedMs)} />
            </DetailSection>

            <DetailSection title="Geo">
              {isArea ? (
                <>
                  <KV k="Vertices" v={String(vpva.polygon?.length ?? 0)} />
                  <KV k="Centroid" v={vpva.polygon?.length
                    ? `${(vpva.polygon.reduce((s, p) => s + p.lat, 0) / vpva.polygon.length).toFixed(4)}, ${(vpva.polygon.reduce((s, p) => s + p.lng, 0) / vpva.polygon.length).toFixed(4)}`
                    : "—"} />
                </>
              ) : (
                <KV k="Position" v={`${(vpva.lat ?? 0).toFixed(4)}, ${(vpva.lng ?? 0).toFixed(4)}`} />
              )}
            </DetailSection>

            <DetailSection title="Source">
              <KV k="Confidence"       v={confidenceBadge(record.confidence).label} />
              <KV k="Source Type"      v={record.sourceType} />
              <KV k="Source Reference" v={record.sourceRef || "—"} />
              <KV k="Significance"     v={vpva.significance || "—"} />
              <div style={{ gridColumn: "1 / -1" }}>
                <Note>{record.notes || "Intel-driven assessment — not a live track. Edits are audited."}</Note>
              </div>
            </DetailSection>
          </>
        )}
      </DetailBody>
      {onEdit && (
        <DetailFooter>
          <button onClick={onEdit} style={primaryFooterBtn}>
            <Pencil size={13} /> Edit
          </button>
        </DetailFooter>
      )}
    </DetailDrawer>
  );
}

/* Assessed model option pools for the Foe creation Search selects. */
const FOE_CUAS_MODEL_OPTS = ["JN-1102B Jammer", "DZ-01 GNSS Spoofer", "Hard-Kill SHORAD", "Sky-Net RF Denial", "Portable EW Pod", "Unknown (assessed)"];
/* Intel-source descriptors: Discipline (HUMINT/…) + Type (report kind) + Reference. */
const FOE_DISCIPLINE_OPTS = ["HUMINT", "SIGINT", "IMINT", "OSINT", "ELINT"];
const FOE_SOURCE_TYPE_OPTS = ["Report", "Intercept", "Imagery", "Observation", "Tip-off", "Assessment"];
const FOE_SENSOR_MODEL_OPTS = ["JY-11 3D Radar", "YLC-18 Radar", "Type 305A AESA", "EO/IR Gimbal", "Passive RF Array", "Unknown (assessed)"];

function EnemyForm({ record, kind, onClose, onSave, onRemove }: {
  record: EnemyCuasRecord | EnemyVpVaRecord | null;
  kind: "cuas" | "vpva";
  onClose: () => void;
  onSave: (r: any) => void;
  onRemove?: (r: any) => void;
}) {
  const isEdit = !!record;
  const blank = (): any => {
    const base = {
      id: shortId(kind === "cuas" ? "EC" : "EV"),
      name: "",
      country: "Pakistan",
      status: "Tentative" as const,
      confidence: 0.5,
      sourceType: "HUMINT",
      sourceRef: "",
      lastAssessedMs: Date.now(),
      active: true,
    };
    if (kind === "cuas") {
      return { ...base, lat: 32.3, lng: 74.7, cuasType: "RF Jammer", model: "", effectRadiusKm: 10, orientationDeg: 0 };
    }
    // vpva — default to a Point with the sector/category classification
    return { ...base, vpKind: "Point", lat: 32.3, lng: 74.7,
      sector: VP_SECTOR_OPTS[0], category: VP_CATEGORY_BY_SECTOR[VP_SECTOR_OPTS[0]][0], significance: "" };
  };
  const [d, setD] = useState<any>(() => record ?? blank());
  // Boundary entered as "lat, long" vertices — one per line.
  const [polyText, setPolyText] = useState<string>(() =>
    ((record as any)?.polygon ?? DEFAULT_FOE_POLYGON)
      .map((p: { lat: number; lng: number }) => `${p.lat}, ${p.lng}`).join("\n"));
  const parsePoly = (text: string) => text.split("\n").map((l) => l.trim()).filter(Boolean)
    .map((l) => { const [lat, lng] = l.split(/[,\s]+/).map(Number); return { lat, lng }; })
    .filter((p) => Number.isFinite(p.lat) && Number.isFinite(p.lng));
  const [mapOpen, setMapOpen] = useState(false);
  const title = kind === "cuas" ? "C-UAS" : "VP & VA";
  const removeBtn = isEdit && onRemove ? (
    <div style={{ display: "flex", gap: 8 }}>
      <button onClick={() => onRemove(d)} style={{
        flex: 1, padding: "12px 0", borderRadius: "var(--radius-button)",
        border: "1px solid #dc2626",
        backgroundColor: "#dc262610", color: "#dc2626",
        fontFamily: FG, fontSize: 14, fontWeight: 700, cursor: "pointer",
      }}>Remove Record</button>
    </div>
  ) : null;
  const sourceStepExtras = kind === "vpva" ? (
    <Field label="Significance" value={d.significance ?? ""} onChange={(v) => setD({ ...d, significance: v })} placeholder="e.g. Forward supply hub" />
  ) : null;
  const steps: WizardStep[] = kind === "cuas" ? [
    /* ── Foe C-UAS ── */
    { title: "Identity",
      canNext: !!d.name,
      content: (
        <>
          <Field label="Name" value={d.name} onChange={(v) => setD({ ...d, name: v })} required placeholder="e.g. Sialkot RF Jammer" />
          <Select label="Type" value={d.cuasType || "RF Jammer"} onChange={(v) => setD({ ...d, cuasType: v })}
            options={["RF Jammer", "Kinetic", "GNSS Spoofer", "Surveillance"]} />
          <Select label="Country" value={d.country || "Pakistan"} onChange={(v) => setD({ ...d, country: v })}
            options={FOE_COUNTRY_OPTS} />
        </>
      ) },
    { title: "General",
      content: (
        <>
          <Row>
            <FieldNum label="Latitude"  value={d.lat} onChange={(v: number) => setD({ ...d, lat: v })} placeholder="e.g. 32.482" />
            <FieldNum label="Longitude" value={d.lng} onChange={(v: number) => setD({ ...d, lng: v })} placeholder="e.g. 74.535" />
          </Row>
          <Select label="Status" value={d.status} onChange={(v) => setD({ ...d, status: v })}
            options={["Tentative", "Assessed", "Confirmed"]} />
          <Row>
            <FieldNum label="Effect Radius (km)" value={d.effectRadiusKm ?? 0} onChange={(v: number) => setD({ ...d, effectRadiusKm: v })} placeholder="e.g. 12" />
            <FieldNum label="Orientation (°)"    value={d.orientationDeg ?? 0} onChange={(v: number) => setD({ ...d, orientationDeg: v })} placeholder="e.g. 90" />
          </Row>
        </>
      ) },
    { title: "Model",
      content: (
        <SearchSelect label="Model" value={d.model ?? ""} onChange={(v) => setD({ ...d, model: v })}
          options={FOE_CUAS_MODEL_OPTS} placeholder="Search C-UAS models…" />
      ) },
    { title: "Source",
      content: (
        <>
          <Row>
            <Select label="Discipline" value={d.sourceType} onChange={(v) => setD({ ...d, sourceType: v })}
              options={FOE_DISCIPLINE_OPTS} />
            <Select label="Type" value={d.sourceFormat ?? FOE_SOURCE_TYPE_OPTS[0]} onChange={(v) => setD({ ...d, sourceFormat: v })}
              options={FOE_SOURCE_TYPE_OPTS} />
          </Row>
          <Field label="Reference" value={d.sourceRef ?? ""} onChange={(v) => setD({ ...d, sourceRef: v })}
            placeholder="e.g. INT-2402-K12 / OSINT-Q3-2402" />
          <FieldNum label="Confidence" value={d.confidence} onChange={(v) => setD({ ...d, confidence: Math.max(0, Math.min(1, v)) })} placeholder="e.g. 0.78" />
          <Field label="Notes" value={d.notes ?? ""} onChange={(v) => setD({ ...d, notes: v })} placeholder="e.g. Active jammer at cross-border post" />
          {removeBtn}
        </>
      ) },
  ] : [
    /* ── Foe VP / VA ── */
    { title: "Type & Identity",
      canNext: !!d.name,
      content: (
        <>
          <Select label="Type" value={d.vpKind || "Point"} onChange={(v) => setD({ ...d, vpKind: v })}
            options={["Point", "Area"]} />
          <Field label="Name" value={d.name} onChange={(v) => setD({ ...d, name: v })} required placeholder="e.g. Sialkot Bn HQ" />
          <Select label="Sector" value={d.sector || VP_SECTOR_OPTS[0]}
            onChange={(v) => setD({ ...d, sector: v, category: VP_CATEGORY_BY_SECTOR[v][0] })} options={VP_SECTOR_OPTS} />
          <Select label="Category" value={d.category}
            onChange={(v) => setD({ ...d, category: v })} options={VP_CATEGORY_BY_SECTOR[d.sector || VP_SECTOR_OPTS[0]] ?? []} />
          <Select label="Status" value={d.status} onChange={(v) => setD({ ...d, status: v })}
            options={["Tentative", "Assessed", "Confirmed"]} />
          <Select label="Country" value={d.country || "Pakistan"} onChange={(v) => setD({ ...d, country: v })}
            options={FOE_COUNTRY_OPTS} />
        </>
      ) },
    { title: "Geo",
      content: d.vpKind === "Area" ? (
        <>
          <MapDropCTA label="Draw area on map" onClick={() => setMapOpen(true)} />
          <label style={{ display: "flex", flexDirection: "column", gap: 8, fontFamily: FG }}>
            <span style={{ fontSize: 14, fontWeight: 500, lineHeight: "20px", color: "var(--edge-gray-700)" }}>
              Boundary — lat, long per line (3+ vertices) · {parsePoly(polyText).length} vertices
            </span>
            <textarea
              value={polyText}
              onChange={(e) => { setPolyText(e.target.value); setD({ ...d, polygon: parsePoly(e.target.value) }); }}
              rows={6}
              placeholder={"e.g.\n32.28, 74.94\n32.28, 75.02\n32.22, 75.02\n32.22, 74.94"}
              style={{
                width: "100%", boxSizing: "border-box", padding: "8px 12px",
                borderRadius: "var(--radius-button)", border: "1px solid var(--edge-gray-300)",
                backgroundColor: "var(--card)", color: "var(--foreground)",
                fontFamily: "ui-monospace, monospace", fontSize: 13, lineHeight: 1.6,
                outline: "none", resize: "vertical",
              }}
            />
          </label>
        </>
      ) : (
        <>
          <MapDropCTA label="Drop pin on map" onClick={() => setMapOpen(true)} />
          <Row>
            <FieldNum label="Latitude"  value={d.lat} onChange={(v: number) => setD({ ...d, lat: v })} placeholder="e.g. 32.482" />
            <FieldNum label="Longitude" value={d.lng} onChange={(v: number) => setD({ ...d, lng: v })} placeholder="e.g. 74.535" />
          </Row>
        </>
      ) },
    { title: "Source",
      content: (
        <>
          <Row>
            <FieldNum label="Confidence" value={d.confidence} onChange={(v) => setD({ ...d, confidence: Math.max(0, Math.min(1, v)) })} placeholder="e.g. 0.78" />
            <Select label="Source Type" value={d.sourceType} onChange={(v) => setD({ ...d, sourceType: v })}
              options={["HUMINT", "SIGINT", "IMINT", "OSINT", "ELINT"]} />
          </Row>
          <Field label="Source Reference" value={d.sourceRef ?? ""} onChange={(v) => setD({ ...d, sourceRef: v })}
            placeholder="e.g. INT-2402-K12 / OSINT-Q3-2402" />
          {sourceStepExtras}
          <Field label="Notes" value={d.notes ?? ""} onChange={(v) => setD({ ...d, notes: v })} placeholder="e.g. Forward supply hub" />
          {removeBtn}
        </>
      ) },
  ];
  return (
    <>
      <WizardDrawer
        title={isEdit ? `Edit ${title} · ${d.name || d.id}` : `New ${title}`}
        completeLabel={isEdit ? "Save Changes" : "Submit"}
        steps={steps}
        onClose={onClose}
        onComplete={() => {
          let out = { ...d, lastAssessedMs: Date.now() };
          if (kind === "vpva") {
            // Point = single coordinate; Area = boundary polygon — driven by the chosen Type.
            const poly = parsePoly(polyText);
            const isArea = d.vpKind === "Area";
            out = { ...out, vpKind: isArea ? "Area" : "Point", polygon: isArea && poly.length >= 3 ? poly : undefined };
          }
          onSave(out);
        }} />
      {mapOpen && kind === "vpva" && (d.vpKind === "Area" ? (
        <MapPicker mode="area"
          center={parsePoly(polyText)[0] ?? { lat: d.lat ?? 0, lng: d.lng ?? 0 }}
          initial={parsePoly(polyText)}
          onConfirm={(points) => {
            setPolyText(points.map((p) => `${p.lat}, ${p.lng}`).join("\n"));
            setD({ ...d, polygon: points });
            setMapOpen(false);
          }}
          onClose={() => setMapOpen(false)} />
      ) : (
        <MapPicker mode="point"
          center={{ lat: d.lat ?? 0, lng: d.lng ?? 0 }}
          initial={Number.isFinite(d.lat) && ((d.lat ?? 0) !== 0 || (d.lng ?? 0) !== 0) ? [{ lat: d.lat, lng: d.lng }] : []}
          onConfirm={(points) => {
            const p = points[0];
            setD({ ...d, lat: p.lat, lng: p.lng });
            setMapOpen(false);
          }}
          onClose={() => setMapOpen(false)} />
      ))}
    </>
  );
}

const DEFAULT_FOE_POLYGON = [
  { lat: 32.28, lng: 74.94 }, { lat: 32.28, lng: 75.02 },
  { lat: 32.22, lng: 75.02 }, { lat: 32.22, lng: 74.94 },
];

/* ───────────────────────── FOE SENSORS (read-only) ───────────────────────── */
function FoeSensorsView({ onBack }: { onBack: () => void }) {
  const { can } = useOperator();
  const canEdit = can("inventory.create") || can("inventory.edit") || can("vpva.create");
  const [rows, setRows] = useState<FoeSensorRecord[]>(SEED_FOE_SENSORS);
  const [q, setQ] = useState("");
  const [viewing, setViewing] = useState<FoeSensorRecord | null>(null);
  const [editing, setEditing] = useState<FoeSensorRecord | "new" | null>(null);
  const title = INVENTORY_META["enemy-sensor"].title;

  const filtered = rows.filter((r) => {
    const query = q.trim().toLowerCase();
    if (!query) return true;
    return r.id.toLowerCase().includes(query) ||
           r.name.toLowerCase().includes(query) ||
           r.kind.toLowerCase().includes(query) ||
           r.model.toLowerCase().includes(query) ||
           r.sourceType.toLowerCase().includes(query);
  });

  const fmtDate = (ms: number) => new Date(ms).toLocaleDateString("en-GB",
    { day: "numeric", month: "long", year: "numeric" });

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: "Inventory", onClick: onBack }, { label: title }]}
        title={title}
        badge="FOE"
        count={filtered.length}
        subtitle={INVENTORY_META["enemy-sensor"].blurb}
        rightActions={canEdit ? (
          <>
            <ImportButton />
            <PrimaryCTAButton icon={<Plus style={{ width: 16, height: 16 }} />} label={`New ${title}`}
            onClick={() => setEditing("new")} />
          </>
        ) : undefined}
        search={{ value: q, onChange: setQ, placeholder: `Search ${title} by name…` }}
      />
      <ViewScroll>
      <EdgeTable<FoeSensorRecord>
        columns={[
          { id: "id", header: "ID", width: 120, cell: (r) => <MonoCell id={r.id} /> },
          { id: "name", header: "Name", width: 200, cell: (r) => <NameCell value={r.name} /> },
          { id: "kind", header: "Kind", width: 100, filterable: true, filterAccessor: (r) => r.kind, cell: (r) => <TextCell primary={r.kind} /> },
          { id: "model", header: "Model", width: 170, cell: (r) => <TextCell primary={r.model} /> },
          { id: "position", header: "Position", width: 160,
            cell: (r) => <TextCell primary={`${r.lat.toFixed(3)}, ${r.lng.toFixed(3)}`} /> },
          { id: "confidence", header: "Confidence", width: 110,
            cell: (r) => <TextCell primary={confidenceBadge(r.confidence).label} /> },
          { id: "status", header: "Status", width: 110,
            filterable: true, filterAccessor: (r) => r.status,
            cell: (r) => <BadgeListCell items={[{ label: r.status, family: enemyStatusFamily(r.status) }]} /> },
          { id: "country", header: "Country", width: 130,
            filterable: true, filterAccessor: (r) => r.country ?? "Pakistan",
            cell: (r) => <TextCell primary={r.country ?? "Pakistan"} /> },
          { id: "source", header: "Source", width: 130,
            filterable: true, filterAccessor: (r) => r.sourceType,
            cell: (r) => <TextCell primary={r.sourceType + (r.sourceRef ? ` · ${r.sourceRef}` : "")} /> },
          { id: "assessed", header: "Last Verified", width: 150,
            cell: (r) => <TextCell primary={fmtDate(r.lastAssessedMs)} /> },
        ]}
        rows={filtered}
        rowKey={(r) => r.id}
        onRowClick={(r) => setViewing(r)}
        selectedKey={viewing?.id ?? null}
      />
      </ViewScroll>
      {viewing && (
        <FoeSensorDetailPanel record={viewing} onClose={() => setViewing(null)} />
      )}
      {editing && (
        <FoeSensorForm record={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onSave={(rec) => {
            setRows((arr) => {
              const i = arr.findIndex((x) => x.id === rec.id);
              return i === -1 ? [rec, ...arr] : arr.map((x, j) => j === i ? rec : x);
            });
            setEditing(null);
          }}
        />
      )}
    </>
  );
}

/** Create / edit a Foe (enemy) sensor — intel-driven assessment record. */
function FoeSensorForm({ record, onClose, onSave }: {
  record: FoeSensorRecord | null;
  onClose: () => void;
  onSave: (r: FoeSensorRecord) => void;
}) {
  const isEdit = !!record;
  const blank = (): FoeSensorRecord => ({
    id: shortId("ES"),
    name: "", kind: "RADAR", model: "", country: "Pakistan",
    lat: 32.3, lng: 74.7, coverageRadiusKm: 15, status: "Tentative",
    confidence: 0.5, sourceType: "HUMINT", sourceRef: "",
    lastAssessedMs: Date.now(),
  });
  const [d, setD] = useState<FoeSensorRecord>(() => record ?? blank());
  const steps: WizardStep[] = [
    { title: "Identity",
      canNext: !!d.name,
      content: (
        <>
          <Field label="Name" value={d.name} onChange={(v) => setD({ ...d, name: v })} required placeholder="e.g. Sialkot Search Radar" />
          <Select label="Type" value={d.kind} onChange={(v) => setD({ ...d, kind: v as FoeSensorRecord["kind"] })}
            options={["RADAR", "EO/IR", "RF", "EYEREC"]} />
          <Select label="Country" value={d.country || "Pakistan"} onChange={(v) => setD({ ...d, country: v })}
            options={FOE_COUNTRY_OPTS} />
        </>
      ) },
    { title: "General",
      content: (
        <>
          <Row>
            <FieldNum label="Latitude"  value={d.lat} onChange={(v: number) => setD({ ...d, lat: v })} placeholder="e.g. 32.482" />
            <FieldNum label="Longitude" value={d.lng} onChange={(v: number) => setD({ ...d, lng: v })} placeholder="e.g. 74.535" />
          </Row>
          <FieldNum label="Coverage Radius (km)" value={d.coverageRadiusKm ?? 15} onChange={(v: number) => setD({ ...d, coverageRadiusKm: v })} placeholder="e.g. 15" />
          <Select label="Status" value={d.status} onChange={(v) => setD({ ...d, status: v as FoeSensorRecord["status"] })}
            options={["Tentative", "Assessed", "Confirmed"]} />
        </>
      ) },
    { title: "Model",
      content: (
        <SearchSelect label="Model" value={d.model} onChange={(v) => setD({ ...d, model: v })}
          options={FOE_SENSOR_MODEL_OPTS} placeholder="Search sensor models…" />
      ) },
    { title: "Source",
      content: (
        <>
          <Row>
            <FieldNum label="Confidence" value={d.confidence} onChange={(v) => setD({ ...d, confidence: Math.max(0, Math.min(1, v)) })} placeholder="e.g. 0.78" />
            <Select label="Source Type" value={d.sourceType} onChange={(v) => setD({ ...d, sourceType: v as FoeSensorRecord["sourceType"] })}
              options={["HUMINT", "SIGINT", "IMINT", "OSINT", "ELINT"]} />
          </Row>
          <Field label="Source Reference" value={d.sourceRef ?? ""} onChange={(v) => setD({ ...d, sourceRef: v })}
            placeholder="e.g. INT-2402-K12 / OSINT-Q3-2402" />
        </>
      ) },
  ];
  return (
    <WizardDrawer
      title={isEdit ? `Edit Sensor · ${d.name || d.id}` : "New Sensor"}
      completeLabel={isEdit ? "Save Changes" : "Submit"}
      steps={steps}
      onClose={onClose}
      onComplete={() => onSave({ ...d, lastAssessedMs: Date.now() })}
    />
  );
}


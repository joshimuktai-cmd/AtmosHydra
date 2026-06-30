/**
 * task-store — in-memory store for USER-CREATED tasks (the "Start now" and
 * "Scheduled / start later" variants, for both C-UAS and UAS).
 *
 * System-ASSIGNED C-UAS tasks live in `engagement.ts` (directive store) so the
 * Map dispatch flow keeps working; `task-view.ts` projects both sources into a
 * single `Task` view-model. This store mirrors the engagement store's
 * get/update/subscribe shape.
 *
 * Seeds are deterministic — all timestamps derive from a fixed `T0` constant so
 * rows never reshuffle between renders (no Date.now()/Math.random() at module
 * load). Lifecycle transitions stamp real times in click handlers, which is
 * fine (not render).
 */

import type { DirectiveState } from "./engagement";

export type TaskType = "cuas" | "uas";
/** Store only holds user-created variants; "assigned" comes from directives. */
export type StoreVariant = "now" | "scheduled";
export type TaskOutcome = "Neutralised" | "Escaped" | "Aborted" | "Lost";

export interface GeoTime { lat: number; lng: number; timeMs: number }
export interface Waypoint {
  lat: number; lng: number; timeMs: number;
  holdMin: number; altM: number; frequency: string;
}
export interface Preference {
  area: string; startMs: number; endMs: number; frequency: string; clearanceM: number;
}
export interface AssetCuas {
  model: string; assetId: string; method: string; rangeM: number; powerW: number;
}
export interface AssetUas {
  model: string; assetId: string; enduranceMin: number; rangeKm: number;
}
export interface General {
  taskName: string; taskType: string;
  operator: string; operatorRank: string; operatorUnit: string;
  approver: string; priority: "P1" | "P2" | "P3";
}
export interface EmPath {
  lat: number; lng: number; altM: number; directionDeg: number; azimuthDeg: number;
}
export interface FlightPath {
  start: GeoTime; waypoints: Waypoint[]; end: GeoTime;
}

export interface StoreTask {
  id: string;
  type: TaskType;
  variant: StoreVariant;
  state: DirectiveState;
  createdAtMs: number;
  ackAtMs?: number;
  engagedAtMs?: number;
  completedAtMs?: number;
  outcome?: TaskOutcome;
  notes?: string;
  // Denormalised for table columns
  title: string;
  assetName: string;
  startMs?: number;
  startLocation?: string;
  // Variant payloads
  preference?: Preference;
  assetCuas?: AssetCuas;
  assetUas?: AssetUas;
  general: General;
  emPath?: EmPath;
  flightPath?: FlightPath;
}

/* ── deterministic time base ── */
const T0 = Date.parse("2026-06-18T08:00:00");
const MIN = 60_000, HR = 3_600_000, DAY = 86_400_000;
const geo = (lat: number, lng: number) => `${lat.toFixed(4)}, ${lng.toFixed(4)}`;

function seeds(): StoreTask[] {
  return [
    /* ───────── C-UAS · Start now ───────── */
    {
      id: "CT-N4A1", type: "cuas", variant: "now", state: "Upcoming",
      createdAtMs: T0 - 2 * HR, ackAtMs: T0 - 2 * HR,
      title: "Sector 7 Jamming", assetName: "Indrajal",
      startMs: T0 + 30 * MIN, startLocation: geo(31.4502, 75.6233),
      assetCuas: { model: "Indrajal", assetId: "CUAV1245", method: "RF Jamming", rangeM: 500, powerW: 100 },
      general: {
        taskName: "Sector 7 Jamming", taskType: "Jamming",
        operator: "Capt R. Kapoor", operatorRank: "Capt", operatorUnit: "14 Sqn",
        approver: "—", priority: "P2",
      },
    },
    {
      id: "CT-N8C2", type: "cuas", variant: "now", state: "Active",
      createdAtMs: T0 - 3 * HR, ackAtMs: T0 - 3 * HR, engagedAtMs: T0 - 1 * HR,
      title: "Perimeter Denial", assetName: "Drishti",
      startMs: T0 - 1 * HR, startLocation: geo(32.2255, 75.6510),
      assetCuas: { model: "Drishti", assetId: "CUAV3390", method: "GPS Spoofing", rangeM: 800, powerW: 150 },
      general: {
        taskName: "Perimeter Denial", taskType: "Spoofing",
        operator: "Lt A. Bose", operatorRank: "Lt", operatorUnit: "9 Air Def Regt",
        approver: "—", priority: "P1",
      },
    },
    {
      id: "CT-N6P3", type: "cuas", variant: "now", state: "AARPending",
      createdAtMs: T0 - 4 * HR, ackAtMs: T0 - 4 * HR, engagedAtMs: T0 - 3 * HR, completedAtMs: T0 - 25 * MIN,
      title: "Bridge Approach Jam", assetName: "Indrajal",
      startMs: T0 - 3 * HR, startLocation: geo(31.3302, 75.5801),
      assetCuas: { model: "Indrajal", assetId: "CUAV6612", method: "RF Jamming", rangeM: 600, powerW: 110 },
      general: {
        taskName: "Bridge Approach Jam", taskType: "Jamming",
        operator: "Capt R. Nair", operatorRank: "Capt", operatorUnit: "9 Air Def Regt",
        approver: "—", priority: "P1",
      },
    },
    /* ───────── C-UAS · Scheduled ───────── */
    {
      id: "CT-S2K9", type: "cuas", variant: "scheduled", state: "Upcoming",
      createdAtMs: T0 - 1 * DAY, ackAtMs: T0 - 1 * DAY,
      title: "Sector 4 Jamming", assetName: "Indrajal",
      startMs: T0 + 1 * DAY + HR + 30 * MIN, startLocation: "Nagrota",
      preference: { area: "Nagrota", startMs: T0 + 1 * DAY + HR + 30 * MIN, endMs: T0 + 1 * DAY + 3 * HR, frequency: "W Band", clearanceM: 100 },
      assetCuas: { model: "Indrajal", assetId: "CUAV1245", method: "Jamming", rangeM: 500, powerW: 100 },
      general: {
        taskName: "Sector 4 Jamming", taskType: "Jamming",
        operator: "Capt R. Kapoor", operatorRank: "Capt", operatorUnit: "14 Sqn",
        approver: "Maj S. Iyer · 11 ISR Wing", priority: "P2",
      },
      emPath: { lat: 53.339688, lng: -6.236688, altM: 1500, directionDeg: 30, azimuthDeg: 45 },
    },
    {
      id: "CT-S6M3", type: "cuas", variant: "scheduled", state: "AARPending",
      createdAtMs: T0 - 2 * DAY, ackAtMs: T0 - 2 * DAY, engagedAtMs: T0 - 4 * HR, completedAtMs: T0 - 30 * MIN,
      title: "Ridge Line Sweep", assetName: "Vajra",
      startMs: T0 - 4 * HR, startLocation: "Samba",
      preference: { area: "Samba", startMs: T0 - 4 * HR, endMs: T0 - 30 * MIN, frequency: "X Band", clearanceM: 150 },
      assetCuas: { model: "Vajra", assetId: "CUAV7781", method: "RF Jamming", rangeM: 700, powerW: 120 },
      general: {
        taskName: "Ridge Line Sweep", taskType: "Jamming",
        operator: "Sqn Ldr V. Reddy", operatorRank: "Sqn Ldr", operatorUnit: "22 Sqn",
        approver: "Maj S. Iyer · 11 ISR Wing", priority: "P1",
      },
      emPath: { lat: 32.5601, lng: 75.1192, altM: 1200, directionDeg: 55, azimuthDeg: 60 },
    },
    /* ───────── UAS · Start now ───────── */
    {
      id: "UT-N3B7", type: "uas", variant: "now", state: "Active",
      createdAtMs: T0 - 90 * MIN, ackAtMs: T0 - 90 * MIN, engagedAtMs: T0 - 75 * MIN,
      title: "Quick Recce Bravo", assetName: "Heron",
      startMs: T0 - 75 * MIN, startLocation: geo(31.5800, 75.4800),
      assetUas: { model: "Heron", assetId: "DD1245", enduranceMin: 2400, rangeKm: 350 },
      general: {
        taskName: "Quick Recce Bravo", taskType: "Recce",
        operator: "Flt Lt P. Menon", operatorRank: "Flt Lt", operatorUnit: "11 ISR Wing",
        approver: "—", priority: "P2",
      },
    },
    /* ───────── UAS · Scheduled ───────── */
    {
      id: "UT-S5P1", type: "uas", variant: "scheduled", state: "Upcoming",
      createdAtMs: T0 - 1 * DAY, ackAtMs: T0 - 1 * DAY,
      title: "Sector 4 Patrol", assetName: "Heron",
      startMs: T0 + 1 * DAY + HR + 30 * MIN, startLocation: "Nagrota",
      preference: { area: "Nagrota", startMs: T0 + 1 * DAY + HR + 30 * MIN, endMs: T0 + 1 * DAY + 4 * HR, frequency: "ISM 5.8 GHz", clearanceM: 100 },
      assetUas: { model: "Heron", assetId: "DD1245", enduranceMin: 2400, rangeKm: 350 },
      general: {
        taskName: "Sector 4 Patrol", taskType: "Border Surveillance",
        operator: "Capt R. Kapoor", operatorRank: "Capt", operatorUnit: "14 Sqn",
        approver: "Maj S. Iyer · 11 ISR Wing", priority: "P2",
      },
      flightPath: {
        start: { lat: 53.339688, lng: -6.236688, timeMs: T0 + 1 * DAY + HR + 30 * MIN },
        waypoints: [
          { lat: 53.341200, lng: -6.238900, timeMs: T0 + 1 * DAY + HR + 45 * MIN, holdMin: 15, altM: 100, frequency: "5.8 GHz" },
          { lat: 53.344500, lng: -6.241100, timeMs: T0 + 1 * DAY + 2 * HR, holdMin: 15, altM: 100, frequency: "5.8 GHz" },
        ],
        end: { lat: 53.347800, lng: -6.243600, timeMs: T0 + 1 * DAY + 3 * HR },
      },
    },
    {
      id: "UT-S7K2", type: "uas", variant: "scheduled", state: "AARPending",
      createdAtMs: T0 - 1 * DAY, ackAtMs: T0 - 1 * DAY, engagedAtMs: T0 - 5 * HR, completedAtMs: T0 - 40 * MIN,
      title: "Border Watch North", assetName: "Heron",
      startMs: T0 - 5 * HR, startLocation: "Samba",
      preference: { area: "Samba", startMs: T0 - 5 * HR, endMs: T0 - 40 * MIN, frequency: "ISM 5.8 GHz", clearanceM: 120 },
      assetUas: { model: "Heron", assetId: "DD2210", enduranceMin: 2400, rangeKm: 350 },
      general: {
        taskName: "Border Watch North", taskType: "Border Surveillance",
        operator: "Flt Lt P. Menon", operatorRank: "Flt Lt", operatorUnit: "11 ISR Wing",
        approver: "Maj S. Iyer · 11 ISR Wing", priority: "P2",
      },
      flightPath: {
        start: { lat: 32.5601, lng: 75.1192, timeMs: T0 - 5 * HR },
        waypoints: [
          { lat: 32.5820, lng: 75.1400, timeMs: T0 - 5 * HR + 20 * MIN, holdMin: 12, altM: 130, frequency: "5.8 GHz" },
          { lat: 32.6010, lng: 75.1620, timeMs: T0 - 5 * HR + 40 * MIN, holdMin: 12, altM: 150, frequency: "5.8 GHz" },
        ],
        end: { lat: 32.6200, lng: 75.1800, timeMs: T0 - 40 * MIN },
      },
    },
    {
      id: "UT-S9R4", type: "uas", variant: "scheduled", state: "Completed",
      createdAtMs: T0 - 3 * DAY, ackAtMs: T0 - 3 * DAY, engagedAtMs: T0 - 3 * DAY + HR, completedAtMs: T0 - 3 * DAY + 3 * HR,
      outcome: "Neutralised", notes: "Patrol completed; full coverage of sector. No incursions observed.",
      title: "Ridge Patrol East", assetName: "Rustom",
      startMs: T0 - 3 * DAY + HR, startLocation: "Akhnoor",
      preference: { area: "Akhnoor", startMs: T0 - 3 * DAY + HR, endMs: T0 - 3 * DAY + 3 * HR, frequency: "ISM 5.8 GHz", clearanceM: 120 },
      assetUas: { model: "Rustom", assetId: "DD4471", enduranceMin: 1800, rangeKm: 250 },
      general: {
        taskName: "Ridge Patrol East", taskType: "Border Surveillance",
        operator: "Maj D. Sharma", operatorRank: "Maj", operatorUnit: "14 Sqn",
        approver: "Maj S. Iyer · 11 ISR Wing", priority: "P3",
      },
      flightPath: {
        start: { lat: 32.8901, lng: 74.7351, timeMs: T0 - 3 * DAY + HR },
        waypoints: [
          { lat: 32.9120, lng: 74.7560, timeMs: T0 - 3 * DAY + HR + 20 * MIN, holdMin: 10, altM: 120, frequency: "5.8 GHz" },
          { lat: 32.9340, lng: 74.7780, timeMs: T0 - 3 * DAY + HR + 40 * MIN, holdMin: 10, altM: 140, frequency: "5.8 GHz" },
        ],
        end: { lat: 32.9550, lng: 74.7990, timeMs: T0 - 3 * DAY + 3 * HR },
      },
    },
    /* ───────── extra states for full-spread demo (1 per state) ───────── */
    {
      id: "UT-D2X8", type: "uas", variant: "scheduled", state: "Draft",
      createdAtMs: T0 - 2 * HR,
      title: "Night Recon Plan", assetName: "Rustom",
      startMs: T0 + 2 * DAY, startLocation: "Rajauri",
      preference: { area: "Rajauri", startMs: T0 + 2 * DAY, endMs: T0 + 2 * DAY + 3 * HR, frequency: "ISM 5.8 GHz", clearanceM: 150 },
      assetUas: { model: "Rustom", assetId: "DD9920", enduranceMin: 1800, rangeKm: 250 },
      general: {
        taskName: "Night Recon Plan", taskType: "Recce",
        operator: "Capt N. Pillai", operatorRank: "Capt", operatorUnit: "11 ISR Wing",
        approver: "Maj S. Iyer · 11 ISR Wing", priority: "P3",
      },
      flightPath: {
        start: { lat: 33.3801, lng: 74.3051, timeMs: T0 + 2 * DAY },
        waypoints: [{ lat: 33.3920, lng: 74.3210, timeMs: T0 + 2 * DAY + 20 * MIN, holdMin: 10, altM: 120, frequency: "5.8 GHz" }],
        end: { lat: 33.4100, lng: 74.3400, timeMs: T0 + 2 * DAY + 2 * HR },
      },
    },
    {
      id: "CT-D7K2", type: "cuas", variant: "now", state: "Dispatched",
      createdAtMs: T0 - 20 * MIN,
      title: "Rapid Jam Charlie", assetName: "Indrajal",
      startMs: T0 + 10 * MIN, startLocation: geo(31.6201, 74.8723),
      assetCuas: { model: "Indrajal", assetId: "CUAV5567", method: "RF Jamming", rangeM: 600, powerW: 110 },
      general: {
        taskName: "Rapid Jam Charlie", taskType: "Jamming",
        operator: "Capt R. Nair", operatorRank: "Capt", operatorUnit: "9 Air Def Regt",
        approver: "—", priority: "P1",
      },
    },
    {
      id: "CT-R3J9", type: "cuas", variant: "now", state: "Rejected",
      createdAtMs: T0 - 5 * HR, completedAtMs: T0 - 4 * HR - 30 * MIN,
      title: "Sector 9 Denial", assetName: "Drishti",
      startMs: T0 - 5 * HR, startLocation: geo(32.0102, 75.1203),
      assetCuas: { model: "Drishti", assetId: "CUAV3391", method: "GPS Spoofing", rangeM: 800, powerW: 140 },
      general: {
        taskName: "Sector 9 Denial", taskType: "Spoofing",
        operator: "Lt A. Bose", operatorRank: "Lt", operatorUnit: "7 Air Def Regt",
        approver: "—", priority: "P2",
      },
    },
    {
      id: "UT-A6V4", type: "uas", variant: "scheduled", state: "Aborted", outcome: "Aborted",
      createdAtMs: T0 - 6 * HR, ackAtMs: T0 - 6 * HR, engagedAtMs: T0 - 5 * HR, completedAtMs: T0 - 4 * HR,
      title: "Valley Sweep West", assetName: "Heron",
      startMs: T0 - 5 * HR, startLocation: "Poonch",
      preference: { area: "Poonch", startMs: T0 - 5 * HR, endMs: T0 - 2 * HR, frequency: "ISM 5.8 GHz", clearanceM: 120 },
      assetUas: { model: "Heron", assetId: "DD1246", enduranceMin: 2400, rangeKm: 350 },
      general: {
        taskName: "Valley Sweep West", taskType: "Border Surveillance",
        operator: "Sqn Ldr V. Reddy", operatorRank: "Sqn Ldr", operatorUnit: "22 Sqn",
        approver: "Maj S. Iyer · 11 ISR Wing", priority: "P2",
      },
      flightPath: {
        start: { lat: 33.7701, lng: 74.0951, timeMs: T0 - 5 * HR },
        waypoints: [{ lat: 33.7820, lng: 74.1100, timeMs: T0 - 5 * HR + 20 * MIN, holdMin: 12, altM: 140, frequency: "5.8 GHz" }],
        end: { lat: 33.8000, lng: 74.1300, timeMs: T0 - 2 * HR },
      },
    },
    {
      id: "UT-P8M5", type: "uas", variant: "now", state: "AARPending",
      createdAtMs: T0 - 3 * HR, ackAtMs: T0 - 3 * HR, engagedAtMs: T0 - 2 * HR, completedAtMs: T0 - 20 * MIN,
      title: "Quick Recce Delta", assetName: "Heron",
      startMs: T0 - 2 * HR, startLocation: geo(31.7301, 75.5602),
      assetUas: { model: "Heron", assetId: "DD1247", enduranceMin: 2400, rangeKm: 350 },
      general: {
        taskName: "Quick Recce Delta", taskType: "Recce",
        operator: "Flt Lt P. Menon", operatorRank: "Flt Lt", operatorUnit: "11 ISR Wing",
        approver: "—", priority: "P2",
      },
    },
    {
      id: "CT-C9N1", type: "cuas", variant: "now", state: "Completed",
      outcome: "Neutralised", notes: "Jammer engaged; target lost link and descended within sector. No collateral.",
      createdAtMs: T0 - 8 * HR, ackAtMs: T0 - 8 * HR, engagedAtMs: T0 - 7 * HR, completedAtMs: T0 - 6 * HR,
      title: "Gate Denial Alpha", assetName: "Vajra",
      startMs: T0 - 7 * HR, startLocation: geo(32.2701, 75.6512),
      assetCuas: { model: "Vajra", assetId: "CUAV7782", method: "RF Jamming", rangeM: 700, powerW: 120 },
      general: {
        taskName: "Gate Denial Alpha", taskType: "Jamming",
        operator: "Maj S. Jadhav", operatorRank: "Maj", operatorUnit: "14 Sqn",
        approver: "—", priority: "P1",
      },
    },
  ];
}

let _tasks: StoreTask[] = seeds();
const _listeners = new Set<() => void>();
function notify() { _listeners.forEach((fn) => fn()); }

export function getStoreTasks(): StoreTask[] { return _tasks; }
export function subscribeStoreTasks(fn: () => void): () => void {
  _listeners.add(fn);
  return () => { _listeners.delete(fn); };
}
export function updateStoreTask(id: string, patch: Partial<StoreTask>): void {
  _tasks = _tasks.map((t) => (t.id === id ? { ...t, ...patch } : t));
  notify();
}

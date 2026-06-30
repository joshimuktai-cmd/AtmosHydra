/**
 * Mock data for C-UAS V2 field app.
 */

export type ThreatLevel = "hostile" | "unclassified" | "authorized";
export type ThreatStatus = "detected" | "identified" | "tracking" | "neutralized" | "false_alarm";

export interface ThreatEntry {
  id: string;
  level: ThreatLevel;
  status: ThreatStatus;
  droneType: string;
  mgrs: string;
  bearing: number;
  altitude: number;
  detectedAt: string;
  sensor: "RF" | "RADAR" | "OPTICAL" | "ACOUSTIC";
  ewMethod?: "JAMMING" | "SPOOFING" | "KINETIC" | "CYBER";
  killChain: { event: string; time: string }[];
}

export const threats2: ThreatEntry[] = [
  { id: "UAV-04", level: "hostile", status: "tracking", droneType: "FPV Quadcopter", mgrs: "38TLN 1842 6305", bearing: 45, altitude: 120, detectedAt: "2026-04-14T03:12:00Z", sensor: "RF", killChain: [{ event: "DETECTED", time: "03:12:00" }, { event: "IDENTIFIED", time: "03:12:45" }, { event: "TRACKING", time: "03:13:10" }] },
  { id: "UAV-07", level: "hostile", status: "detected", droneType: "Fixed-Wing", mgrs: "38TLN 1920 6280", bearing: 78, altitude: 200, detectedAt: "2026-04-14T03:14:30Z", sensor: "RADAR", killChain: [{ event: "DETECTED", time: "03:14:30" }] },
  { id: "UAV-11", level: "unclassified", status: "detected", droneType: "Unknown", mgrs: "38TLN 1780 6350", bearing: 310, altitude: 80, detectedAt: "2026-04-14T03:15:00Z", sensor: "ACOUSTIC", killChain: [{ event: "DETECTED", time: "03:15:00" }] },
  { id: "UAV-02", level: "hostile", status: "neutralized", droneType: "Multirotor", mgrs: "38TLN 1860 6290", bearing: 120, altitude: 0, detectedAt: "2026-04-14T02:45:00Z", sensor: "RF", ewMethod: "JAMMING", killChain: [{ event: "DETECTED", time: "02:45:00" }, { event: "IDENTIFIED", time: "02:45:30" }, { event: "TRACKING", time: "02:46:00" }, { event: "NEUTRALIZED", time: "02:48:20" }] },
  { id: "UAV-09", level: "authorized", status: "identified", droneType: "Friendly ISR", mgrs: "38TLN 1900 6320", bearing: 200, altitude: 300, detectedAt: "2026-04-14T03:00:00Z", sensor: "RADAR", killChain: [{ event: "DETECTED", time: "03:00:00" }, { event: "IDENTIFIED", time: "03:00:15" }] },
  { id: "UAV-13", level: "hostile", status: "neutralized", droneType: "Loitering Munition", mgrs: "38TLN 1810 6270", bearing: 160, altitude: 0, detectedAt: "2026-04-14T01:30:00Z", sensor: "OPTICAL", ewMethod: "KINETIC", killChain: [{ event: "DETECTED", time: "01:30:00" }, { event: "IDENTIFIED", time: "01:30:20" }, { event: "TRACKING", time: "01:31:00" }, { event: "NEUTRALIZED", time: "01:34:45" }] },
];

export type TaskPriority = "P1" | "P2" | "P3";
export type TaskStatus = "overdue" | "active" | "queued" | "completed";

export interface TaskEntry {
  id: string;
  title: string;
  assignee: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueTime: string;
  linkedThreat?: string;
  notes?: string;
}

export const tasks2: TaskEntry[] = [
  { id: "T-001", title: "Deploy RF jammer on Sector Bravo hilltop", assignee: "ME", priority: "P1", status: "overdue", dueTime: "2026-04-14T03:00:00Z", linkedThreat: "UAV-04" },
  { id: "T-002", title: "Visual ID on UAV-07 — confirm drone type", assignee: "ME", priority: "P1", status: "active", dueTime: "2026-04-14T03:30:00Z", linkedThreat: "UAV-07" },
  { id: "T-003", title: "Relocate observation post to Grid 1842", assignee: "Cpl. Anand", priority: "P2", status: "active", dueTime: "2026-04-14T04:00:00Z" },
  { id: "T-004", title: "Check radar calibration at Point Alpha", assignee: "ME", priority: "P2", status: "queued", dueTime: "2026-04-14T05:00:00Z" },
  { id: "T-005", title: "Collect debris from UAV-02 engagement", assignee: "Sgt. Kumar", priority: "P3", status: "queued", dueTime: "2026-04-14T06:00:00Z", linkedThreat: "UAV-02" },
  { id: "T-006", title: "Perimeter sweep Sector Alpha complete", assignee: "ME", priority: "P2", status: "completed", dueTime: "2026-04-14T02:00:00Z" },
  { id: "T-007", title: "Neutralize UAV-13 via kinetic interceptor", assignee: "ME", priority: "P1", status: "completed", dueTime: "2026-04-14T01:45:00Z", linkedThreat: "UAV-13" },
];

export type SitrepStatus = "draft" | "submitted" | "acknowledged";

export interface SitrepEntry {
  id: number;
  missionName: string;
  submittedBy: string;
  time: string;
  status: SitrepStatus;
  lines: Record<string, string>;
}

export const sitreps2: SitrepEntry[] = [
  { id: 3, missionName: "OP TRISHUL", submittedBy: "EAGLE-6", time: "2026-04-14T03:10:00Z", status: "submitted", lines: { "LINE 1": "140314Z APR 2026", "LINE 2": "EAGLE-6", "LINE 3": "38TLN 1842 6305", "LINE 4": "3 UAS detected. 1 neutralized.", "LINE 5": "Platoon at 80% strength. Defensive posture.", "LINE 11": "Threat activity increasing from NE quadrant. Requesting additional EW assets." } },
  { id: 2, missionName: "OP TRISHUL", submittedBy: "EAGLE-6", time: "2026-04-14T02:00:00Z", status: "acknowledged", lines: { "LINE 1": "140200Z APR 2026", "LINE 2": "EAGLE-6", "LINE 3": "38TLN 1842 6305", "LINE 4": "1 UAS detected. 0 neutralized.", "LINE 11": "Sector quiet. Maintaining observation." } },
  { id: 1, missionName: "OP SINDOOR", submittedBy: "EAGLE-6", time: "2026-04-13T18:00:00Z", status: "acknowledged", lines: {} },
];

export type AARStatus = "draft" | "submitted";

export interface AAREntry {
  id: number;
  missionName: string;
  eventDate: string;
  eventType: "THREAT RESPONSE" | "TRAINING" | "PATROL";
  status: AARStatus;
  operators: string[];
  q1?: string;
  q2?: string;
  q3?: string;
  q4?: string;
}

export const aars2: AAREntry[] = [
  { id: 2, missionName: "OP TRISHUL", eventDate: "2026-04-14T02:48:00Z", eventType: "THREAT RESPONSE", status: "draft", operators: ["EAGLE-6", "Cpl. Anand"], q1: "Neutralize hostile FPV drone approaching Sector Bravo.", q2: "RF jammer deployed at 02:46. Target signal disrupted at 02:48. Drone crashed 200m from perimeter." },
  { id: 1, missionName: "OP SINDOOR", eventDate: "2026-04-13T16:00:00Z", eventType: "PATROL", status: "submitted", operators: ["EAGLE-6", "Sgt. Kumar", "Cpl. Anand"], q1: "Conduct perimeter patrol of Sectors A-C.", q2: "Patrol completed without incident. 2 false radar returns investigated.", q3: "Rapid response to radar alerts. Good communication between posts.", q4: "Need better radar filtering — too many false positives from terrain." },
];

/* ── Helpers ── */
export function elapsedStr(isoTime: string): string {
  const diff = Math.floor((Date.now() - new Date(isoTime).getTime()) / 1000);
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)} min ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

export function formatDTG(iso: string): string {
  const d = new Date(iso);
  const day = String(d.getUTCDate()).padStart(2, "0");
  const hr = String(d.getUTCHours()).padStart(2, "0");
  const min = String(d.getUTCMinutes()).padStart(2, "0");
  const months = ["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"];
  return `${day}${hr}${min}Z ${months[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

export function timeUntil(iso: string): string {
  const diff = Math.floor((new Date(iso).getTime() - Date.now()) / 1000);
  if (diff < 0) return `${Math.abs(Math.floor(diff / 60))} min ago`;
  if (diff < 3600) return `in ${Math.floor(diff / 60)} min`;
  return `in ${Math.floor(diff / 3600)}h`;
}

export function formatHHMM(iso: string): string {
  const d = new Date(iso);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

export const MISSION_NAME = "OP TRISHUL";
export const CALLSIGN = "EAGLE-6";
export const OPERATOR_MGRS = "38TLN 1842 6305";

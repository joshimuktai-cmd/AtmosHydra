/**
 * playback-data.ts — Scenario / replay engine types and data
 * Extracted from TimelineView.tsx for reuse across map and timeline components.
 */

import { type BadgeColorFamily } from "../shared/StatusBadge";

/* ===================================================================
   PLAYBACK TIMELINE EVENT (standalone version of TimelineEvent)
   =================================================================== */
export interface PlaybackTimelineEvent {
  id: string;
  timeMin: number;
  label: string;
  category: string;
  linkedObjectType?: "mission" | "threat" | "asset";
  linkedObjectId?: string;
}

/* ===================================================================
   EVENT CATEGORY STYLING
   =================================================================== */
export const EVENT_BADGE: Record<string, BadgeColorFamily> = {
  "Intel": "warning",
  Threat: "error",
  Mission: "indigo",
  Approval: "success",
  Outcome: "cyan",
  History: "gray",
  Swarm: "error",
  Comms: "indigo",
};

export const EVENT_MARKERS_COLOR: Record<string, string> = {
  "Intel": "var(--chart-amber)",
  Threat: "var(--chart-red)",
  Mission: "var(--chart-indigo)",
  Approval: "var(--chart-green)",
  Outcome: "var(--chart-cyan)",
  History: "var(--chart-slate)",
  Swarm: "var(--chart-red)",
  Comms: "var(--chart-violet)",
};

/* ===================================================================
   SCENARIO & REPLAY ENGINE
   Actor-based: Adversary (virtual threat), Intel AI, Strike AI
   Phases: Detection -> Classification -> Response -> Engagement -> Outcome
   =================================================================== */
export type ScenarioActor = "Adversary" | "Intel AI" | "Strike AI" | "Operator" | "System" | "Command";
export type EngagementPhase = "Detection" | "Classification" | "Response" | "Engagement" | "Outcome";

export const ACTOR_CONFIG: Record<ScenarioActor, { color: string; bg: string; icon: string; initials: string }> = {
  Adversary:  { color: "var(--chart-red)", bg: "rgba(239,68,68,0.12)", icon: "\u26A0", initials: "AD" },
  "Intel AI": { color: "var(--chart-amber)", bg: "rgba(245,158,11,0.12)", icon: "\u25C9", initials: "IA" },
  "Strike AI":{ color: "var(--chart-indigo)", bg: "rgba(97,114,243,0.12)", icon: "\u26A1", initials: "SA" },
  Operator:   { color: "var(--chart-cyan)", bg: "rgba(6,182,212,0.12)", icon: "\u25CE", initials: "OP" },
  System:     { color: "var(--chart-slate)", bg: "rgba(100,116,139,0.12)", icon: "\u2B21", initials: "SY" },
  Command:    { color: "var(--chart-green)", bg: "rgba(22,163,74,0.12)", icon: "\u2605", initials: "CM" },
};

/* ===================================================================
   MULTI-TRACK LANE MODEL
   Three parallel progress lanes: TRACKS, INTEL AI, STRIKE AI
   =================================================================== */
export const TRACK_LANE_PHASES = ["Detect", "Track", "Assess", "Target", "Pursue", "Engage", "Impact", "Review"] as const;
export const INTEL_LANE_PHASES = ["Obs", "Norm", "Threat"] as const;
export const STRIKE_LANE_PHASES = ["Plan", "Task", "Ack"] as const;

export type TrackLanePhase = (typeof TRACK_LANE_PHASES)[number];
export type IntelLanePhase = (typeof INTEL_LANE_PHASES)[number];
export type StrikeLanePhase = (typeof STRIKE_LANE_PHASES)[number];

export interface LaneProgress {
  tracks: number; // 0-based index into TRACK_LANE_PHASES (-1 = none)
  intel: number;  // 0-based index into INTEL_LANE_PHASES
  strike: number; // 0-based index into STRIKE_LANE_PHASES
}

/** Actor detail state shown in the right panel tabs */
export interface ActorDetail {
  state: string; // e.g. "Detected", "Tracking", "Mission active in engagement lane"
  fields: { label: string; value: string }[];
  narrative?: string;
}

/** Combined scenario state at a given event */
export interface ScenarioState {
  phaseBreadcrumb: string; // e.g. "Observation", "Mission Plan", "Task Dispatch", "Execution"
  phaseStatus: "pending" | "running" | "completed";
  laneProgress: LaneProgress;
  adversary?: ActorDetail;
  intelAI?: ActorDetail;
  strikeAI?: ActorDetail;
}

export const PHASE_CONFIG: Record<EngagementPhase, { color: string; bg: string; order: number }> = {
  Detection:       { color: "var(--chart-amber)", bg: "rgba(245,158,11,0.08)", order: 0 },
  Classification:  { color: "var(--chart-violet)", bg: "rgba(97,114,243,0.08)", order: 1 },
  Response:        { color: "var(--chart-indigo)", bg: "rgba(97,114,243,0.08)", order: 2 },
  Engagement:      { color: "var(--chart-red)", bg: "rgba(239,68,68,0.08)", order: 3 },
  Outcome:         { color: "var(--chart-green)", bg: "rgba(22,163,74,0.08)", order: 4 },
};

export interface ScenarioEvent extends PlaybackTimelineEvent {
  actor: ScenarioActor;
  phase: EngagementPhase;
  detail?: string;
  mapAction?: string; // instruction for map animation
  state?: ScenarioState; // snapshot of system state at this event
}

export type ScenarioTemplate = {
  id: string;
  name: string;
  description: string;
  threatType: "Swarm" | "Rogue Drone" | "Multi-Vector" | "EW Attack";
  parameters: { direction: string; speed: string; count: number; duration: string };
  actors: ScenarioActor[];
  events: ScenarioEvent[];
};

/** Historical engagement for replay */
export interface HistoricalEngagement {
  id: string;
  name: string;
  date: string;
  threatId: string;
  missionId: string;
  outcome: "Neutralised" | "Escaped" | "Aborted";
  duration: string;
  events: ScenarioEvent[];
}

/* ===================================================================
   HISTORICAL ENGAGEMENTS
   =================================================================== */
export const HISTORICAL_ENGAGEMENTS: HistoricalEngagement[] = [
  {
    id: "HE_001", name: "Mission Bhairav \u2014 Swarm Neutralisation",
    date: "25 Feb 2026", threatId: "T_2318", missionId: "M_1001",
    outcome: "Neutralised", duration: "32 min",
    events: [
      { id: "he1_e1", timeMin: 388, label: "Radar Track R-439 \u2014 multiple contacts at northern boundary", category: "Intel", actor: "System", phase: "Detection", detail: "3 radar sources correlated", mapAction: "show_radar_sweep" },
      { id: "he1_e2", timeMin: 390, label: "SITREP confirmed \u2014 hostile drone swarm at northern boundary", category: "Intel", actor: "Operator", phase: "Detection", detail: "Lt. Vikram Nair, confidence 0.91" },
      { id: "he1_e3", timeMin: 392, label: "Threat T_2318 created \u2014 3 intel sources correlated", category: "Threat", actor: "Intel AI", phase: "Classification", detail: "Intel AI confidence: 0.95", mapAction: "show_threat_marker" },
      { id: "he1_e4", timeMin: 394, label: "Classified as HIGH_CONFIDENCE_THREAT", category: "Threat", actor: "Intel AI", phase: "Classification", detail: "Swarm formation pattern matched" },
      { id: "he1_e5", timeMin: 395, label: "Mission Bhairav planned \u2014 dual-asset engagement", category: "Mission", actor: "Strike AI", phase: "Response", detail: "Jammer + Interceptor deployment recommended", mapAction: "show_mission_zone" },
      { id: "he1_e6", timeMin: 400, label: "Mission approved \u2014 dual-asset engagement authorized", category: "Approval", actor: "Command", phase: "Response", detail: "Brig. Sanjay Rao" },
      { id: "he1_e7", timeMin: 402, label: "Comms session started \u2014 strike coordination", category: "Comms", actor: "Operator", phase: "Engagement" },
      { id: "he1_e8", timeMin: 405, label: "CD_JAMMER_02 deployed \u2014 2.4 GHz disruption", category: "Mission", actor: "Strike AI", phase: "Engagement", detail: "Frequency band allocated", mapAction: "show_jammer_radius" },
      { id: "he1_e9", timeMin: 410, label: "Swarm formation disrupted \u2014 4/6 tracks lost", category: "Outcome", actor: "System", phase: "Engagement", mapAction: "remove_tracks" },
      { id: "he1_e10", timeMin: 415, label: "CD_INT_07 engaged remaining \u2014 kinetic intercept", category: "Mission", actor: "Strike AI", phase: "Engagement", mapAction: "show_intercept_path" },
      { id: "he1_e11", timeMin: 418, label: "All swarm elements neutralised \u2014 6/6 down", category: "Outcome", actor: "System", phase: "Outcome", mapAction: "show_neutralisation" },
      { id: "he1_e12", timeMin: 420, label: "Threat T_2318 lifecycle closed", category: "Outcome", actor: "System", phase: "Outcome" },
    ],
  },
  {
    id: "HE_002", name: "Mission Trishul \u2014 Recon Drone Intercept",
    date: "25 Feb 2026", threatId: "T_2320", missionId: "M_1003",
    outcome: "Neutralised", duration: "18 min",
    events: [
      { id: "he2_e1", timeMin: 458, label: "RF anomaly at 5.8 GHz \u2014 eastern corridor", category: "Intel", actor: "System", phase: "Detection" },
      { id: "he2_e2", timeMin: 462, label: "SITREP \u2014 possible recon drone, eastern approach", category: "Intel", actor: "Operator", phase: "Detection", detail: "Cpl. Priya Singh" },
      { id: "he2_e3", timeMin: 464, label: "Threat T_2320 created \u2014 low confidence recon", category: "Threat", actor: "Intel AI", phase: "Classification" },
      { id: "he2_e4", timeMin: 468, label: "Mission Trishul generated \u2014 single interceptor", category: "Mission", actor: "Strike AI", phase: "Response" },
      { id: "he2_e5", timeMin: 472, label: "Interceptor deployed \u2014 pursuit course set", category: "Mission", actor: "Strike AI", phase: "Engagement", mapAction: "show_intercept_path" },
      { id: "he2_e6", timeMin: 476, label: "Drone neutralised \u2014 forced landing", category: "Outcome", actor: "System", phase: "Outcome" },
    ],
  },
];

/* ===================================================================
   SCENARIO TEMPLATES
   =================================================================== */
export const SCENARIO_TEMPLATES: ScenarioTemplate[] = [
  {
    id: "SCN_001", name: "Mass Swarm Ingress \u2014 NW Corridor",
    description: "12-unit swarm enters from NW at FL120, splitting into 3 sub-swarms targeting radar installations.",
    threatType: "Swarm",
    parameters: { direction: "NW \u2192 SE", speed: "85 km/h", count: 12, duration: "18 min" },
    actors: ["Adversary", "Intel AI", "Strike AI", "Operator"],
    events: [
      { id: "scn_e1", timeMin: 840, label: "Swarm launched \u2014 12 UAVs from NW staging area", category: "Swarm", actor: "Adversary", phase: "Detection", detail: "Formation: 3 sub-swarms of 4", mapAction: "spawn_swarm_nw",
        state: { phaseBreadcrumb: "Observation", phaseStatus: "running", laneProgress: { tracks: 0, intel: -1, strike: -1 },
          adversary: { state: "Detected", fields: [{ label: "Actor", value: "Cell Kestrel" }, { label: "Mission", value: "Strike" }, { label: "Target", value: "Radar Array NW-1" }, { label: "Objective", value: "Overwhelm AD defences with coordinated swarm ingress" }, { label: "Knowledge", value: "Known / 78%" }, { label: "Ingress", value: "Low-altitude NW corridor, 3 sub-swarm split" }, { label: "Track", value: "Track S-12 (12 contacts)" }, { label: "Kinematics", value: "315\u00B0 north-west / 85 km/h" }, { label: "ETA", value: "18 min" }] },
        } },
      { id: "scn_e2", timeMin: 841, label: "Radar Track R-500 \u2014 multiple aerial contacts", category: "Intel", actor: "System", phase: "Detection", detail: "Radar N-1, confidence 0.94", mapAction: "show_radar_sweep",
        state: { phaseBreadcrumb: "Observation", phaseStatus: "running", laneProgress: { tracks: 1, intel: 0, strike: -1 },
          adversary: { state: "Confirmed", fields: [{ label: "Actor", value: "Cell Kestrel" }, { label: "Track", value: "Track S-12" }, { label: "Location", value: "Grid 142.8, 203.5" }, { label: "Kinematics", value: "315\u00B0 / 85 km/h" }, { label: "ETA", value: "17 min" }] },
          intelAI: { state: "Observing", fields: [{ label: "Lead", value: "Intel AI" }, { label: "Sources", value: "Radar N-1, RF Sensor NW-3" }, { label: "Detection confidence", value: "94%" }, { label: "Correlation", value: "Multi-source fusion active" }] },
        } },
      { id: "scn_e3", timeMin: 843, label: "Swarm formation pattern detected \u2014 SWARM_RESPONSE triggered", category: "Swarm", actor: "Intel AI", phase: "Classification", detail: "Intel AI: 12 correlated tracks, formation match 0.97",
        state: { phaseBreadcrumb: "Threat Review", phaseStatus: "running", laneProgress: { tracks: 2, intel: 1, strike: -1 },
          intelAI: { state: "Tracking", fields: [{ label: "Lead", value: "Intel AI" }, { label: "Mission", value: "Validate 12 correlated tracks, classify formation pattern" }, { label: "Posture", value: "Swarm formation analysis \u2014 3 sub-group clustering" }, { label: "Detection confidence", value: "94%" }, { label: "Threat confidence", value: "97%" }, { label: "Track quality", value: "Stable \u2014 12/12 tracks correlated" }, { label: "Correlation", value: "Formation pattern match: SWARM_OFFENSIVE" }] },
        } },
      { id: "scn_e4", timeMin: 844, label: "Threat T_SCN_001 created \u2014 confidence 0.96", category: "Threat", actor: "Intel AI", phase: "Classification", mapAction: "show_threat_marker",
        state: { phaseBreadcrumb: "Threat Review", phaseStatus: "completed", laneProgress: { tracks: 3, intel: 2, strike: -1 } } },
      { id: "scn_e5", timeMin: 845, label: "3 interception missions generated \u2014 sector split", category: "Mission", actor: "Strike AI", phase: "Response", detail: "M_V001 (NW-A), M_V002 (NW-B), M_V003 (NW-C)", mapAction: "show_mission_zones",
        state: { phaseBreadcrumb: "Mission Plan", phaseStatus: "running", laneProgress: { tracks: 3, intel: 2, strike: 0 },
          strikeAI: { state: "Planning response", fields: [{ label: "Lead", value: "Strike AI" }, { label: "Strategy", value: "Sector-split interception \u2014 3 concurrent missions" }, { label: "Assets", value: "Jammer Alpha, Jammer Bravo, Interceptor Delta" }, { label: "Policy", value: "SWARM protocol \u2014 auto-approval eligible" }, { label: "Formation", value: "Distributed denial + kinetic pursuit" }] },
        } },
      { id: "scn_e6", timeMin: 846, label: "Sub-swarm A changes to evasive pattern", category: "Swarm", actor: "Adversary", phase: "Response", detail: "Speed increase to 95 km/h, altitude drop", mapAction: "animate_evasion",
        state: { phaseBreadcrumb: "Mission Plan", phaseStatus: "running", laneProgress: { tracks: 4, intel: 2, strike: 0 },
          adversary: { state: "Evading", fields: [{ label: "Actor", value: "Cell Kestrel" }, { label: "Tactic", value: "Evasive manoeuvre \u2014 altitude drop + speed burst" }, { label: "Kinematics", value: "315\u00B0 / 95 km/h (accelerated)" }, { label: "Altitude", value: "Dropped from FL120 to FL080" }, { label: "Formation", value: "Sub-swarm A breaking pattern" }] },
        } },
      { id: "scn_e7", timeMin: 847, label: "Auto-approval \u2014 SWARM protocol engaged", category: "Approval", actor: "Command", phase: "Response",
        state: { phaseBreadcrumb: "Task Dispatch", phaseStatus: "running", laneProgress: { tracks: 4, intel: 2, strike: 1 } } },
      { id: "scn_e8", timeMin: 848, label: "Jammer Alpha + Bravo deployed to corridor", category: "Mission", actor: "Strike AI", phase: "Engagement", mapAction: "show_jammer_radius",
        state: { phaseBreadcrumb: "Task Dispatch", phaseStatus: "completed", laneProgress: { tracks: 5, intel: 2, strike: 1 },
          strikeAI: { state: "Mission active in engagement lane", fields: [{ label: "Lead", value: "Strike AI" }, { label: "Asset", value: "Jammer Alpha + Jammer Bravo" }, { label: "Strategy", value: "Dual-jammer RF denial on 2.4 GHz + 5.8 GHz" }, { label: "Policy", value: "NW corridor engagement approved" }, { label: "Route", value: "Jammers positioned along ingress corridor" }, { label: "Task ETA", value: "0m 45s" }, { label: "Asset status", value: "Engaged" }] },
        } },
      { id: "scn_e9", timeMin: 850, label: "Comms session \u2014 multi-operator strike coordination", category: "Comms", actor: "Operator", phase: "Engagement",
        state: { phaseBreadcrumb: "Execution", phaseStatus: "running", laneProgress: { tracks: 5, intel: 2, strike: 2 } } },
      { id: "scn_e10", timeMin: 852, label: "Sub-swarm A disrupted \u2014 4/4 neutralised", category: "Outcome", actor: "System", phase: "Engagement", mapAction: "remove_tracks_a",
        state: { phaseBreadcrumb: "Execution", phaseStatus: "running", laneProgress: { tracks: 6, intel: 2, strike: 2 } } },
      { id: "scn_e11", timeMin: 854, label: "Sub-swarm B \u2014 3/4 neutralised, 1 evading south", category: "Outcome", actor: "System", phase: "Engagement", mapAction: "remove_tracks_b",
        state: { phaseBreadcrumb: "Execution", phaseStatus: "running", laneProgress: { tracks: 6, intel: 2, strike: 2 } } },
      { id: "scn_e12", timeMin: 855, label: "Adversary attempts re-formation with surviving units", category: "Swarm", actor: "Adversary", phase: "Engagement", detail: "2 remaining units attempting merge",
        state: { phaseBreadcrumb: "Execution", phaseStatus: "running", laneProgress: { tracks: 6, intel: 2, strike: 2 },
          adversary: { state: "Re-forming", fields: [{ label: "Actor", value: "Cell Kestrel" }, { label: "Tactic", value: "Merge surviving units for final push" }, { label: "Remaining", value: "2/12 UAVs active" }, { label: "Formation", value: "Attempting pair merge at FL060" }] },
        } },
      { id: "scn_e13", timeMin: 857, label: "Interceptor Delta deployed for pursuit", category: "Mission", actor: "Strike AI", phase: "Engagement", mapAction: "show_pursuit_path",
        state: { phaseBreadcrumb: "Execution", phaseStatus: "running", laneProgress: { tracks: 6, intel: 2, strike: 2 } } },
      { id: "scn_e14", timeMin: 858, label: "All swarm elements neutralised \u2014 12/12 down", category: "Outcome", actor: "System", phase: "Outcome", mapAction: "show_neutralisation",
        state: { phaseBreadcrumb: "Outcome", phaseStatus: "completed", laneProgress: { tracks: 7, intel: 2, strike: 2 } } },
      { id: "scn_e15", timeMin: 860, label: "Theatre clear \u2014 swarm threat eliminated", category: "Outcome", actor: "Intel AI", phase: "Outcome",
        state: { phaseBreadcrumb: "AAR", phaseStatus: "completed", laneProgress: { tracks: 7, intel: 2, strike: 2 } } },
    ],
  },
  {
    id: "SCN_002", name: "Rogue Drone \u2014 Urban Zone A-1",
    description: "Single high-speed commercial drone enters restricted airspace over urban zone.",
    threatType: "Rogue Drone",
    parameters: { direction: "E \u2192 W", speed: "120 km/h", count: 1, duration: "6 min" },
    actors: ["Adversary", "Intel AI", "Strike AI"],
    events: [
      { id: "scn2_e1", timeMin: 900, label: "Rogue drone enters Zone A-1 boundary", category: "Threat", actor: "Adversary", phase: "Detection", mapAction: "spawn_rogue_e" },
      { id: "scn2_e2", timeMin: 901, label: "RF + Optical fusion \u2014 DJI Mavic 3 identified", category: "Intel", actor: "Intel AI", phase: "Classification", detail: "RF 5.8 GHz + visual confirmation" },
      { id: "scn2_e3", timeMin: 902, label: "Threat declared \u2014 no flight plan match", category: "Threat", actor: "Intel AI", phase: "Classification", mapAction: "show_threat_marker" },
      { id: "scn2_e4", timeMin: 903, label: "Interception mission generated \u2014 soft kill", category: "Mission", actor: "Strike AI", phase: "Response", detail: "RF jamming preferred in urban zone" },
      { id: "scn2_e5", timeMin: 904, label: "Jammer Charlie deployed \u2014 RF disruption", category: "Mission", actor: "Strike AI", phase: "Engagement", mapAction: "show_jammer_radius" },
      { id: "scn2_e6", timeMin: 906, label: "Drone neutralised \u2014 forced landing in safe zone", category: "Outcome", actor: "System", phase: "Outcome", mapAction: "show_forced_landing" },
    ],
  },
  {
    id: "SCN_003", name: "Multi-Vector Coordinated Attack",
    description: "Simultaneous ingress from 3 directions: drone pair (N), jammer-equipped drone (E), swarm (S).",
    threatType: "Multi-Vector",
    parameters: { direction: "N + E + S", speed: "60\u2013110 km/h", count: 8, duration: "25 min" },
    actors: ["Adversary", "Intel AI", "Strike AI", "Operator", "Command"],
    events: [
      { id: "scn3_e1", timeMin: 960, label: "Track A \u2014 2 drones detected N boundary", category: "Threat", actor: "Adversary", phase: "Detection", mapAction: "spawn_pair_n" },
      { id: "scn3_e2", timeMin: 961, label: "Track B \u2014 EW-equipped drone detected E", category: "Threat", actor: "Adversary", phase: "Detection", mapAction: "spawn_ew_e" },
      { id: "scn3_e3", timeMin: 962, label: "Track C \u2014 5-unit swarm detected S", category: "Swarm", actor: "Adversary", phase: "Detection", mapAction: "spawn_swarm_s" },
      { id: "scn3_e4", timeMin: 963, label: "Multi-vector attack pattern recognised", category: "Intel", actor: "Intel AI", phase: "Classification", detail: "Coordinated timing analysis \u2014 97% confidence" },
      { id: "scn3_e5", timeMin: 964, label: "Priority matrix: EW drone > Swarm > Pair", category: "Intel", actor: "Intel AI", phase: "Classification", detail: "EW platform threatens sensor coverage" },
      { id: "scn3_e6", timeMin: 965, label: "3 simultaneous missions generated", category: "Mission", actor: "Strike AI", phase: "Response", detail: "Asset allocation optimised for multi-threat" },
      { id: "scn3_e7", timeMin: 966, label: "Command override \u2014 elevate to CRITICAL", category: "Mission", actor: "Command", phase: "Response" },
      { id: "scn3_e8", timeMin: 967, label: "Multi-operator comms channel opened", category: "Comms", actor: "Operator", phase: "Engagement" },
      { id: "scn3_e9", timeMin: 970, label: "Track A neutralised \u2014 kinetic intercept", category: "Outcome", actor: "System", phase: "Engagement", mapAction: "remove_pair_n" },
      { id: "scn3_e10", timeMin: 975, label: "EW drone jammer overwhelmed \u2014 neutralised", category: "Outcome", actor: "System", phase: "Engagement", mapAction: "remove_ew_e" },
      { id: "scn3_e11", timeMin: 980, label: "Swarm disrupted \u2014 3/5 down, 2 evading", category: "Outcome", actor: "System", phase: "Engagement", mapAction: "remove_swarm_partial" },
      { id: "scn3_e12", timeMin: 985, label: "All threats neutralised \u2014 theatre secure", category: "Outcome", actor: "System", phase: "Outcome", mapAction: "show_all_clear" },
    ],
  },
  {
    id: "SCN_004", name: "EW Disruption \u2014 Radar Blackout",
    description: "Electronic warfare attack degrades primary radar coverage, creating detection gap.",
    threatType: "EW Attack",
    parameters: { direction: "SW", speed: "N/A (standoff)", count: 2, duration: "12 min" },
    actors: ["Adversary", "Intel AI", "Strike AI", "Command"],
    events: [
      { id: "scn4_e1", timeMin: 1020, label: "Radar interference detected \u2014 primary array degraded", category: "Intel", actor: "System", phase: "Detection", detail: "Signal-to-noise ratio dropped 18 dB", mapAction: "show_radar_degradation" },
      { id: "scn4_e2", timeMin: 1021, label: "EW attack classified \u2014 standoff jammer platforms", category: "Intel", actor: "Intel AI", phase: "Classification", detail: "2 sources triangulated at 15km range" },
      { id: "scn4_e3", timeMin: 1022, label: "Coverage gap opened \u2014 Zone C-7 blind", category: "Threat", actor: "Adversary", phase: "Classification", mapAction: "show_coverage_gap" },
      { id: "scn4_e4", timeMin: 1023, label: "Secondary sensors activated \u2014 fallback coverage", category: "Mission", actor: "Strike AI", phase: "Response", mapAction: "show_secondary_coverage" },
      { id: "scn4_e5", timeMin: 1025, label: "Counter-EW mission dispatched", category: "Mission", actor: "Strike AI", phase: "Response" },
      { id: "scn4_e6", timeMin: 1028, label: "EW platforms located \u2014 kinetic option recommended", category: "Mission", actor: "Strike AI", phase: "Engagement" },
      { id: "scn4_e7", timeMin: 1030, label: "Command authorises counter-EW strike", category: "Approval", actor: "Command", phase: "Engagement" },
      { id: "scn4_e8", timeMin: 1032, label: "EW platforms neutralised \u2014 radar coverage restored", category: "Outcome", actor: "System", phase: "Outcome", mapAction: "restore_radar" },
    ],
  },
];

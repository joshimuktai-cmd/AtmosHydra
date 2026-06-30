// Atmos Hydra Phase 1 — Mock Scenario Data
// Theatre: Punjab / Jalandhar Sector

// ===== THEATRE MODEL (Section 5, 16.1) =====
export interface Theatre {
  theatre_id: string;
  theatre_name: string;
  boundary_polygon: { lat: number; lng: number }[];
  radar_coverage_zones: {
    zone_id: string;
    center: { lat: number; lng: number };
    radius_m: number;
    label: string;
  }[];
  terrain_model_reference: string;
  active_status: boolean;
  created_at: string;
  updated_at: string;
  command_structure: {
    commanding_officer: string;
    unit: string;
    callsign: string;
  };
}

export const theatres: Theatre[] = [
  {
    theatre_id: "TH_JAL_01",
    theatre_name: "Jalandhar Sector — 33 AD Bde AOR",
    boundary_polygon: [
      { lat: 31.380, lng: 75.500 },
      { lat: 31.380, lng: 75.660 },
      { lat: 31.270, lng: 75.660 },
      { lat: 31.270, lng: 75.500 },
    ],
    radar_coverage_zones: [
      { zone_id: "RCZ_NW7", center: { lat: 31.350, lng: 75.530 }, radius_m: 5000, label: "Radar NW-7" },
      { zone_id: "RCZ_N1", center: { lat: 31.360, lng: 75.560 }, radius_m: 6000, label: "Radar N-1" },
      { zone_id: "RCZ_SE4", center: { lat: 31.290, lng: 75.620 }, radius_m: 4500, label: "Radar SE-4" },
      { zone_id: "RCZ_SW2", center: { lat: 31.310, lng: 75.540 }, radius_m: 4000, label: "Radar SW-2" },
    ],
    terrain_model_reference: "SRTM30_JAL_2026Q1",
    active_status: true,
    created_at: "2026-01-15T00:00:00Z",
    updated_at: "2026-02-25T06:00:00Z",
    command_structure: {
      commanding_officer: "Col. Arjun Mehta",
      unit: "33 AD Bde",
      callsign: "COMMAND-ALPHA",
    },
  },
  {
    theatre_id: "TH_AMR_02",
    theatre_name: "Amritsar Corridor — 14 AD Regt AOR",
    boundary_polygon: [
      { lat: 31.680, lng: 74.800 },
      { lat: 31.680, lng: 74.960 },
      { lat: 31.580, lng: 74.960 },
      { lat: 31.580, lng: 74.800 },
    ],
    radar_coverage_zones: [
      { zone_id: "RCZ_AMR_C1", center: { lat: 31.640, lng: 74.870 }, radius_m: 7000, label: "Radar AMR-C1" },
      { zone_id: "RCZ_AMR_S2", center: { lat: 31.600, lng: 74.920 }, radius_m: 5000, label: "Radar AMR-S2" },
    ],
    terrain_model_reference: "SRTM30_AMR_2026Q1",
    active_status: false,
    created_at: "2026-01-20T00:00:00Z",
    updated_at: "2026-02-20T12:00:00Z",
    command_structure: {
      commanding_officer: "Brig. Sanjay Rao",
      unit: "14 AD Regt",
      callsign: "COMMAND-BRAVO",
    },
  },
];

/** Active theatre for current session */
export const activeTheatre = theatres[0];

// ===== OPERATIONAL TIMELINE EVENTS (Section 16.6) =====
export type TimelineEventType =
  | "INTEL_CREATED"
  | "INTEL_UPDATED"
  | "INTEL_REJECTED"
  | "THREAT_CREATED"
  | "THREAT_UPDATED"
  | "THREAT_CLASSIFIED"
  | "THREAT_LOST"
  | "THREAT_CLOSED"
  | "MISSION_PLANNED"
  | "MISSION_CREATED"
  | "MISSION_DISPATCHED"
  | "MISSION_APPROVED"
  | "MISSION_STARTED"
  | "MISSION_ABORTED"
  | "MISSION_COMPLETED"
  | "ASSET_DEPLOYED"
  | "DRONE_ENGAGED"
  | "DRONE_DISRUPTED"
  | "DRONE_NEUTRALIZED"
  | "AAR_CREATED"
  | "AAR_GENERATED"
  | "AAR_FINALIZED"
  | "SWARM_DETECTED"
  | "SWARM_NEUTRALISED"
  | "COMMS_SESSION_STARTED"
  | "COMMS_SESSION_ENDED";

export interface OperationalTimelineEvent {
  event_id: string;
  theatre_id: string;
  event_type: TimelineEventType;
  timestamp: string;
  actor: string;
  summary: string;
  linked_entity_type: "intel" | "threat" | "mission" | "asset" | "neutralization" | null;
  linked_entity_id: string | null;
  metadata?: Record<string, string | number>;
}

export const operationalTimelineEvents: OperationalTimelineEvent[] = [
  // T_2318 — Northern boundary hostile swarm
  { event_id: "EVT_001", theatre_id: "TH_JAL_01", event_type: "INTEL_CREATED", timestamp: "2026-02-25T06:28:00Z", actor: "System (Radar N-1)", summary: "Radar Track R-439 — multiple aerial contacts at northern boundary", linked_entity_type: "intel", linked_entity_id: "INT_R002", metadata: { source_type: "RADAR", confidence: 0.94 } },
  { event_id: "EVT_002", theatre_id: "TH_JAL_01", event_type: "INTEL_CREATED", timestamp: "2026-02-25T06:30:00Z", actor: "Lt. Vikram Nair", summary: "SITREP — confirmed hostile drone swarm at northern boundary", linked_entity_type: "intel", linked_entity_id: "INT_003", metadata: { source_type: "SITUATION_REPORT", confidence: 0.91 } },
  { event_id: "EVT_003", theatre_id: "TH_JAL_01", event_type: "INTEL_CREATED", timestamp: "2026-02-25T06:33:00Z", actor: "System (Optical N-1)", summary: "Optical confirmation of swarm formation — multiple small UAVs", linked_entity_type: "intel", linked_entity_id: "INT_R004", metadata: { source_type: "OPTICAL", confidence: 0.90 } },
  { event_id: "EVT_004", theatre_id: "TH_JAL_01", event_type: "THREAT_CREATED", timestamp: "2026-02-25T06:32:00Z", actor: "EDGE Intel AI", summary: "Threat T_2318 created — correlated 3 intel sources", linked_entity_type: "threat", linked_entity_id: "T_2318", metadata: { classification: "Hostile", confidence: 0.95, severity: 92 } },
  { event_id: "EVT_005", theatre_id: "TH_JAL_01", event_type: "THREAT_CLASSIFIED", timestamp: "2026-02-25T06:34:00Z", actor: "EDGE Intel AI", summary: "Threat T_2318 classified as HIGH_CONFIDENCE_THREAT", linked_entity_type: "threat", linked_entity_id: "T_2318" },
  { event_id: "EVT_006", theatre_id: "TH_JAL_01", event_type: "MISSION_PLANNED", timestamp: "2026-02-25T06:35:00Z", actor: "EDGE Strike AI", summary: "Mission M_1001 (Bhairav) planned for Threat T_2318", linked_entity_type: "mission", linked_entity_id: "M_1001" },
  { event_id: "EVT_006B", theatre_id: "TH_JAL_01", event_type: "MISSION_CREATED", timestamp: "2026-02-25T06:36:00Z", actor: "EDGE Strike AI", summary: "Mission M_1001 (Bhairav) created — auto-dispatch eligible", linked_entity_type: "mission", linked_entity_id: "M_1001" },
  { event_id: "EVT_007", theatre_id: "TH_JAL_01", event_type: "MISSION_APPROVED", timestamp: "2026-02-25T06:40:00Z", actor: "Brig. Sanjay Rao", summary: "Mission Bhairav approved — dual-asset engagement authorized", linked_entity_type: "mission", linked_entity_id: "M_1001" },
  { event_id: "EVT_007B", theatre_id: "TH_JAL_01", event_type: "MISSION_DISPATCHED", timestamp: "2026-02-25T06:40:30Z", actor: "System", summary: "Mission Bhairav dispatched to operator Lt. Vikram Nair", linked_entity_type: "mission", linked_entity_id: "M_1001" },
  { event_id: "EVT_008", theatre_id: "TH_JAL_01", event_type: "ASSET_DEPLOYED", timestamp: "2026-02-25T06:41:00Z", actor: "System", summary: "Interceptor Delta (CD_INT_07) deployed for Mission Bhairav", linked_entity_type: "asset", linked_entity_id: "CD_INT_07" },
  { event_id: "EVT_009", theatre_id: "TH_JAL_01", event_type: "ASSET_DEPLOYED", timestamp: "2026-02-25T06:41:00Z", actor: "System", summary: "Jammer Charlie (CD_JAMMER_03) activated for Mission Bhairav", linked_entity_type: "asset", linked_entity_id: "CD_JAMMER_03" },
  { event_id: "EVT_010", theatre_id: "TH_JAL_01", event_type: "MISSION_STARTED", timestamp: "2026-02-25T06:41:00Z", actor: "System", summary: "Mission Bhairav active — engagement sequence initiated", linked_entity_type: "mission", linked_entity_id: "M_1001" },
  { event_id: "EVT_011", theatre_id: "TH_JAL_01", event_type: "DRONE_ENGAGED", timestamp: "2026-02-25T06:48:00Z", actor: "System", summary: "Swarm entered EM field — exposure accumulating", linked_entity_type: "neutralization", linked_entity_id: "NEU_001", metadata: { score: 4, state: "ENGAGED" } },
  { event_id: "EVT_012", theatre_id: "TH_JAL_01", event_type: "DRONE_DISRUPTED", timestamp: "2026-02-25T06:55:00Z", actor: "System", summary: "Swarm C2 link disrupted — navigation failure on leads", linked_entity_type: "neutralization", linked_entity_id: "NEU_001", metadata: { score: 12, state: "DISRUPTED" } },
  { event_id: "EVT_013", theatre_id: "TH_JAL_01", event_type: "DRONE_NEUTRALIZED", timestamp: "2026-02-25T07:02:00Z", actor: "Lt. Vikram Nair", summary: "Swarm neutralized — forced descent confirmed", linked_entity_type: "neutralization", linked_entity_id: "NEU_001", metadata: { score: 1812, state: "NEUTRALIZED" } },
  { event_id: "EVT_014", theatre_id: "TH_JAL_01", event_type: "THREAT_CLOSED", timestamp: "2026-02-25T07:05:00Z", actor: "System", summary: "Threat T_2318 lifecycle closed", linked_entity_type: "threat", linked_entity_id: "T_2318" },
  { event_id: "EVT_014B", theatre_id: "TH_JAL_01", event_type: "MISSION_COMPLETED", timestamp: "2026-02-25T07:05:00Z", actor: "Col. Arjun Mehta", summary: "Mission Bhairav completed — threat neutralized", linked_entity_type: "mission", linked_entity_id: "M_1001" },
  { event_id: "EVT_015", theatre_id: "TH_JAL_01", event_type: "AAR_CREATED", timestamp: "2026-02-25T07:08:00Z", actor: "System", summary: "AAR_77 created for Mission Bhairav", linked_entity_type: "mission", linked_entity_id: "M_1001" },
  { event_id: "EVT_015B", theatre_id: "TH_JAL_01", event_type: "AAR_GENERATED", timestamp: "2026-02-25T07:10:00Z", actor: "System", summary: "AAR_77 generated — pending finalization", linked_entity_type: "mission", linked_entity_id: "M_1001" },

  // T_2323 — ground observer, tracked, then lost
  { event_id: "EVT_016", theatre_id: "TH_JAL_01", event_type: "INTEL_CREATED", timestamp: "2026-02-25T07:15:00Z", actor: "Hav. Suresh Yadav", summary: "SITREP — drones launched from across border", linked_entity_type: "intel", linked_entity_id: "INT_011" },
  { event_id: "EVT_017", theatre_id: "TH_JAL_01", event_type: "THREAT_CREATED", timestamp: "2026-02-25T07:18:00Z", actor: "EDGE Intel AI", summary: "Threat T_2323 created — hostile swarm element", linked_entity_type: "threat", linked_entity_id: "T_2323" },
  { event_id: "EVT_018", theatre_id: "TH_JAL_01", event_type: "THREAT_LOST", timestamp: "2026-02-25T07:45:00Z", actor: "System", summary: "Threat T_2323 track lost — terrain masking", linked_entity_type: "threat", linked_entity_id: "T_2323" },

  // T_2320 — eastern corridor
  { event_id: "EVT_019", theatre_id: "TH_JAL_01", event_type: "INTEL_CREATED", timestamp: "2026-02-25T07:38:00Z", actor: "System (RF Sensor E-12)", summary: "RF anomaly at 5.8 GHz — intermittent", linked_entity_type: "intel", linked_entity_id: "INT_R003" },
  { event_id: "EVT_020", theatre_id: "TH_JAL_01", event_type: "INTEL_CREATED", timestamp: "2026-02-25T07:42:00Z", actor: "Cpl. Priya Singh", summary: "SITREP — possible recon drone, eastern approach", linked_entity_type: "intel", linked_entity_id: "INT_002" },
  { event_id: "EVT_021", theatre_id: "TH_JAL_01", event_type: "THREAT_CREATED", timestamp: "2026-02-25T07:44:00Z", actor: "EDGE Intel AI", summary: "Threat T_2320 created — low confidence recon", linked_entity_type: "threat", linked_entity_id: "T_2320" },

  // Rejected intel
  { event_id: "EVT_022", theatre_id: "TH_JAL_01", event_type: "INTEL_CREATED", timestamp: "2026-02-25T08:10:00Z", actor: "System (Acoustic SW-3)", summary: "Acoustic signature — possible bird flock", linked_entity_type: "intel", linked_entity_id: "INT_005" },
  { event_id: "EVT_023", theatre_id: "TH_JAL_01", event_type: "INTEL_REJECTED", timestamp: "2026-02-25T08:12:00Z", actor: "EDGE Intel AI", summary: "Intel INT_005 rejected — low confidence", linked_entity_type: "intel", linked_entity_id: "INT_005" },

  // T_2319 — NW-7 corridor
  { event_id: "EVT_024", theatre_id: "TH_JAL_01", event_type: "INTEL_CREATED", timestamp: "2026-02-25T08:12:00Z", actor: "System (Radar NW-7)", summary: "Radar Track R-441 — contact bearing 225°", linked_entity_type: "intel", linked_entity_id: "INT_R001" },
  { event_id: "EVT_025", theatre_id: "TH_JAL_01", event_type: "INTEL_CREATED", timestamp: "2026-02-25T08:14:00Z", actor: "Sgt. Ravi Kumar", summary: "SITREP — unknown aerial object near NW-7", linked_entity_type: "intel", linked_entity_id: "INT_001" },
  { event_id: "EVT_026", theatre_id: "TH_JAL_01", event_type: "THREAT_CREATED", timestamp: "2026-02-25T08:16:00Z", actor: "EDGE Intel AI", summary: "Threat T_2319 created — SITREP + Radar correlated", linked_entity_type: "threat", linked_entity_id: "T_2319" },
  { event_id: "EVT_027", theatre_id: "TH_JAL_01", event_type: "MISSION_CREATED", timestamp: "2026-02-25T08:20:00Z", actor: "EDGE Strike AI", summary: "Mission M_1002 (Sindoor) for Threat T_2319", linked_entity_type: "mission", linked_entity_id: "M_1002" },

  // Rejected friendly
  { event_id: "EVT_028", theatre_id: "TH_JAL_01", event_type: "INTEL_CREATED", timestamp: "2026-02-25T08:45:00Z", actor: "System (RF Sensor N-3)", summary: "Weak 2.4 GHz — likely Wi-Fi leakage", linked_entity_type: "intel", linked_entity_id: "INT_008" },
  { event_id: "EVT_029", theatre_id: "TH_JAL_01", event_type: "INTEL_REJECTED", timestamp: "2026-02-25T08:46:00Z", actor: "EDGE Intel AI", summary: "Intel INT_008 rejected — friendly infrastructure", linked_entity_type: "intel", linked_entity_id: "INT_008" },

  // T_2321 — optical detection
  { event_id: "EVT_030", theatre_id: "TH_JAL_01", event_type: "INTEL_CREATED", timestamp: "2026-02-25T08:58:00Z", actor: "System (Optical E-5)", summary: "Fast rotary-wing UAV at 200m", linked_entity_type: "intel", linked_entity_id: "INT_009" },
  { event_id: "EVT_031", theatre_id: "TH_JAL_01", event_type: "THREAT_CREATED", timestamp: "2026-02-25T09:00:00Z", actor: "EDGE Intel AI", summary: "Threat T_2321 created — optical source", linked_entity_type: "threat", linked_entity_id: "T_2321" },

  // T_2324 — slow radar
  { event_id: "EVT_032", theatre_id: "TH_JAL_01", event_type: "INTEL_CREATED", timestamp: "2026-02-25T09:02:00Z", actor: "System (Radar SW-2)", summary: "Slow contact at 95m, no IFF", linked_entity_type: "intel", linked_entity_id: "INT_006" },
  { event_id: "EVT_033", theatre_id: "TH_JAL_01", event_type: "THREAT_CREATED", timestamp: "2026-02-25T09:05:00Z", actor: "EDGE Intel AI", summary: "Threat T_2324 — possible hobby drone", linked_entity_type: "threat", linked_entity_id: "T_2324" },

  // Standalone intel
  { event_id: "EVT_034", theatre_id: "TH_JAL_01", event_type: "INTEL_CREATED", timestamp: "2026-02-25T09:08:00Z", actor: "System (Acoustic NW-5)", summary: "Persistent rotor noise — azimuth 315°", linked_entity_type: "intel", linked_entity_id: "INT_010" },
  { event_id: "EVT_035", theatre_id: "TH_JAL_01", event_type: "INTEL_CREATED", timestamp: "2026-02-25T09:11:00Z", actor: "Pvt. Anil Deshmukh", summary: "SITREP — UAV near village Bhogpur", linked_entity_type: "intel", linked_entity_id: "INT_007" },

  // T_2322 — critical hostile
  { event_id: "EVT_036", theatre_id: "TH_JAL_01", event_type: "INTEL_CREATED", timestamp: "2026-02-25T09:22:00Z", actor: "System (Radar SE-4)", summary: "Fast contact at 180m — fixed-wing RCS", linked_entity_type: "intel", linked_entity_id: "INT_012" },
  { event_id: "EVT_037", theatre_id: "TH_JAL_01", event_type: "THREAT_CREATED", timestamp: "2026-02-25T09:24:00Z", actor: "EDGE Intel AI", summary: "Threat T_2322 — hostile, heading to protected zone", linked_entity_type: "threat", linked_entity_id: "T_2322" },
  { event_id: "EVT_038", theatre_id: "TH_JAL_01", event_type: "THREAT_CLASSIFIED", timestamp: "2026-02-25T09:29:00Z", actor: "EDGE Intel AI", summary: "T_2322 elevated to HIGH_CONFIDENCE_THREAT", linked_entity_type: "threat", linked_entity_id: "T_2322" },

  // T_2325 — commercial surveillance
  { event_id: "EVT_039", theatre_id: "TH_JAL_01", event_type: "INTEL_CREATED", timestamp: "2026-02-25T09:30:00Z", actor: "System (RF Sensor W-8)", summary: "5.2 GHz video downlink intercepted", linked_entity_type: "intel", linked_entity_id: "INT_013" },
  { event_id: "EVT_040", theatre_id: "TH_JAL_01", event_type: "THREAT_CREATED", timestamp: "2026-02-25T09:32:00Z", actor: "EDGE Intel AI", summary: "Threat T_2325 — commercial drone with video", linked_entity_type: "threat", linked_entity_id: "T_2325" },
  { event_id: "EVT_041", theatre_id: "TH_JAL_01", event_type: "THREAT_CLASSIFIED", timestamp: "2026-02-25T09:35:00Z", actor: "EDGE Intel AI", summary: "T_2325 classified — near restricted boundary", linked_entity_type: "threat", linked_entity_id: "T_2325" },

  // Swarm events — T_2318
  { event_id: "EVT_042", theatre_id: "TH_JAL_01", event_type: "SWARM_DETECTED", timestamp: "2026-02-25T06:30:00Z", actor: "EDGE Intel AI", summary: "Swarm formation detected — 6 coordinated tracks at northern boundary", linked_entity_type: "threat", linked_entity_id: "T_2318" },
  { event_id: "EVT_043", theatre_id: "TH_JAL_01", event_type: "SWARM_NEUTRALISED", timestamp: "2026-02-25T06:58:00Z", actor: "System", summary: "Swarm T_2318 fully neutralised — 6/6 UAVs down", linked_entity_type: "threat", linked_entity_id: "T_2318" },

  // Comms session events — Mission Bhairav
  { event_id: "EVT_044", theatre_id: "TH_JAL_01", event_type: "COMMS_SESSION_STARTED", timestamp: "2026-02-25T06:42:00Z", actor: "Col. Arjun Mehta", summary: "Comms session started — Mission Bhairav strike coordination", linked_entity_type: "mission", linked_entity_id: "M_1001" },
  { event_id: "EVT_045", theatre_id: "TH_JAL_01", event_type: "COMMS_SESSION_ENDED", timestamp: "2026-02-25T07:06:00Z", actor: "System", summary: "Comms session ended — Mission Bhairav concluded", linked_entity_type: "mission", linked_entity_id: "M_1001" },

  // Comms session — Mission Sindoor
  { event_id: "EVT_046", theatre_id: "TH_JAL_01", event_type: "COMMS_SESSION_STARTED", timestamp: "2026-02-25T08:22:00Z", actor: "Maj. Deepak Sharma", summary: "Comms session started — Mission Sindoor field coordination", linked_entity_type: "mission", linked_entity_id: "M_1002" },
  { event_id: "EVT_047", theatre_id: "TH_JAL_01", event_type: "COMMS_SESSION_ENDED", timestamp: "2026-02-25T08:55:00Z", actor: "System", summary: "Comms session ended — Mission Sindoor", linked_entity_type: "mission", linked_entity_id: "M_1002" },

  // T_2322 — Mission Agni engagement
  { event_id: "EVT_048", theatre_id: "TH_JAL_01", event_type: "MISSION_CREATED", timestamp: "2026-02-25T09:32:00Z", actor: "EDGE Strike AI", summary: "Mission M_1006 (Agni) created for Threat T_2322", linked_entity_type: "mission", linked_entity_id: "M_1006" },
  { event_id: "EVT_049", theatre_id: "TH_JAL_01", event_type: "MISSION_DISPATCHED", timestamp: "2026-02-25T09:36:00Z", actor: "Lt. Vikram Nair", summary: "Mission Agni dispatched — interceptor + dome engaged", linked_entity_type: "mission", linked_entity_id: "M_1006" },
  { event_id: "EVT_050", theatre_id: "TH_JAL_01", event_type: "DRONE_ENGAGED", timestamp: "2026-02-25T09:40:00Z", actor: "CD_INT_07", summary: "Interceptor engaging T_2322 — kinetic approach at 180m AGL", linked_entity_type: "mission", linked_entity_id: "M_1006" },

  // T_2320 — Mission Trishul dispatch
  { event_id: "EVT_051", theatre_id: "TH_JAL_01", event_type: "MISSION_CREATED", timestamp: "2026-02-25T08:15:00Z", actor: "EDGE Strike AI", summary: "Mission M_1003 (Trishul) created for Threat T_2320", linked_entity_type: "mission", linked_entity_id: "M_1003" },
  { event_id: "EVT_052", theatre_id: "TH_JAL_01", event_type: "MISSION_DISPATCHED", timestamp: "2026-02-25T08:20:00Z", actor: "Cpl. Priya Singh", summary: "Mission Trishul dispatched — jammer moving to position", linked_entity_type: "mission", linked_entity_id: "M_1003" },

  // T_2323 — Mission Indra (aborted)
  { event_id: "EVT_053", theatre_id: "TH_JAL_01", event_type: "MISSION_CREATED", timestamp: "2026-02-25T07:28:00Z", actor: "EDGE Strike AI", summary: "Mission M_1007 (Indra) created for swarm element T_2323", linked_entity_type: "mission", linked_entity_id: "M_1007" },
  { event_id: "EVT_054", theatre_id: "TH_JAL_01", event_type: "MISSION_DISPATCHED", timestamp: "2026-02-25T07:32:00Z", actor: "Sgt. Ravi Kumar", summary: "Mission Indra dispatched — interceptor pursuing T_2323", linked_entity_type: "mission", linked_entity_id: "M_1007" },
  { event_id: "EVT_055", theatre_id: "TH_JAL_01", event_type: "THREAT_LOST", timestamp: "2026-02-25T07:45:00Z", actor: "System", summary: "T_2323 track lost — terrain masking. Mission Indra auto-aborted.", linked_entity_type: "threat", linked_entity_id: "T_2323" },
];

export type ThreatClassification = "Unknown" | "Hostile" | "Friendly" | "Neutral";
export type MissionStatus =
  | "Detected"
  | "Evaluated"
  | "Declared"
  | "Ready for Approval"
  | "Approved"
  | "Active"
  | "Neutralized"
  | "Completed"
  | "Archived"
  | "Rejected"
  | "Escalated"
  | "Expired"
  | "Aborted"
  | "Escaped";
export type NotificationType = "Deviation" | "Incursion" | "Coverage Gap" | "Frequency Conflict" | "Outcome" | "Situation Report" | "Radar" | "RF" | "Intel Linked" | "Threat Updated" | "Mission Dispatched" | "Threat Classified" | "Mission Aborted";
export type AssetType = "Drone" | "Counter-Drone" | "Defender";
export type ReadinessStatus = "Inactive" | "Patrolling" | "Deploying" | "Deployed" | "Engaging";
export type AARStatus = "Draft" | "Finalized" | "Archived";
export type EngagementMode = "Manual" | "Assisted" | "Auto";
export type UserRole = "Command Planner" | "Command Authority" | "Field Observer" | "Counter-Drone Operator" | "Ops Officer" | "Intel Analyst";

export type DeviationStatus = "New" | "Acknowledged" | "In Progress" | "Resolved";
export type DeviationType = "Route" | "Altitude" | "Time Window" | "EM Constraint" | "Asset Behavior" | "Frequency Drift" | "Speed" | "Geofence Breach";

// ===== NEW: Intel AI Threat Lifecycle States =====
export type ThreatLifecycleState = "DETECTED" | "TRACKED" | "CLASSIFIED" | "HIGH_CONFIDENCE_THREAT" | "UNDER_ENGAGEMENT" | "DISRUPTED" | "NEUTRALIZED" | "ESCAPED" | "LOST" | "CLOSED";

// ===== NEW: Strike AI Mission States =====
export type StrikeMissionState = "PLANNED" | "QUEUED" | "DISPATCHED" | "ACTIVE" | "ABORTED" | "COMPLETED";

// ===== NEW: Intel Source Types =====
export type IntelSourceType = "RADAR" | "SITUATION_REPORT" | "RF" | "OPTICAL" | "ACOUSTIC";

// ===== NEW: Correlation Status =====
export type CorrelationStatus = "AWAITING_CORRELATION" | "ATTACHED_TO_THREAT" | "REJECTED_LOW_CONFIDENCE";

/* ── Observation (OBS_###) ── */
export interface Observation {
  id: string;
  source_type: "RADAR" | "RF" | "OPTICAL" | "ACOUSTIC" | "SITREP";
  timestamp: string;
  location: { lat: number; lng: number; alt: number };
  note: string;
  confidence?: number;
  state: "CREATED" | "SPAM" | "PROMOTED";
  promoted_to_trace_id?: string;
}

/* ── Trace (TRC_###) ── */
export interface Trace {
  id: string;
  derived_from_obs: string[];
  state: "CREATED" | "TRACKING" | "MODIFIED" | "DROPPED" | "PROMOTED";
  last_update: string;
  promoted_to_intel_id?: string;
  drop_reason?: string;
  path_points?: { lat: number; lng: number }[];
}

/* ── Operational Task (TSK_###) ── */
export interface OperationalTask {
  id: string;
  linked_mission_id: string;
  state: "DISPATCHED" | "PENDING_ACCEPTANCE" | "ACCEPTED" | "IN_PROGRESS" | "COMPLETED" | "INTERRUPTED" | "EXPIRED";
  assignee: string;
  assignee_id?: string;
  note?: string;
  timer_remaining_sec?: number;
  outcome?: "SUCCESS" | "FAILURE" | null;
  reason?: string;
}

export interface Deviation {
  id: string;
  missionId: string;
  missionName: string;
  type: DeviationType;
  severity: "Critical" | "High" | "Medium" | "Low";
  status: DeviationStatus;
  detectedTime: string;
  lastUpdated: string;
  expected: string;
  actual: string;
  confidence: number;
  impactedAssets: string[];
  impactedConstraints: string[];
  owner: string | null;
  acknowledgedBy: string | null;
  acknowledgedAt: string | null;
  acknowledgeNote: string | null;
  resolvedAt: string | null;
  auditTrail: { timestamp: string; actor: string; action: string; note: string }[];
}

// ===== Intel Object (formerly SITREPMarker) =====
export interface IntelObject {
  id: string;
  intel_id: string;
  source_type: IntelSourceType;
  observation_timestamp: string;
  location_coordinates: { lat: number; lng: number; alt: number };
  heading: number | null;
  speed: number | null;
  source_confidence: number;
  attached_media: { images: number; video: number; audio: number };
  correlation_status: CorrelationStatus;
  linked_threat_id: string | null;
  // Legacy fields for UI compatibility
  classification: ThreatClassification;
  sourceOperator: string;
  description: string;
  mediaAvailable: boolean;
}

// ===== Threat Object (updated with Intel AI fields) =====
export interface Threat {
  id: string;
  threat_id: string;
  intelId: string; // replaces sitrepId
  classification: ThreatClassification;
  confidence_score: number; // 0-1
  severity_score: number;
  riskScore: number; // legacy 0-100 for UI compatibility
  priorityTier: "Critical" | "High" | "Medium" | "Low";
  current_position: { lat: number; lng: number; alt: number };
  trajectory: {
    history: { lat: number; lng: number; alt: number; timestamp: string }[];
    predicted: { lat: number; lng: number; alt: number; timestamp: string }[];
  };
  covariance_envelope: {
    semi_major: number;
    semi_minor: number;
    orientation: number;
  };
  associated_intel_ids: string[];
  lifecycle_state: ThreatLifecycleState;
  state_history: { state: ThreatLifecycleState; timestamp: string; note?: string }[];
  // Intel AI processing fields
  sentinel_processing: {
    confidence_factors: { factor: string; weight: number; contribution: string }[];
    severity_drivers: {
      intent: number;
      capability: number;
      proximity: number;
      protected_zone_risk: number;
      trajectory_risk: number;
    };
    association_trace: {
      latest_result: string;
      association_score: number;
      contributors: { name: string; value: number }[];
    };
  };
  // Swarm fields
  isSwarm: boolean;
  swarmMembers?: string[];
  swarmCount?: number;
  // Legacy fields for UI compatibility
  location: { lat: number; lng: number; alt: number };
  speed: number;
  heading: number;
  firstDetected: string;
  lastUpdated: string;
  status: "Tracking" | "UNDER_ENGAGEMENT" | "DISRUPTED" | "NEUTRALIZED" | "ESCAPED" | "Neutralized" | "Lost";
}

// ===== AI Suggestion (Strike AI) - Updated =====
export interface AISuggestion {
  id: string;
  threatId: string;
  trigger_score: number; // mission-trigger score
  riskScore: number;
  priorityTier: "Critical" | "High" | "Medium" | "Low";
  recommendedAssets: string[];
  expected_neutralization_probability: number; // 0-1
  projectedNeutralizationTime: string;
  response_time_estimate: string;
  collateral_risk: "Low" | "Medium" | "High";
  rationale_summary: string;
  abortable_until: string;
  dispatch_mode: "AUTO_DISPATCH_ELIGIBLE" | "REQUIRES_REVIEW";
  confidence: number; // legacy
  proposedConstraints: {
    timeWindow: string;
    altitudeBand: string;
    frequency: string;
    emSector: string;
  };
  feasibility_summary: {
    range_check: "PASS" | "FAIL";
    altitude_check: "PASS" | "FAIL";
    mode_readiness: "PASS" | "FAIL";
    theatre_rules: "PASS" | "FAIL";
  };
  probability_model_inputs: {
    freq_match: number;
    exposure_potential: number;
    vulnerability: number;
    distance_penalty: number;
  };
  status: "Pending" | "Accepted" | "Modified" | "Rejected" | "Expired";
  timestamp: string;
}

// ===== Mission (updated with Strike AI fields) =====
export interface Mission {
  id: string;
  name: string;
  theatre_id: string; // Section 16.4
  mission_type: "Counter-UAS" | "Surveillance" | "Interdiction" | "Escort"; // Section 16.4
  threatId: string;
  linked_threat_id: string; // Strike AI field
  status: MissionStatus;
  strike_state: StrikeMissionState; // NEW: Strike AI state
  mission_priority: number; // Strike AI
  priorityTier: "Critical" | "High" | "Medium" | "Low";
  assignee: string;
  timeWindow: { start: string; end: string };
  launch_time: string | null; // Strike AI
  start_time: string | null; // Strike AI
  end_time: string | null; // Strike AI
  altitudeBand: { min: number; max: number };
  engagement_area: { lat: number; lng: number }[];
  engagement_parameters: Record<string, any>;
  expected_neutralization_probability: number; // Strike AI
  abortable_until: string; // Strike AI
  rationale_summary: string; // Strike AI
  engagementMode: EngagementMode;
  frequencyAllocation: string;
  lastUpdated: string;
  assignedAssets: string[];
  assigned_asset_ids: string[]; // Strike AI
  geofence: { lat: number; lng: number }[];
  kinematicConstraints: {
    heading: string;
    speedRange: string;
    accelerationLimits: string;
    turnRate: string;
  };
  emConstraints: {
    frequencyAllocation: string;
    bandwidthCap: string;
    azimuthSector: string;
    elevationBand: string;
  };
  roe: string;
  timeline: { state: string; timestamp: string; actor: string; notes?: string }[];
  validationStatus: "Pending" | "Valid" | "Conflicts";
  conflicts: string[];
  // PRD CC-M-01 fields
  prdMissionType: "CUAS" | "DRONE" | "SWARM_RESPONSE";
  prdStartTime: string;
  prdElapsedTime: string;
  operatorCount: number;
  outcome: "Neutralised" | "Escaped" | "Aborted" | null;
  execution_steps?: TaskStep[];
}

export interface TaskStep {
  step_id: string;
  label: string;
  type: "DETECT" | "TRACK" | "ENGAGE" | "NEUTRALIZE" | "WITHDRAW" | "REPORT";
  status: "NOT_STARTED" | "IN_PROGRESS" | "DONE" | "FAILED" | "SKIPPED";
  assigned_operator?: string;
  started_at?: string;
  completed_at?: string;
}

export interface Asset {
  id: string;
  systemId: string;
  type: AssetType;
  name: string;
  readiness: ReadinessStatus;
  position: { lat: number; lng: number } | null;
  frequencyBand: string;
  coverageRadius: number;
  azimuthSector: string;
  elevationBand: string;
  altitudeRange: string;
  power: string;
  engagementMode: EngagementMode;
  responseTime: string;
  energy: string;
  lockState: string;
  antennaLobeGeometryId: string;
  deploymentMode: string;
  // === Reference Catalogue fields (Section 17) ===
  manufacturer?: string;
  weight?: string;
  maxSpeed?: string;
  cruiseSpeed?: string;
  endurance?: string;
  radarCrossSection?: string;
  materialProfile?: string;
  communicationFrequency?: string;
  emVulnerabilityCoeff?: number;
  interceptMethod?: string;
  antennaType?: string;
  supportedFrequencies?: string;
  beamDivergence?: string;
  fireRate?: string;
  radarIntegrated?: boolean;
  opticalTracking?: boolean;
  assetClass?: string;
  // === PRD CC-CAT-01 fields ===
  model?: string;
  system?: string;
  deployment?: string;
  range?: number;
  peakPower?: number;
  assignedOperator?: string;
  engagementModes?: string;
  swarmCapable?: boolean;
  atmosAiFlag?: string;
  // === C-UAS Catalogue spreadsheet fields (Identity / Physical / Sensors / Engagement) ===
  /** Sensors fitted (e.g. "Radar, EO/IR") */
  sensors?: string;
  /** C2 / data-link description (e.g. "Multi-Band Networked, Encrypted C2") */
  c2Link?: string;
  /** Physical dimensions in mm */
  dimensions?: string;
  /** Airframe / chassis material */
  material?: string;
  /** Primary power source description */
  powerSource?: string;
  /** RF/DEW/Kinetic wave-type identifier (e.g. RF_COMPOSITE, DEW_BEAM, N/A) */
  waveType?: string;
  /** Antenna / beam geometry (Hemisphere, Cone, Beam, Sector) */
  antennaGeometry?: string;
  /** Energy distribution pattern (Layered, Centerline) */
  distribution?: string;
  /** Scan/hold behaviour (Static, Pulse, Sweep, Hold) */
  behavior?: string;
  /** Horizontal coverage arc in degrees (e.g. "360" or "N/A") */
  coverageAz?: string;
  /** Vertical coverage arc in degrees (e.g. "90" or "N/A") */
  coverageEl?: string;
  /** Engagement method (Jamming, DEW, Kinetic, Physical) */
  engagementMethod?: string;
  /** Number of units / rounds in inventory */
  quantity?: number;
}

export interface Notification {
  id: string;
  type: NotificationType;
  /** Top-level bucket: an actionable Task or an informational Warning. */
  category?: "Task" | "Warning";
  severity: "Critical" | "High" | "Medium" | "Low";
  title: string;
  description: string;
  timestamp: string;
  relatedThreatId?: string;
  relatedMissionId?: string;
  acknowledged: boolean;
  acknowledgedBy?: string;
  requiresAck: boolean;
  /** Display-only mission reference label (e.g. "DNR 2397") */
  missionIdLabel?: string;
  /** Location / command context string */
  location?: string;
  /** Planned mission start time (ISO) */
  plannedStart?: string;
  /** Planned mission end time (ISO) */
  plannedEnd?: string;
}

// ===== AAR (Mission Report) - Updated with Strike/Sentinel learning signals =====
export interface AAR {
  id: string;
  missionId: string;
  missionName: string;
  threatId: string;
  status: AARStatus;
  finalizedBy: string;
  date: string;
  engagementSummary: {
    detectionTime: string;
    approvalTime: string;
    activationTime: string;
    neutralizationTime: string;
    totalDuration: string;
  };
  assetUtilization: {
    assetId: string;
    energyConsumed: string;
    frequencyOccupancy: string;
    lobeActivationDuration: string;
  }[];
  performanceMetrics: {
    detectionToDecision: string;
    decisionToActivation: string;
    timeToNeutralize: string;
    successRate: string;
    deviations: number;
  };
  // NEW: Predicted vs Actual section
  predicted_vs_actual: {
    expected_neutralization_probability: number;
    actual_outcome_state: "ENGAGED" | "DISRUPTED" | "NEUTRALIZED";
    time_to_neutralize_predicted: string;
    time_to_neutralize_actual: string;
  };
  // NEW: Learning Signals
  learning_signals: {
    strike_accuracy: string; // predicted success vs actual
    sentinel_accuracy: string; // classification confidence vs final validation
    operator_feedback: {
      false_positive_flag: boolean;
      false_negative_flag: boolean;
      feedback_text: string;
    };
  };
  aiEvaluation: {
    recommendationAccuracy: string;
    alternateConfig: string;
    modelAnnotation: string;
  };
  commandRemarks: string;
}

export interface AuditEvent {
  id: string;
  timestamp: string;
  userId: string;
  role: UserRole;
  action: string;
  entityType: "Threat" | "Mission" | "AAR" | "Asset" | "Notification";
  entityId: string;
  stateTransition: string;
  details: string;
}

export interface SimulatorScenario {
  id: string;
  name: string;
  description: string;
  threatCount: number;
  duration: string;
  difficulty: "Easy" | "Medium" | "Hard";
  lastRun?: string;
}

// ===== CURRENT USER =====
export const currentUser = {
  id: "USR_001",
  name: "Col. Arjun Mehta",
  role: "Command Planner" as UserRole,
  unit: "33 AD Bde, Western Command",
};

// ===== INTEL OBJECTS (formerly SITREP MARKERS) =====
export const intelObjects: IntelObject[] = [
  {
    id: "INT_001",
    intel_id: "INT_001",
    source_type: "SITUATION_REPORT",
    observation_timestamp: "2026-02-25T08:14:00Z",
    location_coordinates: { lat: 31.326, lng: 75.576, alt: 120 },
    heading: 225,
    speed: 45,
    source_confidence: 0.72,
    attached_media: { images: 3, video: 1, audio: 0 },
    correlation_status: "ATTACHED_TO_THREAT",
    linked_threat_id: "T_2319",
    // Legacy UI fields
    classification: "Unknown",
    sourceOperator: "Sgt. Ravi Kumar",
    description: "Unidentified aerial object detected near Jalandhar perimeter sector NW-7. Low altitude, erratic movement pattern.",
    mediaAvailable: true,
  },
  {
    id: "INT_002",
    intel_id: "INT_002",
    source_type: "SITUATION_REPORT",
    observation_timestamp: "2026-02-25T07:42:00Z",
    location_coordinates: { lat: 31.298, lng: 75.612, alt: 80 },
    heading: 180,
    speed: 30,
    source_confidence: 0.58,
    attached_media: { images: 0, video: 0, audio: 1 },
    correlation_status: "AWAITING_CORRELATION",
    linked_threat_id: "T_2320",
    // Legacy UI fields
    classification: "Unknown",
    sourceOperator: "Cpl. Priya Singh",
    description: "RF anomaly detected in eastern approach corridor. Possible reconnaissance drone.",
    mediaAvailable: false,
  },
  {
    id: "INT_003",
    intel_id: "INT_003",
    source_type: "SITUATION_REPORT",
    observation_timestamp: "2026-02-25T06:30:00Z",
    location_coordinates: { lat: 31.345, lng: 75.534, alt: 140 },
    heading: 195,
    speed: 60,
    source_confidence: 0.91,
    attached_media: { images: 5, video: 2, audio: 0 },
    correlation_status: "ATTACHED_TO_THREAT",
    linked_threat_id: "T_2318",
    // Legacy UI fields
    classification: "Hostile",
    sourceOperator: "Lt. Vikram Nair",
    description: "Confirmed hostile drone swarm detected at northern boundary. Multiple tracks correlating.",
    mediaAvailable: true,
  },
];

// Backward compatibility export
export const sitrepMarkers = intelObjects;

// ===== THREATS =====
export const threats: Threat[] = [
  {
    id: "T_2319",
    threat_id: "T_2319",
    intelId: "INT_001",
    classification: "Unknown",
    confidence_score: 0.78,
    severity_score: 78,
    riskScore: 78,
    priorityTier: "High",
    current_position: { lat: 31.326, lng: 75.576, alt: 120 },
    trajectory: {
      history: [
        { lat: 31.324, lng: 75.578, alt: 115, timestamp: "2026-02-25T08:14:00Z" },
        { lat: 31.325, lng: 75.577, alt: 118, timestamp: "2026-02-25T08:18:00Z" },
        { lat: 31.326, lng: 75.576, alt: 120, timestamp: "2026-02-25T08:22:00Z" },
      ],
      predicted: [
        { lat: 31.327, lng: 75.575, alt: 122, timestamp: "2026-02-25T08:26:00Z" },
        { lat: 31.328, lng: 75.574, alt: 125, timestamp: "2026-02-25T08:30:00Z" },
      ],
    },
    covariance_envelope: { semi_major: 45, semi_minor: 25, orientation: 225 },
    associated_intel_ids: ["INT_001"],
    lifecycle_state: "TRACKED",
    state_history: [
      { state: "DETECTED", timestamp: "2026-02-25T08:14:00Z", note: "Initial detection from Situation Report INT_001" },
      { state: "TRACKED", timestamp: "2026-02-25T08:16:00Z", note: "Correlation confirmed, tracking initiated" },
      { state: "CLASSIFIED", timestamp: "2026-02-25T08:20:00Z", note: "AI classification: Unknown, confidence 78%" },
    ],
    sentinel_processing: {
      confidence_factors: [
        { factor: "Multi-source correlation", weight: 0.35, contribution: "Radar + Situation Report + RF" },
        { factor: "Movement pattern consistency", weight: 0.25, contribution: "Erratic but persistent" },
        { factor: "Signature strength", weight: 0.40, contribution: "Clear RF signature" },
      ],
      severity_drivers: {
        intent: 0.65,
        capability: 0.70,
        proximity: 0.85,
        protected_zone_risk: 0.75,
        trajectory_risk: 0.80,
      },
      association_trace: {
        latest_result: "Intel INT_001 attached to Threat T_2319",
        association_score: 0.89,
        contributors: [
          { name: "D_space", value: 0.92 },
          { name: "D_velocity", value: 0.88 },
          { name: "D_temporal", value: 0.87 },
        ],
      },
    },
    // Swarm fields
    isSwarm: false,
    // Legacy UI fields
    location: { lat: 31.326, lng: 75.576, alt: 120 },
    speed: 45,
    heading: 225,
    firstDetected: "2026-02-25T08:14:00Z",
    lastUpdated: "2026-02-25T08:22:00Z",
    status: "Tracking",
  },
  {
    id: "T_2320",
    threat_id: "T_2320",
    intelId: "INT_002",
    classification: "Unknown",
    confidence_score: 0.55,
    severity_score: 55,
    riskScore: 55,
    priorityTier: "Medium",
    current_position: { lat: 31.298, lng: 75.612, alt: 80 },
    trajectory: {
      history: [
        { lat: 31.296, lng: 75.614, alt: 75, timestamp: "2026-02-25T07:42:00Z" },
        { lat: 31.297, lng: 75.613, alt: 78, timestamp: "2026-02-25T07:55:00Z" },
        { lat: 31.298, lng: 75.612, alt: 80, timestamp: "2026-02-25T08:10:00Z" },
      ],
      predicted: [
        { lat: 31.299, lng: 75.611, alt: 82, timestamp: "2026-02-25T08:25:00Z" },
      ],
    },
    covariance_envelope: { semi_major: 60, semi_minor: 35, orientation: 180 },
    associated_intel_ids: ["INT_002"],
    lifecycle_state: "CLASSIFIED",
    state_history: [
      { state: "DETECTED", timestamp: "2026-02-25T07:42:00Z", note: "Initial detection from Situation Report INT_002" },
      { state: "TRACKED", timestamp: "2026-02-25T07:55:00Z", note: "Track established with radar" },
      { state: "CLASSIFIED", timestamp: "2026-02-25T08:10:00Z", note: "AI classified as potential threat" },
    ],
    sentinel_processing: {
      confidence_factors: [
        { factor: "Single-source only", weight: 0.20, contribution: "RF signature only" },
        { factor: "Weak signal strength", weight: 0.35, contribution: "Intermittent RF contact" },
        { factor: "No visual confirmation", weight: 0.45, contribution: "Awaiting radar correlation" },
      ],
      severity_drivers: {
        intent: 0.45,
        capability: 0.50,
        proximity: 0.60,
        protected_zone_risk: 0.55,
        trajectory_risk: 0.58,
      },
      association_trace: {
        latest_result: "Intel INT_002 pending correlation",
        association_score: 0.58,
        contributors: [
          { name: "D_space", value: 0.65 },
          { name: "D_velocity", value: 0.52 },
          { name: "D_temporal", value: 0.57 },
        ],
      },
    },
    // Swarm fields
    isSwarm: false,
    // Legacy UI fields
    location: { lat: 31.298, lng: 75.612, alt: 80 },
    speed: 30,
    heading: 180,
    firstDetected: "2026-02-25T07:42:00Z",
    lastUpdated: "2026-02-25T08:10:00Z",
    status: "Tracking",
  },
  {
    id: "T_2318",
    threat_id: "T_2318",
    intelId: "INT_003",
    classification: "Hostile",
    confidence_score: 0.95,
    severity_score: 95,
    riskScore: 95,
    priorityTier: "Critical",
    current_position: { lat: 31.345, lng: 75.534, alt: 140 },
    trajectory: {
      history: [
        { lat: 31.344, lng: 75.536, alt: 135, timestamp: "2026-02-25T06:30:00Z" },
        { lat: 31.345, lng: 75.535, alt: 138, timestamp: "2026-02-25T06:45:00Z" },
        { lat: 31.345, lng: 75.534, alt: 140, timestamp: "2026-02-25T07:00:00Z" },
      ],
      predicted: [],
    },
    covariance_envelope: { semi_major: 30, semi_minor: 18, orientation: 195 },
    associated_intel_ids: ["INT_003"],
    lifecycle_state: "CLOSED",
    state_history: [
      { state: "DETECTED", timestamp: "2026-02-25T06:30:00Z", note: "Initial detection - hostile swarm" },
      { state: "TRACKED", timestamp: "2026-02-25T06:32:00Z", note: "Multiple tracks confirmed" },
      { state: "CLASSIFIED", timestamp: "2026-02-25T06:35:00Z", note: "AI classification: Hostile, confidence 95%" },
      { state: "HIGH_CONFIDENCE_THREAT", timestamp: "2026-02-25T06:38:00Z", note: "Escalated to high-confidence threat" },
      { state: "CLOSED", timestamp: "2026-02-25T07:05:00Z", note: "Threat neutralized via Mission Bhairav" },
    ],
    sentinel_processing: {
      confidence_factors: [
        { factor: "Multi-source correlation", weight: 0.40, contribution: "Radar + Visual + RF + Optical" },
        { factor: "Swarm behavior detected", weight: 0.35, contribution: "Coordinated movement pattern" },
        { factor: "IFF negative response", weight: 0.25, contribution: "Confirmed hostile classification" },
      ],
      severity_drivers: {
        intent: 0.95,
        capability: 0.92,
        proximity: 0.98,
        protected_zone_risk: 0.95,
        trajectory_risk: 0.90,
      },
      association_trace: {
        latest_result: "Intel INT_003 attached to Threat T_2318",
        association_score: 0.96,
        contributors: [
          { name: "D_space", value: 0.98 },
          { name: "D_velocity", value: 0.95 },
          { name: "D_temporal", value: 0.95 },
        ],
      },
    },
    // Swarm fields
    isSwarm: true,
    swarmCount: 6,
    swarmMembers: ["S_001", "S_002", "S_003", "S_004", "S_005", "S_006"],
    // Legacy UI fields
    location: { lat: 31.345, lng: 75.534, alt: 140 },
    speed: 60,
    heading: 195,
    firstDetected: "2026-02-25T06:30:00Z",
    lastUpdated: "2026-02-25T08:25:00Z",
    status: "Neutralized",
  },
  // ===== Additional threats across lifecycle states =====
  {
    id: "T_2321",
    threat_id: "T_2321",
    intelId: "INT_009",
    classification: "Unknown",
    confidence_score: 0.65,
    severity_score: 62,
    riskScore: 62,
    priorityTier: "Medium",
    current_position: { lat: 31.318, lng: 75.600, alt: 200 },
    trajectory: {
      history: [
        { lat: 31.320, lng: 75.598, alt: 195, timestamp: "2026-02-25T08:58:00Z" },
        { lat: 31.319, lng: 75.599, alt: 198, timestamp: "2026-02-25T09:02:00Z" },
        { lat: 31.318, lng: 75.600, alt: 200, timestamp: "2026-02-25T09:06:00Z" },
      ],
      predicted: [
        { lat: 31.317, lng: 75.601, alt: 202, timestamp: "2026-02-25T09:10:00Z" },
      ],
    },
    covariance_envelope: { semi_major: 55, semi_minor: 30, orientation: 240 },
    associated_intel_ids: ["INT_009"],
    lifecycle_state: "DETECTED",
    state_history: [
      { state: "DETECTED", timestamp: "2026-02-25T09:00:00Z", note: "Optical detection of fast rotary-wing UAV" },
    ],
    sentinel_processing: {
      confidence_factors: [
        { factor: "Single-source detection", weight: 0.50, contribution: "Optical only" },
        { factor: "Movement pattern", weight: 0.30, contribution: "High speed, direct approach" },
        { factor: "Signature clarity", weight: 0.20, contribution: "Clear thermal signature" },
      ],
      severity_drivers: { intent: 0.55, capability: 0.60, proximity: 0.70, protected_zone_risk: 0.55, trajectory_risk: 0.65 },
      association_trace: {
        latest_result: "Intel INT_009 attached to Threat T_2321",
        association_score: 0.72,
        contributors: [{ name: "D_space", value: 0.80 }, { name: "D_velocity", value: 0.65 }, { name: "D_temporal", value: 0.70 }],
      },
    },
    isSwarm: false,
    location: { lat: 31.318, lng: 75.600, alt: 200 },
    speed: 52, heading: 240,
    firstDetected: "2026-02-25T09:00:00Z",
    lastUpdated: "2026-02-25T09:06:00Z",
    status: "Tracking",
  },
  {
    id: "T_2322",
    threat_id: "T_2322",
    intelId: "INT_012",
    classification: "Hostile",
    confidence_score: 0.82,
    severity_score: 85,
    riskScore: 85,
    priorityTier: "Critical",
    current_position: { lat: 31.290, lng: 75.630, alt: 180 },
    trajectory: {
      history: [
        { lat: 31.294, lng: 75.626, alt: 175, timestamp: "2026-02-25T09:22:00Z" },
        { lat: 31.292, lng: 75.628, alt: 178, timestamp: "2026-02-25T09:26:00Z" },
        { lat: 31.290, lng: 75.630, alt: 180, timestamp: "2026-02-25T09:30:00Z" },
      ],
      predicted: [
        { lat: 31.288, lng: 75.632, alt: 182, timestamp: "2026-02-25T09:34:00Z" },
        { lat: 31.286, lng: 75.634, alt: 185, timestamp: "2026-02-25T09:38:00Z" },
      ],
    },
    covariance_envelope: { semi_major: 35, semi_minor: 20, orientation: 200 },
    associated_intel_ids: ["INT_012"],
    lifecycle_state: "HIGH_CONFIDENCE_THREAT",
    state_history: [
      { state: "DETECTED", timestamp: "2026-02-25T09:22:00Z", note: "Radar detection of fast fixed-wing UAV" },
      { state: "TRACKED", timestamp: "2026-02-25T09:24:00Z", note: "Track established, heading towards protected zone" },
      { state: "CLASSIFIED", timestamp: "2026-02-25T09:27:00Z", note: "AI classification: likely hostile payload carrier" },
      { state: "HIGH_CONFIDENCE_THREAT", timestamp: "2026-02-25T09:29:00Z", note: "Multi-factor analysis confirms hostile intent" },
    ],
    sentinel_processing: {
      confidence_factors: [
        { factor: "Multi-source correlation", weight: 0.40, contribution: "Radar + RF intercept" },
        { factor: "Trajectory analysis", weight: 0.35, contribution: "Direct path to protected zone" },
        { factor: "RCS profile match", weight: 0.25, contribution: "Matches known hostile UAV profile" },
      ],
      severity_drivers: { intent: 0.90, capability: 0.85, proximity: 0.80, protected_zone_risk: 0.90, trajectory_risk: 0.88 },
      association_trace: {
        latest_result: "Intel INT_012 attached to Threat T_2322",
        association_score: 0.91,
        contributors: [{ name: "D_space", value: 0.93 }, { name: "D_velocity", value: 0.90 }, { name: "D_temporal", value: 0.89 }],
      },
    },
    isSwarm: false,
    location: { lat: 31.290, lng: 75.630, alt: 180 },
    speed: 65, heading: 200,
    firstDetected: "2026-02-25T09:22:00Z",
    lastUpdated: "2026-02-25T09:30:00Z",
    status: "UNDER_ENGAGEMENT",
  },
  {
    id: "T_2323",
    threat_id: "T_2323",
    intelId: "INT_011",
    classification: "Hostile",
    confidence_score: 0.76,
    severity_score: 72,
    riskScore: 72,
    priorityTier: "High",
    current_position: { lat: 31.352, lng: 75.528, alt: 90 },
    trajectory: {
      history: [
        { lat: 31.358, lng: 75.522, alt: 80, timestamp: "2026-02-25T07:20:00Z" },
        { lat: 31.355, lng: 75.525, alt: 85, timestamp: "2026-02-25T07:30:00Z" },
        { lat: 31.352, lng: 75.528, alt: 90, timestamp: "2026-02-25T07:40:00Z" },
      ],
      predicted: [],
    },
    covariance_envelope: { semi_major: 60, semi_minor: 40, orientation: 150 },
    associated_intel_ids: ["INT_011"],
    lifecycle_state: "LOST",
    state_history: [
      { state: "DETECTED", timestamp: "2026-02-25T07:18:00Z", note: "SITREP from ground observer" },
      { state: "TRACKED", timestamp: "2026-02-25T07:22:00Z", note: "Radar acquired cluster of small UAVs" },
      { state: "CLASSIFIED", timestamp: "2026-02-25T07:30:00Z", note: "Classified as hostile swarm element" },
      { state: "LOST", timestamp: "2026-02-25T07:45:00Z", note: "Track lost — possible terrain masking" },
    ],
    sentinel_processing: {
      confidence_factors: [
        { factor: "Ground observer + radar", weight: 0.45, contribution: "Dual-source confirmation" },
        { factor: "Movement consistency", weight: 0.30, contribution: "Consistent with swarm behaviour" },
        { factor: "Signal persistence", weight: 0.25, contribution: "Intermittent — lost at 07:45" },
      ],
      severity_drivers: { intent: 0.80, capability: 0.70, proximity: 0.60, protected_zone_risk: 0.65, trajectory_risk: 0.55 },
      association_trace: {
        latest_result: "Intel INT_011 attached to Threat T_2323",
        association_score: 0.78,
        contributors: [{ name: "D_space", value: 0.82 }, { name: "D_velocity", value: 0.75 }, { name: "D_temporal", value: 0.78 }],
      },
    },
    isSwarm: true,
    swarmCount: 3,
    swarmMembers: ["S_010", "S_011", "S_012"],
    location: { lat: 31.352, lng: 75.528, alt: 90 },
    speed: 40, heading: 150,
    firstDetected: "2026-02-25T07:18:00Z",
    lastUpdated: "2026-02-25T07:45:00Z",
    status: "Lost",
  },
  {
    id: "T_2324",
    threat_id: "T_2324",
    intelId: "INT_006",
    classification: "Unknown",
    confidence_score: 0.58,
    severity_score: 45,
    riskScore: 45,
    priorityTier: "Low",
    current_position: { lat: 31.312, lng: 75.552, alt: 95 },
    trajectory: {
      history: [
        { lat: 31.314, lng: 75.554, alt: 92, timestamp: "2026-02-25T09:02:00Z" },
        { lat: 31.313, lng: 75.553, alt: 94, timestamp: "2026-02-25T09:06:00Z" },
        { lat: 31.312, lng: 75.552, alt: 95, timestamp: "2026-02-25T09:10:00Z" },
      ],
      predicted: [
        { lat: 31.311, lng: 75.551, alt: 96, timestamp: "2026-02-25T09:14:00Z" },
      ],
    },
    covariance_envelope: { semi_major: 70, semi_minor: 45, orientation: 170 },
    associated_intel_ids: ["INT_006"],
    lifecycle_state: "TRACKED",
    state_history: [
      { state: "DETECTED", timestamp: "2026-02-25T09:02:00Z", note: "Radar detection, no IFF" },
      { state: "TRACKED", timestamp: "2026-02-25T09:05:00Z", note: "Stable track, low speed" },
    ],
    sentinel_processing: {
      confidence_factors: [
        { factor: "Single radar source", weight: 0.55, contribution: "Radar SW-2 only" },
        { factor: "Movement pattern", weight: 0.25, contribution: "Slow, steady, non-evasive" },
        { factor: "RCS profile", weight: 0.20, contribution: "Small — possible hobby drone" },
      ],
      severity_drivers: { intent: 0.30, capability: 0.40, proximity: 0.50, protected_zone_risk: 0.35, trajectory_risk: 0.40 },
      association_trace: {
        latest_result: "Intel INT_006 attached to Threat T_2324",
        association_score: 0.65,
        contributors: [{ name: "D_space", value: 0.70 }, { name: "D_velocity", value: 0.60 }, { name: "D_temporal", value: 0.65 }],
      },
    },
    isSwarm: false,
    location: { lat: 31.312, lng: 75.552, alt: 95 },
    speed: 38, heading: 170,
    firstDetected: "2026-02-25T09:02:00Z",
    lastUpdated: "2026-02-25T09:10:00Z",
    status: "Tracking",
  },
  {
    id: "T_2325",
    threat_id: "T_2325",
    intelId: "INT_013",
    classification: "Unknown",
    confidence_score: 0.60,
    severity_score: 50,
    riskScore: 50,
    priorityTier: "Medium",
    current_position: { lat: 31.308, lng: 75.570, alt: 110 },
    trajectory: {
      history: [
        { lat: 31.310, lng: 75.568, alt: 108, timestamp: "2026-02-25T09:30:00Z" },
        { lat: 31.309, lng: 75.569, alt: 109, timestamp: "2026-02-25T09:33:00Z" },
        { lat: 31.308, lng: 75.570, alt: 110, timestamp: "2026-02-25T09:36:00Z" },
      ],
      predicted: [
        { lat: 31.307, lng: 75.571, alt: 111, timestamp: "2026-02-25T09:39:00Z" },
      ],
    },
    covariance_envelope: { semi_major: 50, semi_minor: 30, orientation: 190 },
    associated_intel_ids: ["INT_013"],
    lifecycle_state: "CLASSIFIED",
    state_history: [
      { state: "DETECTED", timestamp: "2026-02-25T09:30:00Z", note: "RF intercept — video downlink" },
      { state: "TRACKED", timestamp: "2026-02-25T09:32:00Z", note: "Track acquired" },
      { state: "CLASSIFIED", timestamp: "2026-02-25T09:35:00Z", note: "Commercial drone with video capability" },
    ],
    sentinel_processing: {
      confidence_factors: [
        { factor: "RF signature analysis", weight: 0.50, contribution: "Known commercial downlink frequency" },
        { factor: "Flight pattern", weight: 0.30, contribution: "Loiter pattern — surveillance" },
        { factor: "Proximity", weight: 0.20, contribution: "Near restricted zone boundary" },
      ],
      severity_drivers: { intent: 0.50, capability: 0.45, proximity: 0.60, protected_zone_risk: 0.55, trajectory_risk: 0.45 },
      association_trace: {
        latest_result: "Intel INT_013 attached to Threat T_2325",
        association_score: 0.68,
        contributors: [{ name: "D_space", value: 0.72 }, { name: "D_velocity", value: 0.65 }, { name: "D_temporal", value: 0.68 }],
      },
    },
    isSwarm: false,
    location: { lat: 31.308, lng: 75.570, alt: 110 },
    speed: 35, heading: 190,
    firstDetected: "2026-02-25T09:30:00Z",
    lastUpdated: "2026-02-25T09:36:00Z",
    status: "Tracking",
  },
];

// ===== AI SUGGESTIONS (Strike AI) =====
export const aiSuggestions: AISuggestion[] = [
  {
    id: "AISUG_9",
    threatId: "T_2319",
    trigger_score: 0.82,
    riskScore: 78,
    priorityTier: "High",
    recommendedAssets: ["CD_JAMMER_02", "CD_INT_07"],
    expected_neutralization_probability: 0.84,
    projectedNeutralizationTime: "4m 30s",
    response_time_estimate: "Setup 2m + Travel 2m 30s",
    collateral_risk: "Low",
    rationale_summary: "Threat T_2319 exhibits high-confidence hostile intent with proximity risk to protected zone NW-7. Dual-asset engagement recommended for optimal coverage.",
    abortable_until: "2026-02-25T08:35:00Z",
    dispatch_mode: "REQUIRES_REVIEW",
    confidence: 84,
    proposedConstraints: {
      timeWindow: "08:30–09:00 IST",
      altitudeBand: "0–150m AGL",
      frequency: "2.4 GHz Block A",
      emSector: "Az 200°–260°, El 5°–45°",
    },
    feasibility_summary: {
      range_check: "PASS",
      altitude_check: "PASS",
      mode_readiness: "PASS",
      theatre_rules: "PASS",
    },
    probability_model_inputs: {
      freq_match: 0.88,
      exposure_potential: 0.82,
      vulnerability: 0.85,
      distance_penalty: 0.12,
    },
    status: "Pending",
    timestamp: "2026-02-25T08:20:00Z",
  },
  {
    id: "AISUG_10",
    threatId: "T_2320",
    trigger_score: 0.65,
    riskScore: 55,
    priorityTier: "Medium",
    recommendedAssets: ["CD_JAMMER_01"],
    expected_neutralization_probability: 0.71,
    projectedNeutralizationTime: "6m 15s",
    response_time_estimate: "Setup 3m + Travel 3m 15s",
    collateral_risk: "Low",
    rationale_summary: "Low-medium confidence threat with RF signature. Single-asset jamming recommended pending radar confirmation.",
    abortable_until: "2026-02-25T08:50:00Z",
    dispatch_mode: "REQUIRES_REVIEW",
    confidence: 71,
    proposedConstraints: {
      timeWindow: "08:45–09:15 IST",
      altitudeBand: "0–100m AGL",
      frequency: "5.8 GHz Block B",
      emSector: "Az 160°–220°, El 0°–30°",
    },
    feasibility_summary: {
      range_check: "PASS",
      altitude_check: "PASS",
      mode_readiness: "PASS",
      theatre_rules: "PASS",
    },
    probability_model_inputs: {
      freq_match: 0.75,
      exposure_potential: 0.68,
      vulnerability: 0.72,
      distance_penalty: 0.25,
    },
    status: "Pending",
    timestamp: "2026-02-25T08:18:00Z",
  },
  {
    id: "AISUG_8",
    threatId: "T_2318",
    trigger_score: 0.98,
    riskScore: 95,
    priorityTier: "Critical",
    recommendedAssets: ["CD_INT_07", "CD_JAMMER_03", "CD_INT_08"],
    expected_neutralization_probability: 0.92,
    projectedNeutralizationTime: "3m 00s",
    response_time_estimate: "Setup 1m + Travel 2m",
    collateral_risk: "Medium",
    rationale_summary: "High-confidence hostile swarm detected at northern boundary with critical proximity risk. Multi-asset coordinated engagement required for swarm disruption.",
    abortable_until: "2026-02-25T06:42:00Z",
    dispatch_mode: "AUTO_DISPATCH_ELIGIBLE",
    confidence: 92,
    proposedConstraints: {
      timeWindow: "06:40–07:10 IST",
      altitudeBand: "0–200m AGL",
      frequency: "2.4 GHz Block A + 5.8 GHz Block B",
      emSector: "Az 180°–280°, El 0°–60°",
    },
    feasibility_summary: {
      range_check: "PASS",
      altitude_check: "PASS",
      mode_readiness: "PASS",
      theatre_rules: "PASS",
    },
    probability_model_inputs: {
      freq_match: 0.95,
      exposure_potential: 0.92,
      vulnerability: 0.90,
      distance_penalty: 0.08,
    },
    status: "Accepted",
    timestamp: "2026-02-25T06:35:00Z",
  },
  {
    id: "AISUG_11",
    threatId: "T_2322",
    trigger_score: 0.95,
    riskScore: 85,
    priorityTier: "Critical",
    recommendedAssets: ["CD_INT_07", "CD_DOME_03"],
    expected_neutralization_probability: 0.88,
    projectedNeutralizationTime: "3m 45s",
    response_time_estimate: "Setup 1m + Travel 2m 45s",
    collateral_risk: "Medium",
    rationale_summary: "Critical hostile UAV on direct trajectory to HQ protected zone. Interceptor + dome defense for layered engagement.",
    abortable_until: "2026-02-25T09:45:00Z",
    dispatch_mode: "AUTO_DISPATCH_ELIGIBLE",
    confidence: 88,
    proposedConstraints: { timeWindow: "09:35–10:00 IST", altitudeBand: "0–200m AGL", frequency: "2.4 GHz Block A", emSector: "Az 180°–240°, El 0°–60°" },
    feasibility_summary: { range_check: "PASS", altitude_check: "PASS", mode_readiness: "PASS", theatre_rules: "PASS" },
    probability_model_inputs: { freq_match: 0.90, exposure_potential: 0.88, vulnerability: 0.86, distance_penalty: 0.10 },
    status: "Accepted",
    timestamp: "2026-02-25T09:30:00Z",
  },
  {
    id: "AISUG_12",
    threatId: "T_2325",
    trigger_score: 0.58,
    riskScore: 50,
    priorityTier: "Medium",
    recommendedAssets: ["CD_JAMMER_01"],
    expected_neutralization_probability: 0.65,
    projectedNeutralizationTime: "8m 00s",
    response_time_estimate: "Setup 3m + Travel 5m",
    collateral_risk: "Low",
    rationale_summary: "Commercial surveillance drone near restricted boundary. RF jamming recommended to force landing. Low collateral risk given open terrain.",
    abortable_until: "2026-02-25T09:50:00Z",
    dispatch_mode: "REQUIRES_REVIEW",
    confidence: 65,
    proposedConstraints: { timeWindow: "09:40–10:00 IST", altitudeBand: "0–150m AGL", frequency: "5.8 GHz Block B", emSector: "Az 170°–220°, El 0°–30°" },
    feasibility_summary: { range_check: "PASS", altitude_check: "PASS", mode_readiness: "PASS", theatre_rules: "FAIL" },
    probability_model_inputs: { freq_match: 0.70, exposure_potential: 0.62, vulnerability: 0.68, distance_penalty: 0.30 },
    status: "Pending",
    timestamp: "2026-02-25T09:36:00Z",
  },
  {
    id: "AISUG_13",
    threatId: "T_2323",
    trigger_score: 0.78,
    riskScore: 72,
    priorityTier: "High",
    recommendedAssets: ["CD_INT_08"],
    expected_neutralization_probability: 0.75,
    projectedNeutralizationTime: "5m 30s",
    response_time_estimate: "Setup 2m + Travel 3m 30s",
    collateral_risk: "Low",
    rationale_summary: "Hostile swarm element detected. Interceptor pursuit recommended before terrain masking prevents engagement.",
    abortable_until: "2026-02-25T07:35:00Z",
    dispatch_mode: "REQUIRES_REVIEW",
    confidence: 75,
    proposedConstraints: { timeWindow: "07:25–07:50 IST", altitudeBand: "0–120m AGL", frequency: "2.4 GHz Block A", emSector: "Az 130°–180°, El 0°–40°" },
    feasibility_summary: { range_check: "PASS", altitude_check: "PASS", mode_readiness: "FAIL", theatre_rules: "PASS" },
    probability_model_inputs: { freq_match: 0.78, exposure_potential: 0.72, vulnerability: 0.70, distance_penalty: 0.22 },
    status: "Expired",
    timestamp: "2026-02-25T07:25:00Z",
  },
];

// ===== MISSIONS =====
export const missions: Mission[] = [
  {
    id: "M_1001",
    name: "Mission Bhairav",
    theatre_id: "TH_JAL_01",
    mission_type: "Counter-UAS",
    threatId: "T_2318",
    linked_threat_id: "T_2318",
    status: "Completed",
    strike_state: "COMPLETED",
    mission_priority: 95,
    priorityTier: "Critical",
    assignee: "Lt. Vikram Nair",
    timeWindow: { start: "2026-02-25T06:40:00Z", end: "2026-02-25T07:10:00Z" },
    launch_time: "2026-02-25T06:40:00Z",
    start_time: "2026-02-25T06:41:00Z",
    end_time: "2026-02-25T07:05:00Z",
    altitudeBand: { min: 0, max: 200 },
    engagement_area: [
      { lat: 31.35, lng: 75.52 }, { lat: 31.35, lng: 75.55 },
      { lat: 31.34, lng: 75.55 }, { lat: 31.34, lng: 75.52 },
    ],
    engagement_parameters: {
      mode: "Assisted",
      roe: "Engage upon positive ID confirmation. Cease fire if friendly IFF detected.",
    },
    expected_neutralization_probability: 0.92,
    abortable_until: "2026-02-25T06:42:00Z",
    rationale_summary: "High-confidence hostile swarm detected at northern boundary with critical proximity risk. Multi-asset coordinated engagement required for swarm disruption.",
    engagementMode: "Assisted",
    frequencyAllocation: "2.4 GHz Block A + 5.8 GHz Block B",
    lastUpdated: "2026-02-25T07:05:00Z",
    assignedAssets: ["CD_INT_07", "CD_JAMMER_03"],
    assigned_asset_ids: ["CD_INT_07", "CD_JAMMER_03"],
    geofence: [
      { lat: 31.35, lng: 75.52 }, { lat: 31.35, lng: 75.55 },
      { lat: 31.34, lng: 75.55 }, { lat: 31.34, lng: 75.52 },
    ],
    kinematicConstraints: { heading: "180°–280°", speedRange: "0–80 km/h", accelerationLimits: "5 m/s²", turnRate: "15°/s" },
    emConstraints: { frequencyAllocation: "2.4 GHz Block A + 5.8 GHz Block B", bandwidthCap: "40 MHz", azimuthSector: "180°–280°", elevationBand: "0°–60°" },
    roe: "Engage upon positive ID confirmation. Cease fire if friendly IFF detected.",
    timeline: [
      { state: "Detected", timestamp: "2026-02-25T06:30:00Z", actor: "System" },
      { state: "Evaluated", timestamp: "2026-02-25T06:35:00Z", actor: "AI Engine" },
      { state: "Declared", timestamp: "2026-02-25T06:38:00Z", actor: "Col. Arjun Mehta" },
      { state: "Approved", timestamp: "2026-02-25T06:40:00Z", actor: "Brig. Sanjay Rao", notes: "MFA verified. Engagement authorized." },
      { state: "Active", timestamp: "2026-02-25T06:41:00Z", actor: "System" },
      { state: "Neutralized", timestamp: "2026-02-25T07:02:00Z", actor: "Lt. Vikram Nair" },
      { state: "Completed", timestamp: "2026-02-25T07:05:00Z", actor: "Col. Arjun Mehta" },
    ],
    validationStatus: "Valid",
    conflicts: [],
    prdMissionType: "CUAS",
    prdStartTime: "2026-02-25T06:41:00Z",
    prdElapsedTime: "24 min",
    operatorCount: 2,
    outcome: "Neutralised",
    execution_steps: [
      { step_id: "STEP_001", label: "Acquire & Track Target", type: "TRACK", status: "DONE", assigned_operator: "OP_VIKRAM", started_at: "2026-02-25T06:41:00Z", completed_at: "2026-02-25T06:44:00Z" },
      { step_id: "STEP_002", label: "Engage with RF Jammer", type: "ENGAGE", status: "DONE", assigned_operator: "OP_VIKRAM", started_at: "2026-02-25T06:44:30Z", completed_at: "2026-02-25T06:50:00Z" },
      { step_id: "STEP_003", label: "Confirm Neutralization", type: "NEUTRALIZE", status: "DONE", assigned_operator: "OP_MEERA", started_at: "2026-02-25T06:50:00Z", completed_at: "2026-02-25T07:02:00Z" },
      { step_id: "STEP_004", label: "Withdraw & Report", type: "WITHDRAW", status: "DONE", assigned_operator: "OP_VIKRAM", started_at: "2026-02-25T07:02:00Z", completed_at: "2026-02-25T07:05:00Z" },
    ],
  },
  {
    id: "M_1002",
    name: "Mission Sindoor",
    theatre_id: "TH_JAL_01",
    mission_type: "Counter-UAS",
    threatId: "T_2319",
    linked_threat_id: "T_2319",
    status: "Declared",
    strike_state: "QUEUED",
    mission_priority: 78,
    priorityTier: "High",
    assignee: "Sgt. Ravi Kumar",
    timeWindow: { start: "2026-02-25T08:30:00Z", end: "2026-02-25T09:00:00Z" },
    launch_time: null,
    start_time: null,
    end_time: null,
    altitudeBand: { min: 0, max: 150 },
    engagement_area: [
      { lat: 31.33, lng: 75.57 }, { lat: 31.33, lng: 75.59 },
      { lat: 31.32, lng: 75.59 }, { lat: 31.32, lng: 75.57 },
    ],
    engagement_parameters: {
      mode: "Manual",
      roe: "Manual engagement only. Await positive visual ID before activation.",
    },
    expected_neutralization_probability: 0.84,
    abortable_until: "2026-02-25T08:35:00Z",
    rationale_summary: "Threat T_2319 exhibits high-confidence hostile intent with proximity risk to protected zone NW-7. Dual-asset engagement recommended for optimal coverage.",
    engagementMode: "Manual",
    frequencyAllocation: "2.4 GHz Block A",
    lastUpdated: "2026-02-25T08:25:00Z",
    assignedAssets: ["CD_JAMMER_02", "CD_INT_07"],
    assigned_asset_ids: ["CD_JAMMER_02", "CD_INT_07"],
    geofence: [
      { lat: 31.33, lng: 75.57 }, { lat: 31.33, lng: 75.59 },
      { lat: 31.32, lng: 75.59 }, { lat: 31.32, lng: 75.57 },
    ],
    kinematicConstraints: { heading: "200°–260°", speedRange: "0–60 km/h", accelerationLimits: "4 m/s²", turnRate: "12°/s" },
    emConstraints: { frequencyAllocation: "2.4 GHz Block A", bandwidthCap: "20 MHz", azimuthSector: "200°–260°", elevationBand: "5°–45°" },
    roe: "Manual engagement only. Await positive visual ID before activation.",
    timeline: [
      { state: "Detected", timestamp: "2026-02-25T08:14:00Z", actor: "System" },
      { state: "Evaluated", timestamp: "2026-02-25T08:20:00Z", actor: "AI Engine" },
      { state: "Declared", timestamp: "2026-02-25T08:25:00Z", actor: "Col. Arjun Mehta" },
    ],
    validationStatus: "Conflicts",
    conflicts: [
      "FREQUENCY_CONFLICT: 2.4 GHz Block A overlaps with friendly corridor M_1003 east sector",
      "SPATIAL_WARNING: Geofence partially overlaps with restricted zone RZ-14",
    ],
    prdMissionType: "DRONE",
    prdStartTime: "2026-02-25T08:30:00Z",
    prdElapsedTime: "—",
    operatorCount: 1,
    outcome: null,
    execution_steps: [
      { step_id: "STEP_001", label: "Acquire & Track Target", type: "TRACK", status: "NOT_STARTED" },
      { step_id: "STEP_002", label: "Engage with RF Jammer", type: "ENGAGE", status: "NOT_STARTED" },
      { step_id: "STEP_003", label: "Confirm Neutralization", type: "NEUTRALIZE", status: "NOT_STARTED" },
      { step_id: "STEP_004", label: "Withdraw & Report", type: "WITHDRAW", status: "NOT_STARTED" },
    ],
  },
  {
    id: "M_1003",
    name: "Mission Trishul",
    theatre_id: "TH_JAL_01",
    mission_type: "Counter-UAS",
    threatId: "T_2320",
    linked_threat_id: "T_2320",
    status: "Active",
    strike_state: "DISPATCHED",
    mission_priority: 55,
    priorityTier: "Medium",
    assignee: "Cpl. Priya Singh",
    timeWindow: { start: "2026-02-25T08:45:00Z", end: "2026-02-25T09:15:00Z" },
    launch_time: "2026-02-25T08:42:00Z",
    start_time: "2026-02-25T08:45:00Z",
    end_time: null,
    altitudeBand: { min: 0, max: 100 },
    engagement_area: [
      { lat: 31.30, lng: 75.60 }, { lat: 31.30, lng: 75.62 },
      { lat: 31.29, lng: 75.62 }, { lat: 31.29, lng: 75.60 },
    ],
    engagement_parameters: {
      mode: "Assisted",
      roe: "Assisted engagement. Operator confirms each jamming pulse.",
    },
    expected_neutralization_probability: 0.71,
    abortable_until: "2026-02-25T08:50:00Z",
    rationale_summary: "Low-medium confidence threat with RF signature. Single-asset jamming recommended pending radar confirmation.",
    engagementMode: "Assisted",
    frequencyAllocation: "5.8 GHz Block B",
    lastUpdated: "2026-02-25T08:50:00Z",
    assignedAssets: ["CD_JAMMER_01"],
    assigned_asset_ids: ["CD_JAMMER_01"],
    geofence: [
      { lat: 31.30, lng: 75.60 }, { lat: 31.30, lng: 75.62 },
      { lat: 31.29, lng: 75.62 }, { lat: 31.29, lng: 75.60 },
    ],
    kinematicConstraints: { heading: "160°–220°", speedRange: "0–50 km/h", accelerationLimits: "3 m/s²", turnRate: "10°/s" },
    emConstraints: { frequencyAllocation: "5.8 GHz Block B", bandwidthCap: "20 MHz", azimuthSector: "160°–220°", elevationBand: "0°–30°" },
    roe: "Assisted engagement. Operator confirms each jamming pulse.",
    timeline: [
      { state: "Detected", timestamp: "2026-02-25T07:42:00Z", actor: "System" },
      { state: "Evaluated", timestamp: "2026-02-25T08:18:00Z", actor: "AI Engine" },
      { state: "Declared", timestamp: "2026-02-25T08:35:00Z", actor: "Col. Arjun Mehta" },
      { state: "Approved", timestamp: "2026-02-25T08:42:00Z", actor: "Brig. Sanjay Rao" },
      { state: "Active", timestamp: "2026-02-25T08:45:00Z", actor: "System" },
    ],
    validationStatus: "Valid",
    conflicts: [],
    prdMissionType: "SWARM_RESPONSE",
    prdStartTime: "2026-02-25T08:45:00Z",
    prdElapsedTime: "32 min",
    operatorCount: 3,
    outcome: null,
    execution_steps: [
      { step_id: "STEP_001", label: "Acquire & Track Target", type: "TRACK", status: "DONE", assigned_operator: "OP_PRIYA", started_at: "2026-02-25T08:45:00Z", completed_at: "2026-02-25T08:47:00Z" },
      { step_id: "STEP_002", label: "Engage with RF Jammer", type: "ENGAGE", status: "IN_PROGRESS", assigned_operator: "OP_PRIYA", started_at: "2026-02-25T08:47:30Z" },
      { step_id: "STEP_003", label: "Confirm Neutralization", type: "NEUTRALIZE", status: "NOT_STARTED" },
      { step_id: "STEP_004", label: "Withdraw & Report", type: "WITHDRAW", status: "NOT_STARTED" },
    ],
  },
  {
    id: "M_1004",
    name: "Mission Garuda",
    theatre_id: "TH_JAL_01",
    mission_type: "Surveillance",
    threatId: "T_2319",
    linked_threat_id: "T_2319",
    status: "Declared",
    strike_state: "PLANNED",
    mission_priority: 78,
    priorityTier: "High",
    assignee: "Unassigned",
    timeWindow: { start: "2026-02-25T09:00:00Z", end: "2026-02-25T09:30:00Z" },
    launch_time: null,
    start_time: null,
    end_time: null,
    altitudeBand: { min: 0, max: 150 },
    engagement_area: [],
    engagement_parameters: {},
    expected_neutralization_probability: 0.78,
    abortable_until: "2026-02-25T09:05:00Z",
    rationale_summary: "Alternative engagement plan for Threat T_2319 pending constraint definition.",
    engagementMode: "Auto",
    frequencyAllocation: "Pending",
    lastUpdated: "2026-02-25T08:28:00Z",
    assignedAssets: ["CD_INT_08"],
    assigned_asset_ids: ["CD_INT_08"],
    geofence: [],
    kinematicConstraints: { heading: "N/A", speedRange: "N/A", accelerationLimits: "N/A", turnRate: "N/A" },
    emConstraints: { frequencyAllocation: "Pending", bandwidthCap: "Pending", azimuthSector: "Pending", elevationBand: "Pending" },
    roe: "Draft — pending constraint definition.",
    timeline: [
      { state: "Detected", timestamp: "2026-02-25T08:14:00Z", actor: "System" },
      { state: "Declared", timestamp: "2026-02-25T08:28:00Z", actor: "Col. Arjun Mehta" },
    ],
    validationStatus: "Pending",
    conflicts: [],
    prdMissionType: "DRONE",
    prdStartTime: "2026-02-25T09:00:00Z",
    prdElapsedTime: "—",
    operatorCount: 1,
    outcome: null,
  },
  {
    id: "M_1005",
    name: "Mission Indra",
    theatre_id: "TH_JAL_01",
    mission_type: "Counter-UAS",
    threatId: "T_2318",
    linked_threat_id: "T_2318",
    status: "Archived",
    strike_state: "COMPLETED" as StrikeMissionState,
    mission_priority: 90,
    priorityTier: "Critical",
    assignee: "Lt. Vikram Nair",
    timeWindow: { start: "2026-02-24T14:00:00Z", end: "2026-02-24T14:45:00Z" },
    launch_time: "2026-02-24T13:58:00Z",
    start_time: "2026-02-24T14:00:00Z",
    end_time: "2026-02-24T14:45:00Z",
    altitudeBand: { min: 0, max: 180 },
    engagement_area: [
      { lat: 31.35, lng: 75.52 }, { lat: 31.35, lng: 75.55 },
      { lat: 31.34, lng: 75.55 }, { lat: 31.34, lng: 75.52 },
    ],
    engagement_parameters: {
      mode: "Manual",
      roe: "Manual engagement only.",
    },
    expected_neutralization_probability: 0.78,
    abortable_until: "2026-02-24T14:05:00Z",
    rationale_summary: "Single-asset manual engagement for Threat T_2318. Sub-optimal configuration but operationally valid.",
    engagementMode: "Manual",
    frequencyAllocation: "2.4 GHz Block A",
    lastUpdated: "2026-02-24T15:00:00Z",
    assignedAssets: ["CD_INT_07"],
    assigned_asset_ids: ["CD_INT_07"],
    geofence: [],
    kinematicConstraints: { heading: "150°–240°", speedRange: "0–70 km/h", accelerationLimits: "5 m/s²", turnRate: "15°/s" },
    emConstraints: { frequencyAllocation: "2.4 GHz Block A", bandwidthCap: "20 MHz", azimuthSector: "150°–240°", elevationBand: "0°–45°" },
    roe: "Manual engagement only.",
    timeline: [
      { state: "Detected", timestamp: "2026-02-24T13:40:00Z", actor: "System" },
      { state: "Evaluated", timestamp: "2026-02-24T13:45:00Z", actor: "AI Engine" },
      { state: "Declared", timestamp: "2026-02-24T13:50:00Z", actor: "Col. Arjun Mehta" },
      { state: "Approved", timestamp: "2026-02-24T13:55:00Z", actor: "Brig. Sanjay Rao" },
      { state: "Active", timestamp: "2026-02-24T14:00:00Z", actor: "System" },
      { state: "Neutralized", timestamp: "2026-02-24T14:38:00Z", actor: "Lt. Vikram Nair" },
      { state: "Completed", timestamp: "2026-02-24T14:45:00Z", actor: "Col. Arjun Mehta" },
      { state: "Archived", timestamp: "2026-02-24T15:00:00Z", actor: "Col. Arjun Mehta" },
    ],
    validationStatus: "Valid",
    conflicts: [],
    prdMissionType: "CUAS",
    prdStartTime: "2026-02-24T14:00:00Z",
    prdElapsedTime: "45 min",
    operatorCount: 2,
    outcome: "Neutralised",
  },
  {
    id: "M_1006",
    name: "Mission Agni",
    theatre_id: "TH_JAL_01",
    mission_type: "Counter-UAS",
    threatId: "T_2322",
    linked_threat_id: "T_2322",
    status: "Active",
    strike_state: "DISPATCHED",
    mission_priority: 92,
    priorityTier: "Critical",
    assignee: "Lt. Vikram Nair",
    timeWindow: { start: "2026-02-25T09:35:00Z", end: "2026-02-25T10:00:00Z" },
    launch_time: "2026-02-25T09:35:00Z",
    start_time: "2026-02-25T09:36:00Z",
    end_time: null,
    altitudeBand: { min: 0, max: 200 },
    engagement_area: [
      { lat: 31.29, lng: 75.63 }, { lat: 31.29, lng: 75.65 },
      { lat: 31.28, lng: 75.65 }, { lat: 31.28, lng: 75.63 },
    ],
    engagement_parameters: { mode: "Assisted", roe: "Engage upon positive ID. Priority target — protect HQ zone." },
    expected_neutralization_probability: 0.88,
    abortable_until: "2026-02-25T09:45:00Z",
    rationale_summary: "Critical hostile UAV heading to protected zone. Layered intercept with dome defense backup.",
    engagementMode: "Assisted",
    frequencyAllocation: "2.4 GHz Block A",
    lastUpdated: "2026-02-25T09:40:00Z",
    assignedAssets: ["CD_INT_07", "CD_DOME_03"],
    assigned_asset_ids: ["CD_INT_07", "CD_DOME_03"],
    geofence: [
      { lat: 31.29, lng: 75.63 }, { lat: 31.29, lng: 75.65 },
      { lat: 31.28, lng: 75.65 }, { lat: 31.28, lng: 75.63 },
    ],
    kinematicConstraints: { heading: "180°–240°", speedRange: "0–90 km/h", accelerationLimits: "6 m/s²", turnRate: "18°/s" },
    emConstraints: { frequencyAllocation: "2.4 GHz Block A", bandwidthCap: "40 MHz", azimuthSector: "180°–240°", elevationBand: "0°–60°" },
    roe: "Engage upon positive ID. Priority target — protect HQ zone.",
    timeline: [
      { state: "Detected", timestamp: "2026-02-25T09:22:00Z", actor: "System" },
      { state: "Evaluated", timestamp: "2026-02-25T09:30:00Z", actor: "AI Engine" },
      { state: "Declared", timestamp: "2026-02-25T09:32:00Z", actor: "Col. Arjun Mehta" },
      { state: "Approved", timestamp: "2026-02-25T09:34:00Z", actor: "Brig. Sanjay Rao", notes: "Auto-dispatch authorised." },
      { state: "Active", timestamp: "2026-02-25T09:36:00Z", actor: "System" },
    ],
    validationStatus: "Valid",
    conflicts: [],
    prdMissionType: "CUAS",
    prdStartTime: "2026-02-25T09:36:00Z",
    prdElapsedTime: "4 min",
    operatorCount: 2,
    outcome: null,
  },
  {
    id: "M_1007",
    name: "Mission Indra",
    theatre_id: "TH_JAL_01",
    mission_type: "Counter-UAS",
    threatId: "T_2323",
    linked_threat_id: "T_2323",
    status: "Aborted",
    strike_state: "ABORTED",
    mission_priority: 72,
    priorityTier: "High",
    assignee: "Sgt. Ravi Kumar",
    timeWindow: { start: "2026-02-25T07:30:00Z", end: "2026-02-25T07:55:00Z" },
    launch_time: "2026-02-25T07:30:00Z",
    start_time: "2026-02-25T07:32:00Z",
    end_time: "2026-02-25T07:46:00Z",
    altitudeBand: { min: 0, max: 120 },
    engagement_area: [
      { lat: 31.36, lng: 75.52 }, { lat: 31.36, lng: 75.54 },
      { lat: 31.35, lng: 75.54 }, { lat: 31.35, lng: 75.52 },
    ],
    engagement_parameters: { mode: "Manual", roe: "Pursue and engage. Abort if track lost for >2 min." },
    expected_neutralization_probability: 0.75,
    abortable_until: "2026-02-25T07:35:00Z",
    rationale_summary: "Hostile swarm element pursuit. Interceptor dispatched before terrain masking.",
    engagementMode: "Manual",
    frequencyAllocation: "2.4 GHz Block A",
    lastUpdated: "2026-02-25T07:46:00Z",
    assignedAssets: ["CD_INT_08"],
    assigned_asset_ids: ["CD_INT_08"],
    geofence: [
      { lat: 31.36, lng: 75.52 }, { lat: 31.36, lng: 75.54 },
      { lat: 31.35, lng: 75.54 }, { lat: 31.35, lng: 75.52 },
    ],
    kinematicConstraints: { heading: "130°–180°", speedRange: "0–70 km/h", accelerationLimits: "5 m/s²", turnRate: "15°/s" },
    emConstraints: { frequencyAllocation: "2.4 GHz Block A", bandwidthCap: "20 MHz", azimuthSector: "130°–180°", elevationBand: "0°–40°" },
    roe: "Pursue and engage. Abort if track lost for >2 min.",
    timeline: [
      { state: "Detected", timestamp: "2026-02-25T07:18:00Z", actor: "System" },
      { state: "Evaluated", timestamp: "2026-02-25T07:25:00Z", actor: "AI Engine" },
      { state: "Declared", timestamp: "2026-02-25T07:28:00Z", actor: "Col. Arjun Mehta" },
      { state: "Approved", timestamp: "2026-02-25T07:30:00Z", actor: "Brig. Sanjay Rao" },
      { state: "Active", timestamp: "2026-02-25T07:32:00Z", actor: "System" },
      { state: "Aborted", timestamp: "2026-02-25T07:46:00Z", actor: "System", notes: "Track lost — terrain masking. Mission auto-aborted." },
    ],
    validationStatus: "Valid",
    conflicts: [],
    prdMissionType: "CUAS",
    prdStartTime: "2026-02-25T07:32:00Z",
    prdElapsedTime: "14 min",
    operatorCount: 1,
    outcome: "Aborted",
  },
];

// ===== ASSETS =====
export const assets: Asset[] = [
  {
    id: "CD_JAMMER_01", systemId: "SYS-JM-001", type: "Counter-Drone", name: "Jammer Alpha",
    readiness: "Engaging", position: { lat: 31.310, lng: 75.590 }, frequencyBand: "5.8 GHz",
    coverageRadius: 2500, azimuthSector: "0°–360°", elevationBand: "0°–45°", altitudeRange: "0–200m AGL",
    power: "50W", engagementMode: "Assisted", responseTime: "< 15s", energy: "78%",
    lockState: "Unlocked", antennaLobeGeometryId: "LOBE_JM01", deploymentMode: "Fixed",
    system: "Jammer Alpha", assetClass: "RF Jammer", deployment: "Fixed", range: 2.5, peakPower: 50, assignedOperator: "Sgt. Kapoor",
  },
  {
    id: "CD_JAMMER_02", systemId: "SYS-JM-002", type: "Counter-Drone", name: "Jammer Bravo",
    readiness: "Patrolling", position: { lat: 31.330, lng: 75.560 }, frequencyBand: "2.4 GHz",
    coverageRadius: 3000, azimuthSector: "180°–300°", elevationBand: "5°–60°", altitudeRange: "0–250m AGL",
    power: "75W", engagementMode: "Manual", responseTime: "< 10s", energy: "92%",
    lockState: "Unlocked", antennaLobeGeometryId: "LOBE_JM02", deploymentMode: "Mobile",
    system: "Jammer Bravo", assetClass: "RF Jammer", deployment: "Mobile", range: 3, peakPower: 75, assignedOperator: "Cpl. Singh",
    atmosAiFlag: "Neutralisation rate 45% — below fleet avg 78%",
  },
  {
    id: "CD_JAMMER_03", systemId: "SYS-JM-003", type: "Counter-Drone", name: "Jammer Charlie",
    readiness: "Deployed", position: { lat: 31.350, lng: 75.540 }, frequencyBand: "2.4 GHz + 5.8 GHz",
    coverageRadius: 3500, azimuthSector: "160°–300°", elevationBand: "0°–75°", altitudeRange: "0–300m AGL",
    power: "100W", engagementMode: "Assisted", responseTime: "< 8s", energy: "65%",
    lockState: "Unlocked", antennaLobeGeometryId: "LOBE_JM03", deploymentMode: "Fixed",
    system: "Jammer Charlie", assetClass: "RF Jammer", deployment: "Fixed", range: 3.5, peakPower: 100, assignedOperator: "Lt. Mehta",
  },
  {
    id: "CD_INT_07", systemId: "SYS-INT-007", type: "Counter-Drone", name: "Interceptor Delta",
    readiness: "Deploying", position: { lat: 31.340, lng: 75.550 }, frequencyBand: "C-Band",
    coverageRadius: 4000, azimuthSector: "0°–360°", elevationBand: "0°–90°", altitudeRange: "0–500m AGL",
    power: "150W", engagementMode: "Auto", responseTime: "< 5s", energy: "88%",
    lockState: "Unlocked", antennaLobeGeometryId: "LOBE_INT07", deploymentMode: "Mobile",
    system: "Interceptor Delta", assetClass: "Kinetic Interceptor", deployment: "Mobile", range: 4, peakPower: 150, assignedOperator: "Maj. Rao",
  },
  {
    id: "CD_INT_08", systemId: "SYS-INT-008", type: "Counter-Drone", name: "Interceptor Echo",
    readiness: "Inactive", position: null, frequencyBand: "C-Band",
    coverageRadius: 4000, azimuthSector: "0°–360°", elevationBand: "0°–90°", altitudeRange: "0–500m AGL",
    power: "150W", engagementMode: "Manual", responseTime: "< 12s", energy: "100%",
    lockState: "Locked", antennaLobeGeometryId: "LOBE_INT08", deploymentMode: "Transportable",
    system: "Interceptor Echo", assetClass: "Kinetic Interceptor", deployment: "Transportable", range: 4, peakPower: 150, assignedOperator: "Sgt. Patel",
  },
  {
    id: "DR_SURV_01", systemId: "SYS-DR-001", type: "Drone", name: "Surveillance Hawk",
    readiness: "Patrolling", position: { lat: 31.320, lng: 75.570 }, frequencyBand: "L-Band",
    coverageRadius: 8000, azimuthSector: "0°–360°", elevationBand: "N/A", altitudeRange: "50–500m AGL",
    power: "25W", engagementMode: "Manual", responseTime: "< 30s", energy: "54%",
    lockState: "Unlocked", antennaLobeGeometryId: "LOBE_DR01", deploymentMode: "Airborne",
    model: "SH-200", assetClass: "Surveillance", weight: "3.2 kg", maxSpeed: "18 m/s", endurance: "40 min", emVulnerabilityCoeff: 0.85,
  },
  {
    id: "DR_SURV_02", systemId: "SYS-DR-002", type: "Drone", name: "Recon Falcon",
    readiness: "Inactive", position: null, frequencyBand: "L-Band",
    coverageRadius: 6000, azimuthSector: "0°–360°", elevationBand: "N/A", altitudeRange: "50–400m AGL",
    power: "20W", engagementMode: "Manual", responseTime: "N/A", energy: "0%",
    lockState: "Locked", antennaLobeGeometryId: "LOBE_DR02", deploymentMode: "Grounded",
    model: "RF-150", assetClass: "Reconnaissance", weight: "2.8 kg", maxSpeed: "15 m/s", endurance: "35 min", emVulnerabilityCoeff: 0.88,
  },
];

// ===== REFERENCE ASSET CATALOGUE (Section 17) =====
export const referenceCatalogueAssets: Asset[] = [
  // --- 17.1 Drone Assets ---
  {
    id: "D_COM_MAVIC3", systemId: "REF-MAVIC3", type: "Drone", name: "DJI Mavic 3",
    readiness: "Patrolling", position: null, frequencyBand: "2.4 / 5.8 GHz",
    coverageRadius: 0, azimuthSector: "N/A", elevationBand: "N/A", altitudeRange: "5–6000m",
    power: "N/A", engagementMode: "Manual", responseTime: "N/A", energy: "100%",
    lockState: "N/A", antennaLobeGeometryId: "N/A", deploymentMode: "Airborne",
    manufacturer: "DJI", weight: "895 g", maxSpeed: "19 m/s", cruiseSpeed: "15 m/s",
    endurance: "46 min", radarCrossSection: "0.01 m²", materialProfile: "Polymer composite",
    communicationFrequency: "2.4 / 5.8 GHz", emVulnerabilityCoeff: 0.92,
    assetClass: "Commercial Reconnaissance", model: "Mavic 3",
  },
  {
    id: "D_IND_M300", systemId: "REF-M300", type: "Drone", name: "DJI Matrice 300 RTK",
    readiness: "Patrolling", position: null, frequencyBand: "2.4 / 5.8 GHz",
    coverageRadius: 0, azimuthSector: "N/A", elevationBand: "N/A", altitudeRange: "10–7000m",
    power: "N/A", engagementMode: "Manual", responseTime: "N/A", energy: "100%",
    lockState: "N/A", antennaLobeGeometryId: "N/A", deploymentMode: "Airborne",
    manufacturer: "DJI", weight: "6.3 kg", maxSpeed: "23 m/s", cruiseSpeed: "15 m/s",
    endurance: "55 min", radarCrossSection: "0.04 m²", materialProfile: "Carbon fiber composite",
    communicationFrequency: "2.4 / 5.8 GHz", emVulnerabilityCoeff: 0.78,
    assetClass: "Industrial Surveillance", model: "Matrice 300 RTK",
  },
  {
    id: "D_LOI_SHAHED136", systemId: "REF-SHAHED", type: "Drone", name: "Shahed-136",
    readiness: "Patrolling", position: null, frequencyBand: "Satellite / Inertial",
    coverageRadius: 0, azimuthSector: "N/A", elevationBand: "N/A", altitudeRange: "60–4000m",
    power: "N/A", engagementMode: "Manual", responseTime: "N/A", energy: "100%",
    lockState: "N/A", antennaLobeGeometryId: "N/A", deploymentMode: "Airborne",
    manufacturer: "HESA", weight: "200 kg", maxSpeed: "50 m/s", cruiseSpeed: "40 m/s",
    endurance: "5 hr", radarCrossSection: "0.3 m²", materialProfile: "Composite + Aluminum",
    communicationFrequency: "Satellite / Inertial", emVulnerabilityCoeff: 0.35,
    assetClass: "Loitering Munition", model: "Shahed-136",
  },
  {
    id: "D_TAC_TB2", systemId: "REF-TB2", type: "Drone", name: "Bayraktar TB2",
    readiness: "Patrolling", position: null, frequencyBand: "SATCOM / LOS",
    coverageRadius: 0, azimuthSector: "N/A", elevationBand: "N/A", altitudeRange: "100–7600m",
    power: "N/A", engagementMode: "Manual", responseTime: "N/A", energy: "100%",
    lockState: "N/A", antennaLobeGeometryId: "N/A", deploymentMode: "Airborne",
    manufacturer: "Baykar", weight: "650 kg", maxSpeed: "70 m/s", cruiseSpeed: "36 m/s",
    endurance: "27 hr", radarCrossSection: "0.6 m²", materialProfile: "Composite airframe",
    communicationFrequency: "SATCOM / LOS", emVulnerabilityCoeff: 0.28,
    assetClass: "Tactical UAV", model: "TB2",
  },
  {
    id: "D_REC_ANAFI", systemId: "REF-ANAFI", type: "Drone", name: "Parrot Anafi USA",
    readiness: "Patrolling", position: null, frequencyBand: "2.4 / 5 GHz",
    coverageRadius: 0, azimuthSector: "N/A", elevationBand: "N/A", altitudeRange: "5–4500m",
    power: "N/A", engagementMode: "Manual", responseTime: "N/A", energy: "100%",
    lockState: "N/A", antennaLobeGeometryId: "N/A", deploymentMode: "Airborne",
    manufacturer: "Parrot", weight: "500 g", maxSpeed: "15 m/s", cruiseSpeed: "12 m/s",
    endurance: "32 min", radarCrossSection: "0.008 m²", materialProfile: "Polymer composite",
    communicationFrequency: "2.4 / 5 GHz", emVulnerabilityCoeff: 0.90,
    assetClass: "Reconnaissance", model: "Anafi USA",
  },
  {
    id: "D_LOI_SWITCH300", systemId: "REF-SW300", type: "Drone", name: "Switchblade 300",
    readiness: "Patrolling", position: null, frequencyBand: "Encrypted RF",
    coverageRadius: 0, azimuthSector: "N/A", elevationBand: "N/A", altitudeRange: "10–1500m",
    power: "N/A", engagementMode: "Manual", responseTime: "N/A", energy: "100%",
    lockState: "N/A", antennaLobeGeometryId: "N/A", deploymentMode: "Airborne",
    manufacturer: "AeroVironment", weight: "2.5 kg", maxSpeed: "45 m/s", cruiseSpeed: "30 m/s",
    endurance: "15 min", radarCrossSection: "0.05 m²", materialProfile: "Composite",
    communicationFrequency: "Encrypted RF link", emVulnerabilityCoeff: 0.55,
    assetClass: "Loitering Munition", model: "Switchblade 300",
  },
  // --- 17.2 Counter-Drone Assets (C-UAS Catalogue — all fields from spreadsheet) ---
  {
    id: "CD_001", systemId: "REF-CD-001", type: "Counter-Drone", name: "D4 Anti-Drone System (D4S)",
    readiness: "Inactive", position: null,
    frequencyBand: "RF Composite / Multi-Band", coverageRadius: 5000,
    azimuthSector: "360°", elevationBand: "90°", altitudeRange: "0–5000m",
    power: "1000W", engagementMode: "Auto", responseTime: "N/A", energy: "100%",
    lockState: "Unlocked", antennaLobeGeometryId: "RF_COMPOSITE", deploymentMode: "Vehicle Mounted",
    // IDENTITY
    manufacturer: "Robin Radar", assetClass: "Integrated C-UAS",
    system: "D4 Anti-Drone System (D4S)", deployment: "Vehicle Mounted",
    // PHYSICAL
    weight: "450 kg", dimensions: "1800 mm", material: "Ruggedised server + aluminium mast",
    endurance: "Continuous (mains powered)", range: 5,
    powerSource: "Mains AC / vehicle 24 V", peakPower: 1000,
    // SENSORS
    sensors: "Radar, EO/IR", c2Link: "Multi-Band Networked, Encrypted C2",
    // ENGAGEMENT
    waveType: "RF_COMPOSITE", antennaGeometry: "Hemisphere", distribution: "Layered",
    behavior: "Static", coverageAz: "360°", coverageEl: "90°",
    engagementMethod: "Jamming", quantity: 12,
  },
  {
    id: "CD_002", systemId: "REF-CD-002", type: "Counter-Drone", name: "Indrajaal",
    readiness: "Inactive", position: null,
    frequencyBand: "RF Omni / Multi-Band", coverageRadius: 4000,
    azimuthSector: "360°", elevationBand: "90°", altitudeRange: "0–4000m",
    power: "2000W", engagementMode: "Auto", responseTime: "N/A", energy: "100%",
    lockState: "Locked", antennaLobeGeometryId: "RF_OMNI", deploymentMode: "Fixed",
    // IDENTITY
    manufacturer: "Grene Robotics", assetClass: "Integrated C-UAS",
    system: "Indrajaal", deployment: "Fixed",
    // PHYSICAL
    weight: "200 kg", dimensions: "—", material: "Aluminium chassis + polymer grip",
    endurance: "Continuous (mains powered)", range: 4,
    powerSource: "Mains AC / solar hybrid", peakPower: 2000,
    // SENSORS
    sensors: "Radar, EO/IR, Acoustic", c2Link: "Multi-Band RF, Encrypted C2",
    // ENGAGEMENT
    waveType: "RF_OMNI", antennaGeometry: "Hemisphere", distribution: "Layered",
    behavior: "Pulse", coverageAz: "360°", coverageEl: "90°",
    engagementMethod: "Jamming", quantity: 4,
  },
  {
    id: "CD_003", systemId: "REF-CD-003", type: "Counter-Drone", name: "Saksham C-UAS Grid",
    readiness: "Inactive", position: null,
    frequencyBand: "RF Sector / Multi-Band", coverageRadius: 10000,
    azimuthSector: "360°", elevationBand: "60°", altitudeRange: "0–10000m",
    power: "N/A", engagementMode: "Auto", responseTime: "N/A", energy: "100%",
    lockState: "Locked", antennaLobeGeometryId: "RF_SECTOR", deploymentMode: "Fixed",
    // IDENTITY
    manufacturer: "BEL", assetClass: "C2 Network",
    system: "Saksham C-UAS Grid", deployment: "Fixed",
    // PHYSICAL
    weight: "—", dimensions: "—", material: "Aluminium chassis + polymer grip",
    endurance: "Continuous (mains powered)", range: 10,
    powerSource: "Mains AC", peakPower: 0,
    // SENSORS
    sensors: "Radar, EO/IR, RF", c2Link: "Multi-Band Networked, Encrypted C2",
    // ENGAGEMENT
    waveType: "RF_SECTOR", antennaGeometry: "Sector", distribution: "Layered",
    behavior: "Sweep", coverageAz: "360°", coverageEl: "60°",
    engagementMethod: "Jamming", quantity: 8,
  },
  {
    id: "CD_004", systemId: "REF-CD-004", type: "Counter-Drone", name: "Paras Anti-Drone System",
    readiness: "Inactive", position: null,
    frequencyBand: "RF Directional", coverageRadius: 3000,
    azimuthSector: "40°", elevationBand: "30°", altitudeRange: "0–3000m",
    power: "750W", engagementMode: "Assisted", responseTime: "N/A", energy: "100%",
    lockState: "Unlocked", antennaLobeGeometryId: "RF_DIRECTIONAL", deploymentMode: "Vehicle Mounted",
    // IDENTITY
    manufacturer: "Paras Aerospace", assetClass: "RF Jammer",
    system: "Paras Anti-Drone System", deployment: "Vehicle Mounted",
    // PHYSICAL
    weight: "8.5 kg", dimensions: "850 mm", material: "Polymer composite + aluminium",
    endurance: "240 min", range: 3,
    powerSource: "Integrated LiPo battery / vehicle 12 V", peakPower: 750,
    // SENSORS
    sensors: "None", c2Link: "N/A",
    // ENGAGEMENT
    waveType: "RF_DIRECTIONAL", antennaGeometry: "Cone", distribution: "Centerline",
    behavior: "Hold", coverageAz: "40°", coverageEl: "30°",
    engagementMethod: "Jamming", quantity: 50,
  },
  {
    id: "CD_005", systemId: "REF-CD-005", type: "Counter-Drone", name: "Anti-Drone Gun (DRDO/BEL)",
    readiness: "Inactive", position: null,
    frequencyBand: "RF Directional", coverageRadius: 2000,
    azimuthSector: "50°", elevationBand: "35°", altitudeRange: "0–2000m",
    power: "500W", engagementMode: "Manual", responseTime: "N/A", energy: "100%",
    lockState: "Unlocked", antennaLobeGeometryId: "RF_DIRECTIONAL", deploymentMode: "Handheld",
    // IDENTITY
    manufacturer: "BEL", assetClass: "RF Jammer",
    system: "Anti-Drone Gun (DRDO/BEL)", deployment: "Handheld",
    // PHYSICAL
    weight: "3.2 kg", dimensions: "720 mm", material: "Hardened steel + aluminium turret",
    endurance: "120 min", range: 2,
    powerSource: "Integrated LiPo battery", peakPower: 500,
    // SENSORS
    sensors: "None", c2Link: "N/A",
    // ENGAGEMENT
    waveType: "RF_DIRECTIONAL", antennaGeometry: "Cone", distribution: "Centerline",
    behavior: "Hold", coverageAz: "50°", coverageEl: "35°",
    engagementMethod: "Jamming", quantity: 120,
  },
  {
    id: "CD_006", systemId: "REF-CD-006", type: "Counter-Drone", name: "SkyWall 100",
    readiness: "Inactive", position: null,
    frequencyBand: "RF Directional", coverageRadius: 2000,
    azimuthSector: "30°", elevationBand: "20°", altitudeRange: "0–2000m",
    power: "400W", engagementMode: "Manual", responseTime: "N/A", energy: "100%",
    lockState: "Unlocked", antennaLobeGeometryId: "RF_DIRECTIONAL", deploymentMode: "Handheld",
    // IDENTITY
    manufacturer: "OpenWorks Engineering / UK", assetClass: "RF Jammer",
    system: "SkyWall 100", deployment: "Handheld",
    // PHYSICAL
    weight: "4.8 kg", dimensions: "920 mm", material: "Hardened steel chassis + aluminium",
    endurance: "240 min", range: 2,
    powerSource: "Integrated LiPo battery", peakPower: 400,
    // SENSORS
    sensors: "None", c2Link: "N/A",
    // ENGAGEMENT
    waveType: "RF_DIRECTIONAL", antennaGeometry: "Cone", distribution: "Centerline",
    behavior: "Hold", coverageAz: "30°", coverageEl: "20°",
    engagementMethod: "Jamming", quantity: 30,
  },
  {
    id: "CD_007", systemId: "REF-CD-007", type: "Counter-Drone", name: "DRDO Laser DEW (Mk-II)",
    readiness: "Inactive", position: null,
    frequencyBand: "Directed Energy Beam", coverageRadius: 2000,
    azimuthSector: "N/A", elevationBand: "N/A", altitudeRange: "0–2000m",
    power: "10000W", engagementMode: "Assisted", responseTime: "N/A", energy: "100%",
    lockState: "Unlocked", antennaLobeGeometryId: "DEW_BEAM", deploymentMode: "Vehicle Mounted",
    // IDENTITY
    manufacturer: "DRDO", assetClass: "DEW",
    system: "DRDO Laser DEW (Mk-II)", deployment: "Vehicle Mounted",
    // PHYSICAL
    weight: "2500 kg", dimensions: "1200 mm", material: "Aluminium chassis + hardened optics housing",
    endurance: "Continuous (vehicle powered)", range: 2,
    powerSource: "Vehicle 24 V + dedicated generator", peakPower: 10000,
    // SENSORS
    sensors: "EO/IR, Radar, Lidar", c2Link: "Encrypted C2",
    // ENGAGEMENT
    waveType: "DEW_BEAM", antennaGeometry: "Beam", distribution: "Centerline",
    behavior: "Hold", coverageAz: "N/A", coverageEl: "N/A",
    engagementMethod: "DEW", quantity: 6,
  },
  {
    id: "CD_008", systemId: "REF-CD-008", type: "Counter-Drone", name: "Adani–DRDO DEW System",
    readiness: "Inactive", position: null,
    frequencyBand: "Directed Energy Beam", coverageRadius: 2500,
    azimuthSector: "N/A", elevationBand: "N/A", altitudeRange: "0–2500m",
    power: "15000W", engagementMode: "Assisted", responseTime: "N/A", energy: "100%",
    lockState: "Unlocked", antennaLobeGeometryId: "DEW_BEAM", deploymentMode: "Vehicle Mounted",
    // IDENTITY
    manufacturer: "DRDO", assetClass: "DEW",
    system: "Adani–DRDO DEW System", deployment: "Vehicle Mounted",
    // PHYSICAL
    weight: "3000 kg", dimensions: "1400 mm", material: "Hardened steel launcher + composite rounds",
    endurance: "Continuous (vehicle powered)", range: 2.5,
    powerSource: "Vehicle 24 V + dedicated generator", peakPower: 15000,
    // SENSORS
    sensors: "EO/IR, Radar, Lidar", c2Link: "Encrypted C2",
    // ENGAGEMENT
    waveType: "DEW_BEAM", antennaGeometry: "Beam", distribution: "Centerline",
    behavior: "Hold", coverageAz: "N/A", coverageEl: "N/A",
    engagementMethod: "DEW", quantity: 4,
  },
  {
    id: "CD_009", systemId: "REF-CD-009", type: "Counter-Drone", name: "Paras Laser System",
    readiness: "Inactive", position: null,
    frequencyBand: "Directed Energy Beam", coverageRadius: 1500,
    azimuthSector: "N/A", elevationBand: "N/A", altitudeRange: "0–1500m",
    power: "5000W", engagementMode: "Assisted", responseTime: "N/A", energy: "100%",
    lockState: "Unlocked", antennaLobeGeometryId: "DEW_BEAM", deploymentMode: "Vehicle Mounted",
    // IDENTITY
    manufacturer: "Paras Aerospace", assetClass: "DEW",
    system: "Paras Laser System", deployment: "Vehicle Mounted",
    // PHYSICAL
    weight: "1800 kg", dimensions: "1000 mm", material: "Carbon fibre + aluminium",
    endurance: "Continuous (vehicle powered)", range: 1.5,
    powerSource: "Vehicle 24 V + battery bank", peakPower: 5000,
    // SENSORS
    sensors: "EO/IR, Lidar", c2Link: "Encrypted C2",
    // ENGAGEMENT
    waveType: "DEW_BEAM", antennaGeometry: "Beam", distribution: "Centerline",
    behavior: "Hold", coverageAz: "N/A", coverageEl: "N/A",
    engagementMethod: "DEW", quantity: 8,
  },
  {
    id: "CD_010", systemId: "REF-CD-010", type: "Counter-Drone", name: "Bhargavastra",
    readiness: "Inactive", position: null,
    frequencyBand: "Kinetic", coverageRadius: 5000,
    azimuthSector: "N/A", elevationBand: "N/A", altitudeRange: "0–5000m",
    power: "N/A", engagementMode: "Auto", responseTime: "N/A", energy: "100%",
    lockState: "Unlocked", antennaLobeGeometryId: "N/A", deploymentMode: "Vehicle Mounted",
    // IDENTITY
    manufacturer: "Solar Defence & Aerospace", assetClass: "Kinetic Interceptor",
    system: "Bhargavastra", deployment: "Vehicle Mounted",
    // PHYSICAL
    weight: "5000 kg", dimensions: "2200 mm", material: "Steel vehicle chassis",
    endurance: "Continuous (mains powered) · 12-round magazine", range: 5,
    powerSource: "Mains AC / vehicle 24 V", peakPower: 0,
    // SENSORS
    sensors: "Radar, EO/IR", c2Link: "Encrypted Fire Control",
    // ENGAGEMENT
    waveType: "N/A — KINETIC", antennaGeometry: "N/A", distribution: "N/A",
    behavior: "N/A", coverageAz: "N/A", coverageEl: "N/A",
    engagementMethod: "Kinetic", quantity: 15,
  },
  {
    id: "CD_011", systemId: "REF-CD-011", type: "Counter-Drone", name: "Nagastra-1",
    readiness: "Inactive", position: null,
    frequencyBand: "Encrypted RF", coverageRadius: 3000,
    azimuthSector: "N/A", elevationBand: "N/A", altitudeRange: "0–3000m",
    power: "N/A", engagementMode: "Manual", responseTime: "N/A", energy: "100%",
    lockState: "Unlocked", antennaLobeGeometryId: "N/A", deploymentMode: "Ground Launch",
    // IDENTITY
    manufacturer: "Solar Defence & Aerospace", assetClass: "Loitering Interceptor UAV",
    system: "Nagastra-1", deployment: "Ground Launch",
    // PHYSICAL
    weight: "2 kg", dimensions: "550 mm", material: "Aluminium chassis + polymer frame",
    endurance: "15 min", range: 3,
    powerSource: "LiPo battery", peakPower: 0,
    // SENSORS
    sensors: "EO/IR", c2Link: "Encrypted RF",
    // ENGAGEMENT
    waveType: "N/A", antennaGeometry: "N/A", distribution: "N/A",
    behavior: "N/A", coverageAz: "N/A", coverageEl: "N/A",
    engagementMethod: "Physical", quantity: 100,
    interceptMethod: "Physical (kamikaze)",
  },
  {
    id: "CD_012", systemId: "REF-CD-012", type: "Counter-Drone", name: "ASHWA C-UAS Vehicle",
    readiness: "Inactive", position: null,
    frequencyBand: "RF Composite / Multi-Band", coverageRadius: 5000,
    azimuthSector: "360°", elevationBand: "90°", altitudeRange: "0–5000m",
    power: "N/A", engagementMode: "Auto", responseTime: "N/A", energy: "100%",
    lockState: "Unlocked", antennaLobeGeometryId: "RF_COMPOSITE", deploymentMode: "Vehicle Mounted",
    // IDENTITY
    manufacturer: "BEL", assetClass: "Integrated C-UAS",
    system: "ASHWA C-UAS Vehicle", deployment: "Vehicle Mounted",
    // PHYSICAL
    weight: "4000 kg", dimensions: "—", material: "Hardened steel + aluminium masts",
    endurance: "Continuous (vehicle engine)", range: 5,
    powerSource: "Vehicle 24 V + generator", peakPower: 0,
    // SENSORS
    sensors: "Radar, EO/IR, RF", c2Link: "Encrypted C2",
    // ENGAGEMENT
    waveType: "RF_COMPOSITE", antennaGeometry: "Hemisphere", distribution: "Layered",
    behavior: "Hold", coverageAz: "360°", coverageEl: "90°",
    engagementMethod: "Jamming", quantity: 10,
  },
  {
    id: "CD_013", systemId: "REF-CD-013", type: "Counter-Drone", name: "SAMSAR Manpack Jammer",
    readiness: "Inactive", position: null,
    frequencyBand: "RF Directional", coverageRadius: 2000,
    azimuthSector: "40°", elevationBand: "30°", altitudeRange: "0–2000m",
    power: "600W", engagementMode: "Assisted", responseTime: "N/A", energy: "100%",
    lockState: "Unlocked", antennaLobeGeometryId: "RF_DIRECTIONAL", deploymentMode: "Manpack",
    // IDENTITY
    manufacturer: "BEL", assetClass: "RF Jammer",
    system: "SAMSAR Manpack Jammer", deployment: "Manpack",
    // PHYSICAL
    weight: "9.5 kg", dimensions: "900 mm", material: "Aluminium chassis · Polymer frame",
    endurance: "240 min", range: 2,
    powerSource: "Integrated LiPo battery", peakPower: 600,
    // SENSORS
    sensors: "None", c2Link: "N/A",
    // ENGAGEMENT
    waveType: "RF_DIRECTIONAL", antennaGeometry: "Cone", distribution: "Centerline",
    behavior: "Hold", coverageAz: "40°", coverageEl: "30°",
    engagementMethod: "Jamming", quantity: 60,
  },
  {
    id: "CD_014", systemId: "REF-CD-014", type: "Counter-Drone", name: "BEL LSTAR C-UAS",
    readiness: "Inactive", position: null,
    frequencyBand: "RF Composite / Multi-Band", coverageRadius: 5000,
    azimuthSector: "360°", elevationBand: "90°", altitudeRange: "0–5000m",
    power: "5000W", engagementMode: "Auto", responseTime: "N/A", energy: "100%",
    lockState: "Locked", antennaLobeGeometryId: "RF_COMPOSITE", deploymentMode: "Fixed",
    // IDENTITY
    manufacturer: "BEL", assetClass: "Integrated C-UAS",
    system: "BEL LSTAR C-UAS", deployment: "Fixed",
    // PHYSICAL
    weight: "—", dimensions: "—", material: "Hardened Steel · Aluminium Masts",
    endurance: "Continuous (Mains AC)", range: 5,
    powerSource: "Mains AC + UPS backup", peakPower: 5000,
    // SENSORS
    sensors: "Radar, EO/IR, RF", c2Link: "Encrypted C2, Multi-Band RF",
    // ENGAGEMENT
    waveType: "RF_COMPOSITE", antennaGeometry: "Hemisphere", distribution: "Layered",
    behavior: "Hold", coverageAz: "360°", coverageEl: "90°",
    engagementMethod: "Jamming", quantity: 6,
  },
];

// ===== DEFENDER DRONE ASSETS (PRD CC-CAT-01 Tab 3) =====
export const defenderDroneAssets: Asset[] = [
  {
    id: "DEF_INT_01", systemId: "SYS-DEF-001", type: "Defender", name: "Guardian Raptor",
    readiness: "Patrolling", position: { lat: 31.315, lng: 75.585 }, frequencyBand: "C-Band",
    coverageRadius: 5000, azimuthSector: "0°–360°", elevationBand: "0°–90°", altitudeRange: "0–3000m AGL",
    power: "N/A", engagementMode: "Auto", responseTime: "< 4s", energy: "95%",
    lockState: "Unlocked", antennaLobeGeometryId: "N/A", deploymentMode: "Airborne",
    system: "Guardian Raptor", assetClass: "Interceptor", range: 5, maxSpeed: "55 m/s",
    engagementModes: "Kinetic / Net Capture", swarmCapable: true,
    assignedOperator: "Lt. Thakur",
  },
  {
    id: "DEF_INT_02", systemId: "SYS-DEF-002", type: "Defender", name: "Sentinel Hawk",
    readiness: "Deployed", position: { lat: 31.325, lng: 75.575 }, frequencyBand: "C-Band",
    coverageRadius: 4000, azimuthSector: "0°–360°", elevationBand: "0°–90°", altitudeRange: "0–2500m AGL",
    power: "N/A", engagementMode: "Assisted", responseTime: "< 6s", energy: "82%",
    lockState: "Unlocked", antennaLobeGeometryId: "N/A", deploymentMode: "Airborne",
    system: "Sentinel Hawk", assetClass: "Patrol", range: 4, maxSpeed: "45 m/s",
    engagementModes: "RF Disruption / Kinetic", swarmCapable: true,
    assignedOperator: "Sgt. Reddy",
    atmosAiFlag: "Response time degraded — avg 12s vs target 6s",
  },
  {
    id: "DEF_INT_03", systemId: "SYS-DEF-003", type: "Defender", name: "Viper Shield",
    readiness: "Inactive", position: null, frequencyBand: "Ku-Band",
    coverageRadius: 3000, azimuthSector: "0°–360°", elevationBand: "0°–75°", altitudeRange: "0–2000m AGL",
    power: "N/A", engagementMode: "Manual", responseTime: "< 10s", energy: "100%",
    lockState: "Locked", antennaLobeGeometryId: "N/A", deploymentMode: "Airborne",
    system: "Viper Shield", assetClass: "Interceptor", range: 3, maxSpeed: "60 m/s",
    engagementModes: "Kinetic", swarmCapable: false,
    assignedOperator: "Cpl. Bhat",
  },
  {
    id: "DEF_PATROL_04", systemId: "SYS-DEF-004", type: "Defender", name: "Aegis Watcher",
    readiness: "Patrolling", position: { lat: 31.345, lng: 75.555 }, frequencyBand: "S-Band",
    coverageRadius: 6000, azimuthSector: "0°–360°", elevationBand: "0°–60°", altitudeRange: "50–4000m AGL",
    power: "N/A", engagementMode: "Assisted", responseTime: "< 5s", energy: "91%",
    lockState: "Unlocked", antennaLobeGeometryId: "N/A", deploymentMode: "Airborne",
    system: "Aegis Watcher", assetClass: "Patrol", range: 6, maxSpeed: "40 m/s",
    engagementModes: "RF Disruption / GNSS Spoof", swarmCapable: true,
    assignedOperator: "Lt. Chauhan",
  },
  {
    id: "DEF_SWARM_05", systemId: "SYS-DEF-005", type: "Defender", name: "Hornet Swarm Unit",
    readiness: "Inactive", position: null, frequencyBand: "C-Band",
    coverageRadius: 3500, azimuthSector: "0°–360°", elevationBand: "0°–90°", altitudeRange: "0–1500m AGL",
    power: "N/A", engagementMode: "Auto", responseTime: "< 3s", energy: "0%",
    lockState: "Locked", antennaLobeGeometryId: "N/A", deploymentMode: "Airborne",
    system: "Hornet Swarm", assetClass: "Swarm Interceptor", range: 3.5, maxSpeed: "50 m/s",
    engagementModes: "Kinetic / Net Capture / RF Disruption", swarmCapable: true,
    assignedOperator: "Maj. Pillai",
  },
  {
    id: "DEF_INT_06", systemId: "SYS-DEF-006", type: "Defender", name: "Talon Strike",
    readiness: "Patrolling", position: { lat: 31.335, lng: 75.565 }, frequencyBand: "X-Band",
    coverageRadius: 4500, azimuthSector: "0°–360°", elevationBand: "0°–85°", altitudeRange: "0–3500m AGL",
    power: "N/A", engagementMode: "Auto", responseTime: "< 2s", energy: "88%",
    lockState: "Unlocked", antennaLobeGeometryId: "N/A", deploymentMode: "Airborne",
    system: "Talon Strike", assetClass: "Interceptor", range: 4.5, maxSpeed: "65 m/s",
    engagementModes: "Kinetic", swarmCapable: false,
    assignedOperator: "Sgt. Dutta",
  },
];

/** Combined catalogue — operational + reference assets + defender drones */
export const fullCatalogue: Asset[] = [...assets, ...referenceCatalogueAssets, ...defenderDroneAssets];

// ===== NOTIFICATIONS (renamed from alerts) =====
export const notifications: Notification[] = [
  /* ── Tasks — actionable engagement / mission work routed to the operator ── */
  {
    id: "NTF_T01", type: "Mission Dispatched", category: "Task", severity: "Critical",
    title: "Intercept UAS-4421 — SE corridor",
    description: "Hostile DJI Matrice inbound on the SE corridor at 320 km/h. C-UAS MPCDS · Pathankot dispatched on Weapon Tight. Accept to begin engagement.",
    timestamp: "2026-06-13T09:48:00Z", relatedThreatId: "T_2319",
    acknowledged: false, requiresAck: true,
    location: "Pathankot AB · Sector 4",
  },
  {
    id: "NTF_T02", type: "Mission Dispatched", category: "Task", severity: "High",
    title: "Hold C-UAS Bravo — VP cluster B",
    description: "Maintain readiness over the Adampur VP cluster for the next 5 minutes pending threat evaluation. Bravo team.",
    timestamp: "2026-06-13T09:31:00Z",
    acknowledged: false, requiresAck: true,
    location: "Adampur AB · Sector 7",
  },
  {
    id: "NTF_T03", type: "Outcome", category: "Task", severity: "Medium",
    title: "Wasp III neutralised — submit AAR",
    description: "DSS · Pathankot engagement complete. Target neutralised in 1m 36s, no collateral. Submit AAR.",
    timestamp: "2026-06-13T08:57:00Z", relatedThreatId: "T_2316",
    acknowledged: false, requiresAck: false,
    location: "Pathankot AB · VP",
  },
  {
    id: "NTF_T04", type: "Mission Aborted", category: "Task", severity: "High",
    title: "Convoy escort aborted — re-task required",
    description: "Escort task aborted by Charlie team — target lost beyond engagement envelope. Re-tasking required.",
    timestamp: "2026-06-13T08:40:00Z",
    acknowledged: true, acknowledgedBy: "Maj S. Jadhav", requiresAck: false,
    location: "Jalandhar · Sector 7",
  },
  /* ── Warnings — informational system / situational alerts ── */
  {
    id: "NTF_W01", type: "Radar", category: "Warning", severity: "High",
    title: "Threat tracker drift — Sensor 17",
    description: "RADAR 344 reporting an 8s track drift against the fused picture. Cross-check with EO/IR before tasking.",
    timestamp: "2026-06-13T09:44:00Z",
    acknowledged: false, requiresAck: true,
    location: "Adampur · Sector 7",
  },
  {
    id: "NTF_W02", type: "Coverage Gap", category: "Warning", severity: "Critical",
    title: "Comms loss — Bravo grid",
    description: "30s uplink outage detected on the Bravo grid relay. Forwarding to the server is paused for 2 sensors.",
    timestamp: "2026-06-13T09:20:00Z",
    acknowledged: false, requiresAck: true,
    location: "Bravo grid",
  },
  {
    id: "NTF_W03", type: "Incursion", category: "Warning", severity: "High",
    title: "Geofence breach — restricted airspace zone D",
    description: "Friendly UAS Dagger-2 crossed the zone D boundary. Confirm clearance or recall.",
    timestamp: "2026-06-13T09:05:00Z",
    acknowledged: false, requiresAck: false,
    location: "Zone D",
  },
  {
    id: "NTF_W04", type: "RF", category: "Warning", severity: "Low",
    title: "EO/IR sensor 04 low battery — 9%",
    description: "EO 23 · Mukerian reporting 9% battery. Schedule a swap within the hour to avoid a coverage gap.",
    timestamp: "2026-06-13T08:30:00Z",
    acknowledged: true, acknowledgedBy: "Capt R. Nair", requiresAck: false,
    location: "Mukerian · Sector 9",
  },
  {
    id: "NTF_001", type: "Situation Report", severity: "High",
    title: "Situation Report INT_001 — Unknown Aerial Object",
    description: "Unidentified aerial object detected near Jalandhar perimeter NW-7. Confidence 72%. Awaiting AI evaluation.",
    timestamp: "2026-02-25T08:14:00Z", relatedThreatId: "T_2319",
    acknowledged: false, requiresAck: true,
    location: "Northern Command — L2",
  },
  {
    id: "NTF_002", type: "RF", severity: "Medium",
    title: "RF Anomaly — Eastern Corridor",
    description: "Abnormal RF signature detected at 5.8 GHz near sector E-12.",
    timestamp: "2026-02-25T07:42:00Z", relatedThreatId: "T_2320",
    acknowledged: true, acknowledgedBy: "Col. Arjun Mehta", requiresAck: false,
  },
  {
    id: "NTF_003", type: "Situation Report", severity: "Critical",
    title: "Situation Report INT_003 — Confirmed Hostile Swarm",
    description: "Hostile drone swarm confirmed at northern boundary. Immediate response required.",
    timestamp: "2026-02-25T06:30:00Z", relatedThreatId: "T_2318",
    acknowledged: true, acknowledgedBy: "Brig. Sanjay Rao", requiresAck: true,
  },
  {
    id: "NTF_004", type: "Deviation", severity: "High",
    title: "Frequency Drift Detected — Mission Trishul",
    description: "CD_JAMMER_01 reporting frequency drift outside allocated 5.8 GHz Block B. Deviation: +12 MHz from center.",
    timestamp: "2026-02-25T08:52:00Z", relatedMissionId: "M_1003",
    acknowledged: false, requiresAck: true,
    missionIdLabel: "DNR 2397", location: "Northern Command — L2",
    plannedStart: "2026-02-25T05:45:00Z", plannedEnd: "2026-02-25T06:15:00Z",
  },
  {
    id: "NTF_005", type: "Frequency Conflict", severity: "Medium",
    title: "Frequency Overlap — M_1002 / M_1003",
    description: "2.4 GHz Block A allocation for M_1002 conflicts with active M_1003 east sector transmission.",
    timestamp: "2026-02-25T08:26:00Z", relatedMissionId: "M_1002",
    acknowledged: false, requiresAck: false,
  },
  {
    id: "NTF_006", type: "Coverage Gap", severity: "Medium",
    title: "Coverage Gap — Sector SW-4",
    description: "Counter-drone coverage gap identified in sector SW-4. No operational assets within 3km radius.",
    timestamp: "2026-02-25T08:30:00Z",
    acknowledged: false, requiresAck: false,
  },
  {
    id: "NTF_007", type: "Outcome", severity: "Low",
    title: "Mission Bhairav ��� Threat Neutralized",
    description: "T_2318 successfully neutralized. Mission Bhairav completed. AAR pending.",
    timestamp: "2026-02-25T07:02:00Z", relatedMissionId: "M_1001", relatedThreatId: "T_2318",
    acknowledged: true, acknowledgedBy: "System", requiresAck: false,
  },
  {
    id: "NTF_008", type: "Incursion", severity: "High",
    title: "Airspace Incursion — Sector NE-2",
    description: "Unauthorized track detected entering restricted zone RZ-14. Speed 55 km/h, Alt 90m.",
    timestamp: "2026-02-25T08:48:00Z", relatedThreatId: "T_2319",
    acknowledged: false, requiresAck: true,
    location: "Northern Command — L2",
  },
  {
    id: "NTF_009", type: "Radar", severity: "Low",
    title: "Radar Track — Bird Flock",
    description: "Radar signature consistent with bird flock at sector SW-3.",
    timestamp: "2026-02-25T08:00:00Z",
    acknowledged: true, acknowledgedBy: "System", requiresAck: false,
  },
  // Intel AI events
  {
    id: "NTF_010", type: "Intel Linked", severity: "Medium",
    title: "Intel AI — Intel INT_R001 Linked to T_2319",
    description: "EDGE Intel AI has correlated radar track INT_R001 with existing Threat T_2319. Association score: 89%. Confidence increased to 78%.",
    timestamp: "2026-02-25T08:16:00Z", relatedThreatId: "T_2319",
    acknowledged: false, requiresAck: false,
  },
  {
    id: "NTF_011", type: "Threat Classified", severity: "High",
    title: "Intel AI — T_2322 Elevated to HIGH_CONFIDENCE_THREAT",
    description: "EDGE Intel AI has classified Threat T_2322 as HIGH_CONFIDENCE_THREAT. Severity score: 85. Multi-factor analysis confirms hostile intent with direct trajectory toward protected zone.",
    timestamp: "2026-02-25T09:29:00Z", relatedThreatId: "T_2322",
    acknowledged: false, requiresAck: true,
  },
  {
    id: "NTF_012", type: "Threat Updated", severity: "Medium",
    title: "Intel AI — T_2323 Track Lost",
    description: "Threat T_2323 track lost due to terrain masking. Last known position: 31.352°N, 75.528°E. Covariance envelope expanding. Recommend reacquisition scan.",
    timestamp: "2026-02-25T07:45:00Z", relatedThreatId: "T_2323",
    acknowledged: true, acknowledgedBy: "System", requiresAck: false,
  },
  // Strike AI events
  {
    id: "NTF_013", type: "Mission Dispatched", severity: "Critical",
    title: "Strike AI — Mission Bhairav Auto-Dispatched",
    description: "EDGE Strike AI has auto-dispatched Mission Bhairav for Threat T_2318. P(Neutralize): 92%. Assets: CD_INT_07 + CD_JAMMER_03. Abortable until 06:42 IST.",
    timestamp: "2026-02-25T06:40:00Z", relatedMissionId: "M_1001", relatedThreatId: "T_2318",
    acknowledged: true, acknowledgedBy: "Brig. Sanjay Rao", requiresAck: true,
    missionIdLabel: "DNR 2391", location: "Northern Command — L2",
    plannedStart: "2026-02-25T06:41:00Z", plannedEnd: "2026-02-25T07:06:00Z",
  },
  {
    id: "NTF_014", type: "Mission Dispatched", severity: "High",
    title: "Strike AI — Mission Sindoor Requires Review",
    description: "EDGE Strike AI has generated Mission Sindoor for Threat T_2319. P(Neutralize): 84%. Dispatch mode: REQUIRES_REVIEW. 2 feasibility checks flagged.",
    timestamp: "2026-02-25T08:20:00Z", relatedMissionId: "M_1002", relatedThreatId: "T_2319",
    acknowledged: false, requiresAck: true,
    missionIdLabel: "DNR 2395", location: "Northern Command — L2",
    plannedStart: "2026-02-25T08:30:00Z", plannedEnd: "2026-02-25T09:00:00Z",
  },
  {
    id: "NTF_015", type: "Intel Linked", severity: "Low",
    title: "Intel AI — INT_005 Rejected (Low Confidence)",
    description: "EDGE Intel AI has rejected Intel INT_005. Acoustic signature classified as bird flock with 95% probability. No threat object created.",
    timestamp: "2026-02-25T08:12:00Z",
    acknowledged: true, acknowledgedBy: "System", requiresAck: false,
  },
];

// ===== AARs =====
export const aars: AAR[] = [
  {
    id: "AAR_77", missionId: "M_1001", missionName: "Mission Bhairav", threatId: "T_2318",
    status: "Draft", finalizedBy: "", date: "2026-02-25",
    engagementSummary: {
      detectionTime: "06:30 IST", approvalTime: "06:40 IST",
      activationTime: "06:41 IST", neutralizationTime: "07:02 IST", totalDuration: "32 min",
    },
    assetUtilization: [
      { assetId: "CD_INT_07", energyConsumed: "12%", frequencyOccupancy: "2.4 GHz — 18 min", lobeActivationDuration: "21 min" },
      { assetId: "CD_JAMMER_03", energyConsumed: "35%", frequencyOccupancy: "5.8 GHz — 20 min", lobeActivationDuration: "20 min" },
    ],
    performanceMetrics: {
      detectionToDecision: "8 min", decisionToActivation: "3 min",
      timeToNeutralize: "21 min", successRate: "100%", deviations: 0,
    },
    predicted_vs_actual: {
      expected_neutralization_probability: 0.92,
      actual_outcome_state: "NEUTRALIZED",
      time_to_neutralize_predicted: "3m 00s",
      time_to_neutralize_actual: "21 min",
    },
    learning_signals: {
      strike_accuracy: "92% — predicted success matched actual outcome",
      sentinel_accuracy: "95% — classification confidence validated by engagement result",
      operator_feedback: {
        false_positive_flag: false,
        false_negative_flag: false,
        feedback_text: "Multi-asset engagement was effective. Swarm neutralized within expected parameters.",
      },
    },
    aiEvaluation: {
      recommendationAccuracy: "92% — optimal asset selection",
      alternateConfig: "Single-asset (CD_INT_07) could have achieved in ~28 min",
      modelAnnotation: "High-confidence engagement. No weight update required.",
    },
    commandRemarks: "",
  },
  {
    id: "AAR_76", missionId: "M_1005", missionName: "Mission Indra", threatId: "T_2318",
    status: "Archived", finalizedBy: "Col. Arjun Mehta", date: "2026-02-24",
    engagementSummary: {
      detectionTime: "13:40 IST", approvalTime: "13:55 IST",
      activationTime: "14:00 IST", neutralizationTime: "14:38 IST", totalDuration: "58 min",
    },
    assetUtilization: [
      { assetId: "CD_INT_07", energyConsumed: "22%", frequencyOccupancy: "2.4 GHz — 35 min", lobeActivationDuration: "38 min" },
    ],
    performanceMetrics: {
      detectionToDecision: "15 min", decisionToActivation: "5 min",
      timeToNeutralize: "38 min", successRate: "100%", deviations: 1,
    },
    predicted_vs_actual: {
      expected_neutralization_probability: 0.78,
      actual_outcome_state: "NEUTRALIZED",
      time_to_neutralize_predicted: "5m 00s",
      time_to_neutralize_actual: "38 min",
    },
    learning_signals: {
      strike_accuracy: "78% — single-asset predicted sub-optimal; actual confirmed slower engagement",
      sentinel_accuracy: "88% — initial classification ambiguity resolved after visual confirmation",
      operator_feedback: {
        false_positive_flag: false,
        false_negative_flag: false,
        feedback_text: "Delayed approval due to IFF ambiguity. Dual-asset would have been faster.",
      },
    },
    aiEvaluation: {
      recommendationAccuracy: "78% — single asset sub-optimal",
      alternateConfig: "Dual-asset recommended for 40% faster neutralization",
      modelAnnotation: "Moderate engagement. Weights adjusted +0.05.",
    },
    commandRemarks: "Delayed approval due to IFF ambiguity. Resolved after visual confirmation.",
  },
];

// ===== AUDIT EVENTS =====
export const auditEvents: AuditEvent[] = [
  { id: "AUD_001", timestamp: "2026-02-25T08:14:00Z", userId: "SYS", role: "Command Planner", action: "SITREP_RECEIVED", entityType: "Notification", entityId: "NTF_001", stateTransition: "— → New", details: "SITREP INT_001 ingested from Sgt. Ravi Kumar" },
  { id: "AUD_002", timestamp: "2026-02-25T08:20:00Z", userId: "AI_ENGINE", role: "Command Planner", action: "THREAT_EVALUATED", entityType: "Threat", entityId: "T_2319", stateTransition: "New → Tracking", details: "AI correlated INT_001 → T_2319. Risk: 78, Priority: High" },
  { id: "AUD_003", timestamp: "2026-02-25T08:20:00Z", userId: "AI_ENGINE", role: "Command Planner", action: "SUGGESTION_GENERATED", entityType: "Mission", entityId: "AISUG_9", stateTransition: "— → Pending", details: "AI suggestion AISUG_9 for T_2319. Assets: CD_JAMMER_02 + CD_INT_07" },
  { id: "AUD_004", timestamp: "2026-02-25T08:25:00Z", userId: "USR_001", role: "Command Planner", action: "MISSION_DECLARED", entityType: "Mission", entityId: "M_1002", stateTransition: "— → Declared", details: "Mission Sindoor declared by Col. Arjun Mehta" },
  { id: "AUD_005", timestamp: "2026-02-25T08:25:01Z", userId: "SYS", role: "Command Planner", action: "VALIDATION_RUN", entityType: "Mission", entityId: "M_1002", stateTransition: "Declared → Conflicts", details: "2 conflicts: FREQUENCY_CONFLICT, SPATIAL_WARNING" },
  { id: "AUD_006", timestamp: "2026-02-25T06:40:00Z", userId: "USR_002", role: "Command Authority", action: "MISSION_APPROVED", entityType: "Mission", entityId: "M_1001", stateTransition: "Declared → Approved", details: "Mission Bhairav approved by Brig. Sanjay Rao. MFA verified." },
  { id: "AUD_007", timestamp: "2026-02-25T07:02:00Z", userId: "USR_003", role: "Command Planner", action: "THREAT_NEUTRALIZED", entityType: "Threat", entityId: "T_2318", stateTransition: "Engaged → Neutralized", details: "Threat T_2318 neutralized during Mission Bhairav" },
  { id: "AUD_008", timestamp: "2026-02-25T07:05:00Z", userId: "USR_001", role: "Command Planner", action: "MISSION_COMPLETED", entityType: "Mission", entityId: "M_1001", stateTransition: "Neutralized → Completed", details: "Mission Bhairav completed. AAR_77 triggered." },
  { id: "AUD_009", timestamp: "2026-02-25T08:52:00Z", userId: "SYS", role: "Command Planner", action: "DEVIATION_DETECTED", entityType: "Mission", entityId: "M_1003", stateTransition: "Active → Active (Deviation)", details: "Frequency drift on CD_JAMMER_01. +12 MHz from center." },
  { id: "AUD_010", timestamp: "2026-02-25T08:42:00Z", userId: "USR_002", role: "Command Authority", action: "MISSION_APPROVED", entityType: "Mission", entityId: "M_1003", stateTransition: "Declared → Approved", details: "Mission Trishul approved by Brig. Sanjay Rao. MFA verified." },
];

// ===== SIMULATOR SCENARIOS =====
export const simulatorScenarios: SimulatorScenario[] = [
  { id: "SIM_001", name: "Single Drone Incursion", description: "Single unknown drone approaches from NW corridor. Practice detection-to-neutralization workflow.", threatCount: 1, duration: "15 min", difficulty: "Easy" },
  { id: "SIM_002", name: "Swarm Attack — Northern Sector", description: "Coordinated 3-drone swarm from northern boundary. Multi-asset engagement required.", threatCount: 3, duration: "25 min", difficulty: "Hard", lastRun: "2026-02-24T10:00:00Z" },
  { id: "SIM_003", name: "Frequency Conflict Resolution", description: "Overlapping frequency allocations during dual-mission scenario. Practice conflict resolution.", threatCount: 2, duration: "20 min", difficulty: "Medium" },
  { id: "SIM_004", name: "IFF Ambiguity Drill", description: "Unknown track with ambiguous IFF. Practice escalation and authority workflows.", threatCount: 1, duration: "10 min", difficulty: "Medium" },
];

// ===== OPERATIONAL TEMPO DATA (last 6 hours) =====
export const operationalTempoData = [
  { hour: "03:00", sitreps: 1, evaluations: 0, approvals: 0, activations: 0, neutralizations: 0 },
  { hour: "04:00", sitreps: 1, evaluations: 0, approvals: 0, activations: 0, neutralizations: 0 },
  { hour: "05:00", sitreps: 0, evaluations: 1, approvals: 0, activations: 0, neutralizations: 0 },
  { hour: "06:00", sitreps: 2, evaluations: 2, approvals: 1, activations: 1, neutralizations: 0 },
  { hour: "07:00", sitreps: 1, evaluations: 1, approvals: 1, activations: 1, neutralizations: 1 },
  { hour: "08:00", sitreps: 3, evaluations: 2, approvals: 1, activations: 1, neutralizations: 0 },
];

// ===== DECISION FUNNEL DATA =====
export const decisionFunnelData = [
  { stage: "Detected", count: 12, medianTime: "—" },
  { stage: "Evaluated", count: 10, medianTime: "6 min" },
  { stage: "Declared", count: 8, medianTime: "5 min" },
  { stage: "Approved", count: 6, medianTime: "4 min" },
  { stage: "Active", count: 5, medianTime: "2 min" },
  { stage: "Completed", count: 4, medianTime: "21 min" },
];

// ===== ZONE HEAT DATA =====
export const zoneHeatData = [
  { zone: "NW-7", threats: 3, lat: 31.340, lng: 75.540 },
  { zone: "NE-2", threats: 2, lat: 31.335, lng: 75.600 },
  { zone: "E-12", threats: 1, lat: 31.298, lng: 75.620 },
  { zone: "SW-3", threats: 0, lat: 31.290, lng: 75.540 },
  { zone: "SE-5", threats: 1, lat: 31.285, lng: 75.590 },
  { zone: "N-1", threats: 4, lat: 31.355, lng: 75.570 },
  { zone: "W-8", threats: 1, lat: 31.315, lng: 75.520 },
  { zone: "C-0", threats: 0, lat: 31.320, lng: 75.570 },
  { zone: "S-6", threats: 0, lat: 31.280, lng: 75.560 },
];

// ===== HELPERS =====
export function formatTimestamp(ts: string): string {
  const d = new Date(ts);
  return d.toLocaleDateString("en-GB", {
    day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata",
  })
    + " · "
    + d.toLocaleTimeString("en-IN", {
      hour: "2-digit", minute: "2-digit", second: "2-digit",
      hour12: false, timeZone: "Asia/Kolkata",
    });
}

export function formatTimeOnly(ts: string): string {
  const d = new Date(ts);
  return d.toLocaleString("en-IN", {
    hour: "2-digit", minute: "2-digit",
    hour12: false, timeZone: "Asia/Kolkata",
  });
}

/** Returns a CSS-variable-based style object for severity indicators */
export function getSeverityStyle(severity: string): { bg: string; text: string; border: string } {
  switch (severity) {
    case "Critical": return { bg: "var(--badge-error-bg)", text: "var(--badge-error-text)", border: "var(--badge-error-border)" };
    case "High": return { bg: "var(--badge-warning-bg)", text: "var(--badge-warning-text)", border: "var(--badge-warning-border)" };
    case "Medium": return { bg: "var(--badge-purple-bg)", text: "var(--badge-purple-text)", border: "var(--badge-purple-border)" };
    case "Low": return { bg: "var(--badge-success-bg)", text: "var(--badge-success-text)", border: "var(--badge-success-border)" };
    default: return { bg: "var(--badge-gray-bg)", text: "var(--badge-gray-text)", border: "var(--badge-gray-border)" };
  }
}

/** @deprecated Use StatusBadge component with severityToColor() instead. Kept for backward compat. */
export function getSeverityColor(severity: string): string {
  const s = getSeverityStyle(severity);
  return `severity-${severity.toLowerCase()}`;
}

/** Returns a CSS-variable-based style object for status indicators */
export function getStatusStyle(status: string): { bg: string; text: string; border: string } {
  switch (status) {
    case "Detected":
    case "Archived":
    case "Draft":
    case "Lost":
      return { bg: "var(--badge-gray-bg)", text: "var(--badge-gray-text)", border: "var(--badge-gray-border)" };
    case "Evaluated":
    case "Medium":
      return { bg: "var(--badge-purple-bg)", text: "var(--badge-purple-text)", border: "var(--badge-purple-border)" };
    case "Declared":
    case "Patrolling":
    case "Ready for Approval":
    case "Escalated":
      return { bg: "var(--badge-warning-bg)", text: "var(--badge-warning-text)", border: "var(--badge-warning-border)" };
    case "Approved":
    case "Finalized":
    case "Deployed":
    case "Deploying":
    case "Tracking":
      return { bg: "var(--badge-info-bg)", text: "var(--badge-info-text)", border: "var(--badge-info-border)" };
    case "Active":
    case "Completed":
    case "Neutralized":
      return { bg: "var(--badge-success-bg)", text: "var(--badge-success-text)", border: "var(--badge-success-border)" };
    case "Rejected":
    case "UNDER_ENGAGEMENT":
    case "Engaging":
    case "Failed":
      return { bg: "var(--badge-error-bg)", text: "var(--badge-error-text)", border: "var(--badge-error-border)" };
    default:
      return { bg: "var(--badge-gray-bg)", text: "var(--badge-gray-text)", border: "var(--badge-gray-border)" };
  }
}

/** @deprecated Use StatusBadge component with statusToColor() instead. Kept for backward compat. */
export function getStatusColor(status: string): string {
  return `status-${status.toLowerCase().replace(/\s+/g, "-")}`;
}

/** Returns a CSS-variable-based style object for readiness indicators */
export function getReadinessStyle(status: ReadinessStatus): { bg: string; text: string; border: string } {
  switch (status) {
    case "Engaging": return { bg: "var(--badge-error-bg)", text: "var(--badge-error-text)", border: "var(--badge-error-border)" };
    case "Deployed": return { bg: "var(--badge-success-bg)", text: "var(--badge-success-text)", border: "var(--badge-success-border)" };
    case "Deploying": return { bg: "var(--badge-info-bg)", text: "var(--badge-info-text)", border: "var(--badge-info-border)" };
    case "Patrolling": return { bg: "var(--badge-warning-bg)", text: "var(--badge-warning-text)", border: "var(--badge-warning-border)" };
    case "Inactive": return { bg: "var(--badge-gray-bg)", text: "var(--badge-gray-text)", border: "var(--badge-gray-border)" };
    default: return { bg: "var(--badge-gray-bg)", text: "var(--badge-gray-text)", border: "var(--badge-gray-border)" };
  }
}

/** @deprecated Use StatusBadge component with readinessToColor(). Kept for backward compat. */
export function getReadinessColor(status: ReadinessStatus): string {
  return `readiness-${status.toLowerCase()}`;
}

/** Returns a CSS-variable-based style object for priority indicators */
export function getPriorityStyle(tier: string): { bg: string; text: string; border: string } {
  switch (tier) {
    case "Critical": return { bg: "var(--badge-error-bg)", text: "var(--badge-error-text)", border: "var(--badge-error-border)" };
    case "High": return { bg: "var(--badge-warning-bg)", text: "var(--badge-warning-text)", border: "var(--badge-warning-border)" };
    case "Medium": return { bg: "var(--badge-purple-bg)", text: "var(--badge-purple-text)", border: "var(--badge-purple-border)" };
    case "Low": return { bg: "var(--badge-cyan-bg)", text: "var(--badge-cyan-text)", border: "var(--badge-cyan-border)" };
    default: return { bg: "var(--badge-gray-bg)", text: "var(--badge-gray-text)", border: "var(--badge-gray-border)" };
  }
}

/** @deprecated Use StatusBadge component with priorityToColor(). Kept for backward compat. */
export function getPriorityColor(tier: string): string {
  return `priority-${tier.toLowerCase()}`;
}

// ===== REPORTS =====
export type ReportType = "Situation Report" | "Mission Report" | "System";
export type ReportStatus = "Under AI Eval" | "Linked" | "Finalized" | "Archived" | "Draft" | "Detected";
export type ReportSource = "Human" | "System" | "AI";

export interface Report {
  id: string;
  type: ReportType;
  reportId: string;
  shortName: string;
  locationLabel: string;
  linkedEntityId: string;
  linkedEntityLabel: string;
  title: string;
  severity: "Critical" | "High" | "Medium" | "Low";
  status: ReportStatus;
  createdAt: string;
  source: ReportSource;
  sitrepData?: {
    observedAt: string;
    location: { lat: number; lng: number };
    classification: ThreatClassification;
    threatType: string;
    confidence: number;
    operatorId: string;
    operatorName: string;
    unitId: string;
    checklistItems: string[];
    notes: string;
    mediaCount: { images: number; video: number; audio: number };
    linkedThreatId: string | null;
    linkedMissionId: string | null;
    linkedMissionName: string | null;
    aiRiskScore: number | null;
    correlatedSources: string[];
    suggestedMission: string | null;
  };
  aarData?: {
    missionId: string;
    missionName: string;
    threatId: string;
    outcome: string;
    method: string;
    engagementSummary: {
      detectionTime: string;
      approvalTime: string;
      activationTime: string;
      neutralizationTime: string;
      totalDuration: string;
    };
    commandRemarks: string;
    operatorRemarks: string;
    utilization: {
      assetId: string;
      energyConsumed: string;
      frequencyOccupancy: string;
      lobeActivationDuration: string;
    }[];
    performanceMetrics: {
      detectionToDecision: string;
      decisionToActivation: string;
      timeToNeutralize: string;
      deviations: number;
    };
    assignedAssets: string[];
    finalizedBy: string;
  };
  systemData?: {
    summary: string;
    period: string;
    findings: { label: string; value: string }[];
  };
  auditTrail: { timestamp: string; actor: string; action: string }[];
}

export const reports: Report[] = [
  {
    id: "RPT_001",
    type: "Situation Report",
    reportId: "INT_001",
    shortName: "UAV Detection",
    locationLabel: "Jalandhar NW-7",
    linkedEntityId: "T_2319",
    linkedEntityLabel: "Threat T_2319",
    title: "Unknown aerial object detected — Jalandhar NW-7",
    severity: "High",
    status: "Linked",
    createdAt: "2026-02-25T08:14:00Z",
    source: "Human",
    sitrepData: {
      observedAt: "2026-02-25T08:14:00Z",
      location: { lat: 31.326, lng: 75.576 },
      classification: "Unknown",
      threatType: "Unidentified Aerial Vehicle",
      confidence: 72,
      operatorId: "PER_002",
      operatorName: "Sgt. Ravi Kumar",
      unitId: "33 AD Bde",
      checklistItems: [
        "Visual contact confirmed",
        "Radar correlation pending",
        "RF signature captured",
        "Photo evidence collected",
      ],
      notes: "Erratic movement pattern at low altitude. Possible reconnaissance UAV. No IFF response.",
      mediaCount: { images: 3, video: 1, audio: 0 },
      linkedThreatId: "T_2319",
      linkedMissionId: "M_1002",
      linkedMissionName: "Mission Sindoor",
      aiRiskScore: 78,
      correlatedSources: ["Radar Track R-441", "RF Anomaly RF-88"],
      suggestedMission: "Mission Sindoor (M_1002)",
    },
    auditTrail: [
      { timestamp: "2026-02-25T08:14:00Z", actor: "Sgt. Ravi Kumar", action: "Report created" },
      { timestamp: "2026-02-25T08:16:00Z", actor: "System", action: "Media attachments uploaded" },
      { timestamp: "2026-02-25T08:20:00Z", actor: "AI Engine", action: "AI evaluation completed — Risk 78" },
      { timestamp: "2026-02-25T08:20:30Z", actor: "System", action: "Linked to Threat T_2319" },
      { timestamp: "2026-02-25T08:25:00Z", actor: "Col. Arjun Mehta", action: "Acknowledged" },
      { timestamp: "2026-02-25T08:25:30Z", actor: "Col. Arjun Mehta", action: "Mission Sindoor declared from this report" },
    ],
  },
  {
    id: "RPT_002",
    type: "Situation Report",
    reportId: "INT_002",
    shortName: "RF Anomaly",
    locationLabel: "Eastern Corridor E-12",
    linkedEntityId: "T_2320",
    linkedEntityLabel: "Threat T_2320",
    title: "RF anomaly — eastern approach corridor",
    severity: "Medium",
    status: "Under AI Eval",
    createdAt: "2026-02-25T07:42:00Z",
    source: "Human",
    sitrepData: {
      observedAt: "2026-02-25T07:42:00Z",
      location: { lat: 31.298, lng: 75.612 },
      classification: "Unknown",
      threatType: "RF Anomaly / Possible Drone",
      confidence: 58,
      operatorId: "PER_003",
      operatorName: "Cpl. Priya Singh",
      unitId: "33 AD Bde",
      checklistItems: [
        "RF signature captured",
        "Radar correlation in progress",
        "No visual contact",
      ],
      notes: "Abnormal RF signature detected at 5.8 GHz near sector E-12. Consistent with commercial drone controller.",
      mediaCount: { images: 0, video: 0, audio: 1 },
      linkedThreatId: "T_2320",
      linkedMissionId: null,
      linkedMissionName: null,
      aiRiskScore: null,
      correlatedSources: ["RF Scan RF-92"],
      suggestedMission: null,
    },
    auditTrail: [
      { timestamp: "2026-02-25T07:42:00Z", actor: "Cpl. Priya Singh", action: "Report created" },
      { timestamp: "2026-02-25T07:44:00Z", actor: "System", action: "Audio attachment uploaded" },
      { timestamp: "2026-02-25T07:45:00Z", actor: "System", action: "AI evaluation queued" },
    ],
  },
  {
    id: "RPT_003",
    type: "Situation Report",
    reportId: "INT_003",
    shortName: "Drone Swarm",
    locationLabel: "Northern Boundary",
    linkedEntityId: "T_2318",
    linkedEntityLabel: "Threat T_2318",
    title: "Confirmed hostile drone swarm — northern boundary",
    severity: "Critical",
    status: "Linked",
    createdAt: "2026-02-25T06:30:00Z",
    source: "Human",
    sitrepData: {
      observedAt: "2026-02-25T06:30:00Z",
      location: { lat: 31.345, lng: 75.534 },
      classification: "Hostile",
      threatType: "Drone Swarm (3+ tracks)",
      confidence: 91,
      operatorId: "PER_001",
      operatorName: "Lt. Vikram Nair",
      unitId: "33 AD Bde",
      checklistItems: [
        "Visual contact confirmed",
        "Radar correlation confirmed",
        "RF signature captured",
        "Photo + video evidence collected",
        "IFF negative — classified Hostile",
      ],
      notes: "Multiple tracks correlating at northern boundary. Coordinated movement pattern suggests swarm operation.",
      mediaCount: { images: 5, video: 2, audio: 0 },
      linkedThreatId: "T_2318",
      linkedMissionId: "M_1001",
      linkedMissionName: "Mission Bhairav",
      aiRiskScore: 95,
      correlatedSources: ["Radar Track R-438", "Radar Track R-439", "RF Anomaly RF-85", "Optical Sensor OS-12"],
      suggestedMission: "Mission Bhairav (M_1001)",
    },
    auditTrail: [
      { timestamp: "2026-02-25T06:30:00Z", actor: "Lt. Vikram Nair", action: "Report created" },
      { timestamp: "2026-02-25T06:32:00Z", actor: "System", action: "Media attachments uploaded" },
      { timestamp: "2026-02-25T06:35:00Z", actor: "AI Engine", action: "AI evaluation completed — Risk 95" },
      { timestamp: "2026-02-25T06:35:30Z", actor: "System", action: "Linked to Threat T_2318" },
      { timestamp: "2026-02-25T06:38:00Z", actor: "Col. Arjun Mehta", action: "Mission Bhairav declared" },
      { timestamp: "2026-02-25T07:05:00Z", actor: "System", action: "Mission Bhairav completed — threat neutralized" },
    ],
  },
  {
    id: "RPT_004",
    type: "Mission Report",
    reportId: "AAR_77",
    shortName: "After Action Report",
    locationLabel: "Northern Boundary",
    linkedEntityId: "M_1001",
    linkedEntityLabel: "Mission Bhairav",
    title: "After Action Report — Mission Bhairav",
    severity: "High",
    status: "Draft",
    createdAt: "2026-02-25T07:10:00Z",
    source: "System",
    aarData: {
      missionId: "M_1001",
      missionName: "Mission Bhairav",
      threatId: "T_2318",
      outcome: "Neutralized",
      method: "Jamming + Kinetic Intercept",
      engagementSummary: {
        detectionTime: "06:30 IST",
        approvalTime: "06:40 IST",
        activationTime: "06:41 IST",
        neutralizationTime: "07:02 IST",
        totalDuration: "32 min",
      },
      commandRemarks: "Effective response. Dual-asset engagement proved optimal for swarm scenario.",
      operatorRemarks: "Jamming disrupted swarm coordination within 8 minutes. Kinetic intercept engaged lead drone at 06:55.",
      utilization: [
        { assetId: "CD_INT_07", energyConsumed: "12%", frequencyOccupancy: "2.4 GHz — 18 min", lobeActivationDuration: "21 min" },
        { assetId: "CD_JAMMER_03", energyConsumed: "35%", frequencyOccupancy: "5.8 GHz — 20 min", lobeActivationDuration: "20 min" },
      ],
      performanceMetrics: {
        detectionToDecision: "8 min",
        decisionToActivation: "3 min",
        timeToNeutralize: "21 min",
        deviations: 0,
      },
      assignedAssets: ["CD_INT_07", "CD_JAMMER_03"],
      finalizedBy: "",
    },
    auditTrail: [
      { timestamp: "2026-02-25T07:05:00Z", actor: "System", action: "AAR auto-generated on mission completion" },
      { timestamp: "2026-02-25T07:10:00Z", actor: "System", action: "Performance metrics computed" },
      { timestamp: "2026-02-25T07:12:00Z", actor: "System", action: "Asset utilization data compiled" },
    ],
  },
  {
    id: "RPT_005",
    type: "Mission Report",
    reportId: "AAR_76",
    shortName: "After Action Report",
    locationLabel: "Jalandhar Sector",
    linkedEntityId: "M_1005",
    linkedEntityLabel: "Mission Indra",
    title: "After Action Report — Mission Indra",
    severity: "Medium",
    status: "Archived",
    createdAt: "2026-02-24T15:00:00Z",
    source: "System",
    aarData: {
      missionId: "M_1005",
      missionName: "Mission Indra",
      threatId: "T_2318",
      outcome: "Neutralized",
      method: "Kinetic Intercept",
      engagementSummary: {
        detectionTime: "13:40 IST",
        approvalTime: "13:55 IST",
        activationTime: "14:00 IST",
        neutralizationTime: "14:38 IST",
        totalDuration: "58 min",
      },
      commandRemarks: "Delayed approval due to IFF ambiguity. Resolved after visual confirmation.",
      operatorRemarks: "Single-asset engagement. Longer neutralization time due to target evasion maneuvers.",
      utilization: [
        { assetId: "CD_INT_07", energyConsumed: "22%", frequencyOccupancy: "2.4 GHz — 35 min", lobeActivationDuration: "38 min" },
      ],
      performanceMetrics: {
        detectionToDecision: "15 min",
        decisionToActivation: "5 min",
        timeToNeutralize: "38 min",
        deviations: 1,
      },
      assignedAssets: ["CD_INT_07"],
      finalizedBy: "Col. Arjun Mehta",
    },
    auditTrail: [
      { timestamp: "2026-02-24T14:45:00Z", actor: "System", action: "AAR auto-generated" },
      { timestamp: "2026-02-24T14:50:00Z", actor: "Col. Arjun Mehta", action: "Command remarks added" },
      { timestamp: "2026-02-24T15:00:00Z", actor: "Col. Arjun Mehta", action: "Report finalized and archived" },
    ],
  },
  {
    id: "RPT_006",
    type: "System",
    reportId: "SYS_001",
    shortName: "Coverage Gap Summary",
    locationLabel: "Jalandhar Sector",
    linkedEntityId: "",
    linkedEntityLabel: "—",
    title: "Coverage Gap Summary — 24H",
    severity: "Medium",
    status: "Finalized",
    createdAt: "2026-02-25T06:00:00Z",
    source: "System",
    systemData: {
      summary: "Automated 24-hour coverage gap analysis for the Jalandhar Sector. Identifies spatial zones with no counter-drone coverage within 3km radius.",
      period: "24 Feb 2026 06:00 IST – 25 Feb 2026 06:00 IST",
      findings: [
        { label: "Total zones analysed", value: "9" },
        { label: "Zones with coverage gaps", value: "2 (SW-4, S-6)" },
        { label: "Max gap duration", value: "4h 12m (SW-4)" },
        { label: "Assets affected", value: "DR_SURV_02 (Maintenance)" },
        { label: "Recommendation", value: "Redeploy CD_INT_08 to SW-4 corridor" },
      ],
    },
    auditTrail: [
      { timestamp: "2026-02-25T06:00:00Z", actor: "System", action: "Automated report generated" },
      { timestamp: "2026-02-25T06:01:00Z", actor: "System", action: "Report finalized" },
    ],
  },
  {
    id: "RPT_007",
    type: "System",
    reportId: "SYS_002",
    shortName: "Frequency Conflict",
    locationLabel: "Jalandhar Sector",
    linkedEntityId: "",
    linkedEntityLabel: "—",
    title: "Frequency Conflict Summary — 7D",
    severity: "Low",
    status: "Finalized",
    createdAt: "2026-02-25T00:00:00Z",
    source: "System",
    systemData: {
      summary: "Weekly frequency conflict summary for the Jalandhar Sector. Identifies overlapping frequency allocations across active and planned missions.",
      period: "18 Feb 2026 – 25 Feb 2026",
      findings: [
        { label: "Total conflicts detected", value: "3" },
        { label: "Resolved automatically", value: "1" },
        { label: "Resolved manually", value: "1" },
        { label: "Pending resolution", value: "1 (M_1002 / M_1003 overlap)" },
        { label: "Most contested band", value: "2.4 GHz Block A" },
      ],
    },
    auditTrail: [
      { timestamp: "2026-02-25T00:00:00Z", actor: "System", action: "Weekly report generated" },
    ],
  },
];

export const MISSION_STATES_CHAIN = [
  "Detected", "Evaluated", "Declared", "Approved", "Active", "Neutralized", "Completed", "Archived"
] as const;

export const MISSION_STATES_BRANCH = ["Rejected", "Escalated", "Expired"] as const;

// ===== PERSONNEL =====
export interface Personnel {
  id: string;
  name: string;
  role: string;
  unit: string;
  status: "Available" | "Busy" | "Offline";
  callsign: string;
}

export const personnel: Personnel[] = [
  { id: "PER_001", name: "Lt. Vikram Nair", role: "Mission Operator", unit: "33 AD Bde", status: "Available", callsign: "VIPER-1" },
  { id: "PER_002", name: "Sgt. Ravi Kumar", role: "Sensor Operator", unit: "33 AD Bde", status: "Available", callsign: "HAWK-3" },
  { id: "PER_003", name: "Cpl. Priya Singh", role: "Mission Operator", unit: "33 AD Bde", status: "Busy", callsign: "FALCON-2" },
  { id: "PER_004", name: "Maj. Deepak Tiwari", role: "Senior Operator", unit: "Western Command HQ", status: "Available", callsign: "EAGLE-1" },
  { id: "PER_005", name: "Hav. Suresh Patel", role: "Sensor Operator", unit: "33 AD Bde", status: "Offline", callsign: "OWL-4" },
];

// ===== ASSET USAGE HISTORY =====
export interface AssetMissionUsage {
  missionName: string;
  missionId: string;
  threatId: string;
  state: string;
  dateTime: string;
  role: "Primary" | "Secondary";
}

export const assetUsageHistory: Record<string, AssetMissionUsage[]> = {
  CD_JAMMER_02: [
    { missionName: "Mission Sindoor", missionId: "M_1002", threatId: "T_2319", state: "Declared", dateTime: "2026-02-25T08:25:00Z", role: "Primary" },
    { missionName: "Mission Garuda", missionId: "M_1004", threatId: "T_2319", state: "Declared", dateTime: "2026-02-25T08:28:00Z", role: "Secondary" },
    { missionName: "Mission Agni", missionId: "M_0995", threatId: "T_2310", state: "Completed", dateTime: "2026-02-23T14:30:00Z", role: "Primary" },
    { missionName: "Mission Rudra", missionId: "M_0991", threatId: "T_2305", state: "Completed", dateTime: "2026-02-22T10:15:00Z", role: "Primary" },
    { missionName: "Mission Shakti", missionId: "M_0988", threatId: "T_2299", state: "Archived", dateTime: "2026-02-21T16:45:00Z", role: "Secondary" },
    { missionName: "Mission Pavan", missionId: "M_0982", threatId: "T_2290", state: "Completed", dateTime: "2026-02-20T09:20:00Z", role: "Primary" },
    { missionName: "Mission Tejas", missionId: "M_0975", threatId: "T_2281", state: "Completed", dateTime: "2026-02-19T11:00:00Z", role: "Primary" },
    { missionName: "Mission Pinaka", missionId: "M_0968", threatId: "T_2270", state: "Archived", dateTime: "2026-02-18T08:30:00Z", role: "Secondary" },
    { missionName: "Mission Pralay", missionId: "M_0960", threatId: "T_2261", state: "Completed", dateTime: "2026-02-17T15:10:00Z", role: "Primary" },
    { missionName: "Mission Astra", missionId: "M_0952", threatId: "T_2250", state: "Archived", dateTime: "2026-02-16T12:00:00Z", role: "Secondary" },
  ],
  CD_INT_07: [
    { missionName: "Mission Bhairav", missionId: "M_1001", threatId: "T_2318", state: "Completed", dateTime: "2026-02-25T07:05:00Z", role: "Primary" },
    { missionName: "Mission Sindoor", missionId: "M_1002", threatId: "T_2319", state: "Declared", dateTime: "2026-02-25T08:25:00Z", role: "Secondary" },
    { missionName: "Mission Indra", missionId: "M_1005", threatId: "T_2318", state: "Archived", dateTime: "2026-02-24T15:00:00Z", role: "Primary" },
    { missionName: "Mission Agni", missionId: "M_0995", threatId: "T_2310", state: "Completed", dateTime: "2026-02-23T14:30:00Z", role: "Secondary" },
    { missionName: "Mission Rudra", missionId: "M_0991", threatId: "T_2305", state: "Completed", dateTime: "2026-02-22T10:15:00Z", role: "Primary" },
    { missionName: "Mission Shakti", missionId: "M_0988", threatId: "T_2299", state: "Archived", dateTime: "2026-02-21T16:45:00Z", role: "Primary" },
    { missionName: "Mission Pavan", missionId: "M_0982", threatId: "T_2290", state: "Completed", dateTime: "2026-02-20T09:20:00Z", role: "Secondary" },
    { missionName: "Mission Tejas", missionId: "M_0975", threatId: "T_2281", state: "Completed", dateTime: "2026-02-19T11:00:00Z", role: "Primary" },
    { missionName: "Mission Pinaka", missionId: "M_0968", threatId: "T_2270", state: "Archived", dateTime: "2026-02-18T08:30:00Z", role: "Primary" },
    { missionName: "Mission Pralay", missionId: "M_0960", threatId: "T_2261", state: "Completed", dateTime: "2026-02-17T15:10:00Z", role: "Secondary" },
  ],
  CD_JAMMER_01: [
    { missionName: "Mission Trishul", missionId: "M_1003", threatId: "T_2320", state: "Active", dateTime: "2026-02-25T08:45:00Z", role: "Primary" },
    { missionName: "Mission Agni", missionId: "M_0995", threatId: "T_2310", state: "Completed", dateTime: "2026-02-23T14:30:00Z", role: "Secondary" },
    { missionName: "Mission Pavan", missionId: "M_0982", threatId: "T_2290", state: "Completed", dateTime: "2026-02-20T09:20:00Z", role: "Primary" },
    { missionName: "Mission Tejas", missionId: "M_0975", threatId: "T_2281", state: "Completed", dateTime: "2026-02-19T11:00:00Z", role: "Secondary" },
    { missionName: "Mission Pralay", missionId: "M_0960", threatId: "T_2261", state: "Completed", dateTime: "2026-02-17T15:10:00Z", role: "Primary" },
  ],
  CD_JAMMER_03: [
    { missionName: "Mission Bhairav", missionId: "M_1001", threatId: "T_2318", state: "Completed", dateTime: "2026-02-25T07:05:00Z", role: "Secondary" },
    { missionName: "Mission Rudra", missionId: "M_0991", threatId: "T_2305", state: "Completed", dateTime: "2026-02-22T10:15:00Z", role: "Primary" },
    { missionName: "Mission Shakti", missionId: "M_0988", threatId: "T_2299", state: "Archived", dateTime: "2026-02-21T16:45:00Z", role: "Primary" },
  ],
  CD_INT_08: [
    { missionName: "Mission Garuda", missionId: "M_1004", threatId: "T_2319", state: "Declared", dateTime: "2026-02-25T08:28:00Z", role: "Primary" },
    { missionName: "Mission Pinaka", missionId: "M_0968", threatId: "T_2270", state: "Archived", dateTime: "2026-02-18T08:30:00Z", role: "Secondary" },
  ],
  DR_SURV_01: [
    { missionName: "Mission Trishul", missionId: "M_1003", threatId: "T_2320", state: "Active", dateTime: "2026-02-25T08:45:00Z", role: "Secondary" },
  ],
  DR_SURV_02: [],
};

/** Returns a CSS-variable-based style object for personnel status indicators */
export function getPersonnelStatusStyle(status: string): { bg: string; text: string; border: string } {
  switch (status) {
    case "Available": return { bg: "var(--badge-success-bg)", text: "var(--badge-success-text)", border: "var(--badge-success-border)" };
    case "Busy": return { bg: "var(--badge-warning-bg)", text: "var(--badge-warning-text)", border: "var(--badge-warning-border)" };
    case "Offline": return { bg: "var(--badge-gray-bg)", text: "var(--badge-gray-text)", border: "var(--badge-gray-border)" };
    default: return { bg: "var(--badge-gray-bg)", text: "var(--badge-gray-text)", border: "var(--badge-gray-border)" };
  }
}

/** @deprecated Use StatusBadge component. Kept for backward compat. */
export function getPersonnelStatusColor(status: string): string {
  return `personnel-${status.toLowerCase()}`;
}

// ===== DEVIATIONS =====
export const deviations: Deviation[] = [
  {
    id: "DEV_001", missionId: "M_1003", missionName: "Mission Trishul", type: "Frequency Drift", severity: "High", status: "New",
    detectedTime: "2026-02-25T08:52:00Z", lastUpdated: "2026-02-25T08:52:00Z",
    expected: "5.8 GHz Block B center ±2 MHz", actual: "5.8 GHz Block B +12 MHz from center", confidence: 95,
    impactedAssets: ["CD_JAMMER_01"], impactedConstraints: ["EM Constraint: Frequency Allocation"],
    owner: null, acknowledgedBy: null, acknowledgedAt: null, acknowledgeNote: null, resolvedAt: null,
    auditTrail: [{ timestamp: "2026-02-25T08:52:00Z", actor: "System", action: "DEVIATION_DETECTED", note: "Frequency drift +12 MHz on CD_JAMMER_01" }],
  },
  {
    id: "DEV_002", missionId: "M_1003", missionName: "Mission Trishul", type: "Altitude", severity: "Medium", status: "Acknowledged",
    detectedTime: "2026-02-25T08:48:00Z", lastUpdated: "2026-02-25T08:55:00Z",
    expected: "Target altitude 60–100m AGL", actual: "Target altitude 42m AGL — below defined band", confidence: 88,
    impactedAssets: ["CD_JAMMER_01"], impactedConstraints: ["4D Envelope: Altitude Band"],
    owner: "Cpl. Priya Singh", acknowledgedBy: "Cpl. Priya Singh", acknowledgedAt: "2026-02-25T08:55:00Z",
    acknowledgeNote: "Target descending — adjusting engagement parameters to cover lower band.", resolvedAt: null,
    auditTrail: [
      { timestamp: "2026-02-25T08:48:00Z", actor: "System", action: "DEVIATION_DETECTED", note: "Target altitude below defined band" },
      { timestamp: "2026-02-25T08:55:00Z", actor: "Cpl. Priya Singh", action: "DEVIATION_ACKNOWLEDGED", note: "Target descending — adjusting engagement parameters." },
    ],
  },
  {
    id: "DEV_003", missionId: "M_1003", missionName: "Mission Trishul", type: "Speed", severity: "Low", status: "Resolved",
    detectedTime: "2026-02-25T08:46:00Z", lastUpdated: "2026-02-25T08:50:00Z",
    expected: "Target speed 0–50 km/h", actual: "Target speed 52 km/h — marginal breach", confidence: 78,
    impactedAssets: [], impactedConstraints: ["Kinematics: Speed Range"],
    owner: "Cpl. Priya Singh", acknowledgedBy: "Cpl. Priya Singh", acknowledgedAt: "2026-02-25T08:47:00Z",
    acknowledgeNote: "Marginal speed breach within tolerance. Monitoring.", resolvedAt: "2026-02-25T08:50:00Z",
    auditTrail: [
      { timestamp: "2026-02-25T08:46:00Z", actor: "System", action: "DEVIATION_DETECTED", note: "Speed 52 km/h exceeds 50 km/h limit" },
      { timestamp: "2026-02-25T08:47:00Z", actor: "Cpl. Priya Singh", action: "DEVIATION_ACKNOWLEDGED", note: "Marginal breach. Monitoring." },
      { timestamp: "2026-02-25T08:50:00Z", actor: "Cpl. Priya Singh", action: "DEVIATION_RESOLVED", note: "Speed returned within limits." },
    ],
  },
  {
    id: "DEV_004", missionId: "M_1001", missionName: "Mission Bhairav", type: "Geofence Breach", severity: "Critical", status: "Resolved",
    detectedTime: "2026-02-25T06:55:00Z", lastUpdated: "2026-02-25T06:58:00Z",
    expected: "Target within geofence polygon NW sector", actual: "Target exited geofence by 80m at NE corner", confidence: 99,
    impactedAssets: ["CD_INT_07"], impactedConstraints: ["4D Envelope: Geofence", "Kinematics: Heading Range"],
    owner: "Lt. Vikram Nair", acknowledgedBy: "Lt. Vikram Nair", acknowledgedAt: "2026-02-25T06:56:00Z",
    acknowledgeNote: "Target evasive maneuver. Expanding engagement zone.", resolvedAt: "2026-02-25T06:58:00Z",
    auditTrail: [
      { timestamp: "2026-02-25T06:55:00Z", actor: "System", action: "DEVIATION_DETECTED", note: "Target exited geofence boundary" },
      { timestamp: "2026-02-25T06:56:00Z", actor: "Lt. Vikram Nair", action: "DEVIATION_ACKNOWLEDGED", note: "Evasive maneuver. Expanding zone." },
      { timestamp: "2026-02-25T06:58:00Z", actor: "Lt. Vikram Nair", action: "DEVIATION_RESOLVED", note: "Target re-entered engagement zone." },
    ],
  },
  {
    id: "DEV_005", missionId: "M_1003", missionName: "Mission Trishul", type: "Asset Behavior", severity: "High", status: "New",
    detectedTime: "2026-02-25T08:54:00Z", lastUpdated: "2026-02-25T08:54:00Z",
    expected: "CD_JAMMER_01 output power 50W nominal", actual: "CD_JAMMER_01 output power dropped to 32W", confidence: 92,
    impactedAssets: ["CD_JAMMER_01"], impactedConstraints: ["Asset: Power Output", "Coverage: Effective Range"],
    owner: null, acknowledgedBy: null, acknowledgedAt: null, acknowledgeNote: null, resolvedAt: null,
    auditTrail: [{ timestamp: "2026-02-25T08:54:00Z", actor: "System", action: "DEVIATION_DETECTED", note: "Power output degraded from 50W to 32W" }],
  },
];

/** Returns a CSS-variable-based style object for deviation status indicators */
export function getDeviationStatusStyle(status: string): { bg: string; text: string; border: string } {
  switch (status) {
    case "New": return { bg: "var(--badge-error-bg)", text: "var(--badge-error-text)", border: "var(--badge-error-border)" };
    case "Acknowledged": return { bg: "var(--badge-warning-bg)", text: "var(--badge-warning-text)", border: "var(--badge-warning-border)" };
    case "In Progress": return { bg: "var(--badge-info-bg)", text: "var(--badge-info-text)", border: "var(--badge-info-border)" };
    case "Resolved": return { bg: "var(--badge-success-bg)", text: "var(--badge-success-text)", border: "var(--badge-success-border)" };
    default: return { bg: "var(--badge-gray-bg)", text: "var(--badge-gray-text)", border: "var(--badge-gray-border)" };
  }
}

/** @deprecated Use StatusBadge component. Kept for backward compat. */
export function getDeviationStatusColor(status: string): string {
  return `deviation-${status.toLowerCase().replace(/\s+/g, "-")}`;
}

// ===== DASHBOARD ANALYTICS DATA =====
export const alertsTrendData = [
  { hour: "00:00", Critical: 0, High: 0, Medium: 1, Low: 0 },
  { hour: "01:00", Critical: 0, High: 0, Medium: 0, Low: 1 },
  { hour: "02:00", Critical: 0, High: 0, Medium: 0, Low: 1 },
  { hour: "03:00", Critical: 0, High: 0, Medium: 1, Low: 0 },
  { hour: "04:00", Critical: 0, High: 1, Medium: 0, Low: 0 },
  { hour: "05:00", Critical: 0, High: 0, Medium: 1, Low: 1 },
  { hour: "06:00", Critical: 1, High: 1, Medium: 0, Low: 0 },
  { hour: "07:00", Critical: 0, High: 1, Medium: 1, Low: 1 },
  { hour: "08:00", Critical: 0, High: 2, Medium: 2, Low: 1 },
];

export const alertsByCategoryData = [
  { category: "Deviation", count: 5 },
  { category: "Incursion", count: 3 },
  { category: "Freq Conflict", count: 3 },
  { category: "Coverage Gap", count: 2 },
  { category: "System", count: 1 },
];

export const topRecurringAlerts = [
  { type: "Frequency Drift", count: 8, missions: ["M_1003", "M_1002", "M_0995"] },
  { type: "Altitude Deviation", count: 5, missions: ["M_1003", "M_1001"] },
  { type: "Coverage Gap", count: 4, missions: ["M_1002", "M_0991"] },
  { type: "Geofence Breach", count: 3, missions: ["M_1001", "M_0982"] },
  { type: "Power Degradation", count: 2, missions: ["M_1003"] },
];

export const missionThroughputData = [
  { day: "Feb 19", created: 3, approved: 2, completed: 2 },
  { day: "Feb 20", created: 2, approved: 2, completed: 1 },
  { day: "Feb 21", created: 4, approved: 3, completed: 3 },
  { day: "Feb 22", created: 2, approved: 2, completed: 2 },
  { day: "Feb 23", created: 3, approved: 2, completed: 2 },
  { day: "Feb 24", created: 3, approved: 3, completed: 2 },
  { day: "Feb 25", created: 4, approved: 2, completed: 1 },
];

export const highestRiskMissions = [
  { missionId: "M_1003", name: "Mission Trishul", alertCount: 4, deviations: 3, unresolved: 2, riskScore: 82 },
  { missionId: "M_1002", name: "Mission Sindoor", alertCount: 2, deviations: 0, unresolved: 2, riskScore: 68 },
  { missionId: "M_1004", name: "Mission Garuda", alertCount: 1, deviations: 0, unresolved: 1, riskScore: 55 },
];

export const assetUtilizationSummary = [
  { assetId: "CD_JAMMER_01", name: "Jammer Alpha", status: "Active", deployments: 5, avgActiveTime: "42 min", detections: 12, resolutions: 4 },
  { assetId: "CD_JAMMER_02", name: "Jammer Bravo", status: "Idle", deployments: 10, avgActiveTime: "35 min", detections: 18, resolutions: 8 },
  { assetId: "CD_JAMMER_03", name: "Jammer Charlie", status: "Idle", deployments: 3, avgActiveTime: "28 min", detections: 8, resolutions: 3 },
  { assetId: "CD_INT_07", name: "Interceptor Delta", status: "Active", deployments: 10, avgActiveTime: "31 min", detections: 22, resolutions: 10 },
  { assetId: "CD_INT_08", name: "Interceptor Echo", status: "Cooldown", deployments: 2, avgActiveTime: "25 min", detections: 4, resolutions: 2 },
  { assetId: "DR_SURV_01", name: "Surveillance Hawk", status: "Active", deployments: 1, avgActiveTime: "55 min", detections: 6, resolutions: 0 },
  { assetId: "DR_SURV_02", name: "Recon Falcon", status: "Inactive", deployments: 0, avgActiveTime: "—", detections: 0, resolutions: 0 },
];

// ===== NEUTRALIZATION EVENTS (Section 16.5) =====
export interface NeutralizationEvent {
  event_id: string;
  mission_id: string;
  threat_id: string;
  counter_asset_id: string;
  timestamp: string;
  neutralization_score: number;
  engagement_state: "ENGAGED" | "DISRUPTED" | "NEUTRALIZED";
  drone_position: { lat: number; lng: number; alt: number };
  em_intensity: number;
  exposure_duration: number;
  drone_model: string;
  counter_asset_name: string;
}

export const neutralizationEvents: NeutralizationEvent[] = [
  {
    event_id: "NEV_001", mission_id: "M_1001", threat_id: "T_2318", counter_asset_id: "CD_INT_07",
    timestamp: "2026-02-25T06:55:00Z", neutralization_score: 8.2, engagement_state: "DISRUPTED",
    drone_position: { lat: 31.345, lng: 75.535, alt: 138 }, em_intensity: 42.5, exposure_duration: 4,
    drone_model: "DJI Matrice 300 RTK", counter_asset_name: "Interceptor Delta",
  },
  {
    event_id: "NEV_002", mission_id: "M_1001", threat_id: "T_2318", counter_asset_id: "CD_INT_07",
    timestamp: "2026-02-25T07:00:00Z", neutralization_score: 18.4, engagement_state: "NEUTRALIZED",
    drone_position: { lat: 31.344, lng: 75.534, alt: 130 }, em_intensity: 50.0, exposure_duration: 9,
    drone_model: "DJI Matrice 300 RTK", counter_asset_name: "Interceptor Delta",
  },
  {
    event_id: "NEV_003", mission_id: "M_1001", threat_id: "T_2318", counter_asset_id: "CD_JAMMER_03",
    timestamp: "2026-02-25T07:02:00Z", neutralization_score: 1812, engagement_state: "NEUTRALIZED",
    drone_position: { lat: 31.343, lng: 75.533, alt: 125 }, em_intensity: 40.0, exposure_duration: 6,
    drone_model: "DJI Mavic 3", counter_asset_name: "Jammer Charlie",
  },
  {
    event_id: "NEV_004", mission_id: "M_1003", threat_id: "T_2320", counter_asset_id: "CD_JAMMER_01",
    timestamp: "2026-02-25T08:50:00Z", neutralization_score: 5.1, engagement_state: "ENGAGED",
    drone_position: { lat: 31.298, lng: 75.612, alt: 78 }, em_intensity: 28.0, exposure_duration: 3,
    drone_model: "Parrot Anafi USA", counter_asset_name: "Jammer Alpha",
  },
  {
    event_id: "NEV_005", mission_id: "M_1005", threat_id: "T_2318", counter_asset_id: "CD_INT_07",
    timestamp: "2026-02-24T14:35:00Z", neutralization_score: 22.6, engagement_state: "NEUTRALIZED",
    drone_position: { lat: 31.346, lng: 75.536, alt: 142 }, em_intensity: 55.0, exposure_duration: 12,
    drone_model: "Switchblade 300", counter_asset_name: "Interceptor Delta",
  },
];

// ===== ADDITIONAL INTEL OBJECTS — Radar/RF/Optical/Acoustic sources (Section 6.1, 16.2) =====
export const radarIntelObjects: IntelObject[] = [
  {
    id: "INT_R001", intel_id: "INT_R001", source_type: "RADAR",
    observation_timestamp: "2026-02-25T08:12:00Z",
    location_coordinates: { lat: 31.324, lng: 75.578, alt: 115 },
    heading: 225, speed: 45, source_confidence: 0.88,
    attached_media: { images: 0, video: 0, audio: 0 },
    correlation_status: "ATTACHED_TO_THREAT", linked_threat_id: "T_2319",
    classification: "Unknown", sourceOperator: "System (Radar NW-7)",
    description: "Radar Track R-441 — aerial contact bearing 225°, speed 45 m/s.", mediaAvailable: false,
  },
  {
    id: "INT_R002", intel_id: "INT_R002", source_type: "RADAR",
    observation_timestamp: "2026-02-25T06:28:00Z",
    location_coordinates: { lat: 31.346, lng: 75.536, alt: 135 },
    heading: 195, speed: 60, source_confidence: 0.94,
    attached_media: { images: 0, video: 0, audio: 0 },
    correlation_status: "ATTACHED_TO_THREAT", linked_threat_id: "T_2318",
    classification: "Hostile", sourceOperator: "System (Radar N-1)",
    description: "Radar Track R-439 — multiple aerial contacts, coordinated swarm movement at northern boundary.", mediaAvailable: false,
  },
  {
    id: "INT_R003", intel_id: "INT_R003", source_type: "RF",
    observation_timestamp: "2026-02-25T07:38:00Z",
    location_coordinates: { lat: 31.299, lng: 75.614, alt: 75 },
    heading: 180, speed: 28, source_confidence: 0.52,
    attached_media: { images: 0, video: 0, audio: 0 },
    correlation_status: "AWAITING_CORRELATION", linked_threat_id: "T_2320",
    classification: "Unknown", sourceOperator: "System (RF Sensor E-12)",
    description: "RF signature anomaly at 5.8 GHz. Intermittent contact, low signal strength.", mediaAvailable: false,
  },
  {
    id: "INT_R004", intel_id: "INT_R004", source_type: "OPTICAL",
    observation_timestamp: "2026-02-25T06:33:00Z",
    location_coordinates: { lat: 31.345, lng: 75.535, alt: 138 },
    heading: 195, speed: 58, source_confidence: 0.90,
    attached_media: { images: 2, video: 1, audio: 0 },
    correlation_status: "ATTACHED_TO_THREAT", linked_threat_id: "T_2318",
    classification: "Hostile", sourceOperator: "System (Optical Tracker N-1)",
    description: "Optical confirmation of swarm formation. Multiple small UAVs in coordinated flight.", mediaAvailable: true,
  },
  {
    id: "INT_005", intel_id: "INT_005", source_type: "ACOUSTIC",
    observation_timestamp: "2026-02-25T08:10:00Z",
    location_coordinates: { lat: 31.325, lng: 75.577, alt: 0 },
    heading: null, speed: null, source_confidence: 0.45,
    attached_media: { images: 0, video: 0, audio: 1 },
    correlation_status: "REJECTED_LOW_CONFIDENCE", linked_threat_id: null,
    classification: "Unknown", sourceOperator: "System (Acoustic Array SW-3)",
    description: "Low-frequency acoustic signature. Possible bird flock or distant rotor.", mediaAvailable: true,
  },
  // ===== Additional standalone intel objects for unified stream =====
  {
    id: "INT_006", intel_id: "INT_006", source_type: "RADAR",
    observation_timestamp: "2026-02-25T09:02:00Z",
    location_coordinates: { lat: 31.312, lng: 75.552, alt: 95 },
    heading: 170, speed: 38, source_confidence: 0.68,
    attached_media: { images: 0, video: 0, audio: 0 },
    correlation_status: "AWAITING_CORRELATION", linked_threat_id: null,
    classification: "Unknown", sourceOperator: "System (Radar SW-2)",
    description: "Slow-moving aerial contact at 95m AGL. Bearing 170°, constant speed. No IFF response.", mediaAvailable: false,
  },
  {
    id: "INT_007", intel_id: "INT_007", source_type: "SITUATION_REPORT",
    observation_timestamp: "2026-02-25T09:11:00Z",
    location_coordinates: { lat: 31.340, lng: 75.590, alt: 0 },
    heading: null, speed: null, source_confidence: 0.55,
    attached_media: { images: 1, video: 0, audio: 0 },
    correlation_status: "AWAITING_CORRELATION", linked_threat_id: null,
    classification: "Unknown", sourceOperator: "Pvt. Anil Deshmukh",
    description: "Visual sighting of small fixed-wing UAV flying low over paddy fields near village Bhogpur. Heading NW.", mediaAvailable: true,
  },
  {
    id: "INT_008", intel_id: "INT_008", source_type: "RF",
    observation_timestamp: "2026-02-25T08:45:00Z",
    location_coordinates: { lat: 31.355, lng: 75.545, alt: 60 },
    heading: 210, speed: 20, source_confidence: 0.42,
    attached_media: { images: 0, video: 0, audio: 0 },
    correlation_status: "REJECTED_LOW_CONFIDENCE", linked_threat_id: null,
    classification: "Friendly", sourceOperator: "System (RF Sensor N-3)",
    description: "Weak 2.4 GHz emission near friendly base perimeter. Likely commercial Wi-Fi leakage.", mediaAvailable: false,
  },
  {
    id: "INT_009", intel_id: "INT_009", source_type: "OPTICAL",
    observation_timestamp: "2026-02-25T08:58:00Z",
    location_coordinates: { lat: 31.318, lng: 75.600, alt: 200 },
    heading: 240, speed: 52, source_confidence: 0.81,
    attached_media: { images: 4, video: 2, audio: 0 },
    correlation_status: "AWAITING_CORRELATION", linked_threat_id: null,
    classification: "Unknown", sourceOperator: "System (Optical Tracker E-5)",
    description: "Optical track of fast-moving rotary-wing UAV at 200m altitude. Thermal signature consistent with quadcopter.", mediaAvailable: true,
  },
  {
    id: "INT_010", intel_id: "INT_010", source_type: "ACOUSTIC",
    observation_timestamp: "2026-02-25T09:08:00Z",
    location_coordinates: { lat: 31.332, lng: 75.558, alt: 0 },
    heading: null, speed: null, source_confidence: 0.61,
    attached_media: { images: 0, video: 0, audio: 2 },
    correlation_status: "AWAITING_CORRELATION", linked_threat_id: null,
    classification: "Unknown", sourceOperator: "System (Acoustic Array NW-5)",
    description: "Persistent low-frequency rotor noise detected over 4-minute window. Azimuth 315°, elevation 12°.", mediaAvailable: true,
  },
  {
    id: "INT_011", intel_id: "INT_011", source_type: "SITUATION_REPORT",
    observation_timestamp: "2026-02-25T07:15:00Z",
    location_coordinates: { lat: 31.360, lng: 75.520, alt: 0 },
    heading: null, speed: null, source_confidence: 0.88,
    attached_media: { images: 2, video: 1, audio: 1 },
    correlation_status: "AWAITING_CORRELATION", linked_threat_id: null,
    classification: "Hostile", sourceOperator: "Hav. Suresh Yadav",
    description: "Ground observer reports multiple small drones launched from across the border. Estimated 4-6 units heading SE.", mediaAvailable: true,
  },
  {
    id: "INT_012", intel_id: "INT_012", source_type: "RADAR",
    observation_timestamp: "2026-02-25T09:22:00Z",
    location_coordinates: { lat: 31.290, lng: 75.630, alt: 180 },
    heading: 200, speed: 65, source_confidence: 0.75,
    attached_media: { images: 0, video: 0, audio: 0 },
    correlation_status: "AWAITING_CORRELATION", linked_threat_id: null,
    classification: "Unknown", sourceOperator: "System (Radar SE-4)",
    description: "Fast contact at 180m, bearing 200°. Radar cross-section consistent with medium fixed-wing UAV.", mediaAvailable: false,
  },
  {
    id: "INT_013", intel_id: "INT_013", source_type: "RF",
    observation_timestamp: "2026-02-25T09:30:00Z",
    location_coordinates: { lat: 31.308, lng: 75.570, alt: 110 },
    heading: 190, speed: 35, source_confidence: 0.70,
    attached_media: { images: 0, video: 0, audio: 0 },
    correlation_status: "AWAITING_CORRELATION", linked_threat_id: null,
    classification: "Unknown", sourceOperator: "System (RF Sensor W-8)",
    description: "New 5.2 GHz video downlink signal intercepted. Frequency-hopping pattern indicates commercial drone.", mediaAvailable: false,
  },
];

/** All Intel Objects combined — SITREP + Radar + RF + Optical + Acoustic */
export const allIntelObjects: IntelObject[] = [...intelObjects, ...radarIntelObjects];

// ===== AFTER ACTION REVIEW LIST (CC-AAR-01) =====
export interface AARListItem {
  aar_id: string;
  task_id: string;
  mission_id: string;
  operator_type: "C-UAS" | "Drone";
  operator_name: string;
  completion_date: string;
  outcome: "Success" | "Partial" | "Failure" | "Aborted";
  edit_status: "Auto-generated" | "Operator Edited";
  elevate_flag: boolean;
  threat_classification: string;
  neutralisation_score: number | null;
  engagement_duration_s: number;
  asset_used: string;
  zone_at_engagement: string;
}

export const aarList: AARListItem[] = [
  { aar_id: "AAR-077", task_id: "TK-221", mission_id: "M-884", operator_type: "C-UAS", operator_name: "OP-07 Sgt. Raghav", completion_date: "2026-03-22T07:10:00Z", outcome: "Success", edit_status: "Operator Edited", elevate_flag: true, threat_classification: "Commercial Recon", neutralisation_score: 1812, engagement_duration_s: 6, asset_used: "DroneGun Tactical", zone_at_engagement: "Zone Alpha" },
  { aar_id: "AAR-078", task_id: "TK-222", mission_id: "M-884", operator_type: "Drone", operator_name: "OP-12 Cpl. Anand", completion_date: "2026-03-22T07:12:00Z", outcome: "Success", edit_status: "Auto-generated", elevate_flag: false, threat_classification: "Commercial Recon", neutralisation_score: null, engagement_duration_s: 0, asset_used: "Anduril Anvil", zone_at_engagement: "Zone Alpha" },
  { aar_id: "AAR-079", task_id: "TK-230", mission_id: "M-890", operator_type: "C-UAS", operator_name: "OP-03 Sgt. Kumar", completion_date: "2026-03-21T14:22:00Z", outcome: "Success", edit_status: "Operator Edited", elevate_flag: false, threat_classification: "Loitering Munition", neutralisation_score: 924, engagement_duration_s: 12, asset_used: "DedroneDefender", zone_at_engagement: "Zone Bravo" },
  { aar_id: "AAR-080", task_id: "TK-231", mission_id: "M-891", operator_type: "Drone", operator_name: "OP-15 Lt. Sharma", completion_date: "2026-03-21T15:40:00Z", outcome: "Partial", edit_status: "Operator Edited", elevate_flag: true, threat_classification: "Tactical UAV", neutralisation_score: null, engagement_duration_s: 45, asset_used: "Fortem DroneHunter", zone_at_engagement: "Zone Charlie" },
  { aar_id: "AAR-081", task_id: "TK-240", mission_id: "M-895", operator_type: "C-UAS", operator_name: "OP-07 Sgt. Raghav", completion_date: "2026-03-20T09:15:00Z", outcome: "Failure", edit_status: "Operator Edited", elevate_flag: true, threat_classification: "Loitering Munition", neutralisation_score: 6, engagement_duration_s: 18, asset_used: "SkyWarden C-UAS", zone_at_engagement: "Zone Delta" },
  { aar_id: "AAR-082", task_id: "TK-241", mission_id: "M-895", operator_type: "Drone", operator_name: "OP-12 Cpl. Anand", completion_date: "2026-03-20T09:18:00Z", outcome: "Failure", edit_status: "Auto-generated", elevate_flag: true, threat_classification: "Loitering Munition", neutralisation_score: null, engagement_duration_s: 30, asset_used: "Anduril Anvil", zone_at_engagement: "Zone Delta" },
  { aar_id: "AAR-083", task_id: "TK-250", mission_id: "M-900", operator_type: "C-UAS", operator_name: "OP-05 Hav. Reddy", completion_date: "2026-03-19T22:05:00Z", outcome: "Success", edit_status: "Auto-generated", elevate_flag: false, threat_classification: "Commercial Recon", neutralisation_score: 2100, engagement_duration_s: 4, asset_used: "DroneGun Tactical", zone_at_engagement: "Zone Alpha" },
  { aar_id: "AAR-084", task_id: "TK-255", mission_id: "M-902", operator_type: "Drone", operator_name: "OP-18 Cpl. Verma", completion_date: "2026-03-19T18:30:00Z", outcome: "Success", edit_status: "Operator Edited", elevate_flag: false, threat_classification: "Commercial Recon", neutralisation_score: null, engagement_duration_s: 22, asset_used: "Fortem DroneHunter", zone_at_engagement: "Zone Bravo" },
  { aar_id: "AAR-085", task_id: "TK-260", mission_id: "M-905", operator_type: "C-UAS", operator_name: "OP-03 Sgt. Kumar", completion_date: "2026-03-18T11:45:00Z", outcome: "Success", edit_status: "Auto-generated", elevate_flag: false, threat_classification: "Commercial Recon", neutralisation_score: 1540, engagement_duration_s: 8, asset_used: "Drone Dome", zone_at_engagement: "Zone Charlie" },
  { aar_id: "AAR-086", task_id: "TK-265", mission_id: "M-908", operator_type: "C-UAS", operator_name: "OP-07 Sgt. Raghav", completion_date: "2026-03-17T06:20:00Z", outcome: "Aborted", edit_status: "Auto-generated", elevate_flag: false, threat_classification: "Unknown", neutralisation_score: null, engagement_duration_s: 0, asset_used: "DedroneDefender", zone_at_engagement: "Zone Alpha" },
  { aar_id: "AAR-087", task_id: "TK-270", mission_id: "M-910", operator_type: "Drone", operator_name: "OP-15 Lt. Sharma", completion_date: "2026-03-16T14:50:00Z", outcome: "Success", edit_status: "Operator Edited", elevate_flag: false, threat_classification: "Industrial Surv.", neutralisation_score: null, engagement_duration_s: 35, asset_used: "Anduril Anvil", zone_at_engagement: "Zone Bravo" },
  { aar_id: "AAR-088", task_id: "TK-275", mission_id: "M-912", operator_type: "C-UAS", operator_name: "OP-05 Hav. Reddy", completion_date: "2026-03-15T08:10:00Z", outcome: "Partial", edit_status: "Operator Edited", elevate_flag: true, threat_classification: "Tactical UAV", neutralisation_score: 12, engagement_duration_s: 25, asset_used: "HELIOS DEW", zone_at_engagement: "Zone Delta" },
  { aar_id: "AAR-089", task_id: "TK-280", mission_id: "M-915", operator_type: "C-UAS", operator_name: "OP-03 Sgt. Kumar", completion_date: "2026-03-14T20:30:00Z", outcome: "Success", edit_status: "Auto-generated", elevate_flag: false, threat_classification: "Commercial Recon", neutralisation_score: 980, engagement_duration_s: 10, asset_used: "DroneGun Tactical", zone_at_engagement: "Zone Alpha" },
  { aar_id: "AAR-090", task_id: "TK-285", mission_id: "M-918", operator_type: "Drone", operator_name: "OP-18 Cpl. Verma", completion_date: "2026-03-13T16:00:00Z", outcome: "Success", edit_status: "Auto-generated", elevate_flag: false, threat_classification: "Commercial Recon", neutralisation_score: null, engagement_duration_s: 18, asset_used: "Fortem DroneHunter", zone_at_engagement: "Zone Charlie" },
  { aar_id: "AAR-091", task_id: "TK-290", mission_id: "M-920", operator_type: "C-UAS", operator_name: "OP-07 Sgt. Raghav", completion_date: "2026-03-12T12:45:00Z", outcome: "Success", edit_status: "Operator Edited", elevate_flag: false, threat_classification: "Loitering Munition", neutralisation_score: 1200, engagement_duration_s: 14, asset_used: "SkyWarden C-UAS", zone_at_engagement: "Zone Bravo" },
];

// ===== COMMS SESSIONS =====
export interface CommsSession {
  session_id: string;
  mission_id: string;
  state: "Active" | "On Hold" | "Ended";
  participants: { name: string; role: "C-UAS" | "Drone" | "Command" | "Observer"; speaking: boolean; muted: boolean; callsign?: string; connection_quality?: "good" | "fair" | "poor" }[];
  start_time: string;
  end_time: string | null;
  duration_s: number;
  transcript_available: boolean;
  priority_interrupts: number;
  channel_type: "PTT" | "Open Mic";
}

export const commsSessions: CommsSession[] = [
  { session_id: "CS-031", mission_id: "M_1003", state: "Active", channel_type: "PTT", participants: [{ name: "OP-07 Sgt. Raghav", role: "C-UAS", speaking: false, muted: false, callsign: "Falcon-7", connection_quality: "good" }, { name: "OP-12 Cpl. Anand", role: "Drone", speaking: true, muted: false, callsign: "Hawk-12", connection_quality: "good" }, { name: "Col. Mehta", role: "Command", speaking: false, muted: false, callsign: "Overlord-1", connection_quality: "good" }], start_time: "2026-03-23T06:40:00Z", end_time: null, duration_s: 1200, transcript_available: true, priority_interrupts: 0 },
  { session_id: "CS-032", mission_id: "M_1003", state: "Active", channel_type: "PTT", participants: [{ name: "OP-03 Sgt. Kumar", role: "C-UAS", speaking: false, muted: false, callsign: "Falcon-3", connection_quality: "fair" }, { name: "Col. Mehta", role: "Command", speaking: false, muted: false, callsign: "Overlord-1", connection_quality: "good" }], start_time: "2026-03-23T06:55:00Z", end_time: null, duration_s: 900, transcript_available: true, priority_interrupts: 1 },
  { session_id: "CS-033", mission_id: "M_1003", state: "Active", channel_type: "Open Mic", participants: [{ name: "OP-15 Lt. Sharma", role: "Drone", speaking: false, muted: true, callsign: "Hawk-15", connection_quality: "good" }, { name: "OP-18 Cpl. Verma", role: "Drone", speaking: false, muted: false, callsign: "Hawk-18", connection_quality: "poor" }, { name: "Brig. Rao", role: "Command", speaking: false, muted: false, callsign: "Overlord-2", connection_quality: "good" }], start_time: "2026-03-23T07:10:00Z", end_time: null, duration_s: 600, transcript_available: true, priority_interrupts: 0 },
  { session_id: "CS-025", mission_id: "M_1001", state: "Ended", channel_type: "PTT", participants: [{ name: "OP-07 Sgt. Raghav", role: "C-UAS", speaking: false, muted: false, callsign: "Falcon-7", connection_quality: "good" }, { name: "Col. Mehta", role: "Command", speaking: false, muted: false, callsign: "Overlord-1", connection_quality: "good" }], start_time: "2026-02-25T06:42:00Z", end_time: "2026-02-25T07:06:00Z", duration_s: 1440, transcript_available: true, priority_interrupts: 0 },
  { session_id: "CS-026", mission_id: "M_1001", state: "Ended", channel_type: "PTT", participants: [{ name: "OP-12 Cpl. Anand", role: "Drone", speaking: false, muted: false, callsign: "Hawk-12", connection_quality: "good" }, { name: "OP-15 Lt. Sharma", role: "Drone", speaking: false, muted: false, callsign: "Hawk-15", connection_quality: "fair" }, { name: "Col. Mehta", role: "Command", speaking: false, muted: false, callsign: "Overlord-1", connection_quality: "good" }], start_time: "2026-02-25T06:45:00Z", end_time: "2026-02-25T07:04:00Z", duration_s: 1140, transcript_available: true, priority_interrupts: 2 },
  { session_id: "CS-027", mission_id: "M-875", state: "Ended", channel_type: "PTT", participants: [{ name: "OP-03 Sgt. Kumar", role: "C-UAS", speaking: false, muted: false, callsign: "Falcon-3", connection_quality: "good" }, { name: "Brig. Rao", role: "Command", speaking: false, muted: false, callsign: "Overlord-2", connection_quality: "good" }], start_time: "2026-03-21T08:00:00Z", end_time: "2026-03-21T08:22:00Z", duration_s: 1320, transcript_available: true, priority_interrupts: 0 },
  { session_id: "CS-028", mission_id: "M-878", state: "Ended", channel_type: "Open Mic", participants: [{ name: "OP-05 Hav. Reddy", role: "C-UAS", speaking: false, muted: false, callsign: "Falcon-5", connection_quality: "good" }, { name: "Col. Mehta", role: "Command", speaking: false, muted: false, callsign: "Overlord-1", connection_quality: "good" }], start_time: "2026-03-20T19:45:00Z", end_time: "2026-03-20T20:10:00Z", duration_s: 1500, transcript_available: false, priority_interrupts: 1 },
  { session_id: "CS-029", mission_id: "M-880", state: "Ended", channel_type: "PTT", participants: [{ name: "OP-07 Sgt. Raghav", role: "C-UAS", speaking: false, muted: false, callsign: "Falcon-7", connection_quality: "good" }, { name: "OP-18 Cpl. Verma", role: "Drone", speaking: false, muted: false, callsign: "Hawk-18", connection_quality: "good" }, { name: "Col. Mehta", role: "Command", speaking: false, muted: false, callsign: "Overlord-1", connection_quality: "good" }, { name: "Brig. Rao", role: "Command", speaking: false, muted: false, callsign: "Overlord-2", connection_quality: "good" }], start_time: "2026-03-19T10:30:00Z", end_time: "2026-03-19T11:15:00Z", duration_s: 2700, transcript_available: true, priority_interrupts: 0 },
  { session_id: "CS-030", mission_id: "M-882", state: "Ended", channel_type: "PTT", participants: [{ name: "OP-12 Cpl. Anand", role: "Drone", speaking: false, muted: false, callsign: "Hawk-12", connection_quality: "good" }, { name: "Col. Mehta", role: "Command", speaking: false, muted: false, callsign: "Overlord-1", connection_quality: "good" }], start_time: "2026-03-18T15:00:00Z", end_time: "2026-03-18T15:28:00Z", duration_s: 1680, transcript_available: true, priority_interrupts: 0 },
  { session_id: "CS-020", mission_id: "M-860", state: "Ended", channel_type: "PTT", participants: [{ name: "OP-07 Sgt. Raghav", role: "C-UAS", speaking: false, muted: false, callsign: "Falcon-7", connection_quality: "good" }, { name: "OP-03 Sgt. Kumar", role: "C-UAS", speaking: false, muted: false, callsign: "Falcon-3", connection_quality: "good" }, { name: "Col. Mehta", role: "Command", speaking: false, muted: false, callsign: "Overlord-1", connection_quality: "good" }], start_time: "2026-03-17T06:00:00Z", end_time: "2026-03-17T06:45:00Z", duration_s: 2700, transcript_available: true, priority_interrupts: 1 },
  { session_id: "CS-021", mission_id: "M-862", state: "Ended", channel_type: "PTT", participants: [{ name: "OP-15 Lt. Sharma", role: "Drone", speaking: false, muted: false, callsign: "Hawk-15", connection_quality: "good" }, { name: "Brig. Rao", role: "Command", speaking: false, muted: false, callsign: "Overlord-2", connection_quality: "good" }], start_time: "2026-03-16T20:10:00Z", end_time: "2026-03-16T20:35:00Z", duration_s: 1500, transcript_available: true, priority_interrupts: 0 },
  { session_id: "CS-022", mission_id: "M-865", state: "Ended", channel_type: "Open Mic", participants: [{ name: "OP-05 Hav. Reddy", role: "C-UAS", speaking: false, muted: false, callsign: "Falcon-5", connection_quality: "good" }, { name: "OP-18 Cpl. Verma", role: "Drone", speaking: false, muted: false, callsign: "Hawk-18", connection_quality: "fair" }, { name: "Col. Mehta", role: "Command", speaking: false, muted: false, callsign: "Overlord-1", connection_quality: "good" }], start_time: "2026-03-15T14:30:00Z", end_time: "2026-03-15T15:05:00Z", duration_s: 2100, transcript_available: false, priority_interrupts: 0 },
  { session_id: "CS-023", mission_id: "M-867", state: "Ended", channel_type: "PTT", participants: [{ name: "OP-12 Cpl. Anand", role: "Drone", speaking: false, muted: false, callsign: "Hawk-12", connection_quality: "good" }, { name: "Col. Mehta", role: "Command", speaking: false, muted: false, callsign: "Overlord-1", connection_quality: "good" }], start_time: "2026-03-14T09:00:00Z", end_time: "2026-03-14T09:18:00Z", duration_s: 1080, transcript_available: true, priority_interrupts: 0 },
];

// ===== ONLINE OPERATORS =====
export interface OnlineOperator {
  id: string;
  name: string;
  role: "C-UAS" | "Drone" | "Observer";
  status: "Online" | "Busy" | "Offline";
  active_channel: string | null;
  last_active: string;
}

export const onlineOperators: OnlineOperator[] = [
  { id: "OP-03", name: "Sgt. Kumar", role: "C-UAS", status: "Online", active_channel: "CS-032", last_active: "2026-03-23T07:15:00Z" },
  { id: "OP-05", name: "Hav. Reddy", role: "C-UAS", status: "Online", active_channel: null, last_active: "2026-03-23T07:10:00Z" },
  { id: "OP-07", name: "Sgt. Raghav", role: "C-UAS", status: "Busy", active_channel: "CS-031", last_active: "2026-03-23T07:20:00Z" },
  { id: "OP-12", name: "Cpl. Anand", role: "Drone", status: "Busy", active_channel: "CS-031", last_active: "2026-03-23T07:20:00Z" },
  { id: "OP-15", name: "Lt. Sharma", role: "Drone", status: "Busy", active_channel: "CS-033", last_active: "2026-03-23T07:18:00Z" },
  { id: "OP-18", name: "Cpl. Verma", role: "Drone", status: "Busy", active_channel: "CS-033", last_active: "2026-03-23T07:18:00Z" },
  { id: "OP-22", name: "Pvt. Kapoor", role: "Observer", status: "Online", active_channel: null, last_active: "2026-03-23T07:05:00Z" },
  { id: "OP-25", name: "L/Nk. Patel", role: "Observer", status: "Offline", active_channel: null, last_active: "2026-03-22T18:00:00Z" },
  { id: "OP-28", name: "Nk. Chauhan", role: "C-UAS", status: "Online", active_channel: null, last_active: "2026-03-23T06:50:00Z" },
  { id: "OP-30", name: "Sep. Mishra", role: "Drone", status: "Online", active_channel: null, last_active: "2026-03-23T06:45:00Z" },
  { id: "OP-33", name: "Hav. Singh", role: "Observer", status: "Online", active_channel: null, last_active: "2026-03-23T07:00:00Z" },
  { id: "OP-35", name: "L/Nk. Gupta", role: "C-UAS", status: "Offline", active_channel: null, last_active: "2026-03-22T20:00:00Z" },
];

// ===== COMMS TRANSCRIPTS =====
export interface CommsTranscriptLine {
  timestamp: string;
  speaker: string;
  role: "C-UAS" | "Drone" | "Command" | "Observer";
  text: string;
  is_priority: boolean;
}

export const commsTranscripts: Record<string, CommsTranscriptLine[]> = {
  "CS-031": [
    { timestamp: "2026-03-23T06:40:12Z", speaker: "Col. Mehta", role: "Command", text: "Overlord-1 on net. Falcon-7, Hawk-12, confirm ready.", is_priority: false },
    { timestamp: "2026-03-23T06:40:28Z", speaker: "OP-07 Sgt. Raghav", role: "C-UAS", text: "Falcon-7, jammer online, bearing 045. Standing by.", is_priority: false },
    { timestamp: "2026-03-23T06:40:35Z", speaker: "OP-12 Cpl. Anand", role: "Drone", text: "Hawk-12, airborne at angels 2. Visual on target area.", is_priority: false },
    { timestamp: "2026-03-23T06:42:10Z", speaker: "OP-12 Cpl. Anand", role: "Drone", text: "Contact. Single rotary, bearing 270, 1.2 klicks. Tracking.", is_priority: false },
    { timestamp: "2026-03-23T06:42:55Z", speaker: "Col. Mehta", role: "Command", text: "Copy contact. Falcon-7, prepare jamming on my mark.", is_priority: false },
    { timestamp: "2026-03-23T06:43:18Z", speaker: "OP-07 Sgt. Raghav", role: "C-UAS", text: "Falcon-7, jammer slewing to 270. Ready.", is_priority: false },
    { timestamp: "2026-03-23T06:44:02Z", speaker: "Col. Mehta", role: "Command", text: "Mark. Engage jamming.", is_priority: false },
    { timestamp: "2026-03-23T06:44:15Z", speaker: "OP-07 Sgt. Raghav", role: "C-UAS", text: "Jamming active. Target signal degrading. Confidence high.", is_priority: false },
    { timestamp: "2026-03-23T06:45:30Z", speaker: "OP-12 Cpl. Anand", role: "Drone", text: "Target losing altitude. Erratic flight path. Jamming effective.", is_priority: false },
    { timestamp: "2026-03-23T06:46:45Z", speaker: "OP-12 Cpl. Anand", role: "Drone", text: "Target down. Grid ref 31.315N 75.572E. Neutralised.", is_priority: false },
  ],
  "CS-032": [
    { timestamp: "2026-03-23T06:55:08Z", speaker: "Col. Mehta", role: "Command", text: "Overlord-1. Falcon-3, new threat vector sector Charlie.", is_priority: false },
    { timestamp: "2026-03-23T06:55:22Z", speaker: "OP-03 Sgt. Kumar", role: "C-UAS", text: "Falcon-3, roger. Repositioning jammer to sector Charlie.", is_priority: false },
    { timestamp: "2026-03-23T06:57:40Z", speaker: "OP-03 Sgt. Kumar", role: "C-UAS", text: "In position. RF scan active. No contacts yet.", is_priority: false },
    { timestamp: "2026-03-23T06:59:15Z", speaker: "Col. Mehta", role: "Command", text: "Intel reports possible swarm inbound from northwest. Stay alert.", is_priority: false },
    { timestamp: "2026-03-23T07:01:30Z", speaker: "Col. Mehta", role: "Command", text: "PRIORITY. All stations, swarm confirmed. Multiple contacts bearing 315. Weapons free.", is_priority: true },
    { timestamp: "2026-03-23T07:01:45Z", speaker: "OP-03 Sgt. Kumar", role: "C-UAS", text: "Falcon-3, copy priority. Engaging broadband jamming sector 315.", is_priority: false },
    { timestamp: "2026-03-23T07:03:20Z", speaker: "OP-03 Sgt. Kumar", role: "C-UAS", text: "Multiple signal disruptions confirmed. Three of five drones losing link.", is_priority: false },
    { timestamp: "2026-03-23T07:05:00Z", speaker: "Col. Mehta", role: "Command", text: "Good effect. Continue jamming. Requesting drone support for remaining contacts.", is_priority: false },
  ],
  "CS-033": [
    { timestamp: "2026-03-23T07:10:15Z", speaker: "Brig. Rao", role: "Command", text: "Overlord-2 on net. Hawk-15, Hawk-18, mission brief follows.", is_priority: false },
    { timestamp: "2026-03-23T07:10:40Z", speaker: "OP-15 Lt. Sharma", role: "Drone", text: "Hawk-15 standing by.", is_priority: false },
    { timestamp: "2026-03-23T07:10:48Z", speaker: "OP-18 Cpl. Verma", role: "Drone", text: "Hawk-18 standing by.", is_priority: false },
    { timestamp: "2026-03-23T07:11:20Z", speaker: "Brig. Rao", role: "Command", text: "Two fixed-wing targets reported at angels 5, heading southeast. Intercept and neutralise.", is_priority: false },
    { timestamp: "2026-03-23T07:12:05Z", speaker: "OP-15 Lt. Sharma", role: "Drone", text: "Hawk-15, launching. ETA intercept 3 mikes.", is_priority: false },
    { timestamp: "2026-03-23T07:12:18Z", speaker: "OP-18 Cpl. Verma", role: "Drone", text: "Hawk-18 airborne, forming on Hawk-15.", is_priority: false },
    { timestamp: "2026-03-23T07:14:55Z", speaker: "OP-15 Lt. Sharma", role: "Drone", text: "Visual on targets. Two fixed-wing, low speed. Engaging target one.", is_priority: false },
    { timestamp: "2026-03-23T07:15:40Z", speaker: "OP-18 Cpl. Verma", role: "Drone", text: "Hawk-18 engaging target two. Net capture deploying.", is_priority: false },
  ],
  "CS-025": [
    { timestamp: "2026-03-22T14:00:15Z", speaker: "Col. Mehta", role: "Command", text: "Overlord-1. Falcon-7, threat detected bearing 090.", is_priority: false },
    { timestamp: "2026-03-22T14:00:30Z", speaker: "OP-07 Sgt. Raghav", role: "C-UAS", text: "Falcon-7, copy. Moving to engagement position.", is_priority: false },
    { timestamp: "2026-03-22T14:05:45Z", speaker: "OP-07 Sgt. Raghav", role: "C-UAS", text: "In position. Jammer active on 2.4GHz band.", is_priority: false },
    { timestamp: "2026-03-22T14:08:20Z", speaker: "OP-07 Sgt. Raghav", role: "C-UAS", text: "Target signal lost. Likely neutralised.", is_priority: false },
    { timestamp: "2026-03-22T14:10:00Z", speaker: "Col. Mehta", role: "Command", text: "Confirmed. Good work, Falcon-7. Stand down.", is_priority: false },
    { timestamp: "2026-03-22T14:12:30Z", speaker: "OP-07 Sgt. Raghav", role: "C-UAS", text: "Falcon-7, standing down. Jammer offline.", is_priority: false },
    { timestamp: "2026-03-22T14:25:10Z", speaker: "Col. Mehta", role: "Command", text: "New contact, bearing 180. Single quadcopter.", is_priority: false },
    { timestamp: "2026-03-22T14:27:45Z", speaker: "OP-07 Sgt. Raghav", role: "C-UAS", text: "Engaging. Jammer online, sweeping 5.8GHz.", is_priority: false },
    { timestamp: "2026-03-22T14:30:20Z", speaker: "OP-07 Sgt. Raghav", role: "C-UAS", text: "Target neutralised. Grid 31.290N 75.610E.", is_priority: false },
    { timestamp: "2026-03-22T14:33:00Z", speaker: "Col. Mehta", role: "Command", text: "Confirmed kill. Mission complete. Good session.", is_priority: false },
  ],
  "CS-026": [
    { timestamp: "2026-03-22T16:20:10Z", speaker: "Col. Mehta", role: "Command", text: "All stations, this is Overlord-1. Two targets inbound.", is_priority: false },
    { timestamp: "2026-03-22T16:21:00Z", speaker: "OP-12 Cpl. Anand", role: "Drone", text: "Hawk-12 airborne, heading to intercept.", is_priority: false },
    { timestamp: "2026-03-22T16:21:15Z", speaker: "OP-15 Lt. Sharma", role: "Drone", text: "Hawk-15 following. Forming on Hawk-12.", is_priority: false },
    { timestamp: "2026-03-22T16:25:30Z", speaker: "OP-12 Cpl. Anand", role: "Drone", text: "Contact visual. Engaging target alpha.", is_priority: false },
    { timestamp: "2026-03-22T16:28:00Z", speaker: "Col. Mehta", role: "Command", text: "PRIORITY. Abort target alpha. Friendly aircraft in vicinity.", is_priority: true },
    { timestamp: "2026-03-22T16:28:08Z", speaker: "OP-12 Cpl. Anand", role: "Drone", text: "Hawk-12, aborting. Breaking off.", is_priority: false },
    { timestamp: "2026-03-22T16:30:45Z", speaker: "Col. Mehta", role: "Command", text: "Clear to re-engage. Friendly has cleared zone.", is_priority: false },
    { timestamp: "2026-03-22T16:32:10Z", speaker: "OP-15 Lt. Sharma", role: "Drone", text: "Hawk-15 engaging target bravo. Net deployed.", is_priority: false },
    { timestamp: "2026-03-22T16:35:00Z", speaker: "Col. Mehta", role: "Command", text: "PRIORITY. Second swarm wave detected. All stations weapons free.", is_priority: true },
    { timestamp: "2026-03-22T16:40:20Z", speaker: "OP-12 Cpl. Anand", role: "Drone", text: "Target alpha neutralised. RTB for rearm.", is_priority: false },
  ],
};

// ===== COMMS EVENTS =====
export interface CommsEvent {
  timestamp: string;
  actor: string;
  event_type: "ptt_press" | "ptt_release" | "mute" | "unmute" | "priority_interrupt" | "join" | "leave" | "channel_open";
  detail?: string;
}

export const commsEvents: Record<string, CommsEvent[]> = {
  "CS-031": [
    { timestamp: "2026-03-23T06:40:00Z", actor: "Col. Mehta", event_type: "join", detail: "Opened channel for M-884" },
    { timestamp: "2026-03-23T06:40:02Z", actor: "OP-07 Sgt. Raghav", event_type: "join", detail: "Auto-joined on task acceptance" },
    { timestamp: "2026-03-23T06:40:04Z", actor: "OP-12 Cpl. Anand", event_type: "join", detail: "Auto-joined on task acceptance" },
    { timestamp: "2026-03-23T06:40:12Z", actor: "Col. Mehta", event_type: "ptt_press" },
    { timestamp: "2026-03-23T06:40:20Z", actor: "Col. Mehta", event_type: "ptt_release" },
    { timestamp: "2026-03-23T06:40:28Z", actor: "OP-07 Sgt. Raghav", event_type: "ptt_press" },
    { timestamp: "2026-03-23T06:40:34Z", actor: "OP-07 Sgt. Raghav", event_type: "ptt_release" },
    { timestamp: "2026-03-23T06:42:10Z", actor: "OP-12 Cpl. Anand", event_type: "ptt_press" },
    { timestamp: "2026-03-23T06:42:18Z", actor: "OP-12 Cpl. Anand", event_type: "ptt_release" },
    { timestamp: "2026-03-23T06:44:02Z", actor: "Col. Mehta", event_type: "ptt_press" },
    { timestamp: "2026-03-23T06:44:06Z", actor: "Col. Mehta", event_type: "ptt_release" },
  ],
  "CS-032": [
    { timestamp: "2026-03-23T06:55:00Z", actor: "Col. Mehta", event_type: "join", detail: "Opened channel for M-890" },
    { timestamp: "2026-03-23T06:55:03Z", actor: "OP-03 Sgt. Kumar", event_type: "join", detail: "Auto-joined on task acceptance" },
    { timestamp: "2026-03-23T06:55:08Z", actor: "Col. Mehta", event_type: "ptt_press" },
    { timestamp: "2026-03-23T06:55:18Z", actor: "Col. Mehta", event_type: "ptt_release" },
    { timestamp: "2026-03-23T06:59:15Z", actor: "Col. Mehta", event_type: "ptt_press" },
    { timestamp: "2026-03-23T06:59:25Z", actor: "Col. Mehta", event_type: "ptt_release" },
    { timestamp: "2026-03-23T07:01:30Z", actor: "Col. Mehta", event_type: "priority_interrupt", detail: "Swarm confirmed, weapons free" },
    { timestamp: "2026-03-23T07:01:45Z", actor: "OP-03 Sgt. Kumar", event_type: "ptt_press" },
    { timestamp: "2026-03-23T07:01:55Z", actor: "OP-03 Sgt. Kumar", event_type: "ptt_release" },
  ],
  "CS-033": [
    { timestamp: "2026-03-23T07:10:00Z", actor: "Brig. Rao", event_type: "channel_open", detail: "Open Mic channel for M-891" },
    { timestamp: "2026-03-23T07:10:05Z", actor: "OP-15 Lt. Sharma", event_type: "join", detail: "Auto-joined on task acceptance" },
    { timestamp: "2026-03-23T07:10:06Z", actor: "OP-18 Cpl. Verma", event_type: "join", detail: "Auto-joined on task acceptance" },
    { timestamp: "2026-03-23T07:10:30Z", actor: "OP-15 Lt. Sharma", event_type: "mute", detail: "Self-muted" },
    { timestamp: "2026-03-23T07:12:00Z", actor: "OP-15 Lt. Sharma", event_type: "unmute" },
  ],
};

// ===== COMMS ANALYTICS =====
export interface CommsAnalytics {
  talk_time_by_speaker: { speaker: string; seconds: number }[];
  ptt_count_by_speaker: { speaker: string; count: number }[];
  mean_response_time_s: number;
}

export const commsAnalytics: Record<string, CommsAnalytics> = {
  "CS-025": { talk_time_by_speaker: [{ speaker: "OP-07 Sgt. Raghav", seconds: 840 }, { speaker: "Col. Mehta", seconds: 620 }], ptt_count_by_speaker: [{ speaker: "OP-07 Sgt. Raghav", count: 18 }, { speaker: "Col. Mehta", count: 12 }], mean_response_time_s: 4.2 },
  "CS-026": { talk_time_by_speaker: [{ speaker: "OP-12 Cpl. Anand", seconds: 720 }, { speaker: "OP-15 Lt. Sharma", seconds: 540 }, { speaker: "Col. Mehta", seconds: 480 }], ptt_count_by_speaker: [{ speaker: "OP-12 Cpl. Anand", count: 14 }, { speaker: "OP-15 Lt. Sharma", count: 10 }, { speaker: "Col. Mehta", count: 16 }], mean_response_time_s: 3.8 },
  "CS-027": { talk_time_by_speaker: [{ speaker: "OP-03 Sgt. Kumar", seconds: 480 }, { speaker: "Brig. Rao", seconds: 360 }], ptt_count_by_speaker: [{ speaker: "OP-03 Sgt. Kumar", count: 12 }, { speaker: "Brig. Rao", count: 8 }], mean_response_time_s: 5.1 },
  "CS-029": { talk_time_by_speaker: [{ speaker: "OP-07 Sgt. Raghav", seconds: 900 }, { speaker: "OP-18 Cpl. Verma", seconds: 660 }, { speaker: "Col. Mehta", seconds: 540 }, { speaker: "Brig. Rao", seconds: 300 }], ptt_count_by_speaker: [{ speaker: "OP-07 Sgt. Raghav", count: 22 }, { speaker: "OP-18 Cpl. Verma", count: 16 }, { speaker: "Col. Mehta", count: 14 }, { speaker: "Brig. Rao", count: 6 }], mean_response_time_s: 3.5 },
  "CS-030": { talk_time_by_speaker: [{ speaker: "OP-12 Cpl. Anand", seconds: 600 }, { speaker: "Col. Mehta", seconds: 480 }], ptt_count_by_speaker: [{ speaker: "OP-12 Cpl. Anand", count: 15 }, { speaker: "Col. Mehta", count: 10 }], mean_response_time_s: 4.0 },
  "CS-020": { talk_time_by_speaker: [{ speaker: "OP-07 Sgt. Raghav", seconds: 960 }, { speaker: "OP-03 Sgt. Kumar", seconds: 720 }, { speaker: "Col. Mehta", seconds: 540 }], ptt_count_by_speaker: [{ speaker: "OP-07 Sgt. Raghav", count: 20 }, { speaker: "OP-03 Sgt. Kumar", count: 16 }, { speaker: "Col. Mehta", count: 12 }], mean_response_time_s: 3.2 },
  "CS-021": { talk_time_by_speaker: [{ speaker: "OP-15 Lt. Sharma", seconds: 540 }, { speaker: "Brig. Rao", seconds: 420 }], ptt_count_by_speaker: [{ speaker: "OP-15 Lt. Sharma", count: 14 }, { speaker: "Brig. Rao", count: 8 }], mean_response_time_s: 4.8 },
  "CS-023": { talk_time_by_speaker: [{ speaker: "OP-12 Cpl. Anand", seconds: 360 }, { speaker: "Col. Mehta", seconds: 300 }], ptt_count_by_speaker: [{ speaker: "OP-12 Cpl. Anand", count: 10 }, { speaker: "Col. Mehta", count: 8 }], mean_response_time_s: 3.9 },
};

// ===== JURISDICTION ZONES =====
export interface JurisdictionZone {
  zone_id: string;
  zone_name: string;
  zone_type: "Operational" | "Restricted" | "Exclusion" | "International";
  rule_set_name: string;
  rule_set_id: string;
  altitude_range: { min: number; max: number } | null;
  effective_from: string;
  effective_until: string | null;
  active_threats: number;
  active_missions: number;
  last_updated: string;
}

export const jurisdictionZones: JurisdictionZone[] = [
  { zone_id: "JZ-001", zone_name: "Zone Alpha — Core Defence", zone_type: "Operational", rule_set_name: "Full Engagement", rule_set_id: "RS-001", altitude_range: { min: 0, max: 8000 }, effective_from: "2026-01-15T00:00:00Z", effective_until: null, active_threats: 2, active_missions: 1, last_updated: "2026-03-20T10:00:00Z" },
  { zone_id: "JZ-002", zone_name: "Zone Bravo — Forward Buffer", zone_type: "Operational", rule_set_name: "Standard Rules", rule_set_id: "RS-002", altitude_range: { min: 0, max: 6000 }, effective_from: "2026-01-15T00:00:00Z", effective_until: null, active_threats: 1, active_missions: 1, last_updated: "2026-03-18T14:00:00Z" },
  { zone_id: "JZ-003", zone_name: "Zone Charlie — Civilian Corridor", zone_type: "Restricted", rule_set_name: "Restricted Engagement", rule_set_id: "RS-003", altitude_range: { min: 0, max: 4000 }, effective_from: "2026-02-01T00:00:00Z", effective_until: "2026-06-30T23:59:59Z", active_threats: 0, active_missions: 0, last_updated: "2026-03-15T09:00:00Z" },
  { zone_id: "JZ-004", zone_name: "Zone Delta — Border Exclusion", zone_type: "Exclusion", rule_set_name: "No Engagement", rule_set_id: "RS-004", altitude_range: null, effective_from: "2026-01-01T00:00:00Z", effective_until: null, active_threats: 1, active_missions: 0, last_updated: "2026-03-10T06:00:00Z" },
  { zone_id: "JZ-005", zone_name: "International Boundary Strip", zone_type: "International", rule_set_name: "No Engagement", rule_set_id: "RS-004", altitude_range: null, effective_from: "2026-01-01T00:00:00Z", effective_until: null, active_threats: 0, active_missions: 0, last_updated: "2026-01-15T00:00:00Z" },
];

export interface RuleSet {
  rule_set_id: string;
  rule_set_name: string;
  description: string;
  authority: string;
  zones_count: number;
  rf_jamming: "Permitted" | "Restricted" | "Prohibited";
  dew: "Permitted" | "Restricted" | "Prohibited";
  kinetic_cram: "Permitted" | "Restricted" | "Prohibited";
  drone_track: "Permitted" | "Restricted" | "Prohibited";
  drone_kinetic: "Permitted" | "Restricted" | "Prohibited";
  last_updated: string;
  created_by: string;
}

export const ruleSets: RuleSet[] = [
  { rule_set_id: "RS-001", rule_set_name: "Full Engagement", description: "All engagement methods permitted within core defence perimeter.", authority: "Ministry of Defence — Northern Command", zones_count: 1, rf_jamming: "Permitted", dew: "Permitted", kinetic_cram: "Permitted", drone_track: "Permitted", drone_kinetic: "Permitted", last_updated: "2026-03-01T00:00:00Z", created_by: "Col. Arjun Mehta" },
  { rule_set_id: "RS-002", rule_set_name: "Standard Rules", description: "RF and drone intercept permitted. Kinetic and DEW require command approval.", authority: "Ministry of Defence — Northern Command", zones_count: 1, rf_jamming: "Permitted", dew: "Restricted", kinetic_cram: "Restricted", drone_track: "Permitted", drone_kinetic: "Restricted", last_updated: "2026-02-15T00:00:00Z", created_by: "Col. Arjun Mehta" },
  { rule_set_id: "RS-003", rule_set_name: "Restricted Engagement", description: "Only RF jamming permitted with command approval. No kinetic or DEW.", authority: "Ministry of Defence — Legal Division", zones_count: 1, rf_jamming: "Restricted", dew: "Prohibited", kinetic_cram: "Prohibited", drone_track: "Permitted", drone_kinetic: "Prohibited", last_updated: "2026-02-01T00:00:00Z", created_by: "Brig. Sanjay Rao" },
  { rule_set_id: "RS-004", rule_set_name: "No Engagement", description: "All active engagement prohibited. Passive tracking only.", authority: "International Treaty — LOC Agreement", zones_count: 2, rf_jamming: "Prohibited", dew: "Prohibited", kinetic_cram: "Prohibited", drone_track: "Permitted", drone_kinetic: "Prohibited", last_updated: "2026-01-15T00:00:00Z", created_by: "Legal Division" },
];

// ===== ELEVATE AI REPORTS =====
export interface ElevateReport {
  report_id: string;
  report_type: "Coverage Gap" | "Asset Effectiveness" | "Response Time" | "Threat Pattern" | "Swarm Response" | "Comms Effectiveness" | "AI Parameters" | "Operator Insights";
  headline: string;
  severity: "Low" | "Medium" | "High";
  generated_at: string;
  missions_analysed: number;
  aars_ingested: number;
  key_metric: string;
  key_value: string;
}

export const elevateReports: ElevateReport[] = [
  { report_id: "ELV-R-001", report_type: "Coverage Gap", headline: "Eastern corridor has 23% coverage deficit during 0200-0500 window", severity: "High", generated_at: "2026-03-23T04:00:00Z", missions_analysed: 45, aars_ingested: 38, key_metric: "Coverage %", key_value: "77%" },
  { report_id: "ELV-R-002", report_type: "Asset Effectiveness", headline: "DroneGun Tactical outperforms DedroneDefender by 34% on commercial recon targets", severity: "Medium", generated_at: "2026-03-23T04:00:00Z", missions_analysed: 45, aars_ingested: 38, key_metric: "Neutralisation Rate", key_value: "94%" },
  { report_id: "ELV-R-003", report_type: "Response Time", headline: "Dispatch-to-acceptance bottleneck: median 18s, p95 42s", severity: "Medium", generated_at: "2026-03-23T04:00:00Z", missions_analysed: 45, aars_ingested: 38, key_metric: "Median Accept Time", key_value: "18s" },
  { report_id: "ELV-R-004", report_type: "Threat Pattern", headline: "78% of hostile ingress occurs via northern boundary between 0500-0700", severity: "High", generated_at: "2026-03-23T04:00:00Z", missions_analysed: 45, aars_ingested: 38, key_metric: "Ingress Window", key_value: "0500-0700" },
  { report_id: "ELV-R-005", report_type: "Swarm Response", headline: "Swarm neutralisation rate at 82% — above 80% threshold but marginal", severity: "Medium", generated_at: "2026-03-23T04:00:00Z", missions_analysed: 45, aars_ingested: 38, key_metric: "Swarm Success", key_value: "82%" },
  { report_id: "ELV-R-006", report_type: "Comms Effectiveness", headline: "High PTT frequency correlates with 12% faster engagement completion", severity: "Low", generated_at: "2026-03-23T04:00:00Z", missions_analysed: 45, aars_ingested: 38, key_metric: "Correlation", key_value: "+12%" },
  { report_id: "ELV-R-007", report_type: "AI Parameters", headline: "Recommend increasing Intel AI correlation confidence from 0.70 to 0.75", severity: "Low", generated_at: "2026-03-23T04:00:00Z", missions_analysed: 45, aars_ingested: 38, key_metric: "False Positive Rate", key_value: "8.2%" },
  { report_id: "ELV-R-008", report_type: "Operator Insights", headline: "C-UAS operators have 15% faster acceptance than drone operators", severity: "Low", generated_at: "2026-03-23T04:00:00Z", missions_analysed: 45, aars_ingested: 38, key_metric: "Acceptance Delta", key_value: "15%" },
  { report_id: "ELV-R-009", report_type: "Coverage Gap", headline: "Southern radar zone offline for 4h — 12% detection gap in Zone Delta", severity: "High", generated_at: "2026-03-22T04:00:00Z", missions_analysed: 42, aars_ingested: 35, key_metric: "Gap Duration", key_value: "4h" },
  { report_id: "ELV-R-010", report_type: "Asset Effectiveness", headline: "HELIOS DEW underperforming — 45% neutralisation rate vs 78% fleet average", severity: "High", generated_at: "2026-03-22T04:00:00Z", missions_analysed: 42, aars_ingested: 35, key_metric: "Neutralisation Rate", key_value: "45%" },
];

export interface ElevateRecommendation {
  rec_id: string;
  parameter: string;
  engine: "Intel AI" | "Strike AI";
  current_value: string;
  recommended_value: string;
  confidence: number;
  expected_impact: string;
  status: "Pending" | "Applied" | "Dismissed";
}

export const elevateRecommendations: ElevateRecommendation[] = [
  { rec_id: "REC-001", parameter: "Correlation confidence threshold", engine: "Intel AI", current_value: "0.70", recommended_value: "0.75", confidence: 0.82, expected_impact: "Reduce false positives by ~12%", status: "Pending" },
  { rec_id: "REC-002", parameter: "Swarm classification radius", engine: "Intel AI", current_value: "500m", recommended_value: "400m", confidence: 0.68, expected_impact: "Earlier swarm detection by ~8s", status: "Pending" },
  { rec_id: "REC-003", parameter: "Task acceptance timeout", engine: "Strike AI", current_value: "120s", recommended_value: "90s", confidence: 0.74, expected_impact: "Faster operator escalation", status: "Pending" },
  { rec_id: "REC-004", parameter: "Mission confidence threshold", engine: "Strike AI", current_value: "0.80", recommended_value: "0.85", confidence: 0.71, expected_impact: "Reduce low-confidence dispatches by ~18%", status: "Pending" },
  { rec_id: "REC-005", parameter: "Swarm drone count threshold", engine: "Intel AI", current_value: "3", recommended_value: "4", confidence: 0.65, expected_impact: "Reduce false swarm alerts from civilian clusters", status: "Pending" },
  { rec_id: "REC-006", parameter: "Correlation time window", engine: "Intel AI", current_value: "30s", recommended_value: "25s", confidence: 0.78, expected_impact: "Tighter temporal correlation, fewer stale links", status: "Applied" },
  { rec_id: "REC-007", parameter: "Abortable window — RF jamming", engine: "Strike AI", current_value: "15s", recommended_value: "20s", confidence: 0.80, expected_impact: "More command review time before engagement", status: "Applied" },
  { rec_id: "REC-008", parameter: "Operator type preference", engine: "Strike AI", current_value: "C-UAS", recommended_value: "Balanced", confidence: 0.62, expected_impact: "Better asset utilisation across operator types", status: "Dismissed" },
  { rec_id: "REC-009", parameter: "Swarm confidence threshold", engine: "Intel AI", current_value: "0.75", recommended_value: "0.80", confidence: 0.69, expected_impact: "Higher precision swarm classification", status: "Pending" },
  { rec_id: "REC-010", parameter: "Abortable window — drone intercept", engine: "Strike AI", current_value: "15s", recommended_value: "12s", confidence: 0.73, expected_impact: "Faster intercept engagement initiation", status: "Pending" },
];

/* ================================================================== */
/*  Observations                                                       */
/* ================================================================== */
export const observations: Observation[] = [
  { id: "OBS_101", source_type: "RADAR", timestamp: "2026-04-03T20:31:00+05:30", location: { lat: 31.3310, lng: 75.5772, alt: 120 }, note: "Fast contact, bearing 225°", state: "PROMOTED", promoted_to_trace_id: "TRC_201" },
  { id: "OBS_102", source_type: "RF", timestamp: "2026-04-03T20:33:00+05:30", location: { lat: 31.3305, lng: 75.5768, alt: 0 }, note: "Intermittent downlink signature 5.8GHz", state: "PROMOTED", promoted_to_trace_id: "TRC_201" },
  { id: "OBS_103", source_type: "SITREP", timestamp: "2026-04-03T20:34:00+05:30", location: { lat: 31.3322, lng: 75.5754, alt: 0 }, note: "Small rotary-wing UAV near perimeter", confidence: 0.72, state: "PROMOTED", promoted_to_trace_id: "TRC_202" },
  { id: "OBS_104", source_type: "OPTICAL", timestamp: "2026-04-03T20:35:00+05:30", location: { lat: 31.3288, lng: 75.5822, alt: 80 }, note: "Brief visual lock, then occluded", state: "CREATED" },
  { id: "OBS_105", source_type: "ACOUSTIC", timestamp: "2026-04-03T20:36:00+05:30", location: { lat: 31.3295, lng: 75.5790, alt: 0 }, note: "Low-frequency rotor pattern", state: "PROMOTED", promoted_to_trace_id: "TRC_202" },
  { id: "OBS_106", source_type: "RF", timestamp: "2026-04-03T20:37:00+05:30", location: { lat: 31.3265, lng: 75.5830, alt: 0 }, note: "Frequency drift suspected 2.4GHz", state: "CREATED" },
  { id: "OBS_107", source_type: "RADAR", timestamp: "2026-04-03T20:38:00+05:30", location: { lat: 31.3190, lng: 75.5695, alt: 0 }, note: "Weak contact, low RCS — possible false", state: "SPAM" },
  { id: "OBS_108", source_type: "SITREP", timestamp: "2026-04-03T20:40:00+05:30", location: { lat: 31.3330, lng: 75.5740, alt: 0 }, note: "Flashing navigation light reported", state: "CREATED" },
];

/* ================================================================== */
/*  Traces                                                             */
/* ================================================================== */
export const traces: Trace[] = [
  { id: "TRC_201", derived_from_obs: ["OBS_101", "OBS_102"], state: "PROMOTED", last_update: "2026-04-03T20:41:00+05:30", promoted_to_intel_id: "INT_013", path_points: [{ lat: 31.3310, lng: 75.5772 }, { lat: 31.3308, lng: 75.5770 }, { lat: 31.3306, lng: 75.5769 }, { lat: 31.3305, lng: 75.5768 }, { lat: 31.3303, lng: 75.5767 }] },
  { id: "TRC_202", derived_from_obs: ["OBS_103", "OBS_105"], state: "PROMOTED", last_update: "2026-04-03T20:42:00+05:30", promoted_to_intel_id: "INT_012", path_points: [{ lat: 31.3322, lng: 75.5754 }, { lat: 31.3315, lng: 75.5760 }, { lat: 31.3308, lng: 75.5770 }, { lat: 31.3295, lng: 75.5790 }] },
  { id: "TRC_203", derived_from_obs: ["OBS_104"], state: "DROPPED", last_update: "2026-04-03T20:37:00+05:30", drop_reason: "Lost optical lock", path_points: [{ lat: 31.3288, lng: 75.5822 }] },
];

/* ================================================================== */
/*  Operational Tasks                                                  */
/* ================================================================== */
export const operationalTasks: OperationalTask[] = [
  { id: "TSK_5001", linked_mission_id: "M_1001", state: "IN_PROGRESS", assignee: "Op. Rajan Kumar", assignee_id: "OP_RAJAN_14", note: "Jammer alignment + engagement" },
  { id: "TSK_5002", linked_mission_id: "M_1001", state: "COMPLETED", assignee: "Lt. Vikram Nair", outcome: "SUCCESS", note: "Interceptor launch sequence" },
  { id: "TSK_5003", linked_mission_id: "M_1003", state: "PENDING_ACCEPTANCE", assignee: "Op. Rajan Kumar", assignee_id: "OP_RAJAN_14", timer_remaining_sec: 150, note: "Jamming deployment" },
  { id: "TSK_5004", linked_mission_id: "M_1002", state: "DISPATCHED", assignee: "Lt. Vikram Nair", note: "Manual engagement prep" },
  { id: "TSK_5005", linked_mission_id: "M_1002", state: "EXPIRED", assignee: "Lt. Vikram Nair", outcome: "FAILURE", reason: "No response within window" },
];
/* ================================================================== */
/*  UAS (Unmanned Aerial Systems) Catalogue                            */
/* ================================================================== */

export interface UASAsset {
  // IDENTITY
  id: string;           // "DD_1"
  assetId: string;      // "DD 1"
  name: string;
  manufacturer: string;
  assetClass: string;
  deployment: string;
  country?: string;     // owning/operating country
  // PHYSICAL
  weightG: number;      // grams
  lengthMm: number;     // mm
  wingspanMm: number;   // mm (legacy — surfaced as Breadth)
  breadthMm?: number;   // mm
  heightMm?: number;    // mm
  payload?: string;     // payload type (Physical)
  material: string;
  propulsion: string;
  maxSpeedMs: number;   // m/s
  cruiseSpeedMs: number; // m/s
  enduranceMin: number; // minutes
  rangeM: number;       // metres
  altitudeM: number;    // metres
  powerSource: string;
  // SENSORS
  sensors: string;      // comma-separated
  link: string;
  navigation: string;
  // ENGAGEMENT
  method: string;       // DRONE_INTERCEPT (only field for UAS engagement per source sheet)
}

export const uasAssets: UASAsset[] = [
  {
    id: "DD_1", assetId: "DD 1", name: "Heron", manufacturer: "IAI · India",
    assetClass: "MALE UAV", deployment: "Ground Launch",
    weightG: 1150000, lengthMm: 8500, wingspanMm: 16600,
    material: "Carbon fibre composite + aluminium",
    propulsion: "Fixed-wing - Rotax 914 pusher",
    maxSpeedMs: 55, cruiseSpeedMs: 39, enduranceMin: 2400,
    rangeM: 350000, altitudeM: 10000, powerSource: "Aviation fuel (Avgas)",
    sensors: "EO/IR, SAR, SIGINT",
    link: "Encrypted LOS, Encrypted SATCOM",
    navigation: "GPS, GLONASS, INS",
    method: "DRONE_INTERCEPT",
  },
  {
    id: "DD_2", assetId: "DD 2", name: "Heron TP", manufacturer: "IAI · India",
    assetClass: "MALE UCAV", deployment: "Ground Launch",
    weightG: 4650000, lengthMm: 14000, wingspanMm: 26000,
    material: "Carbon fibre composite",
    propulsion: "Fixed-wing - Pratt & Whitney PT6 turboprop",
    maxSpeedMs: 111, cruiseSpeedMs: 78, enduranceMin: 2160,
    rangeM: 1000000, altitudeM: 13700, powerSource: "Aviation fuel (Jet-A)",
    sensors: "EO/IR, SAR, SIGINT, Lidar",
    link: "Encrypted SATCOM",
    navigation: "GPS, GLONASS, INS",
    method: "DRONE_INTERCEPT",
  },
  {
    id: "DD_3", assetId: "DD 3", name: "Rustom-II (TAPAS-BH)", manufacturer: "ADE · DRDO",
    assetClass: "MALE UAV", deployment: "Ground Launch",
    weightG: 1800000, lengthMm: 9500, wingspanMm: 20600,
    material: "Carbon fibre composite",
    propulsion: "Fixed-wing - twin turboprop",
    maxSpeedMs: 64, cruiseSpeedMs: 45, enduranceMin: 1440,
    rangeM: 250000, altitudeM: 9000, powerSource: "Aviation fuel",
    sensors: "EO/IR, SAR, SIGINT",
    link: "Encrypted LOS, Encrypted SATCOM",
    navigation: "GPS, GLONASS, INS",
    method: "DRONE_INTERCEPT",
  },
  {
    id: "DD_4", assetId: "DD 4", name: "Searcher Mk II", manufacturer: "IAI · India",
    assetClass: "Tactical UAV", deployment: "Ground Launch",
    weightG: 436000, lengthMm: 5850, wingspanMm: 8540,
    material: "Composite + aluminium",
    propulsion: "Fixed-wing - Limbach L275E pusher",
    maxSpeedMs: 56, cruiseSpeedMs: 36, enduranceMin: 1080,
    rangeM: 300000, altitudeM: 6100, powerSource: "Avgas",
    sensors: "EO/IR",
    link: "Encrypted LOS",
    navigation: "GPS, INS",
    method: "DRONE_INTERCEPT",
  },
  {
    id: "DD_5", assetId: "DD 5", name: "Switch UAV", manufacturer: "ideaForge",
    assetClass: "Tactical VTOL UAV", deployment: "VTOL Ground Launch",
    weightG: 6500, lengthMm: 1450, wingspanMm: 1450,
    material: "Polymer composite",
    propulsion: "VTOL fixed-wing - electric",
    maxSpeedMs: 36, cruiseSpeedMs: 22, enduranceMin: 90,
    rangeM: 15000, altitudeM: 5000, powerSource: "LiPo battery",
    sensors: "EO/IR",
    link: "Encrypted RF",
    navigation: "GPS, GLONASS",
    method: "DRONE_INTERCEPT",
  },
  {
    id: "DD_6", assetId: "DD 6", name: "Ninja UAV", manufacturer: "DRDO",
    assetClass: "Tactical VTOL UAV", deployment: "VTOL Ground Launch",
    weightG: 3500, lengthMm: 700, wingspanMm: 700,
    material: "Polymer composite",
    propulsion: "Rotary - low-noise multi-rotor",
    maxSpeedMs: 22, cruiseSpeedMs: 14, enduranceMin: 45,
    rangeM: 5000, altitudeM: 3000, powerSource: "LiPo battery",
    sensors: "EO/IR",
    link: "Encrypted RF",
    navigation: "GPS, INS",
    method: "DRONE_INTERCEPT",
  },
  {
    id: "DD_7", assetId: "DD 7", name: "Netra UAV", manufacturer: "ideaForge",
    assetClass: "Mini UAV", deployment: "Handheld Launch",
    weightG: 1500, lengthMm: 450, wingspanMm: 450,
    material: "Polymer composite",
    propulsion: "Rotary - quad-rotor",
    maxSpeedMs: 15, cruiseSpeedMs: 9, enduranceMin: 30,
    rangeM: 2000, altitudeM: 1000, powerSource: "LiPo battery",
    sensors: "EO/IR",
    link: "Encrypted RF",
    navigation: "GPS, Barometric Altimeter",
    method: "DRONE_INTERCEPT",
  },
  {
    id: "DD_8", assetId: "DD 8", name: "Black Kite UAV", manufacturer: "ideaForge",
    assetClass: "Mini UAV", deployment: "Handheld Launch",
    weightG: 1800, lengthMm: 500, wingspanMm: 500,
    material: "Polymer composite",
    propulsion: "Rotary - quad-rotor",
    maxSpeedMs: 17, cruiseSpeedMs: 10, enduranceMin: 35,
    rangeM: 3000, altitudeM: 2000, powerSource: "LiPo battery",
    sensors: "EO/IR",
    link: "Encrypted RF",
    navigation: "GPS, GLONASS",
    method: "DRONE_INTERCEPT",
  },
  {
    id: "DD_9", assetId: "DD 9", name: "Archer UAV", manufacturer: "DRDO",
    assetClass: "MALE UCAV", deployment: "Ground Launch",
    weightG: 1500000, lengthMm: 9000, wingspanMm: 15000,
    material: "Carbon fibre composite",
    propulsion: "Fixed-wing - turboprop",
    maxSpeedMs: 72, cruiseSpeedMs: 50, enduranceMin: 1200,
    rangeM: 200000, altitudeM: 8000, powerSource: "Aviation fuel",
    sensors: "EO/IR, SAR, Lidar",
    link: "Encrypted LOS, Encrypted SATCOM",
    navigation: "GPS, GLONASS, INS",
    method: "DRONE_INTERCEPT",
  },
  {
    id: "DD_10", assetId: "DD 10", name: "ALS-50", manufacturer: "DRDO",
    assetClass: "Loitering UAV", deployment: "Ground Launch",
    weightG: 50000, lengthMm: 2500, wingspanMm: 2500,
    material: "Carbon fibre + polymer",
    propulsion: "Fixed-wing - electric pusher",
    maxSpeedMs: 55, cruiseSpeedMs: 38, enduranceMin: 60,
    rangeM: 50000, altitudeM: 6000, powerSource: "LiPo battery",
    sensors: "EO/IR",
    link: "Encrypted RF",
    navigation: "GPS, INS",
    method: "DRONE_INTERCEPT",
  },
];

/* ================================================================== */
/*  C-UAS (Counter Unmanned Aerial Systems) Catalogue                  */
/* ================================================================== */

export interface CUASAsset {
  // IDENTITY
  id: string;          // "CUAS_1"
  assetTypeId: string; // "CD 1"
  name: string;
  manufacturer: string;
  assetClass: string;  // Integrated C-UAS | RF Jammer | DEW | Kinetic Interceptor | Loitering Interceptor UAV | C2 Network
  deployment: string;  // Vehicle Mounted | Fixed | Handheld | Manpack | Ground Launch
  country?: string;    // owning/operating country
  // PHYSICAL
  weightKg: string;    // numeric string or "—"
  dimensionsMm: string;
  lengthMm?: string;   // mm
  breadthMm?: string;  // mm
  heightMm?: string;   // mm
  material: string;
  endurance: string;   // "Continuous…" or "240 min" etc.
  rangeM: number;
  powerSource: string;
  powerOutputW: string; // numeric string, "N/A", or "—" (Peak Power)
  // SENSORS
  sensors: string;     // comma-separated or "None"
  c2Link: string;      // description or "N/A"
  // ENGAGEMENT
  frequencyRange?: string; // RF frequency range descriptor
  emVisualisation?: string; // EM visualisation preset
  wave: string;        // RF_COMPOSITE | RF_OMNI | RF_SECTOR | RF_DIRECTIONAL | DEW_BEAM | N/A — KINETIC | N/A
  geometry: string;    // Hemisphere | Sector | Cone | Beam | N/A
  distribution: string;
  behavior: string;
  coverageAz: string;  // "360°" or "N/A"
  coverageEl: string;  // "90°" or "N/A"
  method: string;      // Jamming | DEW | Kinetic | Physical
  quantity: number;
}

export const cuasAssets: CUASAsset[] = [
  {
    id: "CUAS_1", assetTypeId: "CD 1",
    name: "D4 Anti-Drone System (D4S)", manufacturer: "Robin Radar",
    assetClass: "Integrated C-UAS", deployment: "Vehicle Mounted",
    weightKg: "450", dimensionsMm: "1,800", material: "Ruggedised server + aluminium mast",
    endurance: "Continuous (mains powered)", rangeM: 5000,
    powerSource: "Mains AC / vehicle 24V", powerOutputW: "1,000",
    sensors: "Radar, EO/IR", c2Link: "Multi-Band Networked, Encrypted C2",
    wave: "RF_COMPOSITE", geometry: "Hemisphere", distribution: "Layered",
    behavior: "Static", coverageAz: "360°", coverageEl: "90°",
    method: "Jamming", quantity: 12,
  },
  {
    id: "CUAS_2", assetTypeId: "CD 2",
    name: "Indrajaal", manufacturer: "Grene Robotics",
    assetClass: "Integrated C-UAS", deployment: "Fixed",
    weightKg: "200", dimensionsMm: "—", material: "Aluminium chassis + polymer grip",
    endurance: "Continuous (mains powered)", rangeM: 4000,
    powerSource: "Mains AC / solar hybrid", powerOutputW: "2,000",
    sensors: "Radar, EO/IR, Acoustic", c2Link: "Multi-Band RF, Encrypted C2",
    wave: "RF_OMNI", geometry: "Hemisphere", distribution: "Layered",
    behavior: "Pulse", coverageAz: "360°", coverageEl: "90°",
    method: "Jamming", quantity: 4,
  },
  {
    id: "CUAS_3", assetTypeId: "CD 3",
    name: "Saksham C-UAS Grid", manufacturer: "BEL",
    assetClass: "C2 Network", deployment: "Fixed",
    weightKg: "—", dimensionsMm: "—", material: "Aluminium chassis + polymer grip",
    endurance: "Continuous (mains powered)", rangeM: 10000,
    powerSource: "Mains AC", powerOutputW: "—",
    sensors: "Radar, EO/IR, RF", c2Link: "Multi-Band Networked, Encrypted C2",
    wave: "RF_SECTOR", geometry: "Sector", distribution: "Layered",
    behavior: "Sweep", coverageAz: "360°", coverageEl: "60°",
    method: "Jamming", quantity: 8,
  },
  {
    id: "CUAS_4", assetTypeId: "CD 4",
    name: "Paras Anti-Drone System", manufacturer: "Paras Aerospace",
    assetClass: "RF Jammer", deployment: "Vehicle Mounted",
    weightKg: "8.5", dimensionsMm: "850", material: "Polymer composite + aluminium",
    endurance: "240 min", rangeM: 3000,
    powerSource: "Integrated LiPo battery / vehicle 12V", powerOutputW: "750",
    sensors: "None", c2Link: "N/A",
    wave: "RF_DIRECTIONAL", geometry: "Cone", distribution: "Centerline",
    behavior: "Hold", coverageAz: "40°", coverageEl: "30°",
    method: "Jamming", quantity: 50,
  },
  {
    id: "CUAS_5", assetTypeId: "CD 5",
    name: "Anti-Drone Gun (DRDO/BEL)", manufacturer: "BEL",
    assetClass: "RF Jammer", deployment: "Handheld",
    weightKg: "3.2", dimensionsMm: "720", material: "Hardened steel + aluminium turret",
    endurance: "120 min", rangeM: 2000,
    powerSource: "Integrated LiPo battery", powerOutputW: "500",
    sensors: "None", c2Link: "N/A",
    wave: "RF_DIRECTIONAL", geometry: "Cone", distribution: "Centerline",
    behavior: "Hold", coverageAz: "50°", coverageEl: "35°",
    method: "Jamming", quantity: 120,
  },
  {
    id: "CUAS_6", assetTypeId: "CD 6",
    name: "SkyWall 100", manufacturer: "OpenWorks Engineering / UK",
    assetClass: "RF Jammer", deployment: "Handheld",
    weightKg: "4.8", dimensionsMm: "920", material: "Hardened steel chassis + aluminium",
    endurance: "240 min", rangeM: 2000,
    powerSource: "Integrated LiPo battery", powerOutputW: "400",
    sensors: "None", c2Link: "N/A",
    wave: "RF_DIRECTIONAL", geometry: "Cone", distribution: "Centerline",
    behavior: "Hold", coverageAz: "30°", coverageEl: "20°",
    method: "Jamming", quantity: 30,
  },
  {
    id: "CUAS_7", assetTypeId: "CD 7",
    name: "DRDO Laser DEW (Mk-II)", manufacturer: "DRDO",
    assetClass: "DEW", deployment: "Vehicle Mounted",
    weightKg: "2,500", dimensionsMm: "1,200", material: "Aluminium chassis + hardened optics housing",
    endurance: "Continuous (vehicle powered)", rangeM: 2000,
    powerSource: "Vehicle 24V + dedicated generator", powerOutputW: "10,000",
    sensors: "EO/IR, Radar, Lidar", c2Link: "Encrypted C2",
    wave: "DEW_BEAM", geometry: "Beam", distribution: "Centerline",
    behavior: "Hold", coverageAz: "N/A", coverageEl: "N/A",
    method: "DEW", quantity: 6,
  },
  {
    id: "CUAS_8", assetTypeId: "CD 8",
    name: "Adani–DRDO DEW System", manufacturer: "DRDO",
    assetClass: "DEW", deployment: "Vehicle Mounted",
    weightKg: "3,000", dimensionsMm: "1,400", material: "Hardened steel launcher + composite rounds",
    endurance: "Continuous (vehicle powered)", rangeM: 2500,
    powerSource: "Vehicle 24V + dedicated generator", powerOutputW: "15,000",
    sensors: "EO/IR, Radar, Lidar", c2Link: "Encrypted C2",
    wave: "DEW_BEAM", geometry: "Beam", distribution: "Centerline",
    behavior: "Hold", coverageAz: "N/A", coverageEl: "N/A",
    method: "DEW", quantity: 4,
  },
  {
    id: "CUAS_9", assetTypeId: "CD 9",
    name: "Paras Laser System", manufacturer: "Paras Aerospace",
    assetClass: "DEW", deployment: "Vehicle Mounted",
    weightKg: "1,800", dimensionsMm: "1,000", material: "Carbon fibre + aluminium",
    endurance: "Continuous (vehicle powered)", rangeM: 1500,
    powerSource: "Vehicle 24V + battery bank", powerOutputW: "5,000",
    sensors: "EO/IR, Lidar", c2Link: "Encrypted C2",
    wave: "DEW_BEAM", geometry: "Beam", distribution: "Centerline",
    behavior: "Hold", coverageAz: "N/A", coverageEl: "N/A",
    method: "DEW", quantity: 8,
  },
  {
    id: "CUAS_10", assetTypeId: "CD 10",
    name: "Bhargavastra", manufacturer: "Solar Defence & Aerospace",
    assetClass: "Kinetic Interceptor", deployment: "Vehicle Mounted",
    weightKg: "5,000", dimensionsMm: "2,200", material: "Steel vehicle chassis",
    endurance: "Continuous (mains powered) · 12-round magazine", rangeM: 5000,
    powerSource: "Mains AC / vehicle 24V", powerOutputW: "N/A",
    sensors: "Radar, EO/IR", c2Link: "Encrypted Fire Control",
    wave: "N/A — KINETIC", geometry: "N/A", distribution: "N/A",
    behavior: "N/A", coverageAz: "N/A", coverageEl: "N/A",
    method: "Kinetic", quantity: 15,
  },
  {
    id: "CUAS_11", assetTypeId: "CD 11",
    name: "Nagastra-1", manufacturer: "Solar Defence & Aerospace",
    assetClass: "Loitering Interceptor UAV", deployment: "Ground Launch",
    weightKg: "2", dimensionsMm: "550", material: "Aluminium chassis + polymer frame",
    endurance: "15 min", rangeM: 3000,
    powerSource: "LiPo battery", powerOutputW: "N/A",
    sensors: "EO/IR", c2Link: "Encrypted RF",
    wave: "N/A", geometry: "N/A", distribution: "N/A",
    behavior: "N/A", coverageAz: "N/A", coverageEl: "N/A",
    method: "Physical", quantity: 100,
  },
  {
    id: "CUAS_12", assetTypeId: "CD 12",
    name: "ASHWA C-UAS Vehicle", manufacturer: "BEL",
    assetClass: "Integrated C-UAS", deployment: "Vehicle Mounted",
    weightKg: "4,000", dimensionsMm: "—", material: "Hardened steel + aluminium masts",
    endurance: "Continuous (vehicle engine)", rangeM: 5000,
    powerSource: "Vehicle 24V + generator", powerOutputW: "—",
    sensors: "Radar, EO/IR, RF", c2Link: "Encrypted C2",
    wave: "RF_COMPOSITE", geometry: "Hemisphere", distribution: "Layered",
    behavior: "Hold", coverageAz: "360°", coverageEl: "90°",
    method: "Jamming", quantity: 10,
  },
  {
    id: "CUAS_13", assetTypeId: "CD 13",
    name: "SAMSAR Manpack Jammer", manufacturer: "BEL",
    assetClass: "RF Jammer", deployment: "Manpack",
    weightKg: "9.5", dimensionsMm: "900", material: "Aluminium chassis · Polymer frame",
    endurance: "240 min", rangeM: 2000,
    powerSource: "Integrated LiPo battery", powerOutputW: "600",
    sensors: "None", c2Link: "N/A",
    wave: "RF_DIRECTIONAL", geometry: "Cone", distribution: "Centerline",
    behavior: "Hold", coverageAz: "40°", coverageEl: "30°",
    method: "Jamming", quantity: 60,
  },
  {
    id: "CUAS_14", assetTypeId: "CD 14",
    name: "BEL LSTAR C-UAS", manufacturer: "BEL",
    assetClass: "Integrated C-UAS", deployment: "Fixed",
    weightKg: "—", dimensionsMm: "—", material: "Hardened Steel · Aluminium Masts",
    endurance: "Continuous (Mains AC)", rangeM: 5000,
    powerSource: "Mains AC + UPS backup", powerOutputW: "5,000",
    sensors: "Radar, EO/IR, RF", c2Link: "Encrypted C2, Multi-Band RF",
    wave: "RF_COMPOSITE", geometry: "Hemisphere", distribution: "Layered",
    behavior: "Hold", coverageAz: "360°", coverageEl: "90°",
    method: "Jamming", quantity: 6,
  },
];

/* ================================================================== */
/*  Sites Catalogue                                                    */
/* ================================================================== */

export interface Site {
  id: string;                   // "SITE_1"
  siteId: string;               // "ST 1"
  name: string;
  alias: string;
  category: string;             // Hospital | School | Place of Worship | Airport / Airstrip | Power Station | Dam | Broadcast Tower | Railway Station | Bridge / Overpass | Fuel Depot | Cultural Heritage Site | Government Office | Courthouse | …
  sector: string;               // Civilian | Government | Critical Infrastructure | Military
  priority: string;             // Critical | High | Medium | Low
  threatLevel: string;          // Severe | High | Medium | Low
  areaName: string;
  lat: number;
  lon: number;
  altitudeM: number;
  terrainType: string;          // Urban | Suburban | Rural | Mountain
  occupancy: string;            // Very High (>2000) | High (500–2000) | Medium (50–500) | Low (<50)
  operationalHours: string;     // 24/7 | Business Hours | Daytime Only
  structureType: string;        // Multi-storey Building | Campus / Complex | Open Compound | Tower / Mast | Underground / Bunker | Single-storey Building | Open Terrain Feature
  airDefenceCoverage: string;   // Full | Partial | None
  protectedStatus: string;      // Geneva Convention Protected | Restricted Engagement Zone | No Special Status
  jurisdiction: string;
  analystNotes: string;
}

export const sites: Site[] = [
  {
    id: "SITE_1", siteId: "ST 1",
    name: "SMHS Hospital (Shri Maharaja Hari Singh Hospital)",
    alias: "ANGEL-01",
    category: "Hospital", sector: "Civilian",
    priority: "Critical", threatLevel: "High",
    areaName: "Karan Nagar, Srinagar",
    lat: 34.0856, lon: 74.8056, altitudeM: 1585,
    terrainType: "Urban", occupancy: "Very High (>2000)",
    operationalHours: "24/7", structureType: "Multi-storey Building",
    airDefenceCoverage: "Partial", protectedStatus: "Geneva Convention Protected",
    jurisdiction: "Northern Command (J1)",
    analystNotes:
      "Largest tertiary care hospital in Kashmir Valley. ~3,200 outpatients daily. Affiliated with Govt Medical College Srinagar. 890 operational beds. Critical trauma facility — loss would collapse emergency medical capacity for the valley.",
  },
  {
    id: "SITE_2", siteId: "ST 2",
    name: "SKIMS (Sher-i-Kashmir Institute of Medical Sciences)",
    alias: "ANGEL-02",
    category: "Hospital", sector: "Civilian",
    priority: "Critical", threatLevel: "High",
    areaName: "Soura, Srinagar",
    lat: 34.1152, lon: 74.8261, altitudeM: 1595,
    terrainType: "Urban", occupancy: "Very High (>2000)",
    operationalHours: "24/7", structureType: "Campus / Complex",
    airDefenceCoverage: "Partial", protectedStatus: "Geneva Convention Protected",
    jurisdiction: "Northern Command (J1)",
    analystNotes:
      "Premier super-speciality hospital and research institute for Kashmir. Handles cardiology, neurology, oncology. Serves entire J&K UT. Over 1,500 beds. Only facility for several advanced procedures in the region.",
  },
  {
    id: "SITE_3", siteId: "ST 3",
    name: "Government Medical College (GMC) Srinagar",
    alias: "MEDCOL-01",
    category: "Hospital", sector: "Civilian",
    priority: "High", threatLevel: "Medium",
    areaName: "Karan Nagar, Srinagar",
    lat: 34.0862, lon: 74.8052, altitudeM: 1583,
    terrainType: "Urban", occupancy: "High (500–2000)",
    operationalHours: "24/7", structureType: "Campus / Complex",
    airDefenceCoverage: "Partial", protectedStatus: "Geneva Convention Protected",
    jurisdiction: "Northern Command (J1)",
    analystNotes:
      "Primary medical education and research campus co-located with SMHS Hospital. Disruption would impact both healthcare delivery and medical training across J&K.",
  },
  {
    id: "SITE_4", siteId: "ST 4",
    name: "Hari Parbat Fort",
    alias: "CROWN-01",
    category: "Cultural Heritage Site", sector: "Civilian",
    priority: "High", threatLevel: "Medium",
    areaName: "Hari Parbat Hill, Srinagar",
    lat: 34.1, lon: 74.8072, altitudeM: 1680,
    terrainType: "Urban", occupancy: "Medium (50–500)",
    operationalHours: "Daytime Only", structureType: "Open Compound",
    airDefenceCoverage: "None", protectedStatus: "No Special Status",
    jurisdiction: "Northern Command (J1)",
    analystNotes:
      "Mughal-era hilltop fort dominating the Srinagar skyline. Built by Afghan Governor Atta Mohammed Khan, fortified by Emperor Akbar in 1590. ASI-protected monument. High symbolic and tourism value. Elevated position gives line-of-sight over much of central Srinagar.",
  },
  {
    id: "SITE_5", siteId: "ST 5",
    name: "Martand Sun Temple (ruins)",
    alias: "SUNTEMPLE",
    category: "Cultural Heritage Site", sector: "Civilian",
    priority: "High", threatLevel: "Low",
    areaName: "Mattan, Anantnag",
    lat: 33.7747, lon: 75.2919, altitudeM: 1981,
    terrainType: "Rural", occupancy: "Low (<50)",
    operationalHours: "Daytime Only", structureType: "Open Terrain Feature",
    airDefenceCoverage: "None", protectedStatus: "No Special Status",
    jurisdiction: "Northern Command (J1)",
    analystNotes:
      "8th-century Kashmiri Hindu temple ruins, considered among the finest examples of ancient Kashmiri architecture. ASI Monument of National Importance. Remote mountain plateau location. High cultural and heritage significance.",
  },
  {
    id: "SITE_6", siteId: "ST 6",
    name: "Jamia Masjid Srinagar",
    alias: "MASJID-01",
    category: "Place of Worship", sector: "Civilian",
    priority: "High", threatLevel: "Medium",
    areaName: "Nowhatta, Old City Srinagar",
    lat: 34.0914, lon: 74.8046, altitudeM: 1587,
    terrainType: "Urban", occupancy: "Very High (>2000)",
    operationalHours: "Daytime Only", structureType: "Multi-storey Building",
    airDefenceCoverage: "None", protectedStatus: "No Special Status",
    jurisdiction: "Northern Command (J1)",
    analystNotes:
      "Largest mosque in Kashmir, originally built 1394 AD by Sultan Sikander, rebuilt multiple times. Capacity ~33,000 worshippers for Friday prayers. Significant cultural and religious symbol. Any strike would have severe socio-political consequences.",
  },
  {
    id: "SITE_7", siteId: "ST 7",
    name: "Shankaracharya Temple (Jyeshteshwara Temple)",
    alias: "SHANKA-01",
    category: "Place of Worship", sector: "Civilian",
    priority: "Medium", threatLevel: "Low",
    areaName: "Shankaracharya Hill, Srinagar",
    lat: 34.0858, lon: 74.8261, altitudeM: 1100,
    terrainType: "Urban", occupancy: "Medium (50–500)",
    operationalHours: "Daytime Only", structureType: "Single-storey Building",
    airDefenceCoverage: "None", protectedStatus: "No Special Status",
    jurisdiction: "Northern Command (J1)",
    analystNotes:
      "Ancient Hindu temple atop Shankaracharya Hill, 1,000 ft above Srinagar. Dates to 200 BCE, rebuilt multiple times. Dominant landmark and pilgrimage site. Hilltop position offers wide surveillance arc over central Srinagar and Dal Lake.",
  },
  {
    id: "SITE_8", siteId: "ST 8",
    name: "Pari Mahal (Palace of Fairies)",
    alias: "PARIMAHAL",
    category: "Cultural Heritage Site", sector: "Civilian",
    priority: "Medium", threatLevel: "Low",
    areaName: "Zabarwan Range, Srinagar",
    lat: 34.0833, lon: 74.8667, altitudeM: 1828,
    terrainType: "Urban", occupancy: "Low (<50)",
    operationalHours: "Daytime Only", structureType: "Open Compound",
    airDefenceCoverage: "None", protectedStatus: "No Special Status",
    jurisdiction: "Northern Command (J1)",
    analystNotes:
      "17th-century terraced garden and ruins on the Zabarwan mountain range, overlooking Dal Lake. Built by Mughal Prince Dara Shikoh. ASI-protected. Panoramic views of Srinagar and Dal Lake — potential observation or signals position if occupied.",
  },
  {
    id: "SITE_9", siteId: "ST 9",
    name: "University of Kashmir",
    alias: "UNIKASH",
    category: "School", sector: "Civilian",
    priority: "High", threatLevel: "Low",
    areaName: "Hazratbal, Srinagar",
    lat: 34.1083, lon: 74.8031, altitudeM: 1594,
    terrainType: "Urban", occupancy: "Very High (>2000)",
    operationalHours: "Business Hours", structureType: "Campus / Complex",
    airDefenceCoverage: "None", protectedStatus: "No Special Status",
    jurisdiction: "Northern Command (J1)",
    analystNotes:
      "Premier university of J&K, established 1948. ~14,000 enrolled students. Lakeside campus at Hazratbal. Adjacent to Hazratbal Shrine. High civilian population density during academic term. Historically sensitive location — protests and incidents have occurred on campus.",
  },
  {
    id: "SITE_10", siteId: "ST 10",
    name: "Hazratbal Shrine",
    alias: "HAZRAT-01",
    category: "Place of Worship", sector: "Civilian",
    priority: "Critical", threatLevel: "Medium",
    areaName: "Hazratbal, Dal Lake, Srinagar",
    lat: 34.1214, lon: 74.8067, altitudeM: 1590,
    terrainType: "Urban", occupancy: "Very High (>2000)",
    operationalHours: "Daytime Only", structureType: "Single-storey Building",
    airDefenceCoverage: "None", protectedStatus: "Geneva Convention Protected",
    jurisdiction: "Northern Command (J1)",
    analystNotes:
      "The most sacred Muslim shrine in Kashmir, housing a relic of the Prophet Muhammad (Moi-e-Muqqadas). White marble mosque on Dal Lake shore. Extremely high religious and symbolic value — any strike would provoke a severe regional response. Tens of thousands gather on religious occasions.",
  },
  {
    id: "SITE_11", siteId: "ST 11",
    name: "J&K Civil Secretariat",
    alias: "SECR-01",
    category: "Government Office", sector: "Government",
    priority: "Critical", threatLevel: "High",
    areaName: "Raj Bagh, Srinagar",
    lat: 34.0817, lon: 74.7983, altitudeM: 1588,
    terrainType: "Urban", occupancy: "High (500–2000)",
    operationalHours: "Business Hours", structureType: "Multi-storey Building",
    airDefenceCoverage: "Partial", protectedStatus: "Restricted Engagement Zone",
    jurisdiction: "Northern Command (J1)",
    analystNotes:
      "Principal administrative headquarters of the Jammu & Kashmir UT government. Houses key ministerial offices and administrative departments. High-profile target with political and governance consequences. Security perimeter in place.",
  },
  {
    id: "SITE_12", siteId: "ST 12",
    name: "Raj Bhavan Srinagar (Governor's Residence)",
    alias: "RAJBHAV-01",
    category: "Government Office", sector: "Government",
    priority: "Critical", threatLevel: "High",
    areaName: "Raj Bhavan, Gupkar Road, Srinagar",
    lat: 34.0897, lon: 74.7883, altitudeM: 1609,
    terrainType: "Urban", occupancy: "Low (<50)",
    operationalHours: "24/7", structureType: "Campus / Complex",
    airDefenceCoverage: "Full", protectedStatus: "Restricted Engagement Zone",
    jurisdiction: "Northern Command (J1)",
    analystNotes:
      "Official residence and office of the Lt. Governor of Jammu & Kashmir. Heavily secured perimeter. Symbolic and administrative importance as seat of UT governance. Full air defence coverage during official tenancy.",
  },
  {
    id: "SITE_13", siteId: "ST 13",
    name: "Srinagar District Court Complex",
    alias: "COURT-01",
    category: "Courthouse", sector: "Government",
    priority: "Medium", threatLevel: "Low",
    areaName: "Shalteng, Srinagar",
    lat: 34.0811, lon: 74.7742, altitudeM: 1580,
    terrainType: "Urban", occupancy: "High (500–2000)",
    operationalHours: "Business Hours", structureType: "Multi-storey Building",
    airDefenceCoverage: "None", protectedStatus: "No Special Status",
    jurisdiction: "Northern Command (J1)",
    analystNotes:
      "Principal judicial complex for Srinagar district. Houses High Court benches and district court. Significant civilian footfall. No dedicated air defence coverage.",
  },
  {
    id: "SITE_14", siteId: "ST 14",
    name: "Sheikh ul Alam International Airport (Srinagar Airport)",
    alias: "AIRPORT-SXR",
    category: "Airport / Airstrip", sector: "Critical Infrastructure",
    priority: "Critical", threatLevel: "Severe",
    areaName: "Humhama, Srinagar",
    lat: 34.0057, lon: 74.7742, altitudeM: 1656,
    terrainType: "Suburban", occupancy: "Very High (>2000)",
    operationalHours: "24/7", structureType: "Campus / Complex",
    airDefenceCoverage: "Full", protectedStatus: "Restricted Engagement Zone",
    jurisdiction: "Northern Command (J1)",
    analystNotes:
      "Primary civilian and dual-use airport serving Kashmir Valley. IATA: SXR, ICAO: VISR. Handles ~40 daily flights. Runway shared with Indian Air Force. Loss would isolate the valley from air connectivity. Highest threat level — historically targeted in past infiltration attempts.",
  },
  {
    id: "SITE_15", siteId: "ST 15",
    name: "Uri Hydroelectric Power Station",
    alias: "POWERURI",
    category: "Power Station", sector: "Critical Infrastructure",
    priority: "Critical", threatLevel: "High",
    areaName: "Uri, Baramulla",
    lat: 34.0847, lon: 74.0444, altitudeM: 1625,
    terrainType: "Mountain", occupancy: "Low (<50)",
    operationalHours: "24/7", structureType: "Campus / Complex",
    airDefenceCoverage: "Partial", protectedStatus: "Restricted Engagement Zone",
    jurisdiction: "Northern Command (J1)",
    analystNotes:
      "480 MW hydroelectric facility on the Jhelum River near the Line of Control. One of the largest power producers in J&K. Loss would cause widespread blackouts across the valley. Proximity to LoC makes it a high-priority target. Stage I: 480 MW. Stage II: additional 240 MW.",
  },
  {
    id: "SITE_16", siteId: "ST 16",
    name: "Baglihar Hydroelectric Dam",
    alias: "DAM-BAGLIHAR",
    category: "Dam", sector: "Critical Infrastructure",
    priority: "Critical", threatLevel: "Medium",
    areaName: "Chanderkote, Ramban",
    lat: 33.1667, lon: 75.4667, altitudeM: 872,
    terrainType: "Mountain", occupancy: "Low (<50)",
    operationalHours: "24/7", structureType: "Open Compound",
    airDefenceCoverage: "None", protectedStatus: "Restricted Engagement Zone",
    jurisdiction: "Northern Command (J1)",
    analystNotes:
      "900 MW hydroelectric dam on the Chenab River, Doda district. Provides significant power to J&K grid and northern India. Catastrophic flood risk downstream if struck — affects Akhnoor and areas toward Pakistan border. Contentious under Indus Waters Treaty.",
  },
  {
    id: "SITE_17", siteId: "ST 17",
    name: "DD Kashmir Broadcast Tower (Doordarshan)",
    alias: "BCAST-DD",
    category: "Broadcast Tower", sector: "Critical Infrastructure",
    priority: "High", threatLevel: "Medium",
    areaName: "Ramban / Srinagar transmitter network",
    lat: 34.0908, lon: 74.7994, altitudeM: 1591,
    terrainType: "Urban", occupancy: "Low (<50)",
    operationalHours: "24/7", structureType: "Tower / Mast",
    airDefenceCoverage: "None", protectedStatus: "No Special Status",
    jurisdiction: "Northern Command (J1)",
    analystNotes:
      "Primary Doordarshan and AIR broadcast infrastructure for Kashmir Valley. Disruption would cut government communications and public broadcasting. Key node in emergency communications architecture. Multiple relay towers across valley ridge lines.",
  },
  {
    id: "SITE_18", siteId: "ST 18",
    name: "Banihal Rail Tunnel (Banihal–Qazigund Rail Link)",
    alias: "RLTUNNEL",
    category: "Railway Station", sector: "Critical Infrastructure",
    priority: "Critical", threatLevel: "High",
    areaName: "Banihal, Ramban",
    lat: 33.4881, lon: 75.2011, altitudeM: 1550,
    terrainType: "Mountain", occupancy: "Low (<50)",
    operationalHours: "24/7", structureType: "Underground / Bunker",
    airDefenceCoverage: "None", protectedStatus: "Restricted Engagement Zone",
    jurisdiction: "Northern Command (J1)",
    analystNotes:
      "11.2 km rail tunnel connecting Banihal to Qazigund — the only all-weather rail link between Kashmir Valley and rest of India. Critical supply and troop movement corridor. Loss would sever rail connectivity to the valley. Currently the longest rail tunnel in India.",
  },
  {
    id: "SITE_19", siteId: "ST 19",
    name: "Jawahar Tunnel (NH-44)",
    alias: "JWTUNNEL",
    category: "Bridge / Overpass", sector: "Critical Infrastructure",
    priority: "Critical", threatLevel: "High",
    areaName: "Banihal Pass, Ramban–Anantnag",
    lat: 33.4953, lon: 75.2031, altitudeM: 2194,
    terrainType: "Mountain", occupancy: "Low (<50)",
    operationalHours: "24/7", structureType: "Underground / Bunker",
    airDefenceCoverage: "Partial", protectedStatus: "Restricted Engagement Zone",
    jurisdiction: "Northern Command (J1)",
    analystNotes:
      "2.85 km road tunnel on NH-44 (Jammu–Srinagar National Highway), the primary vehicular artery into Kashmir Valley. Closure would isolate the valley from road supply. Historically a chokepoint — any attack would cut the sole overland supply route in winter.",
  },
  {
    id: "SITE_20", siteId: "ST 20",
    name: "Srinagar City Fuel Depot (IOC Terminal)",
    alias: "FUEL-IOC",
    category: "Fuel Depot", sector: "Critical Infrastructure",
    priority: "High", threatLevel: "High",
    areaName: "Pantha Chowk, Srinagar",
    lat: 33.9933, lon: 74.8133, altitudeM: 1585,
    terrainType: "Suburban", occupancy: "Low (<50)",
    operationalHours: "24/7", structureType: "Open Compound",
    airDefenceCoverage: "None", protectedStatus: "No Special Status",
    jurisdiction: "Northern Command (J1)",
    analystNotes:
      "Indian Oil Corporation bulk fuel storage terminal supplying petroleum products to Srinagar and Kashmir Valley. High secondary explosion and fire risk. Disruption would impact civilian fuel supply, military logistics, and aviation fuel for Srinagar Airport.",
  },
];

/* ------------------------------------------------------------------ */
/*  Country-of-origin seeding for catalogue MODELS.                    */
/*  India-origin makers stay "India"; others get a deterministic       */
/*  neighbour spread so the Country filter is meaningful.              */
/* ------------------------------------------------------------------ */
const CATALOGUE_COUNTRIES = [
  "India", "Pakistan", "Bangladesh", "China",
  "Nepal", "Bhutan", "Myanmar", "Sri Lanka", "Afghanistan",
] as const;

function indiaOrigin(maker: string): boolean {
  const m = maker.toLowerCase();
  return (
    m.includes("iai") || m.includes("drdo") || m.includes("ade") ||
    m.includes("ideaforge") || m.includes("bel") || m.includes("lrde") ||
    m.includes("dlrl") || m.includes("tonbo") || m.includes("optronics") ||
    m.includes("india") || m.includes("grene") || m.includes("hal") ||
    m.includes("bharat") || m.includes("adani")
  );
}

function seedCountry(maker: string, key: string): string {
  if (indiaOrigin(maker)) return "India";
  // deterministic hash over the record key
  let h = 0;
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) >>> 0;
  // bias toward India (~half) but sprinkle neighbours
  return (h % 2 === 0) ? "India" : CATALOGUE_COUNTRIES[1 + (h % (CATALOGUE_COUNTRIES.length - 1))];
}

for (const a of uasAssets) {
  if (a.country == null) a.country = seedCountry(a.manufacturer, a.id);
}
for (const a of cuasAssets) {
  if (a.country == null) a.country = seedCountry(a.manufacturer, a.id);
}

/* ================================================================== */
/*  Task Flight Planner — CombatFlite-style mission planner            */
/*  Sequential typed waypoints (Takeoff → Steerpoint → Landing →       */
/*  Alternate). Per-leg HDG / NM / ETE auto-derived. Strategic         */
/*  Min/Mid/Max deconfliction tube + blocking window retained.         */
/* ================================================================== */

export type TaskSide  = "BLUE" | "RED" | "NEUTRAL";
/** Drone-relevant mission types only (CAS / AWACS / SEAD / etc. fighter-jet
 *  classifications removed — Atmos operates UAS, not fast jets). */
export type TaskKind  =
  | "Patrol" | "Recce" | "Surveillance" | "Strike"
  | "Escort" | "Sweep" | "Logistics" | "Comms Relay";
/** Simplified waypoint vocabulary — Start / Waypoint / End.
 *  (Earlier "Takeoff/Steerpoint/Landing/Alternate" — Alternate dropped,
 *   rest renamed for clearer operator language.) */
export type WaypointKind  = "Start" | "Waypoint" | "End";
export type HoldingReason = "Surveillance" | "Loiter" | "Sensor Sweep" | "Refuel" | "Standoff" | "Hand-off" | "Wait";
export type ReturnPathMode = "mirrored" | "custom";
/** Operational workflow:
 *   Draft  → Pending  → Scheduled  → Active  → Completed | Aborted
 *   (Pending = awaiting approval; Scheduled = approved, awaiting spawn-time;
 *    Active = window open, mission running.) */
export type FlightTaskState =
  | "Draft" | "Pending" | "Scheduled" | "Active" | "Completed" | "Aborted";
export type GunAmmoType   = "CM Combat Mix" | "HEI High Explosive" | "TP Target Practice";
export type Skill         = "Average" | "Good" | "High" | "Excellent" | "Random";
export type TaskPriority  = "Low" | "Medium" | "High" | "Critical";

/** Shared RF band enum — used by both UAS control links and CUAS jammers,
 *  so the conflict engine can detect a friendly-fire jam in one comparison. */
export type RFBand =
  | "GPS L1 (1.575 GHz)"
  | "GPS L2 (1.227 GHz)"
  | "433 MHz"
  | "915 MHz"
  | "ISM 2.4 GHz"
  | "ISM 5.8 GHz"
  | "C-band 5 GHz"
  | "X-band 8–12 GHz"
  | "SATCOM Ku";

export const RF_BANDS: RFBand[] = [
  "GPS L1 (1.575 GHz)", "GPS L2 (1.227 GHz)",
  "433 MHz", "915 MHz",
  "ISM 2.4 GHz", "ISM 5.8 GHz",
  "C-band 5 GHz", "X-band 8–12 GHz", "SATCOM Ku",
];

/** CUAS engagement methods (drone-relevant subset of catalogue methods). */
export type CUASMethod =
  | "RF Jamming" | "GPS Spoofing" | "Net Capture"
  | "Kinetic Interceptor" | "Laser DEW" | "Cyber Takeover";

export interface Pylon {
  station: number;          // 1..N
  load: string;             // "Mk-82", "AIM-9", "Empty", …
}

export interface AircraftConfig {
  pylons: Pylon[];
  chaffs: number;
  flares: number;
  internalFuelPct: number;  // 0..100
  totalWeightLbs: number;
  maxTOWeightLbs: number;
  gunAmmoPct: number;       // 0..100
  gunAmmoType: GunAmmoType;
  skill: Skill;
}

export interface Waypoint {
  id: string;
  kind: WaypointKind;
  name: string;             // "GRL", "1", "T-Bird Lake", …
  lat: number;
  lng: number;
  altFt: number;            // altitude (ft)
  agl: boolean;             // AGL flag (vs MSL)
  tasKt: number;            // true airspeed (knots)
  etaLocked: boolean;
  eta?: string;             // arrival time
  etaEnd?: string;          // depart-from-this-waypoint time (eta + activity)
  activityMin: number;      // loiter / dwell minutes at this waypoint
  aaTcn?: string;           // air-air TACAN channel "11Y"
  freqMHz?: number;         // tactical freq
  holdingRadiusM?: number;  // sphere radius (m) — strategic
  holdingTimeMin?: number;  // sphere dwell minutes
  holdingReason?: HoldingReason; // why we hold here
}

export interface FlightTask {
  id: string;
  taskId: string;           // "FT-1024"
  name: string;
  side: TaskSide;
  country: string;          // "USA", "IND", …
  kind: TaskKind;
  aircraft: string;         // drone model — e.g. "Rustom-II"
  callsign: string;         // "Enfield"
  flightNumber: number;     // 1
  package: string;          // "Bravo Squadron"
  isPackageLeader: boolean;
  isMissionCommander: boolean;
  msn: string;              // "18250"
  payloadPreset?: string;   // legacy/optional payload summary — read-only display
  targetSiteId?: string;    // optional reference to a site (e.g. "ST 5")
  controlBand: RFBand;      // primary command/control link band — used by conflict engine
  config: AircraftConfig;
  waypoints: Waypoint[];    // single sequence
  state: FlightTaskState;
  createdAt: string;        // ISO

  /* who + when */
  assignee: string;         // "Capt. R. Kapoor · 14 Sqn"
  approver?: string;        // approving officer (optional until submitted for approval)
  priority: TaskPriority;
  spawnDate?: string;       // YYYY-MM-DD (defaults to today if absent)
  spawnTime: string;        // "07:15"  — start of window
  endTime: string;          // "08:30"  — expected end of window
  objective?: string;       // free-text mission objective
  notes?: string;
  /** Forward path is the route. Return path is either auto-mirrored
   *  ("mirrored") or a separate custom sequence ("custom"). */
  returnPathMode?: ReturnPathMode;

  /* strategic deconfliction (envelopes the whole route) */
  tubeMinM: number;
  tubeMidM: number;
  tubeMaxM: number;
  blockedFrom?: string;     // "07:15"
  blockedUntil?: string;
}

const cfgRecce: AircraftConfig = {
  pylons: [
    { station: 1, load: "EO/IR Turret" },
    { station: 2, load: "SAR Pod" },
    { station: 3, load: "ELINT Pod" },
    { station: 4, load: "Empty" },
    { station: 5, load: "Datalink" },
    { station: 6, load: "Empty" },
  ],
  chaffs: 60, flares: 30, internalFuelPct: 100,
  totalWeightLbs: 2480, maxTOWeightLbs: 2900,
  gunAmmoPct: 0, gunAmmoType: "TP Target Practice",
  skill: "High",
};
const cfgStrike: AircraftConfig = {
  pylons: [
    { station: 1, load: "EO/IR Turret" },
    { station: 2, load: "Loitering Munition" },
    { station: 3, load: "Loitering Munition" },
    { station: 4, load: "Datalink Relay" },
    { station: 5, load: "ECM Pod" },
    { station: 6, load: "SAR Pod" },
  ],
  chaffs: 60, flares: 30, internalFuelPct: 100,
  totalWeightLbs: 110, maxTOWeightLbs: 140,
  gunAmmoPct: 0, gunAmmoType: "TP Target Practice",
  skill: "High",
};
const cfgPatrol: AircraftConfig = {
  pylons: [
    { station: 1, load: "EO/IR Turret" },
    { station: 2, load: "Loitering Munition" },
    { station: 3, load: "Datalink" },
    { station: 4, load: "Empty" },
  ],
  chaffs: 30, flares: 30, internalFuelPct: 100,
  totalWeightLbs: 1180, maxTOWeightLbs: 1450,
  gunAmmoPct: 0, gunAmmoType: "TP Target Practice",
  skill: "Good",
};

export const flightTasks: FlightTask[] = [
  {
    id: "FT_1", taskId: "FT-1024",
    name: "Sector 4 Patrol — Hari Parbat",
    side: "BLUE", country: "IND", kind: "Patrol",
    aircraft: "Switch UAV",
    callsign: "Enfield", flightNumber: 1,
    package: "Bravo Squadron",
    isPackageLeader: true, isMissionCommander: true,
    msn: "18250",
    payloadPreset: "EO/IR · Loitering Munition",
    targetSiteId: "ST 4",
    controlBand: "ISM 2.4 GHz",
    config: cfgPatrol,
    state: "Active",
    createdAt: "2026-04-30T07:15:00Z",
    assignee: "Capt. R. Kapoor · 14 Sqn",
    priority: "High",
    spawnTime: "07:15", endTime: "08:30",
    objective: "ISR sweep + overwatch on Hari Parbat fort hilltop. Track persons-of-interest in courtyard plaza.",
    waypoints: [
      { id: "wp0", kind: "Start",    name: "GRL",         lat: 34.090, lng: 74.792, altFt: 1670, agl: false, tasKt: 60,  etaLocked: true,  eta: "07:15:00", activityMin: 0,  aaTcn: "11Y", freqMHz: 122.7, holdingRadiusM: 200, holdingTimeMin: 0 },
      { id: "wp1", kind: "Waypoint", name: "1",           lat: 34.110, lng: 74.815, altFt: 4900, agl: true,  tasKt: 90,  etaLocked: false, eta: "07:20:18", activityMin: 0,  freqMHz: 122.7, holdingRadiusM: 250, holdingTimeMin: 0 },
      { id: "wp2", kind: "Waypoint", name: "T-Bird Lake", lat: 34.130, lng: 74.842, altFt: 6500, agl: false, tasKt: 95,  etaLocked: false, eta: "07:24:28", activityMin: 0,  freqMHz: 122.7, holdingRadiusM: 350, holdingTimeMin: 0 },
      { id: "wp3", kind: "Waypoint", name: "DREAM",       lat: 34.155, lng: 74.875, altFt: 8500, agl: false, tasKt: 95,  etaLocked: false, eta: "07:30:18", activityMin: 4,  freqMHz: 122.7, holdingRadiusM: 500, holdingTimeMin: 4 },
      { id: "wp4", kind: "Waypoint", name: "4",           lat: 34.185, lng: 74.905, altFt: 9700, agl: false, tasKt: 95,  etaLocked: false, eta: "07:38:40", activityMin: 0,  freqMHz: 122.7, holdingRadiusM: 600, holdingTimeMin: 0 },
      { id: "wp5", kind: "Waypoint", name: "5",           lat: 34.205, lng: 74.870, altFt: 9700, agl: false, tasKt: 95,  etaLocked: false, eta: "07:44:16", activityMin: 12, freqMHz: 122.7, holdingRadiusM: 750, holdingTimeMin: 12 },
      { id: "wp6", kind: "Waypoint", name: "6",           lat: 34.215, lng: 74.840, altFt: 9700, agl: false, tasKt: 95,  etaLocked: false, eta: "07:51:24", activityMin: 0,  freqMHz: 122.7, holdingRadiusM: 600, holdingTimeMin: 0 },
      { id: "wp7", kind: "Waypoint", name: "7",           lat: 34.190, lng: 74.810, altFt: 7500, agl: false, tasKt: 90,  etaLocked: false, eta: "07:57:30", activityMin: 0,  freqMHz: 122.7, holdingRadiusM: 400, holdingTimeMin: 0 },
      { id: "wp8", kind: "End",    name: "GRL",         lat: 34.090, lng: 74.792, altFt: 1670, agl: false, tasKt: 60,  etaLocked: false, eta: "08:05:24", activityMin: 0,  aaTcn: "11Y", freqMHz: 122.7, holdingRadiusM: 200, holdingTimeMin: 0 },
    ],
    notes: "Strategic Min/Mid/Max deconfliction tube retained for fear-mongering effect.",
    tubeMinM: 300, tubeMidM: 600, tubeMaxM: 1200,
    blockedFrom: "07:15", blockedUntil: "08:30",
  },
  {
    id: "FT_2", taskId: "FT-1025",
    name: "LoC Recon — Uri Corridor",
    side: "BLUE", country: "IND", kind: "Recce",
    aircraft: "Rustom-II (TAPAS-BH)",
    callsign: "Falcon", flightNumber: 1,
    package: "Alpha Wing",
    isPackageLeader: true, isMissionCommander: false,
    msn: "18307",
    payloadPreset: "EO/IR · SAR · ELINT",
    targetSiteId: "ST 15",
    controlBand: "C-band 5 GHz",
    config: cfgRecce,
    state: "Scheduled",
    createdAt: "2026-04-30T05:00:00Z",
    assignee: "Maj. S. Iyer · 11 ISR Wing",
    priority: "Critical",
    spawnTime: "05:00", endTime: "07:00",
    objective: "Multi-modal ISR run along Uri ridge. SAR/ELINT for known forward post. Egress before sunrise.",
    waypoints: [
      { id: "wp0", kind: "Start",    name: "Awantipur", lat: 34.040, lng: 74.733, altFt: 5331, agl: false, tasKt: 90,  etaLocked: true,  eta: "05:00:00", activityMin: 0,  aaTcn: "21X", freqMHz: 124.2, holdingRadiusM: 400, holdingTimeMin: 0 },
      { id: "wp1", kind: "Waypoint", name: "1",         lat: 34.085, lng: 74.044, altFt: 5331, agl: false, tasKt: 130, etaLocked: false, eta: "05:09:18", activityMin: 0,  freqMHz: 124.2, holdingRadiusM: 500, holdingTimeMin: 0 },
      { id: "wp2", kind: "Waypoint", name: "Ridge",     lat: 34.110, lng: 74.090, altFt: 7874, agl: false, tasKt: 130, etaLocked: false, eta: "05:24:00", activityMin: 6,  freqMHz: 124.2, holdingRadiusM: 600, holdingTimeMin: 6 },
      { id: "wp3", kind: "Waypoint", name: "Target",    lat: 34.140, lng: 74.140, altFt: 9186, agl: false, tasKt: 130, etaLocked: false, eta: "06:08:00", activityMin: 22, freqMHz: 124.2, holdingRadiusM: 800, holdingTimeMin: 22 },
      { id: "wp4", kind: "Waypoint", name: "Egress",    lat: 34.080, lng: 74.080, altFt: 7874, agl: false, tasKt: 130, etaLocked: false, eta: "06:30:00", activityMin: 0,  freqMHz: 124.2, holdingRadiusM: 500, holdingTimeMin: 0 },
      { id: "wp5", kind: "End",    name: "Awantipur", lat: 34.040, lng: 74.733, altFt: 5331, agl: false, tasKt: 90,  etaLocked: false, eta: "06:42:00", activityMin: 0,  aaTcn: "21X", freqMHz: 124.2, holdingRadiusM: 400, holdingTimeMin: 0 },
    ],
    tubeMinM: 500, tubeMidM: 1000, tubeMaxM: 2000,
    blockedFrom: "05:00", blockedUntil: "07:00",
  },
  {
    id: "FT_3", taskId: "FT-1026",
    name: "Srinagar Airport Perimeter Sweep",
    side: "BLUE", country: "IND", kind: "Patrol",
    aircraft: "Netra UAV",
    callsign: "Sentry", flightNumber: 1,
    package: "Charlie Section",
    isPackageLeader: true, isMissionCommander: false,
    msn: "18412",
    payloadPreset: "EO/IR · Datalink",
    targetSiteId: "ST 14",
    controlBand: "ISM 2.4 GHz",
    config: cfgPatrol,
    state: "Draft",
    createdAt: "2026-04-29T20:40:00Z",
    assignee: "Lt. A. Saini · Airport Sec.",
    priority: "Medium",
    spawnTime: "20:40", endTime: "21:50",
    objective: "Night airport perimeter sweep — boundary fence ISR.",
    waypoints: [
      { id: "wp0", kind: "Start",    name: "Srinagar",   lat: 34.005, lng: 74.774, altFt: 263,  agl: false, tasKt: 50, etaLocked: true,  eta: "20:45:00", activityMin: 0, freqMHz: 121.5, holdingRadiusM: 150, holdingTimeMin: 0 },
      { id: "wp1", kind: "Waypoint", name: "North",      lat: 34.020, lng: 74.780, altFt: 591,  agl: true,  tasKt: 70, etaLocked: false, eta: "20:55:00", activityMin: 4, freqMHz: 121.5, holdingRadiusM: 300, holdingTimeMin: 4 },
      { id: "wp2", kind: "Waypoint", name: "East",       lat: 34.012, lng: 74.812, altFt: 591,  agl: true,  tasKt: 70, etaLocked: false, eta: "21:08:00", activityMin: 4, freqMHz: 121.5, holdingRadiusM: 300, holdingTimeMin: 4 },
      { id: "wp3", kind: "Waypoint", name: "South",      lat: 33.992, lng: 74.798, altFt: 591,  agl: true,  tasKt: 70, etaLocked: false, eta: "21:21:00", activityMin: 4, freqMHz: 121.5, holdingRadiusM: 300, holdingTimeMin: 4 },
      { id: "wp4", kind: "End",    name: "Srinagar",   lat: 34.005, lng: 74.774, altFt: 263,  agl: false, tasKt: 50, etaLocked: false, eta: "21:32:00", activityMin: 0, freqMHz: 121.5, holdingRadiusM: 150, holdingTimeMin: 0 },
    ],
    tubeMinM: 200, tubeMidM: 400, tubeMaxM: 750,
    blockedFrom: "20:45", blockedUntil: "21:45",
  },
  {
    id: "FT_4", taskId: "FT-1027",
    name: "Hari Parbat Strike — Asset Pre-emption",
    side: "BLUE", country: "IND", kind: "Strike",
    aircraft: "ALS-50",
    callsign: "Mace", flightNumber: 1,
    package: "Strike Cell",
    isPackageLeader: true, isMissionCommander: true,
    msn: "18488",
    payloadPreset: "Loitering Munitions × 6 · ECM",
    targetSiteId: "ST 4",
    controlBand: "ISM 5.8 GHz",
    config: cfgStrike,
    state: "Scheduled",
    createdAt: "2026-05-01T09:00:00Z",
    assignee: "Cdr. P. Mehta · Strike Cell",
    priority: "Critical",
    spawnTime: "09:00", endTime: "10:30",
    objective: "Time-critical strike on two confirmed asset locations. Avoid civilian plaza; engage hardened structures only.",
    waypoints: [
      { id: "wp0", kind: "Start",    name: "Awantipur", lat: 34.040, lng: 74.733, altFt: 5331, agl: false, tasKt: 80,  etaLocked: true,  eta: "09:00:00", activityMin: 0, aaTcn: "44Y", freqMHz: 134.7, holdingRadiusM: 400, holdingTimeMin: 0 },
      { id: "wp1", kind: "Waypoint", name: "IP",        lat: 34.090, lng: 74.755, altFt: 7000, agl: false, tasKt: 230, etaLocked: false, eta: "09:08:30", activityMin: 0, freqMHz: 134.7, holdingRadiusM: 600, holdingTimeMin: 0 },
      { id: "wp2", kind: "Waypoint", name: "Tgt-A",     lat: 34.115, lng: 74.770, altFt: 8000, agl: false, tasKt: 230, etaLocked: false, eta: "09:14:00", activityMin: 2, freqMHz: 134.7, holdingRadiusM: 800, holdingTimeMin: 2 },
      { id: "wp3", kind: "Waypoint", name: "Tgt-B",     lat: 34.135, lng: 74.795, altFt: 8000, agl: false, tasKt: 230, etaLocked: false, eta: "09:18:00", activityMin: 2, freqMHz: 134.7, holdingRadiusM: 800, holdingTimeMin: 2 },
      { id: "wp4", kind: "Waypoint", name: "Egress",    lat: 34.080, lng: 74.760, altFt: 6500, agl: false, tasKt: 240, etaLocked: false, eta: "09:25:00", activityMin: 0, freqMHz: 134.7, holdingRadiusM: 500, holdingTimeMin: 0 },
      { id: "wp5", kind: "End",    name: "Awantipur", lat: 34.040, lng: 74.733, altFt: 5331, agl: false, tasKt: 80,  etaLocked: false, eta: "09:38:00", activityMin: 0, aaTcn: "44Y", freqMHz: 134.7, holdingRadiusM: 400, holdingTimeMin: 0 },
    ],
    tubeMinM: 600, tubeMidM: 1200, tubeMaxM: 2400,
    blockedFrom: "09:00", blockedUntil: "10:30",
  },
  /* ---- new ---- */
  {
    id: "FT_5", taskId: "FT-1028",
    name: "Tangdhar Sector Recce",
    side: "BLUE", country: "IND", kind: "Recce",
    aircraft: "Heron",
    callsign: "Owl", flightNumber: 1,
    package: "Alpha Wing",
    isPackageLeader: true, isMissionCommander: false,
    msn: "18512",
    payloadPreset: "EO/IR · SAR · ELINT",
    controlBand: "C-band 5 GHz",
    config: cfgRecce,
    state: "Active",
    createdAt: "2026-05-02T04:30:00Z",
    assignee: "Maj. S. Iyer · 11 ISR Wing",
    priority: "High",
    spawnTime: "04:30", endTime: "07:15",
    objective: "Long-endurance ISR over Tangdhar bowl. Maintain SAR cadence every 12 minutes.",
    waypoints: [
      { id: "wp0", kind: "Start",    name: "Awantipur",   lat: 34.040, lng: 74.733, altFt: 5331, agl: false, tasKt: 80,  etaLocked: true,  eta: "04:30:00", activityMin: 0, aaTcn: "21X", freqMHz: 126.4, holdingRadiusM: 500, holdingTimeMin: 0 },
      { id: "wp1", kind: "Waypoint", name: "Climb",       lat: 34.180, lng: 74.350, altFt: 9500, agl: false, tasKt: 110, etaLocked: false, eta: "05:10:00", activityMin: 0, freqMHz: 126.4, holdingRadiusM: 600, holdingTimeMin: 0 },
      { id: "wp2", kind: "Waypoint", name: "Tangdhar",    lat: 34.275, lng: 74.020, altFt: 12500, agl: false, tasKt: 110, etaLocked: false, eta: "05:36:00", activityMin: 30, freqMHz: 126.4, holdingRadiusM: 1000, holdingTimeMin: 30 },
      { id: "wp3", kind: "Waypoint", name: "Loiter-2",    lat: 34.310, lng: 74.075, altFt: 12500, agl: false, tasKt: 110, etaLocked: false, eta: "06:18:00", activityMin: 25, freqMHz: 126.4, holdingRadiusM: 1000, holdingTimeMin: 25 },
      { id: "wp4", kind: "Waypoint", name: "Egress",      lat: 34.180, lng: 74.420, altFt: 9000, agl: false, tasKt: 110, etaLocked: false, eta: "06:50:00", activityMin: 0, freqMHz: 126.4, holdingRadiusM: 600, holdingTimeMin: 0 },
      { id: "wp5", kind: "End",    name: "Awantipur",   lat: 34.040, lng: 74.733, altFt: 5331, agl: false, tasKt: 80,  etaLocked: false, eta: "07:15:00", activityMin: 0, aaTcn: "21X", freqMHz: 126.4, holdingRadiusM: 500, holdingTimeMin: 0 },
    ],
    tubeMinM: 600, tubeMidM: 1200, tubeMaxM: 2200,
    blockedFrom: "04:30", blockedUntil: "07:15",
  },
  {
    id: "FT_6", taskId: "FT-1029",
    name: "Pulwama CAS Standby",
    side: "BLUE", country: "IND", kind: "Strike",
    aircraft: "ALS-50",
    callsign: "Hammer", flightNumber: 1,
    package: "Strike Cell",
    isPackageLeader: true, isMissionCommander: false,
    msn: "18540",
    payloadPreset: "Loitering Munitions × 6 · ECM",
    controlBand: "ISM 5.8 GHz",
    config: cfgStrike,
    state: "Pending",
    createdAt: "2026-05-02T08:00:00Z",
    assignee: "Cdr. P. Mehta · Strike Cell",
    priority: "High",
    spawnTime: "10:00", endTime: "11:30",
    objective: "On-call close air support for ground manoeuvre element. Hold over IP until tasked.",
    waypoints: [
      { id: "wp0", kind: "Start",    name: "Awantipur",   lat: 34.040, lng: 74.733, altFt: 5331, agl: false, tasKt: 80,  etaLocked: true,  eta: "10:00:00", activityMin: 0, aaTcn: "44Y", freqMHz: 137.2, holdingRadiusM: 400, holdingTimeMin: 0 },
      { id: "wp1", kind: "Waypoint", name: "IP",          lat: 33.940, lng: 74.870, altFt: 8500, agl: false, tasKt: 220, etaLocked: false, eta: "10:08:00", activityMin: 30, freqMHz: 137.2, holdingRadiusM: 1500, holdingTimeMin: 30 },
      { id: "wp2", kind: "Waypoint", name: "Pulwama",     lat: 33.872, lng: 74.918, altFt: 8500, agl: false, tasKt: 220, etaLocked: false, eta: "10:42:00", activityMin: 25, freqMHz: 137.2, holdingRadiusM: 1500, holdingTimeMin: 25 },
      { id: "wp3", kind: "Waypoint", name: "Egress",      lat: 33.965, lng: 74.815, altFt: 7000, agl: false, tasKt: 230, etaLocked: false, eta: "11:12:00", activityMin: 0, freqMHz: 137.2, holdingRadiusM: 600, holdingTimeMin: 0 },
      { id: "wp4", kind: "End",    name: "Awantipur",   lat: 34.040, lng: 74.733, altFt: 5331, agl: false, tasKt: 80,  etaLocked: false, eta: "11:30:00", activityMin: 0, aaTcn: "44Y", freqMHz: 137.2, holdingRadiusM: 400, holdingTimeMin: 0 },
    ],
    tubeMinM: 700, tubeMidM: 1400, tubeMaxM: 2800,
    blockedFrom: "10:00", blockedUntil: "11:30",
  },
  {
    id: "FT_7", taskId: "FT-1030",
    name: "NH-1A Convoy Escort — Banihal",
    side: "BLUE", country: "IND", kind: "Escort",
    aircraft: "Switch UAV",
    callsign: "Shield", flightNumber: 1,
    package: "Bravo Squadron",
    isPackageLeader: true, isMissionCommander: false,
    msn: "18570",
    payloadPreset: "EO/IR · Loitering Munition",
    targetSiteId: "ST 18",
    controlBand: "ISM 2.4 GHz",
    config: cfgPatrol,
    state: "Active",
    createdAt: "2026-05-02T06:00:00Z",
    assignee: "Capt. R. Kapoor · 14 Sqn",
    priority: "High",
    spawnTime: "06:00", endTime: "09:45",
    objective: "Aerial escort for VIP/logistics convoy along NH-1A from Banihal to Qazigund. Persistent overwatch.",
    waypoints: [
      { id: "wp0", kind: "Start",    name: "Udhampur",    lat: 32.927, lng: 75.131, altFt: 2090, agl: false, tasKt: 60,  etaLocked: true,  eta: "06:00:00", activityMin: 0, aaTcn: "07Y", freqMHz: 128.4, holdingRadiusM: 200, holdingTimeMin: 0 },
      { id: "wp1", kind: "Waypoint", name: "Banihal-S",   lat: 33.422, lng: 75.198, altFt: 6500, agl: false, tasKt: 90,  etaLocked: false, eta: "06:50:00", activityMin: 5, freqMHz: 128.4, holdingRadiusM: 400, holdingTimeMin: 5 },
      { id: "wp2", kind: "Waypoint", name: "Tunnel",      lat: 33.485, lng: 75.184, altFt: 7000, agl: false, tasKt: 60,  etaLocked: false, eta: "07:08:00", activityMin: 18, freqMHz: 128.4, holdingRadiusM: 600, holdingTimeMin: 18 },
      { id: "wp3", kind: "Waypoint", name: "Qazigund",    lat: 33.622, lng: 75.151, altFt: 5800, agl: false, tasKt: 80,  etaLocked: false, eta: "07:50:00", activityMin: 0, freqMHz: 128.4, holdingRadiusM: 500, holdingTimeMin: 0 },
      { id: "wp4", kind: "Waypoint", name: "Anantnag",    lat: 33.730, lng: 75.150, altFt: 5800, agl: false, tasKt: 80,  etaLocked: false, eta: "08:18:00", activityMin: 8, freqMHz: 128.4, holdingRadiusM: 500, holdingTimeMin: 8 },
      { id: "wp5", kind: "End",    name: "Udhampur",    lat: 32.927, lng: 75.131, altFt: 2090, agl: false, tasKt: 60,  etaLocked: false, eta: "09:45:00", activityMin: 0, aaTcn: "07Y", freqMHz: 128.4, holdingRadiusM: 200, holdingTimeMin: 0 },
    ],
    tubeMinM: 350, tubeMidM: 700, tubeMaxM: 1400,
    blockedFrom: "06:00", blockedUntil: "09:45",
  },
  {
    id: "FT_8", taskId: "FT-1031",
    name: "Pathankot ↔ Jammu Logistics Run",
    side: "BLUE", country: "IND", kind: "Logistics",
    aircraft: "Heron TP",
    callsign: "Mule", flightNumber: 1,
    package: "Logistics",
    isPackageLeader: true, isMissionCommander: false,
    msn: "17912",
    payloadPreset: "Empty",
    controlBand: "C-band 5 GHz",
    config: cfgRecce,
    state: "Completed",
    createdAt: "2026-04-28T11:30:00Z",
    assignee: "Lt. K. Bose · Logistics",
    priority: "Low",
    spawnTime: "11:30", endTime: "13:10",
    objective: "Cargo transit Pathankot → Jammu. Routine resupply ferry; no engagement profile.",
    waypoints: [
      { id: "wp0", kind: "Start",    name: "Pathankot",   lat: 32.234, lng: 75.634, altFt: 1066, agl: false, tasKt: 90, etaLocked: true,  eta: "11:30:00", activityMin: 0, freqMHz: 124.6, holdingRadiusM: 300, holdingTimeMin: 0 },
      { id: "wp1", kind: "Waypoint", name: "Hiranagar",   lat: 32.460, lng: 75.260, altFt: 2500, agl: false, tasKt: 130, etaLocked: false, eta: "11:54:00", activityMin: 0, freqMHz: 124.6, holdingRadiusM: 400, holdingTimeMin: 0 },
      { id: "wp2", kind: "Waypoint", name: "Kathua",      lat: 32.580, lng: 75.020, altFt: 2500, agl: false, tasKt: 130, etaLocked: false, eta: "12:18:00", activityMin: 0, freqMHz: 124.6, holdingRadiusM: 400, holdingTimeMin: 0 },
      { id: "wp3", kind: "End",    name: "Jammu",       lat: 32.689, lng: 74.836, altFt: 1029, agl: false, tasKt: 90, etaLocked: false, eta: "13:10:00", activityMin: 0, freqMHz: 121.7, holdingRadiusM: 300, holdingTimeMin: 0 },
    ],
    tubeMinM: 250, tubeMidM: 500, tubeMaxM: 1000,
    blockedFrom: "11:30", blockedUntil: "13:10",
  },
  {
    id: "FT_9", taskId: "FT-1032",
    name: "Pir Panjal Pass Sweep",
    side: "BLUE", country: "IND", kind: "Sweep",
    aircraft: "Searcher Mk II",
    callsign: "Reaper", flightNumber: 1,
    package: "Mountain Sec.",
    isPackageLeader: true, isMissionCommander: false,
    msn: "18125",
    payloadPreset: "EO/IR · Datalink",
    targetSiteId: "ST 19",
    controlBand: "ISM 2.4 GHz",
    config: cfgPatrol,
    state: "Aborted",
    createdAt: "2026-04-29T13:00:00Z",
    assignee: "Capt. M. Bhatt · 6 Sqn",
    priority: "Medium",
    spawnTime: "13:00", endTime: "15:30",
    objective: "Mughal Road sweep. Aborted at WP-3 due to icing on aircraft inlet — RTB without prosecuting target.",
    waypoints: [
      { id: "wp0", kind: "Start",    name: "Rajouri",     lat: 33.378, lng: 74.310, altFt: 3151, agl: false, tasKt: 70, etaLocked: true,  eta: "13:00:00", activityMin: 0, freqMHz: 125.8, holdingRadiusM: 300, holdingTimeMin: 0 },
      { id: "wp1", kind: "Waypoint", name: "Mughal Rd",   lat: 33.525, lng: 74.420, altFt: 9500, agl: false, tasKt: 95, etaLocked: false, eta: "13:35:00", activityMin: 5, freqMHz: 125.8, holdingRadiusM: 600, holdingTimeMin: 5 },
      { id: "wp2", kind: "Waypoint", name: "Pass",        lat: 33.610, lng: 74.480, altFt: 11800, agl: false, tasKt: 90, etaLocked: false, eta: "14:05:00", activityMin: 10, freqMHz: 125.8, holdingRadiusM: 800, holdingTimeMin: 10 },
      { id: "wp3", kind: "Waypoint", name: "Shopian",     lat: 33.715, lng: 74.835, altFt: 7500, agl: false, tasKt: 90, etaLocked: false, eta: "14:42:00", activityMin: 0, freqMHz: 125.8, holdingRadiusM: 600, holdingTimeMin: 0 },
      { id: "wp4", kind: "End",    name: "Rajouri",     lat: 33.378, lng: 74.310, altFt: 3151, agl: false, tasKt: 70, etaLocked: false, eta: "15:30:00", activityMin: 0, freqMHz: 125.8, holdingRadiusM: 300, holdingTimeMin: 0 },
    ],
    tubeMinM: 400, tubeMidM: 800, tubeMaxM: 1600,
    blockedFrom: "13:00", blockedUntil: "15:30",
  },
  {
    id: "FT_10", taskId: "FT-1033",
    name: "Kupwara SEAD Suppression",
    side: "BLUE", country: "IND", kind: "Strike",
    aircraft: "ALS-50",
    callsign: "Razor", flightNumber: 1,
    package: "Strike Cell",
    isPackageLeader: true, isMissionCommander: true,
    msn: "18648",
    payloadPreset: "Anti-Radar Munition × 2 · ELINT",
    controlBand: "ISM 5.8 GHz",
    config: cfgStrike,
    state: "Scheduled",
    createdAt: "2026-05-03T05:30:00Z",
    assignee: "Cdr. P. Mehta · Strike Cell",
    priority: "Critical",
    spawnTime: "05:30", endTime: "06:45",
    objective: "Suppress identified SAM emitter NW of Kupwara. Coordinate timing with FT-1028 ISR cycle.",
    waypoints: [
      { id: "wp0", kind: "Start",    name: "Awantipur",   lat: 34.040, lng: 74.733, altFt: 5331, agl: false, tasKt: 90,  etaLocked: true,  eta: "05:30:00", activityMin: 0, aaTcn: "44Y", freqMHz: 138.1, holdingRadiusM: 400, holdingTimeMin: 0 },
      { id: "wp1", kind: "Waypoint", name: "Push",        lat: 34.180, lng: 74.420, altFt: 11000, agl: false, tasKt: 240, etaLocked: false, eta: "05:42:00", activityMin: 0, freqMHz: 138.1, holdingRadiusM: 600, holdingTimeMin: 0 },
      { id: "wp2", kind: "Waypoint", name: "Kupwara",     lat: 34.290, lng: 74.140, altFt: 11000, agl: false, tasKt: 240, etaLocked: false, eta: "05:55:00", activityMin: 4, freqMHz: 138.1, holdingRadiusM: 1200, holdingTimeMin: 4 },
      { id: "wp3", kind: "Waypoint", name: "Egress",      lat: 34.180, lng: 74.420, altFt: 9500, agl: false, tasKt: 240, etaLocked: false, eta: "06:08:00", activityMin: 0, freqMHz: 138.1, holdingRadiusM: 600, holdingTimeMin: 0 },
      { id: "wp4", kind: "End",    name: "Awantipur",   lat: 34.040, lng: 74.733, altFt: 5331, agl: false, tasKt: 90,  etaLocked: false, eta: "06:45:00", activityMin: 0, aaTcn: "44Y", freqMHz: 138.1, holdingRadiusM: 400, holdingTimeMin: 0 },
    ],
    tubeMinM: 800, tubeMidM: 1600, tubeMaxM: 3000,
    blockedFrom: "05:30", blockedUntil: "06:45",
  },
  {
    id: "FT_11", taskId: "FT-1034",
    name: "Anantnag Loiter Watch",
    side: "BLUE", country: "IND", kind: "Patrol",
    aircraft: "Black Kite UAV",
    callsign: "Kite", flightNumber: 1,
    package: "Charlie Section",
    isPackageLeader: true, isMissionCommander: false,
    msn: "18702",
    payloadPreset: "EO/IR · Datalink",
    targetSiteId: "ST 5",
    controlBand: "ISM 2.4 GHz",
    config: cfgPatrol,
    state: "Active",
    createdAt: "2026-05-03T07:30:00Z",
    assignee: "Lt. A. Saini · Airport Sec.",
    priority: "Medium",
    spawnTime: "07:30", endTime: "09:00",
    objective: "Persistent loiter NW of Anantnag township. Coordinate hand-off with FT-1030 escort overhead Qazigund.",
    waypoints: [
      { id: "wp0", kind: "Start",    name: "Awantipur",   lat: 34.040, lng: 74.733, altFt: 5331, agl: false, tasKt: 50, etaLocked: true,  eta: "07:30:00", activityMin: 0, freqMHz: 122.9, holdingRadiusM: 250, holdingTimeMin: 0 },
      { id: "wp1", kind: "Waypoint", name: "Anantnag",    lat: 33.730, lng: 75.150, altFt: 6500, agl: false, tasKt: 70, etaLocked: false, eta: "08:00:00", activityMin: 30, freqMHz: 122.9, holdingRadiusM: 500, holdingTimeMin: 30 },
      { id: "wp2", kind: "Waypoint", name: "Bijbehara",   lat: 33.795, lng: 75.105, altFt: 6500, agl: false, tasKt: 70, etaLocked: false, eta: "08:35:00", activityMin: 12, freqMHz: 122.9, holdingRadiusM: 400, holdingTimeMin: 12 },
      { id: "wp3", kind: "End",    name: "Awantipur",   lat: 34.040, lng: 74.733, altFt: 5331, agl: false, tasKt: 50, etaLocked: false, eta: "09:00:00", activityMin: 0, freqMHz: 122.9, holdingRadiusM: 250, holdingTimeMin: 0 },
    ],
    tubeMinM: 250, tubeMidM: 500, tubeMaxM: 900,
    blockedFrom: "07:30", blockedUntil: "09:00",
  },
  {
    id: "FT_12", taskId: "FT-1035",
    name: "Baramulla Border Tanker Run",
    side: "BLUE", country: "IND", kind: "Logistics",
    aircraft: "Heron TP",
    callsign: "Tanker", flightNumber: 1,
    package: "Logistics",
    isPackageLeader: true, isMissionCommander: false,
    msn: "18810",
    payloadPreset: "Empty",
    controlBand: "C-band 5 GHz",
    config: cfgRecce,
    state: "Draft",
    createdAt: "2026-05-04T10:00:00Z",
    assignee: "Lt. K. Bose · Logistics",
    priority: "Low",
    spawnTime: "10:00", endTime: "12:30",
    objective: "Mid-mission refuel orbit over Baramulla for Patrol Cell. Hold at orbit centre.",
    waypoints: [
      { id: "wp0", kind: "Start",    name: "Awantipur",   lat: 34.040, lng: 74.733, altFt: 5331, agl: false, tasKt: 100, etaLocked: true,  eta: "10:00:00", activityMin: 0, freqMHz: 130.5, holdingRadiusM: 500, holdingTimeMin: 0 },
      { id: "wp1", kind: "Waypoint", name: "Climb",       lat: 34.140, lng: 74.560, altFt: 14500, agl: false, tasKt: 140, etaLocked: false, eta: "10:25:00", activityMin: 0, freqMHz: 130.5, holdingRadiusM: 800, holdingTimeMin: 0 },
      { id: "wp2", kind: "Waypoint", name: "Orbit-A",     lat: 34.205, lng: 74.345, altFt: 16000, agl: false, tasKt: 130, etaLocked: false, eta: "10:50:00", activityMin: 75, freqMHz: 130.5, holdingRadiusM: 1500, holdingTimeMin: 75 },
      { id: "wp3", kind: "Waypoint", name: "Egress",      lat: 34.110, lng: 74.580, altFt: 14500, agl: false, tasKt: 140, etaLocked: false, eta: "12:08:00", activityMin: 0, freqMHz: 130.5, holdingRadiusM: 800, holdingTimeMin: 0 },
      { id: "wp4", kind: "End",    name: "Awantipur",   lat: 34.040, lng: 74.733, altFt: 5331, agl: false, tasKt: 100, etaLocked: false, eta: "12:30:00", activityMin: 0, freqMHz: 130.5, holdingRadiusM: 500, holdingTimeMin: 0 },
    ],
    tubeMinM: 500, tubeMidM: 1000, tubeMaxM: 2000,
    blockedFrom: "10:00", blockedUntil: "12:30",
  },
  {
    id: "FT_13", taskId: "FT-1036",
    name: "Doda CAS On-call",
    side: "BLUE", country: "IND", kind: "Strike",
    aircraft: "Archer UAV",
    callsign: "Spartan", flightNumber: 1,
    package: "Mountain Sec.",
    isPackageLeader: true, isMissionCommander: false,
    msn: "18925",
    payloadPreset: "Loitering Munitions × 6 · ECM",
    controlBand: "ISM 5.8 GHz",
    config: cfgStrike,
    state: "Scheduled",
    createdAt: "2026-05-04T13:00:00Z",
    assignee: "Capt. M. Bhatt · 6 Sqn",
    priority: "High",
    spawnTime: "14:00", endTime: "15:45",
    objective: "On-call CAS for ground patrol moving south from Bhaderwah. Cleared hot only on JTAC call.",
    waypoints: [
      { id: "wp0", kind: "Start",    name: "Udhampur",    lat: 32.927, lng: 75.131, altFt: 2090, agl: false, tasKt: 90,  etaLocked: true,  eta: "14:00:00", activityMin: 0, aaTcn: "07Y", freqMHz: 132.6, holdingRadiusM: 400, holdingTimeMin: 0 },
      { id: "wp1", kind: "Waypoint", name: "Doda",        lat: 33.145, lng: 75.547, altFt: 8000, agl: false, tasKt: 200, etaLocked: false, eta: "14:18:00", activityMin: 0, freqMHz: 132.6, holdingRadiusM: 800, holdingTimeMin: 0 },
      { id: "wp2", kind: "Waypoint", name: "Bhaderwah",   lat: 32.985, lng: 75.715, altFt: 8000, agl: false, tasKt: 200, etaLocked: false, eta: "14:32:00", activityMin: 35, freqMHz: 132.6, holdingRadiusM: 1500, holdingTimeMin: 35 },
      { id: "wp3", kind: "Waypoint", name: "Egress",      lat: 33.020, lng: 75.420, altFt: 7000, agl: false, tasKt: 220, etaLocked: false, eta: "15:14:00", activityMin: 0, freqMHz: 132.6, holdingRadiusM: 600, holdingTimeMin: 0 },
      { id: "wp4", kind: "End",    name: "Udhampur",    lat: 32.927, lng: 75.131, altFt: 2090, agl: false, tasKt: 90,  etaLocked: false, eta: "15:45:00", activityMin: 0, aaTcn: "07Y", freqMHz: 132.6, holdingRadiusM: 400, holdingTimeMin: 0 },
    ],
    tubeMinM: 600, tubeMidM: 1200, tubeMaxM: 2400,
    blockedFrom: "14:00", blockedUntil: "15:45",
  },
];

/* ================================================================== */
/*  CUAS Task — counter-drone deployment with sector + frequency       */
/* ================================================================== */

export type CUASDistribution = "Equal" | "Tapered" | "Concentrated" | "Lobed";
export type CUASGeometry     = "Hemisphere" | "Sector" | "Cone" | "Beam" | "Omnidirectional";
export type CUASBehaviour    = "Continuous" | "Pulsed" | "Conditional" | "Standby" | "Reactive";

export interface CUASTask {
  id: string;
  taskId: string;          // "CT-2024"
  name: string;
  state: FlightTaskState;  // shared state machine
  priority: TaskPriority;
  assignee: string;
  approver?: string;
  package: string;

  /* Asset (lookup into cuasAssets) */
  assetTypeId: string;     // "CD 1"
  assetName: string;       // human readable
  method: CUASMethod;

  /* Deployment point */
  lat: number;
  lng: number;
  altFt: number;
  altAgl?: boolean;        // altitude AGL vs MSL

  /* Coverage envelope */
  rangeM: number;          // engagement range
  coverageAzDeg: number;   // sector width (e.g. 90, 120, 360)
  bearing: number;         // sector centre azimuth (0-359, true)

  /* Frequency footprint — bands the system actively engages */
  bands: RFBand[];
  powerOutputW?: number;   // RF power output (W); empty for non-RF systems

  /* Beam shape and operating behaviour (lookup defaults from cuasAssets) */
  distribution?: CUASDistribution;
  geometry?: CUASGeometry;
  behaviour?: CUASBehaviour;

  /* Time window */
  spawnDate?: string;
  spawnTime: string;
  endTime: string;

  objective?: string;
  notes?: string;
  createdAt: string;
}

export const cuasTasks: CUASTask[] = [
  {
    id: "CT_1", taskId: "CT-2024",
    name: "Awantipur Perimeter RF Shield",
    state: "Active",
    priority: "High",
    assignee: "Sgt. K. Yadav · 7 EW",
    package: "Awantipur Air Def.",
    assetTypeId: "CD 1",
    assetName: "D4 Anti-Drone System (D4S)",
    method: "RF Jamming",
    lat: 34.040, lng: 74.733, altFt: 5331,
    rangeM: 5000,
    coverageAzDeg: 360, bearing: 0,
    bands: ["ISM 2.4 GHz", "ISM 5.8 GHz", "GPS L1 (1.575 GHz)"],
    spawnTime: "06:00", endTime: "12:00",
    objective: "Persistent RF deny ring around Awantipur airbase. Auto-engage hostile UAS.",
    createdAt: "2026-05-02T05:30:00Z",
  },
  {
    id: "CT_2", taskId: "CT-2025",
    name: "Srinagar Airport ECM Wall",
    state: "Scheduled",
    priority: "Critical",
    assignee: "Lt. A. Saini · Airport Sec.",
    package: "Charlie Section",
    assetTypeId: "CD 6",
    assetName: "DroneShield DroneSentry-X",
    method: "RF Jamming",
    lat: 33.987, lng: 74.774, altFt: 5429,
    rangeM: 3000,
    coverageAzDeg: 180, bearing: 270,
    bands: ["ISM 2.4 GHz", "ISM 5.8 GHz"],
    spawnTime: "20:00", endTime: "06:00",
    objective: "Overnight perimeter ECM cover for SXR. Sector points West along approach corridor.",
    createdAt: "2026-05-02T18:00:00Z",
  },
  {
    id: "CT_3", taskId: "CT-2026",
    name: "Kupwara Sector Spoof Trap",
    state: "Pending",
    priority: "High",
    assignee: "Maj. S. Iyer · 11 ISR Wing",
    package: "Alpha Wing",
    assetTypeId: "CD 4",
    assetName: "GPS Spoofer (Tactical)",
    method: "GPS Spoofing",
    lat: 34.290, lng: 74.140, altFt: 9000,
    rangeM: 4500,
    coverageAzDeg: 120, bearing: 315,
    bands: ["GPS L1 (1.575 GHz)", "GPS L2 (1.227 GHz)"],
    spawnTime: "05:00", endTime: "08:00",
    objective: "Bait hostile UAS swarm into spoofed coordinates over LoC ridge. Requires de-confliction with friendly ISR.",
    createdAt: "2026-05-02T22:00:00Z",
  },
  {
    id: "CT_4", taskId: "CT-2027",
    name: "Hari Parbat Net Capture Standby",
    state: "Draft",
    priority: "Medium",
    assignee: "Capt. R. Kapoor · 14 Sqn",
    package: "Bravo Squadron",
    assetTypeId: "CD 11",
    assetName: "Nagastra-1 Net Drone",
    method: "Net Capture",
    lat: 34.100, lng: 74.815, altFt: 5500,
    rangeM: 1500,
    coverageAzDeg: 360, bearing: 0,
    bands: [],
    spawnTime: "07:00", endTime: "09:00",
    objective: "On-call kinetic capture if hostile small UAS penetrates inner cordon. Non-RF method — frequency-clean.",
    createdAt: "2026-05-03T05:00:00Z",
  },
  {
    id: "CT_5", taskId: "CT-2028",
    name: "Banihal Convoy Mobile EW",
    state: "Active",
    priority: "High",
    assignee: "Capt. M. Bhatt · 6 Sqn",
    package: "Mountain Sec.",
    assetTypeId: "CD 7",
    assetName: "DroneGun Tactical (Handheld)",
    method: "RF Jamming",
    lat: 33.485, lng: 75.184, altFt: 7000,
    rangeM: 2000,
    coverageAzDeg: 90, bearing: 90,
    bands: ["ISM 2.4 GHz", "ISM 5.8 GHz", "433 MHz"],
    spawnTime: "06:00", endTime: "09:30",
    objective: "Mobile RF jam team escorts NH-1A convoy. Sector covers East flank into Pir Panjal.",
    createdAt: "2026-05-02T05:45:00Z",
  },
  {
    id: "CT_6", taskId: "CT-2029",
    name: "Doda Laser DEW Standby",
    state: "Scheduled",
    priority: "Medium",
    assignee: "Cdr. P. Mehta · Strike Cell",
    package: "Strike Cell",
    assetTypeId: "CD 13",
    assetName: "Tactical Laser (10 kW)",
    method: "Laser DEW",
    lat: 33.145, lng: 75.547, altFt: 8000,
    rangeM: 3500,
    coverageAzDeg: 60, bearing: 180,
    bands: [],
    spawnTime: "13:30", endTime: "16:00",
    objective: "DEW coverage for Doda CAS task. Engage line-of-sight intruders only — no RF footprint.",
    createdAt: "2026-05-04T12:00:00Z",
  },
];

FIGMA MAKE PROMPT 1 — EDGE ATMOS CONTROL CENTER (WEB) — UPDATE FOR SENTINEL AI + STRIKE AI (NO UI RESTYLE, KEEP EXISTING LAYOUT)
Apply the following modifications to the existing Control Center web prototype. Keep the current UI/layout/components exactly as they are (do not redesign). Only update information architecture, copy, data fields, states, and interactions to reflect the updated Phase-1 requirements and the agentic AI architecture below.

CONTEXT (SYSTEM)
- Deterministic 4D airspace governance: latitude, longitude, altitude, time
- Phase-1 lifecycle: Situation Reports (Intel) → Sentinel AI Threat Objects → Strike AI Mission Objects → dispatch → engagement → outcomes → AAR
- Theatre: Jalandhar Sector (Punjab)
- Two agentic systems:
  1) EDGE Sentinel AI (Threat Intelligence + Sensor Fusion)
  2) EDGE Strike AI (Mission Planning + Engagement Orchestration)

KEY TERMINOLOGY CHANGES
- Replace “SITREP” with “Situation Report” everywhere in Control Center UI and data labels.
- Keep “Intel Object”, “Threat Object”, “Mission Object” as formal internal names in detail panels and audit.

DATA MODEL UPDATES (SURFACES IN UI)
1) Intel Object (atomic observation) must show:
- intel_id, source_type (RADAR/SITUATION_REPORT), observation_timestamp, location_coordinates (lat/lon/alt), heading, speed, source_confidence, attached_media, correlation_status, linked_threat_id (nullable)

2) Threat Object (produced by Sentinel AI) must show:
- threat_id, classification, confidence_score (0–1), severity_score, current_position, trajectory (history + predicted short horizon), covariance/uncertainty envelope, associated_intel_ids[], lifecycle_state, state_history
Threat lifecycle states to support (display in UI):
DETECTED, TRACKED, CLASSIFIED, HIGH_CONFIDENCE_THREAT, LOST, CLOSED

3) Mission Object (produced by Strike AI) must include:
- mission_id, linked_threat_id, assigned_asset_ids[], mission_priority, launch_time/start_time/end_time, engagement_area, engagement_parameters, expected_neutralization_probability, abortable_until, rationale_summary, mission_state
Strike mission lifecycle states to support (display in UI, map to your existing mission states where needed):
PLANNED, QUEUED, DISPATCHED, ACTIVE, ABORTED, COMPLETED

IMPORTANT: KEEP YOUR EXISTING MISSION STATE MACHINE VISIBLE
- Keep the existing user-facing mission timeline (Detected → Evaluated → Mission Declared → Approved → Active → Neutralized → Completed → Archived)
- Add a small “Strike State” line inside Mission detail showing the mapped Strike AI state:
  - Mission Declared/Approved → PLANNED/QUEUED
  - Assigned to operator → DISPATCHED
  - Active → ACTIVE
  - Completed/Archived → COMPLETED
  - Rejected/Aborted → ABORTED

CONTROL CENTER MODULE UPDATES (NO NEW VISUAL STYLE)

A) MAP (RUAP) — DATA LAYERS + OBJECT BEHAVIOR
Keep the current Map structure, but ensure it visualizes these operational entities distinctly:
- Intel Objects (Situation Reports + Radar intel markers)
- Threat Objects (AI-fused tracks)
- Missions (envelopes/corridors)
- Counter-drone coverage + EM sectors

Map object click behavior (keep “one right panel open at a time” rule):
- Clicking an Intel marker opens Intel detail (right panel)
- Clicking a Threat opens Threat detail (right panel) — MUST use the same panel template as Mission detail (General/Tech/Connections)
- Clicking a Mission opens Mission detail (right panel)
Opening any one closes the other panels.

Add Threat uncertainty:
- In Threat overlay: show uncertainty envelope/ellipse (covariance) as a subtle boundary overlay (conceptual)
- In Threat detail: show “Uncertainty / Covariance” as a data section (numbers/text OK; no need for visuals if not already supported)

B) INTELLIGENCE / REPORTS (NEW “REPORTS” MODULE + EXISTING MAP FEED)
Add/enable a Reports module in sidebar:
- Reports list includes:
  - Situation Reports (former SITREPs)
  - Mission Reports (AAR)
  - Optional system summaries (conflicts/coverage)

Reports list (table) columns:
Report Type, Report ID, Linked Entity (Threat/Mission), Status, Severity/Priority, Created At, Source

Right-side detail panel for Situation Report must show:
- Original observation fields (intel object data)
- Correlation status from Sentinel (Awaiting Correlation / Attached to Threat / Rejected/Low confidence)
- Linked Threat ID (if correlated)
- “Create Mission” action (opens Mission Builder prefilled with Threat)

C) SENTINEL AI SURFACES (NEW SECTIONS INSIDE THREAT + INTEL DETAILS)
In Threat detail panel add these sections (no new UI patterns; add as content sections within existing tabs):
General tab:
- Threat classification
- confidence_score (0–1) + “Confidence factors summary” (short bulleted explanation)
- severity_score + “Severity drivers” (Intent/Capability/Proximity/ProtectedZoneRisk/TrajectoryRisk) as simple key/value lines
- lifecycle_state + state history timeline

Tech tab:
- “Sentinel Processing Trace” (auditable, debuggable):
  - Ingestion → Normalization → Association → State Estimation → Classification → Confidence Update → Severity Scoring
  - For each stage: status + timestamp + source count
- “Association” section:
  - show latest association result: “Intel INT_001 attached to Threat T_2319”
  - show association score A(i,t) and main contributors (D_space, D_velocity, etc.) as a short list
- “Trajectory & Forecast” section:
  - last known kinematics
  - short horizon predicted position summary
  - uncertainty/covariance summary

Connections tab:
- List associated_intel_ids with quick open
- List linked missions (if any)
- Threat-level notifications/events
- Audit table of key events (THREAT_CREATED, THREAT_UPDATED, LOST, CLOSED)

D) STRIKE AI SURFACES (MISSION SUGGESTION + MISSION DETAILS + AUTO DISPATCH LOGIC)
1) AI Mission Suggestion (Strike) card must include:
- Trigger score (mission-trigger) + whether it exceeds threshold
- Recommended asset(s) + feasibility summary (range/altitude/mode readiness)
- expected_neutralization_probability (P_neutralize)
- response time estimate (setup + travel)
- collateral risk indicator (low/med/high, textual)
- rationale_summary (short, human-readable)
- abortable_until timestamp window

2) Supervisory behavior (must be represented in flows):
- Strike can either:
  A) auto-dispatch when policy thresholds satisfied, OR
  B) hold for supervisory review
Add a “Dispatch Mode” indicator on the suggestion:
- “Auto-dispatch eligible” or “Requires review”
Add actions:
- Approve/Dispatch now
- Hold (pause)
- Modify mission
- Abort (if within abortable_until)

3) Mission Builder updates (keep your builder UX; update content):
- When creating from Strike suggestion, prefill:
  - linked_threat_id
  - recommended assets
  - proposed engagement area/constraints
  - expected_neutralization_probability
  - rationale_summary
- Add “Expected Success” section in Review step:
  - P_neutralize
  - key drivers (freq match, exposure potential, vulnerability, distance penalty etc.) as text bullets
- Add “Abortable until” displayed in Review + after approval.

4) Mission Detail page updates:
General tab:
- Show expected_neutralization_probability + “rationale_summary”
- Show Strike state (PLANNED/QUEUED/DISPATCHED/ACTIVE/ABORTED/COMPLETED)
Tech tab:
- “Feasibility checks” summary (range/altitude/mode/theatre rules) as pass/fail list
- “Probability model inputs” (compact summary)
Connections tab:
- Linked Threat + linked Intel objects
- Assigned operator + dispatch time
- Audit events include Strike events:
  MISSION_PLANNED, MISSION_DISPATCHED, MISSION_ABORTED, MISSION_COMPLETED

E) TIMELINE EVENT TAXONOMY (CONTROL CENTER TIMELINE + AUDIT)
Wherever you show timeline/audit, include these event types (as records, not new UI):
- INTEL_CREATED
- THREAT_CREATED
- THREAT_UPDATED
- MISSION_PLANNED
- MISSION_CREATED (if you keep)
- MISSION_DISPATCHED
- MISSION_STARTED
- DRONE_ENGAGED / DRONE_DISRUPTED / DRONE_NEUTRALIZED
- MISSION_ABORTED
- MISSION_COMPLETED
- AAR_CREATED
- AAR_FINALIZED

F) AFTER ACTION REVIEW (AAR / MISSION REPORT) UPDATES
In Mission Report (AAR) content add:
- Predicted vs Actual:
  - expected_neutralization_probability (from Strike)
  - actual outcome state (ENGAGED/DISRUPTED/NEUTRALIZED) + time-to-neutralize
- Learning signals section:
  - “Strike accuracy”: predicted success vs actual
  - “Sentinel accuracy”: classification confidence vs final validation (if available)
- Operator feedback capture (if present): false positive/false negative flags (text)

CLICKABLE WIRES (MINIMUM)
- Situation Report created → appears in Reports list and on Map as Intel marker
- Sentinel correlates → Intel detail shows linked Threat; Threat detail updates confidence/severity/lifecycle_state
- Strike generates mission suggestion → Mission created with expected P_neutralize + rationale + abortable window
- Dispatch to operator → mission enters DISPATCHED state and existing mission lifecycle progresses
- Mission completes → AAR generated → accessible in Reports module + linked from Mission detail

KEEP UI SAME
Do not change styling, spacing, or component visuals. Only update labels, data fields, sections, state labels, and navigation entry for Reports. Reuse existing panels and templates.
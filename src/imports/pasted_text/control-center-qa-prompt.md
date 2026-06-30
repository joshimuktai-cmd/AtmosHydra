FIGMA MAKE PROMPT — CONTROL CENTER (WEB) — INFORMATION QA + FLOW QA (PHASE-1 + SENTINEL/STRIKE)
DO NOT change UI styling, spacing, or components. This prompt is for QA and correction of INFORMATION + FLOWS only. Keep the UI exactly as-is and only fix: labels, field presence, missing sections, incorrect state transitions, broken links, missing panels, wrong terminology, wrong event names, and incomplete click-through wiring. Theatre context: Punjab / Jalandhar Sector.

GOAL
Audit the Control Center prototype against the Phase-1 lifecycle brief and the updated Sentinel/Strike architecture. Identify gaps and correct them so:
- Every screen shows the correct info (right fields, right labels).
- Every state transition is visible and consistent.
- Every click leads to the correct detail panel.
- All entities are traceable end-to-end: Situation Report → Intel Object → Threat Object → Mission Object → Neutralization Event → Timeline Event → AAR.

TERMINOLOGY QA (MANDATORY)
- Replace “SITREP” with “Situation Report” in all user-facing UI.
- Internally, Situation Reports must appear as Intel Objects (intel_id).
- Ensure consistent naming across the app: Intel Object, Threat Object, Mission Object, After Action Review (AAR).

ENTITY MODEL QA (MUST EXIST IN UI)
1) Intel Object must show at minimum:
- intel_id
- theatre_id/theatre name (Jalandhar)
- source_type: RADAR or SITUATION_REPORT
- observation_timestamp
- location_coordinates (lat/lon/alt)
- heading_deg, speed_mps (if available)
- source_confidence
- attached_media (if any)
- correlation_status
- linked_threat_id (nullable)

2) Threat Object must show at minimum (Sentinel outputs):
- threat_id
- classification
- confidence_score (0–1)
- severity_score
- current_position + last_update time
- trajectory summary (history + short horizon forecast summary)
- covariance / uncertainty envelope summary (text is fine)
- associated_intel_ids (list)
- lifecycle_state: DETECTED/TRACKED/CLASSIFIED/HIGH_CONFIDENCE_THREAT/LOST/CLOSED
- state_history (timestamps)

3) Mission Object must show at minimum (Strike outputs):
- mission_id
- linked_threat_id
- assigned_asset_ids (primary + secondary)
- mission_priority
- start/end time
- engagement_area (geofence/corridor)
- engagement_parameters (frequency + EM sector)
- expected_neutralization_probability (P_neutralize)
- abortable_until
- rationale_summary
- Strike mission state: PLANNED/QUEUED/DISPATCHED/ACTIVE/ABORTED/COMPLETED
Keep existing user-facing mission state machine and show mapping to Strike state.

4) Neutralization Event must exist (in mission completion + AAR):
- event_id
- timestamp
- engagement_state: ENGAGED/DISRUPTED/NEUTRALIZED
- neutralization_score (or outcome confidence)
- em_intensity + exposure_duration (text OK)
- drone_position at event

5) Timeline Event taxonomy QA:
Ensure timeline/audit uses standardized events (as records, not new UI):
INTEL_CREATED, THREAT_CREATED, THREAT_UPDATED, MISSION_PLANNED, MISSION_CREATED, MISSION_DISPATCHED, MISSION_STARTED, DRONE_ENGAGED, DRONE_DISRUPTED, DRONE_NEUTRALIZED, MISSION_ABORTED, MISSION_COMPLETED, AAR_CREATED, AAR_FINALIZED

FLOW QA — END-TO-END PATHS THAT MUST WORK
A) Situation Report → Intel → Threat
1) Map shows a Situation Report marker (Intel Object).
2) Clicking marker opens Intel detail panel with all Intel fields.
3) Correlation status changes from “Awaiting AI Correlation” to “Linked to Threat”.
4) Intel panel shows linked_threat_id and “Open Threat” action.
5) Clicking “Open Threat” opens Threat panel showing Sentinel fields (confidence, severity, lifecycle_state, associated intel list).

B) Threat → Strike Suggestion → Mission Builder
1) Threat panel shows Strike AI suggestion card (or an entry point) with:
- Trigger eligibility (eligible vs requires review)
- recommended assets
- feasibility summary
- P_neutralize
- rationale_summary
- abortable_until
2) Actions must work:
- Modify → opens Mission Builder prefilled from suggestion
- Hold → updates status + audit record
- Abort → only if within abortable window (disabled otherwise)
3) Mission Builder prefill QA:
- linked_threat_id set correctly
- assets preselected
- constraints prefilled (time/altitude/frequency/em sector)

C) Mission Builder → Validation → Submit for Approval
1) Validate runs and returns issues if conflicts exist:
- frequency conflict
- lobe intersection
- spatial overlap
- coverage validation
2) Issues must include:
- type, message, severity
- “Locate on Map”
- “Suggested fix”
3) Submit for Approval must be disabled until validation passes (unless you explicitly allow overrides; default is PASS-only).
4) Upon submit:
- mission state becomes Ready/Review
- audit entry created

D) Command Review → Approve → Dispatch
1) Command Review screen/panel must show:
- threat telemetry summary
- AI reasoning summary (Sentinel + Strike)
- validation results
- ROE
2) Approve changes mission state to Approved and logs audit.
3) Approved mission shows “Dispatch status” changing to DISPATCHED once routed to operator (prototype state).

E) Live Execution → Neutralization → Completed → AAR
1) Map shows mission ACTIVE (state updates).
2) EM lobe overlay appears for assigned counter-drone asset.
3) Neutralization triggers:
- threat state transitions to neutralized/completed
- Neutralization Event appears in timeline
4) AAR generated:
- Mission has “Open Mission Report / AAR”
- AAR shows engagement timeline + predicted vs actual (P_neutralize vs outcome) + learning signals.

MODULE QA CHECKLIST (WHAT TO VERIFY + FIX)
1) Map module
- Layers include: Radar, RF, Situation Reports (Intel), Threats, Missions, Coverage, EM sectors.
- Clicking objects opens correct detail panel (Intel/Threat/Mission/Asset).
- Panel exclusivity: only one right panel open.
- Time Live/Replay state changes reflected in timeline interactions.

2) Threat panel (Sentinel)
- Has confidence_score, severity_score, lifecycle_state, associated intel list, state_history
- Has “Sentinel pipeline trace” section (expandable rows ok)
- Has “Create Mission” entry that routes to builder.

3) Mission module (Strike)
- Mission detail shows P_neutralize + rationale_summary + abortable_until
- Shows Strike state and mapping to user mission state
- Shows audit log with correct event names
- Shows AAR link after completion.

4) Reports module
- Reports list exists and contains Situation Reports (Intel) + Mission Reports (AAR)
- Row click opens report detail panel
- Report detail links back to Threat and Mission.

5) Notifications
- Notifications reflect lifecycle events (intel linked, threat updated, mission dispatched, deviation, outcome)
- Clicking a notification opens correct object detail.

OUTPUT REQUIRED
- Produce a structured QA report inside the file (as a notes frame or page) listing:
  (a) Missing fields/sections per module
  (b) Incorrect labels/terminology to fix
  (c) Broken or missing click-throughs
  (d) Incorrect state transitions/events
- Then apply fixes directly in the prototype by adding the missing info sections, wiring interactions, and correcting state labels/events. No UI restyle.
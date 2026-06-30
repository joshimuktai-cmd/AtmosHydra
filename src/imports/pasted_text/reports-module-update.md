FIGMA MAKE PROMPT — CONTROL CENTER (WEB) — FIX REPORTS MODULE: SEPARATE INTEL OBJECTS vs THREAT OBJECTS (SENTINEL) + REMOVE WRONG STATES
Keep the existing UI style and use ONLY the pasted design library components already in the file. Do NOT restyle. This change is INFORMATION ARCH + FLOW correctness only.

PROBLEM
The current Reports page mixes Intel Objects (raw observations like Radar/RF/Optical/Situation Reports with INT_ IDs) and Threat Objects (Sentinel-fused entities with T_ IDs) in the same table and applies the same lifecycle filters/columns to both. This is incorrect because:
- Intel Objects have correlation states (Awaiting correlation / Linked / Closed/Lost)
- Threat Objects have lifecycle states (DETECTED/TRACKED/CLASSIFIED/HIGH_CONFIDENCE_THREAT/LOST/CLOSED)
Also “Engaged” is not a Threat lifecycle state and should not appear as a top-level Reports filter.

GOAL
Make Reports correct and scannable without changing visuals:
- Add a top “Type” switch that separates Intel vs Threat vs Mission Reports
- Use the correct filters and columns for each type
- Keep row click opening a right-side detail panel
- Preserve Jalandhar sector context

STEP 1 — ADD TOP TYPE SWITCH (REQUIRED)
At top of Reports page, add segmented control:
1) “Intel Objects”
2) “Threat Objects”
3) “Mission Reports (AAR)”
Default selection: “Intel Objects”
This switch changes:
- the filter chips row
- the table columns
- the empty states

STEP 2 — INTEL OBJECTS VIEW (DEFAULT)
A) Filter chips (replace current Detected/Tracking/Classified/Engaged/Closed)
Intel filters:
- All
- New
- Under Correlation
- Linked to Threat
- Closed / Lost
B) Intel table columns (library table)
- Source (Radar / RF / Optical / Situation Report)
- Intel ID (INT_…)
- Correlation Status
- Description (truncate)
- Source Confidence (%)
- Observed At (time)
- Position (lat/long + altitude)
- Linked Threat (T_… or “—”)
Row click → opens Intel detail panel (right)
Inline click on Linked Threat → opens Threat detail panel (right)

Intel detail panel must show (content only, no restyle):
- intel_id, source_type, observation_timestamp, location_coordinates (lat/lon/alt), heading, speed, source_confidence
- attached media (if any)
- correlation_status
- linked_threat_id (if any)
Actions:
- “Open linked Threat” (if present)
- “Create Mission” (enabled only if linked_threat_id exists; opens Mission Builder prefilled)
- “Focus on Map”

STEP 3 — THREAT OBJECTS VIEW (SENTINEL)
A) Filter chips (Threat lifecycle states)
Threat filters:
- All
- Detected
- Tracked
- Classified
- High Confidence
- Lost
- Closed
(Remove “Engaged” entirely from Reports filters; engagement belongs to Missions/AAR)
B) Threat table columns (library table)
- Threat ID (T_…)
- Classification
- Lifecycle State
- Threat Confidence (0–1 or %)
- Severity Score (numeric + label)
- Linked Intel Count
- Current Position (lat/lon/alt)
- Last Updated
Row click → opens Threat detail panel (right)

Threat detail panel must show Sentinel fields (content only):
General:
- threat_id, classification, confidence_score, severity_score, lifecycle_state
- current_position + last update
- associated_intel_ids (list)
- state_history (timestamps)
Tech:
- Sentinel pipeline trace (Ingestion → Normalization → Association → State Estimation → Classification → Confidence → Severity) as expandable rows
- association summary (A(i,t) score + top contributors)
- trajectory summary + uncertainty/covariance text
Connections:
- linked missions list (if any)
Actions:
- “Create Mission” (opens Mission Builder prefilled; if Strike suggestion exists, prefill assets + constraints)
- “Focus on Map”

STEP 4 — MISSION REPORTS (AAR) VIEW
A) Filters
- All
- Draft
- Finalized
- Archived
B) AAR table columns
- AAR ID
- Mission ID
- Threat ID
- Outcome (ENGAGED/DISRUPTED/NEUTRALIZED)
- Expected Success (P_neutralize)
- Actual Result (time to neutralize / completion)
- Created At
Row click opens AAR detail panel (right) with:
- engagement summary times
- predicted vs actual (P_neutralize vs outcome)
- key events timeline link (“Open timeline replay at mission window”)
- finalize/archive actions (role-gated if you already have RBAC)

STEP 5 — SEARCH BEHAVIOR
The “Search reports…” field should search within the selected Type:
- Intel view: searches intel_id, source, notes, linked threat
- Threat view: searches threat_id, classification
- AAR view: searches aar_id, mission_id, threat_id

STEP 6 — MAP INTEGRATION (CLICK THROUGHS)
From any row or detail panel:
- “Focus on Map” centers map to the entity and highlights it.
- Clicking Threat ID anywhere opens Threat detail panel (closes current panel due to exclusivity rule).
- Clicking Mission ID in AAR opens Mission detail panel.

DELIVERABLE
Update the Reports module so Intel Objects and Threat Objects are not incorrectly mixed under a single lifecycle.
- Add the Type switch
- Replace filter chips per Type
- Replace table columns per Type using library tables
- Wire row click → correct right detail panel
- Remove “Engaged” from Reports lifecycle filters (engagement belongs to Missions/AAR).
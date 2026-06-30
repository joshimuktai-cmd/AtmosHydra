FIGMA MAKE PROMPT — ATMOS CONTROL CENTER (WEB) — ADD REALTIME STREAM PANELS (INTEL → SENTINEL THREATS → STRIKE MISSIONS)
This is a MODIFICATION to the current design. Keep the existing UI style, components, and layout. Do NOT redesign visuals. Use ONLY the existing design library components already in the file. Your task is to add correct interaction wiring and make the Sentinel/Strike AI experience feel explicit, real-time, and fully working in the prototype.

GOAL (PRIMARY FEATURE)
Make the system visibly operate as a continuous pipeline:
Intel Objects stream in (raw observations) → Sentinel AI fuses them into Threat Objects → Strike AI turns Threat Objects into Mission Objects.
Implement this as three distinct, working right-side panels (mutually exclusive), with deep linking between them and correct map click behavior.

GLOBAL RULES (MANDATORY)
1) All panels open on the RIGHT.
2) Only ONE right panel can be open at a time. Opening any panel closes the current one (Streams, Notifications, Timeline, Layers, Mission/Threat/Asset detail).
3) Do not change the top bar/side bar structure beyond adding the stream panel selector entry points.
4) No UI restyling: only add missing sections, correct labels, and wire interactions.

STREAM PANEL ENTRY
Add a “Stream Selector” that switches the right panel between:
- Intel Stream
- Sentinel AI (Threat Stream)
- Strike AI (Mission Stream)

Implement Stream Selector using whichever pattern fits the current build:
Option A (preferred): tabs at the top of the right panel.
Option B: 3 icons in the bottom toolbar that open the corresponding stream panel.
Choose one and keep it consistent across the app.

PANEL 1 — INTEL STREAM (RAW OBSERVATIONS)
Purpose: show a continuously updating list of Intel Objects from radar/RF/optical and Situation Reports.

Intel list item must show:
- intel_id (INT_…)
- source_type: RADAR / RF / OPTICAL / SITUATION_REPORT
- observed timestamp (relative + absolute on hover)
- location summary (lat/lon/alt)
- source_confidence (0–100)
- correlation_status:
  - NEW / AWAITING_CORRELATION
  - LINKED_TO_THREAT (shows linked_threat_id)
  - CLOSED_LOST
- “New” indicator for fresh items (expires after viewed)

Intel interactions:
1) Row click opens Intel Detail view (within right panel container, replacing list or as a nested view with back).
Intel Detail must show:
- intel_id, source_type, observation_timestamp, coordinates (lat/lon/alt), heading_deg, speed_mps, source_confidence
- media section (only for Situation Reports)
- correlation_status + linked_threat_id (if linked)
Actions:
- Focus on Map (centers & highlights intel marker)
- Open linked Threat (if linked) → switches to Sentinel panel and opens Threat detail

2) “Pause stream” toggle in Intel panel:
- pauses new incoming items in prototype

Realtime behavior (prototype simulation):
- Add “Simulate incoming intel” button that inserts new Intel items at top.
- Add “Simulate correlation” action on an intel item that changes its status to LINKED_TO_THREAT and assigns a threat_id.

PANEL 2 — SENTINEL AI (THREAT STREAM)
Purpose: show Threat Objects created/updated by Sentinel AI as a stream.

Threat list item must show:
- threat_id (T_…)
- classification (Commercial Drone / Surveillance UAV / Loitering Munition / Tactical UAV / Swarm Unit / Unknown)
- confidence_score (0–1 or %)
- severity_score (numeric + label)
- lifecycle_state: DETECTED / TRACKED / CLASSIFIED / HIGH_CONFIDENCE_THREAT / LOST / CLOSED
- linked intel count (e.g., Intel: 4)
- last updated time
- “Updated” indicator if confidence/severity/state changed recently

Sentinel panel header (compact, informational):
- “Sentinel Processing Trace” list (text only):
  Ingestion → Normalization → Association → State Estimation → Classification → Confidence → Severity
Show last-run timestamp (prototype).

Threat interactions:
1) Row click opens Threat Detail view (right panel).
Threat Detail must include:
General:
- threat_id, classification, confidence_score, severity_score, lifecycle_state
- current position + kinematics (heading/speed)
- trajectory summary (text)
- uncertainty/covariance summary (text)
Tech:
- association summary: latest association score A(i,t) + top contributing factors (D_space, D_velocity, D_heading, D_altitude, D_time, R_source) as a short list
- pipeline trace with expandable rows (optional)
Connections:
- associated_intel_ids list (click opens that intel in Intel Stream, filtered)
- linked missions list (click opens in Strike panel)
Actions:
- Focus on Map (centers threat track)
- Send to Strike (creates a mission suggestion and switches to Strike panel)

2) “Show source intel” action:
- switches to Intel Stream with filter applied to associated_intel_ids

Realtime behavior (prototype simulation):
- Add “Simulate new threat from intel” button that creates a Threat object linked to selected Intel items.
- Add “Simulate threat update” button that changes confidence/severity/state and marks item Updated.

PANEL 3 — STRIKE AI (MISSION STREAM)
Purpose: show Mission Objects generated by Strike AI as a stream.

Mission list item must show:
- mission_id (M_…)
- linked_threat_id
- assigned asset summary (primary + secondary)
- expected_neutralization_probability (P_neutralize)
- dispatch mode: AUTO-DISPATCH ELIGIBLE or REQUIRES REVIEW
- strike_state: PLANNED / QUEUED / DISPATCHED / ACTIVE / ABORTED / COMPLETED
- start time (or countdown)
- last updated time

Strike panel header (compact):
- Trigger status (met/not met)
- Feasibility summary (pass/fail)
- Collateral risk (low/med/high)
- abortable_until (if applicable)

Mission interactions:
1) Row click opens Mission Detail view (right panel).
Mission Detail must include:
General:
- mission_id, linked_threat_id
- strike_state + mapping to user mission lifecycle (Detected → … → Archived)
- P_neutralize
- rationale_summary
- abortable_until
- constraints summary: time window, altitude band, frequency allocation, EM sector
Tech:
- feasibility checks pass/fail list (range/altitude/mode/theatre rules)
- probability drivers (text bullets)
Connections:
- linked threat (opens in Sentinel panel)
- linked intel (opens Intel panel filtered)
- audit/timeline events list (library table if available)
Actions:
- Modify (opens Mission Builder prefilled)
- Hold (sets status Held/Queued)
- Dispatch now / Submit for approval (role-gated prototype)
- Abort (enabled only before abortable_until)

2) “Open AAR” appears for COMPLETED missions:
- routes to Reports → Mission Reports (AAR) and opens that AAR detail

Realtime behavior (prototype simulation):
- Add “Simulate mission creation” button (creates PLANNED mission from selected threat).
- Add “Simulate dispatch” (PLANNED→DISPATCHED→ACTIVE).
- Add “Simulate completion” (ACTIVE→COMPLETED) and generates an AAR record.

LINKING BETWEEN STREAMS (MUST WORK)
Implement deep-link navigation:
- Intel (linked_threat_id) → opens Sentinel threat detail
- Threat (associated_intel_ids) → opens Intel stream filtered
- Threat (Send to Strike) → creates mission suggestion and opens Strike panel
- Mission (linked_threat_id) → opens Sentinel threat detail
- Mission (linked intel) → opens Intel stream filtered
These must be clickable and replace the current right panel due to exclusivity rule.

MAP INTEGRATION (MUST WORK)
Ensure clicking map objects routes to the correct stream/detail:
- Click Intel marker → Intel detail view (in Intel Stream panel)
- Click Threat track → Threat detail (in Sentinel panel)
- Click Mission envelope → Mission detail (in Strike panel)
Include “Focus on Map” in all detail views.

TERMINOLOGY (MANDATORY)
- Use “Situation Report” (not SITREP) for human submissions.
- Use “Intel Object” for raw observations.
- Use “Threat Object” for Sentinel entities.
- Use “Mission Object” for Strike entities.
- Do NOT use “Engaged” as a threat lifecycle state. ENGAGED/DISRUPTED/NEUTRALIZED are mission outcome states only (AAR / Neutralization Event).

PROTOTYPE DEMO FLOW (MUST BE CLICKABLE END-TO-END)
1) Open Intel Stream → simulate incoming intel → open intel detail (Awaiting correlation)
2) Simulate correlation → intel becomes Linked to Threat with T_…
3) Switch to Sentinel panel → new threat appears → open threat detail → Send to Strike
4) Switch to Strike panel → mission appears with P_neutralize → Dispatch → Active → Complete
5) Mission shows Open AAR → opens AAR detail in Reports

DELIVERABLE
Modify the current design to include these three working real-time stream panels with correct linking and map click behavior, making Sentinel AI and Strike AI explicit and operational in the UX without any visual redesign.
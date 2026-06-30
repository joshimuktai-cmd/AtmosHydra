FIGMA MAKE MASTER PROMPT — EDGE ATMOS CONTROL CENTER (WEB) — PRODUCTION-READY INTERACTIONS (NO UI RESTYLE)
Keep the existing UI/components/layout exactly as they are (use the pasted library only). Do NOT redesign visuals. Your task is to add comprehensive interactions, wiring, states, edge cases, micro-flows, and “product-ready” behavior across the Control Center so the prototype feels complete and rich. Theatre: Punjab / Jalandhar Sector. Terminology: “Situation Report” (not SITREP). AI architecture: EDGE Sentinel AI (Threat fusion) + EDGE Strike AI (Mission orchestration).

GLOBAL UX / SYSTEM RULES (MANDATORY)
1) Panel exclusivity: Only ONE right-side panel/drawer/sheet open at a time (Missions/Assets/Intel/Threat/Reports/Timeline/Layers/Notifications/Builder). Opening a new one closes the current.
2) Persistent navigation: Single left product sidebar only (collapsible icon rail ↔ expanded). No duplicate sidebar.
3) Top bar: Hamburger + Search + Jurisdiction only. No notification icon in top bar.
4) Notifications access: ONLY via bottom floating toolbar icon; opens right panel.
5) Keyboard + shortcuts (prototype-level): Esc closes active panel; Cmd/Ctrl+K focuses search; Enter selects highlighted search result.

MODULES IN SIDEBAR
Dashboard, Map, Missions, Catalogue, Reports, Settings, Simulator (Simulator is separate module; not part of Map).

DATA ENTITIES (CLICKABLE EVERYWHERE)
- Intel Object (Situation Report intel + Radar intel)
- Threat Object (Sentinel)
- Mission Object (Strike)
- Asset (Catalogue entry with readiness)
- Report (Situation Report + Mission Report/AAR)
Every entity must be accessible via: Map click + List/Table click + Search.

A) MAP MODULE — PRODUCTION-READY INTERACTIONS
A1. Map canvas interactions
- Hover tooltips on Intel/Threat/Mission/Asset markers (short summary)
- Click opens right panel (Intel/Threat/Mission/Asset). Close current panel automatically.
- “Focus on map” action in every panel: centers and highlights object.
- “Pin highlight” toggle in panel: keeps object highlighted when panel closes (prototype).

A2. Bottom floating toolbar (single toolbar)
Icons and behaviors:
- Camera controls (arrow) → popover (pan/tilt/rotate/zoom/reset) with active tool state.
- Layers → opens Layers panel (right). Toggles layers, applies instantly.
- Timeline → opens Timeline panel (right). Scrubber, event markers, conflict strip. Opening closes others.
- Missions → opens Missions list panel (right).
- Assets → opens Assets list panel (right).
- Notifications → opens Notifications panel (right). Unread badge.

A3. Layers panel (right)
- Layer toggles: Radar intel, RF intel, Situation Reports, Threat tracks, Missions, Coverage, EM sectors.
- Filter controls: altitude band quick filter, priority tier filter.
- “Save preset” dropdown (prototype): RUAP default / EM view / Conflicts view.
- “Reset layers” action.

A4. Timeline panel (right)
- Live/Replay toggle. When scrubbing, set map to Replay state.
- Drag “Now” marker updates time and visible overlays (prototype).
- Conflict strip segments clickable: open Conflict detail mini section (within timeline panel) with:
  - type, severity, time range, linked objects, “Open mission”, “Focus on map”.
- Event markers clickable: open linked object detail panel (closes timeline).
- Playback: play/pause, speed (1x/2x/4x/8x), previous/next event.
- Filters: severity, conflict types, entity selectors (mission/asset/threat), “only in viewport”.

A5. Missions list panel (right)
- Tabs/filters: Assigned / Approved / Active / Completed / Archived.
- Search inside panel.
- Row click opens Mission detail panel.
- Bulk actions (prototype): “Export list”, “Mark reviewed”.
- Empty states + loading skeleton.

A6. Assets list panel (right)
- Filters: All / Counter-Drone / Drone / Sensors; readiness filters.
- Row click opens Asset detail panel.
- “Show on map” action per row.
- Empty states + loading skeleton.

A7. Notifications panel (right) — simplified layout
- Filters: All, Deviation, Incursion, Coverage Gap, Frequency Conflict, Outcome, Situation Report
- Each item: title, one category chip, one severity chip, timestamp, New dot, “Ack” action (no ticks, no left bars).
- Clicking item opens relevant detail (Intel/Threat/Mission) and focuses map.
- “Mark all read” action.
- Unread count decrements on Ack/Mark all read (prototype).

A8. Search (top bar)
- Cmd/Ctrl+K focuses search.
- Dropdown results grouped: Jurisdictions, Missions, Threats, Assets, Reports, Intel.
- Selecting a result: updates map focus + opens corresponding detail panel (unless it’s a jurisdiction).
- Search supports recent searches and “Popular searches” groups (commands/divisions).

A9. Jurisdiction selector (top bar)
- Opens overlay with hierarchy fields: Command/Corps/Division/Brigade/Battalion/Company/Platoon/Section.
- Confirm updates context label and filters all lists/tables (prototype).
- Cancel restores prior selection.

B) REPORTS MODULE — PRODUCTION-READY
B1. Reports list page (table)
- Filters: All / Situation Reports / Mission Reports / System. Date range. Severity. Status.
- Search field for reports.
- Row click opens Report detail panel (right).
- Inline links in table cells open linked Threat or Mission panels.
- Export action (CSV/PDF prototype).

B2. Situation Report detail panel (right)
- Shows Intel Object fields + media viewer (image/video/audio modal).
- Correlation status:
  - Awaiting AI Correlation
  - Linked to Threat
  - Closed/Lost
- Sentinel section (when available): linked_threat_id, classification, confidence_score, severity_score, lifecycle_state.
- Actions:
  - Open linked Threat
  - Create Mission (opens Mission Builder prefilled)
  - Focus on Map
  - Acknowledge report (logs audit)
- Edge cases:
  - Offline/partial media (show placeholders)
  - Unlinked intel (show “Try manual link” selector to choose nearby threat; updates status)

B3. Mission Report / AAR detail panel (right)
- Sections: Engagement summary, timeline, utilization, metrics, predicted vs actual, learning signals.
- Actions:
  - Open linked Mission
  - Open linked Threat
  - Open Timeline replay at mission window (opens timeline panel at time range)
  - Finalize / Archive (role-gated prototype)

C) INTEL + THREAT — SENTINEL AI INTERACTIONS
C1. Intel detail panel (right)
- Shows raw Intel Object fields (source_type RADAR/Situation Report, kinematics, confidence).
- Shows correlation_status and linked_threat_id if linked.
- “View correlation trace” jumps to Threat Tech tab (opens Threat panel).
- “Link to existing threat” (manual link selector).
- “Close intel” action (non-destructive; audit event).

C2. Threat detail panel (right) — must match Mission detail template
Tabs: General / Tech / Connections.
General:
- threat_id, classification, confidence_score (0–1), severity_score, lifecycle_state
- last known position/heading/speed
- uncertainty/covariance summary (text)
- state history timeline (clickable events)
Tech:
- Sentinel pipeline trace (expandable stages):
  Ingestion → Normalization → Association → State Estimation → Classification → Confidence → Severity
- Association explanation:
  show association score A(i,t) + top contributors
- Trajectory forecast summary (text)
Connections:
- associated intel list (click opens Intel)
- linked missions list (click opens Mission)
- notifications/events list
- audit table (expandable event rows)

Threat lifecycle interactions:
- Merge/split (prototype-only): “Flag possible merge” action that logs an audit note.
- Mark as closed: “Close threat” action (role-gated) → lifecycle_state CLOSED.

D) STRIKE AI — MISSION SUGGESTION + PLANNING + DISPATCH
D1. Strike AI suggestion surfaces
Wherever suggestions appear (Threat panel, Notifications, Mission builder prefill):
- Show:
  - Trigger score + threshold status (eligible vs requires review)
  - Recommended asset(s) + feasibility checks summary
  - expected_neutralization_probability (P_neutralize)
  - response time estimate
  - collateral risk (text)
  - rationale_summary
  - abortable_until
- Interactions:
  - Modify in Builder
  - Submit for approval / Dispatch (role-gated)
  - Hold (adds audit event)
  - Abort (if within abortable_until; disabled otherwise)

E) MISSION BUILDER — PRODUCTION-READY INTERACTIONS (MOST IMPORTANT)
E1. Builder stepper (interaction gating)
Steps: Threat → Assets → Constraints → Rules → Review.
- Next disabled until current step required fields complete.
- Previous completed steps clickable.
- Auto-save draft indicator (prototype).
- Unsaved changes warning on close.

E2. Threat selection
- Choose from active threats list with sorting by severity/recency.
- “Preview on map” action per threat.
- “Use Strike recommendation” toggle if available.

E3. Assignee selection
- Searchable dropdown with richer personnel info (name, role, unit, availability, last active).
- If unavailable, show warning and allow continue with justification note.

E4. Asset selection
- Primary asset required; secondary optional.
- Show readiness, range/alt band, supported freq.
- “View asset detail” opens Asset panel (closes builder) with “Back to builder” return state.

E5. Constraints editing
- “Edit envelope on map” toggles a map edit mode (prototype): draw/update geofence/corridor.
- Validation runs on demand and on submit:
  - Spatial conflicts
  - Frequency conflicts
  - Lobe intersection
  - Coverage validation
- Conflicts list:
  - Each conflict has “Locate on map” and “Suggested fix”
  - “Apply fix” for simple changes (shift time, change block) (prototype)

E6. CTA state management (strict)
Footer actions:
- Save Draft (always enabled)
- Validate (enabled after minimum fields)
- Primary CTA:
  - Next (steps 1–4)
  - Submit for Approval (Review step) — enabled only if validation PASS
  - After submit: Submitted (disabled)
If validation fails:
- Primary CTA becomes “Resolve Conflicts” (opens Validation tab)
No “submit with conflicts” unless you explicitly allow; default is PASS-only.

E7. Review step richness
- Summary sections collapsible.
- Show Strike AI “Expected success” (P_neutralize) + rationale.
- Confirm checkbox: “Reviewed and ready for approval”.

F) MISSION DETAIL PANEL — PRODUCTION-READY
General:
- Mission identity, linked_threat_id, assignee, state
- Strike AI section: expected_neutralization_probability, rationale_summary, abortable_until
- 4D snapshot (time window, altitude, freq, envelope type)
- Mission state timeline (clickable, jump to audit event)
Tech:
- Constraints breakdown + feasibility checks pass/fail
- Validation results list (locate on map)
Connections:
- linked Threat + linked Intel list
- assigned assets list
- audit log table (expandable rows)
Actions:
- Open Mission Report (AAR)
- Abort (role-gated + time-gated)
- Duplicate mission (creates draft builder prefilled)
- Focus on map

G) ASSET CATALOGUE — PRODUCT-READY INTERACTIONS
Catalogue list:
- Search, filters, table sorting, pagination (prototype)
Asset detail:
- Recent mission usage table (last 10) row click opens mission
- Show on map
- Create mission with asset (prefill builder)

H) SETTINGS — PRODUCTION-READY (USER SETTINGS ONLY)
- Notifications preferences
- Summary notifications
- Quiet hours
- Privacy
No access control/RBAC here (directory separate).

I) DASHBOARD — RICH INTERACTIONS (NO RESTYLE)
- KPI cards clickable → drill into filtered view (e.g., click “Coverage gaps” opens Notifications filtered).
- Operational Tempo chart click → opens Timeline at that time range.
- Asset Utilization table row click → opens Asset detail.
- Top recurring notification types row click → opens Notifications filtered to that type.

ROLE-GATED INTERACTIONS (PROTOTYPE)
Simulate RBAC via simple role states:
- Command Planner: can create/modify/submit
- Command Authority: can approve/reject/abort/finalize AAR
- Viewer: read-only
Role affects button enabled/disabled states and shows tooltip “Requires Command Authority”.

PRODUCTION EDGE CASES (MUST INCLUDE STATES)
- Loading skeletons for tables/panels
- Empty states for filters with “Clear filters”
- Error banners for failed validate/dispatch (prototype)
- Offline/latency indicators for live telemetry (small)
- Confirmation dialogs for destructive actions (Abort, Close threat, Archive AAR)
- Toasts for success actions (Saved, Acknowledged, Dispatched)

MINIMUM END-TO-END CLICK PATHS (MUST WORK)
1) Situation Report → Intel detail → linked Threat → Create mission → Validate → Submit → Mission detail → Open Mission report.
2) Notification → opens correct detail and focuses map → Ack updates state.
3) Timeline conflict → conflict detail → open mission → locate on map.
4) Dashboard drilldown → opens filtered notifications/timeline.

OUTPUT
Apply all interactions above to the existing Control Center prototype without changing its UI styling. Wire all click targets, state changes, and panel exclusivity so it feels production-ready and richly interactive.
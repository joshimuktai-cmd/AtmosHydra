FIGMA MAKE MASTER PROMPT — EDGE ATMOS CONTROL CENTER (WEB) — AUDIT + POLISH TO WORLD-CLASS (KEEP SAME UI STYLE)
Use LIGHT THEME and use ONLY my pasted/copied UI library elements. DO NOT introduce new visual styles. Your job is to audit the existing prototype end-to-end, identify inconsistencies/bugs, and make it feel production-ready with rich interactions. Fix UX, wiring, spacing, and missing capability surfaces from the Atmos Phase-1 + Sentinel/Strike context.

ABSOLUTE RULES
1) Use library components ONLY (tables, badges, chips, cards, drawers). No custom-built lookalikes.
2) Fix scroll: Dashboard, Mission Detail, Catalogue, Reports must scroll naturally (no scroll lock, no nested scroll traps).
3) Panel rule: ALL feature panels open on the RIGHT, and ONLY ONE can be open at a time. Opening a new panel closes the previous (Timeline/Layers/Notifications/Missions list/Assets list/Mission detail/Threat detail/Intel detail/Report detail).
4) One product sidebar only (no duplicates). Sidebar is the only persistent nav.
5) Keep notifications in the bottom toolbar (not in top bar).
6) Keep the Map structure: full-bleed map canvas, left altitude widget, right time/place widget, floating bottom toolbar.

STEP 1 — GLOBAL VISUAL CONSISTENCY PASS (NO RESTYLE, ONLY CONSISTENCY)
- Unify spacing rhythm across all pages: consistent page padding, card padding, section gaps.
- Ensure ALL cards in a grid share the same surface treatment (either all bordered or all borderless per library pattern; do not mix).
- Fix typography mismatches by reapplying library text styles everywhere (titles, labels, table text, pills).
- Fix badges/chips: replace any non-library badge with the library badge instance; ensure baseline alignment inside table cells.

STEP 2 — TABLES & DATA DENSITY (CRITICAL)
Replace every table that isn’t the copied artboard/library table with the exact library Table component:
- Missions list table
- Audit events table
- Recent Mission Usage (asset detail, last 10)
- Reports list table
- Any dashboard tables
Ensure:
- header style, row height, padding, hover states are library-exact
- no text collisions (e.g., freq and range must not concatenate)
- table can scroll vertically inside a bounded container with sticky header when needed

STEP 3 — MAP MODULE: WIRE EVERY CONTROL + CLEAN TOP BAR
Top bar:
- Hamburger (toggles the single sidebar only)
- Search input with dropdown (grouped results: Jurisdictions, Missions, Threats, Assets, Reports, Intel)
- Jurisdiction selector flow (grid fields + Confirm updates scope)
Remove any extra icons after jurisdiction.

Map overlays + click:
- Clicking Intel marker opens Intel detail (right panel)
- Clicking Threat opens Threat detail (right panel)
- Clicking Mission envelope opens Mission detail (right panel)
- Clicking Asset opens Asset detail (right panel)
Each panel has “Focus on Map”.

Bottom floating toolbar (wired):
- Camera controls popover (pan/tilt/rotate/zoom/reset)
- Layers panel (right) with toggles and altitude band quick filter
- Timeline panel (right) with:
  - scrubber, playback, event markers
  - conflict strip (red/orange/yellow segments) with conflict detail
- Missions list panel (right)
- Assets list panel (right)
- Notifications panel (right) — simplified list item design:
  - NO left bars, NO tick UI, max 2 chips per item (category + severity), New dot + “Ack” action
Panel exclusivity must be enforced everywhere.

STEP 4 — THREAT PANEL MUST MATCH MISSION DETAIL TEMPLATE
Threat detail must use the same template as Mission detail:
- Header + tabs: General | Tech | Connections
- Single-column vertical key/value rows (NO 3-up grids)
Include Sentinel AI fields/sections (content only):
General:
- classification, confidence_score (0–1), severity_score
- lifecycle_state (DETECTED/TRACKED/CLASSIFIED/HIGH_CONFIDENCE_THREAT/LOST/CLOSED)
- linked intel list + linked missions
Tech:
- Sentinel pipeline trace (expandable): Ingestion → Normalization → Association → State Estimation → Classification → Confidence → Severity
- show association summary (A(i,t) score + top contributors)
- trajectory forecast summary + uncertainty/covariance text
Connections:
- associated intel ids (click opens Intel)
- audit events table (library table)

STEP 5 — REPORTS MODULE (NEW SIDEBAR ENTRY) + RIGHT DETAIL PANELS
Add sidebar module “Reports”.
Reports list is a library table with filters:
- All / Situation Reports / Mission Reports / System
Row click opens right detail panel:
A) Situation Report (Intel Object):
- intel_id, source_type, timestamp, location, observer confidence, media, correlation_status, linked_threat_id
- actions: Open linked Threat, Create Mission, Focus on Map
B) Mission Report (AAR):
- predicted vs actual (P_neutralize vs outcome), timeline summary, utilization, finalize/archive (role gated)
- action: Open Timeline replay at mission window

STEP 6 — MISSIONS: MAKE BUILDER + DETAIL PRODUCTION-READY
Mission Builder (right panel) — improve UX without restyle:
- Stepper is clear and not cramped: Threat → Assets → Constraints → Rules → Review
- Assignee is searchable dropdown with rich info (name, role, unit, availability)
- Validate shows actionable issues:
  - list with severity, “Locate on map”, “Suggested fix”, optional “Apply fix” for simple changes
CTA state management:
- Save Draft always enabled
- Validate enabled once minimum fields exist
- Submit for Approval enabled ONLY when validation passes
- After submit, fields lock; show “Duplicate” action

Mission detail (right panel):
- Vertical mission state timeline as a scroll section (not sticky)
- “Open Mission Report” for Completed missions → dedicated report page/panel
- Embedded audit table (library) with filters
- Strike AI section (content):
  - expected_neutralization_probability, rationale_summary, abortable_until, Strike state mapping (PLANNED/QUEUED/DISPATCHED/ACTIVE/ABORTED/COMPLETED)

STEP 7 — DASHBOARD POLISH + INTERACTIONS (RICH, NO EMPTY SPACE)
- Use the provided summary card component for KPI strip exactly (same width, font sizes, info icon position, trend badge position; fix “too thick” cards).
- Fix graph card padding (16px left/right) and make charts fill the card height (remove huge whitespace).
- Ensure all dashboard cards share consistent borders/surfaces.
- Add drilldowns:
  - KPI click → filtered missions/notifications
  - tempo chart click → opens Timeline at that time range
  - table row click → opens asset/mission detail

STEP 8 — PRODUCTION COMPLETENESS (STATES + FEEDBACK)
Add the missing “product-ready” states everywhere:
- Loading skeletons for tables/panels
- Empty states with “Clear filters”
- Error states with retry
- Toasts for: Saved, Validated, Submitted, Acked, Linked, Archived
- Confirm dialogs for destructive actions (Abort, Close Threat, Archive)
- Keyboard support: Esc closes active panel; Cmd/Ctrl+K opens search

ACCEPTANCE CHECKLIST (MUST PASS)
- No duplicated sidebar
- No scroll-lock on Dashboard/Mission detail/Catalogue/Reports
- All tables are library-exact
- All badges/chips are library-exact
- Only one right panel open at a time
- Notifications simplified (no ticks, no left bars, max 2 chips)
- Map toolbar fully wired (timeline/layers/missions/assets/notifications)
- Threat panel matches Mission panel template
- Reports module exists and is wired (list → detail)
- Mission builder is not cramped; assignee is rich search dropdown; submit is state-managed
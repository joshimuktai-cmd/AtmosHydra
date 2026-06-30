FIGMA MAKE PROMPT — ATMOS CONTROL CENTER (WEB) — MAKE MAP FEEL LIVE: DYNAMIC THREATS + CLEARER PATHS + VISIBLE ICONS
This is a modification to the current design. Keep existing UI style and use ONLY the existing library components already in the file. Do NOT redesign the overall layout. Improve the LIVE MAP EXPERIENCE through interactions, states, and map-object visibility.

GOAL
The map must feel interactive and real-time:
- Threats/Intel tracks appear, update, and disappear (Lost/Closed) with clear state cues.
- Trajectories/paths are more readable and emphasized.
- Map icons are clearly visible at all zoom levels and on the terrain.
- Clicking any object opens the correct right-side detail (Intel/Threat/Mission) and focuses the map.

1) REALTIME MAP BEHAVIOR (SIMULATED IN PROTOTYPE)
Add prototype controls (small, non-intrusive, can sit inside existing map debug area or in the right panel header) to simulate live events:
- “Simulate Intel burst” (adds 3–5 intel markers in viewport)
- “Simulate Threat appear” (creates a new Threat track with path)
- “Simulate Threat update” (moves threat position + updates heading/speed)
- “Simulate Threat lost” (sets lifecycle_state to LOST and fades track)
- “Simulate Threat closed” (removes from active layer, moves to history)
- “Simulate Mission activation” (shows mission envelope + EM sector)
These controls are for prototype only to demonstrate dynamics.

2) THREAT STATE VISUALIZATION ON MAP (DYNAMIC)
Threat lifecycle on map must be obvious:
- DETECTED: appears with short pulse once, then stabilizes.
- TRACKED: continuous track line visible + current position marker.
- CLASSIFIED / HIGH_CONFIDENCE_THREAT: stronger emphasis than tracked (same style, higher prominence).
- LOST: track becomes dashed/faded and shows “last known” marker; after X seconds in demo, it can auto-hide from active view.
- CLOSED: removed from active layer; accessible via timeline/replay or filtered history.

Add a “Show Lost/Closed” toggle in Layers panel (prototype) so users can choose clutter level.

3) PATH / TRAJECTORY EMPHASIS (MAKE IT READABLE)
Improve path visibility without changing overall style:
- Each Threat must show:
  A) “History trail” (last N seconds/minutes)
  B) “Prediction segment” (short forward projection)
- Add directionality:
  - small arrowheads or a heading indicator along the line (library icon allowed)
- Highlight selected threat’s path:
  - When user clicks a threat, make its path thicker/brighter than others and dim other tracks slightly.
- Ensure paths remain readable over terrain:
  - Add subtle outline/stroke or contrast treatment consistent with existing tokens (do not invent colors; use existing semantic colors).

4) ICON VISIBILITY (CRITICAL FIX)
Current icons are not visible. Fix via size + contrast + zoom rules:
- Create 3 map marker variants using existing icon primitives:
  - Intel marker (small, source-type indicator)
  - Threat marker (stronger, track-centric)
  - Mission marker/envelope anchor (for mission start/asset)
- Apply zoom scaling rules (prototype):
  - At far zoom: show only Threat markers (cluster intel)
  - Mid zoom: show Threat + Mission envelopes
  - Close zoom: show Intel markers and asset markers
- Add clustering for Intel objects:
  - If >X intel markers in viewport, show a cluster bubble with count; clicking zooms in or expands list.

5) MAP HOVER + CLICK INTERACTIONS
Hover tooltip (small):
- Intel: intel_id, source_type, confidence
- Threat: threat_id, classification, confidence_score, severity_score, lifecycle_state
- Mission: mission_id, state, time window
Click behavior:
- Intel click → opens Intel detail view (right panel) and highlights marker
- Threat click → opens Threat detail (Sentinel panel) and highlights track + shows forecast
- Mission click → opens Mission detail (Strike panel) and highlights envelope
Add “Focus on map” action in each panel to re-center.

6) MAP LAYER TOGGLES (FOR CLARITY)
In Layers panel ensure toggles exist and are wired (prototype):
- Intel Objects
- Threat Objects
- Missions
- Coverage / EM sectors
- Paths (On/Off)
- Forecast segment (On/Off)
- Lost/Closed (On/Off)

7) MICRO-INTERACTIONS (MAKE IT FEEL LIVE, NOT FLASHY)
- New threat: one-time subtle pulse (no aggressive flashing)
- Threat update: smooth positional interpolation (no teleport)
- Lost: fade + dashed trail transition
- Closed: fades out then removed from active layer
- Selected: highlight + map camera ease to center

8) DEMO SCENARIO DATA (USE)
Use Jalandhar sector context with sample IDs:
- Intel: INT_001..INT_010 from RADAR and SITUATION_REPORT
- Threats: T_2319, T_104 (Commercial Recon Drone), with confidence changes
- Missions: M_1001, M_884 with envelopes and EM sector visual

DELIVERABLE
Modify the current map so it clearly demonstrates:
- live/dynamic arrival and disappearance of threats
- more readable, emphasized trajectories (history + prediction)
- icons that remain visible across zoom levels (with clustering for intel)
- correct hover/click interactions opening the right-side details and focusing the map.
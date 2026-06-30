/**
 * MapViewPage — Complete Map Module for Atmos Hydra AOS Phase 1.
 *
 * Layout:
 *  0. Product sidebar provided by AppLayout — hamburger toggles via SidebarContext
 *  1. Top bar: hamburger (left) + search / jurisdiction / notifications pill (right cluster)
 *  2. Full-bleed satellite map canvas (Jalandhar theatre)
 *  3. Right floating time/place pill (Live / Replay)
 *  4. Floating bottom toolbar — ALL icons open right-side panels:
 *     A) Camera/View controls popover (only exception — small tool popover)
 *     B) Layers → right panel
 *     C) Timeline → right-anchored bottom sheet
 *     D) Assets → right panel
 *     E) Missions → right panel
 *     F) Notifications → right panel (with unread badge)
 *     G) Simulation → inline takeover (SimulatorPage component)
 *  5. Altitude Band widget — top-left of map (5 airspace layers)
 *  6. Map overlays (SITREP, threats, mission envelopes, EM lobes)
 *  7. Clickable objects → detail drawers (close active panel)
 *
 *  PANEL RULE: Only ONE panel/sheet/drawer open at a time (mutually exclusive).
 *  Opening any panel automatically closes any other open panel.
 *
 * Simulation accessed via bottom floating toolbar Radar icon (inline takeover, not a route).
 * Notifications accessed via bottom floating toolbar Bell icon.
 *
 * All styling: CSS variables from theme.css. Typography: Figtree only. 4px grid.
 */

import React, { useState, useCallback, useEffect, useRef } from "react";
import { useNavigate, useSearchParams, useLocation } from "react-router";
import { confidenceBand } from "../../data/confidence";
import {
  Search,
  Hand, ArrowUpFromLine, ArrowDownFromLine,
  RotateCcw, RotateCw, ZoomIn, ZoomOut, Maximize,
  Layers, Clock, Target, Shield, X,
  ChevronRight, ChevronLeft, ChevronUp, ChevronDown, SquareArrowUp, SquareArrowDown,
  AlertTriangle, MapPin, Radar,
  Radio, Move, SunMoon,
  Info, Sparkles, BrainCircuit, CheckCircle2, XCircle, ArrowRight, Zap,
  LayoutDashboard, Crosshair, Activity, Compass, Box, Focus, Shrink,
  Eye, Plane, Play, Bell, PlaneTakeoff, ClipboardList, Users,
} from "lucide-react";
import markerPin04Paths from "../../../imports/svg-2kbandql7q";
import { useDrawer } from "../drawers/DrawerContext";
import { useSidebar } from "../layout/SidebarContext";
import { StatusBadge, statusToColor, severityToColor, priorityToColor } from "../shared/StatusBadge";
import { EdgeSelect } from "../shared/EdgeSelect";
import { TimelineView } from "../timeline/TimelineView";
import { MapTimeline } from "../timeline/MapTimeline";
import {
  DroneMarkerTopDown, CounterDroneMarkerTopDown,
} from "../map-markers";
import {
  missions, assets, aiSuggestions, threats, allIntelObjects,
  observations, traces,
  formatTimeOnly,
  type Mission, type Asset, type AISuggestion, type Threat as ThreatData,
  type Observation, type Trace,
} from "../../data/mock-data";

const satelliteImg = "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/10/375/690";

/** Curated/clean demo map: custom basemap + exactly 1 friendly + 1 foe drone,
 *  3 C-UAS, 2 sensors, 1 SITREP (no dynamic threats / VP / VA / GCS / enemy). */
const CURATED = true;

/** Green jungle/mountain basemap — live ArcGIS World Imagery export over the
 *  Western Ghats (Munnar tea hills: dense forest, ridges, reservoirs). Swap the
 *  bbox for a different region, or drop a local file at public/map-bg.jpg and
 *  point this at "/map-bg.jpg". */
const curatedBasemap =
  "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export" +
  "?bbox=76.95,9.98,77.45,10.23&bboxSR=4326&imageSR=4326&size=2048,1024&format=jpg&f=image";
import svgPaths from "../../../imports/svg-owbntykd8r";
// SimulatorPage removed — scenario playback now in Settings > Simulation
// LiveCommandConsole removed — Action Panel is the sole map widget
import { DecisionBoard, getEntityCounts } from "../map/DecisionBoard";
import { getPendingDecisionCount } from "../map/decision-board-data";
import { ENTITY_COLOR } from "../map/DecisionBoardCard";
import { MapCouplingOverlay } from "../map/MapCouplingOverlay";
import { useFocusMode } from "../map/useFocusMode";
import { useDynamicThreats, type DynamicThreat, type DynamicIntel, type TrailPoint } from "../map/useDynamicThreats";
import { EdgeAtmosLayers, labelNum } from "../map/EdgeAtmosLayers";
import { NatoFriendIcon, NatoHostileIcon } from "../map/MapGlyphs";
import { startLifecycle, subscribeLifecycle } from "../../data/lifecycle";
import { cuasInventory, tracks, sensors, vulnerablePoints, vulnerableAreas } from "../../data/edge-atmos-pilot";
import { getEnemyVps, getEnemyVas } from "../../data/enemy-elements";
import { SearchSelect } from "../shared/SearchSelect";
import { DetailDrawer, DetailHeader, DetailBody, DetailSection, DetailFooter, KV } from "../shared/DetailDrawer";
import { ThreatDetail, makeThreatRow, statusFamily } from "./PilotReportsPage";
import { getDirectives } from "../../data/engagement";
import { AlertsSidePanel } from "../map/AlertsSidePanel";
import { MapSpecDetailPanel, type MapDetailSelection } from "../map/MapSpecDetailPanel";
import { CuasInstanceDetailPanel } from "../inventory/InventoryDetailPanel";
import { cuasInstanceById } from "./InventoryPage";
import { MapChrome, LEGEND_CATS, LGlyph, type Glyph } from "../map/MapChrome";
const MapScene3D = React.lazy(() => import("../map/MapScene3D"));
import { ScenarioPanel } from "../map/ScenarioPanel";
import { useScenario } from "../map/ScenarioContext";
// AlertCommandCentre is reached via the floating widget's "View all" + the
// toolbar's atmos:open-alert-centre event — no direct import needed here.
import { CuasRecommendationDialog } from "../operator/CuasRecommendationDialog";
import { EngagementDirectivePanel } from "../operator/EngagementDirectivePanel";
import { useOperator } from "../operator/OperatorContext";

const FG = "'Figtree', sans-serif";

/** Concise place name for the jurisdiction widget — e.g. "XI Corps (Jalandhar)" → "Jalandhar". */
function jurPlace(corps?: string): string {
  if (!corps) return "";
  const m = corps.match(/\(([^)]+)\)/);
  return m ? m[1] : corps;
}

/* ===================================================================
   MAP LAYER TOGGLES
   =================================================================== */
/**
 * Atmos Web spec §10.1 — the Map's single combined layer model.
 * Every layer toggle is a `pilotFilters` key (the same keys that
 * `EdgeAtmosLayers` accepts as props), so presets and the toggle UI
 * drive the exact same state.
 */
type PilotFilterKey = string;
type PilotFilters = Record<string, boolean>;

// Affiliation / category swatch colours for the layer thumbnails.
const LC_FRIEND = "#10B981", LC_FOE = "#DC2626", LC_SENSOR = "#0EA5E9",
  LC_CUAS = "#BF00FF", LC_JURIS = "#F59E0B", LC_SITREP = "#06B6D4",
  LC_NEUTRAL = "#64748B", LC_AIR = "#6172F3";

/** Combined Layers + Legend model — grouped into the spec's sections, each
 *  rendered as one card with a section-level master toggle. Every row carries a
 *  thumbnail (= legend symbol) and a visibility toggle. */
const LAYER_SECTIONS: { title: string; items: { id: string; label: string; glyph: Glyph; color: string }[] }[] = [
  { title: "Geographical", items: [
    { id: "geo_jurisdiction", label: "Jurisdictions",        glyph: "dashBox", color: LC_JURIS },
    { id: "geo_vavp_friend",  label: "VA / VP · Friend",     glyph: "dia",     color: LC_FRIEND },
    { id: "geo_vavp_foe",     label: "VA / VP · Foe",        glyph: "diaDash", color: LC_FOE },
    { id: "geo_ib",           label: "International Border",  glyph: "dash",    color: LC_NEUTRAL },
    { id: "geo_airspace",     label: "Airspace Layers",      glyph: "circDash", color: LC_AIR },
  ]},
  { title: "Sensors", items: [
    { id: "sen_radar_friend", label: "Radar · Friend",  glyph: "sq",       color: LC_SENSOR },
    { id: "sen_radar_foe",    label: "Radar · Foe",     glyph: "sq",       color: LC_FOE },
    { id: "sen_eoir_friend",  label: "EO/IR · Friend",  glyph: "sq",       color: LC_SENSOR },
    { id: "sen_eoir_foe",     label: "EO/IR · Foe",     glyph: "sq",       color: LC_FOE },
    { id: "sen_rf_friend",    label: "RF · Friend",     glyph: "sq",       color: LC_SENSOR },
    { id: "sen_rf_foe",       label: "RF · Foe",        glyph: "sq",       color: LC_FOE },
    { id: "sen_coverage",     label: "Sensor Coverage", glyph: "circDash", color: LC_SENSOR },
    { id: "sen_sitreps",      label: "SITREPs",         glyph: "dot",      color: LC_SITREP },
  ]},
  { title: "C-UAS", items: [
    { id: "cuas_hh_friend", label: "Handheld · Friend",         glyph: "ring",   color: LC_CUAS },
    { id: "cuas_hh_foe",    label: "Handheld · Foe",            glyph: "ring",   color: LC_FOE },
    { id: "cuas_vm_friend", label: "Vehicle Mounted · Friend",  glyph: "ring",   color: LC_CUAS },
    { id: "cuas_vm_foe",    label: "Vehicle Mounted · Foe",     glyph: "ring",   color: LC_FOE },
    { id: "cuas_fx_friend", label: "Fixed · Friend",            glyph: "ring",   color: LC_CUAS },
    { id: "cuas_fx_foe",    label: "Fixed · Foe",               glyph: "ring",   color: LC_FOE },
    { id: "cuas_em",        label: "CUAS EM Field",             glyph: "sector", color: LC_CUAS },
  ]},
  { title: "UAS", items: [
    { id: "uas_mr_friend", label: "Multi Rotor · Friend",  glyph: "tri",  color: LC_FRIEND },
    { id: "uas_mr_foe",    label: "Multi Rotor · Foe",     glyph: "tri",  color: LC_FOE },
    { id: "uas_fw_friend", label: "Fixed Wing · Friend",   glyph: "tri",  color: LC_FRIEND },
    { id: "uas_fw_foe",    label: "Fixed Wing · Foe",      glyph: "tri",  color: LC_FOE },
    { id: "uas_tracks",    label: "UAS Tracks",            glyph: "dash", color: LC_FRIEND },
    { id: "uas_gcs",       label: "UAS GCS Link",          glyph: "gcs",  color: LC_FRIEND },
    { id: "uas_sat",       label: "UAS Satellite Link",    glyph: "dot",  color: LC_FRIEND },
    { id: "uas_taskvol",   label: "Flight path",           glyph: "area", color: "#2ED3B7" },
  ]},
];

const ALL_LAYER_IDS = LAYER_SECTIONS.flatMap((s) => s.items.map((i) => i.id));
const ALL_ON: PilotFilters = Object.fromEntries(ALL_LAYER_IDS.map((id) => [id, true]));
/** Build a full filter record from a sparse 1/0 map (missing → off). */
const mkPreset = (on: Record<string, number>): PilotFilters =>
  Object.fromEntries(ALL_LAYER_IDS.map((id) => [id, !!on[id]]));

// Presets — the Yes/No matrix from the spec table.
const LAYER_PRESETS: { label: string; description: string; filters: PilotFilters }[] = [
  { label: "Full RASP", description: "Every layer enabled", filters: { ...ALL_ON } },
  { label: "Friend View", description: "Friendly forces + neutral references", filters: mkPreset({
    geo_jurisdiction: 1, geo_vavp_friend: 1, geo_ib: 1,
    sen_radar_friend: 1, sen_eoir_friend: 1, sen_rf_friend: 1, sen_coverage: 1, sen_sitreps: 1,
    cuas_hh_friend: 1, cuas_vm_friend: 1, cuas_fx_friend: 1, cuas_em: 1,
    uas_mr_friend: 1, uas_fw_friend: 1, uas_tracks: 1, uas_gcs: 1, uas_sat: 1,
  }) },
  { label: "Foe View", description: "Hostile / intel-derived picture", filters: mkPreset({
    geo_jurisdiction: 1, geo_vavp_foe: 1, geo_ib: 1,
    sen_radar_foe: 1, sen_eoir_foe: 1, sen_rf_foe: 1, sen_coverage: 1, sen_sitreps: 1,
    cuas_hh_foe: 1, cuas_vm_foe: 1, cuas_fx_foe: 1, cuas_em: 1,
    uas_mr_friend: 1, uas_fw_friend: 1, uas_tracks: 1, uas_gcs: 1, uas_sat: 1,
  }) },
  { label: "Threat View", description: "Active threats + defensive layer", filters: mkPreset({
    geo_jurisdiction: 1, geo_vavp_friend: 1, geo_ib: 1,
    sen_radar_friend: 1, sen_eoir_friend: 1, sen_rf_friend: 1, sen_coverage: 1, sen_sitreps: 1,
    cuas_hh_friend: 1, cuas_vm_friend: 1, cuas_fx_friend: 1, cuas_em: 1,
    uas_mr_foe: 1, uas_fw_foe: 1, uas_tracks: 1, uas_gcs: 1, uas_sat: 1,
  }) },
];

/** Bridge the granular panel toggles down to the coarse keys EdgeAtmosLayers
 *  understands, so the map still responds (aggregate per affiliation/type). */
function deriveMapFilters(v: PilotFilters) {
  return {
    showFriendly: !!(v.uas_mr_friend || v.uas_fw_friend || v.uas_tracks),
    showFoe:      !!(v.uas_mr_foe || v.uas_fw_foe),
    showUnknown:  true,
    showVP:       !!v.geo_vavp_friend, showVA: !!v.geo_vavp_friend,
    showEnemyVp:  !!v.geo_vavp_foe,    showEnemyVa: !!v.geo_vavp_foe,
    showCuas:     !!(v.cuas_hh_friend || v.cuas_vm_friend || v.cuas_fx_friend || v.cuas_em),
    showEnemyCuas: !!(v.cuas_hh_foe || v.cuas_vm_foe || v.cuas_fx_foe),
    showSensors:  !!(v.sen_radar_friend || v.sen_eoir_friend || v.sen_rf_friend || v.sen_coverage),
    showSitreps:  !!v.sen_sitreps,
    showBorders:  !!(v.geo_ib || v.geo_jurisdiction),
    showLabels:   false,
  };
}

/* ===================================================================
   NOTIFICATION FILTER CHIPS
   =================================================================== */

/* ===================================================================
   ASSET FILTER CHIPS
   =================================================================== */
// MISSION_FILTER_CHIPS removed — Missions are no longer surfaced from the Map.

/* ===================================================================
   TYPES
   =================================================================== */
/**
 * Unified panel type — only ONE panel can be open at a time (mutually exclusive).
 * Layers renders as a right-side drawer. Timeline renders as a right-anchored bottom sheet.
 * All others render as right-side drawers (356px).
 */
type ActivePanelType = null | "timeline" | "legend" | "decision-board" | "threat-eval" | "directives" | "assets" | "enemy" | "tasks-me" | "tasks-team";
type CameraTool = "pan" | "panLeft" | "panRight" | "tiltUp" | "tiltDown" | "rotateLeft" | "rotateRight" | "elevUp" | "elevDown" | "zoomIn" | "zoomOut" | "reset" | "northUp" | "toggle2d3d" | "recenterTheatre" | "focusSelection" | "fitActiveThreats";

/* ===================================================================
   MAIN COMPONENT
   =================================================================== */
export function MapViewPage() {
  const navigate = useNavigate();
  const location = useLocation();
  // Alerts moved to AppLayout > GlobalAlertsHost (global floating bell).
  const [specSelection, setSpecSelection] = useState<MapDetailSelection | null>(null);
  // Friendly C-UAS clicks open the SAME instance panel as the Inventory page.
  const [cuasInstanceId, setCuasInstanceId] = useState<string | null>(null);

  // Kick off the natural threat lifecycle exactly once.
  // Re-renders are forced via subscribeLifecycle so per-stage visuals refresh.
  useEffect(() => { startLifecycle(); }, []);
  const [, forceLifecycle] = useState(0);
  useEffect(() => subscribeLifecycle(() => forceLifecycle((v) => v + 1)), []);
  // SITREP highlight is set when navigating from /reports → Open on Map
  const [highlightedSitrepId, setHighlightedSitrepId] = useState<string | null>(
    () => (location.state as any)?.sitrepId ?? null
  );
  React.useEffect(() => {
    const sid = (location.state as any)?.sitrepId;
    if (sid) setHighlightedSitrepId(sid);
    // Open-on-map from the alerts widget → select the threat so the
    // contextual highlights (recommended C-UAS, at-risk VP/VA, sensor
    // contributors) light up immediately.
    const threatId = (location.state as any)?.selectedThreatId;
    if (threatId) setSpecSelection({ kind: "threat", id: threatId });
  }, [location.state]);
  const [searchParams, setSearchParams] = useSearchParams();
  const { openDrawer } = useDrawer();
  const { toggleCollapsed: toggleSidebar } = useSidebar();

  /* ---- Simulation mode ---- */
  // simulationMode removed — scenario playback now in SimulatorPanel via activePanel

  /* ---- State ---- */
  const [timeMode, setTimeMode] = useState<"Live" | "Replay">("Live");

  // Unified panel — only ONE open at a time (mutually exclusive)
  const [activePanel, setActivePanel] = useState<ActivePanelType>(null);
  const [showCameraPopover, setShowCameraPopover] = useState(false);
  const [activeCameraTool, setActiveCameraTool] = useState<CameraTool>("rotateLeft");
  const [showLayersPopover, setShowLayersPopover] = useState(false);
  const [showThemePopover, setShowThemePopover] = useState(false);
  const [mapTheme, setMapTheme] = useState<string>("Ops Dark");

  // Operator role (Command vs CUAS field operator)
  const { identity: opIdentity } = useOperator();
  // Any command-level role (Duty Operator / Supervisor / Pilot Admin) sees
  // the Threat Evaluation panel. Only CUAS field operators see Directives.
  const isCommand = opIdentity.role !== "CUAS_OPERATOR";

  // Dispatch dialog (Command operator)
  const [dispatchForTrackId, setDispatchForTrackId] = useState<string | null>(null);

  // Pilot map filters (driven from a single toolbar popover)
  // showClassFilter removed — Layers popover now handles classification visibility.

  // Scenario mode
  const [showScenarioPanel, setShowScenarioPanel] = useState(false);
  const scenario = useScenario();
  // Granular layer visibility — keyed by the LAYER_SECTIONS row ids (all on).
  const [pilotFilters, setPilotFilters] = useState<PilotFilters>({ ...ALL_ON });
  const [mapView, setMapView] = useState<"2D" | "3D">("2D");

  // Layer toggles
  const [layerToggles, setLayerToggles] = useState<Record<string, boolean>>({
    radar: false, rf: false, intel: true, threats: true,
    missions: true, emLobes: true,
    paths: true, forecast: true, lostClosed: false, grid: false,
  });
  const [activePreset, setActivePreset] = useState<string | null>(null);

  // (Notifications removed from map — alerts surface via toasts + Focus Mode)

  // Missions panel
  // missionFilter removed — Missions are no longer surfaced from the Map.

  // (Timeline state is managed internally by TimelineView component)

  // Highlighted entity on map
  const [highlightedEntity, setHighlightedEntity] = useState<string | null>(null);
  const [enemyDetail, setEnemyDetail] = useState<{ kind: "uas" | "cuas"; id: string } | null>(null);

  // Focus Mode — threat lifecycle timeline (kept for map overlay rendering)
  const [focusedThreatId, setFocusedThreatId] = useState<string | null>(null);
  const focusModeData = useFocusMode(focusedThreatId);

  // (Threat toasts removed — consolidated into LiveCommandConsole Action Queue)

  // Hover tooltip
  const [hoveredMarker, setHoveredMarker] = useState<{ id: string; type: string; x: number; y: number; label: string; sublabel: string; status: string; statusColor: string } | null>(null);

  // Search + Jurisdiction
  const [showSearch, setShowSearch] = useState(false);
  // Tell the global floating alert widget to step aside while a map side sheet,
  // timeline, or the search palette is open, so it never overlaps them.
  useEffect(() => {
    window.dispatchEvent(new CustomEvent("atmos:map-panel", { detail: { open: activePanel != null || showSearch } }));
    return () => window.dispatchEvent(new CustomEvent("atmos:map-panel", { detail: { open: false } }));
  }, [activePanel, showSearch]);
  const [searchQuery, setSearchQuery] = useState("");
  const [showJurisdiction, setShowJurisdiction] = useState(false);
  const [jurisdictionData, setJurisdictionData] = useState({
    command: "Western Command",
    corps: "XI Corps (Jalandhar)",
    division: "15 Infantry Division",
    brigade: "55 Infantry Brigade",
    battalion: "1 SIKH",
    company: "Alpha Company",
    platoon: "7 Platoon",
    section: "No. 1 Section",
  });
  const [placeName, setPlaceName] = useState("Jalandhar");
  const [jurisdictionLabel, setJurisdictionLabel] = useState("");

  /* ---- URL search params: auto-highlight from notifications ---- */
  useEffect(() => {
    const highlightId = searchParams.get("highlight");
    const highlightType = searchParams.get("type");
    if (highlightId && highlightType) {
      setHighlightedEntity(highlightId);
      if (highlightType === "mission") openDrawer("mission-detail", highlightId);
      else if (highlightType === "threat") { setFocusedThreatId(highlightId); openDrawer("threat-detail", highlightId); }
      else if (highlightType === "asset") openDrawer("asset-detail", highlightId);
      // Clear search params after consuming them
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, openDrawer, setSearchParams]);

  /* ---- Callbacks ---- */
  /** Toggle any panel — enforces mutual exclusivity (one-open-at-a-time). */
  const togglePanel = useCallback((panel: ActivePanelType) => {
    setActivePanel((prev) => (prev === panel ? null : panel));
    setShowCameraPopover(false);
    setShowLayersPopover(false);
    setShowThemePopover(false);
  }, []);

  /** Toggle the layers popover (small drawer above bottom bar). */
  const toggleLayersPopover = useCallback(() => {
    setShowLayersPopover((prev) => !prev);
    setShowThemePopover(false);
    setActivePanel(null);
    setShowCameraPopover(false);
  }, []);

  /** Toggle the theme popover (small drawer above bottom bar). */
  const toggleThemePopover = useCallback(() => {
    setShowThemePopover((prev) => !prev);
    setShowLayersPopover(false);
    setActivePanel(null);
    setShowCameraPopover(false);
  }, []);

  const closePanel = useCallback(() => {
    setActivePanel(null);
  }, []);

  const toggleCameraPopover = useCallback(() => {
    setShowCameraPopover((prev) => !prev);
    setActivePanel(null);
    setShowLayersPopover(false);
    setShowThemePopover(false);
  }, []);

  // ESC key closes the active panel, camera popover, layers popover, or theme popover
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (focusedThreatId) { setFocusedThreatId(null); setActivePanel(null); }
        else if (showCameraPopover) setShowCameraPopover(false);
        else if (showLayersPopover) setShowLayersPopover(false);
        else if (showThemePopover) setShowThemePopover(false);
        else if (activePanel) setActivePanel(null);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [activePanel, showCameraPopover, showLayersPopover, showThemePopover, focusedThreatId]);

  const toggleLayerFlag = useCallback((id: string) => {
    setLayerToggles((prev) => ({ ...prev, [id]: !prev[id] }));
    setActivePreset(null);
  }, []);


  const handleObjectClick = useCallback((type: "threat" | "mission" | "asset" | "intel" | "observation" | "trace", id: string) => {
    setHighlightedEntity(id);
    setShowLayersPopover(false);
    setShowThemePopover(false);
    setActivePanel(null);
    // Atmos Web spec §10.1 — open the shared, tabbed map detail side panel
    // alongside any legacy drawer for the same object.
    if (type === "threat") {
      setFocusedThreatId(id);
      setSpecSelection({ kind: "threat", id });
      openDrawer("threat-detail", id);
    } else if (type === "asset") {
      setHighlightedEntity(id);
      setCuasInstanceId(id);
    } else if (type === "mission") openDrawer("mission-detail", id);
    else if (type === "intel") openDrawer("intel-detail", id);
    else if (type === "observation") openDrawer("observation-detail", id);
    else if (type === "trace") openDrawer("trace-detail", id);
  }, [openDrawer]);

  const handleSearchSelect = useCallback((type: string, id: string, label: string) => {
    setShowSearch(false);
    setSearchQuery("");
    if (type === "jurisdiction") {
      setPlaceName(label);
    } else if (type === "mission") {
      setHighlightedEntity(id);
      setActivePanel(null); // detail drawer takes priority
      openDrawer("mission-detail", id);
    } else if (type === "asset") {
      setHighlightedEntity(id);
      setActivePanel(null);
      openDrawer("asset-detail", id);
    } else if (type === "threat") {
      setHighlightedEntity(id);
      setFocusedThreatId(id);
      openDrawer("threat-detail", id);
    }
  }, [openDrawer]);

  const handleJurisdictionConfirm = useCallback((d: Record<string, string>) => {
    setJurisdictionData(d as typeof jurisdictionData);
    setPlaceName(jurPlace(d.corps) || "Jalandhar");
    setJurisdictionLabel(jurPlace(d.corps));
    setShowJurisdiction(false);
  }, []);

  /* ---- Dynamic threat simulation ---- */
  const {
    threats: dynamicThreats, intels: dynamicIntels, closedThreats,
    staticDrifts,
  } = useDynamicThreats(!CURATED && timeMode === "Live");

  /* ---- Zoom simulation (3 levels) ---- */
  const zoomLevel = "mid" as const;

  /* ---- Simulation takeover removed — now uses SimulatorPanel via activePanel ---- */

  return (
    <div
      className="relative flex flex-col h-full w-full overflow-hidden"
      style={{ fontFamily: FG }}
    >
      {/* ==============================================================
          1) TOP APP BAR
      ============================================================== */}
      <TopAppBar
        showSearch={showSearch}
        onToggleSearch={() => setShowSearch((p) => !p)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onSearchSelect={handleSearchSelect}
        onCloseSearch={() => { setShowSearch(false); setSearchQuery(""); }}
        jurisdictionLabel={jurisdictionLabel || jurPlace(jurisdictionData.corps)}
        jurisdictionData={jurisdictionData}
        onJurisdictionConfirm={handleJurisdictionConfirm}
      />

      {/* ==============================================================
          2) MAP CANVAS + ALL OVERLAYS
      ============================================================== */}
      <div className="relative flex-1 overflow-hidden" style={{ backgroundColor: "var(--map-canvas-bg)" }}>
        {/* 3D scene (catalog three.js models) — replaces basemap + markers when toggled */}
        {mapView === "3D" && (
          <React.Suspense fallback={<div style={{ position: "absolute", inset: 0, background: "#070b0f" }} />}>
            <MapScene3D />
          </React.Suspense>
        )}

        {/* 2D satellite basemap + markers */}
        {mapView === "2D" && (<>
        {/* Satellite basemap — tiled grid for full coverage */}
        <div
          className="absolute inset-0 pointer-events-none select-none"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gridTemplateRows: "repeat(3, 1fr)",
            opacity: 0.95,
          }}
        >
          {Array.from({ length: 12 }).map((_, i) => {
            const row = Math.floor(i / 4);
            const col = i % 4;
            return (
              <img
                key={i}
                src={`https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/10/${375 + row}/${689 + col}`}
                alt=""
                style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
              />
            );
          })}
        </div>
        {/* Curated basemap — covers the tiles when present; hides itself (so the
            tiles show through) if public/map-bg.jpg hasn't been added yet. */}
        {CURATED && (
          <img
            src={curatedBasemap}
            alt=""
            className="absolute inset-0 pointer-events-none select-none"
            style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
            onError={(e) => { e.currentTarget.style.display = "none"; }}
          />
        )}
        {/* Light overlay — keeps imagery bright (matches reference) */}
        <div className="absolute inset-0 pointer-events-none" style={{ backgroundColor: "rgba(0,0,0,0.12)", zIndex: 1 }} />

        {/* Atmos Hydra pilot layers — VP/VA + classification-driven tracks + C-UAS + Visual SITREPs */}
        <EdgeAtmosLayers
          {...deriveMapFilters(pilotFilters)}
          {...(CURATED ? {
            curated: true,
            showFriendly: true, showFoe: true, showUnknown: false,
            showCuas: true, showSensors: true, showSitreps: true,
            showVP: false, showVA: false,
            showEnemyCuas: false, showEnemyVp: false, showEnemyVa: false,
            showBorders: false,
          } : {})}
          highlightedSitrepId={highlightedSitrepId}
          selectedThreatId={specSelection?.kind === "threat" ? specSelection.id : null}
          selectedVpId={specSelection?.kind === "vp" ? specSelection.id : null}
          selectedVaId={specSelection?.kind === "va" ? specSelection.id : null}
          onPickSitrep={(s) => {
            setHighlightedSitrepId(s.id);
            setSpecSelection({ kind: "sitrep", id: s.id });
          }}
          onPickVp={(vp) => setSpecSelection({ kind: "vp", id: vp.id })}
          onPickVa={(va) => setSpecSelection({ kind: "va", id: va.id })}
          onPickSensor={(s) => setSpecSelection({ kind: "sensor", id: s.id })}
          onPickThreat={(id) => setEnemyDetail({ kind: "uas", id })}
          onPickCuas={() => togglePanel("assets")}
          onPickGcs={({ foe }) => togglePanel(foe ? "enemy" : "assets")}
          onPickEnemy={(kind, id) => { if (kind === "cuas") setEnemyDetail({ kind: "cuas", id }); else togglePanel("enemy"); }}
        />
        </>)}

        {/* Alerts side panel — opens on demand or on new directive */}
        {/* Map-local AlertsSidePanel removed — replaced by the persistent
            global GlobalAlertsHost mounted in AppLayout. */}

        {/* Atmos Web spec §10.1 — shared map detail side panel.
            Renders Threat / C-UAS / VP / VA / Visual SITREP with proper tab rails. */}
        <MapSpecDetailPanel
          selection={specSelection}
          onClose={() => setSpecSelection(null)}
        />

        {/* Friendly C-UAS → the same instance panel as the Inventory page. */}
        {cuasInstanceId && cuasInstanceById(cuasInstanceId) && (
          <CuasInstanceDetailPanel
            record={cuasInstanceById(cuasInstanceId)!}
            onClose={() => setCuasInstanceId(null)}
          />
        )}

        {enemyDetail && (
          <EnemyDetailDrawer
            kind={enemyDetail.kind}
            id={enemyDetail.id}
            onClose={() => setEnemyDetail(null)}
          />
        )}

        {/* Map chrome — altitude scale, compass, legend, 2D/3D toggle */}
        <MapChrome view={mapView} onViewChange={setMapView} />

        {/* (Event ticker removed — alerts consolidated into Situation Bar above toolbar) */}

        {/* (Tactical HUD removed — consolidated into Situation Bar above toolbar) */}

        {/* (Legend removed — now opens as bottom sheet from toolbar) */}

        {/* ==============================================================
            HOVER TOOLTIP — appears near hovered marker
        ============================================================== */}
        {hoveredMarker && (
          <div
            className="absolute pointer-events-none"
            style={{
              left: hoveredMarker.x,
              top: hoveredMarker.y - 80,
              zIndex: 25,
              transform: "translateX(-50%)",
            }}
          >
            <div
              style={{
                backgroundColor: "var(--card)",
                borderRadius: "var(--radius)",
                border: "1px solid var(--border)",
                boxShadow: "var(--elevation-md)",
                padding: "var(--space-2) var(--space-3)",
                fontFamily: FG,
                whiteSpace: "nowrap",
                minWidth: 140,
              }}
            >
              <div className="flex items-center" style={{ gap: "var(--space-2)", marginBottom: 4 }}>
                <span style={{ fontSize: "var(--text-xs)", fontWeight: 600, color: "var(--foreground)", fontFamily: FG }}>{hoveredMarker.label}</span>
              </div>
              <span style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", fontFamily: FG, display: "block" }}>{hoveredMarker.sublabel}</span>
              <div className="flex items-center" style={{ gap: "var(--space-1)", marginTop: "var(--space-1)" }}>
                <span style={{
                  fontSize: "var(--text-3xs)", fontFamily: FG, fontWeight: 600,
                  color: hoveredMarker.statusColor === "var(--chart-red)" ? "var(--badge-error-text)" : hoveredMarker.statusColor === "var(--chart-amber)" ? "var(--badge-warning-text)" : hoveredMarker.statusColor === "var(--chart-cyan)" ? "var(--badge-cyan-text)" : "var(--badge-gray-text)",
                  backgroundColor: hoveredMarker.statusColor === "var(--chart-red)" ? "var(--badge-error-bg)" : hoveredMarker.statusColor === "var(--chart-amber)" ? "var(--badge-warning-bg)" : hoveredMarker.statusColor === "var(--chart-cyan)" ? "var(--badge-cyan-bg)" : "var(--badge-gray-bg)",
                  border: `1px solid ${hoveredMarker.statusColor === "var(--chart-red)" ? "var(--badge-error-border)" : hoveredMarker.statusColor === "var(--chart-amber)" ? "var(--badge-warning-border)" : hoveredMarker.statusColor === "var(--chart-cyan)" ? "var(--badge-cyan-border)" : "var(--badge-gray-border)"}`,
                  padding: "0 var(--space-1)", borderRadius: "var(--radius)",
                }}>{hoveredMarker.status}</span>
              </div>
              <span style={{ fontSize: "var(--text-3xs)", color: "var(--muted-foreground)", fontFamily: FG, display: "block", marginTop: 4 }}>Click to inspect</span>
            </div>
            {/* Arrow */}
            <div style={{ width: 0, height: 0, borderLeft: "6px solid transparent", borderRight: "6px solid transparent", borderTop: "6px solid var(--card)", margin: "0 auto" }} />
          </div>
        )}

        {/* ==============================================================
            COMPACT HOVER CARD — right side, appears on marker hover
        ============================================================== */}
        {hoveredMarker && activePanel !== "decision-board" && (
          <div
            className="absolute"
            style={{
              bottom: 80, right: 12, zIndex: 21,
              width: 260,
              backgroundColor: "var(--card)",
              borderRadius: 4,
              border: "1px solid var(--border)",
              boxShadow: "var(--elevation-md)",
              fontFamily: FG,
              overflow: "hidden",
              pointerEvents: "auto",
            }}
          >
            {/* Color stripe top */}
            <div style={{ height: 3, backgroundColor: hoveredMarker.statusColor }} />
            {/* Header */}
            <div style={{ padding: "12px 12px 8px" }}>
              <div className="flex items-center" style={{ gap: 8, marginBottom: 4 }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: "var(--foreground)", fontFamily: FG }}>{hoveredMarker.id}</span>
                <span style={{
                  fontSize: 12, fontWeight: 600, fontFamily: FG,
                  padding: "0px 8px", borderRadius: 4,
                  color: hoveredMarker.statusColor === "var(--chart-red)" ? "var(--badge-error-text)" : hoveredMarker.statusColor === "var(--chart-amber)" ? "var(--badge-warning-text)" : hoveredMarker.statusColor === "var(--chart-cyan)" ? "var(--badge-cyan-text)" : "var(--badge-gray-text)",
                  backgroundColor: hoveredMarker.statusColor === "var(--chart-red)" ? "var(--badge-error-bg)" : hoveredMarker.statusColor === "var(--chart-amber)" ? "var(--badge-warning-bg)" : hoveredMarker.statusColor === "var(--chart-cyan)" ? "var(--badge-cyan-bg)" : "var(--badge-gray-bg)",
                  border: `1px solid ${hoveredMarker.statusColor === "var(--chart-red)" ? "var(--badge-error-border)" : hoveredMarker.statusColor === "var(--chart-amber)" ? "var(--badge-warning-border)" : hoveredMarker.statusColor === "var(--chart-cyan)" ? "var(--badge-cyan-border)" : "var(--badge-gray-border)"}`,
                }}>{hoveredMarker.status}</span>
              </div>
              <div style={{ fontSize: 12, color: "var(--muted-foreground)", fontFamily: FG, lineHeight: 1.4 }}>{hoveredMarker.sublabel}</div>
            </div>
            {/* Divider */}
            <div style={{ margin: "0 12px", borderTop: "1px solid var(--border)" }} />
            {/* Quick metadata */}
            <div style={{ padding: "8px 12px", display: "flex", flexDirection: "column", gap: 4 }}>
              <div className="flex items-center" style={{ gap: 8 }}>
                <span style={{ fontSize: 12, fontWeight: 500, color: "var(--muted-foreground)", fontFamily: FG, width: 50 }}>Type</span>
                <span style={{ fontSize: 12, fontWeight: 600, color: "var(--foreground)", fontFamily: FG, textTransform: "capitalize" }}>{hoveredMarker.type}</span>
              </div>
              <div className="flex items-center" style={{ gap: 8 }}>
                <span style={{ fontSize: 12, fontWeight: 500, color: "var(--muted-foreground)", fontFamily: FG, width: 50 }}>Phase</span>
                <span style={{ fontSize: 12, fontWeight: 600, color: "var(--foreground)", fontFamily: FG }}>
                  {hoveredMarker.status === "Critical" || hoveredMarker.status === "UNDER_ENGAGEMENT" || hoveredMarker.status === "Engaging" || hoveredMarker.status === "Active" ? "Engage" : hoveredMarker.status === "Tracking" || hoveredMarker.status === "Standby" ? "Track" : hoveredMarker.status === "Lost" || hoveredMarker.status === "Escaped" || hoveredMarker.status === "Neutralized" ? hoveredMarker.status : "Detect"}
                </span>
              </div>
              <div className="flex items-center" style={{ gap: 8 }}>
                <span style={{ fontSize: 12, fontWeight: 500, color: "var(--muted-foreground)", fontFamily: FG, width: 50 }}>Status</span>
                <span style={{ fontSize: 12, fontWeight: 600, color: hoveredMarker.statusColor, fontFamily: FG }}>{hoveredMarker.status}</span>
              </div>
            </div>
            {/* Click to inspect CTA */}
            <div style={{ padding: "8px 12px 12px" }}>
              <button
                onClick={() => {
                  const type = hoveredMarker.type as "threat" | "mission" | "asset" | "intel" | "observation" | "trace";
                  handleObjectClick(type, hoveredMarker.id);
                }}
                style={{
                  width: "100%", padding: "4px 0",
                  fontSize: 12, fontWeight: 600, fontFamily: FG,
                  color: "var(--foreground)", backgroundColor: "var(--muted)",
                  border: "1px solid var(--border)", borderRadius: 4,
                  cursor: "pointer", transition: "all 120ms",
                }}
                onMouseEnter={e => { e.currentTarget.style.backgroundColor = "var(--accent)"; }}
                onMouseLeave={e => { e.currentTarget.style.backgroundColor = "var(--muted)"; }}
              >
                View Full Details →
              </button>
            </div>
          </div>
        )}

        {/* Vertical distance ruler removed — replaced by altitude scale in MapChrome */}
        {false && (() => {
          const ZOOM_SCALES: Record<string, { totalKm: number; majorStep: number; unit: string; decimals: number }> = {
            far:   { totalKm: 20, majorStep: 5,   unit: "km", decimals: 0 },
            mid:   { totalKm: 5,  majorStep: 1,   unit: "km", decimals: 0 },
            close: { totalKm: 1,  majorStep: 0.2,  unit: "km", decimals: 1 },
          };
          const scale = ZOOM_SCALES[zoomLevel] || ZOOM_SCALES.mid;
          const majorCount = Math.round(scale.totalKm / scale.majorStep);
          const minorPerMajor = 4;
          const totalTicks = majorCount * minorPerMajor;

          return (
            <div
              className="absolute pointer-events-none"
              style={{
                left: 8, top: 56, bottom: 100, zIndex: 14,
                width: 56,
              }}
            >
              {/* Vertical line */}
              <div style={{
                position: "absolute", left: 14, top: 0, bottom: 0,
                width: 1, background: "rgba(255,255,255,0.3)",
                boxShadow: "0 0 2px rgba(0,0,0,0.5)",
              }} />
              {/* Ticks + labels using percentage positioning */}
              {Array.from({ length: totalTicks + 1 }).map((_, i) => {
                const pct = (i / totalTicks) * 100;
                const isMajor = i % minorPerMajor === 0;
                const kmVal = (i / totalTicks) * scale.totalKm;
                return (
                  <div key={`ruler-${i}`} style={{
                    position: "absolute", top: `${pct}%`, left: 0, right: 0,
                    transform: "translateY(-50%)",
                    display: "flex", alignItems: "center",
                  }}>
                    {/* Tick mark */}
                    <div style={{
                      width: isMajor ? 12 : 6,
                      height: isMajor ? 1.5 : 1,
                      marginLeft: isMajor ? 3 : 9,
                      background: isMajor ? "rgba(255,255,255,0.55)" : "rgba(255,255,255,0.2)",
                      boxShadow: isMajor ? "0 0 2px rgba(0,0,0,0.5)" : "none",
                      flexShrink: 0,
                    }} />
                    {/* Label for major ticks */}
                    {isMajor && (
                      <span style={{
                        marginLeft: 4, fontSize: 12, fontWeight: 600,
                        fontFamily: FG, color: "rgba(255,255,255,0.75)",
                        whiteSpace: "nowrap" as const,
                        fontVariantNumeric: "tabular-nums",
                        lineHeight: 1,
                        textShadow: "0 1px 3px rgba(0,0,0,0.9), 0 0 6px rgba(0,0,0,0.5)",
                      }}>
                        {kmVal.toFixed(scale.decimals)}
                      </span>
                    )}
                  </div>
                );
              })}
              {/* Unit label at bottom */}
              <div style={{
                position: "absolute", bottom: -14, left: 18,
                fontSize: 8, fontWeight: 600, fontFamily: FG,
                color: "rgba(255,255,255,0.5)",
                textShadow: "0 1px 3px rgba(0,0,0,0.9)",
              }}>
                {scale.unit}
              </div>
            </div>
          );
        })()}

        {/* Compass removed — replaced by MapChrome compass */}

        {/* ==============================================================
            COORDINATE GRID OVERLAY — very faint lat/lng lines
        ============================================================== */}
        {layerToggles.grid && (
          <svg className="absolute inset-0 w-full h-full" viewBox="0 0 1000 1000" preserveAspectRatio="none" style={{ pointerEvents: "none", zIndex: 2 }}>
            {/* Horizontal lines (latitude) */}
            {[200, 400, 500, 600, 800].map((y, i) => (
              <g key={`glat-${i}`}>
                <line x1="0" y1={y} x2="1000" y2={y} stroke="white" strokeWidth="0.5" opacity="0.06" />
                <text x="8" y={y - 4} fill="white" fontSize="8" fontFamily={FG} opacity="0.16" style={{ fontVariantNumeric: "tabular-nums" }}>
                  {(31.36 - (y / 1000) * 0.08).toFixed(2)}°N
                </text>
              </g>
            ))}
            {/* Vertical lines (longitude) */}
            {[200, 400, 500, 600, 800].map((x, i) => (
              <g key={`glng-${i}`}>
                <line x1={x} y1="0" x2={x} y2="1000" stroke="white" strokeWidth="0.5" opacity="0.06" />
                <text x={x + 4} y="16" fill="white" fontSize="8" fontFamily={FG} opacity="0.16" style={{ fontVariantNumeric: "tabular-nums" }}>
                  {(75.51 + (x / 1000) * 0.11).toFixed(2)}°E
                </text>
              </g>
            ))}
          </svg>
        )}

        {/* Center reticle removed */}

        {/* CollapsedActionWidget removed */}

        {/* ==============================================================
            RIGHT SIDE PANEL — unified, mutually exclusive
            (Missions / Notifications / Assets)
        ============================================================== */}
        {activePanel && activePanel !== "timeline" && (
          <div
            className="absolute flex flex-col"
            style={{
              top: 0,
              right: 0,
              bottom: 0,
              // Unified 360 px CONTENT width across every right-side panel
              // (content-box so the 1px left border doesn't eat into it) →
              // 20px gutters leave every card exactly 320px.
              width: 360,
              boxSizing: "content-box",
              minWidth: undefined,
              maxWidth: undefined,
              backgroundColor: "var(--card)",
              borderLeft: "1px solid var(--border)",
              borderRadius: 4,
              boxShadow: "var(--elevation-md)",
              zIndex: 20,
              transition: "width 200ms ease",
              fontFamily: FG,
            }}
          >
            {/* ── Decision Board (consolidated kanban — replaces Intel/Sentinel/Strike) ── */}
            {activePanel === "decision-board" && (
              <DecisionBoard
                onClose={closePanel}
                onHighlightEntity={(id) => setHighlightedEntity(id)}
                onOpenDrawer={(type, id) => { setActivePanel(null); openDrawer(type as any, id); }}
              />
            )}
            {/* Threat Evaluation toolbar entry deprecated — the floating
                Alert widget's "View all" CTA opens the full-length Alert
                Command Centre, so there's a single entry point. */}

            {/* ── Engagement Directives panel — CUAS Field Operator ── */}
            {activePanel === "directives" && (
              <EngagementDirectivePanel onClose={closePanel} />
            )}
            {/* ── Assets panel — friendly C-UAS + UAS + sensors on the map ── */}
            {activePanel === "assets" && (
              <AssetsPanel onClose={closePanel}
                onOpenEntity={(kind, id) => {
                  if (kind === "uas")    { setHighlightedEntity(id); setSpecSelection({ kind: "uas", id }); }
                  else if (kind === "cuas")   { setHighlightedEntity(id); setCuasInstanceId(id); }
                  else if (kind === "sensor") { setHighlightedEntity(id); setSpecSelection({ kind: "sensor", id }); }
                  else if (kind === "enemy-uas")  setEnemyDetail({ kind: "uas", id });
                  else if (kind === "enemy-cuas") setEnemyDetail({ kind: "cuas", id });
                }}
              />
            )}
            {/* ── Enemy panel — adversary UAS + C-UAS across the border ── */}
            {activePanel === "enemy"  && (
              <EnemyPanel onClose={closePanel}
                onOpenEntity={(kind, id) => {
                  if (kind === "enemy-uas")       setEnemyDetail({ kind: "uas", id });
                  else if (kind === "enemy-cuas") setEnemyDetail({ kind: "cuas", id });
                  else if (kind === "uas")        { setHighlightedEntity(id); setSpecSelection({ kind: "uas", id }); }
                  else if (kind === "cuas")       { setHighlightedEntity(id); setCuasInstanceId(id); }
                }}
              />
            )}
            {/* ── Decision panel — Tasks + Notifications, locked to a scope ── */}
            {activePanel === "tasks-me" && (
              <DecisionPanel initialScope="for-me" onClose={closePanel}
                onReview={(threatId) => { closePanel(); setEnemyDetail({ kind: "uas", id: threatId }); }} />
            )}
            {activePanel === "tasks-team" && (
              <DecisionPanel initialScope="my-team" onClose={closePanel}
                onReview={(threatId) => { closePanel(); setEnemyDetail({ kind: "uas", id: threatId }); }} />
            )}
            {/* ── Layers & legend — combined: symbol + visibility toggle ── */}
            {activePanel === "legend" && (
              <MapLayersLegendPanel
                filters={pilotFilters}
                onToggle={(id) => { setPilotFilters((p) => ({ ...p, [id]: !p[id] })); setActivePreset(null); }}
                onSetMany={(partial) => { setPilotFilters((p) => ({ ...p, ...partial })); setActivePreset(null); }}
                activePreset={activePreset}
                onApplyPreset={(label, filters) => { setPilotFilters(filters); setActivePreset(label); }}
                onClose={closePanel}
              />
            )}
            {/* Timeline moved to horizontal bottom overlay */}
            {/* Missions panel removed from the Map per the new brief —
                friendly UAS missions live in the Tasks module (UAS Tasks). */}
          </div>
        )}

        {/* ==============================================================
            BOTTOM GRADIENT MASK
        ============================================================== */}
        <div
          className="absolute bottom-0 left-0 right-0 pointer-events-none"
          style={{
            height: 100,
            background: "linear-gradient(to bottom, rgba(0,0,0,0) 0%, rgba(0,0,0,0.3) 100%)",
            zIndex: 4,
          }}
        />

        {/* ==============================================================
            CAMERA / VIEW CONTROLS POPOVER
        ============================================================== */}
        {showCameraPopover && (
          <CameraPopover
            activeTool={activeCameraTool}
            onSelectTool={(t) => setActiveCameraTool(t)}
            onClose={() => setShowCameraPopover(false)}
            highlightedEntity={highlightedEntity}
            hasActiveThreats={threats.some((t) => t.status === "Active" || t.status === "Tracking")}
          />
        )}

        {/* Layers popover replaced by the combined "Layers & legend" side panel
            (toolbar Layers button → activePanel === "legend"). */}

        {/* ==============================================================
            TIMELINE — horizontal bar anchored above bottom toolbar
        ============================================================== */}
        {activePanel === "timeline" && (
          <div
            className="absolute"
            style={{
              bottom: 96, left: 12, right: 12,
              zIndex: 19,
            }}
          >
            <MapTimeline
              onClose={closePanel}
              onOpenThreat={(id) => { closePanel(); setEnemyDetail({ kind: "uas", id }); }}
              onOpenTask={() => togglePanel("tasks-me")}
            />
          </div>
        )}

        {/* ==============================================================
            THEME POPOVER — opens upward above bottom toolbar
        ============================================================== */}
        {showThemePopover && (
          <ThemePopover
            theme={mapTheme}
            onThemeChange={setMapTheme}
            onClose={() => setShowThemePopover(false)}
          />
        )}

        {/* Timeline now renders in the side panel slot above */}


        {/* (Threat toasts removed — consolidated into LiveCommandConsole Action Queue) */}

        {/* ==============================================================
            5) FLOATING BOTTOM TOOLBAR
        ============================================================== */}
        <div
          className="absolute flex items-center justify-center"
          style={{
            bottom: "var(--space-6)",
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 18,
          }}
        >
          <div
            className="flex items-center"
            style={{
              backgroundColor: "var(--card)",
              borderRadius: 4,
              boxShadow: "0 4px 24px rgba(0,0,0,0.12), 0 0 0 1px rgba(0,0,0,0.04)",
              padding: "var(--space-2)",
              gap: "var(--space-1)",
            }}
          >
            {/* GROUP 1 · Map controls — Navigate, Layers, Timeline */}
            <ToolbarButton active={showCameraPopover} onClick={toggleCameraPopover} title="Navigate">
              <Move style={{ width: 20, height: 20 }} />
            </ToolbarButton>
            <ToolbarButton active={activePanel === "legend"} onClick={() => togglePanel("legend")} title="Layers">
              <Layers style={{ width: 20, height: 20 }} />
            </ToolbarButton>
            <ToolbarButton active={activePanel === "timeline"} onClick={() => togglePanel("timeline")} title="Timeline">
              <Clock style={{ width: 20, height: 20 }} />
            </ToolbarButton>

            <ToolbarDivider />

            {/* GROUP 2 · Entities — Friend, Foe (each → UAS / CUAS / Sensor) */}
            <ToolbarButton active={activePanel === "assets"} onClick={() => togglePanel("assets")} title="Friend">
              <NatoFriendIcon size={20} />
            </ToolbarButton>
            <ToolbarButton active={activePanel === "enemy"} onClick={() => togglePanel("enemy")} title="Foe">
              <NatoHostileIcon size={20} />
            </ToolbarButton>

            <ToolbarDivider />

            {/* GROUP 3 · Decision — split into two scopes:
                  • My tasks + warnings
                  • Team tasks + warnings
               Each opens the same panel locked to the matching scope. */}
            <ToolbarButton active={activePanel === "tasks-me"} onClick={() => togglePanel("tasks-me")} title="My Tasks">
              <ClipboardList style={{ width: 20, height: 20 }} />
            </ToolbarButton>
            <ToolbarButton active={activePanel === "tasks-team"} onClick={() => togglePanel("tasks-team")} title="Team Tasks">
              <Users style={{ width: 20, height: 20 }} />
            </ToolbarButton>
          </div>

          {/* PilotFilterPopover removed — layers + presets merged into LayersPopover. */}
        </div>

        {/* Scenario mode panel removed — natural lifecycle plays automatically. */}

        {/* CUAS recommendation / dispatch dialog */}
        {dispatchForTrackId && (
          <CuasRecommendationDialog
            threatTrackId={dispatchForTrackId}
            onClose={() => setDispatchForTrackId(null)}
            onDispatched={() => {
              setDispatchForTrackId(null);
              setActivePanel("directives");
            }}
          />
        )}

        {/* Status chips removed */}

      </div>

      {/* Jurisdiction selection now lives in an attached popover under the
          jurisdiction widget (rendered inside TopAppBar). */}

    </div>
  );
}

/* ===================================================================
   TOP APP BAR
   =================================================================== */
const TOP_PILL: React.CSSProperties = {
  backgroundColor: "var(--card)",
  boxShadow: "0 4px 24px rgba(0,0,0,0.12), 0 0 0 1px rgba(0,0,0,0.04)",
  borderRadius: 4,
  height: 56,
  display: "flex",
  alignItems: "center",
  padding: "0 6px",
};

function TopAppBar({
  showSearch, onToggleSearch, searchQuery, onSearchChange,
  onSearchSelect, onCloseSearch,
  jurisdictionLabel, jurisdictionData, onJurisdictionConfirm,
}: {
  showSearch: boolean;
  onToggleSearch: () => void;
  searchQuery: string;
  onSearchChange: (v: string) => void;
  onSearchSelect: (type: string, id: string, label: string) => void;
  onCloseSearch: () => void;
  jurisdictionLabel: string;
  jurisdictionData: Record<string, string>;
  onJurisdictionConfirm: (d: Record<string, string>) => void;
}) {
  const [showJur, setShowJur] = useState(false);
  const jurRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!showJur) return;
    const handler = (e: MouseEvent) => {
      if (jurRef.current && !jurRef.current.contains(e.target as Node)) setShowJur(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [showJur]);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const [jSearch, setJSearch] = useState("");

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && (e.key === "k" || e.key === "K")) {
        e.preventDefault();
        onToggleSearch();
        setTimeout(() => searchInputRef.current?.focus(), 50);
      }
      if (e.key === "Escape" && showSearch) onCloseSearch();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [showSearch, onToggleSearch, onCloseSearch]);

  useEffect(() => {
    if (!showSearch) return;
    const handler = (e: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        onCloseSearch();
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [showSearch, onCloseSearch]);

  return (
    <div
      style={{
        position: "absolute", top: 12, left: 12, zIndex: 30,
        pointerEvents: "none", fontFamily: FG,
      }}
    >
      {/* ── LEFT: separate Jurisdiction + Search widgets, same row ── */}
      <div style={{ display: "flex", gap: 8, pointerEvents: "auto" }}>
        {/* Jurisdiction widget — sleek icon, label; opens an attached popover */}
        <div ref={jurRef} className="relative" style={{ flexShrink: 0 }}>
          <button onClick={() => setShowJur((v) => !v)} title="Change jurisdiction" style={{
            ...TOP_PILL, width: 140, height: 44, gap: 8, padding: "0 12px", border: "none", cursor: "pointer",
          }}>
            <svg width="17" height="17" viewBox="0 0 22 22" fill="none" style={{ flexShrink: 0 }}><path d={markerPin04Paths.p9a64200} stroke="#667085" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.6" /></svg>
            <span style={{ display: "flex", flexDirection: "column", gap: 2, lineHeight: 1.15, textAlign: "left", flex: 1, minWidth: 0 }}>
              <span style={{ fontSize: 9, fontWeight: 600, color: "#98A2B3", letterSpacing: 0.3 }}>Jurisdiction</span>
              <span style={{ fontSize: 13, fontWeight: 500, color: "#101828", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{jurisdictionLabel || "Select"}</span>
            </span>
            <svg width="11" height="11" viewBox="0 0 12 12" style={{ marginLeft: 2, flexShrink: 0, transform: showJur ? "rotate(180deg)" : "none", transition: "transform 150ms" }}><path d="M2 4 L6 8 L10 4" stroke="#98A2B3" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
          {showJur && (
            <JurisdictionDropdown
              data={jurisdictionData}
              onConfirm={(d) => { onJurisdictionConfirm(d); setShowJur(false); }}
              onClose={() => setShowJur(false)}
            />
          )}
        </div>

        {/* Search widget — collapsed icon; click expands to the larger search */}
        <div ref={searchContainerRef} className="relative">
          {!showSearch ? (
            <button onClick={() => { onToggleSearch(); setTimeout(() => searchInputRef.current?.focus(), 60); }} title="Search" style={{
              ...TOP_PILL, width: 44, height: 44, justifyContent: "center", padding: 0, border: "none", cursor: "pointer",
            }}>
              <Search style={{ width: 18, height: 18, color: "#475467" }} />
            </button>
          ) : (
            <div style={{ ...TOP_PILL, height: 44, gap: 6, padding: "0 12px", width: 340, transition: "width 200ms ease" }}>
              <Search style={{ width: 16, height: 16, color: "#475467", flexShrink: 0 }} />
              <input
                ref={searchInputRef}
                placeholder="Search…"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                style={{ width: "100%", border: "none", outline: "none", fontSize: 12, fontFamily: FG, color: "#101828", backgroundColor: "transparent", minWidth: 0 }}
              />
              {searchQuery && (
                <button onClick={(e) => { e.stopPropagation(); onSearchChange(""); }} style={{ border: "none", background: "none", cursor: "pointer", padding: 0, display: "flex" }}>
                  <X style={{ width: 14, height: 14, color: "#98A2B3" }} />
                </button>
              )}
            </div>
          )}
          {showSearch && <SearchDropdown query={searchQuery} onSelect={onSearchSelect} />}
        </div>
      </div>
    </div>
  );
}

/* ===================================================================
   SEARCH — command-palette dropdown
   =================================================================== */
// Search categories: UAS · CUAS · Jurisdiction · Sensor · VA · VP.
type SCat = "UAS" | "CUAS" | "Jurisdiction" | "Sensor" | "VA" | "VP";
interface SItem { id: string; type: string; cat: SCat; title: string; meta: string; priority?: "P1" | "P2" | "P3" }

const SEARCH_ITEMS: SItem[] = [
  { id: "UA1101", type: "track",  cat: "UAS", title: "UA1101 · Defender Quad", meta: "Friendly · 1,200 m · patrol" },
  { id: "UA1102", type: "track",  cat: "UAS", title: "UA1102 · Recon Wing",    meta: "Friendly · 2,400 m · ISR" },
  { id: "TH2741", type: "track",  cat: "UAS", title: "TH2741 · ScanEagle",     meta: "Foe · 1,850 m · inbound" },
  { id: "CU0001", type: "cuas",   cat: "CUAS", title: "MPCDS · Pathankot", meta: "C-UAS · RF Jamming · Online" },
  { id: "CU0002", type: "cuas",   cat: "CUAS", title: "IDDIS · Jalandhar", meta: "C-UAS · Net Capture · Online" },
  { id: "RD0001", type: "sensor", cat: "Sensor", title: "Pathankot Acquisition Radar", meta: "RADAR · Friendly · 60 km · Active" },
  { id: "RF0001", type: "sensor", cat: "Sensor", title: "Jalandhar Passive RF",        meta: "RF · Friendly · 35 km · Active" },
  { id: "EO0001", type: "sensor", cat: "Sensor", title: "Mukerian EO/IR Mast",         meta: "EO/IR · Friendly · 18 km · Degraded" },
  { id: "FS0001", type: "sensor", cat: "Sensor", title: "Suspected Foe Radar",         meta: "RADAR · Foe · intel-derived" },
  { id: "VP0001", type: "vp",     cat: "VP", title: "Pathankot AB",        meta: "Vulnerable Point · Airfield · Critical" },
  { id: "VP0002", type: "vp",     cat: "VP", title: "Adampur AB",          meta: "Vulnerable Point · Airfield · High" },
  { id: "VA0001", type: "va",     cat: "VA", title: "Pathankot Sector NFZ", meta: "Vulnerable Area · No-fly · Critical" },
  { id: "VA0002", type: "va",     cat: "VA", title: "Jalandhar Cantt Zone", meta: "Vulnerable Area · Restricted · High" },
  { id: "JR0001", type: "jurisdiction", cat: "Jurisdiction", title: "Jalandhar Division",   meta: "Western Command" },
  { id: "JR0002", type: "jurisdiction", cat: "Jurisdiction", title: "Firozpur Subdivision", meta: "Jalandhar Division" },
];

const SCAT_COLOR: Record<SCat, string> = { UAS: "#10B981", CUAS: "#BF00FF", Jurisdiction: "#6172F3", Sensor: "#0EA5E9", VA: "#F97316", VP: "#DC2626" };
const SCAT_ORDER: SCat[] = ["UAS", "CUAS", "Jurisdiction", "Sensor", "VA", "VP"];
const PRIO_RANK: Record<string, number> = { P1: 0, P2: 1, P3: 2 };

function scatIcon(cat: SCat, color: string) {
  const p = { width: 13, height: 13, color };
  switch (cat) {
    case "UAS": return <Plane style={p} />;
    case "CUAS": return <Shield style={p} />;
    case "Sensor": return <Radar style={p} />;
    case "VA": return <MapPin style={p} />;
    case "VP": return <MapPin style={p} />;
    default: return <MapPin style={p} />;
  }
}

const RECENT_SEARCHES = ["Pathankot", "MPCDS", "Jalandhar", "Adampur"];
const SUGGESTED_SEARCHES: { label: string; q: string; icon: React.ReactNode }[] = [
  { label: "UAS", q: "UA", icon: <Plane style={{ width: 12, height: 12, color: "#10B981" }} /> },
  { label: "CUAS", q: "C-UAS", icon: <Shield style={{ width: 12, height: 12, color: "#BF00FF" }} /> },
  { label: "Sensor", q: "Radar", icon: <Radar style={{ width: 12, height: 12, color: "#0EA5E9" }} /> },
  { label: "VP", q: "Vulnerable Point", icon: <MapPin style={{ width: 12, height: 12, color: "#DC2626" }} /> },
];

function SearchDropdown({ query, onSelect }: {
  query: string;
  onSelect: (type: string, id: string, label: string) => void;
}) {
  const q = query.toLowerCase().trim();
  const [cat, setCat] = useState<"All" | SCat>("All");
  const [active, setActive] = useState(0);

  const results = SEARCH_ITEMS
    .filter((it) => (cat === "All" || it.cat === cat) && (!q || it.title.toLowerCase().includes(q) || it.meta.toLowerCase().includes(q)))
    .sort((a, b) =>
      SCAT_ORDER.indexOf(a.cat) - SCAT_ORDER.indexOf(b.cat) ||
      (PRIO_RANK[a.priority ?? ""] ?? 9) - (PRIO_RANK[b.priority ?? ""] ?? 9) ||
      a.title.localeCompare(b.title));

  const hasQuery = q.length > 0;

  React.useEffect(() => { setActive(0); }, [q, cat]);
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown") { e.preventDefault(); setActive((i) => Math.min(results.length - 1, i + 1)); }
      else if (e.key === "ArrowUp") { e.preventDefault(); setActive((i) => Math.max(0, i - 1)); }
      else if (e.key === "Enter") { const it = results[active]; if (it) onSelect(it.type, it.id, it.title); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [results, active, onSelect]);

  const counts = (c: SCat) => SEARCH_ITEMS.filter((it) => it.cat === c && (!q || it.title.toLowerCase().includes(q) || it.meta.toLowerCase().includes(q))).length;

  return (
    <div style={{
      position: "absolute", top: "calc(100% + 6px)", left: 0,
      width: "100%", maxHeight: 520, display: "flex", flexDirection: "column",
      backgroundColor: "var(--popover, #fff)", border: "1px solid var(--border)",
      borderRadius: 4, boxShadow: "0 16px 40px rgba(16,24,40,0.18)", zIndex: 50, fontFamily: FG, overflow: "hidden",
    }}>
      {/* Empty state: recent searches only */}
      {!hasQuery && (
        <div style={{ padding: "10px 12px" }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: "#98A2B3", letterSpacing: 0.5, marginBottom: 6 }}>Recent</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 1 }}>
            {RECENT_SEARCHES.map((r) => (
              <button key={r} onClick={() => onSelect("search", r, r)} style={{
                display: "flex", alignItems: "center", gap: 8, padding: "6px 8px", border: "none", borderRadius: 4,
                background: "transparent", cursor: "pointer", fontFamily: FG, width: "100%", textAlign: "left",
              }}>
                <Clock style={{ width: 12, height: 12, color: "#98A2B3", flexShrink: 0 }} />
                <span style={{ fontSize: 12.5, fontWeight: 500, color: "#344054" }}>{r}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Active search: category chips + results */}
      {hasQuery && (
        <>
          <div style={{ display: "flex", gap: 6, padding: "10px 12px", borderBottom: "1px solid #F2F4F7", flexWrap: "wrap" }}>
            {(["All", ...SCAT_ORDER] as const).map((c) => {
              const on = cat === c;
              const n = c === "All" ? results.length : counts(c as SCat);
              return (
                <button key={c} onClick={() => setCat(c)} style={{
                  display: "inline-flex", alignItems: "center", gap: 5, padding: "4px 9px", borderRadius: 4, cursor: "pointer",
                  border: on ? "1px solid #101828" : "1px solid #EAECF0", background: on ? "#101828" : "#fff",
                  color: on ? "#fff" : "#667085", fontFamily: FG, fontSize: 11, fontWeight: 700,
                }}>
                  {c}<span style={{ fontVariantNumeric: "tabular-nums", opacity: on ? 0.6 : 0.7 }}>{n}</span>
                </button>
              );
            })}
          </div>

          <div style={{ overflowY: "auto", flex: 1, padding: 6 }}>
            {results.length === 0 && (
              <div style={{ padding: "28px 16px", textAlign: "center" }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: "#344054", marginBottom: 4 }}>No results for "{query}"</div>
                <div style={{ fontSize: 12, color: "#98A2B3" }}>Try a different search term or category</div>
              </div>
            )}
            {results.map((it, i) => {
              const col = SCAT_COLOR[it.cat];
              const sel = i === active;
              return (
                <button key={it.id}
                  onMouseEnter={() => setActive(i)}
                  onClick={() => onSelect(it.type, it.id, it.title)}
                  style={{
                    display: "flex", alignItems: "center", gap: 10, width: "100%", textAlign: "left",
                    padding: "8px 10px", border: "none", borderRadius: 4, cursor: "pointer",
                    background: sel ? "#F2F4F7" : "transparent", fontFamily: FG,
                  }}>
                  <span style={{ width: 28, height: 28, flexShrink: 0, borderRadius: 4, display: "inline-flex", alignItems: "center", justifyContent: "center", background: `${col}14`, border: `1px solid ${col}30` }}>
                    {scatIcon(it.cat, col)}
                  </span>
                  <span style={{ flex: 1, minWidth: 0 }}>
                    <span style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#101828", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{it.title}</span>
                    <span style={{ display: "block", fontSize: 11.5, color: "#667085", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{it.meta}</span>
                  </span>
                  {it.priority && (
                    <span style={{ fontSize: 10, fontWeight: 800, color: it.priority === "P1" ? "#DC2626" : it.priority === "P2" ? "#F59E0B" : "#64748B" }}>{it.priority}</span>
                  )}
                  {sel && <span style={{ fontSize: 11, color: "#98A2B3", flexShrink: 0 }}>↵</span>}
                </button>
              );
            })}
          </div>
        </>
      )}

      {/* footer */}
      <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "8px 12px", borderTop: "1px solid #F2F4F7", fontSize: 10.5, color: "#98A2B3" }}>
        <span><b style={{ color: "#667085" }}>↑↓</b> navigate</span>
        <span><b style={{ color: "#667085" }}>↵</b> go to</span>
        <span><b style={{ color: "#667085" }}>esc</b> close</span>
        <span style={{ flex: 1 }} />
        {hasQuery && <span>{results.length} result{results.length === 1 ? "" : "s"}</span>}
        {!hasQuery && <span style={{ fontWeight: 600, color: "#667085" }}>⌘K</span>}
      </div>
    </div>
  );
}

/* ===================================================================
   JURISDICTION MODAL (Right Sheet)
   =================================================================== */
/** Indian Army order of battle (territorial → tactical), Western Command oriented. */
const JURISDICTION_OPTIONS: Record<string, string[]> = {
  command: ["Northern Command", "Western Command", "South Western Command", "Eastern Command", "Central Command", "Southern Command"],
  corps: ["II Corps (Ambala)", "IX Corps (Yol)", "X Corps (Bathinda)", "XI Corps (Jalandhar)"],
  division: ["7 Infantry Division", "9 Infantry Division", "15 Infantry Division", "1 Armoured Division"],
  brigade: ["55 Infantry Brigade", "68 Armoured Brigade", "116 Infantry Brigade", "3 (Indep) Armoured Brigade"],
  battalion: ["1 SIKH", "4 JAT", "18 PUNJAB", "2 RAJPUT", "3 PARA (SF)"],
  company: ["Alpha Company", "Bravo Company", "Charlie Company", "Delta Company"],
  platoon: ["7 Platoon", "8 Platoon", "9 Platoon"],
  section: ["No. 1 Section", "No. 2 Section", "No. 3 Section"],
};

const JURISDICTION_FIELDS = [
  { key: "command", label: "Command" },
  { key: "corps", label: "Corps" },
  { key: "division", label: "Division" },
  { key: "brigade", label: "Brigade" },
  { key: "battalion", label: "Battalion" },
  { key: "company", label: "Company" },
  { key: "platoon", label: "Platoon" },
  { key: "section", label: "Section" },
] as const;

/** Jurisdiction selector — an attached popover under the jurisdiction widget
    (same pattern as the search dropdown). */
function JurisdictionDropdown({
  data, onConfirm, onClose,
}: {
  data: Record<string, string>;
  onConfirm: (data: Record<string, string>) => void;
  onClose: () => void;
}) {
  const [local, setLocal] = useState({ ...data });
  const handleChange = (key: string, value: string) => setLocal((prev) => ({ ...prev, [key]: value }));

  return (
    <div style={{
      position: "absolute", top: "calc(100% + 6px)", left: 0, zIndex: 50,
      width: 460, backgroundColor: "var(--popover, #fff)", border: "1px solid var(--border)",
      borderRadius: 4, boxShadow: "0 16px 40px rgba(16,24,40,0.18)", fontFamily: FG, overflow: "hidden",
    }}>
      {/* header */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", padding: "12px 14px", borderBottom: "1px solid var(--border)", gap: 10 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <span style={{ fontSize: 13, fontWeight: 700, color: "var(--foreground)" }}>Jurisdiction</span>
          <span style={{ fontSize: 11.5, color: "var(--muted-foreground)" }}>Set the operational area of responsibility</span>
        </div>
        <button onClick={onClose} style={{ width: 26, height: 26, borderRadius: 4, border: "1px solid var(--border)", background: "var(--card)", color: "var(--muted-foreground)", cursor: "pointer", display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <X style={{ width: 13, height: 13 }} />
        </button>
      </div>

      {/* fields — 2 columns */}
      <div style={{ padding: "12px 14px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px 12px", maxHeight: 320, overflowY: "auto" }}>
        {JURISDICTION_FIELDS.map(({ key, label }) => (
          <div key={key} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <label style={{ fontSize: 11, fontWeight: 600, color: "var(--card-foreground)" }}>{label}</label>
            <SearchSelect
              value={local[key] || ""}
              onChange={(v) => handleChange(key, v)}
              options={JURISDICTION_OPTIONS[key] || []}
              placeholder="Search…"
            />
          </div>
        ))}
      </div>

      {/* footer */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 8, padding: "10px 14px", borderTop: "1px solid var(--border)" }}>
        <button onClick={onClose} style={{ height: 34, padding: "0 14px", borderRadius: 4, border: "1px solid var(--border)", background: "var(--card)", color: "var(--card-foreground)", fontSize: 12, fontWeight: 600, fontFamily: FG, cursor: "pointer" }}>Cancel</button>
        <button onClick={() => onConfirm(local)} style={{ height: 34, padding: "0 14px", borderRadius: 4, border: "none", background: "var(--foreground)", color: "var(--background)", fontSize: 12, fontWeight: 600, fontFamily: FG, cursor: "pointer" }}>Apply</button>
      </div>
    </div>
  );
}

/* ===================================================================
   ALTITUDE BAND WIDGET
   =================================================================== */
const ALTITUDE_BANDS = [
  { id: "near-space", label: "Near-Space Layer", range: "Above 60,000 ft" },
  { id: "high-alt",   label: "High Altitude Layer", range: "30,000 – 60,000 ft" },
  { id: "med-alt",    label: "Medium Altitude Layer", range: "10,000 – 30,000 ft" },
  { id: "low-alt",    label: "Low-Altitude Layer", range: "100 ft – 10,000 ft" },
  { id: "ground",     label: "Ground Layer", range: "0–100 ft AGL" },
];

function AltitudeBandWidget() {
  const [expanded, setExpanded] = useState(true);
  const [activeBand, setActiveBand] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [listHeight, setListHeight] = useState<number | undefined>(undefined);

  // Measure the natural height of the expandable list so we can animate it
  useEffect(() => {
    if (listRef.current) {
      const el = listRef.current;
      el.style.height = "auto";
      setListHeight(el.scrollHeight);
      if (!expanded) el.style.height = "0px";
    }
  }, []);

  const secondaryBands = ALTITUDE_BANDS.slice(1);

  return (
    <div
      className="flex flex-col"
      style={{
        width: 172,
        backdropFilter: "blur(11px)",
        backgroundImage: "linear-gradient(145.93deg, rgba(255,255,255,0.76) 1.82%, rgba(245,245,245,0.8) 104.24%)",
        borderRadius: "var(--radius)",
        boxShadow: "0px 4px 12px 0px rgba(112,121,143,0.12)",
        padding: "var(--space-3)",
        fontFamily: FG,
      }}
    >
      {/* Header band — always visible (Near-Space Layer) */}
      <button
        className="flex items-center w-full"
        style={{
          backgroundColor: "rgba(255,255,255,0.81)",
          borderRadius: "var(--radius)",
          padding: "var(--space-2) var(--space-2)",
          gap: "var(--space-3)",
          cursor: "pointer",
          border: "none",
          textAlign: "left",
          fontFamily: FG,
        }}
        onClick={() => setExpanded((p) => !p)}
        title={expanded ? "Collapse altitude bands" : "Expand altitude bands"}
      >
        <div className="flex flex-col flex-1 min-w-0" style={{ gap: 0 }}>
          <span style={{
            fontSize: "var(--text-xs)",
            fontWeight: 600,
            color: "var(--foreground)",
            fontFamily: FG,
            lineHeight: "14px",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}>
            {ALTITUDE_BANDS[0].label}
          </span>
          <span style={{
            fontSize: "var(--text-2xs)",
            fontWeight: "var(--font-weight-medium)" as any,
            color: "var(--muted-foreground)",
            fontFamily: FG,
            lineHeight: "16px",
          }}>
            {ALTITUDE_BANDS[0].range}
          </span>
        </div>
        <div
          className="flex items-center justify-center shrink-0"
          style={{ width: 18, height: 18 }}
        >
          <ChevronRight
            style={{
              width: 14, height: 14,
              color: "var(--muted-foreground)",
              transform: expanded ? "rotate(90deg)" : "rotate(0deg)",
              transition: "transform 200ms ease",
            }}
          />
        </div>
      </button>

      {/* Expandable band list */}
      <div
        ref={listRef}
        style={{
          overflow: "hidden",
          height: expanded ? (listHeight ?? "auto") : 0,
          opacity: expanded ? 1 : 0,
          transition: "height 200ms ease, opacity 150ms ease",
        }}
      >
        <div
          className="flex flex-col"
          style={{
            paddingTop: "var(--space-2)",
            gap: "var(--space-1)",
          }}
        >
          {secondaryBands.map((band) => {
            const isActive = activeBand === band.id;
            return (
              <div
                key={band.id}
                className="flex items-center transition-colors"
                style={{
                  backgroundColor: isActive ? "rgba(255,255,255,0.7)" : "transparent",
                  borderRadius: "var(--radius)",
                  padding: "var(--space-2) var(--space-2)",
                  gap: "var(--space-3)",
                  cursor: "pointer",
                }}
                onClick={() => setActiveBand(isActive ? null : band.id)}
                onMouseEnter={(e) => {
                  if (!isActive) e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.5)";
                }}
                onMouseLeave={(e) => {
                  if (!isActive) e.currentTarget.style.backgroundColor = "transparent";
                }}
              >
                <div className="flex flex-col flex-1 min-w-0" style={{ gap: 0 }}>
                  <span style={{
                    fontSize: "var(--text-xs)",
                    fontWeight: 600,
                    color: "var(--foreground)",
                    fontFamily: FG,
                    lineHeight: "14px",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}>
                    {band.label}
                  </span>
                  <span style={{
                    fontSize: "var(--text-2xs)",
                    fontWeight: "var(--font-weight-medium)" as any,
                    color: "var(--muted-foreground)",
                    fontFamily: FG,
                    lineHeight: "16px",
                  }}>
                    {band.range}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}


/* ===================================================================
   ASSETS & ENEMY PANELS — right-rail card lists
   =================================================================== */
/* ─────────────────────────────────────────────────────────────────────
   Status derivation helpers for the friend/foe list panels.
   The map data layers don't carry the inventory's operator/model/status
   fields, so we derive deterministic dummy values keyed by entity id —
   matching the status vocabularies used by the inventory tables.
   ───────────────────────────────────────────────────────────────────── */
function idHash(id: string): number {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = ((h << 5) - h + id.charCodeAt(i)) | 0;
  return Math.abs(h);
}

const DUMMY_OPERATORS = ["Lt R. Sharma", "Capt P. Mehta", "Lt N. Singh", "Sgt A. Pawar", "Maj V. Rao"];
function dummyOperator(id: string): string {
  return DUMMY_OPERATORS[idHash(id) % DUMMY_OPERATORS.length];
}

type StatusFam = import("../shared/StatusBadge").BadgeColorFamily;

function uasStatus(t: { id: string; matchedPlan?: string; hasGcsTelemetry?: boolean }):
  { label: string; color: StatusFam } {
  const r = idHash(t.id) % 5;
  if (r === 0) return { label: "Idle", color: "gray" };
  return { label: "In Flight", color: "success" };
}

function cuasStatus(c: { id: string; status: string }): { label: string; color: StatusFam } {
  if (c.status === "Maintenance" || c.status === "Offline") return { label: "Idle", color: "gray" };
  return idHash(c.id) % 3 === 0
    ? { label: "Active", color: "success" }
    : { label: "Idle", color: "gray" };
}

function sensorStatus(id: string): { label: string; color: StatusFam } {
  const r = idHash(id) % 5;
  if (r === 0) return { label: "Idle", color: "gray" };
  return { label: "Active", color: "success" };
}

const CUAS_MODELS = ["DroneShield RfPatrol", "SkyWall Auto", "AUDS Mk2", "NINJA C-UAS", "Smart Shooter"];
function cuasModelName(id: string): string {
  return CUAS_MODELS[idHash(id) % CUAS_MODELS.length];
}
const SENSOR_MODELS = ["AN/TPQ-53", "Echodyne EchoGuard", "Robin Radar IRIS", "DeTect Harrier", "Squarehead Discovair"];
function sensorModelName(id: string): string {
  return SENSOR_MODELS[idHash(id) % SENSOR_MODELS.length];
}
const UAS_CLASSES = ["Micro", "Mini", "Small", "Medium", "Large"];
function uasClassName(id: string): string { return UAS_CLASSES[idHash(id) % UAS_CLASSES.length]; }
const CUAS_CLASSES = ["Point Defence", "Area Defence", "Mobile", "Layered"];
function cuasClassName(id: string): string { return CUAS_CLASSES[idHash(id) % CUAS_CLASSES.length]; }
const SENSOR_TYPES = ["RADAR", "RF", "EO/IR", "Acoustic", "Multi-sensor"];
function sensorTypeName(id: string): string { return SENSOR_TYPES[idHash(id) % SENSOR_TYPES.length]; }
const CUAS_METHODS = ["RF Jamming", "GPS Spoofing", "DEW", "Kinetic"];
function cuasMethod(id: string): string { return CUAS_METHODS[idHash(id) % CUAS_METHODS.length]; }
function cuasDirective(id: string): string { return idHash(id) % 3 === 0 ? "Weapon Loose" : "Weapon Tight"; }
const FOE_UAS_CLASSES = ["Reconnaissance", "Strike", "Loitering munition", "Surveillance", "ELINT"];
function foeUasClass(id: string): string { return FOE_UAS_CLASSES[idHash(id) % FOE_UAS_CLASSES.length]; }
const FOE_CUAS_CLASSES = ["EW Platform", "AD Battery", "Mobile Jammer", "Integrated"];
function foeCuasClass(id: string): string { return FOE_CUAS_CLASSES[idHash(id) % FOE_CUAS_CLASSES.length]; }
function foePriority(id: string): string { const r = idHash(id) % 3; return r === 0 ? "High" : r === 1 ? "Medium" : "Low"; }
const FOE_TARGETS = ["Pathankot AB · VP", "Amritsar Radar · VP", "Sector 4 · VA", "Bridge Alpha · VP", "Forward HQ · VA"];
function foeThreatTarget(id: string): string {
  const t = FOE_TARGETS[idHash(id) % FOE_TARGETS.length];
  const mins = 2 + (idHash(id) % 12);
  return `${t} · ${mins}m TOT`;
}

/** Foe assessment status: Tentative / Assessed / Confirmed (from confidence). */
function foeStatus(confidence: number): { label: string; color: StatusFam } {
  if (confidence >= 0.85) return { label: "Confirmed", color: "error" };
  if (confidence >= 0.65) return { label: "Assessed", color: "warning" };
  return { label: "Tentative", color: "gray" };
}

/** Foe intel source type, derived deterministically where the map lacks it. */
const FOE_SOURCES = ["SIGINT", "IMINT", "HUMINT", "OSINT", "Fused track"];
function foeSourceType(id: string): string {
  return FOE_SOURCES[idHash(id) % FOE_SOURCES.length];
}

function AssetsPanel({ onClose, onOpenEntity }: {
  onClose: () => void;
  onOpenEntity: (kind: "uas" | "cuas" | "sensor" | "enemy-uas" | "enemy-cuas", id: string) => void;
}) {
  // Friendly assets on this side of the border: C-UAS, UAS tracks, and sensors.
  const cuas = cuasInventory;
  const friendlyUas = tracks.filter((t) => t.classification === "Friendly");
  const vavp = vulnerablePoints.length + vulnerableAreas.length;
  type AssetFilter = "UAS" | "C-UAS" | "Sensors" | "VA/VP";
  const [filter, setFilter] = useState<AssetFilter>("UAS");
  const showCuas    = filter === "C-UAS";
  const showUas     = filter === "UAS";
  const showSensors = filter === "Sensors";
  const showVaVp    = filter === "VA/VP";
  return (
    <PanelShell title="Friendly"
      subtitle={`${cuas.length} C-UAS · ${friendlyUas.length} UAS · ${sensors.length} Sensors · ${vavp} VA/VP`}
      accent="#10b981" hideIcon onClose={onClose}>
      <PanelFilters
        options={[
          { id: "UAS",     count: friendlyUas.length },
          { id: "C-UAS",   count: cuas.length },
          { id: "Sensors", count: sensors.length },
          { id: "VA/VP",   count: vavp },
        ]}
        active={filter}
        onPick={(id) => setFilter(id as AssetFilter)}
        accent="#10b981"
      />
      {showCuas && (
      <PanelGroup title="C-UAS" count={cuas.length} hideHeader>
        {cuas.map((c) => (
          <EntityCard key={c.id}
            title={c.name}
            subtitle={c.id}
            status={cuasStatus(c)} accent="#10b981"
            onClick={() => onOpenEntity("cuas", c.id)}
            rows={[
              { k: "Class",     v: cuasClassName(c.id) },
              { k: "Location",  v: fmtLatLng(c.lat, c.lng) },
              { k: "Method",    v: cuasMethod(c.id) },
              { k: "Directive", v: cuasDirective(c.id) },
              { k: "Operator",  v: `${c.id.slice(-4)} · ${dummyOperator(c.id)}` },
            ]}
          />
        ))}
      </PanelGroup>
      )}
      {showUas && (
      <PanelGroup title="UAS" count={friendlyUas.length} hideHeader>
        {friendlyUas.length === 0 && <EmptyHint>No friendly UAS in the air right now.</EmptyHint>}
        {friendlyUas.map((t) => (
          <EntityCard key={t.id}
            title={t.callsign ? `${t.callsign} · ${t.id}` : t.id}
            subtitle={t.id}
            status={uasStatus(t)} accent="#10b981"
            onClick={() => onOpenEntity("uas", t.id)}
            rows={[
              { k: "Class",     v: uasClassName(t.id) },
              { k: "Location",  v: fmtLatLng(t.lat, t.lng) },
              { k: "Altitude",  v: `${t.altM.toFixed(0)} m AGL` },
              { k: "Movement",  v: `${t.speedKmh.toFixed(0)} km/h · ${t.headingDeg.toFixed(0)}°` },
              { k: "Operator",  v: `${t.id.slice(-4)} · ${dummyOperator(t.id)}` },
            ]}
          />
        ))}
      </PanelGroup>
      )}
      {showSensors && (
      <PanelGroup title="Sensors" count={sensors.length} hideHeader>
        {sensors.map((s) => {
          const sh = sensorHealthFor(s.id);
          return (
            <EntityCard key={s.id}
              title={s.name}
              subtitle={s.id}
              status={sensorStatus(s.id)} accent="#10b981"
              onClick={() => onOpenEntity("sensor", s.id)}
              rows={[
                { k: "Type",      v: sensorTypeName(s.id) },
                { k: "Location",  v: fmtLatLng(s.lat, s.lng) },
                { k: "Operator",  v: `${s.id.slice(-4)} · ${dummyOperator(s.id)}` },
              ]}
            />
          );
        })}
      </PanelGroup>
      )}
      {showVaVp && (
      <PanelGroup title="VA/VP" count={vavp} hideHeader>
        {vulnerablePoints.map((p) => (
          <EntityCard key={p.id}
            title={p.name}
            subtitle={p.id}
            status={{ label: p.criticality, color: critFamily(p.criticality) }} accent="#10b981"
            rows={[
              { k: "Kind",        v: "Vulnerable Point" },
              { k: "Category",    v: p.category },
              { k: "Criticality", v: p.criticality },
              { k: "Location",    v: fmtLatLng(p.lat, p.lng) },
            ]}
          />
        ))}
        {vulnerableAreas.map((a) => {
          const c = polyCentroid(a.polygon);
          return (
            <EntityCard key={a.id}
              title={a.name}
              subtitle={a.id}
              status={{ label: a.criticality, color: critFamily(a.criticality) }} accent="#10b981"
              rows={[
                { k: "Kind",        v: "Vulnerable Area" },
                { k: "Criticality", v: a.criticality },
                { k: "Centroid",    v: fmtLatLng(c.lat, c.lng) },
              ]}
            />
          );
        })}
      </PanelGroup>
      )}
    </PanelShell>
  );
}

/** Average of a polygon's vertices — used to show a VA's centre point. */
function polyCentroid(poly: { lat: number; lng: number }[]): { lat: number; lng: number } {
  const n = poly.length || 1;
  return {
    lat: poly.reduce((s, p) => s + p.lat, 0) / n,
    lng: poly.reduce((s, p) => s + p.lng, 0) / n,
  };
}

/** Criticality → status badge colour family. */
function critFamily(c: string): import("../shared/StatusBadge").BadgeColorFamily {
  return c === "Critical" ? "error" : c === "High" ? "warning" : c === "Medium" ? "info" : "gray";
}

/* =====================================================================
   DECISION PANEL — consolidated Tasks + Warnings, For Me / My Team
   =====================================================================
   Single side panel that surfaces everything the operator needs to act
   on. Per the operations brief:
     • For Me  → Tasks have Review + one lifecycle action
                 (Accept task / Start task / End task); AAR is done
                 from the Tasks table, never here.
                 Warnings have Acknowledge · Review
     • My Team → Tasks have Review + Abort (only while not accepted)
                 Warnings have Review
   A sub-tab toggles between Tasks and Warnings within a scope so the
   operator can see both feeds without opening two panels. */
type AlertScope = "for-me" | "my-team";
type DecisionKind = "tasks" | "warnings";

function DecisionPanel({ onClose, initialScope = "for-me", onReview }: {
  onClose: () => void;
  initialScope?: AlertScope;
  /** Review a task/warning → open its threat detail side panel (incl. tasking). */
  onReview?: (threatId: string) => void;
}) {
  const scope: AlertScope = initialScope;
  const [kind, setKind]   = useState<DecisionKind>("tasks");

  type TaskRow = { id: string; state: string; threatId: string; threatModel: string; payload: string; target: string; totSec: number; cuas?: string; assignee?: string };
  type WarningRow = { id: string; readStatus: string; threatId: string; threatModel: string; payload: string; target: string; assignee?: string };
  const tasksByScope: Record<AlertScope, TaskRow[]> = {
    "for-me": [
      { id: "TS0184", state: "Dispatched", threatId: "TH4421", threatModel: "DJI Matrice 300",    payload: "Yes · Explosive", target: "Pathankot AB · VP",   totSec: 95,  cuas: "CU0001 · DroneShield" },
      { id: "TS0185", state: "Active",     threatId: "TH3107", threatModel: "Bayraktar TB2",      payload: "Unknown",         target: "VP Cluster B · VP",    totSec: 110, cuas: "CU0003 · SkyWall Auto" },
      { id: "TS0186", state: "Upcoming",   threatId: "TH2298", threatModel: "Unknown quadcopter", payload: "No",              target: "Sector 4 · VA",        totSec: 60,  cuas: "CU0002 · AUDS Mk2" },
    ],
    "my-team": [
      { id: "TS0191", state: "Dispatching", threatId: "TH5510", threatModel: "Orlan-10",     payload: "Yes · ISR",       target: "Adampur AB · VP",    totSec: 18,  assignee: "Op. R. Nair · CU0004" },
      { id: "TS0192", state: "Active",      threatId: "TH5520", threatModel: "DJI Mavic 3",  payload: "Unknown",         target: "Convoy Bravo · VA",  totSec: 100, assignee: "Op. V. Reddy · CU0001" },
      { id: "TS0193", state: "Completed",   threatId: "TH5530", threatModel: "Shahed-136",   payload: "Yes · Munition",  target: "Mukerian Power · VP", totSec: 75,  assignee: "Op. A. Bose · CU0003" },
    ],
  };
  const warningsByScope: Record<AlertScope, WarningRow[]> = {
    "for-me": [
      { id: "WN0031", readStatus: "Unread", threatId: "TH4421", threatModel: "DJI Matrice 300",    payload: "Yes · Explosive", target: "Pathankot AB · VP" },
      { id: "WN0032", readStatus: "Read",   threatId: "TH3107", threatModel: "Bayraktar TB2",      payload: "Unknown",         target: "VP Cluster B · VP" },
      { id: "WN0033", readStatus: "Unread", threatId: "TH2298", threatModel: "Unknown quadcopter", payload: "No",              target: "Sector 4 · VA" },
    ],
    "my-team": [
      { id: "WN0041", readStatus: "Unread", threatId: "TH5510", threatModel: "Orlan-10",    payload: "Yes · ISR",  target: "Adampur AB · VP",   assignee: "Op. R. Nair · CU0004" },
      { id: "WN0042", readStatus: "Read",   threatId: "TH5520", threatModel: "DJI Mavic 3", payload: "Unknown",    target: "Convoy Bravo · VA", assignee: "Op. V. Reddy · CU0001" },
    ],
  };

  // Task lifecycle state: Accept → Start → End → removed
  const [taskStates, setTaskStates] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    for (const s of Object.values(tasksByScope)) for (const t of s) init[t.id] = t.state;
    return init;
  });
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());
  const [acknowledged, setAcknowledged] = useState<Set<string>>(new Set());

  // Lifecycle: Dispatched/Upcoming → (Accept) → Accepted → (Start) → Active → (End) → removed
  const advanceTask = (id: string) => {
    setTaskStates((prev) => {
      const cur = (prev[id] ?? "").toLowerCase();
      if (cur === "dispatched" || cur === "upcoming" || cur === "dispatching") return { ...prev, [id]: "Accepted" };
      if (cur === "accepted") return { ...prev, [id]: "Active" };
      if (cur === "active") {
        setTimeout(() => setDismissed((d) => new Set(d).add(id)), 0);
        return prev;
      }
      return prev;
    });
  };

  const getCtaLabel = (state: string): string | null => {
    const s = state.toLowerCase();
    if (s === "dispatched" || s === "upcoming" || s === "dispatching") return "Accept task";
    if (s === "accepted") return "Start task";
    if (s === "active") return "End task";
    return null;
  };

  const tasks = tasksByScope[scope].filter((t) => !dismissed.has(t.id));
  const warnings = warningsByScope[scope];
  const counts = { tasks: tasks.length, warnings: warnings.length };

  return (
    <PanelShell
      title={scope === "for-me" ? "My Tasks" : "Team Tasks"}
      subtitle={scope === "for-me" ? "Routed to you" : "Routed to your team"}
      hideIcon flush
      onClose={onClose}>
      <div style={{
        display: "flex", gap: 8,
        padding: "12px 12px",
        borderBottom: "1px solid var(--border)",
        backgroundColor: "var(--card)",
      }}>
        <PanelFilters
          options={[
            { id: "Tasks",    count: counts.tasks },
            { id: "Warnings", count: counts.warnings },
          ]}
          active={kind === "tasks" ? "Tasks" : "Warnings"}
          onPick={(id) => setKind(id === "Tasks" ? "tasks" : "warnings")}
          accent={kind === "tasks" ? "#dc2626" : "#f59e0b"}
        />
      </div>

      <div style={{
        flex: 1, overflowY: "auto",
        padding: "12px 12px",
        display: "flex", flexDirection: "column", gap: 16,
      }}>
        {kind === "tasks" && tasks.length === 0 && (
          <div style={{ padding: "24px 8px", textAlign: "center", fontSize: 12, color: "var(--muted-foreground)" }}>No tasks in this scope.</div>
        )}
        {kind === "tasks" && tasks.map((r) => {
          const accent = "#dc2626";
          const isMy = scope === "for-me";
          const liveState = taskStates[r.id] ?? r.state;
          const cardRows: { label: string; value: string }[] = [
            { label: "Threat",  value: `${r.threatId} · ${r.threatModel}` },
            { label: "Payload", value: r.payload },
            { label: "Target",  value: r.target },
            ...(isMy
              ? [{ label: "CUAS", value: r.cuas ?? "---" }]
              : [{ label: "Assignee", value: r.assignee ?? "---" }]),
          ];
          const ctaLabel = isMy
            ? (liveState.toLowerCase() === "active" ? "End task" : getCtaLabel(liveState))
            : null;
          return (
            <DecisionCard key={r.id} id={r.id} state={liveState} accent={accent} typeLabel="Task" rows={cardRows} totSec={r.totSec} redBorder>
              <AlertCta label="Review" onClick={() => onReview?.(r.threatId)} />
              {isMy && ctaLabel && (
                <AlertCta label={ctaLabel} primary onClick={() => advanceTask(r.id)} />
              )}
              {!isMy && (() => {
                const s = liveState.toLowerCase();
                if (s === "dispatching" || s === "dispatched") return <AlertCta label="Abort" danger />;
                return null;
              })()}
            </DecisionCard>
          );
        })}
        {kind === "warnings" && warnings.length === 0 && (
          <div style={{ padding: "24px 8px", textAlign: "center", fontSize: 12, color: "var(--muted-foreground)" }}>No warnings in this scope.</div>
        )}
        {kind === "warnings" && warnings.map((r) => {
          const accent = "#f59e0b";
          const isAcked = acknowledged.has(r.id);
          const badgeState = isAcked ? "Acknowledged" : r.readStatus;
          const cardRows: { label: string; value: string }[] = [
            { label: "Threat",  value: `${r.threatId} · ${r.threatModel}` },
            { label: "Payload", value: r.payload },
            { label: "Target",  value: r.target },
          ];
          return (
            <DecisionCard key={r.id} id={r.id} state={badgeState} accent={accent} typeLabel="Warning" rows={cardRows}>
              {!isAcked && <AlertCta label="Acknowledge" primary onClick={() => setAcknowledged((s) => new Set(s).add(r.id))} />}
              <AlertCta label="Review" onClick={() => onReview?.(r.threatId)} />
            </DecisionCard>
          );
        })}
      </div>
    </PanelShell>
  );
}

function DecisionCard({ id, state, accent, typeLabel, rows, totSec, redBorder, children }: {
  id: string; state: string; accent: string; typeLabel: string;
  rows: { label: string; value: string }[]; totSec?: number; redBorder?: boolean; children: React.ReactNode;
}) {
  return (
    <div style={{
      backgroundColor: "var(--card)", borderRadius: 4,
      border: redBorder ? "1px solid #F04438" : "1px solid var(--border)", boxShadow: "0 8px 16px rgba(16,24,40,0.10)",
      fontFamily: FG,
    }}>
      <div style={{ padding: "12px 12px", display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{
          display: "inline-flex", alignItems: "center", padding: "4px 12px",
          borderRadius: "var(--radius-tag)", backgroundColor: `${accent}14`,
          border: `1px solid ${accent}30`, lineHeight: 1,
        }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: accent }}>{typeLabel}</span>
          <span style={{ fontSize: 12, fontWeight: 600, color: accent, opacity: 0.45, margin: "0 4px" }}>/</span>
          <span style={{ fontSize: 12, fontWeight: 600, color: "var(--foreground)" }}>{id}</span>
        </span>
        <div style={{ flex: 1 }} />
        <StatusBadge label={state} color={statusToColor(state)} />
      </div>
      <div style={{ padding: "12px 12px 0", borderTop: "1px solid #EAECF0" }}>
        {rows.map((cr) => (
          <div key={cr.label} style={{
            display: "flex", alignItems: "baseline", justifyContent: "space-between",
            padding: "8px 0", gap: 16,
          }}>
            <span style={{ fontSize: 12, fontWeight: 500, color: "var(--muted-foreground)", flexShrink: 0 }}>{cr.label}</span>
            <span style={{ fontSize: 12, fontWeight: 600, color: "var(--foreground)", textAlign: "right", minWidth: 0 }}>{cr.value}</span>
          </div>
        ))}
      </div>
      {totSec != null && totSec > 0 && (
        <div style={{ padding: "8px 12px 0" }}>
          <div style={{ borderRadius: 4, border: "1px solid #EAECF0", padding: "12px 12px", display: "flex", flexDirection: "column", gap: 8 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: accent }}>Time on target</span>
              <span style={{ fontSize: 12, fontWeight: 700, color: accent, fontVariantNumeric: "tabular-nums" }}>
                {`${Math.floor(totSec / 60)}:${String(totSec % 60).padStart(2, "0")}`}
              </span>
            </div>
            <div style={{ height: 4, borderRadius: 2, overflow: "hidden", backgroundColor: "#EAECF0" }}>
              <div style={{ height: "100%", borderRadius: 2, backgroundColor: accent, width: `${Math.min(100, Math.max(6, 100 - (totSec / 120) * 100))}%` }} />
            </div>
          </div>
        </div>
      )}
      <div style={{ margin: "12px 12px 0", borderTop: "1px solid #EAECF0" }} />
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8, padding: "12px 12px 12px" }}>
        {children}
      </div>
    </div>
  );
}

function AlertCta({ label, primary, danger, onClick }: { label: string; primary?: boolean; danger?: boolean; onClick?: () => void }) {
  const color  = danger ? "#F04438" : primary ? "#17B26A" : "var(--foreground)";
  const border = danger ? "rgba(240,68,56,0.3)" : primary ? "rgba(23,178,106,0.3)" : "#EAECF0";
  return (
    <button
      onClick={onClick ?? (() => {})}
      style={{
        height: 28, padding: "0 12px", borderRadius: "var(--radius-button)",
        border: `1px solid ${border}`,
        backgroundColor: "transparent",
        color,
        cursor: "pointer", whiteSpace: "nowrap",
        fontFamily: FG, fontSize: 12, fontWeight: 500,
        transition: "all 140ms ease",
      }}>
      {label}
    </button>
  );
}

function EnemyPanel({ onClose, onOpenEntity }: {
  onClose: () => void;
  onOpenEntity: (kind: "uas" | "cuas" | "sensor" | "enemy-uas" | "enemy-cuas", id: string) => void;
}) {
  // Adversary side: hostile UAS that have crossed (or are inbound) + simulated
  // enemy C-UAS sitting outside the border. Fall back to a small seed set so
  // the Enemy → UAS list always shows a few contacts.
  const SEED_ENEMY_UAS: any[] = [
    { id: "FO4421", uasType: "DJI Matrice 300", classification: "Foe",     altM: 720,  speedKmh: 96,  headingDeg: 215, confidence: 0.92, lat: 32.41, lng: 74.92 },
    { id: "FO3107", uasType: "Bayraktar TB2",   classification: "Foe",     altM: 1850, speedKmh: 130, headingDeg: 240, confidence: 0.81, lat: 32.33, lng: 74.78 },
    { id: "UN2298", uasType: "Unknown quadcopter", classification: "Unknown", altM: 240,  speedKmh: 42,  headingDeg: 180, confidence: 0.58, lat: 32.27, lng: 75.05 },
  ];
  const liveHostile = tracks.filter((t) => t.classification === "Foe" || t.classification === "Unknown");
  const hostileUas = liveHostile.length > 0 ? liveHostile : SEED_ENEMY_UAS;
  const enemyCuas: Array<{ id: string; name: string; lat: number; lng: number; range: number; method: string; status: "Active" | "Suspected" }> = [
    { id: "EC0001", name: "Pak Bn HQ EW",     lat: 32.482, lng: 74.535, range: 12, method: "RF Jamming",     status: "Active" },
    { id: "EC0002", name: "Forward AD post",  lat: 32.265, lng: 74.978, range:  8, method: "Kinetic",        status: "Active" },
    { id: "EC0003", name: "Radar mast (mob.)", lat: 32.330, lng: 74.348, range: 25, method: "Surveillance",   status: "Suspected" },
    { id: "EC0004", name: "Mobile EW van",    lat: 32.260, lng: 74.671, range: 10, method: "GNSS Spoofing",  status: "Suspected" },
  ];
  const enemySensors: Array<{ id: string; name: string; lat: number; lng: number; type: string; confidence: number }> = [
    { id: "ES0001", name: "Border RADAR post",   lat: 32.450, lng: 74.510, type: "RADAR",    confidence: 0.88 },
    { id: "ES0002", name: "Forward EO/IR mast",  lat: 32.310, lng: 74.890, type: "EO/IR",    confidence: 0.72 },
    { id: "ES0003", name: "Mobile RF scanner",   lat: 32.285, lng: 74.620, type: "RF",       confidence: 0.60 },
  ];
  const enemyVps = getEnemyVps();
  const enemyVas = getEnemyVas();
  const foeVaVp = enemyVps.length + enemyVas.length;
  type EnemyFilter = "UAS" | "C-UAS" | "Sensors" | "VA/VP";
  const [filter, setFilter] = useState<EnemyFilter>("UAS");
  const showUas     = filter === "UAS";
  const showCuas    = filter === "C-UAS";
  const showSensors = filter === "Sensors";
  const showVaVp    = filter === "VA/VP";
  return (
    <PanelShell title="Foe" subtitle={`${hostileUas.length} UAS · ${enemyCuas.length} C-UAS · ${enemySensors.length} Sensors · ${foeVaVp} VA/VP`} accent="#dc2626" hideIcon onClose={onClose}>
      <PanelFilters
        options={[
          { id: "UAS",     count: hostileUas.length },
          { id: "C-UAS",   count: enemyCuas.length },
          { id: "Sensors", count: enemySensors.length },
          { id: "VA/VP",   count: foeVaVp },
        ]}
        active={filter}
        onPick={(id) => setFilter(id as EnemyFilter)}
        accent="#dc2626"
      />
      {showUas && (
      <PanelGroup title="UAS" count={hostileUas.length} hideHeader>
        {hostileUas.length === 0 && <EmptyHint>No hostile UAS in the picture right now.</EmptyHint>}
        {hostileUas.map((t) => {
          const conf = t.confidence ?? 0.7;
          const vpVa = foeThreatTarget(t.id);
          return (
          <EntityCard key={t.id}
            title={t.id}
            subtitle={t.uasType}
            status={foeStatus(conf)} accent="#dc2626"
            onClick={() => onOpenEntity("enemy-uas", t.id)}
            rows={[
              { k: "Class",     v: foeUasClass(t.id) },
              { k: "Priority",  v: foePriority(t.id) },
              { k: "Location",  v: fmtLatLng(t.lat, t.lng) },
              { k: "Altitude",  v: `${t.altM.toFixed(0)} m AGL` },
              { k: "Movement",  v: `${t.speedKmh.toFixed(0)} km/h · ${t.headingDeg.toFixed(0)}°` },
              { k: "Targets",   v: vpVa },
            ]}
          />
          );
        })}
      </PanelGroup>
      )}
      {showCuas && (
      <PanelGroup title="C-UAS" count={enemyCuas.length} hideHeader>
        {enemyCuas.map((c) => {
          const conf = c.status === "Active" ? 0.9 : 0.65;
          return (
          <EntityCard key={c.id}
            title={c.name}
            subtitle={c.id}
            status={foeStatus(conf)} accent="#dc2626"
            onClick={() => onOpenEntity("enemy-cuas", c.id)}
            rows={[
              { k: "Class",      v: foeCuasClass(c.id) },
              { k: "Location",   v: fmtLatLng(c.lat, c.lng) },
              { k: "Method",     v: c.method },
              { k: "Confidence", v: confidenceBand(conf) },
            ]}
          />
          );
        })}
      </PanelGroup>
      )}
      {showSensors && (
      <PanelGroup title="Sensors" count={enemySensors.length} hideHeader>
        {enemySensors.map((s) => (
          <EntityCard key={s.id}
            title={s.name}
            subtitle={s.id}
            status={foeStatus(s.confidence)} accent="#dc2626"
            rows={[
              { k: "Type",       v: s.type },
              { k: "Location",   v: fmtLatLng(s.lat, s.lng) },
              { k: "Confidence", v: confidenceBand(s.confidence) },
            ]}
          />
        ))}
      </PanelGroup>
      )}
      {showVaVp && (
      <PanelGroup title="VA/VP" count={foeVaVp} hideHeader>
        {enemyVps.map((p) => (
          <EntityCard key={p.id}
            title={p.name}
            subtitle={p.id}
            status={foeStatus(p.confidence)} accent="#dc2626"
            rows={[
              { k: "Kind",       v: "Vulnerable Point" },
              { k: "Type",       v: p.type },
              { k: "Location",   v: fmtLatLng(p.lat, p.lng) },
              { k: "Confidence", v: confidenceBand(p.confidence) },
              { k: "Source",     v: p.sourceType },
            ]}
          />
        ))}
        {enemyVas.map((a) => {
          const c = polyCentroid(a.polygon);
          return (
            <EntityCard key={a.id}
              title={a.name}
              subtitle={a.id}
              status={foeStatus(a.confidence)} accent="#dc2626"
              rows={[
                { k: "Kind",       v: "Vulnerable Area" },
                { k: "Type",       v: a.type },
                { k: "Centroid",   v: fmtLatLng(c.lat, c.lng) },
                { k: "Confidence", v: confidenceBand(a.confidence) },
                { k: "Source",     v: a.sourceType },
              ]}
            />
          );
        })}
      </PanelGroup>
      )}
    </PanelShell>
  );
}

/**
 * EnemyDetailDrawer — opens when an Enemy UAS/C-UAS card is clicked.
 * Surfaces estimated location, range, type, confidence, source.
 * Re-uses the shared DetailDrawer primitive used by Inventory + Reports.
 */
/** Deterministic C-UAS tasks raised against a foe UAS — used as a demo fallback
 *  when no live engagement directive references this track. */
function foeTasks(id: string): { id: string; state: string; target?: string }[] {
  const states = ["Dispatched", "Active", "Upcoming", "AARPending", "Completed"];
  const targets = ["Adampur AB · VP", "Pathankot AB · VP", "Jalandhar Cantt · VA"];
  const count = 1 + (idHash(id + "n") % 2); // 1–2 tasks
  return Array.from({ length: count }, (_, j) => ({
    id: `DR${1000 + (idHash(id + "t" + j) % 9000)}`,
    state: states[idHash(id + "s" + j) % states.length],
    target: targets[idHash(id + "g" + j) % targets.length],
  }));
}

/** Task pill — C-UAS directive against a threat, with a state-coloured dot.
 *  Clickable → opens the task detail. */
function TaskPill({ id, state, target, onClick }: { id: string; state: string; target?: string; onClick?: () => void }) {
  const dot = state === "Completed" ? "#10B981"
            : state === "Active" || state === "AARPending" ? "#F59E0B"
            : state === "Rejected" || state === "Aborted" ? "#DC2626"
            : state === "Dispatched" ? "#6172F3"
            : "#667085"; // Draft / Upcoming
  return (
    <button onClick={onClick} title={target ? `${id} · ${state} → ${target}` : `${id} · ${state}`} style={{
      display: "inline-flex", alignItems: "center", gap: 7, padding: "5px 10px", borderRadius: 4,
      border: "1px solid var(--border)", background: "var(--card)", cursor: onClick ? "pointer" : "default",
      fontSize: 12, fontWeight: 600, color: "var(--foreground)", fontFamily: FG,
      fontVariantNumeric: "tabular-nums",
    }}>
      <span style={{ width: 7, height: 7, borderRadius: 999, backgroundColor: dot, flexShrink: 0 }} />
      {id}
      <span style={{ color: "var(--muted-foreground)", fontWeight: 500 }}>· {state}</span>
    </button>
  );
}

function EnemyDetailDrawer({ kind, id, onClose }: {
  kind: "uas" | "cuas";
  id: string;
  onClose: () => void;
}) {
  const navigate = useNavigate();

  // Foe UAS → render the SAME threat panel as the Reports page (shared
  // ThreatDetail + DetailHeader), so the map and Reports threat views are
  // identical. C-UAS keeps its own capability panel below.
  if (kind === "uas") {
    const dirs = getDirectives();
    const d = dirs.find((x) => x.threatTrackId === id) ?? dirs[labelNum(id) % (dirs.length || 1)];
    if (d) {
      const liveU = tracks.find((t) => t.id === id);
      const thLabel = `TH-${labelNum(id)}`;
      const row = makeThreatRow(d, {
        id,
        thId: thLabel,
        ...(liveU?.uasType ? { uasType: liveU.uasType, name: `${liveU.uasType} → ${d.snapshot.targetName}` } : {}),
      });
      return (
        <DetailDrawer width={736} onClose={onClose}>
          <DetailHeader
            title={`Threat · ${thLabel}`}
            subtitle={row.name}
            actions={<StatusBadge label={row.payload.state} color={statusFamily(row.payload.state)} />}
            onClose={onClose}
          />
          <DetailBody><ThreatDetail row={row} /></DetailBody>
        </DetailDrawer>
      );
    }
  }

  // The Enemy panel's CUAS roster is in-memory in this file. Re-build a
  // deterministic lookup so this drawer doesn't depend on prop drilling.
  const enemyCuasSeed: Record<string, {
    name: string; lat: number; lng: number; range: number; method: string;
    status: "Active" | "Suspected"; sourceType: string; lastAssessedAgoH: number;
    notes: string;
  }> = {
    "EC0001": { name: "Pak Bn HQ EW",      lat: 32.482, lng: 74.535, range: 12, method: "RF Jamming",     status: "Active",    sourceType: "SIGINT", lastAssessedAgoH: 2,  notes: "Confirmed active jammer at cross-border Bn HQ." },
    "EC0002": { name: "Forward AD post",   lat: 32.265, lng: 74.978, range:  8, method: "Kinetic",        status: "Active",    sourceType: "HUMINT", lastAssessedAgoH: 1,  notes: "Confirmed forward AD post." },
    "EC0003": { name: "Radar mast (mob.)",  lat: 32.330, lng: 74.348, range: 25, method: "Surveillance",   status: "Suspected", sourceType: "IMINT",  lastAssessedAgoH: 6,  notes: "Mobile radar mast — suspected surveillance role." },
    "EC0004": { name: "Mobile EW van",     lat: 32.260, lng: 74.671, range: 10, method: "GNSS Spoofing",  status: "Suspected", sourceType: "OSINT",  lastAssessedAgoH: 12, notes: "Suspected GNSS spoofer based on RF anomaly pattern." },
  };

  const live = tracks.find((t) => t.id === id);
  const cuas = kind === "cuas" ? enemyCuasSeed[id] : undefined;
  // C-UAS tasks raised against this threat track (shown as pills). Prefer live
  // directives; fall back to deterministic demo tasks so foe UAS always show tasking.
  const liveTasks = getDirectives().filter((d) => d.threatTrackId === id)
    .map((d) => ({ id: d.id, state: d.state as string, target: d.snapshot.targetName }));
  const tasks = kind === "uas" ? (liveTasks.length ? liveTasks : foeTasks(id)) : [];
  const title = kind === "uas" ? `Enemy UAS · ${id}` : `Enemy C-UAS · ${id}`;
  const subtitle = kind === "uas"
    ? (live?.uasType ?? "Unidentified airborne contact")
    : (cuas?.name ?? "Assessed cross-border placement");
  // Foe assessment Status — Tentative / Assessed / Confirmed.
  const foeConfidence = kind === "uas"
    ? (live?.confidence ?? 0.7)
    : (cuas?.status === "Active" ? 0.9 : 0.65);
  const status: { label: string; color: import("../shared/StatusBadge").BadgeColorFamily } =
    kind === "cuas" && cuas
      ? (cuas.status === "Active"
          ? { label: "Confirmed", color: "error" }
          : { label: "Assessed", color: "warning" })
      : foeStatus(foeConfidence);
  const category = kind === "uas"
    ? (live?.classification === "Foe" ? "Hostile UAS" : "Unknown UAS")
    : "Enemy C-UAS";
  const sourceType = kind === "cuas" ? (cuas?.sourceType ?? foeSourceType(id)) : foeSourceType(id);

  return (
    <DetailDrawer width={736} onClose={onClose}>
      <DetailHeader
        title={title}
        subtitle={subtitle}
        actions={<StatusBadge label={status.label} color={status.color} />}
        onClose={onClose}
      />
      <DetailBody>
        <DetailSection title="Identification">
          <KV k="Record ID"      v={id} />
          <KV k="Status"         v={status.label} />
          <KV k="Category"       v={category} />
          <KV k="Designation"    v={subtitle} />
          {kind === "uas" && live?.uasType && <KV k="Type"           v={live.uasType} />}
          {kind === "cuas" && cuas?.method && <KV k="Effect / Method" v={cuas.method} />}
        </DetailSection>

        {kind === "uas" && (
          <DetailSection title="Tasking">
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {tasks.length === 0 ? (
                <span style={{
                  display: "inline-flex", alignItems: "center", padding: "5px 10px", borderRadius: 4,
                  border: "1px solid var(--border)", background: "var(--secondary, #F9FAFB)",
                  fontSize: 12, fontWeight: 600, color: "var(--muted-foreground)", fontFamily: FG,
                }}>No tasks raised</span>
              ) : tasks.map((d) => <TaskPill key={d.id} id={d.id} state={d.state} target={d.target} onClick={() => navigate("/tasks", { state: { taskId: d.id } })} />)}
            </div>
          </DetailSection>
        )}

        <DetailSection title="Estimated location">
          {kind === "uas" && live ? (
            <>
              <KV k="Latitude"   v={`${live.lat.toFixed(5)}°`} />
              <KV k="Longitude"  v={`${live.lng.toFixed(5)}°`} />
              <KV k="Altitude"   v={`${live.altM.toFixed(0)} m AGL`} />
              <KV k="Heading"    v={`${live.headingDeg.toFixed(0)}°`} />
              <KV k="Speed"      v={`${live.speedKmh.toFixed(0)} km/h`} />
            </>
          ) : kind === "cuas" && cuas ? (
            <>
              <KV k="Latitude"        v={`${cuas.lat.toFixed(5)}°`} />
              <KV k="Longitude"       v={`${cuas.lng.toFixed(5)}°`} />
              <KV k="Effect radius"   v={`${cuas.range} km`} />
              <KV k="Border distance" v="Cross-border (assessed)" />
            </>
          ) : (
            <div style={{ fontSize: 12, color: "var(--muted-foreground)" }}>No location data available.</div>
          )}
        </DetailSection>

        {kind === "uas" && (
          <DetailSection title="Kinematics & classification">
            <KV k="Classification"      v={live?.classification ?? "Unknown"} />
            <KV k="Confidence"          v={live ? `${confidenceBand(live.confidence ?? 0.7)}` : "—"} />
            <KV k="Sensor contributors" v={live?.sources?.join(" · ") ?? "—"} />
            <KV k="Predicted path"      v={live?.predictedPath?.length ? `${live.predictedPath.length} pts` : "—"} />
          </DetailSection>
        )}

        {kind === "cuas" && cuas && (
          <DetailSection title="Capability">
            <KV k="Type"          v={cuas.method} />
            <KV k="Effect radius" v={`${cuas.range} km`} />
            <KV k="Effect band"   v={cuas.method.includes("RF") ? "2.4 / 5.8 GHz (est.)"
                                  : cuas.method.includes("GNSS") ? "L1 / L2"
                                  : cuas.method.includes("Surveillance") ? "X-band radar"
                                  : "Kinetic"} />
            <KV k="Engagement risk" v={cuas.status === "Active" ? "Active threat to friendly UAS" : "Unconfirmed, monitor"} />
          </DetailSection>
        )}

        <DetailSection title="Intelligence">
          <KV k="Status"           v={status.label} />
          <KV k="Confidence"       v={`${Math.round(foeConfidence * 100)}%`} />
          <KV k="Source type"      v={sourceType} />
          <KV k="Source ref"       v={kind === "cuas" ? `${sourceType}-${id}` : `TRK-${id}`} />
          <KV k="Last assessed"    v={
            kind === "cuas" && cuas
              ? new Date(Date.now() - cuas.lastAssessedAgoH * 3600_000).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
              : kind === "uas" && live ? new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : "—"
          } />
          {kind === "cuas" && cuas?.notes && <KV k="Notes" v={cuas.notes} />}
        </DetailSection>
      </DetailBody>
    </DetailDrawer>
  );
}

/** Synthetic sensor-health derivation keyed by sensor id so the demo data
 *  is deterministic across reloads. */
function sensorHealthFor(id: string): { label: string; color: string; healthPct: number; uptimePct: number } {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = ((h << 5) - h + id.charCodeAt(i)) | 0;
  const healthPct = 70 + (Math.abs(h) % 31);          // 70..100
  const uptimePct = 80 + (Math.abs(h >> 3) % 21);     // 80..100
  const label = healthPct >= 95 ? "Healthy"
              : healthPct >= 85 ? "Degraded"
              : "Attention";
  const color = label === "Healthy"  ? "#10b981"
              : label === "Degraded" ? "#f59e0b"
              :                        "#dc2626";
  return { label, color, healthPct, uptimePct };
}

/* — shared shell/group/card primitives for the asset & enemy panels — */
function PanelShell({
  title, subtitle, accent = "#475467", onClose, children, hideIcon = false, flush = false,
}: {
  title: string; subtitle: string; accent?: string;
  onClose: () => void; children: React.ReactNode; hideIcon?: boolean; flush?: boolean;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", fontFamily: FG }}>
      <div style={{
        padding: "14px 12px", borderBottom: "1px solid var(--border)",
        display: "flex", alignItems: "center", gap: 10,
      }}>
        {!hideIcon && (
          <div style={{
            width: 28, height: 28, borderRadius: 4, flexShrink: 0,
            backgroundColor: `${accent}15`, border: `1px solid ${accent}40`,
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <span style={{ width: 8, height: 8, borderRadius: 999, backgroundColor: accent }} />
          </div>
        )}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: "var(--foreground)" }}>{title}</div>
          <div style={{ fontSize: 12, color: "var(--muted-foreground)", marginTop: 1 }}>{subtitle}</div>
        </div>
        <button onClick={onClose} style={{
          width: 28, height: 28, padding: 0, borderRadius: 4, flexShrink: 0,
          border: "1px solid var(--border)", backgroundColor: "var(--card)",
          color: "var(--muted-foreground)", cursor: "pointer",
          display: "inline-flex", alignItems: "center", justifyContent: "center",
        }}><X size={14} /></button>
      </div>
      <div style={{ flex: 1, overflow: "auto", padding: flush ? 0 : "12px 12px",
        display: "flex", flexDirection: "column", gap: flush ? 0 : 16,
        backgroundColor: "var(--background)" }}>
        {children}
      </div>
    </div>
  );
}

function PanelFilters({ options, active, onPick, accent }: {
  options: Array<{ id: string; count: number }>;
  active: string;
  onPick: (id: string) => void;
  accent: string;
}) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
      {options.map((o) => {
        const isActive = active === o.id;
        return (
          <button key={o.id} onClick={() => onPick(o.id)}
            style={{
              display: "inline-flex", alignItems: "center", gap: 8,
              padding: "6px 12px", borderRadius: 4,
              border: isActive ? "1px solid #101828" : "1px solid var(--border)",
              backgroundColor: isActive ? "#101828" : "var(--card)",
              color: isActive ? "#fff" : "var(--foreground)",
              fontFamily: FG, fontSize: 12, fontWeight: 600,
              cursor: "pointer",
            }}>
            {o.id}
            <span style={{
              display: "inline-flex", alignItems: "center", justifyContent: "center",
              minWidth: 18, height: 16, padding: "0 5px", borderRadius: 4,
              backgroundColor: isActive ? "rgba(255,255,255,0.18)" : "var(--secondary)",
              color: isActive ? "#fff" : "var(--muted-foreground)",
              fontSize: 11, fontWeight: 700, lineHeight: 1,
              fontVariantNumeric: "tabular-nums",
            }}>{o.count}</span>
          </button>
        );
      })}
    </div>
  );
}

function PanelGroup({ title, count, children, hideHeader = false }: { title: string; count: number; children: React.ReactNode; hideHeader?: boolean }) {
  return (
    <div>
      {!hideHeader && (
        <div style={{
          display: "flex", alignItems: "center", gap: 8,
          marginBottom: 8,
          fontSize: 12, fontWeight: 700,
          color: "var(--muted-foreground)",
        }}>
          <span>{title}</span>
          <span style={{
            display: "inline-flex", alignItems: "center", justifyContent: "center",
            minWidth: 18, height: 16, padding: "0 5px", borderRadius: 4,
            backgroundColor: "var(--secondary)", color: "var(--muted-foreground)",
            fontSize: 11, fontWeight: 700, lineHeight: 1,
            fontVariantNumeric: "tabular-nums",
          }}>{count}</span>
        </div>
      )}
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>{children}</div>
    </div>
  );
}

function EntityCard({ title, subtitle, status, rows, onClick, accent = "var(--border)" }: {
  title: string; subtitle?: string;
  status: { label: string; color: import("../shared/StatusBadge").BadgeColorFamily };
  rows: Array<{ k: string; v: string }>;
  onClick?: () => void;
  accent?: string;
}) {
  // Exact floating HeroThreatCard shell: 4px radius, accent-tinted border,
  // 0 10px 24px shadow, 12px header / divider / 8px rows — so every map side
  // sheet renders identical cards.
  const borderCol = "var(--border)";
  return (
    <div onClick={onClick}
      style={{
        backgroundColor: "var(--card)",
        border: `1px solid ${borderCol}`, borderRadius: 4,
        boxShadow: "0 8px 16px rgba(16,24,40,0.10)",
        overflow: "hidden",
        cursor: onClick ? "pointer" : "default",
        fontFamily: FG,
      }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "12px 12px" }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: "var(--foreground)",
            overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{title}</div>
          {subtitle && (
            <div style={{ fontSize: 12, color: "var(--muted-foreground)", marginTop: 1,
              overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{subtitle}</div>
          )}
        </div>
        <StatusBadge label={status.label} color={status.color} />
      </div>
      <div style={{
        display: "flex", flexDirection: "column",
        borderTop: "1px solid #EAECF0",
        padding: "12px 12px 8px",
      }}>
        {rows.map((r) => (
          <div key={r.k} style={{
            display: "flex", alignItems: "baseline", justifyContent: "space-between",
            padding: "8px 0", gap: 16,
          }}>
            <span style={{
              fontSize: 12, fontWeight: 500, color: "var(--muted-foreground)",
              flexShrink: 0,
            }}>{r.k}</span>
            <span style={{
              fontSize: 12, fontWeight: 600, color: "var(--foreground)",
              textAlign: "right",
              overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
              minWidth: 0,
            }}>{r.v}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function fmtLatLng(lat: number, lng: number): string {
  return `${lat.toFixed(3)}°, ${lng.toFixed(3)}°`;
}

function EmptyHint({ children }: { children: React.ReactNode }) {
  return (
    <div style={{
      padding: "12px 16px",
      backgroundColor: "var(--card)",
      border: "1px dashed var(--border)", borderRadius: 4,
      fontSize: 12, color: "var(--muted-foreground)",
    }}>{children}</div>
  );
}

/* ===================================================================
   TOOLBAR BUTTON
   =================================================================== */
function ToolbarButton({
  children, active, onClick, title, badge,
}: {
  children: React.ReactNode;
  active?: boolean;
  onClick?: () => void;
  title: string;
  badge?: number;
}) {
  const [hover, setHover] = useState(false);
  return (
    <button
      className="relative flex items-center justify-center"
      aria-label={title}
      style={{
        width: 40, height: 40,
        borderRadius: 4,
        border: active ? "1px solid color-mix(in srgb, #101828 25%, transparent)" : "1px solid transparent",
        backgroundColor: active ? "color-mix(in srgb, #101828 10%, transparent)" : "transparent",
        cursor: "pointer", padding: 0,
        color: active ? "#101828" : "var(--card-foreground)",
        transform: "scale(1)",
        transition: "all 140ms ease",
      }}
      onClick={onClick}
      onMouseEnter={(e) => { setHover(true); if (!active) e.currentTarget.style.backgroundColor = "var(--secondary)"; }}
      onMouseLeave={(e) => { setHover(false); if (!active) e.currentTarget.style.backgroundColor = active ? "color-mix(in srgb, #101828 10%, transparent)" : "transparent"; e.currentTarget.style.transform = "scale(1)"; }}
      onMouseDown={(e) => { e.currentTarget.style.transform = "scale(0.92)"; }}
      onMouseUp={(e) => { e.currentTarget.style.transform = "scale(1)"; }}
    >
      {hover && (
        <span
          style={{
            position: "absolute", bottom: "calc(100% + 10px)", left: "50%", transform: "translateX(-50%)",
            backgroundColor: "#fff", color: "#101828",
            borderRadius: 6, padding: "5px 10px",
            fontSize: 12, fontWeight: 600, fontFamily: FG, whiteSpace: "nowrap",
            boxShadow: "0 6px 16px rgba(16,24,40,0.16), 0 0 0 1px rgba(16,24,40,0.06)",
            pointerEvents: "none", zIndex: 50,
          }}
        >
          {title}
        </span>
      )}
      {children}
      {badge !== undefined && badge > 0 && (
        <span
          style={{
            position: "absolute", top: 2, right: 2,
            width: 16, height: 16, borderRadius: "50%",
            backgroundColor: "var(--destructive)",
            color: "var(--destructive-foreground)",
            fontSize: 8, fontWeight: 600, fontFamily: FG,
            display: "flex", alignItems: "center", justifyContent: "center",
            lineHeight: "1",
            boxShadow: "0 0 0 2px var(--card)",
            animation: "statusBlink 2s infinite",
          }}
        >
          {badge > 9 ? "9+" : badge}
        </span>
      )}
    </button>
  );
}

function ToolbarDivider() {
  return (
    <div
      style={{
        width: 1, height: 28,
        backgroundColor: "var(--border)",
        margin: "0 var(--space-1)",
        flexShrink: 0,
      }}
    />
  );
}

/* ===================================================================
   CAMERA / VIEW CONTROLS POPOVER
   =================================================================== */
function CameraPopover({
  activeTool, onSelectTool, onClose, highlightedEntity, hasActiveThreats,
}: {
  activeTool: CameraTool;
  onSelectTool: (t: CameraTool) => void;
  onClose: () => void;
  highlightedEntity: string | null;
  hasActiveThreats: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [onClose]);

  // Horizontal camera bar — grouped icon controls: rotate · tilt · pan · altitude · zoom.
  const groups: { key: CameraTool; icon: React.ElementType; label: string }[][] = [
    [
      { key: "rotateLeft", icon: RotateCcw, label: "Rotate left" },
      { key: "rotateRight", icon: RotateCw, label: "Rotate right" },
    ],
    [
      { key: "tiltDown", icon: ChevronDown, label: "Tilt down" },
      { key: "tiltUp", icon: ChevronUp, label: "Tilt up" },
    ],
    [
      { key: "panLeft", icon: ChevronLeft, label: "Pan left" },
      { key: "panRight", icon: ChevronRight, label: "Pan right" },
    ],
    [
      { key: "elevDown", icon: SquareArrowDown, label: "Lower altitude" },
      { key: "elevUp", icon: SquareArrowUp, label: "Raise altitude" },
    ],
    [
      { key: "zoomIn", icon: ZoomIn, label: "Zoom in" },
      { key: "zoomOut", icon: ZoomOut, label: "Zoom out" },
    ],
  ];

  return (
    <div
      ref={ref}
      className="absolute"
      style={{ bottom: 92, left: "50%", transform: "translateX(-50%)", zIndex: 18 }}
    >
      <div
        style={{
          display: "flex", alignItems: "center", gap: 4,
          backgroundColor: "var(--card)", borderRadius: 10, padding: 6,
          boxShadow: "0 8px 32px rgba(0,0,0,0.12), 0 0 0 1px rgba(0,0,0,0.04)",
          fontFamily: FG,
        }}
      >
        {groups.map((group, gi) => (
          <React.Fragment key={gi}>
            {gi > 0 && <div style={{ width: 1, height: 24, backgroundColor: "var(--border)", margin: "0 4px", flexShrink: 0 }} />}
            {group.map((t) => {
              const Icon = t.icon;
              const isActive = activeTool === t.key;
              return (
                <button
                  key={t.key}
                  title={t.label}
                  onClick={() => onSelectTool(t.key)}
                  onMouseEnter={(e) => { if (!isActive) e.currentTarget.style.backgroundColor = "var(--secondary)"; }}
                  onMouseLeave={(e) => { if (!isActive) e.currentTarget.style.backgroundColor = "transparent"; }}
                  style={{
                    width: 40, height: 40, flexShrink: 0,
                    display: "grid", placeItems: "center",
                    borderRadius: 6, border: "none",
                    backgroundColor: isActive ? "color-mix(in srgb, #101828 10%, transparent)" : "transparent",
                    color: isActive ? "#101828" : "var(--card-foreground)",
                    cursor: "pointer", transition: "background-color 140ms ease",
                  }}
                >
                  <Icon style={{ width: 18, height: 18 }} />
                </button>
              );
            })}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}

/* ===================================================================
   TIME + PLACE WIDGET
   =================================================================== */
function TimePlaceWidget({
  timeMode, onToggleMode, placeName = "Jalandhar", scoped = false,
}: {
  timeMode: "Live" | "Replay";
  onToggleMode: () => void;
  placeName?: string;
  scoped?: boolean;
}) {
  const isLive = timeMode === "Live";
  const [now, setNow] = useState(new Date());
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (isLive) {
      setNow(new Date());
      intervalRef.current = setInterval(() => setNow(new Date()), 1000);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [isLive]);

  const [frozenDate] = useState(() => new Date());
  const displayDate = isLive ? now : frozenDate;
  const dateStr = displayDate.toLocaleDateString("en-GB", {
    day: "numeric", month: "long", year: "numeric",
  });
  const timeStr = `${String(displayDate.getHours()).padStart(2, "0")}:${String(displayDate.getMinutes()).padStart(2, "0")} Hrs`;

  return (
    <div
      className="flex items-center"
      style={{
        backdropFilter: "blur(2px)",
        backgroundImage: "linear-gradient(93.33deg, rgba(255,255,255,0.88) 0%, rgba(232,232,232,0.43) 101.31%)",
        borderRadius: "var(--radius-button)",
        border: "1px solid rgba(0,0,0,0.08)",
        boxShadow: "0px 2px 8px 0px rgba(0,0,0,0.08), 0px 1px 3px 0px rgba(0,0,0,0.06)",
        padding: "var(--space-2) var(--space-3)",
        gap: "var(--space-3)",
        fontFamily: FG,
      }}
    >
      {/* Date + Time */}
      <div className="flex items-center" style={{ gap: "var(--space-1)" }}>
        <svg width="13" height="13" viewBox="0 0 13 13" fill="none" style={{ flexShrink: 0, opacity: 0.7 }}>
          <g clipPath="url(#tpw_ck)">
            <path d={svgPaths.p1d11280} stroke="var(--foreground)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.08333" />
            <path d={svgPaths.p2fb53000} stroke="var(--foreground)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.08333" />
          </g>
          <defs><clipPath id="tpw_ck"><rect width="13" height="13" fill="white" /></clipPath></defs>
        </svg>
        <span style={{
          fontSize: "var(--text-xs)", fontWeight: "var(--font-weight-medium)" as any,
          color: "var(--foreground)", fontFamily: FG, lineHeight: "12px", whiteSpace: "nowrap",
        }}>
          {dateStr}, {timeStr}
        </span>
      </div>

      {/* Divider */}
      <div style={{ width: 1, height: 16, backgroundColor: "var(--foreground)", opacity: 0.15, flexShrink: 0 }} />

      {/* Place + status */}
      <div className="flex items-center" style={{ gap: "var(--space-3)" }}>
        <div className="flex items-center" style={{ gap: "var(--space-1)" }}>
          <svg width="13" height="13" viewBox="0 0 13 13" fill="none" style={{ flexShrink: 0, opacity: 0.7 }}>
            <path d={svgPaths.p1d79ab00} stroke="var(--foreground)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.08333" />
            <path d={svgPaths.p37a0d000} stroke="var(--foreground)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.08333" />
          </svg>
          <span style={{
            fontSize: "var(--text-xs)", fontWeight: "var(--font-weight-medium)" as any,
            color: "var(--foreground)", fontFamily: FG, lineHeight: "12px", whiteSpace: "nowrap",
          }}>
            {placeName}
          </span>
          {scoped && (
            <span style={{
              fontSize: "var(--text-3xs)", fontWeight: 600, fontFamily: FG,
              color: "var(--badge-indigo-text)",
              backgroundColor: "var(--badge-indigo-bg)",
              border: "1px solid var(--badge-indigo-border)",
              borderRadius: "var(--radius-button)",
              padding: "0 var(--space-1)",
              lineHeight: "16px", letterSpacing: "0.3px",
            }}>
              Scoped
            </span>
          )}
        </div>

        {/* LIVE / REPLAY badge */}
        {isLive ? (
          <button
            onClick={onToggleMode}
            title="Switch to Replay mode"
            style={{
              display: "flex", alignItems: "center", gap: "var(--space-1)",
              backgroundColor: "var(--badge-success-bg)",
              borderRadius: "var(--radius-button)",
              padding: "0 var(--space-2)", height: 20,
              border: "none", cursor: "pointer",
            }}
          >
            <div style={{
              width: 6, height: 6, borderRadius: 3,
              backgroundColor: "var(--badge-success-text)",
              animation: "tpw-pulse 2s ease-in-out infinite",
            }} />
            <span style={{
              fontSize: "var(--text-2xs)", fontWeight: "var(--font-weight-medium)" as any,
              color: "var(--badge-success-text)", fontFamily: FG,
              letterSpacing: "0.3px", lineHeight: "10px",
            }}>
              Live
            </span>
            {/* tpw-pulse animation defined in /src/styles/index.css */}
          </button>
        ) : (
          <button
            onClick={onToggleMode}
            title="Reset to Live"
            style={{
              display: "flex", alignItems: "center", gap: "var(--space-1)",
              backgroundColor: "var(--badge-info-bg)",
              borderRadius: "var(--radius-button)",
              padding: "0 var(--space-2)", height: 20,
              border: "none", cursor: "pointer",
            }}
          >
            <svg width="8" height="8" viewBox="0 0 8 8" fill="none" style={{ flexShrink: 0 }}>
              <g transform="translate(0.333 0.667)">
                <path d={svgPaths.p31172160} stroke="var(--badge-info-text)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="0.666667" />
              </g>
            </svg>
            <span style={{
              fontSize: "var(--text-2xs)", fontWeight: "var(--font-weight-medium)" as any,
              color: "var(--badge-info-text)", fontFamily: FG,
              letterSpacing: "0.3px", lineHeight: "10px",
            }}>
              Replay
            </span>
          </button>
        )}
      </div>
    </div>
  );
}

/* ProductSidebar is provided by AppLayout — hamburger toggles it via SidebarContext */

/* ===================================================================
   MAP LEGEND PANEL — right side panel, catalog layout
   (left = symbol graphic, right = text). Opened from the toolbar.
   =================================================================== */
function MapLegendPanel({ onClose }: { onClose: () => void }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", fontFamily: FG }}>
      {/* header */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", padding: "14px 12px", borderBottom: "1px solid var(--border)", gap: 10 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <span style={{ fontSize: 14, fontWeight: 700, color: "var(--foreground)" }}>Map legend</span>
          <span style={{ fontSize: 12, color: "var(--muted-foreground)" }}>Every symbol on the 2D / 3D map</span>
        </div>
        <button onClick={onClose} style={{ width: 28, height: 28, borderRadius: 4, border: "1px solid var(--border)", background: "var(--card)", color: "var(--muted-foreground)", cursor: "pointer", display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <X style={{ width: 14, height: 14 }} />
        </button>
      </div>
      {/* catalog body */}
      <div style={{ flex: 1, overflowY: "auto", padding: "12px 12px" }}>
        {LEGEND_CATS.map((cat) => (
          <section key={cat.title} style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 9, fontWeight: 700, letterSpacing: 0.5, textTransform: "uppercase", color: "var(--muted-foreground)", marginBottom: 8 }}>{cat.title}</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {cat.items.map((it) => (
                <div key={it.label} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  {/* graphic (left) */}
                  <span style={{ width: 40, height: 40, flexShrink: 0, borderRadius: 4, background: "var(--secondary, #F9FAFB)", border: "1px solid var(--border)", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
                    <LGlyph color={it.color} glyph={it.glyph} />
                  </span>
                  {/* text (right) */}
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: "var(--foreground)" }}>{it.label}</div>
                    {it.desc && <div style={{ fontSize: 11.5, color: "var(--muted-foreground)" }}>{it.desc}</div>}
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

/* ===================================================================
   LAYERS + LEGEND — combined right-side panel (section cards).
   =================================================================== */
function MapLayersLegendPanel({
  filters, onToggle, onSetMany, activePreset, onApplyPreset, onClose,
}: {
  filters: PilotFilters;
  onToggle: (id: string) => void;
  onSetMany: (partial: PilotFilters) => void;
  activePreset: string | null;
  onApplyPreset: (label: string, filters: PilotFilters) => void;
  onClose: () => void;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", fontFamily: FG }}>
      {/* header */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", padding: "14px 12px", borderBottom: "1px solid var(--border)", gap: 10 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <span style={{ fontSize: 14, fontWeight: 700, color: "var(--foreground)" }}>Layers</span>
          <span style={{ fontSize: 12, color: "var(--muted-foreground)" }}>Toggle a whole section, a preset, or one layer</span>
        </div>
        <button onClick={onClose} style={{ width: 28, height: 28, borderRadius: 4, border: "1px solid var(--border)", background: "var(--card)", color: "var(--muted-foreground)", cursor: "pointer", display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <X style={{ width: 14, height: 14 }} />
        </button>
      </div>

      <div style={{ flex: 1, overflowY: "auto", padding: "12px 12px" }}>
        {/* presets */}
        <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: 0.4, textTransform: "uppercase", color: "var(--muted-foreground)", marginBottom: 8 }}>Presets</div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
          {LAYER_PRESETS.map((p) => {
            const isActive = activePreset === p.label;
            return (
              <button key={p.label} title={p.description}
                onClick={() => onApplyPreset(p.label, p.filters)}
                style={{
                  padding: "6px 12px", borderRadius: 999, fontFamily: FG, fontSize: 12, fontWeight: 600,
                  border: isActive ? "1.5px solid #101828" : "1px solid var(--border)",
                  backgroundColor: isActive ? "rgba(16,24,40,0.06)" : "transparent",
                  color: isActive ? "#101828" : "var(--muted-foreground)", cursor: "pointer", transition: "all 140ms ease",
                }}>
                {p.label}
              </button>
            );
          })}
        </div>

        {/* one card per section */}
        {LAYER_SECTIONS.map((section) => {
          const allOn = section.items.every((it) => filters[it.id]);
          return (
            <div key={section.title} style={{
              backgroundColor: "var(--card)", border: "1px solid var(--border)", borderRadius: 4,
              boxShadow: "0 8px 16px rgba(16,24,40,0.10)", marginBottom: 12, overflow: "hidden", fontFamily: FG,
            }}>
              {/* section header — card title + master toggle (matches EntityCard header) */}
              <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "12px 12px" }}>
                <span style={{ flex: 1, minWidth: 0, fontSize: 14, fontWeight: 700, color: "var(--foreground)" }}>{section.title}</span>
                <ToggleSwitch checked={allOn} onChange={() => onSetMany(Object.fromEntries(section.items.map((it) => [it.id, !allOn])))} />
              </div>
              {/* rows */}
              <div style={{ display: "flex", flexDirection: "column", borderTop: "1px solid #EAECF0", padding: "6px 12px 8px" }}>
                {section.items.map((it) => (
                  <label key={it.id}
                    className="flex items-center cursor-pointer"
                    style={{ gap: 10, padding: "7px 0", transition: "background-color 140ms" }}
                  >
                    <span style={{ width: 28, height: 28, flexShrink: 0, borderRadius: 4, background: "var(--secondary, #F9FAFB)", border: "1px solid var(--border)", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
                      <LGlyph color={it.color} glyph={it.glyph} />
                    </span>
                    <span style={{ flex: 1, minWidth: 0, fontSize: 13, fontWeight: 500, color: "var(--foreground)" }}>{it.label}</span>
                    <ToggleSwitch checked={!!filters[it.id]} onChange={() => onToggle(it.id)} />
                  </label>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ===================================================================
   THEME POPOVER — small drawer opening upward from the bottom bar
   =================================================================== */
const MAP_THEMES = ["Ops Dark", "Thermal Contrast", "Terrain Tactical", "Night Intercept"];

function ThemePopover({
  theme, onThemeChange, onClose,
}: {
  theme: string;
  onThemeChange: (t: string) => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [onClose]);

  return (
    <div
      ref={ref}
      className="absolute"
      style={{
        bottom: 92,
        left: "50%",
        transform: "translateX(-55%)",
        zIndex: 18,
      }}
    >
      <div
        style={{
          width: 240,
          backgroundColor: "var(--card)",
          borderRadius: "var(--radius-card)",
          border: "1px solid var(--border)",
          boxShadow: "var(--elevation-md)",
          fontFamily: FG,
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* ---- Header ---- */}
        <div
          className="flex items-center"
          style={{
            padding: "var(--space-2) var(--space-3)",
            borderBottom: "1px solid var(--border)",
          }}
        >
          <span
            style={{
              fontSize: "var(--text-sm)",
              fontWeight: "var(--font-weight-medium)" as any,
              color: "var(--foreground)",
              fontFamily: FG,
            }}
          >
            Map Theme
          </span>
        </div>

        {/* ---- Radio options ---- */}
        <div
          className="flex flex-col"
          style={{
            padding: "var(--space-3) var(--space-4)",
            gap: "var(--space-1)",
          }}
        >
          {MAP_THEMES.map((t) => {
            const isSelected = theme === t;
            return (
              <label
                key={t}
                className="flex items-center cursor-pointer"
                style={{
                  gap: "var(--space-3)",
                  padding: "var(--space-1) 0",
                }}
                onClick={() => onThemeChange(t)}
              >
                {/* Radio circle */}
                <div
                  style={{
                    width: 16,
                    height: 16,
                    borderRadius: "50%",
                    border: isSelected ? "none" : "1px solid var(--border)",
                    backgroundColor: isSelected ? "#101828" : "transparent",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                    transition: "background-color 150ms",
                  }}
                >
                  {isSelected && (
                    <div
                      style={{
                        width: 6,
                        height: 6,
                        borderRadius: 3,
                        backgroundColor: "#fff",
                      }}
                    />
                  )}
                </div>
                <span
                  style={{
                    fontSize: "var(--text-sm)",
                    color: isSelected ? "var(--foreground)" : "var(--card-foreground)",
                    fontFamily: FG,
                  }}
                >
                  {t}
                </span>
              </label>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ---- Toggle Switch ---- */
function ToggleSwitch({ checked, onChange }: { checked: boolean; onChange: () => void }) {
  return (
    <div
      className="relative flex items-center shrink-0 cursor-pointer"
      style={{
        width: 32, height: 18, borderRadius: 999, boxSizing: "border-box",
        backgroundColor: checked ? "#101828" : "#D0D5DD",
        transition: "background-color 150ms", padding: 2,
      }}
      onClick={onChange}
    >
      <div style={{
        width: 14, height: 14, borderRadius: "50%",
        backgroundColor: "#fff",
        transition: "transform 150ms",
        transform: checked ? "translateX(14px)" : "translateX(0px)",
        boxShadow: "0 1px 2px rgba(16,24,40,0.2)",
      }} />
    </div>
  );
}

/* ---- Filter Chip ---- */
function FilterChip({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      style={{
        fontSize: 12, fontFamily: FG,
        fontWeight: active ? 600 : 500,
        padding: "4px 8px",
        height: 24,
        borderRadius: 4,
        border: active ? "none" : "1px solid var(--border)",
        backgroundColor: active ? "var(--foreground)" : "var(--background)",
        color: active ? "var(--background)" : "var(--muted-foreground)",
        cursor: "pointer", whiteSpace: "nowrap",
        transition: "all 200ms ease",
        letterSpacing: "0.02em",
        display: "inline-flex", alignItems: "center",
      }}
      onClick={onClick}
      onMouseEnter={(e) => { if (!active) { e.currentTarget.style.borderColor = "#D0D5DD"; e.currentTarget.style.backgroundColor = "var(--secondary)"; } }}
      onMouseLeave={(e) => { if (!active) { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.backgroundColor = "var(--background)"; } }}
    >
      {label}
    </button>
  );
}

/* Old TimelineSheet removed — replaced by TimelineView component */

/* ===================================================================
   PANEL HEADER (shared for left/right panels)
   =================================================================== */
function PanelHeader({
  title, onClose, count,
}: {
  title: string;
  onClose: () => void;
  count?: number;
}) {
  return (
    <div
      className="flex items-center justify-between shrink-0"
      style={{
        padding: "16px",
        borderBottom: "1px solid #EAECF0",
      }}
    >
      <div className="flex items-center" style={{ gap: 8 }}>
        <span style={{
          fontSize: 14, fontWeight: 700,
          color: "var(--foreground)", fontFamily: FG,
        }}>
          {title}
        </span>
        {count !== undefined && (
          <span style={{
            fontSize: 12, fontFamily: FG,
            fontWeight: 600,
            color: "#6172F3",
            backgroundColor: "color-mix(in srgb, #6172F3 12%, transparent)",
            border: "1px solid color-mix(in srgb, #6172F3 18%, transparent)",
            padding: "4px 8px",
            borderRadius: 4, height: 20,
            display: "inline-flex", alignItems: "center",
            fontVariantNumeric: "tabular-nums",
          }}>
            {count}
          </span>
        )}
      </div>
      <button
        className="flex items-center justify-center transition-all"
        style={{
          width: 28, height: 28, borderRadius: 4,
          border: "none", backgroundColor: "transparent", cursor: "pointer",
          transition: "all 140ms ease",
        }}
        onClick={onClose}
        title="Close"
        onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = "var(--secondary)"; }}
        onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = "transparent"; }}
      >
        <X style={{ width: 14, height: 14, color: "var(--muted-foreground)" }} />
      </button>
    </div>
  );
}



/* ===================================================================
   MAP OVERLAYS
   =================================================================== */
function MapOverlays({
  layerToggles, highlightedEntity,
  onClickThreat, onClickMission, onClickAsset, onClickIntel,
  onClickObservation, onClickTrace,
  onHoverMarker,
  dynamicThreats = [],
  dynamicIntels = [],
  staticDrifts = {},
  zoomLevel = "mid",
}: {
  layerToggles: Record<string, boolean>;
  highlightedEntity: string | null;
  onClickThreat: (id: string) => void;
  onClickMission: (id: string) => void;
  onClickAsset: (id: string) => void;
  onClickIntel: (id: string) => void;
  onClickObservation: (id: string) => void;
  onClickTrace: (id: string) => void;
  onHoverMarker: (marker: { id: string; type: string; x: number; y: number; label: string; sublabel: string; status: string; statusColor: string } | null) => void;
  dynamicThreats?: DynamicThreat[];
  dynamicIntels?: DynamicIntel[];
  staticDrifts?: Record<string, { dx: number; dy: number }>;
  zoomLevel?: "far" | "mid" | "close";
}) {
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMarkerHover = useCallback((e: React.MouseEvent, id: string, label: string, sublabel: string, status: string, statusColor: string, type: string) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    onHoverMarker({
      id, type,
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      label, sublabel, status, statusColor,
    });
  }, [onHoverMarker]);

  const clearHover = useCallback(() => onHoverMarker(null), [onHoverMarker]);

  /** Static threat altitude metadata */
  const STATIC_ALT: Record<string, string> = {
    T_2322: "280m", T_2324: "180m", T_2325: "95m", TH2323: "340m",
    TH2319: "450m", TH2320: "320m", TH2321: "210m",
  };

  /** Dark glass chip label — GCS style */
  const renderChip = (text: string, altLabel?: string) => (
    <div className="flex flex-col items-center" style={{ gap: 0 }}>
      <div className="flex items-center" style={{
        fontSize: "var(--text-3xs)", fontWeight: 600, fontFamily: FG,
        color: "var(--foreground)", backgroundColor: "var(--card)",
        border: "1px solid var(--border)",
        boxShadow: "var(--elevation-xs)",
        padding: "0px 8px", borderRadius: "var(--radius)", whiteSpace: "nowrap" as const,
      }}>
        {text}
      </div>
      {altLabel && (
        <span style={{
          fontSize: 8, fontWeight: 500, fontFamily: FG,
          color: "var(--muted-foreground)",
          fontVariantNumeric: "tabular-nums",
          letterSpacing: "0.02em",
          textShadow: "0 1px 2px rgba(0,0,0,0.6)",
        }}>
          {altLabel} AGL
        </span>
      )}
    </div>
  );

  /** Backdrop halo for inline SVG intel icons on the map */
  const renderIntelIcon = (children: React.ReactNode, color: string, size: number = 24) => (
    <div style={{ position: "relative", width: size, height: size }}>
      <div style={{
        position: "absolute",
        top: "50%", left: "50%",
        width: size * 1.6, height: size * 1.6,
        transform: "translate(-50%, -50%)",
        borderRadius: "50%",
        backgroundColor: color,
        opacity: 0.18,
        pointerEvents: "none",
      }} />
      <div style={{ position: "relative", zIndex: 1 }}>{children}</div>
    </div>
  );

  return (
    <div ref={containerRef} className="absolute inset-0 pointer-events-none" style={{ zIndex: 5 }}>

      {/* ---- JALANDHAR JURISDICTION BOUNDARY — pentagon ---- */}
      <svg
        className="absolute inset-0 w-full h-full"
        viewBox="0 0 1000 1000"
        preserveAspectRatio="none"
        style={{ pointerEvents: "none", zIndex: 1 }}
      >
        {/* Outer glow */}
        <polygon
          points="500,30 950,300 820,920 180,920 50,300"
          fill="none"
          stroke="rgba(255,255,255,0.04)"
          strokeWidth="4"
          strokeDasharray="14 8"
        />
        {/* Main boundary */}
        <polygon
          points="500,30 950,300 820,920 180,920 50,300"
          fill="none"
          stroke="rgba(255,255,255,0.18)"
          strokeWidth="1"
          strokeDasharray="14 8"
        />
        {/* Vertex markers */}
        {[[500,30],[950,300],[820,920],[180,920],[50,300]].map(([cx,cy], i) => (
          <circle key={`pv-${i}`} cx={cx} cy={cy} r="3" fill="white" opacity="0.12" />
        ))}
      </svg>

      {/* Mission envelopes removed — kept clean */}

      {/* ---- Intel Object Markers (hidden at far zoom, clustered at mid) ---- */}
      {layerToggles.intel && zoomLevel !== "far" && (
        <div className="absolute inset-0 pointer-events-none" style={{ zIndex: 8 }}>
          {/* Intel cluster bubble shown at mid zoom instead of individual markers */}
          {zoomLevel === "mid" && (
            <div
              className="absolute"
              style={{ pointerEvents: "auto", top: "40%", left: "60%", transform: "translate(-50%, -50%)", cursor: "pointer", zIndex: 9 }}
              onClick={() => onClickIntel("INT_001")}
              onMouseEnter={(e) => handleMarkerHover(e, "INT_CLUSTER", "Intel Cluster", "5 intel objects in this area", "Active", "var(--chart-amber)", "intel")}
              onMouseLeave={clearHover}
            >
              <div style={{
                width: 36, height: 36, borderRadius: "50%",
                backgroundColor: "var(--card)",
                border: "2px solid var(--chart-amber)",
                display: "flex", alignItems: "center", justifyContent: "center",
                boxShadow: "var(--elevation-md)",
                fontFamily: FG,
              }}>
                <span style={{ fontSize: "var(--text-xs)", fontWeight: 600, color: "var(--chart-amber)", fontFamily: FG }}>5</span>
              </div>
            </div>
          )}
          {/* Individual markers only at close zoom */}
          {zoomLevel === "close" && (<div className="contents">
          {/* INT_001 — SITREP, 72% confidence, linked to TH2319 */}
          <div
            className="absolute"
            style={{ pointerEvents: "auto", top: "26%", left: "62%", transform: "translate(-50%, -50%)", cursor: "pointer" }}
            onClick={() => onClickIntel("INT_001")}
            onMouseEnter={(e) => handleMarkerHover(e, "INT_001", "INT_001 — Situation Report", "72% confidence · Linked to TH2319", "Correlated", "var(--chart-amber)", "intel")}
            onMouseLeave={clearHover}
          >
            <div className="flex flex-col items-center" style={{ gap: 4 }}>
              <svg width="64" height="64" style={{ position: "absolute", top: -16, left: -16, pointerEvents: "none" }}>
                <circle cx="32" cy="32" r="28" fill="none" stroke="var(--chart-amber)" strokeWidth="1.2" strokeDasharray="5 3" opacity="0.4" style={{ animation: "scan-sweep 4s linear infinite" }} />
                <circle cx="32" cy="32" r="22" fill="none" stroke="var(--chart-amber)" strokeWidth="0.8" strokeDasharray="3 4" opacity="0.25" />
              </svg>
              <DroneMarkerTopDown state="Detected" allegiance="Unknown" size={32} />
              {renderChip("INT_001")}
            </div>
          </div>

          {/* INT_R001 — Radar, 94%, linked to TH2319 */}
          <div
            className="absolute"
            style={{ pointerEvents: "auto", top: "22%", left: "56%", transform: "translate(-50%, -50%)", cursor: "pointer" }}
            onClick={() => onClickIntel("INT_R001")}
            onMouseEnter={(e) => handleMarkerHover(e, "INT_R001", "INT_R001 — Radar Return", "94% confidence · Linked to TH2319", "Correlated", "var(--chart-green)", "intel")}
            onMouseLeave={clearHover}
          >
            <div className="flex flex-col items-center" style={{ gap: 4 }}>
              <svg width="40" height="40" style={{ position: "absolute", top: -8, left: -8, pointerEvents: "none" }}>
                <circle cx="20" cy="20" r="16" fill="none" stroke="var(--chart-green)" strokeWidth="1" strokeDasharray="4 3" opacity="0.35">
                  <animate attributeName="stroke-dashoffset" values="0;-14" dur="3s" repeatCount="indefinite" />
                </circle>
              </svg>
              {renderIntelIcon(
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <rect x="4" y="4" width="16" height="16" rx="2" fill="rgba(34,197,94,0.15)" stroke="var(--chart-green)" strokeWidth="1.5" />
                  <circle cx="12" cy="12" r="3" fill="var(--chart-green)" opacity="0.6" />
                  <line x1="12" y1="4" x2="12" y2="9" stroke="var(--chart-green)" strokeWidth="1" opacity="0.4" />
                </svg>
              , "var(--chart-green)")}
              {renderChip("INT_R001")}
            </div>
          </div>

          {/* INT_R003 — RF, 62%, linked to TH2320 */}
          <div
            className="absolute"
            style={{ pointerEvents: "auto", top: "58%", left: "68%", transform: "translate(-50%, -50%)", cursor: "pointer" }}
            onClick={() => onClickIntel("INT_R003")}
            onMouseEnter={(e) => handleMarkerHover(e, "INT_R003", "INT_R003 — RF Detection", "62% confidence · Linked to TH2320", "Correlated", "var(--chart-violet)", "intel")}
            onMouseLeave={clearHover}
          >
            <div className="flex flex-col items-center" style={{ gap: 4 }}>
              <svg width="36" height="36" style={{ position: "absolute", top: -6, left: -6, pointerEvents: "none" }}>
                <circle cx="18" cy="18" r="14" fill="none" stroke="var(--chart-violet)" strokeWidth="0.8" strokeDasharray="3 3" opacity="0.3">
                  <animate attributeName="stroke-dashoffset" values="0;-12" dur="2.5s" repeatCount="indefinite" />
                </circle>
              </svg>
              {renderIntelIcon(
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <path d="M12 4v16M8 8l4-4 4 4M8 16l4 4 4-4" stroke="var(--chart-violet)" strokeWidth="1.5" opacity="0.7" />
                  <circle cx="12" cy="12" r="3" fill="rgba(97,114,243,0.3)" stroke="var(--chart-violet)" strokeWidth="1" />
                </svg>
              , "var(--chart-violet)")}
              {renderChip("INT_R003")}
            </div>
          </div>

          {/* INT_009 — Optical, 74%, linked to TH2321 */}
          <div
            className="absolute"
            style={{ pointerEvents: "auto", top: "45%", left: "72%", transform: "translate(-50%, -50%)", cursor: "pointer" }}
            onClick={() => onClickIntel("INT_009")}
            onMouseEnter={(e) => handleMarkerHover(e, "INT_009", "INT_009 — Optical Sensor", "74% confidence · Linked to TH2321", "Correlated", "var(--chart-cyan)", "intel")}
            onMouseLeave={clearHover}
          >
            <div className="flex flex-col items-center" style={{ gap: 4 }}>
              {renderIntelIcon(
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <circle cx="12" cy="12" r="8" fill="rgba(6,182,212,0.12)" stroke="var(--chart-cyan)" strokeWidth="1.2" />
                  <circle cx="12" cy="12" r="3" fill="var(--chart-cyan)" opacity="0.5" />
                </svg>
              , "var(--chart-cyan)")}
              {renderChip("INT_009")}
            </div>
          </div>

          {/* INT_005 — Acoustic, REJECTED */}
          <div
            className="absolute"
            style={{ pointerEvents: "auto", top: "66%", left: "42%", transform: "translate(-50%, -50%)", cursor: "pointer" }}
            onClick={() => onClickIntel("INT_005")}
            onMouseEnter={(e) => handleMarkerHover(e, "INT_005", "INT_005 — Acoustic", "Below confidence threshold · Rejected", "Rejected", "var(--chart-slate)", "intel")}
            onMouseLeave={clearHover}
          >
            <div className="flex flex-col items-center" style={{ gap: 4 }}>
              {renderIntelIcon(
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <circle cx="12" cy="12" r="8" fill="rgba(148,163,184,0.08)" stroke="var(--chart-slate)" strokeWidth="1" strokeDasharray="3 3" />
                  <line x1="8" y1="8" x2="16" y2="16" stroke="var(--chart-slate)" strokeWidth="1.2" opacity="0.5" />
                  <line x1="16" y1="8" x2="8" y2="16" stroke="var(--chart-slate)" strokeWidth="1.2" opacity="0.5" />
                </svg>
              , "var(--chart-slate)")}
              {renderChip("INT_005")}
            </div>
          </div>
          </div>)}
        </div>
      )}

      {/* ---- FLIGHT-PATH STYLE TRAILS — curved arcs like FlightMapper ---- */}
      {layerToggles.paths && layerToggles.threats && (
        <svg
          className="absolute inset-0 w-full h-full"
          viewBox="0 0 1000 1000"
          preserveAspectRatio="none"
          style={{ pointerEvents: "none", zIndex: 6 }}
        >
          <defs>
            {/* Round dot pattern for actual traveled path (NASA-style) */}
            <marker id="dot-white" viewBox="0 0 4 4" refX="2" refY="2" markerWidth="4" markerHeight="4">
              <circle cx="2" cy="2" r="1.8" fill="white" opacity="0.9" />
            </marker>
            {/* Direction chevron for predicted path */}
            <marker id="chev-amber" viewBox="0 0 8 8" refX="4" refY="4" markerWidth="6" markerHeight="6" orient="auto">
              <polyline points="2,1 6,4 2,7" fill="none" stroke="#FF9800" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </marker>
          </defs>

          {/* T_2322, T_2324, T_2325 paths are now rendered by dynamic threat trail system */}

          {/* ── TH2323: Lost — faded dots to last known (static, already dead) ── */}
          {layerToggles.lostClosed && (
            <g opacity="0.35">
              <path d="M 400,80 Q 320,100 300,180" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="6" strokeLinecap="round" />
              <path d="M 400,80 Q 320,100 300,180" fill="none" stroke="var(--chart-slate)"
                strokeWidth={highlightedEntity === "TH2323" ? "3" : "2"} strokeDasharray="6 4" strokeLinecap="round" />
              {[[400,80],[360,90],[330,130],[300,180]].map(([cx,cy], i) => (
                <circle key={`wp23-${i}`} cx={cx} cy={cy} r={i === 0 ? "5" : "2.5"} fill="var(--chart-slate)" opacity={0.3 + i * 0.1} />
              ))}
              <circle cx="400" cy="80" r="10" fill="none" stroke="var(--chart-slate)" strokeWidth="1" opacity="0.35" />
              <circle cx="300" cy="180" r="10" fill="none" stroke="var(--chart-slate)" strokeWidth="1" strokeDasharray="3 2" opacity="0.5" />
              <line x1="294" y1="180" x2="306" y2="180" stroke="var(--chart-slate)" strokeWidth="1" opacity="0.5" />
              <line x1="300" y1="174" x2="300" y2="186" stroke="var(--chart-slate)" strokeWidth="1" opacity="0.5" />
            </g>
          )}
        </svg>
      )}

      {/* ---- Additional standalone Threat markers ---- */}
      {layerToggles.threats && (
        <div className="absolute inset-0 pointer-events-none" style={{ zIndex: 7 }}>
          {/* T_2322, T_2324, T_2325 are now dynamic threats — rendered by dynamic marker loop below */}

          {/* TH2323 — LOST */}
          <div
            className="absolute"
            style={{ pointerEvents: "auto", top: `calc(18% + ${staticDrifts.TH2323?.dy ?? 0}px)`, left: `calc(30% + ${staticDrifts.TH2323?.dx ?? 0}px)`, transform: "translate(-50%, -50%)", cursor: "pointer", transition: "top 1s linear, left 1s linear" }}
            onClick={() => onClickThreat("TH2323")}
            onMouseEnter={(e) => handleMarkerHover(e, "TH2323", "TH2323 — Lost Track", "Signal lost 14m ago · Last known: Sector B4", "Lost", "var(--chart-slate)", "threat")}
            onMouseLeave={clearHover}
          >
            <div className="flex flex-col items-center" style={{ gap: 4 }}>
              <div style={{ boxShadow: highlightedEntity === "TH2323" ? "0 0 0 3px rgba(148,163,184,0.3)" : "none", borderRadius: 4 }}>
                <DroneMarkerTopDown state="Lost" allegiance="Hostile" size={22} />
              </div>
              {renderChip("TH2323", STATIC_ALT.TH2323)}
            </div>
          </div>

          {/* ---- DYNAMIC THREATS (includes seeded T_2322/T_2324/T_2325 + spawned) ---- */}
          {!CURATED && dynamicThreats.map((t) => {
            const stateColor =
              t.state === "Confirmed" || t.state === "Escaped" ? "var(--chart-red)"
              : t.state === "Detected" || t.state === "Unknown" ? "var(--chart-amber)"
              : t.state === "Neutralized" ? "var(--chart-green)"
              : "var(--chart-slate)";
            const stateLabel =
              t.state === "Confirmed" ? "Critical"
              : t.state === "Detected" ? "Tracking"
              : t.state === "Unknown" ? "New"
              : t.state === "Neutralized" ? "Neutralized"
              : t.state === "Lost" ? "Lost"
              : t.state === "Escaped" ? "Escaped"
              : t.state;
            const isTerminal = ["Neutralized", "Lost", "Escaped"].includes(t.state);
            return (
              <div
                key={t.id}
                className="absolute"
                style={{
                  pointerEvents: "auto",
                  top: `${t.y}%`,
                  left: `${t.x}%`,
                  transform: "translate(-50%, -50%)",
                  cursor: "pointer",
                  opacity: t.opacity,
                  transition: "opacity 400ms ease",
                }}
                onClick={() => onClickThreat(t.id)}
                onMouseEnter={(e) => handleMarkerHover(
                  e, t.id,
                  `${t.id} — ${t.allegiance}`,
                  `${t.sensorType} · ${confidenceBand(t.confidence > 1 ? t.confidence / 100 : t.confidence)} · ${t.altitude}m AGL`,
                  stateLabel, stateColor, "threat"
                )}
                onMouseLeave={clearHover}
              >
                <div className="flex flex-col items-center" style={{ gap: 4 }}>
                  <div style={{
                    boxShadow: highlightedEntity === t.id ? `0 0 0 3px ${stateColor}40` : "none",
                    borderRadius: "var(--radius)",
                  }}>
                    <DroneMarkerTopDown
                      state={t.state}
                      allegiance={t.allegiance}
                      size={t.size as any}
                      heading={t.heading}
                      headingIndicator={t.state !== "Unknown" && t.state !== "Lost"}
                      animateIn={t.phase === "entering"}
                    />
                  </div>
                  {renderChip(t.id, `${t.altitude}m`)}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ============================================================ */}
      {/*  ENGAGEMENT ZONE — Each pair in a SINGLE container so           */}
      {/*  drone + counter-drone are pixel-perfectly co-located.          */}
      {/*  No SVG overlay — all engagement FX are local to container.     */}
      {/* ============================================================ */}

      {/* ═══════════════════════════════════════════════════════════════ */}
      {/* STANDALONE THREAT MARKERS — TH2319, TH2320, TH2321              */}
      {/* (Old counter-drones removed — replaced by 5 new CD systems)     */}
      {/* ═══════════════════════════════════════════════════════════════ */}

      {/* TH2319 — Hostile */}
      {layerToggles.threats && (
        <div
          className="absolute"
          style={{ top: `calc(36% + ${staticDrifts.TH2319?.dy ?? 0}px)`, left: `calc(34% + ${staticDrifts.TH2319?.dx ?? 0}px)`, transform: "translate(-50%, -50%)", zIndex: 8, pointerEvents: "auto", cursor: "pointer", transition: "top 1s linear, left 1s linear" }}
          onClick={() => onClickThreat("TH2319")}
          onMouseEnter={(e) => handleMarkerHover(e, "TH2319", "TH2319 — Hostile", "Confirmed · 450m AGL", "Confirmed", "var(--chart-red)", "threat")}
          onMouseLeave={clearHover}
        >
          <div className="flex flex-col items-center" style={{ gap: 4 }}>
            <div style={{ boxShadow: highlightedEntity === "TH2319" ? "0 0 0 3px rgba(240,68,56,0.3)" : "none", borderRadius: 4 }}>
              <DroneMarkerTopDown state="Confirmed" allegiance="Hostile" size={32} heading={-30} headingIndicator />
            </div>
            {renderChip("TH2319", STATIC_ALT.TH2319)}
          </div>
        </div>
      )}

      {/* TH2320 — Hostile */}
      {layerToggles.threats && (
        <div
          className="absolute"
          style={{ top: `calc(34% + ${staticDrifts.TH2320?.dy ?? 0}px)`, left: `calc(56% + ${staticDrifts.TH2320?.dx ?? 0}px)`, transform: "translate(-50%, -50%)", zIndex: 8, pointerEvents: "auto", cursor: "pointer", transition: "top 1s linear, left 1s linear" }}
          onClick={() => onClickThreat("TH2320")}
          onMouseEnter={(e) => handleMarkerHover(e, "TH2320", "TH2320 — Hostile", "Confirmed · 320m AGL", "Confirmed", "var(--chart-red)", "threat")}
          onMouseLeave={clearHover}
        >
          <div className="flex flex-col items-center" style={{ gap: 4 }}>
            <div style={{ boxShadow: highlightedEntity === "TH2320" ? "0 0 0 3px rgba(240,68,56,0.3)" : "none", borderRadius: 4 }}>
              <DroneMarkerTopDown state="Confirmed" allegiance="Hostile" size={28} heading={-20} headingIndicator />
            </div>
            {renderChip("TH2320", STATIC_ALT.TH2320)}
          </div>
        </div>
      )}

      {/* TH2321 — Unclassified */}
      {layerToggles.threats && (
        <div
          className="absolute"
          style={{ top: `calc(50% + ${staticDrifts.TH2321?.dy ?? 0}px)`, left: `calc(44% + ${staticDrifts.TH2321?.dx ?? 0}px)`, transform: "translate(-50%, -50%)", zIndex: 8, pointerEvents: "auto", cursor: "pointer", transition: "top 1s linear, left 1s linear" }}
          onClick={() => onClickThreat("TH2321")}
          onMouseEnter={(e) => handleMarkerHover(e, "TH2321", "TH2321 — Unclassified", "Detected · 210m AGL", "Detected", "var(--chart-amber)", "threat")}
          onMouseLeave={clearHover}
        >
          <div className="flex flex-col items-center" style={{ gap: 4 }}>
            <DroneMarkerTopDown state="Detected" allegiance="Unknown" size={26} />
            {renderChip("TH2321", STATIC_ALT.TH2321)}
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════════ */}
      {/*  STANDALONE COUNTER-DRONE SYSTEMS — 5 types with wave visuals      */}
      {/* ═══════════════════════════════════════════════════════════════════ */}

      {/* ── 1. RADAR COUNTER-DRONE (Detection Dome) ── */}
      {/* Large transparent dome = can detect drones within that area */}
      {layerToggles.threats && (
        <div
          className="absolute pointer-events-none"
          style={{
            top: `calc(68% + ${staticDrifts.CD_RADAR_01?.dy ?? 0}px)`,
            left: `calc(16% + ${staticDrifts.CD_RADAR_01?.dx ?? 0}px)`,
            transform: "translate(-50%, -50%)",
            zIndex: 7,
            transition: "top 1s linear, left 1s linear",
          }}
        >
          {/* Dome wave visualization — PROMINENT */}
          <svg width="300" height="300" style={{ position: "absolute", top: -150, left: -150, pointerEvents: "none" }}>
            {/* Outer detection dome */}
            <circle cx="150" cy="150" r="140" fill="rgba(0,229,255,0.03)" stroke="rgba(0,229,255,0.22)" strokeWidth="1.5" />
            {/* Mid ring */}
            <circle cx="150" cy="150" r="95" fill="none" stroke="rgba(0,229,255,0.14)" strokeWidth="1" strokeDasharray="6 4" />
            {/* Inner ring */}
            <circle cx="150" cy="150" r="50" fill="none" stroke="rgba(0,229,255,0.18)" strokeWidth="0.8" strokeDasharray="3 3" />
            {/* Rotating sweep wedge — bold */}
            <g style={{ transformOrigin: "150px 150px", animation: "cd-radar-sweep 3.5s linear infinite" }}>
              <path d="M150,150 L150,12 A138,138 0 0,1 246,62 Z" fill="rgba(0,229,255,0.1)" />
              <line x1="150" y1="150" x2="150" y2="12" stroke="rgba(0,229,255,0.5)" strokeWidth="1.5" />
            </g>
            {/* Tick marks around dome */}
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <line key={`rtk-${deg}`}
                x1="150" y1="12" x2="150" y2="22"
                stroke="rgba(0,229,255,0.2)" strokeWidth="1"
                style={{ transformOrigin: "150px 150px", transform: `rotate(${deg}deg)` }} />
            ))}
            {/* Range label */}
            <text x="150" y="298" textAnchor="middle" fill="rgba(0,229,255,0.45)" fontSize="8" fontFamily={FG} fontWeight="600" style={{ fontVariantNumeric: "tabular-nums" }}>800m DOME</text>
          </svg>

          {/* Marker — centered at wave origin */}
          <div
            className="absolute"
            style={{ pointerEvents: "auto", top: -16, left: -16, cursor: "pointer", zIndex: 2 }}
            onClick={() => onClickAsset("CD_RADAR_01")}
            onMouseEnter={(e) => handleMarkerHover(e, "CD_RADAR_01", "CD_RADAR_01 — Radar System", "Detection dome · 800m range · 360° coverage", "Active", "var(--chart-cyan)", "asset")}
            onMouseLeave={clearHover}
          >
            <CounterDroneMarkerTopDown type="Dome" status="Active" size={32} allegiance="Friendly" />
          </div>
          <div className="absolute" style={{ top: 20, left: -28, pointerEvents: "none", zIndex: 2 }}>{renderChip("CD_RADAR_01")}</div>
        </div>
      )}

      {/* ── 2. RF DETECTOR / RF SCANNER (Signal Fan) ── */}
      {/* Fan-shaped wedge = listening for drone signals from a direction */}
      {layerToggles.threats && (
        <div
          className="absolute pointer-events-none"
          style={{
            top: `calc(18% + ${staticDrifts.CD_RFDET_04?.dy ?? 0}px)`,
            left: `calc(72% + ${staticDrifts.CD_RFDET_04?.dx ?? 0}px)`,
            transform: "translate(-50%, -50%)",
            zIndex: 7,
            transition: "top 1s linear, left 1s linear",
          }}
        >
          {/* Fan wave visualization — PROMINENT, centered on marker */}
          <svg width="280" height="280" style={{ position: "absolute", top: -140, left: -140, pointerEvents: "none" }}>
            {/* Fan wedge — 80° spread pointing west, apex at center */}
            <g style={{ transformOrigin: "140px 140px", animation: "cd-fan-scan 4s ease-in-out infinite" }}>
              <path d="M140,140 L10,60 A140,140 0 0,1 10,220 Z" fill="rgba(255,152,0,0.06)" stroke="rgba(255,152,0,0.28)" strokeWidth="1.2" />
              <line x1="140" y1="140" x2="20" y2="75" stroke="rgba(255,152,0,0.15)" strokeWidth="0.8" strokeDasharray="4 4">
                <animate attributeName="stroke-dashoffset" from="0" to="-16" dur="1.2s" repeatCount="indefinite" />
              </line>
              <line x1="140" y1="140" x2="8" y2="140" stroke="rgba(255,152,0,0.2)" strokeWidth="0.8" strokeDasharray="4 4">
                <animate attributeName="stroke-dashoffset" from="0" to="-16" dur="1s" repeatCount="indefinite" />
              </line>
              <line x1="140" y1="140" x2="20" y2="205" stroke="rgba(255,152,0,0.15)" strokeWidth="0.8" strokeDasharray="4 4">
                <animate attributeName="stroke-dashoffset" from="0" to="-16" dur="1.4s" repeatCount="indefinite" />
              </line>
              <line x1="140" y1="140" x2="12" y2="105" stroke="rgba(255,152,0,0.1)" strokeWidth="0.5" strokeDasharray="3 5" />
              <line x1="140" y1="140" x2="12" y2="175" stroke="rgba(255,152,0,0.1)" strokeWidth="0.5" strokeDasharray="3 5" />
              <path d="M68,90 A80,80 0 0,1 68,190" fill="none" stroke="rgba(255,152,0,0.18)" strokeWidth="1" strokeDasharray="3 3" />
              <path d="M100,110 A48,48 0 0,1 100,170" fill="none" stroke="rgba(255,152,0,0.12)" strokeWidth="0.6" strokeDasharray="2 3" />
            </g>
            <text x="50" y="140" textAnchor="middle" fill="rgba(255,152,0,0.45)" fontSize="8" fontFamily={FG} fontWeight="600" style={{ fontVariantNumeric: "tabular-nums" }}>RF SCAN</text>
          </svg>

          {/* Marker — at apex (center of container) */}
          <div
            className="absolute"
            style={{ pointerEvents: "auto", top: -14, left: -14, cursor: "pointer", zIndex: 2 }}
            onClick={() => onClickAsset("CD_RFDET_04")}
            onMouseEnter={(e) => handleMarkerHover(e, "CD_RFDET_04", "CD_RFDET_04 — RF Scanner", "Signal fan · L/S-Band · 600m range · Scanning west", "Active", "var(--chart-amber)", "asset")}
            onMouseLeave={clearHover}
          >
            <CounterDroneMarkerTopDown type="Cone" status="Active" size={28} orientation="W" allegiance="Friendly" />
          </div>
          <div className="absolute" style={{ top: 18, left: -24, pointerEvents: "none", zIndex: 2 }}>{renderChip("CD_RFDET_04")}</div>
        </div>
      )}

      {/* ── 3. CAMERA / EO-IR TRACKER (Vision Cone) ── */}
      {/* Narrow cone = can see and track drones only in that direction */}
      {layerToggles.threats && (
        <div
          className="absolute pointer-events-none"
          style={{
            top: `calc(82% + ${staticDrifts.CD_EOIR_05?.dy ?? 0}px)`,
            left: `calc(38% + ${staticDrifts.CD_EOIR_05?.dx ?? 0}px)`,
            transform: "translate(-50%, -50%)",
            zIndex: 7,
            transition: "top 1s linear, left 1s linear",
          }}
        >
          {/* Vision cone — centered on marker, extends north */}
          <svg width="200" height="280" style={{ position: "absolute", top: -140, left: -100, pointerEvents: "none" }}>
            {/* Cone shape from center (100,140) upward */}
            <path d="M100,140 L68,10 L132,10 Z" fill="rgba(34,197,94,0.06)" stroke="rgba(34,197,94,0.3)" strokeWidth="1.2" />
            <line x1="100" y1="140" x2="100" y2="10" stroke="rgba(34,197,94,0.2)" strokeWidth="0.8" strokeDasharray="4 4" style={{ animation: "cd-cone-scan 2s ease-in-out infinite" }} />
            <line x1="78" y1="48" x2="122" y2="48" stroke="rgba(34,197,94,0.15)" strokeWidth="0.8" />
            <line x1="84" y1="85" x2="116" y2="85" stroke="rgba(34,197,94,0.1)" strokeWidth="0.6" />
            {/* Focus reticle at far end */}
            <rect x="80" y="4" width="40" height="20" rx="3" fill="none" stroke="rgba(34,197,94,0.3)" strokeWidth="1" strokeDasharray="4 2">
              <animate attributeName="opacity" values="0.7;0.2;0.7" dur="1.8s" repeatCount="indefinite" />
            </rect>
            <line x1="95" y1="14" x2="105" y2="14" stroke="rgba(34,197,94,0.25)" strokeWidth="0.8" />
            <line x1="100" y1="9" x2="100" y2="19" stroke="rgba(34,197,94,0.25)" strokeWidth="0.8" />
            <text x="140" y="40" textAnchor="start" fill="rgba(34,197,94,0.45)" fontSize="8" fontFamily={FG} fontWeight="600" style={{ fontVariantNumeric: "tabular-nums" }}>EO-IR 400m</text>
          </svg>

          {/* Marker — centered at wave origin */}
          <div
            className="absolute"
            style={{ pointerEvents: "auto", top: -14, left: -14, cursor: "pointer", zIndex: 2 }}
            onClick={() => onClickAsset("CD_EOIR_05")}
            onMouseEnter={(e) => handleMarkerHover(e, "CD_EOIR_05", "CD_EOIR_05 — EO/IR Tracker", "Vision cone · Optical + Thermal · 400m range · Tracking north", "Active", "var(--chart-green)", "asset")}
            onMouseLeave={clearHover}
          >
            <CounterDroneMarkerTopDown type="Cone" status="Active" size={28} orientation="N" allegiance="Friendly" />
          </div>
          <div className="absolute" style={{ top: 18, left: -24, pointerEvents: "none", zIndex: 2 }}>{renderChip("CD_EOIR_05")}</div>
        </div>
      )}

      {/* ── 4. JAMMER / SPOOFER (Interference Pulse Zone) ── */}
      {/* Pulsing dome = active disruption of drone comms/GPS */}
      {layerToggles.threats && (
        <div
          className="absolute pointer-events-none"
          style={{
            top: `calc(75% + ${staticDrifts.CD_JAMR_06?.dy ?? 0}px)`,
            left: `calc(68% + ${staticDrifts.CD_JAMR_06?.dx ?? 0}px)`,
            transform: "translate(-50%, -50%)",
            zIndex: 7,
            transition: "top 1s linear, left 1s linear",
          }}
        >
          {/* Pulse zone visualization — PROMINENT */}
          <svg width="280" height="280" style={{ position: "absolute", top: -140, left: -140, pointerEvents: "none" }}>
            {/* Expanding pulse rings — staggered, larger */}
            <circle cx="140" cy="140" fill="none" stroke="rgba(239,68,68,0.4)" strokeWidth="2">
              <animate attributeName="r" values="20;120" dur="2.5s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="0.5;0" dur="2.5s" repeatCount="indefinite" />
            </circle>
            <circle cx="140" cy="140" fill="none" stroke="rgba(239,68,68,0.35)" strokeWidth="2">
              <animate attributeName="r" values="20;120" dur="2.5s" begin="0.8s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="0.45;0" dur="2.5s" begin="0.8s" repeatCount="indefinite" />
            </circle>
            <circle cx="140" cy="140" fill="none" stroke="rgba(239,68,68,0.3)" strokeWidth="1.5">
              <animate attributeName="r" values="20;120" dur="2.5s" begin="1.6s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="0.4;0" dur="2.5s" begin="1.6s" repeatCount="indefinite" />
            </circle>
            {/* Static boundary ring */}
            <circle cx="140" cy="140" r="120" fill="none" stroke="rgba(239,68,68,0.1)" strokeWidth="0.8" strokeDasharray="4 4" />
            {/* Core interference zone */}
            <circle cx="140" cy="140" r="22" fill="rgba(239,68,68,0.08)" stroke="rgba(239,68,68,0.4)" strokeWidth="2">
              <animate attributeName="opacity" values="1;0.3;1" dur="1s" repeatCount="indefinite" />
            </circle>
            {/* Jamming symbol — crossed signals */}
            <line x1="130" y1="130" x2="150" y2="150" stroke="rgba(239,68,68,0.35)" strokeWidth="1.5" />
            <line x1="150" y1="130" x2="130" y2="150" stroke="rgba(239,68,68,0.35)" strokeWidth="1.5" />
            {/* Range label */}
            <text x="140" y="275" textAnchor="middle" fill="rgba(239,68,68,0.45)" fontSize="8" fontFamily={FG} fontWeight="600" style={{ fontVariantNumeric: "tabular-nums" }}>JAM 500m</text>
          </svg>

          {/* Marker — centered at pulse origin */}
          <div
            className="absolute"
            style={{ pointerEvents: "auto", top: -16, left: -16, cursor: "pointer", zIndex: 2 }}
            onClick={() => onClickAsset("CD_JAMR_06")}
            onMouseEnter={(e) => handleMarkerHover(e, "CD_JAMR_06", "CD_JAMR_06 — Jammer/Spoofer", "Pulse jammer · GPS + RF · 500m disruption radius", "Active", "var(--chart-red)", "asset")}
            onMouseLeave={clearHover}
          >
            <CounterDroneMarkerTopDown type="Dome" status="Active" size={32} allegiance="Friendly" />
          </div>
          <div className="absolute" style={{ top: 20, left: -24, pointerEvents: "none", zIndex: 2 }}>{renderChip("CD_JAMR_06")}</div>
        </div>
      )}

      {/* ── 5. INTERCEPTOR DRONE (Engagement Ring) — MOVES ── */}
      {/* Ring/arc = attack range, this one patrols the area */}
      {layerToggles.threats && (
        <div
          className="absolute pointer-events-none"
          style={{
            top: `calc(45% + ${staticDrifts.CD_INTC_08?.dy ?? 0}px)`,
            left: `calc(55% + ${staticDrifts.CD_INTC_08?.dx ?? 0}px)`,
            transform: "translate(-50%, -50%)",
            zIndex: 7,
            transition: "top 1s linear, left 1s linear",
          }}
        >
          {/* Engagement ring visualization — PROMINENT */}
          <svg width="240" height="240" style={{ position: "absolute", top: -120, left: -120, pointerEvents: "none" }}>
            <circle cx="120" cy="120" r="108" fill="none" stroke="rgba(168,85,247,0.22)" strokeWidth="2" strokeDasharray="10 5" style={{ transformOrigin: "120px 120px", animation: "cd-ring-rotate 8s linear infinite" }} />
            <circle cx="120" cy="120" r="72" fill="none" stroke="rgba(168,85,247,0.15)" strokeWidth="1.5" strokeDasharray="6 4" style={{ transformOrigin: "120px 120px", animation: "cd-ring-rotate-ccw 5s linear infinite" }} />
            <path d="M120,12 A108,108 0 0,1 228,120" fill="none" stroke="rgba(168,85,247,0.5)" strokeWidth="3" strokeLinecap="round" style={{ transformOrigin: "120px 120px", animation: "cd-ring-rotate 3s linear infinite" }} />
            <path d="M120,228 A108,108 0 0,1 12,120" fill="none" stroke="rgba(168,85,247,0.3)" strokeWidth="2" strokeLinecap="round" style={{ transformOrigin: "120px 120px", animation: "cd-ring-rotate 3s linear infinite" }} />
            <path d="M228,120 A108,108 0 0,1 174,210" fill="none" stroke="rgba(168,85,247,0.15)" strokeWidth="1.5" strokeLinecap="round" style={{ transformOrigin: "120px 120px", animation: "cd-ring-rotate-ccw 4s linear infinite" }} />
            <circle cx="120" cy="120" r="16" fill="rgba(168,85,247,0.06)" stroke="rgba(168,85,247,0.35)" strokeWidth="1.5" />
            <line x1="112" y1="120" x2="128" y2="120" stroke="rgba(168,85,247,0.4)" strokeWidth="1" />
            <line x1="120" y1="112" x2="120" y2="128" stroke="rgba(168,85,247,0.4)" strokeWidth="1" />
            <text x="120" y="238" textAnchor="middle" fill="rgba(168,85,247,0.45)" fontSize="8" fontFamily={FG} fontWeight="600" style={{ fontVariantNumeric: "tabular-nums" }}>INTC 350m</text>
          </svg>

          {/* Marker — centered at ring origin */}
          <div
            className="absolute"
            style={{ pointerEvents: "auto", top: -14, left: -14, cursor: "pointer", zIndex: 2 }}
            onClick={() => onClickAsset("CD_INTC_08")}
            onMouseEnter={(e) => handleMarkerHover(e, "CD_INTC_08", "CD_INTC_08 — Interceptor Drone", "Hard-kill interceptor · Patrolling · 350m engagement range", "Engaging", "var(--chart-violet)", "asset")}
            onMouseLeave={clearHover}
          >
            <CounterDroneMarkerTopDown type="Bubble" status="Active" size={28} allegiance="Friendly" />
          </div>
          <div className="absolute" style={{ top: 18, left: -24, pointerEvents: "none", zIndex: 2 }}>{renderChip("CD_INTC_08")}</div>
        </div>
      )}

      {/* ── TRAIL PATHS + PREDICTION — gradient trail + predicted route ── */}
      {layerToggles.paths && layerToggles.threats && dynamicThreats.length > 0 && (
        <svg
          className="absolute inset-0 w-full h-full"
          style={{ pointerEvents: "none", zIndex: 6 }}
        >
          <defs>
            {/* Per-threat gradient defs are generated dynamically below */}
          </defs>
          {dynamicThreats.map((t) => {
            if (t.trail.length < 2) return null;
            const isSelected = highlightedEntity === t.id;
            const isLost = t.state === "Lost";
            const isTerminal = ["Neutralized", "Lost", "Escaped"].includes(t.state);

            const trailRGB = isLost ? "148,163,184" : t.state === "Neutralized" ? "34,197,94" : "255,255,255";
            const predColor = "#FF9800";

            const first = t.trail[0];
            const last = t.trail[t.trail.length - 1];
            const n = t.trail.length;
            const baseW = isSelected ? 3 : 2;

            /* ── ACTUAL TRAIL: gradient segments ── */
            const trailSegments: React.ReactNode[] = [];
            for (let i = 1; i < n; i++) {
              const p0 = t.trail[i - 1];
              const p1 = t.trail[i];
              const frac = i / (n - 1);
              const opacity = isTerminal ? 0.03 + frac * 0.25 : 0.04 + frac * 0.65;
              const width = isTerminal ? 0.5 + frac * 1 : 0.5 + frac * (baseW - 0.3);
              trailSegments.push(
                <line key={`seg-${t.id}-${i}`}
                  x1={`${p0.x}%`} y1={`${p0.y}%`} x2={`${p1.x}%`} y2={`${p1.y}%`}
                  stroke={`rgba(${trailRGB},${opacity})`} strokeWidth={width} strokeLinecap="round" />
              );
            }

            /* ── PREDICTION: segmented line to STATIC target (AI-predicted destination) ── */
            const hasTarget = !!t.target && !isTerminal;
            const tgt = t.target;
            // Target coords or fallback to velocity projection
            const predX = hasTarget ? tgt!.x : last.x + t.vx * 120;
            const predY = hasTarget ? tgt!.y : last.y + t.vy * 120;

            // Build predicted path as segments (% coords) with slight curve
            const predDx = predX - last.x;
            const predDy = predY - last.y;
            const predLen = Math.sqrt(predDx * predDx + predDy * predDy) || 1;
            const predArc = predLen * 0.15;
            const PRED_SEGS = 100;
            const predPts: { x: number; y: number }[] = [];
            for (let s = 0; s <= PRED_SEGS; s++) {
              const ft = s / PRED_SEGS;
              // Quadratic bezier: P = (1-t)²·A + 2(1-t)t·C + t²·B
              const cx = (last.x + predX) / 2 + (predDy / predLen) * predArc;
              const cy = (last.y + predY) / 2 - (predDx / predLen) * predArc;
              const px = (1 - ft) * (1 - ft) * last.x + 2 * (1 - ft) * ft * cx + ft * ft * predX;
              const py = (1 - ft) * (1 - ft) * last.y + 2 * (1 - ft) * ft * cy + ft * ft * predY;
              predPts.push({ x: px, y: py });
            }

            return (
              <g key={`trail-${t.id}`}>
                {/* ── GRADIENT TRAIL (actual traveled) ── */}
                {trailSegments}

                {/* Soft glow near head */}
                {!isTerminal && n > 4 && (
                  <line x1={`${t.trail[n - 3].x}%`} y1={`${t.trail[n - 3].y}%`}
                    x2={`${last.x}%`} y2={`${last.y}%`}
                    stroke={`rgba(${trailRGB},0.15)`} strokeWidth={baseW + 4} strokeLinecap="round" />
                )}

                {/* ── ORIGIN MARKER ── */}
                <circle cx={`${first.x}%`} cy={`${first.y}%`} r="6" fill="none"
                  stroke={`rgba(${trailRGB},${isTerminal ? 0.12 : 0.3})`} strokeWidth="1" />
                <circle cx={`${first.x}%`} cy={`${first.y}%`} r="2"
                  fill={`rgba(${trailRGB},${isTerminal ? 0.1 : 0.25})`} />

                {/* ── PREDICTED ROUTE TO TARGET ── */}
                {layerToggles.forecast && !isTerminal && predPts.length > 1 && (
                  <g>
                    {/* Dashed predicted path — small modern dashes */}
                    {(() => {
                      const segs: React.ReactNode[] = [];
                      for (let s = 0; s < predPts.length - 1; s++) {
                        if (s % 2 === 1) continue; // every other segment = gap
                        const a = predPts[s];
                        const b = predPts[s + 1];
                        segs.push(
                          <line key={`pred-${t.id}-${s}`}
                            x1={`${a.x}%`} y1={`${a.y}%`} x2={`${b.x}%`} y2={`${b.y}%`}
                            stroke="rgba(255,220,150,0.35)" strokeWidth="0.8" strokeLinecap="round" />
                        );
                      }
                      return segs;
                    })()}

                    {/* ── STATIC TARGET MARKER (AI-predicted destination) ── */}
                    {/* Outer pulse ring */}
                    <circle cx={`${predX}%`} cy={`${predY}%`} r="20" fill="none" stroke={predColor} strokeWidth="1" opacity="0.25" strokeDasharray="5 3" />
                    {/* Middle ring */}
                    <circle cx={`${predX}%`} cy={`${predY}%`} r="12" fill="rgba(255,152,0,0.08)" stroke={predColor} strokeWidth="1.5" opacity="0.55" />
                    {/* Inner dot */}
                    <circle cx={`${predX}%`} cy={`${predY}%`} r="4" fill={predColor} opacity="0.7" />
                    {/* Crosshair */}
                    <line x1={`${predX - 2}%`} y1={`${predY}%`} x2={`${predX + 2}%`} y2={`${predY}%`} stroke={predColor} strokeWidth="0.8" opacity="0.4" />
                    <line x1={`${predX}%`} y1={`${predY - 2}%`} x2={`${predX}%`} y2={`${predY + 2}%`} stroke={predColor} strokeWidth="0.8" opacity="0.4" />
                  </g>
                )}

                {/* ── LOST: last-known crosshair ── */}
                {isLost && (
                  <g>
                    <circle cx={`${last.x}%`} cy={`${last.y}%`} r="10" fill="none" stroke="var(--chart-slate)" strokeWidth="1" strokeDasharray="3 2" opacity="0.45" />
                    <line x1={`${last.x - 0.5}%`} y1={`${last.y}%`} x2={`${last.x + 0.5}%`} y2={`${last.y}%`} stroke="var(--chart-slate)" strokeWidth="1" opacity="0.4" />
                    <line x1={`${last.x}%`} y1={`${last.y - 0.5}%`} x2={`${last.x}%`} y2={`${last.y + 0.5}%`} stroke="var(--chart-slate)" strokeWidth="1" opacity="0.4" />
                  </g>
                )}
              </g>
            );
          })}
        </svg>
      )}

      {/* ── AI-PREDICTED TARGET LABELS (HTML overlay for rich styling) ── */}
      {layerToggles.paths && layerToggles.forecast && layerToggles.threats && dynamicThreats.length > 0 && (
        <div className="absolute inset-0 pointer-events-none" style={{ zIndex: 6 }}>
          {dynamicThreats.map((t) => {
            if (!t.target || ["Neutralized", "Lost", "Escaped"].includes(t.state)) return null;
            return (
              <div key={`tgt-${t.id}`} className="absolute" style={{
                left: `${t.target.x}%`, top: `${t.target.y}%`,
                transform: "translate(-50%, 20px)",
              }}>
                <div style={{
                  display: "flex", flexDirection: "column" as const, alignItems: "center", gap: 4,
                }}>
                  {/* AI badge + target name */}
                  <div style={{
                    display: "flex", alignItems: "center", gap: 4,
                    backgroundColor: "rgba(255,152,0,0.12)",
                    border: "1px solid rgba(255,152,0,0.25)",
                    borderRadius: 4, padding: "4px 8px",
                  }}>
                    <Sparkles size={8} style={{ color: "#FF9800", opacity: 0.8 }} />
                    <span style={{
                      fontSize: 8, fontWeight: 700, fontFamily: FG,
                      color: "#FF9800", letterSpacing: "0.03em",
                      textShadow: "0 1px 2px rgba(0,0,0,0.8)",
                    }}>
                      {t.target.label}
                    </span>
                  </div>
                  {/* AI confidence */}
                  <span style={{
                    fontSize: 8, fontWeight: 500, fontFamily: FG,
                    color: "rgba(255,152,0,0.6)",
                    fontVariantNumeric: "tabular-nums",
                    textShadow: "0 1px 2px rgba(0,0,0,0.8)",
                  }}>
                    AI {confidenceBand(t.target.confidence > 1 ? t.target.confidence/100 : t.target.confidence)} conf
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ---- DYNAMIC INTEL MARKERS (from burst simulation) ---- */}
      {layerToggles.intel && zoomLevel !== "far" && dynamicIntels.length > 0 && (
        <div className="absolute inset-0 pointer-events-none" style={{ zIndex: 9 }}>
          {dynamicIntels.map((intel) => {
            const color = intel.sourceType === "Radar" ? "var(--chart-green)"
              : intel.sourceType === "RF" || intel.sourceType === "ELINT" ? "var(--chart-violet)"
              : intel.sourceType === "Optical" || intel.sourceType === "IR" ? "var(--chart-cyan)"
              : "var(--chart-amber)";
            return (
              <div
                key={intel.id}
                className="absolute"
                style={{
                  pointerEvents: "auto",
                  top: `${intel.y}%`,
                  left: `${intel.x}%`,
                  transform: "translate(-50%, -50%)",
                  cursor: "pointer",
                  opacity: intel.opacity,
                  transition: "opacity 400ms ease",
                }}
                onClick={() => onClickIntel(intel.id)}
                onMouseEnter={(e) => handleMarkerHover(
                  e, intel.id,
                  `${intel.id} — ${intel.sourceType}`,
                  `${confidenceBand(intel.confidence > 1 ? intel.confidence/100 : intel.confidence)} confidence`,
                  "New", color, "intel"
                )}
                onMouseLeave={clearHover}
              >
                <div className="flex flex-col items-center" style={{ gap: 4 }}>
                  {renderIntelIcon(
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                      <circle cx="12" cy="12" r="8" fill="none" stroke={color} strokeWidth="1.2" opacity="0.3" />
                      <circle cx="12" cy="12" r="3" fill={color} opacity="0.5" />
                    </svg>,
                    color
                  )}
                  {renderChip(intel.id)}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ---- ZOOM SCALING — hide/show layers based on zoom level ---- */}
      {/* (Zoom-based visibility is handled inline by zoomLevel prop checks above) */}

      {/* ---- MAP COUPLING OVERLAY — Phase 6 entity highlighting ---- */}
      <MapCouplingOverlay highlightedEntity={highlightedEntity} onClickObservation={onClickObservation} onClickTrace={onClickTrace} />
    </div>
  );
}

/* ===================================================================
   AI FLOATING WIDGET — always-visible on map (top-left)
   Shows real-time AI pipeline activity
   =================================================================== */
const AI_WIDGET_CSS = `
  @keyframes aiPulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.5; }
  }
  @keyframes aiSweep {
    0% { transform: translateX(-100%); }
    100% { transform: translateX(200%); }
  }
  @keyframes aiFadeIn {
    from { opacity: 0; transform: translateY(-8px); }
    to { opacity: 1; transform: translateY(0); }
  }
  @keyframes statusBlink {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.3; }
  }
`;

function AIFloatingWidget({ onOpenPanel, panelActive }: { onOpenPanel: () => void; panelActive: boolean }) {
  const pendingRecs = aiSuggestions.filter(s => s.status === "Pending");
  const autoDispatched = aiSuggestions.filter(s => s.dispatch_mode === "AUTO_DISPATCH_ELIGIBLE");
  const totalThreatsTracked = threats.length;
  const criticalThreats = threats.filter(t => t.priorityTier === "Critical").length;

  return (
    <>
      <style>{AI_WIDGET_CSS}</style>
      <div
        style={{
          position: "absolute",
          top: 56,
          left: "var(--space-4)",
          zIndex: 18,
          animation: "aiFadeIn 400ms ease-out",
        }}
      >
        <div
          style={{
            backgroundColor: "var(--card)",
            borderRadius: "var(--radius)",
            border: "1px solid var(--border)",
            boxShadow: "var(--elevation-md)",
            fontFamily: FG,
            width: 260,
            overflow: "hidden",
          }}
        >
          {/* Gradient accent line */}
          <div style={{ position: "relative", height: 2, overflow: "hidden" }}>
            <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, #6172F3, #7A89F5, #6172F3)" }} />
            <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.6), transparent)", animation: "aiSweep 2s ease-in-out infinite" }} />
          </div>

          {/* Header */}
          <div style={{ padding: "12px 12px 8px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <BrainCircuit style={{ width: 14, height: 14, color: "#6172F3" }} />
              <span style={{ fontSize: 12, fontWeight: 700, color: "var(--foreground)", letterSpacing: "0.02em" }}>ATMOS AI</span>
              <div style={{ width: 5, height: 5, borderRadius: "50%", backgroundColor: "#22c55e", animation: "aiPulse 2s ease-in-out infinite" }} />
            </div>
            <span style={{ fontSize: 12, color: "var(--muted-foreground)" }}>Live</span>
          </div>

          {/* Pipeline status row */}
          <div style={{ padding: "4px 12px 8px", display: "flex", gap: 8 }}>
            {/* Intel AI */}
            <div style={{
              flex: 1, padding: "8px 8px", borderRadius: "var(--radius)",
              backgroundColor: "rgba(97,114,243,0.06)", border: "1px solid rgba(97,114,243,0.12)",
            }}>
              <div style={{ fontSize: 8, fontWeight: 600, color: "#6172F3", letterSpacing: "0.06em", marginBottom: 4 }}>INTEL AI</div>
              <div style={{ fontSize: 16, fontWeight: 700, color: "var(--foreground)", lineHeight: 1 }}>{totalThreatsTracked}</div>
              <div style={{ fontSize: 12, color: "var(--muted-foreground)", marginTop: 4 }}>threats tracked</div>
              {criticalThreats > 0 && (
                <div style={{ display: "flex", alignItems: "center", gap: 4, marginTop: 4 }}>
                  <div style={{ width: 4, height: 4, borderRadius: "50%", backgroundColor: "var(--chart-red)", animation: "aiPulse 1.5s ease-in-out infinite" }} />
                  <span style={{ fontSize: 12, fontWeight: 600, color: "var(--chart-red)" }}>{criticalThreats} critical</span>
                </div>
              )}
            </div>

            {/* Strike AI */}
            <div style={{
              flex: 1, padding: "8px 8px", borderRadius: "var(--radius)",
              backgroundColor: "rgba(97,114,243,0.06)", border: "1px solid rgba(97,114,243,0.12)",
            }}>
              <div style={{ fontSize: 8, fontWeight: 600, color: "#6172F3", letterSpacing: "0.06em", marginBottom: 4 }}>STRIKE AI</div>
              <div style={{ fontSize: 16, fontWeight: 700, color: "var(--foreground)", lineHeight: 1 }}>{pendingRecs.length}</div>
              <div style={{ fontSize: 12, color: "var(--muted-foreground)", marginTop: 4 }}>pending review</div>
              {autoDispatched.length > 0 && (
                <div style={{ display: "flex", alignItems: "center", gap: 4, marginTop: 4 }}>
                  <Zap style={{ width: 8, height: 8, color: "#6172F3" }} />
                  <span style={{ fontSize: 12, fontWeight: 500, color: "var(--muted-foreground)" }}>{autoDispatched.length} auto</span>
                </div>
              )}
            </div>
          </div>

          {/* Pending recommendation preview — show top 1 */}
          {pendingRecs.length > 0 && (
            <div style={{ padding: "0 12px 8px" }}>
              <div
                onClick={onOpenPanel}
                style={{
                  padding: "8px 12px",
                  borderRadius: "var(--radius)",
                  border: "1px solid var(--border)",
                  backgroundColor: "var(--background)",
                  cursor: "pointer",
                  transition: "border-color 150ms ease",
                }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLDivElement).style.borderColor = "#6172F3"; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLDivElement).style.borderColor = "var(--border)"; }}
              >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 4 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                    <Sparkles style={{ width: 10, height: 10, color: "#6172F3" }} />
                    <span style={{ fontSize: 12, fontWeight: 600, color: "var(--foreground)" }}>
                      {pendingRecs[0].threatId} — {pendingRecs[0].priorityTier}
                    </span>
                  </div>
                  <span style={{
                    fontSize: 12, fontWeight: 600, padding: "0px 4px",
                    borderRadius: "var(--radius)",
                    backgroundColor: pendingRecs[0].priorityTier === "Critical" ? "var(--badge-error-bg)" : "var(--badge-warning-bg)",
                    color: pendingRecs[0].priorityTier === "Critical" ? "var(--badge-error-text)" : "var(--badge-warning-text)",
                  }}>
                    P(N) {Math.round(pendingRecs[0].expected_neutralization_probability * 100)}%
                  </span>
                </div>
                <div style={{ fontSize: 12, color: "var(--muted-foreground)", lineHeight: 1.4, marginBottom: 8 }}>
                  {pendingRecs[0].rationale_summary.length > 80
                    ? pendingRecs[0].rationale_summary.substring(0, 80) + "…"
                    : pendingRecs[0].rationale_summary}
                </div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <span style={{ fontSize: 12, color: "#6172F3", fontWeight: 600 }}>
                    Review recommendation
                  </span>
                  <ArrowRight style={{ width: 10, height: 10, color: "#6172F3" }} />
                </div>
              </div>
            </div>
          )}

          {/* View all button */}
          <button
            onClick={onOpenPanel}
            style={{
              width: "100%", padding: "8px 12px",
              border: "none", borderTop: "1px solid var(--border)",
              backgroundColor: panelActive ? "rgba(97,114,243,0.06)" : "transparent",
              cursor: "pointer", fontFamily: FG,
              display: "flex", alignItems: "center", justifyContent: "center", gap: 4,
              fontSize: 12, fontWeight: 600,
              color: "#6172F3",
              transition: "background-color 150ms ease",
            }}
            onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = "rgba(97,114,243,0.06)"; }}
            onMouseLeave={(e) => { if (!panelActive) e.currentTarget.style.backgroundColor = "transparent"; }}
          >
            <span>View all AI activity</span>
            <ArrowRight style={{ width: 10, height: 10 }} />
          </button>
        </div>
      </div>
    </>
  );
}

/* ===================================================================
   MISSION CONTROL FLOATING WIDGET — compact mission status
   =================================================================== */

function MissionControlWidget({ onOpenStrike, panelActive }: { onOpenStrike: () => void; panelActive: boolean }) {
  const activeMissions = missions.filter(m => m.strike_state === "ACTIVE" || m.strike_state === "DISPATCHED");
  const plannedMissions = missions.filter(m => m.strike_state === "PLANNED" || m.strike_state === "QUEUED");
  const pendingApproval = missions.filter(m => m.approval_state === "PENDING_APPROVAL");

  if (activeMissions.length === 0 && plannedMissions.length === 0) return null;

  return (
    <div
      style={{
        position: "absolute",
        top: 280,
        left: "var(--space-4)",
        zIndex: 18,
        animation: "aiFadeIn 400ms ease-out 200ms both",
      }}
    >
      <div
        style={{
          backgroundColor: "var(--card)",
          borderRadius: "var(--radius)",
          border: "1px solid var(--border)",
          boxShadow: "var(--elevation-md)",
          fontFamily: FG,
          width: 220,
          overflow: "hidden",
        }}
      >
        {/* Accent line */}
        <div style={{ height: 2, background: "linear-gradient(90deg, #06b6d4, #6172F3)" }} />

        {/* Header */}
        <div style={{ padding: "8px 12px 4px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Target style={{ width: 12, height: 12, color: "#06b6d4" }} />
            <span style={{ fontSize: 12, fontWeight: 700, color: "var(--foreground)", letterSpacing: "0.02em" }}>MISSIONS</span>
          </div>
          <span style={{ fontSize: 12, color: "var(--muted-foreground)" }}>{activeMissions.length + plannedMissions.length} total</span>
        </div>

        {/* Compact stats */}
        <div style={{ padding: "4px 12px 8px", display: "flex", gap: 8 }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 20, fontWeight: 700, color: "var(--foreground)", lineHeight: 1 }}>{activeMissions.length}</div>
            <div style={{ fontSize: 12, color: "var(--muted-foreground)", marginTop: 4 }}>active</div>
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 20, fontWeight: 700, color: "var(--foreground)", lineHeight: 1 }}>{plannedMissions.length}</div>
            <div style={{ fontSize: 12, color: "var(--muted-foreground)", marginTop: 4 }}>planned</div>
          </div>
          {pendingApproval.length > 0 && (
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 20, fontWeight: 700, color: "var(--chart-amber)", lineHeight: 1 }}>{pendingApproval.length}</div>
              <div style={{ fontSize: 12, color: "var(--chart-amber)", marginTop: 4 }}>awaiting</div>
            </div>
          )}
        </div>

        {/* Active mission preview — top one */}
        {activeMissions.length > 0 && (
          <div style={{ padding: "0 12px 8px" }}>
            <div style={{ padding: "8px 8px", borderRadius: "var(--radius)", border: "1px solid var(--border)", backgroundColor: "var(--background)" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 4 }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: "var(--foreground)" }}>{activeMissions[0].name}</span>
                <span style={{ fontSize: 8, fontWeight: 500, color: "#22c55e", padding: "0px 4px", borderRadius: 2, backgroundColor: "rgba(34,197,94,0.08)", border: "1px solid rgba(34,197,94,0.15)" }}>ACTIVE</span>
              </div>
              <div style={{ fontSize: 12, color: "var(--muted-foreground)" }}>
                P(N) {Math.round(activeMissions[0].expected_neutralization_probability * 100)}% · {activeMissions[0].id}
              </div>
            </div>
          </div>
        )}

        {/* CTA */}
        <button
          onClick={onOpenStrike}
          style={{
            width: "100%", padding: "8px 12px", border: "none",
            borderTop: "1px solid var(--border)",
            backgroundColor: panelActive ? "rgba(6,182,212,0.06)" : "transparent",
            cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 4,
            fontSize: 12, fontWeight: 500, color: "#06b6d4", fontFamily: FG,
            transition: "background-color 150ms",
          }}
          onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = "rgba(6,182,212,0.06)"; }}
          onMouseLeave={(e) => { if (!panelActive) e.currentTarget.style.backgroundColor = "transparent"; }}
        >
          <span>Open Strike panel</span>
          <ArrowRight style={{ width: 10, height: 10 }} />
        </button>
      </div>
    </div>
  );
}

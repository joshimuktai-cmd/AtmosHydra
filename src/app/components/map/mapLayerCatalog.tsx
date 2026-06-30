/**
 * mapLayerCatalog — the single source of truth for "every icon on the map",
 * mirroring the Layers side panel (Geographical · Sensors · C-UAS · UAS),
 * one entry per row incl. friend/foe variants and line/area styles.
 *
 * Both /2dicons (symbol catalog) and /asset-hovers (hover-state catalog)
 * render from this list so they stay in lockstep with the Layers panel.
 */
import React from "react";
import {
  UasGlyph, SensorGlyph, CuasGlyph, GcsGlyph, VpGlyph, VaGlyph, SitrepGlyph, NATO,
} from "./MapGlyphs";
import { renderVariant, type GlyphSpec } from "./mapGlyphVariants";

const FRIEND = NATO.friend;     // cyan
const FOE = NATO.hostile;       // red
const CUAS_C = "#BF00FF";       // C-UAS family (EM field)
const SITREP_C = "#06B6D4";     // visual report
const JURIS_C = "#F59E0B";      // jurisdiction
const BORDER_C = "#94A3B8";     // international border
const AIR_C = "#6172F3";        // airspace
const TEAL = "#2ED3B7";         // flight path

/* ── line / area swatches (sized to the icon stage) ── */
function Sw({ size, children }: { size: number; children: React.ReactNode }) {
  return <svg width={size} height={size} viewBox="0 0 48 48">{children}</svg>;
}
const FlightPath = (c: string, size: number) => (
  <Sw size={size}><path d="M6 32 L40 16" fill="none" stroke={c} strokeWidth={2.6} strokeDasharray="5 4" strokeLinecap="round" /><path d="M34 11 L43 16 L36 21 Z" fill={c} /></Sw>
);
const TrackLine = (c: string, size: number) => (
  <Sw size={size}><path d="M6 36 C16 30 18 18 26 16 C33 14 38 22 42 14" fill="none" stroke={c} strokeWidth={2.4} strokeDasharray="4 3.5" strokeLinecap="round" /><circle cx={6} cy={36} r={2.4} fill={c} /><circle cx={42} cy={14} r={2.4} fill={c} /></Sw>
);
const Coverage = (c: string, size: number) => (
  <Sw size={size}><circle cx={24} cy={24} r={16} fill={`${c}1f`} stroke={c} strokeWidth={2.2} strokeDasharray="4 3.5" /></Sw>
);
const EMSector = (c: string, size: number) => (
  <Sw size={size}><path d="M24 24 L8 12 A20 20 0 0 1 40 12 Z" fill={`${c}33`} stroke={c} strokeWidth={2} strokeLinejoin="round" /></Sw>
);
const Border = (c: string, size: number) => (
  <Sw size={size}><path d="M6 34 C18 30 16 16 26 14 C34 12 38 22 42 16" fill="none" stroke={c} strokeWidth={3} strokeDasharray="6 5" strokeLinecap="round" /></Sw>
);
const Jurisdiction = (c: string, size: number) => (
  <Sw size={size}><rect x={8} y={10} width={32} height={28} rx={5} fill={`${c}14`} stroke={c} strokeWidth={2.2} strokeDasharray="5 4" /></Sw>
);
const Airspace = (c: string, size: number) => (
  <Sw size={size}>{[14, 22, 30].map((y, i) => (
    <line key={i} x1={9} y1={y} x2={39} y2={y} stroke={c} strokeWidth={2} strokeDasharray="5 3.5" strokeLinecap="round" opacity={0.95 - i * 0.18} />
  ))}</Sw>
);
const SatLink = (c: string, size: number) => (
  <Sw size={size}>
    <rect x={18} y={7} width={12} height={8} rx={2} fill={c} stroke="#fff" strokeWidth={1.4} />
    <rect x={12} y={9} width={5} height={4} rx={1} fill={c} stroke="#fff" strokeWidth={1.1} />
    <rect x={31} y={9} width={5} height={4} rx={1} fill={c} stroke="#fff" strokeWidth={1.1} />
    <line x1={24} y1={15} x2={24} y2={38} stroke={c} strokeWidth={2} strokeDasharray="3 3" strokeLinecap="round" />
    <circle cx={24} cy={40} r={2.6} fill={c} stroke="#fff" strokeWidth={1.2} />
  </Sw>
);
/** VP + VA shown together (the panel rows pair them). */
const ProtectedPair = (c: string, size: number) => (
  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
    <VpGlyph color={c} size={size * 0.74} />
    <VaGlyph color={c} size={size * 0.74} />
  </div>
);

export interface LayerIcon {
  group: string;
  label: string;
  /** /2dicons one-liner. */
  desc: string;
  /** /asset-hovers tooltip (id + 1–2 info lines + accent). */
  tip: { title: string; lines: string[]; accent: string };
  /** Option 1 · Solid render (the live-map glyph). */
  render: (size: number) => React.ReactNode;
  /** Type/colour spec used to re-draw this row in the Line / Badge options. */
  spec: GlyphSpec;
}

export const LAYER_GROUPS = ["Geographical", "Sensors", "C-UAS", "UAS"] as const;

/** Three SEPARATE icon vocabularies shown as tabs on /2dicons — each draws
 *  every asset type its own way (a radar / camera looks different in each). */
export const ICON_OPTIONS = [
  { id: 1, label: "Silhouette", blurb: "Filled illustrative forms — eye, top-down radar disc, quad rotor. Solid affiliation fill + white keyline. The live-map set." },
  { id: 2, label: "Equipment", blurb: "Outlined literal hardware — a CCTV camera, a radar dish on a stand, a comms tower, an airplane, a laptop GCS, binoculars." },
  { id: 3, label: "Illustration", blurb: "Detailed, shaded, realistic depictions — a quadcopter with spinning props, a parabolic dish radar, an EO/IR gimbal-ball turret, a phased-array C-UAS jammer, a field camera, a rugged laptop GCS." },
] as const;
export type IconOption = 1 | 2 | 3;

export const LAYER_ICONS: LayerIcon[] = [
  /* ── Geographical ── */
  { group: "Geographical", label: "Jurisdictions", desc: "Area-of-responsibility boundary — dashed rounded zone.",
    tip: { title: "Jalandhar AOR", lines: ["Jurisdiction zone", "XI Corps"], accent: JURIS_C }, render: (s) => Jurisdiction(JURIS_C, s), spec: { sym: "swatch", kind: "jurisdiction", color: JURIS_C } },
  { group: "Geographical", label: "VA / VP · Friend", desc: "Protected point (shield) + area (zone), friendly.",
    tip: { title: "Pathankot AB", lines: ["VP / VA · Friendly", "Critical"], accent: FRIEND }, render: (s) => ProtectedPair(FRIEND, s), spec: { sym: "pair", color: FRIEND } },
  { group: "Geographical", label: "VA / VP · Foe", desc: "Intel-derived foe protected point + area.",
    tip: { title: "Foe Bn HQ", lines: ["VP / VA · Foe", "75% IMINT"], accent: FOE }, render: (s) => ProtectedPair(FOE, s), spec: { sym: "pair", color: FOE } },
  { group: "Geographical", label: "International Border", desc: "Recognised boundary line — heavy dashed stroke.",
    tip: { title: "International Border", lines: ["Recognised boundary"], accent: BORDER_C }, render: (s) => Border(BORDER_C, s), spec: { sym: "swatch", kind: "border", color: BORDER_C } },
  { group: "Geographical", label: "Airspace Layers", desc: "Stacked altitude bands (ground → high-altitude).",
    tip: { title: "Airspace Layers", lines: ["Altitude bands", "0–60,000 ft"], accent: AIR_C }, render: (s) => Airspace(AIR_C, s), spec: { sym: "swatch", kind: "airspace", color: AIR_C } },

  /* ── Sensors ── */
  { group: "Sensors", label: "Radar · Friend", desc: "Friendly radar — disc + rotating sweep.",
    tip: { title: "Pathankot Radar", lines: ["Sensor · RADAR", "60 km range"], accent: FRIEND }, render: (s) => <SensorGlyph kind="RADAR" color={FRIEND} size={s} />, spec: { sym: "sensor", kind: "RADAR", color: FRIEND } },
  { group: "Sensors", label: "Radar · Foe", desc: "Intel-derived foe radar.",
    tip: { title: "Suspected Foe Radar", lines: ["Foe Sensor · RADAR", "intel-derived"], accent: FOE }, render: (s) => <SensorGlyph kind="RADAR" color={FOE} size={s} />, spec: { sym: "sensor", kind: "RADAR", color: FOE } },
  { group: "Sensors", label: "EO/IR · Friend", desc: "Friendly pan-tilt camera (eye / lens).",
    tip: { title: "Mukerian EO/IR", lines: ["Sensor · EO/IR", "18 km range"], accent: FRIEND }, render: (s) => <SensorGlyph kind="EO/IR" color={FRIEND} size={s} />, spec: { sym: "sensor", kind: "EO/IR", color: FRIEND } },
  { group: "Sensors", label: "EO/IR · Foe", desc: "Intel-derived foe EO/IR.",
    tip: { title: "Foe EO/IR Mast", lines: ["Foe Sensor · EO/IR", "intel-derived"], accent: FOE }, render: (s) => <SensorGlyph kind="EO/IR" color={FOE} size={s} />, spec: { sym: "sensor", kind: "EO/IR", color: FOE } },
  { group: "Sensors", label: "RF · Friend", desc: "Friendly passive RF — antenna + wave rings.",
    tip: { title: "Jalandhar Passive RF", lines: ["Sensor · RF", "35 km range"], accent: FRIEND }, render: (s) => <SensorGlyph kind="RF" color={FRIEND} size={s} />, spec: { sym: "sensor", kind: "RF", color: FRIEND } },
  { group: "Sensors", label: "RF · Foe", desc: "Intel-derived foe RF scanner.",
    tip: { title: "Foe RF Scanner", lines: ["Foe Sensor · RF", "intel-derived"], accent: FOE }, render: (s) => <SensorGlyph kind="RF" color={FOE} size={s} />, spec: { sym: "sensor", kind: "RF", color: FOE } },
  { group: "Sensors", label: "Sensor Coverage", desc: "Detection footprint — dashed range ring.",
    tip: { title: "Sensor coverage", lines: ["Detection footprint"], accent: FRIEND }, render: (s) => Coverage(FRIEND, s), spec: { sym: "swatch", kind: "coverage", color: FRIEND } },
  { group: "Sensors", label: "SITREPs", desc: "Field visual report — camera marker.",
    tip: { title: "SR-2401", lines: ["Visual SITREP", "Op. R. Singh · Sector 7"], accent: SITREP_C }, render: (s) => <SitrepGlyph color={SITREP_C} size={s} />, spec: { sym: "sitrep", color: SITREP_C } },

  /* ── C-UAS ── */
  { group: "C-UAS", label: "Handheld · Friend", desc: "Operator-carried directional effector.",
    tip: { title: "Handheld C-UAS", lines: ["C-UAS · Handheld", "Friendly · Ready"], accent: FRIEND }, render: (s) => <CuasGlyph color={FRIEND} ring="" kind="handheld" size={s} />, spec: { sym: "cuas", kind: "handheld", color: FRIEND } },
  { group: "C-UAS", label: "Handheld · Foe", desc: "Intel-derived foe handheld jammer.",
    tip: { title: "Foe Handheld EW", lines: ["Foe C-UAS · Handheld", "intel-derived"], accent: FOE }, render: (s) => <CuasGlyph color={FOE} ring="" kind="handheld" size={s} />, spec: { sym: "cuas", kind: "handheld", color: FOE } },
  { group: "C-UAS", label: "Vehicle Mounted · Friend", desc: "Mobile effector with a roof mast.",
    tip: { title: "Vehicle C-UAS", lines: ["C-UAS · Vehicle", "Friendly · Ready"], accent: FRIEND }, render: (s) => <CuasGlyph color={FRIEND} ring="" kind="vehicle" size={s} />, spec: { sym: "cuas", kind: "vehicle", color: FRIEND } },
  { group: "C-UAS", label: "Vehicle Mounted · Foe", desc: "Intel-derived foe vehicle EW.",
    tip: { title: "Foe Mobile EW", lines: ["Foe C-UAS · Vehicle", "intel-derived"], accent: FOE }, render: (s) => <CuasGlyph color={FOE} ring="" kind="vehicle" size={s} />, spec: { sym: "cuas", kind: "vehicle", color: FOE } },
  { group: "C-UAS", label: "Fixed · Friend", desc: "Hardened fixed emitter.",
    tip: { title: "MPCDS · Pathankot", lines: ["C-UAS · Fixed", "Friendly · Ready"], accent: FRIEND }, render: (s) => <CuasGlyph color={FRIEND} ring="" kind="fixed" size={s} />, spec: { sym: "cuas", kind: "fixed", color: FRIEND } },
  { group: "C-UAS", label: "Fixed · Foe", desc: "Intel-derived foe fixed jammer.",
    tip: { title: "Foe Bn HQ EW", lines: ["Foe C-UAS · Fixed", "12 km · 80% SIGINT"], accent: FOE }, render: (s) => <CuasGlyph color={FOE} ring="" kind="fixed" size={s} />, spec: { sym: "cuas", kind: "fixed", color: FOE } },
  { group: "C-UAS", label: "CUAS EM Field", desc: "Emission / engagement arc from an effector.",
    tip: { title: "EM / engagement", lines: ["Effector emission arc"], accent: CUAS_C }, render: (s) => EMSector(CUAS_C, s), spec: { sym: "swatch", kind: "emsector", color: CUAS_C } },

  /* ── UAS ── */
  { group: "UAS", label: "Multi Rotor · Friend", desc: "Friendly quad-rotor, heading-oriented.",
    tip: { title: "UAS-6612", lines: ["Friendly · Quadcopter", "1,200 m · 96 km/h"], accent: FRIEND }, render: (s) => <UasGlyph color={FRIEND} kind="multirotor" size={s} />, spec: { sym: "uas", kind: "multirotor", color: FRIEND } },
  { group: "UAS", label: "Multi Rotor · Foe", desc: "Hostile quad-rotor track.",
    tip: { title: "TH-8830", lines: ["Foe · Quadcopter", "1,850 m · inbound"], accent: FOE }, render: (s) => <UasGlyph color={FOE} kind="multirotor" size={s} />, spec: { sym: "uas", kind: "multirotor", color: FOE } },
  { group: "UAS", label: "Fixed Wing · Friend", desc: "Friendly fixed-wing (swept delta).",
    tip: { title: "UAS-4410", lines: ["Friendly · Fixed-wing", "2,400 m · 140 km/h"], accent: FRIEND }, render: (s) => <UasGlyph color={FRIEND} kind="fixedwing" size={s} />, spec: { sym: "uas", kind: "fixedwing", color: FRIEND } },
  { group: "UAS", label: "Fixed Wing · Foe", desc: "Hostile fixed-wing track.",
    tip: { title: "TH-3107", lines: ["Foe · Bayraktar TB2", "1,850 m · inbound"], accent: FOE }, render: (s) => <UasGlyph color={FOE} kind="fixedwing" size={s} />, spec: { sym: "uas", kind: "fixedwing", color: FOE } },
  { group: "UAS", label: "UAS Tracks", desc: "Historical / predicted track line.",
    tip: { title: "Track TR-8362", lines: ["UAS track history"], accent: FRIEND }, render: (s) => TrackLine(FRIEND, s), spec: { sym: "swatch", kind: "track", color: FRIEND } },
  { group: "UAS", label: "UAS GCS Link", desc: "Ground control station + command link.",
    tip: { title: "Adampur GCS", lines: ["Ground Control Station", "Friendly"], accent: FRIEND }, render: (s) => <GcsGlyph color={FRIEND} size={s} />, spec: { sym: "gcs", color: FRIEND } },
  { group: "UAS", label: "UAS Satellite Link", desc: "BLOS satellite control link.",
    tip: { title: "SATCOM Link", lines: ["BLOS · satellite control"], accent: FRIEND }, render: (s) => SatLink(FRIEND, s), spec: { sym: "swatch", kind: "satlink", color: FRIEND } },
  { group: "UAS", label: "Flight path", desc: "Planned / flown route with heading.",
    tip: { title: "Flight path", lines: ["Planned route"], accent: TEAL }, render: (s) => FlightPath(TEAL, s), spec: { sym: "swatch", kind: "flightpath", color: TEAL } },
];

/** Icons for a given design option; Option 1 = the live-map Solid set. */
export function getLayerIcons(variant: IconOption): LayerIcon[] {
  if (variant === 1) return LAYER_ICONS;
  return LAYER_ICONS.map((it) => ({ ...it, render: (s: number) => renderVariant(variant, it.spec, s) }));
}

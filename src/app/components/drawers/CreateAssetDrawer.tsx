/**
 * CreateAssetDrawer — 2-step asset creation form.
 * Step 1: Choose type (Drone / Counter-Drone / Defender)
 * Step 2: Fill in type-specific fields
 */

import React, { useEffect, useState, useCallback } from "react";
import { SidePanel } from "./SidePanel";
import { EdgeSelect } from "../shared/EdgeSelect";
import { useDrawer } from "./DrawerContext";
import { Check, ChevronLeft, Radio, Shield, Crosshair } from "lucide-react";

const FG = "'Figtree', sans-serif";

/* ── Design tokens ──────────────────────────────────────────────────── */
const BLUE    = "#2563EB";
const GREEN   = "#17B26A";
const RED     = "#F04438";
const AMBER   = "#D97706";
const INDIGO  = "#6366F1";

/* ── Helpers ────────────────────────────────────────────────────────── */

function inputStyle(focus: boolean): React.CSSProperties {
  return {
    width: "100%", boxSizing: "border-box" as const,
    height: 42, padding: "0 16px",
    borderRadius: "var(--radius-button)",
    border: `1px solid ${focus ? "var(--ring)" : "var(--border)"}`,
    backgroundColor: "var(--background)",
    color: "var(--foreground)",
    fontSize: 14, fontFamily: FG,
    outline: "none",
    transition: "border-color 120ms",
  };
}

function textareaStyle(): React.CSSProperties {
  return {
    width: "100%", boxSizing: "border-box" as const,
    minHeight: 92, padding: "12px 16px",
    borderRadius: "var(--radius-button)",
    border: "1px solid var(--border)",
    backgroundColor: "var(--background)",
    color: "var(--foreground)",
    fontSize: 14, fontFamily: FG,
    outline: "none", resize: "vertical" as const,
    lineHeight: "22px",
  };
}

/* ── Field wrapper ──────────────────────────────────────────────────── */

function Field({
  label, required, hint, children,
}: {
  label: string; required?: boolean; hint?: string; children: React.ReactNode;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <label style={{ fontSize: 12, fontWeight: 600, color: "var(--foreground)", fontFamily: FG }}>
        {label}{required && <span style={{ color: RED, marginLeft: 4 }}>*</span>}
      </label>
      {children}
      {hint && <span style={{ fontSize: 12, color: "var(--muted-foreground)", fontFamily: FG, lineHeight: "17px" }}>{hint}</span>}
    </div>
  );
}

/* ── Two-column row ─────────────────────────────────────────────────── */

function Row2({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
      {children}
    </div>
  );
}

/* ── Three-column row (wider drawer) ───────────────────────────────── */

function Row3({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 20 }}>
      {children}
    </div>
  );
}

/* ── Section heading ────────────────────────────────────────────────── */

function FormSection({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <div style={{ border: "1px solid var(--border)", borderRadius: "var(--radius)", backgroundColor: "var(--card)", overflow: "hidden" }}>
      {/* Grey header bar — matches SidePanel Section widget */}
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "12px 16px",
        borderBottom: "1px solid var(--border)",
        backgroundColor: "var(--secondary)",
      }}>
        <span style={{
          fontSize: 12, fontFamily: FG, fontWeight: 700,
          letterSpacing: "0.1em", textTransform: "uppercase" as const,
          color: "var(--card-foreground)",
        }}>
          {title}
        </span>
        {description && (
          <span style={{ fontSize: 12, fontFamily: FG, color: "var(--muted-foreground)", fontWeight: 500 }}>
            {description}
          </span>
        )}
      </div>
      {/* Body */}
      <div style={{ display: "flex", flexDirection: "column", gap: 20, padding: "20px 20px" }}>
        {children}
      </div>
    </div>
  );
}

/* ── Multi-select chip group ────────────────────────────────────────── */

function ChipGroup({
  label, options, selected, onChange, colorFn,
}: {
  label: string;
  options: string[];
  selected: string[];
  onChange: (v: string[]) => void;
  colorFn?: (s: string) => string;
}) {
  const toggle = (opt: string) => {
    onChange(selected.includes(opt) ? selected.filter((s) => s !== opt) : [...selected, opt]);
  };
  return (
    <Field label={label}>
      <div style={{ display: "flex", flexWrap: "wrap" as const, gap: 8 }}>
        {options.map((opt) => {
          const active = selected.includes(opt);
          const c = colorFn ? colorFn(opt) : INDIGO;
          return (
            <button
              key={opt}
              type="button"
              onClick={() => toggle(opt)}
              style={{
                padding: "4px 12px", borderRadius: 4, cursor: "pointer",
                fontSize: 12, fontFamily: FG, fontWeight: 600,
                border: `1px solid ${active ? c : "var(--border)"}`,
                backgroundColor: active ? `${c}22` : "var(--background)",
                color: active ? c : "var(--muted-foreground)",
                transition: "all 120ms",
              }}
            >{opt}</button>
          );
        })}
      </div>
    </Field>
  );
}

/* ── Confidence / slider ────────────────────────────────────────────── */

function SliderField({
  label, value, min = 0, max = 1, step = 0.01, format,
  onChange,
}: {
  label: string; value: number; min?: number; max?: number;
  step?: number; format: (v: number) => string; onChange: (v: number) => void;
}) {
  const pct = ((value - min) / (max - min)) * 100;
  const color = value > 0.8 ? RED : value > 0.5 ? AMBER : GREEN;
  return (
    <Field label={label}>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <input
          type="range" min={min} max={max} step={step} value={value}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          style={{ flex: 1, accentColor: color, cursor: "pointer" }}
        />
        <span style={{ fontSize: 12, fontFamily: FG, fontWeight: 700, color, minWidth: 36, textAlign: "right" as const }}>
          {format(value)}
        </span>
      </div>
      <div style={{ height: 4, borderRadius: 2, backgroundColor: "var(--border)", overflow: "hidden" }}>
        <div style={{ width: `${pct}%`, height: "100%", backgroundColor: color, borderRadius: 2, transition: "width 80ms" }} />
      </div>
    </Field>
  );
}

/* ── FocusedInput ───────────────────────────────────────────────────── */

function FInput({
  value, onChange, placeholder, type = "text",
}: {
  value: string; onChange: (v: string) => void; placeholder?: string; type?: string;
}) {
  const [focused, setFocused] = useState(false);
  return (
    <input
      type={type}
      value={value}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={inputStyle(focused)}
    />
  );
}

/* ── freq band color helper ─────────────────────────────────────────── */
function freqColor(b: string): string {
  const s = b.toLowerCase();
  if (s.includes("433") || s.includes("868")) return "#9B59B6";
  if (s.includes("900") || s.includes("915")) return "#3498DB";
  if (s.includes("2.4"))                      return "#2ECC71";
  if (s.includes("5.8"))                      return "#E67E22";
  if (s.includes("gnss") || s.includes("l1") || s.includes("l2")) return "#F1C40F";
  if (s.includes("c-band"))                   return "#E74C3C";
  if (s.includes("nm") || s.includes("1064")) return "#00ffcc";
  return "#95A5A6";
}
function subColor(s: string): string {
  const l = s.toLowerCase();
  if (l.includes("c2"))       return "#E74C3C";
  if (l.includes("gnss"))     return "#F1C40F";
  if (l.includes("video"))    return "#CC1AFF";
  if (l.includes("airframe")) return "#FF6B35";
  if (l.includes("ism"))      return "#3498DB";
  if (l.includes("rf"))       return "#2ECC71";
  return "#95A5A6";
}

/* ── STEP 1 — Type selector ─────────────────────────────────────────── */

const TYPE_CARDS = [
  {
    type: "Drone" as const,
    label: "Army Drone",
    desc: "Friendly UAV owned and operated by the army — surveillance, reconnaissance, MALE, or tactical platform",
    icon: <Radio style={{ width: 22, height: 22 }} />,
    color: BLUE,
    bg: `${BLUE}14`,
    border: `${BLUE}55`,
  },
  {
    type: "Counter-Drone" as const,
    label: "Counter-Drone (C-UAS)",
    desc: "RF jammer, kinetic interceptor, directed energy weapon, or integrated C-UAS system",
    icon: <Shield style={{ width: 22, height: 22 }} />,
    color: GREEN,
    bg: `${GREEN}14`,
    border: `${GREEN}55`,
  },
  {
    type: "Defender" as const,
    label: "Defender Drone",
    desc: "Friendly interceptor drone, patrol platform, or swarm unit providing active air defence",
    icon: <Radio style={{ width: 22, height: 22 }} />,
    color: INDIGO,
    bg: `${INDIGO}14`,
    border: `${INDIGO}55`,
  },
] as const;

function TypeStep({ onSelect }: { onSelect: (t: "Drone" | "Counter-Drone" | "Defender") => void }) {
  return (
    <div style={{ padding: "12px 4px", display: "flex", flexDirection: "column", gap: 24 }}>
      <div>
        <h3 style={{ fontSize: 20, fontWeight: 700, color: "var(--foreground)", fontFamily: FG, margin: "0 0 8px" }}>Choose asset category</h3>
        <p style={{ fontSize: 14, color: "var(--muted-foreground)", fontFamily: FG, margin: 0, lineHeight: "22px" }}>
          Select the platform type to begin configuration. Each category has its own specifications and engagement profile.
        </p>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
        {TYPE_CARDS.map(({ type, label, desc, icon, color, bg, border }) => (
          <button
            key={type}
            type="button"
            onClick={() => onSelect(type)}
            style={{
              textAlign: "left" as const, cursor: "pointer",
              padding: "24px 20px", borderRadius: "var(--radius-card)",
              border: `1px solid ${border}`,
              backgroundColor: bg,
              transition: "box-shadow 140ms, transform 120ms",
              display: "flex", flexDirection: "column" as const, gap: 16,
              minHeight: 170,
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.boxShadow = `0 6px 20px -6px ${color}55, 0 0 0 2px ${color}44`;
              e.currentTarget.style.transform = "translateY(-2px)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.boxShadow = "none";
              e.currentTarget.style.transform = "translateY(0)";
            }}
          >
            <div style={{
              width: 48, height: 48, borderRadius: "var(--radius)",
              backgroundColor: `${color}22`, border: `1px solid ${color}55`,
              display: "flex", alignItems: "center", justifyContent: "center",
              color,
            }}>{icon}</div>
            <div>
              <div style={{ fontSize: 16, fontWeight: 700, fontFamily: FG, color: "var(--foreground)", marginBottom: 8 }}>{label}</div>
              <div style={{ fontSize: 12.5, fontFamily: FG, color: "var(--muted-foreground)", lineHeight: "18px" }}>{desc}</div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ── Success state ──────────────────────────────────────────────────── */

function SuccessView({ name, type }: { name: string; type: string }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "48px 24px", gap: 16, textAlign: "center" as const }}>
      <div style={{
        width: 56, height: 56, borderRadius: "50%",
        backgroundColor: `${GREEN}18`, display: "flex", alignItems: "center", justifyContent: "center",
        border: `1px solid ${GREEN}55`,
      }}>
        <Check style={{ width: 26, height: 26, color: GREEN }} />
      </div>
      <div>
        <div style={{ fontSize: 16, fontWeight: 700, color: "var(--foreground)", fontFamily: FG, marginBottom: 8 }}>Asset Created</div>
        <div style={{ fontSize: 12, color: "var(--muted-foreground)", fontFamily: FG, lineHeight: "20px" }}>
          <strong style={{ color: "var(--foreground)" }}>{name || "New Asset"}</strong> has been registered as a <strong style={{ color: "var(--foreground)" }}>{type}</strong> in the catalogue.
        </div>
      </div>
    </div>
  );
}

/* ── Counter-Drone form ─────────────────────────────────────────────── */

const WAVE_OPTIONS   = ["RF_DIRECTIONAL", "RF_SECTOR", "RF_OMNIDIRECTIONAL", "RF_PHASED_ARRAY", "RF_COMPOSITE", "GNSS_DENIAL", "KINETIC_INTERCEPT", "KINETIC_CRAM", "KINETIC_NET", "LASER_HEL", "HPM_PULSE", "C2_DENIAL", "VIDEO_DENIAL"];
const JAM_TYPES      = ["Barrage", "Spot", "Kinetic", "Directed Energy", "Net Capture", "Hybrid"];
const MOUNT_OPTIONS  = ["Fixed Tripod", "Fixed Mast", "Mobile (vehicle)", "Mobile (airborne)", "Portable (handheld)", "Portable (shoulder)", "Fixed (ship-mounted)", "Vehicle (HMMWV)"];
const FREQ_BANDS     = ["433 MHz", "868 MHz", "915 MHz", "2.4 GHz", "5.8 GHz", "GNSS L1", "GNSS L2", "C-Band (detect)", "X-Band (detect)", "1064 nm (IR laser)"];
const SUBSYSTEMS     = ["C2", "GNSS", "Video", "Airframe", "ISM", "RF Link", "Optics", "Electronics"];
const EW_MODES       = ["Continuous", "Pulsed", "Burst", "Auto", "Single-shot"];
const BEHAVIORS      = ["Hold", "Sweep", "Track-and-jam", "Slew-to-cue", "Aim-and-fire", "Auto-engage", "Track-and-fire", "Always On"];

interface CUASForm {
  name: string; systemId: string; manufacturer: string; assetClass: string;
  jamType: string; mount: string; deploymentMode: string; assignedOperator: string;
  wave: string; behavior: string; ewMode: string; distribution: string;
  range: string; effectiveRange: string; azimuthSector: string; elevationBand: string;
  altitudeRange: string; peakPower: string; responseTime: string;
  frequencyBands: string[]; targetSubsystems: string[];
  engagementMode: string; readiness: string;
  engagementModes: string;
}

function CUASFormView({ form, setForm }: { form: CUASForm; setForm: React.Dispatch<React.SetStateAction<CUASForm>> }) {
  const set = (key: keyof CUASForm) => (v: string) => setForm((f) => ({ ...f, [key]: v }));
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20, padding: "4px 4px 12px" }}>

      <FormSection title="Identity" description="System identification and operational assignment">
        <Field label="System Name" required>
          <FInput value={form.name} onChange={set("name")} placeholder="e.g. Jammer Delta" />
        </Field>
        <Row3>
          <Field label="System ID" required>
            <FInput value={form.systemId} onChange={set("systemId")} placeholder="e.g. SYS-JM-004" />
          </Field>
          <Field label="Manufacturer">
            <FInput value={form.manufacturer} onChange={set("manufacturer")} placeholder="e.g. DRDO" />
          </Field>
          <Field label="Asset Class">
            <FInput value={form.assetClass} onChange={set("assetClass")} placeholder="e.g. RF Jammer" />
          </Field>
        </Row3>
        <Row3>
          <Field label="Jam Type">
            <EdgeSelect value={form.jamType} onChange={set("jamType")} options={JAM_TYPES} placeholder="Select type…" />
          </Field>
          <Field label="Mount">
            <EdgeSelect value={form.mount} onChange={set("mount")} options={MOUNT_OPTIONS} placeholder="Select mount…" />
          </Field>
          <Field label="Deployment Mode">
            <EdgeSelect value={form.deploymentMode} onChange={set("deploymentMode")} options={["Fixed", "Mobile", "Portable", "Transportable"]} />
          </Field>
        </Row3>
        <Row2>
          <Field label="Assigned Operator">
            <FInput value={form.assignedOperator} onChange={set("assignedOperator")} placeholder="e.g. Sgt. Sharma" />
          </Field>
          <Field label="Initial Readiness">
            <EdgeSelect value={form.readiness} onChange={set("readiness")} options={["Inactive", "Patrolling", "Deploying", "Deployed", "Engaging"]} />
          </Field>
        </Row2>
      </FormSection>

      <FormSection title="EW Profile" description="Electromagnetic wave family, target subsystems, and frequency bands">
        <Field label="Wave Family" required>
          <EdgeSelect value={form.wave} onChange={set("wave")} options={WAVE_OPTIONS} placeholder="Select wave family…" />
        </Field>
        <Row2>
          <Field label="Behavior">
            <EdgeSelect value={form.behavior} onChange={set("behavior")} options={BEHAVIORS} placeholder="Select…" />
          </Field>
          <Field label="EW Mode">
            <EdgeSelect value={form.ewMode} onChange={set("ewMode")} options={EW_MODES} placeholder="Select…" />
          </Field>
        </Row2>
        <Field label="Distribution">
          <EdgeSelect value={form.distribution} onChange={set("distribution")} options={["Uniform", "Centerline", "Gaussian centerline", "Adaptive", "Point"]} placeholder="Select…" />
        </Field>
        <ChipGroup label="Frequency Bands" options={FREQ_BANDS} selected={form.frequencyBands}
          onChange={(v) => setForm((f) => ({ ...f, frequencyBands: v }))} colorFn={freqColor} />
        <ChipGroup label="Target Subsystems" options={SUBSYSTEMS} selected={form.targetSubsystems}
          onChange={(v) => setForm((f) => ({ ...f, targetSubsystems: v }))} colorFn={subColor} />
      </FormSection>

      <FormSection title="Engagement Envelope" description="Range, sector coverage, power, and response behaviour">
        <Row3>
          <Field label="Max Range (km)" required>
            <FInput value={form.range} onChange={set("range")} placeholder="e.g. 3.5" type="number" />
          </Field>
          <Field label="Effective Range (m)">
            <FInput value={form.effectiveRange} onChange={set("effectiveRange")} placeholder="e.g. 2450" type="number" />
          </Field>
          <Field label="Peak Power (W)">
            <FInput value={form.peakPower} onChange={set("peakPower")} placeholder="e.g. 100" type="number" />
          </Field>
        </Row3>
        <Row3>
          <Field label="Azimuth Sector (°)">
            <FInput value={form.azimuthSector} onChange={set("azimuthSector")} placeholder="e.g. 0°–360° or 60°" />
          </Field>
          <Field label="Elevation Band (°)">
            <FInput value={form.elevationBand} onChange={set("elevationBand")} placeholder="e.g. 0°–45°" />
          </Field>
          <Field label="Altitude Range (m)">
            <FInput value={form.altitudeRange} onChange={set("altitudeRange")} placeholder="e.g. 0–300m AGL" />
          </Field>
        </Row3>
        <Row2>
          <Field label="Response Time">
            <FInput value={form.responseTime} onChange={set("responseTime")} placeholder="e.g. < 8s" />
          </Field>
          <Field label="Engagement Mode">
            <EdgeSelect value={form.engagementMode} onChange={set("engagementMode")} options={["Manual", "Assisted", "Auto"]} />
          </Field>
        </Row2>
        <Field label="Engagement Modes (free text)" hint="Describe the full engagement capability">
          <textarea value={form.engagementModes} onChange={(e) => set("engagementModes")(e.target.value)}
            placeholder="e.g. RF Jamming (2.4 GHz), GNSS Denial, Video Link Disruption"
            style={textareaStyle()} />
        </Field>
      </FormSection>

    </div>
  );
}

/* ── Drone form ─────────────────────────────────────────────────────── */

interface DroneForm {
  name: string; systemId: string; model: string; assetClass: string; manufacturer: string;
  deploymentMode: string; readiness: string;
  weight: string; maxSpeed: string; cruiseSpeed: string; endurance: string;
  altitudeRange: string; radarCrossSection: string; materialProfile: string;
  communicationFrequency: string; frequencyBand: string;
  emVulnerabilityCoeff: number;
  engagementMode: string; responseTime: string; interceptMethod: string;
}

const DRONE_CLASSES = [
  "MALE Surveillance UAV", "MALE Multi-Mission UAV", "Tactical Reconnaissance UAV",
  "Tactical Surveillance UAV", "Small Tactical UAV", "Autonomous Reconnaissance UAV",
  "Indigenous MALE UAV", "Fixed-Wing ISR", "Multi-Rotor Surveillance",
];

const MISSION_ROLES = [
  "ISR (Intelligence, Surveillance & Reconnaissance)",
  "Border Surveillance",
  "Force Protection",
  "Artillery Observation",
  "Area Denial Monitoring",
  "Counter-UAS Detection",
  "Communications Relay",
  "Logistics Mapping",
];

const DATA_LINK_TYPES = [
  "Encrypted LOS (L-Band)", "Encrypted LOS (C-Band)", "SATCOM (Ku-Band)",
  "SATCOM + LOS", "Encrypted Mesh (4.9 GHz)", "Tactical CDL",
];

function DroneFormView({ form, setForm }: { form: DroneForm; setForm: React.Dispatch<React.SetStateAction<DroneForm>> }) {
  const set = (key: keyof DroneForm) => (v: string) => setForm((f) => ({ ...f, [key]: v }));
  const hardeningPct = Math.round((1 - form.emVulnerabilityCoeff) * 100);
  const hardeningLabel = hardeningPct >= 70 ? "Well Hardened" : hardeningPct >= 45 ? "Partial Hardening" : "Susceptible";
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20, padding: "4px 4px 12px" }}>

      <FormSection title="Identity" description="Platform identity and operational classification">
        <Field label="UAV Name" required>
          <FInput value={form.name} onChange={set("name")} placeholder="e.g. Heron 1 Bravo" />
        </Field>
        <Row3>
          <Field label="System ID" required>
            <FInput value={form.systemId} onChange={set("systemId")} placeholder="e.g. SYS-UAV-007" />
          </Field>
          <Field label="Model">
            <FInput value={form.model} onChange={set("model")} placeholder="e.g. Heron 1 Mk.II" />
          </Field>
          <Field label="Manufacturer">
            <FInput value={form.manufacturer} onChange={set("manufacturer")} placeholder="e.g. IAI / DRDO" />
          </Field>
        </Row3>
        <Field label="Asset Class">
          <EdgeSelect value={form.assetClass} onChange={set("assetClass")} options={DRONE_CLASSES} placeholder="Select class…" />
        </Field>
        <Row2>
          <Field label="Deployment Mode">
            <EdgeSelect value={form.deploymentMode} onChange={set("deploymentMode")} options={["Airborne", "Grounded", "Forward-deployed", "Vehicle-launched"]} />
          </Field>
          <Field label="Initial Readiness">
            <EdgeSelect value={form.readiness} onChange={set("readiness")} options={["Inactive", "Patrolling", "Deploying", "Deployed", "Engaging"]} />
          </Field>
        </Row2>
        <Row2>
          <Field label="Assigned Operator">
            <FInput value={form.interceptMethod} onChange={set("interceptMethod")} placeholder="e.g. Capt. Arora" />
          </Field>
          <Field label="Mission Role">
            <EdgeSelect value={form.engagementMode} onChange={set("engagementMode")} options={MISSION_ROLES} placeholder="Select role…" />
          </Field>
        </Row2>
      </FormSection>

      <FormSection title="Flight Specifications" description="Performance envelope and physical signature">
        <Row3>
          <Field label="Weight (kg)">
            <FInput value={form.weight} onChange={set("weight")} placeholder="e.g. 1150 kg" />
          </Field>
          <Field label="Max Speed (m/s)">
            <FInput value={form.maxSpeed} onChange={set("maxSpeed")} placeholder="e.g. 52 m/s" />
          </Field>
          <Field label="Cruise Speed (m/s)">
            <FInput value={form.cruiseSpeed} onChange={set("cruiseSpeed")} placeholder="e.g. 36 m/s" />
          </Field>
        </Row3>
        <Row3>
          <Field label="Endurance (hr)">
            <FInput value={form.endurance} onChange={set("endurance")} placeholder="e.g. 52 hr" />
          </Field>
          <Field label="Altitude Range (m)">
            <FInput value={form.altitudeRange} onChange={set("altitudeRange")} placeholder="e.g. 1000–10000m" />
          </Field>
          <Field label="RCS (for IFF)">
            <FInput value={form.radarCrossSection} onChange={set("radarCrossSection")} placeholder="e.g. 0.5 m²" />
          </Field>
        </Row3>
        <Field label="Material Profile">
          <FInput value={form.materialProfile} onChange={set("materialProfile")} placeholder="e.g. Carbon fibre composite" />
        </Field>
      </FormSection>

      <FormSection title="Communication & Data Link" description="RF link profile and command/control channel">
        <Row2>
          <Field label="Comm Frequency">
            <FInput value={form.communicationFrequency} onChange={set("communicationFrequency")} placeholder="e.g. Ku-Band SATCOM / L-Band LOS" />
          </Field>
          <Field label="Frequency Band">
            <FInput value={form.frequencyBand} onChange={set("frequencyBand")} placeholder="e.g. Ku-Band / L-Band" />
          </Field>
        </Row2>
        <Field label="Data Link Type">
          <EdgeSelect value={form.responseTime} onChange={set("responseTime")} options={DATA_LINK_TYPES} placeholder="Select data link…" />
        </Field>
      </FormSection>

      <FormSection title="EM Hardening & Survivability" description="Vulnerability to jamming and electromagnetic threats">
        <SliderField
          label={`Hardening Level — ${hardeningPct}% (${hardeningLabel})`}
          value={form.emVulnerabilityCoeff} min={0} max={1} step={0.01}
          format={(v) => `${Math.round((1 - v) * 100)}%`}
          onChange={(v) => setForm((f) => ({ ...f, emVulnerabilityCoeff: v }))}
        />
        <p style={{ margin: 0, fontSize: 12, fontFamily: "'Figtree', sans-serif", color: "var(--muted-foreground)", lineHeight: "18px" }}>
          {hardeningPct >= 70
            ? "Platform is well hardened against RF jamming. Suitable for high-threat environments."
            : hardeningPct >= 45
            ? "Moderate hardening. Consider EW escort or frequency-hopping protocols in contested airspace."
            : "High EM susceptibility. Recommend EW escort, frequency-hopping, or avoid contested RF environments."}
        </p>
      </FormSection>

    </div>
  );
}

/* ── Defender form ──────────────────────────────────────────────────── */

interface DefenderForm {
  name: string; systemId: string; assetClass: string; deploymentMode: string;
  assignedOperator: string; readiness: string;
  maxSpeed: string; range: string; responseTime: string; endurance: string; altitudeRange: string;
  engagementMode: string; engagementModes: string; swarmCapable: string;
  frequencyBand: string; coverageRadius: string; azimuthSector: string;
}

const DEFENDER_CLASSES = ["Interceptor", "Patrol", "Swarm Interceptor", "Electronic Warfare", "Kamikaze"];

function DefenderFormView({ form, setForm }: { form: DefenderForm; setForm: React.Dispatch<React.SetStateAction<DefenderForm>> }) {
  const set = (key: keyof DefenderForm) => (v: string) => setForm((f) => ({ ...f, [key]: v }));
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20, padding: "4px 4px 12px" }}>

      <FormSection title="Identity" description="Defender identification and role assignment">
        <Field label="System Name" required>
          <FInput value={form.name} onChange={set("name")} placeholder="e.g. Talon Strike II" />
        </Field>
        <Row3>
          <Field label="System ID" required>
            <FInput value={form.systemId} onChange={set("systemId")} placeholder="e.g. SYS-DEF-007" />
          </Field>
          <Field label="Asset Class">
            <EdgeSelect value={form.assetClass} onChange={set("assetClass")} options={DEFENDER_CLASSES} placeholder="Select class…" />
          </Field>
          <Field label="Deployment Mode">
            <EdgeSelect value={form.deploymentMode} onChange={set("deploymentMode")} options={["Airborne", "Mobile", "Fixed", "Transportable"]} />
          </Field>
        </Row3>
        <Row3>
          <Field label="Assigned Operator">
            <FInput value={form.assignedOperator} onChange={set("assignedOperator")} placeholder="e.g. Lt. Thakur" />
          </Field>
          <Field label="Initial Readiness">
            <EdgeSelect value={form.readiness} onChange={set("readiness")} options={["Inactive", "Patrolling", "Deploying", "Deployed", "Engaging"]} />
          </Field>
          <Field label="Swarm Capable">
            <EdgeSelect value={form.swarmCapable} onChange={set("swarmCapable")} options={[{ label: "No", value: "false" }, { label: "Yes", value: "true" }]} />
          </Field>
        </Row3>
      </FormSection>

      <FormSection title="Performance" description="Speed, range, endurance, and altitude envelope">
        <Row3>
          <Field label="Max Speed (m/s)">
            <FInput value={form.maxSpeed} onChange={set("maxSpeed")} placeholder="e.g. 55 m/s" />
          </Field>
          <Field label="Range (km)">
            <FInput value={form.range} onChange={set("range")} placeholder="e.g. 5" type="number" />
          </Field>
          <Field label="Response Time">
            <FInput value={form.responseTime} onChange={set("responseTime")} placeholder="e.g. < 4s" />
          </Field>
        </Row3>
        <Row2>
          <Field label="Endurance (min)">
            <FInput value={form.endurance} onChange={set("endurance")} placeholder="e.g. 25 min" />
          </Field>
          <Field label="Altitude Range (m)">
            <FInput value={form.altitudeRange} onChange={set("altitudeRange")} placeholder="e.g. 0–3000m AGL" />
          </Field>
        </Row2>
      </FormSection>

      <FormSection title="Engagement Capability" description="Kill mode, coverage, and engagement approach">
        <Row2>
          <Field label="Engagement Mode">
            <EdgeSelect value={form.engagementMode} onChange={set("engagementMode")} options={["Manual", "Assisted", "Auto"]} />
          </Field>
          <Field label="Freq Band">
            <FInput value={form.frequencyBand} onChange={set("frequencyBand")} placeholder="e.g. C-Band" />
          </Field>
        </Row2>
        <Field label="Engagement Modes" hint="Full description of engagement capabilities">
          <textarea value={form.engagementModes} onChange={(e) => set("engagementModes")(e.target.value)}
            placeholder="e.g. Kinetic / Net Capture / RF Disruption"
            style={textareaStyle()} />
        </Field>
        <Row2>
          <Field label="Coverage Radius (m)">
            <FInput value={form.coverageRadius} onChange={set("coverageRadius")} placeholder="e.g. 5000" type="number" />
          </Field>
          <Field label="Azimuth Sector (°)">
            <FInput value={form.azimuthSector} onChange={set("azimuthSector")} placeholder="e.g. 0°–360°" />
          </Field>
        </Row2>
      </FormSection>

    </div>
  );
}

/* ── Initial form states ────────────────────────────────────────────── */

const initCUAS = (): CUASForm => ({
  name: "", systemId: "", manufacturer: "", assetClass: "", jamType: "", mount: "",
  deploymentMode: "Fixed", assignedOperator: "", wave: "", behavior: "", ewMode: "",
  distribution: "", range: "", effectiveRange: "", azimuthSector: "", elevationBand: "",
  altitudeRange: "", peakPower: "", responseTime: "", frequencyBands: [],
  targetSubsystems: [], engagementMode: "Manual", readiness: "Inactive", engagementModes: "",
});

const initDrone = (): DroneForm => ({
  name: "", systemId: "", model: "", assetClass: "", manufacturer: "", deploymentMode: "Airborne",
  readiness: "Inactive", weight: "", maxSpeed: "", cruiseSpeed: "", endurance: "",
  altitudeRange: "", radarCrossSection: "", materialProfile: "", communicationFrequency: "",
  frequencyBand: "", emVulnerabilityCoeff: 0.75, engagementMode: "Manual",
  responseTime: "", interceptMethod: "",
});

const initDefender = (): DefenderForm => ({
  name: "", systemId: "", assetClass: "", deploymentMode: "Airborne", assignedOperator: "",
  readiness: "Inactive", maxSpeed: "", range: "", responseTime: "", endurance: "",
  altitudeRange: "", engagementMode: "Auto", engagementModes: "", swarmCapable: "false",
  frequencyBand: "", coverageRadius: "", azimuthSector: "0°–360°",
});

/* ── Main component ─────────────────────────────────────────────────── */

export function CreateAssetDrawer() {
  const { setSize, closeDrawer, setUnsavedChanges } = useDrawer();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [assetType, setAssetType] = useState<"Drone" | "Counter-Drone" | "Defender" | null>(null);
  const [cuasForm, setCuasForm] = useState<CUASForm>(initCUAS);
  const [droneForm, setDroneForm] = useState<DroneForm>(initDrone);
  const [defForm, setDefForm] = useState<DefenderForm>(initDefender);

  useEffect(() => { setSize("default"); }, []);

  /* mark dirty when step 2 has any input */
  useEffect(() => {
    if (step === 2) setUnsavedChanges(true);
  }, [step]);

  const currentName = assetType === "Counter-Drone" ? cuasForm.name
    : assetType === "Drone" ? droneForm.name
    : defForm.name;

  const isStep2Valid = currentName.trim().length > 0;

  const handleSelectType = (t: "Drone" | "Counter-Drone" | "Defender") => {
    setAssetType(t);
    setStep(2);
  };

  const handleCreate = () => {
    // In production this would POST to API. Here we just show success.
    setUnsavedChanges(false);
    setStep(3);
  };

  const handleClose = () => {
    setUnsavedChanges(false);
    closeDrawer(true);
  };

  /* ── Buttons ── */
  const btnPrimary: React.CSSProperties = {
    height: 36, padding: "0 16px", borderRadius: "var(--radius-button)",
    border: "none", backgroundColor: "var(--primary)", color: "var(--primary-foreground)",
    fontSize: 12, fontFamily: FG, fontWeight: 600, cursor: "pointer",
    display: "flex", alignItems: "center", gap: 8,
  };
  const btnOutline: React.CSSProperties = {
    height: 36, padding: "0 16px", borderRadius: "var(--radius-button)",
    border: "1px solid var(--border)", backgroundColor: "var(--card)",
    fontSize: 12, fontFamily: FG, fontWeight: 500, cursor: "pointer",
    color: "var(--foreground)", display: "flex", alignItems: "center", gap: 4,
  };

  const typeLabel = assetType === "Drone" ? "Threat Drone"
    : assetType === "Counter-Drone" ? "Counter-Drone (C-UAS)"
    : assetType === "Defender" ? "Defender Drone" : "";

  const typeColor = assetType === "Drone" ? RED
    : assetType === "Counter-Drone" ? GREEN
    : INDIGO;

  /* ── Footer ── */
  const footer = step === 1 ? null
    : step === 3 ? (
      <div style={{ display: "flex", gap: 8 }}>
        <button style={{ ...btnPrimary, flex: 1 }} onClick={handleClose}>Done</button>
      </div>
    ) : (
      <div style={{ display: "flex", gap: 8 }}>
        <button style={btnOutline} onClick={() => { setStep(1); setUnsavedChanges(false); }}>
          <ChevronLeft style={{ width: 14, height: 14 }} />
          Back
        </button>
        <button
          style={{ ...btnPrimary, flex: 1, opacity: isStep2Valid ? 1 : 0.5, cursor: isStep2Valid ? "pointer" : "not-allowed" }}
          disabled={!isStep2Valid}
          onClick={handleCreate}
        >
          <Check style={{ width: 14, height: 14 }} />
          Create Asset
        </button>
      </div>
    );

  /* ── Status badge ── */
  const statusBadge = assetType && step >= 2 ? {
    label: typeLabel,
    color: typeColor,
    bgColor: `${typeColor}14`,
  } : undefined;

  return (
    <SidePanel
      title={step === 3 ? "Asset Created" : step === 2 ? `New ${typeLabel}` : "Add New Asset"}
      subtitle={step === 2 ? "Fill in the details below then click Create Asset" : step === 3 ? "Successfully registered" : "Select asset category to begin"}
      statusBadge={statusBadge}
      footer={footer}
    >
      {step === 1 && <TypeStep onSelect={handleSelectType} />}

      {step === 2 && assetType === "Counter-Drone" && (
        <CUASFormView form={cuasForm} setForm={setCuasForm} />
      )}
      {step === 2 && assetType === "Drone" && (
        <DroneFormView form={droneForm} setForm={setDroneForm} />
      )}
      {step === 2 && assetType === "Defender" && (
        <DefenderFormView form={defForm} setForm={setDefForm} />
      )}

      {step === 3 && <SuccessView name={currentName} type={typeLabel} />}
    </SidePanel>
  );
}

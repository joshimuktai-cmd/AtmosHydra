/**
 * CreateTargetDrawer — 3-step target nomination form.
 * Step 1: Choose target category
 * Step 2: Fill in classification + intelligence + engagement fields
 * Step 3: Success view
 *
 * Uses the same side-panel widget aesthetic as CreateAssetDrawer:
 * grey-header section blocks, 3-column rows, larger inputs.
 */

import React, { useEffect, useState } from "react";
import { SidePanel } from "./SidePanel";
import { useDrawer } from "./DrawerContext";
import { EdgeSelect } from "../shared/EdgeSelect";
import { Check, ChevronLeft, Truck, Building2, Users, AlertTriangle } from "lucide-react";

const FG = "'Figtree', sans-serif";

/* ── Design tokens ──────────────────────────────────────────────────── */
const RED     = "#F04438";
const AMBER   = "#D97706";
const BLUE    = "#2563EB";
const INDIGO  = "#6366F1";
const GREEN   = "#17B26A";

/* ── Input / select / textarea styles ──────────────────────────────── */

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

/* ── Field / Row / Section primitives ──────────────────────────────── */

function Field({ label, required, hint, children }: {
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

function Row2({ children }: { children: React.ReactNode }) {
  return <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>{children}</div>;
}

function Row3({ children }: { children: React.ReactNode }) {
  return <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 20 }}>{children}</div>;
}

/* Section — grey header matches SidePanel widget exactly */
function FormSection({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <div style={{ border: "1px solid var(--border)", borderRadius: "var(--radius)", backgroundColor: "var(--card)", overflow: "hidden" }}>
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
        }}>{title}</span>
        {description && (
          <span style={{ fontSize: 12, fontFamily: FG, color: "var(--muted-foreground)", fontWeight: 500 }}>
            {description}
          </span>
        )}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 20, padding: "20px 20px" }}>{children}</div>
    </div>
  );
}

function FInput({ value, onChange, placeholder, type = "text" }: {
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

/* ── Confidence slider ──────────────────────────────────────────────── */

function ConfidenceSlider({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const color = value >= 85 ? GREEN : value >= 65 ? AMBER : RED;
  const label = value >= 85 ? "High" : value >= 65 ? "Moderate" : "Low";
  return (
    <Field label={`Confidence — ${value}% (${label})`} hint="Intelligence confidence in the target identification and geolocation">
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <input
          type="range" min={0} max={100} step={1} value={value}
          onChange={(e) => onChange(parseInt(e.target.value, 10))}
          style={{ flex: 1, accentColor: color, cursor: "pointer" }}
        />
        <span style={{ fontSize: 14, fontFamily: FG, fontWeight: 700, color, minWidth: 48, textAlign: "right" as const }}>
          {value}%
        </span>
      </div>
      <div style={{ height: 4, borderRadius: 2, backgroundColor: "var(--border)", overflow: "hidden" }}>
        <div style={{ width: `${value}%`, height: "100%", backgroundColor: color, borderRadius: 2, transition: "width 80ms" }} />
      </div>
    </Field>
  );
}

/* ── Step 1 — Category selection ────────────────────────────────────── */

type TargetCategory = "Mobile Vehicle Column" | "Fixed Infrastructure" | "Personnel / Field Position" | "Critical Infrastructure";

const CATEGORY_CARDS: {
  type: TargetCategory;
  label: string;
  desc: string;
  icon: React.ReactNode;
  color: string;
  bg: string;
  border: string;
}[] = [
  {
    type: "Mobile Vehicle Column",
    label: "Mobile Vehicle",
    desc: "Moving convoy, vehicle column, mobile artillery, or transport. Requires time-sensitive targeting decisions.",
    icon: <Truck style={{ width: 22, height: 22 }} />,
    color: RED, bg: `${RED}14`, border: `${RED}55`,
  },
  {
    type: "Fixed Infrastructure",
    label: "Fixed Infrastructure",
    desc: "Building, depot, relay station, command node, or air-defence battery at a known fixed location.",
    icon: <Building2 style={{ width: 22, height: 22 }} />,
    color: AMBER, bg: `${AMBER}14`, border: `${AMBER}55`,
  },
  {
    type: "Personnel / Field Position",
    label: "Personnel",
    desc: "Troop concentration, field-observation post, or dismounted patrol. May shift location rapidly.",
    icon: <Users style={{ width: 22, height: 22 }} />,
    color: BLUE, bg: `${BLUE}14`, border: `${BLUE}55`,
  },
  {
    type: "Critical Infrastructure",
    label: "Critical Infrastructure",
    desc: "Bridge, river crossing, electronic-warfare site, or other high-value interdiction target.",
    icon: <AlertTriangle style={{ width: 22, height: 22 }} />,
    color: INDIGO, bg: `${INDIGO}14`, border: `${INDIGO}55`,
  },
];

function CategoryStep({ onSelect }: { onSelect: (c: TargetCategory) => void }) {
  return (
    <div style={{ padding: "12px 4px", display: "flex", flexDirection: "column", gap: 24 }}>
      <div>
        <h3 style={{ fontSize: 20, fontWeight: 700, color: "var(--foreground)", fontFamily: FG, margin: "0 0 8px" }}>Choose target category</h3>
        <p style={{ fontSize: 14, color: "var(--muted-foreground)", fontFamily: FG, margin: 0, lineHeight: "22px" }}>
          Select the target type to begin nomination. Each category has its own prioritisation and engagement profile.
        </p>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 16 }}>
        {CATEGORY_CARDS.map(({ type, label, desc, icon, color, bg, border }) => (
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

/* ── Step 3 — Success ───────────────────────────────────────────────── */

function SuccessView({ targetId, name, category }: { targetId: string; name: string; category: string }) {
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
        <div style={{ fontSize: 16, fontWeight: 700, color: "var(--foreground)", fontFamily: FG, marginBottom: 8 }}>Target Nominated</div>
        <div style={{ fontSize: 12, color: "var(--muted-foreground)", fontFamily: FG, lineHeight: "20px" }}>
          <strong style={{ color: "var(--foreground)" }}>{name || "New Target"}</strong> has been registered as{" "}
          <strong style={{ color: "var(--foreground)" }}>{targetId}</strong> ({category}) and routed to the targeting cell for review.
        </div>
      </div>
    </div>
  );
}

/* ── Form state ─────────────────────────────────────────────────────── */

interface TargetForm {
  name: string;
  sector: string;
  priority: "P1" | "P2" | "P3";
  threatLevel: "Critical" | "High" | "Medium" | "Low";
  status: string;
  timeSensitive: "true" | "false";
  latitude: string;
  longitude: string;
  altitude: string;
  observedAt: string;
  source: string;
  confidence: number;
  effects: string;
  engagementWindow: string;
  roe: string;
  approvedBy: string;
  notes: string;
}

const initTarget = (): TargetForm => ({
  name: "", sector: "", priority: "P2", threatLevel: "High",
  status: "Nominated", timeSensitive: "false",
  latitude: "", longitude: "", altitude: "",
  observedAt: "", source: "", confidence: 75,
  effects: "", engagementWindow: "", roe: "", approvedBy: "", notes: "",
});

/* ── Target form view ───────────────────────────────────────────────── */

const SECTORS = ["Sector Alpha", "Sector Bravo", "Sector Charlie", "Sector Delta", "Sector Echo", "Sector Foxtrot"];
const STATUS_OPTIONS = ["Nominated", "Under Review", "Confirmed", "Approved"];
const EFFECTS_OPTIONS = ["Destroy", "Neutralize", "Suppress", "Disrupt", "Interdict", "Destroy / Disrupt", "Suppress / Disrupt"];
const SOURCE_OPTIONS = ["HUMINT", "SIGINT", "IMINT", "GEOINT", "OSINT", "UAV ISR", "Forward Observer"];
const ENGAGEMENT_WINDOWS = ["Immediate", "Within 15 min", "Within 1 hr", "Within 6 hr", "Planned window"];

function TargetFormView({ form, setForm, category }: {
  form: TargetForm; setForm: React.Dispatch<React.SetStateAction<TargetForm>>; category: TargetCategory;
}) {
  const set = (key: keyof TargetForm) => (v: string) => setForm((f) => ({ ...f, [key]: v as any }));

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20, padding: "4px 4px 12px" }}>

      <FormSection title="Identity" description="Target name, category, and area of operation">
        <Field label="Target Name" required>
          <FInput value={form.name} onChange={set("name")} placeholder="e.g. Vehicle Convoy Alpha" />
        </Field>
        <Row3>
          <Field label="Category">
            <input type="text" value={category} disabled style={{ ...inputStyle(false), backgroundColor: "var(--secondary)", cursor: "not-allowed" }} />
          </Field>
          <Field label="Sector" required>
            <EdgeSelect value={form.sector} onChange={(v) => set("sector")(v)} options={SECTORS} placeholder="Select sector…" />
          </Field>
          <Field label="Initial Status">
            <EdgeSelect value={form.status} onChange={(v) => set("status")(v)} options={STATUS_OPTIONS} />
          </Field>
        </Row3>
      </FormSection>

      <FormSection title="Classification" description="Priority tier, threat level, and time sensitivity">
        <Row3>
          <Field label="Priority" required>
            <EdgeSelect value={form.priority} onChange={(v) => set("priority")(v)} options={[
              { label: "P1 — Critical", value: "P1" },
              { label: "P2 — High", value: "P2" },
              { label: "P3 — Medium", value: "P3" },
            ]} />
          </Field>
          <Field label="Threat Level" required>
            <EdgeSelect value={form.threatLevel} onChange={(v) => set("threatLevel")(v)} options={["Critical", "High", "Medium", "Low"]} />
          </Field>
          <Field label="Time Sensitive">
            <EdgeSelect value={form.timeSensitive} onChange={(v) => set("timeSensitive")(v)} options={[
              { label: "No", value: "false" },
              { label: "Yes", value: "true" },
            ]} />
          </Field>
        </Row3>
      </FormSection>

      <FormSection title="Geolocation" description="Coordinates and altitude of the target">
        <Row3>
          <Field label="Latitude (°)">
            <FInput value={form.latitude} onChange={set("latitude")} placeholder="e.g. 28.6139° N" />
          </Field>
          <Field label="Longitude (°)">
            <FInput value={form.longitude} onChange={set("longitude")} placeholder="e.g. 77.2090° E" />
          </Field>
          <Field label="Altitude (m)">
            <FInput value={form.altitude} onChange={set("altitude")} placeholder="e.g. 216 m AMSL" />
          </Field>
        </Row3>
      </FormSection>

      <FormSection title="Intelligence" description="Source, observation time, and confidence level">
        <Row3>
          <Field label="Source">
            <EdgeSelect value={form.source} onChange={(v) => set("source")(v)} options={SOURCE_OPTIONS} placeholder="Select source…" />
          </Field>
          <Field label="Observed At">
            <FInput value={form.observedAt} onChange={set("observedAt")} placeholder="e.g. 2026-04-20 14:10 UTC" />
          </Field>
          <Field label="Engagement Window">
            <EdgeSelect value={form.engagementWindow} onChange={(v) => set("engagementWindow")(v)} options={ENGAGEMENT_WINDOWS} placeholder="Select window…" />
          </Field>
        </Row3>
        <ConfidenceSlider value={form.confidence} onChange={(v) => setForm((f) => ({ ...f, confidence: v }))} />
      </FormSection>

      <FormSection title="Engagement" description="Desired effects, approval authority, and rules of engagement">
        <Row2>
          <Field label="Desired Effects" required>
            <EdgeSelect value={form.effects} onChange={(v) => set("effects")(v)} options={EFFECTS_OPTIONS} placeholder="Select effect…" />
          </Field>
          <Field label="Approving Authority">
            <FInput value={form.approvedBy} onChange={set("approvedBy")} placeholder="e.g. BrigGen Sharma" />
          </Field>
        </Row2>
        <Field label="Rules of Engagement" hint="Constraints, restrictions, collateral considerations">
          <textarea
            value={form.roe}
            onChange={(e) => set("roe")(e.target.value)}
            placeholder="e.g. Positive ID required. No engagement within 500m of friendly forces or civilian infrastructure."
            style={textareaStyle()}
          />
        </Field>
        <Field label="Analyst Notes" hint="Free-text intelligence summary, pattern-of-life observations, or targeting rationale">
          <textarea
            value={form.notes}
            onChange={(e) => set("notes")(e.target.value)}
            placeholder="e.g. Convoy observed transiting MSR at regular intervals. Estimated 6–8 vehicles. Primary logistics lifeline."
            style={textareaStyle()}
          />
        </Field>
      </FormSection>

    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════ */
/*  Main component                                                     */
/* ══════════════════════════════════════════════════════════════════ */

export function CreateTargetDrawer() {
  const { setSize, closeDrawer, setUnsavedChanges } = useDrawer();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [category, setCategory] = useState<TargetCategory | null>(null);
  const [form, setForm] = useState<TargetForm>(initTarget);
  const [generatedId, setGeneratedId] = useState<string>("");

  useEffect(() => { setSize("default"); }, []);

  useEffect(() => {
    if (step === 2) setUnsavedChanges(true);
  }, [step]);

  const isStep2Valid = form.name.trim().length > 0 && form.sector !== "" && form.effects !== "";

  const handleSelectCategory = (c: TargetCategory) => {
    setCategory(c);
    setStep(2);
  };

  const handleCreate = () => {
    // Generate a mock target ID
    const idNum = Math.floor(Math.random() * 900) + 100;
    setGeneratedId(`TGT-${idNum}`);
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

  const categoryColor =
    category === "Mobile Vehicle Column" ? RED
    : category === "Fixed Infrastructure" ? AMBER
    : category === "Personnel / Field Position" ? BLUE
    : category === "Critical Infrastructure" ? INDIGO
    : GREEN;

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
          Nominate Target
        </button>
      </div>
    );

  const statusBadge = category && step >= 2 ? {
    label: category,
    color: categoryColor,
    bgColor: `${categoryColor}14`,
  } : undefined;

  return (
    <SidePanel
      title={step === 3 ? "Target Nominated" : step === 2 ? `New ${category}` : "Nominate New Target"}
      subtitle={step === 2 ? "Fill in the details below then click Nominate Target" : step === 3 ? "Successfully registered with the targeting cell" : "Select target category to begin"}
      statusBadge={statusBadge}
      footer={footer}
    >
      {step === 1 && <CategoryStep onSelect={handleSelectCategory} />}

      {step === 2 && category && (
        <TargetFormView form={form} setForm={setForm} category={category} />
      )}

      {step === 3 && <SuccessView targetId={generatedId} name={form.name} category={category ?? ""} />}
    </SidePanel>
  );
}

import React from "react";
import { PageHeader } from "../shared/PageHeader";
import { Switch } from "../ui/switch";
import { Separator } from "../ui/separator";
import { StatusBadge } from "../shared/StatusBadge";
import type { BadgeColorFamily } from "../shared/StatusBadge";
import { EdgeSelect } from "../shared/EdgeSelect";

const FG = "'Figtree', sans-serif";

/* ================================================================== */
/*  Tab Switcher — top-level segmented control for Settings tabs       */
/* ================================================================== */

type SettingsTab = "general" | "ai-agents" | "users" | "session" | "simulation";

const TABS: { label: string; value: SettingsTab }[] = [
  { label: "General", value: "general" },
  { label: "AI Agents", value: "ai-agents" },
  { label: "Users", value: "users" },
  { label: "Session", value: "session" },
  { label: "Simulation", value: "simulation" },
];

function TabSwitcher({
  value,
  onChange,
}: {
  value: SettingsTab;
  onChange: (v: SettingsTab) => void;
}) {
  return (
    <div
      style={{
        display: "inline-flex",
        borderRadius: "var(--radius)",
        overflow: "hidden",
        border: "1px solid var(--border)",
        backgroundColor: "var(--muted)",
        padding: "4px",
        gap: "4px",
        flexShrink: 0,
      }}
    >
      {TABS.map((t) => {
        const active = value === t.value;
        return (
          <button
            key={t.value}
            onClick={() => onChange(t.value)}
            style={{
              fontFamily: FG,
              fontSize: "var(--text-sm)",
              fontWeight: active ? 600 : ("var(--font-weight-normal)" as any),
              lineHeight: "20px",
              padding: "var(--space-1) var(--space-3)",
              cursor: "pointer",
              border: "none",
              borderRadius: "calc(var(--radius) - 2px)",
              backgroundColor: active ? "var(--card)" : "transparent",
              color: active ? "var(--foreground)" : "var(--muted-foreground)",
              boxShadow: active ? "var(--elevation-xs)" : "none",
              transition: "background-color 0.15s ease, box-shadow 0.15s ease",
            }}
          >
            {t.label}
          </button>
        );
      })}
    </div>
  );
}

/* ================================================================== */
/*  Segmented Control — None / In-app / Email toggle                   */
/* ================================================================== */

type SegOption = "none" | "in-app" | "email";

function SegmentedControl({
  value,
  onChange,
}: {
  value: SegOption;
  onChange: (v: SegOption) => void;
}) {
  const opts: { label: string; val: SegOption }[] = [
    { label: "None", val: "none" },
    { label: "In-app", val: "in-app" },
    { label: "Email", val: "email" },
  ];

  return (
    <div
      style={{
        display: "inline-flex",
        borderRadius: "var(--radius)",
        overflow: "hidden",
        border: "1px solid var(--border)",
        backgroundColor: "var(--muted)",
        padding: "4px",
        gap: "4px",
        flexShrink: 0,
      }}
    >
      {opts.map((o) => {
        const active = value === o.val;
        return (
          <button
            key={o.val}
            onClick={() => onChange(o.val)}
            style={{
              fontFamily: FG,
              fontSize: "var(--text-sm)",
              fontWeight: active ? 600 : ("var(--font-weight-normal)" as any),
              lineHeight: "20px",
              padding: "var(--space-1) var(--space-3)",
              cursor: "pointer",
              border: "none",
              borderRadius: "calc(var(--radius) - 2px)",
              backgroundColor: active ? "var(--card)" : "transparent",
              color: active ? "var(--foreground)" : "var(--muted-foreground)",
              boxShadow: active ? "var(--elevation-xs)" : "none",
              transition: "background-color 0.15s ease, box-shadow 0.15s ease",
            }}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/* ================================================================== */
/*  Checkbox                                                           */
/* ================================================================== */

function Checkbox({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      onClick={() => onChange(!checked)}
      style={{
        width: 16,
        height: 16,
        borderRadius: "var(--radius-button, 4px)",
        border: checked ? "1px solid var(--foreground)" : "1px solid var(--border)",
        backgroundColor: checked ? "var(--foreground)" : "var(--card)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: "pointer",
        flexShrink: 0,
        padding: 0,
        marginTop: "var(--space-1)",
      }}
    >
      {checked && (
        <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
          <path d="M9 1L3.5 6.5L1 4" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </button>
  );
}

/* ================================================================== */
/*  Radio                                                              */
/* ================================================================== */

function Radio({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <button
      onClick={onChange}
      style={{
        width: 16,
        height: 16,
        borderRadius: "50%",
        border: checked ? "1px solid var(--foreground)" : "1px solid var(--border)",
        backgroundColor: "var(--card)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: "pointer",
        flexShrink: 0,
        padding: 0,
        marginTop: "var(--space-1)",
      }}
    >
      {checked && (
        <div style={{ width: 8, height: 8, borderRadius: "50%", backgroundColor: "var(--foreground)" }} />
      )}
    </button>
  );
}

/* ================================================================== */
/*  Layout primitives                                                  */
/* ================================================================== */

function SectionLabel({ title, description }: { title: string; description: string }) {
  return (
    <div style={{ flex: "1 0 0", maxWidth: 280, minWidth: 200 }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
        <span style={{ fontFamily: FG, fontSize: "var(--text-sm)", fontWeight: 600, lineHeight: "20px", color: "var(--card-foreground)" }}>
          {title}
        </span>
        <span style={{ fontFamily: FG, fontSize: "var(--text-sm)", fontWeight: "var(--font-weight-normal)" as any, lineHeight: "20px", color: "var(--muted-foreground)" }}>
          {description}
        </span>
      </div>
    </div>
  );
}

function SettingRow({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "var(--space-4)",
        width: "100%",
      }}
    >
      {children}
    </div>
  );
}

function RowLabel({ text }: { text: string }) {
  return (
    <span
      style={{
        flex: "1 0 0",
        fontFamily: FG,
        fontSize: "var(--text-sm)",
        fontWeight: "var(--font-weight-medium)" as any,
        lineHeight: "20px",
        color: "var(--card-foreground)",
        minWidth: 0,
      }}
    >
      {text}
    </span>
  );
}

function CheckboxRow({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div style={{ display: "flex", gap: "var(--space-3)", alignItems: "flex-start", width: "100%" }}>
      <Checkbox checked={checked} onChange={onChange} />
      <div style={{ display: "flex", flexDirection: "column", flex: "1 0 0", minWidth: 0 }}>
        <span style={{ fontFamily: FG, fontSize: "var(--text-sm)", fontWeight: "var(--font-weight-medium)" as any, lineHeight: "20px", color: "var(--card-foreground)" }}>{label}</span>
        {description && (
          <span style={{ fontFamily: FG, fontSize: "var(--text-sm)", fontWeight: "var(--font-weight-normal)" as any, lineHeight: "20px", color: "var(--muted-foreground)" }}>{description}</span>
        )}
      </div>
    </div>
  );
}

function RadioRow({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description?: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <div style={{ display: "flex", gap: "var(--space-3)", alignItems: "flex-start", width: "100%" }}>
      <Radio checked={checked} onChange={onChange} />
      <div style={{ display: "flex", flexDirection: "column", flex: "1 0 0", minWidth: 0 }}>
        <span style={{ fontFamily: FG, fontSize: "var(--text-sm)", fontWeight: "var(--font-weight-medium)" as any, lineHeight: "20px", color: "var(--card-foreground)" }}>{label}</span>
        {description && (
          <span style={{ fontFamily: FG, fontSize: "var(--text-sm)", fontWeight: "var(--font-weight-normal)" as any, lineHeight: "20px", color: "var(--muted-foreground)" }}>{description}</span>
        )}
      </div>
    </div>
  );
}

function SettingsSection({
  title,
  description,
  children,
  showTopDivider = true,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
  showTopDivider?: boolean;
}) {
  return (
    <div>
      {showTopDivider && <Separator style={{ marginBottom: "var(--space-5)" }} />}
      <div
        style={{
          display: "flex",
          gap: "var(--space-8)",
          alignItems: "flex-start",
          width: "100%",
        }}
      >
        <SectionLabel title={title} description={description} />
        <div
          style={{
            flex: "1 0 0",
            display: "flex",
            flexDirection: "column",
            gap: "var(--space-4)",
            minWidth: 0,
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}

/* ================================================================== */
/*  Shared form controls for AI Agents tab                             */
/* ================================================================== */

function SliderControl({
  label,
  description,
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  suffix = "",
}: {
  label: string;
  description?: string;
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  step?: number;
  suffix?: string;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)", width: "100%" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", flexDirection: "column", flex: "1 0 0" }}>
          <span style={{ fontFamily: FG, fontSize: "var(--text-sm)", fontWeight: "var(--font-weight-medium)" as any, lineHeight: "20px", color: "var(--card-foreground)" }}>
            {label}
          </span>
          {description && (
            <span style={{ fontFamily: FG, fontSize: "var(--text-xs)", color: "var(--muted-foreground)", lineHeight: "16px" }}>
              {description}
            </span>
          )}
        </div>
        <span style={{ fontFamily: FG, fontSize: "var(--text-sm)", fontWeight: 600, color: "var(--foreground)", fontVariantNumeric: "tabular-nums", minWidth: 48, textAlign: "right" }}>
          {value}{suffix}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ width: "100%", accentColor: "var(--foreground)", cursor: "pointer" }}
      />
    </div>
  );
}

function NumberInput({
  label,
  description,
  value,
  onChange,
  suffix = "",
  min,
  max,
}: {
  label: string;
  description?: string;
  value: number;
  onChange: (v: number) => void;
  suffix?: string;
  min?: number;
  max?: number;
}) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "var(--space-4)", width: "100%" }}>
      <div style={{ flex: "1 0 0", display: "flex", flexDirection: "column" }}>
        <span style={{ fontFamily: FG, fontSize: "var(--text-sm)", fontWeight: "var(--font-weight-medium)" as any, lineHeight: "20px", color: "var(--card-foreground)" }}>
          {label}
        </span>
        {description && (
          <span style={{ fontFamily: FG, fontSize: "var(--text-xs)", color: "var(--muted-foreground)", lineHeight: "16px" }}>
            {description}
          </span>
        )}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)", flexShrink: 0 }}>
        <input
          type="number"
          value={value}
          min={min}
          max={max}
          placeholder="e.g. 30"
          onChange={(e) => onChange(Number(e.target.value))}
          style={{
            fontFamily: FG,
            fontSize: "var(--text-sm)",
            padding: "var(--space-2) var(--space-3)",
            borderRadius: "var(--radius)",
            border: "1px solid var(--border)",
            backgroundColor: "var(--card)",
            color: "var(--foreground)",
            outline: "none",
            width: 80,
            textAlign: "right",
            fontVariantNumeric: "tabular-nums",
          }}
        />
        {suffix && (
          <span style={{ fontFamily: FG, fontSize: "var(--text-xs)", color: "var(--muted-foreground)" }}>{suffix}</span>
        )}
      </div>
    </div>
  );
}

function SelectControl({
  label,
  description,
  value,
  onChange,
  options,
}: {
  label: string;
  description?: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
}) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "var(--space-4)", width: "100%" }}>
      <div style={{ flex: "1 0 0", display: "flex", flexDirection: "column" }}>
        <span style={{ fontFamily: FG, fontSize: "var(--text-sm)", fontWeight: "var(--font-weight-medium)" as any, lineHeight: "20px", color: "var(--card-foreground)" }}>
          {label}
        </span>
        {description && (
          <span style={{ fontFamily: FG, fontSize: "var(--text-xs)", color: "var(--muted-foreground)", lineHeight: "16px" }}>
            {description}
          </span>
        )}
      </div>
      <EdgeSelect
        value={value}
        onChange={onChange}
        options={options}
        width={220}
      />
    </div>
  );
}

/* ================================================================== */
/*  Collapsible Section for AI Agents tab                              */
/* ================================================================== */

function CollapsibleSection({
  title,
  subtitle,
  defaultOpen = false,
  children,
}: {
  title: string;
  subtitle: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = React.useState(defaultOpen);
  return (
    <div
      style={{
        border: "1px solid var(--border)",
        borderRadius: "var(--radius)",
        backgroundColor: "var(--card)",
        overflow: "hidden",
      }}
    >
      <button
        onClick={() => setOpen(!open)}
        style={{
          display: "flex",
          alignItems: "center",
          gap: "var(--space-3)",
          width: "100%",
          padding: "var(--space-4) var(--space-5)",
          border: "none",
          backgroundColor: "transparent",
          cursor: "pointer",
          textAlign: "left",
        }}
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          style={{
            flexShrink: 0,
            transform: open ? "rotate(90deg)" : "rotate(0deg)",
            transition: "transform 0.15s ease",
          }}
        >
          <path d="M6 4L10 8L6 12" stroke="var(--muted-foreground)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <div style={{ flex: "1 0 0", display: "flex", flexDirection: "column" }}>
          <span style={{ fontFamily: FG, fontSize: "var(--text-sm)", fontWeight: 600, lineHeight: "20px", color: "var(--card-foreground)" }}>
            {title}
          </span>
          <span style={{ fontFamily: FG, fontSize: "var(--text-xs)", fontWeight: "var(--font-weight-normal)" as any, lineHeight: "16px", color: "var(--muted-foreground)" }}>
            {subtitle}
          </span>
        </div>
      </button>
      {open && (
        <div style={{ padding: "0 var(--space-5) var(--space-5)", display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
          <Separator />
          {children}
        </div>
      )}
    </div>
  );
}

/* ================================================================== */
/*  TAB 1: General (CC-SET-02)                                         */
/* ================================================================== */

function GeneralTab() {
  /* ----- Theatre Configuration state ----- */
  const [radarZones, setRadarZones] = React.useState(true);
  const [terrainModel, setTerrainModel] = React.useState("SRTM-30m / Jalandhar Sector v2.1");
  const [autoDispatch, setAutoDispatch] = React.useState(true);

  /* ----- Notification Preferences state ----- */
  const [alertConfidenceFloor, setAlertConfidenceFloor] = React.useState(75);
  const [swarmDetection, setSwarmDetection] = React.useState(true);

  const [generalNotifs, setGeneralNotifs] = React.useState<Record<string, SegOption>>({
    "Mission assigned to me": "in-app",
    "Mission status updated": "in-app",
    "Mission approval required": "in-app",
    "Deviation alert triggered (High severity)": "in-app",
    "Frequency conflict detected": "in-app",
    "Coverage gap detected": "none",
    "Threat neutralized (mission outcome)": "email",
  });

  const [summaryNotifs, setSummaryNotifs] = React.useState<Record<string, SegOption>>({
    "Daily summary": "none",
    "Weekly summary": "in-app",
    "Monthly summary": "email",
  });

  const [atmosNotifs, setAtmosNotifs] = React.useState<Record<string, boolean>>({
    "Product updates": true,
    "Tips & tutorials": true,
    "Operational release notes": false,
  });

  const [quietEnabled, setQuietEnabled] = React.useState(false);
  const [quietFrom, setQuietFrom] = React.useState("22:00");
  const [quietTo, setQuietTo] = React.useState("06:00");
  const [criticalOverride, setCriticalOverride] = React.useState(true);

  /* ----- Display Preferences state ----- */
  const [defaultLayerRadar, setDefaultLayerRadar] = React.useState(true);
  const [defaultLayerThreat, setDefaultLayerThreat] = React.useState(true);
  const [defaultLayerAssets, setDefaultLayerAssets] = React.useState(false);
  const [timelineDefault, setTimelineDefault] = React.useState<"timeline" | "list">("timeline");
  const [theme, setTheme] = React.useState<"dark" | "light" | "system">("dark");

  /* ----- Privacy state ----- */
  const [showNameInLogs, setShowNameInLogs] = React.useState(true);
  const [contactVisibility, setContactVisibility] = React.useState<"unit" | "command" | "nobody">("unit");

  const generalKeys = Object.keys(generalNotifs);
  const summaryKeys = Object.keys(summaryNotifs);
  const atmosKeys = Object.keys(atmosNotifs);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-5)" }}>
      {/* ============================================================
          Theatre Configuration
      ============================================================ */}
      <SettingsSection
        title="Theatre configuration"
        description="Define operational airspace boundaries, radar coverage zones, and command structure for the active theatre."
        showTopDivider={false}
      >
        <SettingRow>
          <div style={{ flex: "1 0 0" }}>
            <span style={{ fontFamily: FG, fontSize: "var(--text-sm)", fontWeight: "var(--font-weight-medium)" as any, lineHeight: "20px", color: "var(--card-foreground)", display: "block" }}>
              Active Theatre
            </span>
            <span style={{ fontFamily: FG, fontSize: "var(--text-xs)", color: "var(--muted-foreground)", lineHeight: "16px" }}>
              Punjab / Jalandhar Sector — 33 AD Bde, Western Command
            </span>
          </div>
          <StatusBadge label="Active" color="success" />
        </SettingRow>
        <Separator />
        <SettingRow>
          <RowLabel text="Theatre ID" />
          <span style={{ fontFamily: FG, fontSize: "var(--text-sm)", color: "var(--foreground)", fontVariantNumeric: "tabular-nums" }}>TH_JAL_001</span>
        </SettingRow>
        <Separator />
        <SettingRow>
          <RowLabel text="Boundary polygon" />
          <span style={{ fontFamily: FG, fontSize: "var(--text-xs)", color: "var(--muted-foreground)" }}>31.28°N–31.36°N, 75.52°E–75.62°E</span>
        </SettingRow>
        <Separator />
        <SettingRow>
          <RowLabel text="Radar coverage zones" />
          <Switch checked={radarZones} onCheckedChange={setRadarZones} />
        </SettingRow>
        <Separator />
        <SettingRow>
          <RowLabel text="Terrain reference model" />
          <span style={{ fontFamily: FG, fontSize: "var(--text-xs)", color: "var(--muted-foreground)" }}>{terrainModel}</span>
        </SettingRow>
        <Separator />
        <SettingRow>
          <RowLabel text="Auto-dispatch eligible" />
          <Switch checked={autoDispatch} onCheckedChange={setAutoDispatch} />
        </SettingRow>
      </SettingsSection>

      {/* ============================================================
          Notification Preferences
      ============================================================ */}
      <SettingsSection
        title="Notification preferences"
        description="Configure alert thresholds, detection toggles, and notification delivery."
      >
        <SliderControl
          label="Alert confidence floor"
          description="Minimum confidence score to trigger an alert notification"
          value={alertConfidenceFloor}
          onChange={setAlertConfidenceFloor}
          min={0}
          max={100}
          suffix="%"
        />
        <Separator />
        <SettingRow>
          <RowLabel text="Swarm detection notifications" />
          <Switch checked={swarmDetection} onCheckedChange={setSwarmDetection} />
        </SettingRow>
        <Separator />
        {/* General notifications sub-group */}
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)", width: "100%" }}>
          <span style={{ fontFamily: FG, fontSize: "var(--text-xs)", fontWeight: 600, lineHeight: "16px", color: "var(--muted-foreground)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
            General Notifications
          </span>
          {generalKeys.map((label, idx) => (
            <div key={label}>
              <SettingRow>
                <RowLabel text={label} />
                <SegmentedControl
                  value={generalNotifs[label]}
                  onChange={(v) => setGeneralNotifs((prev) => ({ ...prev, [label]: v }))}
                />
              </SettingRow>
              {idx < generalKeys.length - 1 && <Separator style={{ marginTop: "var(--space-3)" }} />}
            </div>
          ))}
        </div>
        <Separator />
        {/* Summary notifications sub-group */}
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)", width: "100%" }}>
          <span style={{ fontFamily: FG, fontSize: "var(--text-xs)", fontWeight: 600, lineHeight: "16px", color: "var(--muted-foreground)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
            Summary Notifications
          </span>
          {summaryKeys.map((label, idx) => (
            <div key={label}>
              <SettingRow>
                <RowLabel text={label} />
                <SegmentedControl
                  value={summaryNotifs[label]}
                  onChange={(v) => setSummaryNotifs((prev) => ({ ...prev, [label]: v }))}
                />
              </SettingRow>
              {idx < summaryKeys.length - 1 && <Separator style={{ marginTop: "var(--space-3)" }} />}
            </div>
          ))}
        </div>
        <Separator />
        {/* Atmos notifications sub-group */}
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)", width: "100%" }}>
          <span style={{ fontFamily: FG, fontSize: "var(--text-xs)", fontWeight: 600, lineHeight: "16px", color: "var(--muted-foreground)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
            Notifications from Atmos
          </span>
          {atmosKeys.map((label) => (
            <CheckboxRow
              key={label}
              label={label}
              checked={atmosNotifs[label]}
              onChange={(v) => setAtmosNotifs((prev) => ({ ...prev, [label]: v }))}
            />
          ))}
        </div>
        <Separator />
        {/* Quiet hours sub-group */}
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)", width: "100%" }}>
          <span style={{ fontFamily: FG, fontSize: "var(--text-xs)", fontWeight: 600, lineHeight: "16px", color: "var(--muted-foreground)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
            Quiet Hours
          </span>
          <SettingRow>
            <RowLabel text="Enable quiet hours" />
            <Switch checked={quietEnabled} onCheckedChange={setQuietEnabled} />
          </SettingRow>
          <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)", width: "100%", opacity: quietEnabled ? 1 : 0.45, pointerEvents: quietEnabled ? "auto" : "none" }}>
            <span style={{ fontFamily: FG, fontSize: "var(--text-sm)", fontWeight: "var(--font-weight-medium)" as any, lineHeight: "20px", color: "var(--card-foreground)", flex: "1 0 0" }}>
              Quiet window
            </span>
            <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)", flexShrink: 0 }}>
              <input
                type="time"
                value={quietFrom}
                placeholder="e.g. 22:00"
                onChange={(e) => setQuietFrom(e.target.value)}
                style={{
                  fontFamily: FG, fontSize: "var(--text-sm)", padding: "var(--space-2) var(--space-3)",
                  borderRadius: "var(--radius)", border: "1px solid var(--edge-gray-300)",
                  backgroundColor: "var(--card)", color: "var(--foreground)", outline: "none",
                }}
              />
              <span style={{ fontFamily: FG, fontSize: "var(--text-sm)", color: "var(--muted-foreground)" }}>to</span>
              <input
                type="time"
                value={quietTo}
                placeholder="e.g. 06:00"
                onChange={(e) => setQuietTo(e.target.value)}
                style={{
                  fontFamily: FG, fontSize: "var(--text-sm)", padding: "var(--space-2) var(--space-3)",
                  borderRadius: "var(--radius)", border: "1px solid var(--edge-gray-300)",
                  backgroundColor: "var(--card)", color: "var(--foreground)", outline: "none",
                }}
              />
            </div>
          </div>
          <div style={{ opacity: quietEnabled ? 1 : 0.45, pointerEvents: quietEnabled ? "auto" : "none" }}>
            <CheckboxRow
              label="Critical deviation alerts always notify"
              description="Override quiet hours for critical-severity deviation alerts."
              checked={criticalOverride}
              onChange={setCriticalOverride}
            />
          </div>
        </div>
      </SettingsSection>

      {/* ============================================================
          Display Preferences
      ============================================================ */}
      <SettingsSection
        title="Display preferences"
        description="Default layer states, timeline view, and theme settings."
      >
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)", width: "100%" }}>
          <span style={{ fontFamily: FG, fontSize: "var(--text-xs)", fontWeight: 600, lineHeight: "16px", color: "var(--muted-foreground)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
            Default Layer States
          </span>
          <SettingRow>
            <RowLabel text="Radar coverage layer" />
            <Switch checked={defaultLayerRadar} onCheckedChange={setDefaultLayerRadar} />
          </SettingRow>
          <SettingRow>
            <RowLabel text="Threat tracks layer" />
            <Switch checked={defaultLayerThreat} onCheckedChange={setDefaultLayerThreat} />
          </SettingRow>
          <SettingRow>
            <RowLabel text="Assets layer" />
            <Switch checked={defaultLayerAssets} onCheckedChange={setDefaultLayerAssets} />
          </SettingRow>
        </div>
        <Separator />
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)", width: "100%" }}>
          <span style={{ fontFamily: FG, fontSize: "var(--text-xs)", fontWeight: 600, lineHeight: "16px", color: "var(--muted-foreground)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
            Timeline Default View
          </span>
          <RadioRow label="Timeline" description="Visual timeline with tracks" checked={timelineDefault === "timeline"} onChange={() => setTimelineDefault("timeline")} />
          <RadioRow label="List" description="Flat chronological list" checked={timelineDefault === "list"} onChange={() => setTimelineDefault("list")} />
        </div>
        <Separator />
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)", width: "100%" }}>
          <span style={{ fontFamily: FG, fontSize: "var(--text-xs)", fontWeight: 600, lineHeight: "16px", color: "var(--muted-foreground)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
            Theme
          </span>
          <RadioRow label="Dark" checked={theme === "dark"} onChange={() => setTheme("dark")} />
          <RadioRow label="Light" checked={theme === "light"} onChange={() => setTheme("light")} />
          <RadioRow label="System" description="Follow OS preference" checked={theme === "system"} onChange={() => setTheme("system")} />
        </div>
      </SettingsSection>

      {/* ============================================================
          Privacy / Visibility
      ============================================================ */}
      <SettingsSection
        title="Privacy / Visibility"
        description="Control what's visible to others."
      >
        <SettingRow>
          <RowLabel text="Show my name in mission logs" />
          <Switch checked={showNameInLogs} onCheckedChange={setShowNameInLogs} />
        </SettingRow>
        <Separator />
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)", width: "100%" }}>
          <span style={{ fontFamily: FG, fontSize: "var(--text-sm)", fontWeight: "var(--font-weight-medium)" as any, lineHeight: "20px", color: "var(--card-foreground)" }}>
            Show my contact info to
          </span>
          <RadioRow label="My unit only" description="Only members of my operational unit can see contact details." checked={contactVisibility === "unit"} onChange={() => setContactVisibility("unit")} />
          <RadioRow label="Everyone in command" description="All personnel within the command structure." checked={contactVisibility === "command"} onChange={() => setContactVisibility("command")} />
          <RadioRow label="Nobody" description="Contact info is hidden from all users." checked={contactVisibility === "nobody"} onChange={() => setContactVisibility("nobody")} />
        </div>
      </SettingsSection>
    </div>
  );
}

/* ================================================================== */
/*  TAB 2: AI Agents (CC-SET-03)                                       */
/* ================================================================== */

function AIAgentsTab() {
  /* Intel AI */
  const [detectionConfidence, setDetectionConfidence] = React.useState(80);
  const [correlationWindow, setCorrelationWindow] = React.useState(120);
  const [swarmThreshold, setSwarmThreshold] = React.useState(3);
  const [swarmRadius, setSwarmRadius] = React.useState(500);
  const [formationConfidence, setFormationConfidence] = React.useState(75);

  /* Strike AI */
  const [autoDispatchThreshold, setAutoDispatchThreshold] = React.useState(90);
  const [assetSelection, setAssetSelection] = React.useState("Balanced");
  const [maxConcurrent, setMaxConcurrent] = React.useState(5);
  const [engagementPriority, setEngagementPriority] = React.useState("Threat Level");

  /* Atmos AI */
  const [analysisFrequency, setAnalysisFrequency] = React.useState("Real-time");
  const [reportSchedule, setReportSchedule] = React.useState("After each mission");
  const [gapSensitivity, setGapSensitivity] = React.useState(50);

  const sensitivityLabel = gapSensitivity <= 33 ? "Low" : gapSensitivity <= 66 ? "Medium" : "High";

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
      {/* Intel AI */}
      <CollapsibleSection
        title="Intel AI"
        subtitle="Threat detection, correlation, and swarm analysis parameters"
        defaultOpen={true}
      >
        <SliderControl
          label="Detection confidence threshold"
          description="Minimum confidence to classify a detection as a valid threat"
          value={detectionConfidence}
          onChange={setDetectionConfidence}
          min={0}
          max={100}
          suffix="%"
        />
        <Separator />
        <NumberInput
          label="Correlation time window"
          description="Maximum time between detections to correlate as same threat"
          value={correlationWindow}
          onChange={setCorrelationWindow}
          suffix="sec"
          min={10}
          max={600}
        />
        <Separator />
        <SliderControl
          label="Swarm detection threshold"
          description="Minimum number of correlated tracks to trigger swarm alert"
          value={swarmThreshold}
          onChange={setSwarmThreshold}
          min={2}
          max={20}
          suffix=" tracks"
        />
        <Separator />
        <NumberInput
          label="Swarm proximity radius"
          description="Maximum distance between tracks to be considered part of a swarm"
          value={swarmRadius}
          onChange={setSwarmRadius}
          suffix="m"
          min={100}
          max={5000}
        />
        <Separator />
        <SliderControl
          label="Formation confidence"
          description="Minimum confidence to identify a coordinated formation pattern"
          value={formationConfidence}
          onChange={setFormationConfidence}
          min={0}
          max={100}
          suffix="%"
        />
      </CollapsibleSection>

      {/* Strike AI */}
      <CollapsibleSection
        title="Strike AI"
        subtitle="Mission orchestration, asset selection, and engagement priorities"
      >
        <SliderControl
          label="Auto-dispatch threshold"
          description="Minimum trigger score for automatic mission dispatch (bypass manual review)"
          value={autoDispatchThreshold}
          onChange={setAutoDispatchThreshold}
          min={0}
          max={100}
          suffix="%"
        />
        <Separator />
        <SelectControl
          label="Asset selection preference"
          description="Strategy for selecting counter-UAS assets for missions"
          value={assetSelection}
          onChange={setAssetSelection}
          options={["Nearest", "Most Capable", "Balanced"]}
        />
        <Separator />
        <NumberInput
          label="Max concurrent missions"
          description="Maximum number of simultaneously active missions"
          value={maxConcurrent}
          onChange={setMaxConcurrent}
          min={1}
          max={20}
        />
        <Separator />
        <SelectControl
          label="Engagement priority"
          description="Primary factor for ranking threat engagement order"
          value={engagementPriority}
          onChange={setEngagementPriority}
          options={["Threat Level", "Proximity", "Asset Availability"]}
        />
      </CollapsibleSection>

      {/* Atmos AI */}
      <CollapsibleSection
        title="Atmos AI"
        subtitle="Analysis scheduling, reporting cadence, and gap detection sensitivity"
      >
        <SelectControl
          label="Analysis frequency"
          description="How often Atmos AI runs threat environment analysis"
          value={analysisFrequency}
          onChange={setAnalysisFrequency}
          options={["Real-time", "Hourly", "Daily"]}
        />
        <Separator />
        <SelectControl
          label="Report generation schedule"
          description="When after-action and summary reports are generated"
          value={reportSchedule}
          onChange={setReportSchedule}
          options={["After each mission", "Daily", "Weekly"]}
        />
        <Separator />
        <SliderControl
          label={`Gap analysis sensitivity — ${sensitivityLabel}`}
          description="Sensitivity level for detecting coverage and capability gaps"
          value={gapSensitivity}
          onChange={setGapSensitivity}
          min={0}
          max={100}
          suffix="%"
        />
      </CollapsibleSection>
    </div>
  );
}

/* ================================================================== */
/*  TAB 3: Users (CC-SET-04)                                           */
/* ================================================================== */

interface MockUser {
  id: string;
  name: string;
  email: string;
  role: string;
  roleBadge: BadgeColorFamily;
  status: "Active" | "Suspended";
  lastLogin: string;
}

const MOCK_USERS: MockUser[] = [
  { id: "u1", name: "Col. Arjun Mehta", email: "arjun.mehta@mod.gov.in", role: "Command Planner", roleBadge: "purple", status: "Active", lastLogin: "2026-03-25 08:12" },
  { id: "u2", name: "Lt Col. Priya Sharma", email: "priya.sharma@mod.gov.in", role: "Ops Officer", roleBadge: "info", status: "Active", lastLogin: "2026-03-25 07:45" },
  { id: "u3", name: "Maj. Vikram Singh", email: "vikram.singh@mod.gov.in", role: "Intel Analyst", roleBadge: "cyan", status: "Active", lastLogin: "2026-03-24 22:30" },
  { id: "u4", name: "Maj. Deepika Rao", email: "deepika.rao@mod.gov.in", role: "Ops Officer", roleBadge: "info", status: "Active", lastLogin: "2026-03-25 06:58" },
  { id: "u5", name: "Capt. Rajesh Kumar", email: "rajesh.kumar@mod.gov.in", role: "Mission Planner", roleBadge: "indigo", status: "Active", lastLogin: "2026-03-24 19:14" },
  { id: "u6", name: "Capt. Ananya Pillai", email: "ananya.pillai@mod.gov.in", role: "Intel Analyst", roleBadge: "cyan", status: "Suspended", lastLogin: "2026-03-20 11:02" },
  { id: "u7", name: "Lt. Suresh Nair", email: "suresh.nair@mod.gov.in", role: "Field Operator", roleBadge: "gray", status: "Active", lastLogin: "2026-03-25 05:30" },
  { id: "u8", name: "Lt. Kavitha Iyer", email: "kavitha.iyer@mod.gov.in", role: "Admin", roleBadge: "warning", status: "Active", lastLogin: "2026-03-24 16:45" },
];

const ROLE_OPTIONS = ["Command Planner", "Ops Officer", "Intel Analyst", "Mission Planner", "Field Operator", "Admin"];

function UsersTab() {
  const [users, setUsers] = React.useState<MockUser[]>(MOCK_USERS);
  const [showInvite, setShowInvite] = React.useState(false);
  const [inviteName, setInviteName] = React.useState("");
  const [inviteEmail, setInviteEmail] = React.useState("");
  const [inviteRole, setInviteRole] = React.useState("Ops Officer");

  const toggleStatus = (id: string) => {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === id ? { ...u, status: u.status === "Active" ? "Suspended" as const : "Active" as const } : u
      )
    );
  };

  const changeRole = (id: string, newRole: string) => {
    const roleBadgeMap: Record<string, BadgeColorFamily> = {
      "Command Planner": "purple",
      "Ops Officer": "info",
      "Intel Analyst": "cyan",
      "Mission Planner": "indigo",
      "Field Operator": "gray",
      "Admin": "warning",
    };
    setUsers((prev) =>
      prev.map((u) =>
        u.id === id ? { ...u, role: newRole, roleBadge: roleBadgeMap[newRole] || "gray" } : u
      )
    );
  };

  const handleInvite = () => {
    if (!inviteName.trim() || !inviteEmail.trim()) return;
    const roleBadgeMap: Record<string, BadgeColorFamily> = {
      "Command Planner": "purple",
      "Ops Officer": "info",
      "Intel Analyst": "cyan",
      "Mission Planner": "indigo",
      "Field Operator": "gray",
      "Admin": "warning",
    };
    const newUser: MockUser = {
      id: `u${Date.now()}`,
      name: inviteName.trim(),
      email: inviteEmail.trim(),
      role: inviteRole,
      roleBadge: roleBadgeMap[inviteRole] || "gray",
      status: "Active",
      lastLogin: "—",
    };
    setUsers((prev) => [...prev, newUser]);
    setInviteName("");
    setInviteEmail("");
    setInviteRole("Ops Officer");
    setShowInvite(false);
  };

  const thStyle: React.CSSProperties = {
    fontFamily: FG,
    fontSize: "var(--text-xs)",
    fontWeight: 600,
    lineHeight: "16px",
    color: "var(--muted-foreground)",
    textAlign: "left",
    padding: "var(--space-3) var(--space-4)",
    borderBottom: "1px solid var(--border)",
    textTransform: "uppercase",
    letterSpacing: "0.05em",
    whiteSpace: "nowrap",
  };

  const tdStyle: React.CSSProperties = {
    fontFamily: FG,
    fontSize: "var(--text-sm)",
    lineHeight: "20px",
    color: "var(--card-foreground)",
    padding: "var(--space-3) var(--space-4)",
    borderBottom: "1px solid var(--border)",
    whiteSpace: "nowrap",
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
      {/* Header row with invite button */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ fontFamily: FG, fontSize: "var(--text-sm)", fontWeight: 600, color: "var(--card-foreground)" }}>
          {users.length} users
        </span>
        <button
          onClick={() => setShowInvite(!showInvite)}
          style={{
            fontFamily: FG,
            fontSize: "var(--text-sm)",
            fontWeight: 600,
            lineHeight: "20px",
            padding: "var(--space-2) var(--space-4)",
            borderRadius: "var(--radius)",
            border: "1px solid var(--border)",
            backgroundColor: "var(--foreground)",
            color: "var(--background)",
            cursor: "pointer",
          }}
        >
          + Invite User
        </button>
      </div>

      {/* Invite form */}
      {showInvite && (
        <div
          style={{
            border: "1px solid var(--border)",
            borderRadius: "var(--radius)",
            backgroundColor: "var(--card)",
            padding: "var(--space-4) var(--space-5)",
            display: "flex",
            flexDirection: "column",
            gap: "var(--space-3)",
          }}
        >
          <span style={{ fontFamily: FG, fontSize: "var(--text-sm)", fontWeight: 600, color: "var(--card-foreground)" }}>
            Invite New User
          </span>
          <div style={{ display: "flex", gap: "var(--space-3)", flexWrap: "wrap" }}>
            <input
              placeholder="e.g. Maj S. Iyer"
              value={inviteName}
              onChange={(e) => setInviteName(e.target.value)}
              style={{
                fontFamily: FG, fontSize: "var(--text-sm)", padding: "var(--space-2) var(--space-3)",
                borderRadius: "var(--radius)", border: "1px solid var(--edge-gray-300)",
                backgroundColor: "var(--card)", color: "var(--foreground)", outline: "none", flex: "1 0 160px",
              }}
            />
            <input
              placeholder="e.g. s.iyer@af.mil"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              style={{
                fontFamily: FG, fontSize: "var(--text-sm)", padding: "var(--space-2) var(--space-3)",
                borderRadius: "var(--radius)", border: "1px solid var(--edge-gray-300)",
                backgroundColor: "var(--card)", color: "var(--foreground)", outline: "none", flex: "1 0 200px",
              }}
            />
            <EdgeSelect
              value={inviteRole}
              onChange={setInviteRole}
              options={ROLE_OPTIONS}
              width={180}
            />
          </div>
          <div style={{ display: "flex", gap: "var(--space-2)", justifyContent: "flex-end" }}>
            <button
              onClick={() => setShowInvite(false)}
              style={{
                fontFamily: FG, fontSize: "var(--text-sm)", fontWeight: 500, padding: "var(--space-2) var(--space-4)",
                borderRadius: "var(--radius)", border: "1px solid var(--border)",
                backgroundColor: "transparent", color: "var(--muted-foreground)", cursor: "pointer",
              }}
            >
              Cancel
            </button>
            <button
              onClick={handleInvite}
              style={{
                fontFamily: FG, fontSize: "var(--text-sm)", fontWeight: 600, padding: "var(--space-2) var(--space-4)",
                borderRadius: "var(--radius)", border: "1px solid var(--border)",
                backgroundColor: "var(--foreground)", color: "var(--background)", cursor: "pointer",
              }}
            >
              Send Invite
            </button>
          </div>
        </div>
      )}

      {/* User table */}
      <div style={{ border: "1px solid var(--border)", borderRadius: "var(--radius)", overflow: "hidden", backgroundColor: "var(--card)" }}>
        <table style={{ width: "100%", borderCollapse: "separate", borderSpacing: 0 }}>
          <thead>
            <tr>
              <th style={thStyle}>Name</th>
              <th style={thStyle}>Email</th>
              <th style={thStyle}>Role</th>
              <th style={thStyle}>Status</th>
              <th style={thStyle}>Last Login</th>
              <th style={thStyle}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td style={tdStyle}>
                  <span style={{ fontWeight: "var(--font-weight-medium)" as any }}>{u.name}</span>
                </td>
                <td style={{ ...tdStyle, color: "var(--muted-foreground)" }}>{u.email}</td>
                <td style={tdStyle}>
                  <StatusBadge label={u.role} color={u.roleBadge} />
                </td>
                <td style={tdStyle}>
                  <StatusBadge
                    label={u.status}
                    color={u.status === "Active" ? "success" : "error"}
                    dot
                  />
                </td>
                <td style={{ ...tdStyle, color: "var(--muted-foreground)", fontVariantNumeric: "tabular-nums" }}>{u.lastLogin}</td>
                <td style={tdStyle}>
                  <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
                    <button
                      onClick={() => toggleStatus(u.id)}
                      style={{
                        fontFamily: FG, fontSize: "var(--text-xs)", fontWeight: 500,
                        padding: "4px var(--space-2)", borderRadius: "var(--radius)",
                        border: "1px solid var(--border)", backgroundColor: "transparent",
                        color: u.status === "Active" ? "var(--badge-error-text)" : "var(--badge-success-text)",
                        cursor: "pointer", whiteSpace: "nowrap",
                      }}
                    >
                      {u.status === "Active" ? "Suspend" : "Reinstate"}
                    </button>
                    <EdgeSelect
                      value={u.role}
                      onChange={(v) => changeRole(u.id, v)}
                      options={ROLE_OPTIONS}
                      width={150}
                      height={34}
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ================================================================== */
/*  TAB 4: Session (CC-SET-05)                                         */
/* ================================================================== */

function SessionTab() {
  const loginTime = React.useMemo(() => {
    const d = new Date();
    d.setHours(d.getHours() - 2);
    return d;
  }, []);

  const [now, setNow] = React.useState(new Date());

  React.useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Session expires 8 hours after login
  const expiryMs = loginTime.getTime() + 8 * 60 * 60 * 1000 - now.getTime();
  const expiryHours = Math.max(0, Math.floor(expiryMs / (60 * 60 * 1000)));
  const expiryMinutes = Math.max(0, Math.floor((expiryMs % (60 * 60 * 1000)) / (60 * 1000)));
  const expirySeconds = Math.max(0, Math.floor((expiryMs % (60 * 1000)) / 1000));
  const expiryStr = `${String(expiryHours).padStart(2, "0")}:${String(expiryMinutes).padStart(2, "0")}:${String(expirySeconds).padStart(2, "0")}`;

  const formatTime = (d: Date) =>
    d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });

  const infoRowStyle: React.CSSProperties = {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "var(--space-3) 0",
  };

  const labelStyle: React.CSSProperties = {
    fontFamily: FG,
    fontSize: "var(--text-sm)",
    fontWeight: "var(--font-weight-medium)" as any,
    lineHeight: "20px",
    color: "var(--muted-foreground)",
  };

  const valueStyle: React.CSSProperties = {
    fontFamily: FG,
    fontSize: "var(--text-sm)",
    fontWeight: 600,
    lineHeight: "20px",
    color: "var(--card-foreground)",
    fontVariantNumeric: "tabular-nums",
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-5)", maxWidth: 600 }}>
      {/* Session info card */}
      <div
        style={{
          border: "1px solid var(--border)",
          borderRadius: "var(--radius)",
          backgroundColor: "var(--card)",
          padding: "var(--space-5)",
          display: "flex",
          flexDirection: "column",
          gap: 0,
        }}
      >
        <span style={{ fontFamily: FG, fontSize: "var(--text-sm)", fontWeight: 600, lineHeight: "20px", color: "var(--card-foreground)", marginBottom: "var(--space-4)" }}>
          Active Session
        </span>

        <div style={infoRowStyle}>
          <span style={labelStyle}>Current User</span>
          <span style={valueStyle}>Col. Arjun Mehta</span>
        </div>
        <Separator />
        <div style={infoRowStyle}>
          <span style={labelStyle}>Role</span>
          <StatusBadge label="Command Planner" color="purple" />
        </div>
        <Separator />
        <div style={infoRowStyle}>
          <span style={labelStyle}>Login Time</span>
          <span style={valueStyle}>
            {loginTime.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })} {formatTime(loginTime)}
          </span>
        </div>
        <Separator />
        <div style={infoRowStyle}>
          <span style={labelStyle}>MFA Status</span>
          <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
            <StatusBadge label="Enabled" color="success" />
            <span style={{ fontFamily: FG, fontSize: "var(--text-sm)", color: "var(--badge-success-text)" }}>&#10003;</span>
          </div>
        </div>
        <Separator />
        <div style={infoRowStyle}>
          <span style={labelStyle}>Session Expiry</span>
          <span
            style={{
              ...valueStyle,
              color: expiryMs < 60 * 60 * 1000 ? "var(--badge-error-text)" : "var(--card-foreground)",
            }}
          >
            {expiryStr}
          </span>
        </div>
      </div>

      {/* Logout button */}
      <button
        onClick={() => alert("Logout action — mock only")}
        style={{
          fontFamily: FG,
          fontSize: "var(--text-sm)",
          fontWeight: 600,
          lineHeight: "20px",
          padding: "var(--space-3) var(--space-6)",
          borderRadius: "var(--radius)",
          border: "1px solid var(--badge-error-border)",
          backgroundColor: "var(--badge-error-bg)",
          color: "var(--badge-error-text)",
          cursor: "pointer",
          alignSelf: "flex-start",
          transition: "opacity 0.15s ease",
        }}
        onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.85")}
        onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}
      >
        Logout
      </button>
    </div>
  );
}

/* ================================================================== */
/*  Simulation Tab                                                     */
/* ================================================================== */

import {
  SCENARIO_TEMPLATES,
  HISTORICAL_ENGAGEMENTS,
  ACTOR_CONFIG,
  type ScenarioTemplate,
  type HistoricalEngagement,
} from "../map/playback-data";

const threatTypeColor: Record<ScenarioTemplate["threatType"], BadgeColorFamily> = {
  Swarm: "error",
  "Rogue Drone": "warning",
  "Multi-Vector": "indigo",
  "EW Attack": "cyan",
};

const outcomeColor: Record<HistoricalEngagement["outcome"], BadgeColorFamily> = {
  Neutralised: "success",
  Escaped: "warning",
  Aborted: "error",
};

function SimulationTab() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-6)" }}>
      {/* Scenario Templates */}
      <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
        <div>
          <h3 style={{ fontFamily: FG, fontSize: "var(--text-base)", fontWeight: 600, color: "var(--foreground)", margin: 0 }}>
            Scenario Templates
          </h3>
          <p style={{ fontFamily: FG, fontSize: "var(--text-sm)", color: "var(--muted-foreground)", margin: "var(--space-1) 0 0" }}>
            Launch pre-configured threat scenarios on the map for training and evaluation.
          </p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))", gap: "var(--space-4)" }}>
          {SCENARIO_TEMPLATES.map((sc) => (
            <div
              key={sc.id}
              style={{
                backgroundColor: "var(--card)",
                border: "1px solid var(--border)",
                borderRadius: "var(--radius-card)",
                padding: "var(--space-5)",
                display: "flex",
                flexDirection: "column",
                gap: "var(--space-3)",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span style={{ fontFamily: FG, fontSize: "var(--text-sm)", fontWeight: 600, color: "var(--foreground)" }}>
                  {sc.name}
                </span>
                <StatusBadge label={sc.threatType} color={threatTypeColor[sc.threatType]} />
              </div>
              <p style={{ fontFamily: FG, fontSize: "var(--text-sm)", color: "var(--muted-foreground)", margin: 0, lineHeight: "20px" }}>
                {sc.description}
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-2)" }}>
                {Object.entries(sc.parameters).map(([k, v]) => (
                  <span
                    key={k}
                    style={{
                      fontFamily: FG,
                      fontSize: "var(--text-xs)",
                      color: "var(--muted-foreground)",
                      backgroundColor: "var(--muted)",
                      padding: "4px var(--space-2)",
                      borderRadius: "var(--radius)",
                      lineHeight: "18px",
                    }}
                  >
                    {k}: <strong style={{ color: "var(--foreground)" }}>{String(v)}</strong>
                  </span>
                ))}
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)", flexWrap: "wrap" }}>
                <span style={{ fontFamily: FG, fontSize: "var(--text-xs)", color: "var(--muted-foreground)" }}>Actors:</span>
                {sc.actors.map((a) => {
                  const cfg = ACTOR_CONFIG[a];
                  return (
                    <span
                      key={a}
                      style={{
                        fontFamily: FG,
                        fontSize: "var(--text-xs)",
                        fontWeight: 500,
                        color: cfg.color,
                        backgroundColor: cfg.bg,
                        padding: "4px var(--space-2)",
                        borderRadius: "var(--radius)",
                        lineHeight: "18px",
                      }}
                    >
                      {cfg.icon} {a}
                    </span>
                  );
                })}
              </div>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: "var(--space-1)" }}>
                <span style={{ fontFamily: FG, fontSize: "var(--text-xs)", color: "var(--muted-foreground)" }}>
                  {sc.events.length} events
                </span>
                <button
                  style={{
                    fontFamily: FG,
                    fontSize: "var(--text-sm)",
                    fontWeight: 600,
                    color: "var(--primary)",
                    backgroundColor: "transparent",
                    border: "1px solid var(--primary)",
                    borderRadius: "var(--radius-button)",
                    padding: "var(--space-1) var(--space-4)",
                    cursor: "pointer",
                    lineHeight: "20px",
                  }}
                  onClick={() => {
                    window.location.href = `/map?scenario=${sc.id}`;
                  }}
                >
                  Launch on Map
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <Separator />

      {/* Historical Engagements */}
      <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
        <div>
          <h3 style={{ fontFamily: FG, fontSize: "var(--text-base)", fontWeight: 600, color: "var(--foreground)", margin: 0 }}>
            Historical Engagements
          </h3>
          <p style={{ fontFamily: FG, fontSize: "var(--text-sm)", color: "var(--muted-foreground)", margin: "var(--space-1) 0 0" }}>
            Replay past engagements for after-action review and training.
          </p>
        </div>

        <div
          style={{
            backgroundColor: "var(--card)",
            border: "1px solid var(--border)",
            borderRadius: "var(--radius-card)",
            overflow: "hidden",
          }}
        >
          <table style={{ width: "100%", borderCollapse: "separate", borderSpacing: 0, fontFamily: FG, fontSize: "var(--text-sm)" }}>
            <thead>
              <tr style={{ backgroundColor: "var(--muted)" }}>
                {["Name", "Date", "Threat", "Mission", "Outcome", "Duration", "Events", ""].map((h) => (
                  <th
                    key={h}
                    style={{
                      textAlign: "left",
                      padding: "var(--space-3) var(--space-4)",
                      fontWeight: 600,
                      fontSize: "var(--text-xs)",
                      color: "var(--muted-foreground)",
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                      borderBottom: "1px solid var(--border)",
                    }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {HISTORICAL_ENGAGEMENTS.map((he) => (
                <tr key={he.id} style={{ borderBottom: "1px solid var(--border)" }}>
                  <td style={{ padding: "var(--space-3) var(--space-4)", fontWeight: 500, color: "var(--foreground)" }}>{he.name}</td>
                  <td style={{ padding: "var(--space-3) var(--space-4)", color: "var(--muted-foreground)" }}>{he.date}</td>
                  <td style={{ padding: "var(--space-3) var(--space-4)", color: "var(--muted-foreground)" }}>{he.threatId}</td>
                  <td style={{ padding: "var(--space-3) var(--space-4)", color: "var(--muted-foreground)" }}>{he.missionId}</td>
                  <td style={{ padding: "var(--space-3) var(--space-4)" }}>
                    <StatusBadge label={he.outcome} color={outcomeColor[he.outcome]} />
                  </td>
                  <td style={{ padding: "var(--space-3) var(--space-4)", color: "var(--muted-foreground)" }}>{he.duration}</td>
                  <td style={{ padding: "var(--space-3) var(--space-4)", color: "var(--muted-foreground)" }}>{he.events.length}</td>
                  <td style={{ padding: "var(--space-3) var(--space-4)" }}>
                    <button
                      style={{
                        fontFamily: FG,
                        fontSize: "var(--text-xs)",
                        fontWeight: 600,
                        color: "var(--primary)",
                        backgroundColor: "transparent",
                        border: "none",
                        cursor: "pointer",
                        padding: 0,
                      }}
                      onClick={() => {
                        window.location.href = `/map?replay=${he.id}`;
                      }}
                    >
                      Replay →
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* ================================================================== */
/*  Page Component                                                     */
/* ================================================================== */

export function SettingsPage() {
  const [activeTab, setActiveTab] = React.useState<SettingsTab>("general");

  return (
    <div className="flex flex-col h-full" style={{ fontFamily: FG }}>
      <PageHeader
        breadcrumbs={[{ label: "Settings" }]}
        title="Settings"
        subtitle="Manage system configuration, AI agents, users, and session"
        showAvatar={false}
        showIconButtons={false}
      />

      <div className="flex-1 overflow-y-auto">
        <div
          style={{
            padding: "var(--space-5) var(--space-6)",
            display: "flex",
            flexDirection: "column",
            gap: "var(--space-5)",
          }}
        >
          {/* Tab switcher */}
          <TabSwitcher value={activeTab} onChange={setActiveTab} />

          {/* Tab content */}
          {activeTab === "general" && <GeneralTab />}
          {activeTab === "ai-agents" && <AIAgentsTab />}
          {activeTab === "users" && <UsersTab />}
          {activeTab === "session" && <SessionTab />}
          {activeTab === "simulation" && <SimulationTab />}

          {/* Bottom spacer */}
          <div style={{ height: "var(--space-8)" }} />
        </div>
      </div>
    </div>
  );
}

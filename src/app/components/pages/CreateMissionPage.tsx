import React, { useState, useCallback } from "react";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import {
  ChevronLeft, ChevronRight, Save, Send, Shield, Target, MapPin,
  AlertTriangle, CheckCircle2, XCircle, Search, Radio, Zap,
  Clock, User, Crosshair, Activity, FileText, Eye,
  Loader2, RotateCcw, ArrowRight, Info, Plus, Minus,
} from "lucide-react";
import { Card, CardContent } from "../ui/card";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
import { Label } from "../ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "../ui/select";
import {
  PageHeader, PrimaryCTAButton, OutlineActionButton,
} from "../shared/PageHeader";
import { StatusBadge, statusToColor, priorityToColor } from "../shared/StatusBadge";
import {
  assets, threats, personnel,
  type Asset, type Threat, type Personnel,
} from "../../data/mock-data";

const FG = "'Figtree', sans-serif";

/* ================================================================== */
/*  Types                                                              */
/* ================================================================== */

interface MissionDraft {
  id: string;
  name: string;
  theatreContext: string;
  missionType: string;
  priority: string;
  origin: string;
  notes: string;
  linkedThreatId: string | null;
  noThreatJustification: string;
  assigneeId: string | null;
  secondaryAssigneeId: string | null;
  startTime: string;
  endTime: string;
  geofenceType: "polygon" | "corridor";
  corridorWidth: string;
  altitudeMin: string;
  altitudeMax: string;
  heading: string;
  speedMin: string;
  speedMax: string;
  accelerationLimits: string;
  turnRate: string;
  frequencyBand: string;
  frequencyBlock: string;
  bandwidthCap: string;
  azimuthStart: string;
  azimuthEnd: string;
  elevationMin: string;
  elevationMax: string;
  emRange: string;
  lobeCompatibility: boolean;
  primaryAssetId: string | null;
  secondaryAssetIds: string[];
  engagementMode: string;
  preActivationWindow: string;
}

interface ValidationResult {
  type: string;
  severity: "Error" | "Warning" | "Info";
  description: string;
  impact: string;
  suggestedFix: string;
  relatedStep: number;
}

interface AuditEntry {
  id: string;
  timestamp: string;
  action: string;
  actor: string;
  details: string;
}

const STEPS = [
  { label: "Basics", icon: FileText },
  { label: "Link Threat", icon: Target },
  { label: "Personnel", icon: User },
  { label: "Envelope", icon: MapPin },
  { label: "Kinematics", icon: Activity },
  { label: "EM / Frequency", icon: Radio },
  { label: "Assets", icon: Shield },
  { label: "Validation", icon: Zap },
  { label: "Review", icon: Eye },
];

const PRIORITY_OPTIONS = [
  { value: "P0", label: "P0 — Immediate" },
  { value: "P1", label: "P1 — Critical" },
  { value: "P2", label: "P2 — High" },
];

const FREQ_BANDS = [
  { value: "2.4ghz", label: "2.4 GHz ISM" },
  { value: "5.8ghz", label: "5.8 GHz ISM" },
  { value: "900mhz", label: "900 MHz" },
  { value: "1.2ghz", label: "1.2 GHz" },
  { value: "433mhz", label: "433 MHz" },
];

const FREQ_BLOCKS = [
  { value: "A", label: "Block A" },
  { value: "B", label: "Block B" },
  { value: "C", label: "Block C" },
  { value: "D", label: "Block D (Reserved)" },
];

function generateDraftId() {
  return `M_DRAFT_${String(Math.floor(1000 + Math.random() * 9000))}`;
}

function now() {
  return new Date().toISOString();
}

function fmtTs(iso: string) {
  if (!iso) return "—";
  const d = new Date(iso);
  return `${d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })} ${d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}`;
}

/* ================================================================== */
/*  Shared styles                                                      */
/* ================================================================== */

const sectionStyle: React.CSSProperties = {
  display: "flex", flexDirection: "column", gap: "var(--space-4)",
};

const fieldGroupStyle: React.CSSProperties = {
  display: "flex", flexDirection: "column", gap: "var(--space-2)",
};

const labelStyle: React.CSSProperties = {
  fontSize: "var(--text-xs)", fontWeight: 500, color: "var(--foreground)", fontFamily: FG,
};

const helperStyle: React.CSSProperties = {
  fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", fontFamily: FG,
};

const cardStyle: React.CSSProperties = {
  border: "1px solid var(--border)", borderRadius: "var(--radius-card)",
  backgroundColor: "var(--card)", padding: "var(--space-4)",
};

const rowStyle: React.CSSProperties = {
  display: "flex", gap: "var(--space-4)", flexWrap: "wrap",
};

const inputStyle: React.CSSProperties = {
  fontFamily: FG, fontSize: "var(--text-sm)",
};

/* ================================================================== */
/*  Component                                                          */
/* ================================================================== */

export function CreateMissionPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [validating, setValidating] = useState(false);
  const [validationResults, setValidationResults] = useState<ValidationResult[] | null>(null);
  const [validationPassed, setValidationPassed] = useState(false);
  const [validationTimestamp, setValidationTimestamp] = useState<string | null>(null);
  const [auditLog, setAuditLog] = useState<AuditEntry[]>([]);
  const [threatSearch, setThreatSearch] = useState("");
  const [personnelSearch, setPersonnelSearch] = useState("");
  const [assetSearch, setAssetSearch] = useState("");

  const [draft, setDraft] = useState<MissionDraft>(() => {
    const id = generateDraftId();
    return {
      id,
      name: "Mission Agni",
      theatreContext: "Punjab / Jalandhar Sector — 33 AD Bde",
      missionType: "Counter-Drone",
      priority: "P1",
      origin: "Manual (Human-created)",
      notes: "",
      linkedThreatId: null,
      noThreatJustification: "",
      assigneeId: null,
      secondaryAssigneeId: null,
      startTime: "",
      endTime: "",
      geofenceType: "polygon",
      corridorWidth: "500",
      altitudeMin: "0",
      altitudeMax: "500",
      heading: "",
      speedMin: "",
      speedMax: "",
      accelerationLimits: "",
      turnRate: "",
      frequencyBand: "2.4ghz",
      frequencyBlock: "A",
      bandwidthCap: "20",
      azimuthStart: "0",
      azimuthEnd: "360",
      elevationMin: "0",
      elevationMax: "45",
      emRange: "2000",
      lobeCompatibility: true,
      primaryAssetId: null,
      secondaryAssetIds: [],
      engagementMode: "Assisted",
      preActivationWindow: "5",
    };
  });

  // Add audit event
  const addAudit = useCallback((action: string, details: string) => {
    setAuditLog(prev => [...prev, {
      id: `AUD_D_${prev.length + 1}`,
      timestamp: now(),
      action,
      actor: "Col. Arjun Mehta",
      details,
    }]);
  }, []);

  // Initial audit
  React.useEffect(() => {
    addAudit("DRAFT_CREATED", `Mission draft ${draft.id} created — Manual origin`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Field updater
  const updateField = useCallback(<K extends keyof MissionDraft>(key: K, value: MissionDraft[K]) => {
    setDraft(prev => ({ ...prev, [key]: value }));
  }, []);

  // Save draft
  const handleSaveDraft = useCallback(() => {
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      addAudit("DRAFT_SAVED", `Draft saved at step ${step + 1} (${STEPS[step].label})`);
      toast.success("Draft saved", { description: draft.id });
    }, 400);
  }, [addAudit, draft.id, step]);

  // Step validation: check required fields before allowing next
  const canProceed = useCallback((s: number): { ok: boolean; reason?: string } => {
    switch (s) {
      case 0: // Basics
        if (!draft.name.trim()) return { ok: false, reason: "Mission name is required" };
        if (!draft.priority) return { ok: false, reason: "Priority is required" };
        return { ok: true };
      case 1: // Threat
        if (!draft.linkedThreatId && !draft.noThreatJustification.trim())
          return { ok: false, reason: "Link a threat or provide justification" };
        return { ok: true };
      case 2: // Personnel
        if (!draft.assigneeId) return { ok: false, reason: "Assignee is required" };
        return { ok: true };
      case 3: // Envelope
        if (!draft.startTime || !draft.endTime) return { ok: false, reason: "Time window is required" };
        if (!draft.altitudeMin || !draft.altitudeMax) return { ok: false, reason: "Altitude band is required" };
        return { ok: true };
      case 4: return { ok: true }; // Kinematics optional
      case 5: // EM
        if (!draft.frequencyBand) return { ok: false, reason: "Frequency band is required" };
        return { ok: true };
      case 6: // Assets
        if (!draft.primaryAssetId) return { ok: false, reason: "Primary asset is required" };
        return { ok: true };
      case 7: // Validation
        return { ok: validationPassed };
      default: return { ok: true };
    }
  }, [draft, validationPassed]);

  const goNext = useCallback(() => {
    const check = canProceed(step);
    if (!check.ok) {
      toast.error("Cannot proceed", { description: check.reason });
      return;
    }
    if (step < STEPS.length - 1) setStep(step + 1);
  }, [step, canProceed]);

  const goBack = useCallback(() => {
    if (step > 0) setStep(step - 1);
  }, [step]);

  // Run validation
  const handleRunValidation = useCallback(() => {
    setValidating(true);
    setValidationResults(null);
    setValidationPassed(false);
    addAudit("VALIDATION_RUN", "Validation initiated for manual mission");

    setTimeout(() => {
      // Mock validation results
      const results: ValidationResult[] = [];

      // Check spatial conflicts
      if (draft.altitudeMax && parseInt(draft.altitudeMax) > 2000) {
        results.push({
          type: "SPATIAL_CONFLICT",
          severity: "Error",
          description: "Mission envelope exceeds restricted airspace ceiling (2000 ft AGL)",
          impact: "Mission cannot operate above restricted zone upper limit",
          suggestedFix: "Reduce altitude max to ≤ 2000 ft",
          relatedStep: 3,
        });
      }

      // Check frequency
      if (draft.frequencyBlock === "D") {
        results.push({
          type: "FREQUENCY_CONFLICT",
          severity: "Error",
          description: "Block D is reserved for emergency use — cannot allocate to mission",
          impact: "Frequency allocation will be rejected",
          suggestedFix: "Select Block A, B, or C",
          relatedStep: 5,
        });
      }

      // Check asset readiness
      if (draft.primaryAssetId) {
        const asset = assets.find(a => a.id === draft.primaryAssetId);
        if (asset && asset.readiness === "Maintenance") {
          results.push({
            type: "ASSET_READINESS",
            severity: "Error",
            description: `${asset.name} is in Maintenance mode — not deployable`,
            impact: "Primary asset cannot be activated",
            suggestedFix: "Select an Operational or Standby asset",
            relatedStep: 6,
          });
        }
      }

      // Lobe warning (non-blocking)
      if (draft.lobeCompatibility && draft.azimuthEnd && parseInt(draft.azimuthEnd) - parseInt(draft.azimuthStart) > 180) {
        results.push({
          type: "LOBE_INTERSECTION",
          severity: "Warning",
          description: "Wide azimuth sector may cause antenna lobe interference with adjacent mission M_1003",
          impact: "Potential signal degradation in overlap zone",
          suggestedFix: "Narrow azimuth sector or coordinate with M_1003 operator",
          relatedStep: 5,
        });
      }

      // Coverage info
      results.push({
        type: "COVERAGE_CHECK",
        severity: "Info",
        description: "Asset coverage extends 85% of defined engagement envelope",
        impact: "15% of envelope boundary is outside optimal range",
        suggestedFix: "Consider adding secondary asset for full coverage",
        relatedStep: 6,
      });

      const hasErrors = results.some(r => r.severity === "Error");
      setValidationResults(results);
      setValidationPassed(!hasErrors);
      setValidationTimestamp(now());
      setValidating(false);

      addAudit(
        hasErrors ? "VALIDATION_FAILED" : "VALIDATION_PASSED",
        `${results.length} checks — ${results.filter(r => r.severity === "Error").length} errors, ${results.filter(r => r.severity === "Warning").length} warnings`
      );

      if (hasErrors) {
        toast.error("Validation failed", { description: `${results.filter(r => r.severity === "Error").length} issue(s) must be resolved` });
      } else {
        toast.success("Validation passed", { description: "Mission is ready for submission" });
      }
    }, 1500);
  }, [draft, addAudit]);

  // Submit for approval
  const handleSubmit = useCallback(() => {
    addAudit("MISSION_SUBMITTED_FOR_APPROVAL", `Mission ${draft.name} (${draft.id}) submitted for Command Authority approval`);
    toast.success("Mission submitted for approval", {
      description: `${draft.name} → Command Authority review queue`,
    });
    setTimeout(() => navigate("/missions"), 800);
  }, [addAudit, draft, navigate]);

  // Lookup helpers
  const linkedThreat = draft.linkedThreatId ? threats.find(t => t.id === draft.linkedThreatId) : null;
  const assignee = draft.assigneeId ? personnel.find(p => p.id === draft.assigneeId) : null;
  const secondaryAssignee = draft.secondaryAssigneeId ? personnel.find(p => p.id === draft.secondaryAssigneeId) : null;
  const primaryAsset = draft.primaryAssetId ? assets.find(a => a.id === draft.primaryAssetId) : null;
  const counterDroneAssets = assets.filter(a => a.type === "Counter-Drone");

  const filteredThreats = threats.filter(t =>
    !threatSearch || t.id.toLowerCase().includes(threatSearch.toLowerCase()) || t.classification.toLowerCase().includes(threatSearch.toLowerCase())
  );

  const filteredPersonnel = personnel.filter(p =>
    !personnelSearch || p.name.toLowerCase().includes(personnelSearch.toLowerCase()) || p.role.toLowerCase().includes(personnelSearch.toLowerCase()) || p.callsign.toLowerCase().includes(personnelSearch.toLowerCase())
  );

  const filteredAssets = counterDroneAssets.filter(a =>
    !assetSearch || a.name.toLowerCase().includes(assetSearch.toLowerCase()) || a.id.toLowerCase().includes(assetSearch.toLowerCase())
  );

  /* ================================================================ */
  /*  Step Renderers                                                   */
  /* ================================================================ */

  const renderStep0_Basics = () => (
    <div style={sectionStyle}>
      <div style={{ ...cardStyle, display: "flex", flexDirection: "column", gap: "var(--space-5)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)", marginBottom: "var(--space-1)" }}>
          <FileText style={{ width: 18, height: 18, color: "var(--accent)" }} />
          <span style={{ fontSize: "var(--text-base)", fontWeight: 600, fontFamily: FG, color: "var(--foreground)" }}>Mission Basics</span>
        </div>

        <div style={rowStyle}>
          <div style={{ ...fieldGroupStyle, flex: "1 1 300px" }}>
            <Label style={labelStyle}>Mission Name *</Label>
            <Input value={draft.name} onChange={e => updateField("name", e.target.value)} placeholder="e.g. Mission Agni" style={inputStyle} />
          </div>
          <div style={{ ...fieldGroupStyle, flex: "1 1 200px" }}>
            <Label style={labelStyle}>Priority *</Label>
            <Select value={draft.priority} onValueChange={v => updateField("priority", v)}>
              <SelectTrigger style={inputStyle}><SelectValue /></SelectTrigger>
              <SelectContent>
                {PRIORITY_OPTIONS.map(o => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div style={rowStyle}>
          <div style={{ ...fieldGroupStyle, flex: "1 1 300px" }}>
            <Label style={labelStyle}>Theatre Context</Label>
            <Input value={draft.theatreContext} onChange={e => updateField("theatreContext", e.target.value)} style={inputStyle} />
          </div>
          <div style={{ ...fieldGroupStyle, flex: "1 1 200px" }}>
            <Label style={labelStyle}>Mission Type</Label>
            <Input value={draft.missionType} disabled style={{ ...inputStyle, opacity: 0.7 }} />
          </div>
        </div>

        <div style={rowStyle}>
          <div style={{ ...fieldGroupStyle, flex: "1 1 200px" }}>
            <Label style={labelStyle}>Origin</Label>
            <div style={{ padding: "var(--space-2) var(--space-3)", borderRadius: "var(--radius)", backgroundColor: "var(--secondary)", fontSize: "var(--text-sm)", fontFamily: FG, color: "var(--muted-foreground)" }}>
              {draft.origin}
            </div>
          </div>
          <div style={{ ...fieldGroupStyle, flex: "1 1 200px" }}>
            <Label style={labelStyle}>Draft ID</Label>
            <div style={{ padding: "var(--space-2) var(--space-3)", borderRadius: "var(--radius)", backgroundColor: "var(--secondary)", fontSize: "var(--text-sm)", fontFamily: FG, fontVariantNumeric: "tabular-nums", color: "var(--foreground)", fontWeight: 600 }}>
              {draft.id}
            </div>
          </div>
        </div>

        <div style={fieldGroupStyle}>
          <Label style={labelStyle}>Notes / Intent (optional)</Label>
          <Textarea value={draft.notes} onChange={e => updateField("notes", e.target.value)} placeholder="Describe the mission intent, operational context, or special instructions..." rows={3} style={inputStyle} />
        </div>
      </div>
    </div>
  );

  const renderStep1_Threat = () => (
    <div style={sectionStyle}>
      <div style={{ ...cardStyle, display: "flex", flexDirection: "column", gap: "var(--space-5)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)", marginBottom: "var(--space-1)" }}>
          <Target style={{ width: 18, height: 18, color: "var(--chart-red)" }} />
          <span style={{ fontSize: "var(--text-base)", fontWeight: 600, fontFamily: FG }}>Link Threat</span>
          <span style={{ fontSize: "var(--text-xs)", color: "var(--muted-foreground)", fontFamily: FG }}>Recommended</span>
        </div>

        {/* Search */}
        <div style={fieldGroupStyle}>
          <Label style={labelStyle}>Search Threat</Label>
          <div className="relative">
            <Search style={{ width: 14, height: 14, position: "absolute", left: 12, top: 11, color: "var(--muted-foreground)" }} />
            <Input value={threatSearch} onChange={e => setThreatSearch(e.target.value)} placeholder="Search by Threat ID, classification..." style={{ ...inputStyle, paddingLeft: 36 }} />
          </div>
        </div>

        {/* Threat list */}
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)", maxHeight: 280, overflowY: "auto" }}>
          {filteredThreats.map(t => {
            const isSelected = draft.linkedThreatId === t.id;
            return (
              <button
                key={t.id}
                onClick={() => {
                  updateField("linkedThreatId", isSelected ? null : t.id);
                  updateField("noThreatJustification", "");
                  if (!isSelected) addAudit("THREAT_LINKED", `Linked threat ${t.id} (${t.classification})`);
                  else addAudit("THREAT_UNLINKED", `Unlinked threat ${t.id}`);
                }}
                style={{
                  ...cardStyle,
                  cursor: "pointer",
                  border: isSelected ? "2px solid var(--accent)" : "1px solid var(--border)",
                  backgroundColor: isSelected ? "color-mix(in srgb, var(--accent) 5%, var(--card))" : "var(--card)",
                  display: "flex", alignItems: "center", gap: "var(--space-3)",
                  textAlign: "left",
                }}
              >
                <div style={{ width: 36, height: 36, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", backgroundColor: "color-mix(in srgb, var(--chart-red) 10%, var(--card))", flexShrink: 0 }}>
                  <Target style={{ width: 16, height: 16, color: "var(--chart-red)" }} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: "var(--text-sm)", fontWeight: 600, fontFamily: FG, color: "var(--foreground)" }}>{t.id}</div>
                  <div style={{ fontSize: "var(--text-xs)", fontFamily: FG, color: "var(--muted-foreground)" }}>
                    {t.classification} · Conf: {Math.round(t.confidence_score * 100)}% · Sev: {t.severity_score}
                  </div>
                </div>
                <StatusBadge label={t.priorityTier} color={priorityToColor(t.priorityTier)} />
                <StatusBadge label={t.lifecycle_state.replace(/_/g, " ")} color={statusToColor(t.status)} />
                {isSelected && <CheckCircle2 style={{ width: 18, height: 18, color: "var(--accent)", flexShrink: 0 }} />}
              </button>
            );
          })}
        </div>

        {/* Linked threat preview */}
        {linkedThreat && (
          <div style={{ padding: "var(--space-3)", borderRadius: "var(--radius)", backgroundColor: "var(--badge-success-bg)", border: "1px solid var(--badge-success-border)" }}>
            <div style={{ fontSize: "var(--text-xs)", fontFamily: FG, color: "var(--badge-success-text)", fontWeight: 500 }}>
              <CheckCircle2 style={{ width: 14, height: 14, display: "inline", verticalAlign: "text-bottom", marginRight: 8 }} />
              Linked: {linkedThreat.id} — {linkedThreat.classification} ({linkedThreat.priorityTier})
            </div>
          </div>
        )}

        {/* No threat option */}
        {!draft.linkedThreatId && (
          <div style={{ ...fieldGroupStyle, borderTop: "1px solid var(--border)", paddingTop: "var(--space-4)" }}>
            <Label style={labelStyle}>No threat? Provide justification *</Label>
            <Textarea
              value={draft.noThreatJustification}
              onChange={e => updateField("noThreatJustification", e.target.value)}
              placeholder="Explain why this mission is created without a linked threat..."
              rows={3}
              style={inputStyle}
            />
            <span style={helperStyle}>Required if no threat is linked.</span>
          </div>
        )}
      </div>
    </div>
  );

  const renderStep2_Personnel = () => (
    <div style={sectionStyle}>
      <div style={{ ...cardStyle, display: "flex", flexDirection: "column", gap: "var(--space-5)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
          <User style={{ width: 18, height: 18, color: "var(--chart-blue)" }} />
          <span style={{ fontSize: "var(--text-base)", fontWeight: 600, fontFamily: FG }}>Assign Personnel</span>
        </div>

        <div style={fieldGroupStyle}>
          <Label style={labelStyle}>Search Operator</Label>
          <div className="relative">
            <Search style={{ width: 14, height: 14, position: "absolute", left: 12, top: 11, color: "var(--muted-foreground)" }} />
            <Input value={personnelSearch} onChange={e => setPersonnelSearch(e.target.value)} placeholder="Search by name, role, callsign..." style={{ ...inputStyle, paddingLeft: 36 }} />
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
          <span style={{ ...labelStyle, marginBottom: "var(--space-1)" }}>Primary Assignee *</span>
          {filteredPersonnel.map(p => {
            const isPrimary = draft.assigneeId === p.id;
            const isSecondary = draft.secondaryAssigneeId === p.id;
            return (
              <button
                key={p.id}
                onClick={() => {
                  if (isPrimary) { updateField("assigneeId", null); return; }
                  if (isSecondary) updateField("secondaryAssigneeId", null);
                  updateField("assigneeId", p.id);
                  addAudit("ASSIGNEE_SELECTED", `Primary assignee: ${p.name} (${p.callsign})`);
                }}
                style={{
                  ...cardStyle,
                  cursor: "pointer",
                  border: isPrimary ? "2px solid var(--accent)" : "1px solid var(--border)",
                  backgroundColor: isPrimary ? "color-mix(in srgb, var(--accent) 5%, var(--card))" : "var(--card)",
                  display: "flex", alignItems: "center", gap: "var(--space-3)",
                  textAlign: "left", opacity: p.status === "Offline" ? 0.5 : 1,
                }}
              >
                <div style={{
                  width: 36, height: 36, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
                  backgroundColor: "color-mix(in srgb, var(--chart-blue) 10%, var(--card))", flexShrink: 0,
                }}>
                  <User style={{ width: 16, height: 16, color: "var(--chart-blue)" }} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: "var(--text-sm)", fontWeight: 600, fontFamily: FG }}>{p.name}</div>
                  <div style={{ fontSize: "var(--text-xs)", fontFamily: FG, color: "var(--muted-foreground)" }}>
                    {p.role} · {p.unit} · {p.callsign}
                  </div>
                </div>
                <StatusBadge label={p.status} color={p.status === "Available" ? "success" : p.status === "Busy" ? "warning" : "gray"} dot />
                {isPrimary && <span style={{ fontSize: "var(--text-2xs)", fontWeight: 600, color: "var(--accent)", fontFamily: FG }}>PRIMARY</span>}
                {isSecondary && <span style={{ fontSize: "var(--text-2xs)", fontWeight: 600, color: "var(--muted-foreground)", fontFamily: FG }}>SECONDARY</span>}
              </button>
            );
          })}
        </div>

        {assignee && (
          <div style={fieldGroupStyle}>
            <Label style={labelStyle}>Secondary Operator (optional)</Label>
            <Select value={draft.secondaryAssigneeId || ""} onValueChange={v => { updateField("secondaryAssigneeId", v || null); if (v) addAudit("SECONDARY_ASSIGNEE_SET", `Secondary: ${personnel.find(p => p.id === v)?.name}`); }}>
              <SelectTrigger style={inputStyle}><SelectValue placeholder="Select secondary..." /></SelectTrigger>
              <SelectContent>
                {personnel.filter(p => p.id !== draft.assigneeId && p.status !== "Offline").map(p => (
                  <SelectItem key={p.id} value={p.id}>{p.name} — {p.callsign}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
      </div>
    </div>
  );

  const renderStep3_Envelope = () => (
    <div style={sectionStyle}>
      <div style={{ ...cardStyle, display: "flex", flexDirection: "column", gap: "var(--space-5)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
          <MapPin style={{ width: 18, height: 18, color: "var(--chart-green)" }} />
          <span style={{ fontSize: "var(--text-base)", fontWeight: 600, fontFamily: FG }}>Define 4D Mission Envelope</span>
        </div>

        {/* Time Window */}
        <div>
          <span style={{ ...labelStyle, display: "block", marginBottom: "var(--space-2)" }}>Time Window *</span>
          <div style={rowStyle}>
            <div style={{ ...fieldGroupStyle, flex: "1 1 200px" }}>
              <Label style={helperStyle}>Start</Label>
              <Input type="datetime-local" value={draft.startTime} onChange={e => { updateField("startTime", e.target.value); addAudit("GEOMETRY_UPDATED", `Start time set: ${e.target.value}`); }} style={inputStyle} />
            </div>
            <div style={{ ...fieldGroupStyle, flex: "1 1 200px" }}>
              <Label style={helperStyle}>End</Label>
              <Input type="datetime-local" value={draft.endTime} onChange={e => updateField("endTime", e.target.value)} style={inputStyle} />
            </div>
          </div>
        </div>

        {/* Geofence type */}
        <div style={rowStyle}>
          <div style={{ ...fieldGroupStyle, flex: "1 1 200px" }}>
            <Label style={labelStyle}>Geofence Type</Label>
            <Select value={draft.geofenceType} onValueChange={v => updateField("geofenceType", v as any)}>
              <SelectTrigger style={inputStyle}><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="polygon">Polygon</SelectItem>
                <SelectItem value="corridor">Corridor</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {draft.geofenceType === "corridor" && (
            <div style={{ ...fieldGroupStyle, flex: "1 1 200px" }}>
              <Label style={labelStyle}>Corridor Width (m)</Label>
              <Input type="number" value={draft.corridorWidth} onChange={e => updateField("corridorWidth", e.target.value)} style={inputStyle} />
            </div>
          )}
        </div>

        {/* Map placeholder */}
        <div style={{
          height: 180, borderRadius: "var(--radius)", border: "2px dashed var(--border)",
          display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column",
          gap: "var(--space-2)", backgroundColor: "var(--secondary)",
        }}>
          <MapPin style={{ width: 24, height: 24, color: "var(--muted-foreground)" }} />
          <span style={{ fontSize: "var(--text-xs)", fontFamily: FG, color: "var(--muted-foreground)" }}>
            Draw geofence on map (integrated in production)
          </span>
          <OutlineActionButton icon={<Crosshair style={{ width: 14, height: 14 }} />} label="Focus on Map" onClick={() => toast("Map view — integrated in production build")} />
        </div>

        {/* Altitude */}
        <div>
          <span style={{ ...labelStyle, display: "block", marginBottom: "var(--space-2)" }}>Altitude Band (ft AGL) *</span>
          <div style={rowStyle}>
            <div style={{ ...fieldGroupStyle, flex: "1 1 150px" }}>
              <Label style={helperStyle}>Min</Label>
              <Input type="number" value={draft.altitudeMin} onChange={e => updateField("altitudeMin", e.target.value)} style={inputStyle} />
            </div>
            <div style={{ ...fieldGroupStyle, flex: "1 1 150px" }}>
              <Label style={helperStyle}>Max</Label>
              <Input type="number" value={draft.altitudeMax} onChange={e => updateField("altitudeMax", e.target.value)} style={inputStyle} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderStep4_Kinematics = () => (
    <div style={sectionStyle}>
      <div style={{ ...cardStyle, display: "flex", flexDirection: "column", gap: "var(--space-5)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
          <Activity style={{ width: 18, height: 18, color: "var(--chart-amber)" }} />
          <span style={{ fontSize: "var(--text-base)", fontWeight: 600, fontFamily: FG }}>Kinematic Constraints</span>
          <StatusBadge label="Optional" color="gray" />
        </div>

        <div style={rowStyle}>
          <div style={{ ...fieldGroupStyle, flex: "1 1 200px" }}>
            <Label style={labelStyle}>Heading (°)</Label>
            <Input type="number" value={draft.heading} onChange={e => updateField("heading", e.target.value)} placeholder="0–360" style={inputStyle} />
          </div>
          <div style={{ ...fieldGroupStyle, flex: "1 1 200px" }}>
            <Label style={labelStyle}>Turn Rate (°/s)</Label>
            <Input type="number" value={draft.turnRate} onChange={e => updateField("turnRate", e.target.value)} placeholder="e.g. 15" style={inputStyle} />
          </div>
        </div>

        <div style={rowStyle}>
          <div style={{ ...fieldGroupStyle, flex: "1 1 200px" }}>
            <Label style={labelStyle}>Speed Min (m/s)</Label>
            <Input type="number" value={draft.speedMin} onChange={e => updateField("speedMin", e.target.value)} placeholder="e.g. 0" style={inputStyle} />
          </div>
          <div style={{ ...fieldGroupStyle, flex: "1 1 200px" }}>
            <Label style={labelStyle}>Speed Max (m/s)</Label>
            <Input type="number" value={draft.speedMax} onChange={e => updateField("speedMax", e.target.value)} placeholder="e.g. 30" style={inputStyle} />
          </div>
        </div>

        <div style={{ ...fieldGroupStyle, flex: "1 1 200px" }}>
          <Label style={labelStyle}>Acceleration Limits (m/s²)</Label>
          <Input type="number" value={draft.accelerationLimits} onChange={e => updateField("accelerationLimits", e.target.value)} placeholder="e.g. 5" style={inputStyle} />
        </div>

        <div style={{ padding: "var(--space-3)", borderRadius: "var(--radius)", backgroundColor: "var(--secondary)", display: "flex", gap: "var(--space-2)", alignItems: "center" }}>
          <Info style={{ width: 14, height: 14, color: "var(--muted-foreground)", flexShrink: 0 }} />
          <span style={helperStyle}>Kinematic constraints are optional. If not set, defaults are applied based on asset capabilities.</span>
        </div>
      </div>
    </div>
  );

  const renderStep5_EM = () => (
    <div style={sectionStyle}>
      <div style={{ ...cardStyle, display: "flex", flexDirection: "column", gap: "var(--space-5)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
          <Radio style={{ width: 18, height: 18, color: "var(--chart-purple)" }} />
          <span style={{ fontSize: "var(--text-base)", fontWeight: 600, fontFamily: FG }}>EM / Frequency Constraints</span>
        </div>

        <div style={rowStyle}>
          <div style={{ ...fieldGroupStyle, flex: "1 1 200px" }}>
            <Label style={labelStyle}>Frequency Band *</Label>
            <Select value={draft.frequencyBand} onValueChange={v => { updateField("frequencyBand", v); addAudit("CONSTRAINTS_UPDATED", `Frequency band: ${v}`); }}>
              <SelectTrigger style={inputStyle}><SelectValue /></SelectTrigger>
              <SelectContent>
                {FREQ_BANDS.map(b => <SelectItem key={b.value} value={b.value}>{b.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div style={{ ...fieldGroupStyle, flex: "1 1 200px" }}>
            <Label style={labelStyle}>Frequency Block *</Label>
            <Select value={draft.frequencyBlock} onValueChange={v => updateField("frequencyBlock", v)}>
              <SelectTrigger style={inputStyle}><SelectValue /></SelectTrigger>
              <SelectContent>
                {FREQ_BLOCKS.map(b => <SelectItem key={b.value} value={b.value}>{b.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div style={{ ...fieldGroupStyle, flex: "1 1 150px" }}>
            <Label style={labelStyle}>Bandwidth Cap (MHz)</Label>
            <Input type="number" value={draft.bandwidthCap} onChange={e => updateField("bandwidthCap", e.target.value)} style={inputStyle} />
          </div>
        </div>

        <div>
          <span style={{ ...labelStyle, display: "block", marginBottom: "var(--space-2)" }}>EM Sector</span>
          <div style={rowStyle}>
            <div style={{ ...fieldGroupStyle, flex: "1 1 120px" }}>
              <Label style={helperStyle}>Azimuth Start (°)</Label>
              <Input type="number" value={draft.azimuthStart} onChange={e => updateField("azimuthStart", e.target.value)} style={inputStyle} />
            </div>
            <div style={{ ...fieldGroupStyle, flex: "1 1 120px" }}>
              <Label style={helperStyle}>Azimuth End (°)</Label>
              <Input type="number" value={draft.azimuthEnd} onChange={e => updateField("azimuthEnd", e.target.value)} style={inputStyle} />
            </div>
            <div style={{ ...fieldGroupStyle, flex: "1 1 120px" }}>
              <Label style={helperStyle}>Elevation Min (°)</Label>
              <Input type="number" value={draft.elevationMin} onChange={e => updateField("elevationMin", e.target.value)} style={inputStyle} />
            </div>
            <div style={{ ...fieldGroupStyle, flex: "1 1 120px" }}>
              <Label style={helperStyle}>Elevation Max (°)</Label>
              <Input type="number" value={draft.elevationMax} onChange={e => updateField("elevationMax", e.target.value)} style={inputStyle} />
            </div>
            <div style={{ ...fieldGroupStyle, flex: "1 1 120px" }}>
              <Label style={helperStyle}>Range (m)</Label>
              <Input type="number" value={draft.emRange} onChange={e => updateField("emRange", e.target.value)} style={inputStyle} />
            </div>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)", padding: "var(--space-3)", borderRadius: "var(--radius)", border: "1px solid var(--border)" }}>
          <input type="checkbox" checked={draft.lobeCompatibility} onChange={e => updateField("lobeCompatibility", e.target.checked)} style={{ width: 16, height: 16 }} />
          <div>
            <span style={{ fontSize: "var(--text-sm)", fontWeight: 500, fontFamily: FG, color: "var(--foreground)" }}>Antenna Lobe Compatibility Check</span>
            <div style={helperStyle}>Validate that mission EM sector does not interfere with adjacent friendly operations</div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderStep6_Assets = () => (
    <div style={sectionStyle}>
      <div style={{ ...cardStyle, display: "flex", flexDirection: "column", gap: "var(--space-5)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
          <Shield style={{ width: 18, height: 18, color: "var(--chart-green)" }} />
          <span style={{ fontSize: "var(--text-base)", fontWeight: 600, fontFamily: FG }}>Asset Assignment</span>
        </div>

        <div style={fieldGroupStyle}>
          <Label style={labelStyle}>Search Assets</Label>
          <div className="relative">
            <Search style={{ width: 14, height: 14, position: "absolute", left: 12, top: 11, color: "var(--muted-foreground)" }} />
            <Input value={assetSearch} onChange={e => setAssetSearch(e.target.value)} placeholder="Search by name or ID..." style={{ ...inputStyle, paddingLeft: 36 }} />
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)", maxHeight: 320, overflowY: "auto" }}>
          <span style={{ ...labelStyle, marginBottom: "var(--space-1)" }}>Primary Asset *</span>
          {filteredAssets.map(a => {
            const isPrimary = draft.primaryAssetId === a.id;
            const isSecondary = draft.secondaryAssetIds.includes(a.id);
            return (
              <button
                key={a.id}
                onClick={() => {
                  if (isPrimary) { updateField("primaryAssetId", null); return; }
                  updateField("primaryAssetId", a.id);
                  updateField("secondaryAssetIds", draft.secondaryAssetIds.filter(id => id !== a.id));
                  addAudit("ASSET_ASSIGNED", `Primary asset: ${a.name} (${a.id})`);
                }}
                style={{
                  ...cardStyle,
                  cursor: "pointer",
                  border: isPrimary ? "2px solid var(--accent)" : isSecondary ? "2px solid var(--chart-amber)" : "1px solid var(--border)",
                  backgroundColor: isPrimary ? "color-mix(in srgb, var(--accent) 5%, var(--card))" : "var(--card)",
                  display: "flex", alignItems: "center", gap: "var(--space-3)", textAlign: "left",
                }}
              >
                <div style={{ width: 36, height: 36, borderRadius: "var(--radius)", display: "flex", alignItems: "center", justifyContent: "center", backgroundColor: "var(--secondary)", flexShrink: 0 }}>
                  <Shield style={{ width: 16, height: 16, color: "var(--foreground)" }} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: "var(--text-sm)", fontWeight: 600, fontFamily: FG }}>{a.name}</div>
                  <div style={{ fontSize: "var(--text-xs)", fontFamily: FG, color: "var(--muted-foreground)" }}>
                    {a.id} · {a.frequencyBand} · Range: {a.coverageRadius}m
                  </div>
                </div>
                <StatusBadge label={a.readiness} color={a.readiness === "Operational" ? "success" : a.readiness === "Standby" ? "warning" : a.readiness === "Deployed" ? "info" : "gray"} dot />
                {isPrimary && <span style={{ fontSize: "var(--text-2xs)", fontWeight: 600, color: "var(--accent)", fontFamily: FG }}>PRIMARY</span>}
                {isSecondary && <span style={{ fontSize: "var(--text-2xs)", fontWeight: 600, color: "var(--chart-amber)", fontFamily: FG }}>SECONDARY</span>}
              </button>
            );
          })}
        </div>

        {/* Secondary asset toggle */}
        {primaryAsset && (
          <div style={fieldGroupStyle}>
            <Label style={labelStyle}>Secondary Assets (optional — click to toggle)</Label>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-2)" }}>
              {counterDroneAssets.filter(a => a.id !== draft.primaryAssetId).map(a => {
                const isSecondary = draft.secondaryAssetIds.includes(a.id);
                return (
                  <button
                    key={a.id}
                    onClick={() => {
                      const next = isSecondary ? draft.secondaryAssetIds.filter(id => id !== a.id) : [...draft.secondaryAssetIds, a.id];
                      updateField("secondaryAssetIds", next);
                      addAudit("ASSET_CHANGED", isSecondary ? `Removed secondary: ${a.name}` : `Added secondary: ${a.name}`);
                    }}
                    style={{
                      padding: "var(--space-1) var(--space-3)", borderRadius: "var(--radius-button)", cursor: "pointer",
                      border: isSecondary ? "1px solid var(--chart-amber)" : "1px solid var(--border)",
                      backgroundColor: isSecondary ? "color-mix(in srgb, var(--chart-amber) 8%, var(--card))" : "var(--card)",
                      fontSize: "var(--text-xs)", fontFamily: FG, fontWeight: 500,
                      color: isSecondary ? "var(--chart-amber)" : "var(--muted-foreground)",
                    }}
                  >
                    {isSecondary ? "−" : "+"} {a.name}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Engagement mode */}
        <div style={rowStyle}>
          <div style={{ ...fieldGroupStyle, flex: "1 1 200px" }}>
            <Label style={labelStyle}>Engagement Mode</Label>
            <Select value={draft.engagementMode} onValueChange={v => updateField("engagementMode", v)}>
              <SelectTrigger style={inputStyle}><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="Manual">Manual</SelectItem>
                <SelectItem value="Assisted">Assisted</SelectItem>
                <SelectItem value="Auto">Auto</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div style={{ ...fieldGroupStyle, flex: "1 1 200px" }}>
            <Label style={labelStyle}>Pre-Activation Window (min)</Label>
            <Input type="number" value={draft.preActivationWindow} onChange={e => updateField("preActivationWindow", e.target.value)} style={inputStyle} />
          </div>
        </div>
      </div>
    </div>
  );

  const renderStep7_Validation = () => (
    <div style={sectionStyle}>
      <div style={{ ...cardStyle, display: "flex", flexDirection: "column", gap: "var(--space-5)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
          <Zap style={{ width: 18, height: 18, color: "var(--chart-amber)" }} />
          <span style={{ fontSize: "var(--text-base)", fontWeight: 600, fontFamily: FG }}>Mission Validation</span>
          {validationPassed && <StatusBadge label="VALID" color="success" />}
          {validationResults && !validationPassed && <StatusBadge label="INVALID" color="error" />}
        </div>

        <div style={{ padding: "var(--space-3)", borderRadius: "var(--radius)", backgroundColor: "var(--secondary)", fontSize: "var(--text-xs)", fontFamily: FG, color: "var(--muted-foreground)", display: "flex", gap: "var(--space-2)", alignItems: "center" }}>
          <Info style={{ width: 14, height: 14, flexShrink: 0 }} />
          Manual missions require validation before submission. All errors must be resolved.
        </div>

        {/* Run validation CTA */}
        <div style={{ display: "flex", gap: "var(--space-3)", alignItems: "center" }}>
          <PrimaryCTAButton
            icon={validating ? <Loader2 style={{ width: 14, height: 14, animation: "spin 1s linear infinite" }} /> : <Zap style={{ width: 14, height: 14 }} />}
            label={validating ? "Validating..." : validationResults ? "Re-run Validation" : "Run Validation"}
            onClick={validating ? undefined : handleRunValidation}
          />
          {validationTimestamp && (
            <span style={{ fontSize: "var(--text-2xs)", fontFamily: FG, color: "var(--muted-foreground)" }}>
              Last run: {fmtTs(validationTimestamp)}
            </span>
          )}
        </div>

        {/* Results */}
        {validationResults && (
          <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
            {/* Summary */}
            <div style={{ display: "flex", gap: "var(--space-4)" }}>
              <div style={{ padding: "var(--space-2) var(--space-3)", borderRadius: "var(--radius)", backgroundColor: "var(--badge-error-bg)", border: "1px solid var(--badge-error-border)", fontSize: "var(--text-xs)", fontFamily: FG, color: "var(--badge-error-text)", fontWeight: 600 }}>
                {validationResults.filter(r => r.severity === "Error").length} Error(s)
              </div>
              <div style={{ padding: "var(--space-2) var(--space-3)", borderRadius: "var(--radius)", backgroundColor: "var(--badge-warning-bg)", border: "1px solid var(--badge-warning-border)", fontSize: "var(--text-xs)", fontFamily: FG, color: "var(--badge-warning-text)", fontWeight: 600 }}>
                {validationResults.filter(r => r.severity === "Warning").length} Warning(s)
              </div>
              <div style={{ padding: "var(--space-2) var(--space-3)", borderRadius: "var(--radius)", backgroundColor: "var(--secondary)", border: "1px solid var(--border)", fontSize: "var(--text-xs)", fontFamily: FG, color: "var(--muted-foreground)", fontWeight: 600 }}>
                {validationResults.filter(r => r.severity === "Info").length} Info
              </div>
            </div>

            {/* Issue cards */}
            {validationResults.map((r, i) => (
              <div
                key={i}
                style={{
                  border: `1px solid ${r.severity === "Error" ? "var(--badge-error-border)" : r.severity === "Warning" ? "var(--badge-warning-border)" : "var(--border)"}`,
                  borderRadius: "var(--radius-card)",
                  backgroundColor: r.severity === "Error" ? "var(--badge-error-bg)" : r.severity === "Warning" ? "var(--badge-warning-bg)" : "var(--card)",
                  padding: "var(--space-4)", display: "flex", flexDirection: "column", gap: "var(--space-2)",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
                  {r.severity === "Error" ? <XCircle style={{ width: 16, height: 16, color: "var(--chart-red)", flexShrink: 0 }} /> :
                    r.severity === "Warning" ? <AlertTriangle style={{ width: 16, height: 16, color: "var(--chart-amber)", flexShrink: 0 }} /> :
                      <Info style={{ width: 16, height: 16, color: "var(--muted-foreground)", flexShrink: 0 }} />}
                  <span style={{ fontSize: "var(--text-sm)", fontWeight: 600, fontFamily: FG, color: "var(--foreground)" }}>{r.type.replace(/_/g, " ")}</span>
                  <StatusBadge label={r.severity} color={r.severity === "Error" ? "error" : r.severity === "Warning" ? "warning" : "gray"} />
                </div>
                <span style={{ fontSize: "var(--text-xs)", fontFamily: FG, color: "var(--foreground)" }}>{r.description}</span>
                <span style={{ fontSize: "var(--text-2xs)", fontFamily: FG, color: "var(--muted-foreground)" }}>Impact: {r.impact}</span>
                <div style={{ display: "flex", gap: "var(--space-2)", alignItems: "center", marginTop: "var(--space-1)" }}>
                  <span style={{ fontSize: "var(--text-2xs)", fontFamily: FG, fontWeight: 500, color: "var(--accent)" }}>Fix: {r.suggestedFix}</span>
                  <button
                    onClick={() => setStep(r.relatedStep)}
                    style={{
                      fontSize: "var(--text-2xs)", fontFamily: FG, fontWeight: 600, color: "var(--accent)",
                      background: "none", border: "none", cursor: "pointer", textDecoration: "underline",
                    }}
                  >
                    Go to {STEPS[r.relatedStep].label} →
                  </button>
                </div>
              </div>
            ))}

            {validationPassed && (
              <div style={{ padding: "var(--space-3)", borderRadius: "var(--radius)", backgroundColor: "var(--badge-success-bg)", border: "1px solid var(--badge-success-border)", display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
                <CheckCircle2 style={{ width: 16, height: 16, color: "var(--chart-green)" }} />
                <span style={{ fontSize: "var(--text-sm)", fontFamily: FG, fontWeight: 600, color: "var(--badge-success-text)" }}>
                  All validation checks passed — mission is ready for submission
                </span>
              </div>
            )}
          </div>
        )}
      </div>

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );

  const renderStep8_Review = () => {
    const kvRow = (label: string, value: string | React.ReactNode) => (
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "var(--space-2) 0", borderBottom: "1px solid var(--border)" }}>
        <span style={{ fontSize: "var(--text-xs)", fontFamily: FG, color: "var(--muted-foreground)" }}>{label}</span>
        <span style={{ fontSize: "var(--text-xs)", fontFamily: FG, fontWeight: 600, color: "var(--foreground)", textAlign: "right" }}>{value}</span>
      </div>
    );

    return (
      <div style={sectionStyle}>
        <div style={{ ...cardStyle, display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
            <Eye style={{ width: 18, height: 18, color: "var(--accent)" }} />
            <span style={{ fontSize: "var(--text-base)", fontWeight: 600, fontFamily: FG }}>Review & Submit</span>
          </div>

          {/* Validation badge */}
          {validationPassed && (
            <div style={{ padding: "var(--space-3)", borderRadius: "var(--radius)", backgroundColor: "var(--badge-success-bg)", border: "1px solid var(--badge-success-border)", display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
              <CheckCircle2 style={{ width: 16, height: 16, color: "var(--chart-green)" }} />
              <span style={{ fontSize: "var(--text-xs)", fontFamily: FG, fontWeight: 600, color: "var(--badge-success-text)" }}>
                Validation passed · {fmtTs(validationTimestamp || "")}
              </span>
            </div>
          )}

          {/* Summary grid */}
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ ...labelStyle, marginBottom: "var(--space-2)", fontSize: "var(--text-sm)" }}>Mission Summary</span>
            {kvRow("Draft ID", draft.id)}
            {kvRow("Name", draft.name)}
            {kvRow("Type", draft.missionType)}
            {kvRow("Priority", draft.priority)}
            {kvRow("Origin", draft.origin)}
            {kvRow("Linked Threat", linkedThreat ? `${linkedThreat.id} — ${linkedThreat.classification} (${linkedThreat.priorityTier})` : draft.noThreatJustification ? `None — ${draft.noThreatJustification.slice(0, 60)}...` : "—")}
            {kvRow("Assignee", assignee ? `${assignee.name} (${assignee.callsign})` : "—")}
            {secondaryAssignee && kvRow("Secondary", `${secondaryAssignee.name} (${secondaryAssignee.callsign})`)}
            {kvRow("Time Window", `${draft.startTime || "—"} → ${draft.endTime || "—"}`)}
            {kvRow("Altitude", `${draft.altitudeMin}–${draft.altitudeMax} ft AGL`)}
            {kvRow("Frequency", `${FREQ_BANDS.find(b => b.value === draft.frequencyBand)?.label || draft.frequencyBand} / Block ${draft.frequencyBlock}`)}
            {kvRow("EM Sector", `Az ${draft.azimuthStart}°–${draft.azimuthEnd}° · El ${draft.elevationMin}°–${draft.elevationMax}° · ${draft.emRange}m`)}
            {kvRow("Primary Asset", primaryAsset ? `${primaryAsset.name} (${primaryAsset.id})` : "—")}
            {draft.secondaryAssetIds.length > 0 && kvRow("Secondary Assets", draft.secondaryAssetIds.map(id => assets.find(a => a.id === id)?.name).join(", "))}
            {kvRow("Engagement Mode", draft.engagementMode)}
          </div>

          {draft.notes && (
            <div style={fieldGroupStyle}>
              <span style={labelStyle}>Notes</span>
              <div style={{ padding: "var(--space-3)", borderRadius: "var(--radius)", backgroundColor: "var(--secondary)", fontSize: "var(--text-xs)", fontFamily: FG, color: "var(--foreground)", lineHeight: "18px" }}>
                {draft.notes}
              </div>
            </div>
          )}
        </div>

        {/* Audit log */}
        <div style={{ ...cardStyle, display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
          <span style={{ ...labelStyle, fontSize: "var(--text-sm)" }}>Audit Trail ({auditLog.length} events)</span>
          <div style={{ maxHeight: 220, overflowY: "auto", display: "flex", flexDirection: "column", gap: "var(--space-1)" }}>
            {auditLog.slice().reverse().map(e => (
              <div key={e.id} style={{ display: "flex", gap: "var(--space-3)", padding: "var(--space-2) 0", borderBottom: "1px solid var(--border)" }}>
                <span style={{ fontSize: "var(--text-2xs)", fontFamily: FG, color: "var(--muted-foreground)", minWidth: 130, fontVariantNumeric: "tabular-nums" }}>{fmtTs(e.timestamp)}</span>
                <span style={{ fontSize: "var(--text-2xs)", fontFamily: FG, fontWeight: 600, color: "var(--foreground)", minWidth: 90 }}>{e.action.replace(/_/g, " ")}</span>
                <span style={{ fontSize: "var(--text-2xs)", fontFamily: FG, color: "var(--foreground)", flex: 1 }}>{e.details}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const stepRenderers = [
    renderStep0_Basics,
    renderStep1_Threat,
    renderStep2_Personnel,
    renderStep3_Envelope,
    renderStep4_Kinematics,
    renderStep5_EM,
    renderStep6_Assets,
    renderStep7_Validation,
    renderStep8_Review,
  ];

  /* ================================================================ */
  /*  Render                                                           */
  /* ================================================================ */

  return (
    <div className="flex flex-col h-full" style={{ fontFamily: FG }}>
      <PageHeader
        breadcrumbs={[
          { label: "Missions", href: "/missions" },
          { label: "Create Mission" },
        ]}
        title="Create Mission"
        subtitle={`${draft.id} · ${draft.name} · Draft`}
        showAvatar={false}
        rightActions={
          <div className="flex items-center" style={{ gap: "var(--space-2)" }}>
            <OutlineActionButton
              icon={saving ? <Loader2 style={{ width: 14, height: 14, animation: "spin 1s linear infinite" }} /> : <Save style={{ width: 14, height: 14 }} />}
              label={saving ? "Saving..." : "Save Draft"}
              onClick={handleSaveDraft}
            />
            {step === STEPS.length - 1 && validationPassed && (
              <PrimaryCTAButton
                icon={<Send style={{ width: 14, height: 14 }} />}
                label="Submit for Approval"
                onClick={handleSubmit}
              />
            )}
            <StatusBadge label="Draft" color="gray" />
          </div>
        }
      />

      {/* Step indicator */}
      <div style={{ padding: "var(--space-3) var(--space-6)", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", gap: "var(--space-1)", overflowX: "auto" }}>
        {STEPS.map((s, i) => {
          const Icon = s.icon;
          const isActive = i === step;
          const isDone = i < step || (i === 7 && validationPassed);
          return (
            <React.Fragment key={i}>
              {i > 0 && <div style={{ width: 16, height: 1, backgroundColor: isDone ? "var(--accent)" : "var(--border)", flexShrink: 0 }} />}
              <button
                onClick={() => setStep(i)}
                className="cursor-pointer"
                style={{
                  display: "flex", alignItems: "center", gap: "var(--space-1)",
                  padding: "var(--space-1) var(--space-2)", borderRadius: "var(--radius-button)",
                  border: isActive ? "1px solid var(--accent)" : "1px solid transparent",
                  backgroundColor: isActive ? "color-mix(in srgb, var(--accent) 8%, var(--card))" : "transparent",
                  fontSize: "var(--text-2xs)", fontFamily: FG, fontWeight: isActive ? 600 : 400,
                  color: isActive ? "var(--accent)" : isDone ? "var(--foreground)" : "var(--muted-foreground)",
                  whiteSpace: "nowrap", flexShrink: 0,
                }}
              >
                {isDone && !isActive ? (
                  <CheckCircle2 style={{ width: 14, height: 14, color: "var(--chart-green)" }} />
                ) : (
                  <Icon style={{ width: 14, height: 14 }} />
                )}
                {s.label}
              </button>
            </React.Fragment>
          );
        })}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto" style={{ backgroundColor: "var(--background)" }}>
        <div style={{ maxWidth: 860, margin: "0 auto", padding: "var(--space-6) var(--space-6) var(--space-12)" }}>
          {stepRenderers[step]()}
        </div>
      </div>

      {/* Footer navigation */}
      <div style={{
        padding: "var(--space-3) var(--space-6)",
        borderTop: "1px solid var(--border)",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        backgroundColor: "var(--card)",
      }}>
        <div>
          {step > 0 && (
            <OutlineActionButton
              icon={<ChevronLeft style={{ width: 14, height: 14 }} />}
              label="Back"
              onClick={goBack}
            />
          )}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
          <span style={{ fontSize: "var(--text-2xs)", fontFamily: FG, color: "var(--muted-foreground)" }}>
            Step {step + 1} of {STEPS.length}
          </span>
          {step < STEPS.length - 1 && (
            <PrimaryCTAButton
              icon={<ChevronRight style={{ width: 14, height: 14 }} />}
              label="Next"
              onClick={goNext}
            />
          )}
          {step === STEPS.length - 1 && validationPassed && (
            <PrimaryCTAButton
              icon={<Send style={{ width: 14, height: 14 }} />}
              label="Submit for Approval"
              onClick={handleSubmit}
            />
          )}
        </div>
      </div>
    </div>
  );
}

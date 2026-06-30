import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import {
  Camera, Send, CheckCircle, Clock, Link2, ArrowLeft, Shield,
  FileText, Plus, ChevronRight, MapPin, Target, ClipboardCheck,
  Star,
} from "lucide-react";
import { threats, aarList, missions, type CorrelationStatus } from "../../data/mock-data";

const FG = "'Figtree', sans-serif";

/* ---- Correlation helpers ---- */
function getCorrelationBadgeStyle(status: CorrelationStatus): React.CSSProperties {
  switch (status) {
    case "AWAITING_CORRELATION": return { backgroundColor: "var(--badge-warning-bg, #fffaeb)", color: "var(--badge-warning-text, #b54708)", border: "1px solid var(--badge-warning-border, #fedf89)" };
    case "ATTACHED_TO_THREAT": return { backgroundColor: "var(--badge-success-bg, #ecfdf3)", color: "var(--badge-success-text, #067647)", border: "1px solid var(--badge-success-border, #abefc6)" };
    case "REJECTED_LOW_CONFIDENCE": return { backgroundColor: "var(--badge-gray-bg, #f9fafb)", color: "var(--badge-gray-text, #344054)", border: "1px solid var(--badge-gray-border, #eaecf0)" };
  }
}

function getCorrelationLabel(status: CorrelationStatus): string {
  switch (status) {
    case "AWAITING_CORRELATION": return "Awaiting Correlation";
    case "ATTACHED_TO_THREAT": return "Linked";
    case "REJECTED_LOW_CONFIDENCE": return "Closed — Low Confidence";
  }
}

/* ---- Shared styles ---- */
const labelStyle: React.CSSProperties = {
  fontSize: 12, fontWeight: 400, color: "var(--muted-foreground)",
  lineHeight: "16px", fontFamily: FG, marginBottom: 4, display: "block",
};
const inputStyle: React.CSSProperties = {
  width: "100%", padding: "8px 12px",
  backgroundColor: "var(--card)", border: "1px solid var(--border)",
  borderRadius: "var(--radius, 4px)", color: "var(--foreground)",
  fontSize: 14, fontFamily: FG, outline: "none",
};
const cardStyle: React.CSSProperties = {
  backgroundColor: "var(--card)", border: "1px solid var(--border)",
  borderRadius: "var(--radius, 4px)", padding: 16,
  display: "flex", flexDirection: "column", gap: 12,
  cursor: "pointer", boxShadow: "0 1px 2px rgba(16,24,40,0.04)",
};

/* ---- Situation Report Entry ---- */
interface SitrepEntry {
  id: string; type: string; confidence: number; description: string;
  timestamp: string; status: "Submitted" | "Acknowledged";
  intel_id: string; correlation_status: CorrelationStatus; linked_threat_id: string | null;
  location?: string;
}

const initialSitreps: SitrepEntry[] = [
  { id: "SR-041", type: "RF", confidence: 85, description: "Strong 2.4 GHz signal detected bearing 210, intermittent pattern consistent with FPV control link.", timestamp: "08:14 Z", status: "Acknowledged", intel_id: "INT_041", correlation_status: "ATTACHED_TO_THREAT", linked_threat_id: "T_2319", location: "Grid 183.60" },
  { id: "SR-040", type: "Visual", confidence: 70, description: "Small fixed-wing UAV observed heading NNW at approx 100m AGL near grid 183.60.", timestamp: "07:52 Z", status: "Acknowledged", intel_id: "INT_040", correlation_status: "ATTACHED_TO_THREAT", linked_threat_id: "T_2320", location: "Grid 183.60" },
  { id: "SR-039", type: "Acoustic", confidence: 45, description: "Buzzing sound heard from eastern perimeter, unable to confirm visual. Duration ~30s.", timestamp: "07:30 Z", status: "Submitted", intel_id: "INT_039", correlation_status: "REJECTED_LOW_CONFIDENCE", linked_threat_id: null, location: "Grid 179.28" },
];

const OBS_TYPES = ["Visual", "Acoustic", "RF", "Other"];

/* ---- AAR outcome helper ---- */
function outcomeColor(outcome: string): { color: string; bg: string; border: string } {
  switch (outcome) {
    case "Success": case "Neutralized": case "Contained": return { color: "var(--badge-success-text, #067647)", bg: "var(--badge-success-bg, #ecfdf3)", border: "var(--badge-success-border, #abefc6)" };
    case "Partial": return { color: "var(--badge-warning-text, #b54708)", bg: "var(--badge-warning-bg, #fffaeb)", border: "var(--badge-warning-border, #fedf89)" };
    case "Failure": case "Escaped": return { color: "var(--badge-error-text, #b42318)", bg: "var(--badge-error-bg, #fef3f2)", border: "var(--badge-error-border, #fecdca)" };
    default: return { color: "var(--badge-gray-text, #344054)", bg: "var(--badge-gray-bg, #f9fafb)", border: "var(--badge-gray-border, #eaecf0)" };
  }
}

/* ==== Main Component ==== */

type TabKey = "sitreps" | "aar";
type ViewMode = "list" | "detail" | "create";

let nextNewId = 1;

export function FieldReportsPage() {
  const navigate = useNavigate();
  const [tab, setTab] = useState<TabKey>("sitreps");
  const [view, setView] = useState<ViewMode>("list");
  const [sitreps, setSitreps] = useState<SitrepEntry[]>(initialSitreps);
  const [selectedSitrep, setSelectedSitrep] = useState<SitrepEntry | null>(null);
  const [selectedAAR, setSelectedAAR] = useState<typeof aarList[0] | null>(null);

  // Create flow state
  const [createStep, setCreateStep] = useState(1);
  const [obsType, setObsType] = useState("Visual");
  const [confidence, setConfidence] = useState(50);
  const [description, setDescription] = useState("");
  const [bearing, setBearing] = useState("");
  const [altitude, setAltitude] = useState("");
  const [speed, setSpeed] = useState("");
  const [classification, setClassification] = useState("Unknown");

  // Simulate correlation
  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];
    sitreps.forEach((sr) => {
      if (sr.correlation_status === "AWAITING_CORRELATION") {
        timers.push(setTimeout(() => {
          setSitreps((prev) => prev.map((s) => s.id === sr.id ? { ...s, correlation_status: "ATTACHED_TO_THREAT" as CorrelationStatus, linked_threat_id: "T_2319", status: "Acknowledged" as const } : s));
        }, 6000));
      }
    });
    return () => timers.forEach(clearTimeout);
  }, [sitreps.map((s) => s.id + s.correlation_status).join(",")]);

  const resetCreate = () => { setCreateStep(1); setObsType("Visual"); setConfidence(50); setDescription(""); setBearing(""); setAltitude(""); setSpeed(""); setClassification("Unknown"); };

  const handleSubmitReport = () => {
    const newIntelId = `INT_NEW_${String(nextNewId).padStart(3, "0")}`;
    nextNewId++;
    const newEntry: SitrepEntry = {
      id: `SR-${42 + sitreps.length - 2}`, type: obsType, confidence, description: description || "Field observation submitted.",
      timestamp: new Date().toISOString().slice(11, 16) + " Z", status: "Submitted",
      intel_id: newIntelId, correlation_status: "AWAITING_CORRELATION", linked_threat_id: null,
      location: "Grid 183.64, 179.28",
    };
    setSitreps((prev) => [newEntry, ...prev]);
    resetCreate();
    setView("list");
  };

  const linkedThreat = selectedSitrep?.linked_threat_id ? threats.find((t) => t.threat_id === selectedSitrep.linked_threat_id) : null;

  /* ---- Segmented Control ---- */
  const SegmentedControl = () => (
    <div style={{ display: "flex", padding: 4, backgroundColor: "var(--secondary, #f8fafc)", borderRadius: "var(--radius, 4px)", border: "1px solid var(--border)", gap: 4 }}>
      {([["sitreps", "Situation Reports"], ["aar", "AAR"]] as [TabKey, string][]).map(([key, label]) => (
        <button key={key} onClick={() => { setTab(key); setView("list"); setSelectedSitrep(null); setSelectedAAR(null); }}
          style={{ flex: 1, padding: "8px 0", height: 36, border: "none", borderRadius: "var(--radius, 4px)", fontSize: 14, fontWeight: tab === key ? 600 : 500, fontFamily: FG, cursor: "pointer",
            backgroundColor: tab === key ? "var(--card)" : "transparent", color: tab === key ? "var(--foreground)" : "var(--muted-foreground)",
            boxShadow: tab === key ? "0 1px 2px rgba(16,24,40,0.04)" : "none",
            transition: "background-color 150ms, color 150ms, box-shadow 150ms",
          }}
        >{label}</button>
      ))}
    </div>
  );

  /* ============================================================ */
  /*  SITUATION REPORT DETAIL                                       */
  /* ============================================================ */
  if (view === "detail" && selectedSitrep) {
    return (
      <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 12, fontFamily: FG }}>
        <button onClick={() => { setView("list"); setSelectedSitrep(null); }}
          style={{ display: "flex", alignItems: "center", gap: 8, background: "none", border: "none", color: "var(--primary)", fontSize: 14, fontWeight: 600, fontFamily: FG, cursor: "pointer", padding: 0 }}>
          <ArrowLeft style={{ width: 14, height: 14 }} /> Back to Reports
        </button>

        <div style={cardStyle}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: 16, fontWeight: 700, color: "var(--foreground)" }}>{selectedSitrep.id}</span>
            <span style={{ fontSize: 12, fontWeight: 600, padding: "4px 8px", borderRadius: "var(--radius, 4px)", ...getCorrelationBadgeStyle(selectedSitrep.correlation_status) }}>
              {getCorrelationLabel(selectedSitrep.correlation_status)}
            </span>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <span style={{ fontSize: 12, fontWeight: 600, padding: "4px 8px", borderRadius: "var(--radius, 4px)", backgroundColor: "var(--badge-indigo-bg, #eef2ff)", color: "var(--badge-indigo-text, #3730a3)", border: "1px solid var(--badge-indigo-border, #c7d2fe)" }}>{selectedSitrep.intel_id}</span>
            <span style={{ fontSize: 12, fontWeight: 600, padding: "4px 8px", borderRadius: "var(--radius, 4px)", backgroundColor: "var(--badge-indigo-bg, #eef2ff)", color: "var(--badge-indigo-text, #3730a3)", border: "1px solid var(--badge-indigo-border, #c7d2fe)" }}>{selectedSitrep.type}</span>
          </div>
          <p style={{ fontSize: 14, color: "var(--muted-foreground)", margin: 0, lineHeight: 1.5 }}>{selectedSitrep.description}</p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 4 }}>
            <div><span style={labelStyle}>Confidence</span><span style={{ fontSize: 14, fontWeight: 700, color: "var(--foreground)" }}>{selectedSitrep.confidence}%</span></div>
            <div><span style={labelStyle}>Timestamp</span><span style={{ fontSize: 14, fontWeight: 700, color: "var(--foreground)" }}>{selectedSitrep.timestamp}</span></div>
            <div><span style={labelStyle}>Location</span><span style={{ fontSize: 14, fontWeight: 500, color: "var(--foreground)" }}>{selectedSitrep.location || "—"}</span></div>
          </div>
        </div>

        {/* Linked Threat */}
        {selectedSitrep.linked_threat_id && linkedThreat && (
          <div style={{ ...cardStyle, cursor: "default" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{ width: 28, height: 28, borderRadius: "var(--radius, 4px)", backgroundColor: "var(--badge-error-bg, #fef3f2)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Shield style={{ width: 14, height: 14, color: "var(--badge-error-text, #b42318)" }} />
              </div>
              <span style={{ fontSize: 14, fontWeight: 600, color: "var(--foreground)" }}>Linked Threat</span>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              <div><span style={labelStyle}>Threat ID</span><span style={{ fontSize: 14, fontWeight: 700, color: "var(--badge-error-text, #b42318)" }}>{selectedSitrep.linked_threat_id}</span></div>
              <div><span style={labelStyle}>Classification</span><span style={{ fontSize: 14, fontWeight: 700, color: "var(--foreground)" }}>{linkedThreat.classification}</span></div>
              <div><span style={labelStyle}>Confidence</span><span style={{ fontSize: 14, fontWeight: 700, color: "var(--foreground)" }}>{Math.round(linkedThreat.confidence_score * 100)}%</span></div>
              <div><span style={labelStyle}>Lifecycle</span><span style={{ fontSize: 12, fontWeight: 600, padding: "4px 8px", borderRadius: "var(--radius, 4px)", backgroundColor: "var(--badge-error-bg, #fef3f2)", color: "var(--badge-error-text, #b42318)", border: "1px solid var(--badge-error-border, #fecdca)", display: "inline-block" }}>{linkedThreat.lifecycle_state}</span></div>
            </div>
          </div>
        )}

        {!selectedSitrep.linked_threat_id && (
          <div style={{ ...cardStyle, cursor: "default", textAlign: "center", color: "var(--muted-foreground)", fontSize: 14, padding: 24 }}>
            No threat linked to this report yet.
          </div>
        )}

        {/* Actions */}
        <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
          <button onClick={() => navigate("/field/map")} style={{ flex: 1, height: 40, border: "1px solid var(--border)", borderRadius: "var(--radius, 4px)", backgroundColor: "var(--card)", color: "var(--foreground)", fontSize: 14, fontWeight: 600, fontFamily: FG, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
            <MapPin style={{ width: 14, height: 14 }} /> View on Map
          </button>
          {selectedSitrep.linked_threat_id && (
            <button onClick={() => {
              const linkedMission = missions.find((m) => m.linked_threat_id === selectedSitrep.linked_threat_id);
              if (linkedMission) navigate(`/field/missions/${linkedMission.id}`);
            }}
            style={{ flex: 1, height: 40, border: "none", borderRadius: "var(--radius, 4px)", backgroundColor: "var(--foreground)", color: "var(--background)", fontSize: 14, fontWeight: 600, fontFamily: FG, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
              <Target style={{ width: 14, height: 14 }} /> Open Mission
            </button>
          )}
        </div>
      </div>
    );
  }

  /* ============================================================ */
  /*  AAR DETAIL                                                    */
  /* ============================================================ */
  if (view === "detail" && selectedAAR) {
    const linkedMission = missions.find((m) => m.id === selectedAAR.mission_id);
    return (
      <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 12, fontFamily: FG }}>
        <button onClick={() => { setView("list"); setSelectedAAR(null); }}
          style={{ display: "flex", alignItems: "center", gap: 8, background: "none", border: "none", color: "var(--primary)", fontSize: 14, fontWeight: 600, fontFamily: FG, cursor: "pointer", padding: 0 }}>
          <ArrowLeft style={{ width: 14, height: 14 }} /> Back to Reports
        </button>

        <div style={cardStyle}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: 16, fontWeight: 700, color: "var(--foreground)" }}>{selectedAAR.aar_id}</span>
            {(() => { const oc = outcomeColor(selectedAAR.outcome); return <span style={{ fontSize: 12, fontWeight: 600, padding: "4px 8px", borderRadius: "var(--radius, 4px)", color: oc.color, backgroundColor: oc.bg, border: `1px solid ${oc.border}` }}>{selectedAAR.outcome.toUpperCase()}</span>; })()}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            <div><span style={labelStyle}>Mission</span><span style={{ fontSize: 14, fontWeight: 700, color: "var(--foreground)" }}>{selectedAAR.mission_id}</span></div>
            <div><span style={labelStyle}>Task</span><span style={{ fontSize: 14, fontWeight: 500, color: "var(--foreground)" }}>{selectedAAR.task_id}</span></div>
            <div><span style={labelStyle}>Duration</span><span style={{ fontSize: 14, fontWeight: 500, color: "var(--foreground)" }}>{selectedAAR.engagement_duration_s}s</span></div>
            <div><span style={labelStyle}>Score</span><span style={{ fontSize: 14, fontWeight: 700, color: "var(--foreground)" }}>{(selectedAAR.neutralisation_score * 100).toFixed(0)}%</span></div>
            <div style={{ gridColumn: "1 / -1" }}><span style={labelStyle}>Completed</span><span style={{ fontSize: 14, fontWeight: 500, color: "var(--foreground)" }}>{new Date(selectedAAR.completion_date).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}</span></div>
          </div>
        </div>

        {/* Operator remarks */}
        <div style={{ ...cardStyle, cursor: "default" }}>
          <span style={{ fontSize: 14, fontWeight: 600, color: "var(--foreground)" }}>Operator Report</span>
          <p style={{ fontSize: 14, color: "var(--muted-foreground)", margin: 0, lineHeight: 1.5 }}>
            Effective engagement. Standard operating procedures followed. Threat neutralised within operational parameters.
          </p>
        </div>

        {/* Link to mission */}
        {linkedMission && (
          <button onClick={() => navigate(`/field/missions/${linkedMission.id}`)}
            style={{ height: 40, border: "none", borderRadius: "var(--radius, 4px)", backgroundColor: "var(--foreground)", color: "var(--background)", fontSize: 14, fontWeight: 600, fontFamily: FG, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
            <Target style={{ width: 14, height: 14 }} /> Open Mission Detail
          </button>
        )}
      </div>
    );
  }

  /* ============================================================ */
  /*  CREATE SITUATION REPORT (multi-step)                          */
  /* ============================================================ */
  if (view === "create") {
    return (
      <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 16, fontFamily: FG }}>
        <button onClick={() => { setView("list"); resetCreate(); }}
          style={{ display: "flex", alignItems: "center", gap: 8, background: "none", border: "none", color: "var(--primary)", fontSize: 14, fontWeight: 600, fontFamily: FG, cursor: "pointer", padding: 0 }}>
          <ArrowLeft style={{ width: 14, height: 14 }} /> Cancel
        </button>

        {/* Step indicator */}
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {[1, 2, 3, 4].map((s) => (
            <React.Fragment key={s}>
              <div style={{ width: 24, height: 24, borderRadius: "var(--radius, 4px)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 600, fontFamily: FG,
                backgroundColor: s < createStep ? "var(--badge-success-bg, #ecfdf3)" : s === createStep ? "var(--foreground)" : "var(--badge-gray-bg, #f9fafb)",
                color: s < createStep ? "var(--badge-success-text, #067647)" : s === createStep ? "var(--background)" : "var(--muted-foreground)",
                border: `1px solid ${s < createStep ? "var(--badge-success-border, #abefc6)" : s === createStep ? "var(--foreground)" : "var(--badge-gray-border, #eaecf0)"}`,
              }}>
                {s < createStep ? "\u2713" : s}
              </div>
              {s < 4 && <div style={{ flex: 1, height: 2, backgroundColor: s < createStep ? "var(--badge-success-border, #abefc6)" : "var(--border)" }} />}
            </React.Fragment>
          ))}
        </div>

        <div style={{ fontSize: 14, fontWeight: 700, color: "var(--foreground)" }}>
          {createStep === 1 && "Step 1: Location & Metadata"}
          {createStep === 2 && "Step 2: Threat Details"}
          {createStep === 3 && "Step 3: Evidence & Notes"}
          {createStep === 4 && "Step 4: Review & Submit"}
        </div>

        {/* Step 1: Location */}
        {createStep === 1 && (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div><label style={labelStyle}>Location (auto-GPS)</label><div style={{ ...inputStyle, backgroundColor: "var(--secondary)", color: "var(--muted-foreground)" }}>Grid 183.64, 179.28</div></div>
            <div><label style={labelStyle}>Timestamp</label><div style={{ ...inputStyle, backgroundColor: "var(--secondary)", color: "var(--muted-foreground)" }}>{new Date().toISOString().slice(11, 19)} Z</div></div>
            <div><label style={labelStyle}>Operator</label><div style={{ ...inputStyle, backgroundColor: "var(--secondary)", color: "var(--muted-foreground)" }}>Opr. Vikram Nair</div></div>
          </div>
        )}

        {/* Step 2: Threat Details */}
        {createStep === 2 && (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div><label style={labelStyle}>Observation Type</label><div style={{ display: "flex", gap: 8 }}>
              {OBS_TYPES.map((t) => (<button key={t} onClick={() => setObsType(t)} style={{ flex: 1, padding: "8px 0", border: obsType === t ? "1px solid var(--primary, #6172F3)" : "1px solid var(--border)", borderRadius: "var(--radius, 4px)", backgroundColor: obsType === t ? "var(--badge-indigo-bg, #eef2ff)" : "var(--background)", color: obsType === t ? "var(--badge-indigo-text, #3730a3)" : "var(--muted-foreground)", fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: FG }}>{t}</button>))}
            </div></div>
            <div><label style={labelStyle}>Classification Estimate</label><div style={{ display: "flex", gap: 8 }}>
              {["Unknown", "Hostile", "Friendly", "Neutral"].map((c) => (<button key={c} onClick={() => setClassification(c)} style={{ flex: 1, padding: "8px 0", border: classification === c ? "1px solid var(--primary, #6172F3)" : "1px solid var(--border)", borderRadius: "var(--radius, 4px)", backgroundColor: classification === c ? "var(--badge-indigo-bg, #eef2ff)" : "var(--background)", color: classification === c ? "var(--badge-indigo-text, #3730a3)" : "var(--muted-foreground)", fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: FG }}>{c}</button>))}
            </div></div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
              <div><label style={labelStyle}>Altitude (m)</label><input type="number" value={altitude} onChange={(e) => setAltitude(e.target.value)} placeholder="AGL" style={inputStyle} /></div>
              <div><label style={labelStyle}>Heading (deg)</label><input type="number" value={bearing} onChange={(e) => setBearing(e.target.value)} placeholder="0-360" style={inputStyle} /></div>
              <div><label style={labelStyle}>Speed (km/h)</label><input type="number" value={speed} onChange={(e) => setSpeed(e.target.value)} placeholder="Est." style={inputStyle} /></div>
            </div>
          </div>
        )}

        {/* Step 3: Evidence */}
        {createStep === 3 && (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div><label style={labelStyle}>Description</label><textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Describe observation..." rows={4} style={{ ...inputStyle, resize: "vertical" }} /></div>
            <div><label style={labelStyle}>Confidence: {confidence}%</label><input type="range" min={0} max={100} value={confidence} onChange={(e) => setConfidence(Number(e.target.value))} style={{ width: "100%", accentColor: "var(--primary)" }} /></div>
            <div>
              <label style={labelStyle}>Attach Evidence</label>
              <div style={{ display: "flex", gap: 8 }}>
                <button style={{ flex: 1, height: 44, border: "1px dashed var(--border)", borderRadius: "var(--radius, 4px)", backgroundColor: "var(--background)", color: "var(--muted-foreground)", fontSize: 12, fontWeight: 500, fontFamily: FG, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
                  <Camera style={{ width: 14, height: 14 }} /> Photo
                </button>
                <button style={{ flex: 1, height: 44, border: "1px dashed var(--border)", borderRadius: "var(--radius, 4px)", backgroundColor: "var(--background)", color: "var(--muted-foreground)", fontSize: 12, fontWeight: 500, fontFamily: FG, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
                  <FileText style={{ width: 14, height: 14 }} /> File
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Review */}
        {createStep === 4 && (
          <div style={{ ...cardStyle, cursor: "default" }}>
            <span style={{ fontSize: 14, fontWeight: 600, color: "var(--foreground)" }}>Review Situation Report</span>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              <div><span style={labelStyle}>Type</span><div style={{ fontSize: 14, fontWeight: 600, color: "var(--foreground)" }}>{obsType}</div></div>
              <div><span style={labelStyle}>Classification</span><div style={{ fontSize: 14, fontWeight: 600, color: "var(--foreground)" }}>{classification}</div></div>
              <div><span style={labelStyle}>Confidence</span><div style={{ fontSize: 14, fontWeight: 700, color: "var(--foreground)" }}>{confidence}%</div></div>
              <div><span style={labelStyle}>Location</span><div style={{ fontSize: 14, fontWeight: 500, color: "var(--foreground)" }}>Grid 183.64</div></div>
              {bearing && <div><span style={labelStyle}>Heading</span><div style={{ fontSize: 14, fontWeight: 500, color: "var(--foreground)" }}>{bearing}deg</div></div>}
              {altitude && <div><span style={labelStyle}>Altitude</span><div style={{ fontSize: 14, fontWeight: 500, color: "var(--foreground)" }}>{altitude}m AGL</div></div>}
            </div>
            {description && <p style={{ fontSize: 14, color: "var(--muted-foreground)", margin: 0, lineHeight: 1.5 }}>{description}</p>}
            <div style={{ fontSize: 12, color: "var(--badge-warning-text, #b54708)", fontWeight: 600, marginTop: 4 }}>
              This will create an Intel Object with status "Awaiting Correlation".
            </div>
          </div>
        )}

        {/* Navigation buttons */}
        <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
          {createStep > 1 && (
            <button onClick={() => setCreateStep((s) => s - 1)} style={{ flex: 1, height: 44, border: "1px solid var(--border)", borderRadius: "var(--radius, 4px)", backgroundColor: "var(--card)", color: "var(--foreground)", fontSize: 14, fontWeight: 600, fontFamily: FG, cursor: "pointer" }}>Back</button>
          )}
          {createStep < 4 ? (
            <button onClick={() => setCreateStep((s) => s + 1)} style={{ flex: 2, height: 44, border: "none", borderRadius: "var(--radius, 4px)", backgroundColor: "var(--foreground)", color: "var(--background)", fontSize: 14, fontWeight: 600, fontFamily: FG, cursor: "pointer" }}>Next</button>
          ) : (
            <button onClick={handleSubmitReport} style={{ flex: 2, height: 44, border: "none", borderRadius: "var(--radius, 4px)", backgroundColor: "var(--foreground)", color: "var(--background)", fontSize: 14, fontWeight: 600, fontFamily: FG, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
              <Send style={{ width: 14, height: 14 }} /> Submit Report
            </button>
          )}
        </div>
      </div>
    );
  }

  /* ============================================================ */
  /*  LIST VIEW (default)                                           */
  /* ============================================================ */
  return (
    <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 16, fontFamily: FG, position: "relative", minHeight: "100%" }}>
      {/* Header */}
      <div>
        <div style={{ fontSize: 20, fontWeight: 700, color: "var(--foreground)" }}>Reports</div>
        <div style={{ fontSize: 12, color: "var(--muted-foreground)", marginTop: 4 }}>
          {sitreps.length} situation reports &middot; {aarList.length} after action reviews
        </div>
      </div>

      <SegmentedControl />

      {/* SITUATION REPORTS LIST */}
      {tab === "sitreps" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {sitreps.map((sr) => (
            <div key={sr.id} onClick={() => { setSelectedSitrep(sr); setView("detail"); }} style={cardStyle}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ fontSize: 12, fontWeight: 600, padding: "4px 8px", borderRadius: "var(--radius, 4px)", backgroundColor: "var(--badge-indigo-bg, #eef2ff)", color: "var(--badge-indigo-text, #3730a3)", border: "1px solid var(--badge-indigo-border, #c7d2fe)" }}>{sr.intel_id}</span>
                    <span style={{ fontSize: 14, fontWeight: 700, color: "var(--foreground)" }}>{sr.id}</span>
                  </div>
                  <div style={{ fontSize: 12, color: "var(--muted-foreground)", marginTop: 4 }}>{sr.type} &middot; {sr.location || "—"} &middot; {sr.confidence}%</div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ fontSize: 12, fontWeight: 600, padding: "4px 8px", borderRadius: "var(--radius, 4px)", ...getCorrelationBadgeStyle(sr.correlation_status) }}>
                    {getCorrelationLabel(sr.correlation_status)}
                  </span>
                  <ChevronRight style={{ width: 12, height: 12, color: "var(--muted-foreground)" }} />
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                <Clock style={{ width: 10, height: 10, color: "var(--muted-foreground)" }} />
                <span style={{ fontSize: 12, color: "var(--muted-foreground)" }}>{sr.timestamp}</span>
                {sr.linked_threat_id && (
                  <>
                    <Link2 style={{ width: 10, height: 10, color: "var(--badge-success-text, #067647)", marginLeft: 8 }} />
                    <span style={{ fontSize: 12, color: "var(--badge-success-text, #067647)", fontWeight: 600 }}>{sr.linked_threat_id}</span>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* AAR LIST */}
      {tab === "aar" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {aarList.map((aar) => {
            const oc = outcomeColor(aar.outcome);
            const linkedMission = missions.find((m) => m.id === aar.mission_id);
            return (
              <div key={aar.aar_id} onClick={() => { setSelectedAAR(aar); setView("detail"); }} style={cardStyle}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: "var(--foreground)" }}>{aar.aar_id}</div>
                    <div style={{ fontSize: 12, color: "var(--muted-foreground)", marginTop: 4 }}>{linkedMission?.name || aar.mission_id} &middot; {aar.task_id}</div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ fontSize: 12, fontWeight: 600, padding: "4px 8px", borderRadius: "var(--radius, 4px)", color: oc.color, backgroundColor: oc.bg, border: `1px solid ${oc.border}` }}>{aar.outcome.toUpperCase()}</span>
                    <ChevronRight style={{ width: 12, height: 12, color: "var(--muted-foreground)" }} />
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                  <Clock style={{ width: 10, height: 10, color: "var(--muted-foreground)" }} />
                  <span style={{ fontSize: 12, color: "var(--muted-foreground)" }}>{new Date(aar.completion_date).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}</span>
                  <span style={{ fontSize: 12, color: "var(--muted-foreground)", marginLeft: 8 }}>Score: {(aar.neutralisation_score * 100).toFixed(0)}%</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* FAB — only on Situation Reports tab, list view */}
      {tab === "sitreps" && view === "list" && (
        <button
          onClick={() => setView("create")}
          style={{
            position: "fixed", bottom: 80, right: 20, width: 48, height: 48,
            borderRadius: "var(--radius, 4px)", border: "none",
            backgroundColor: "var(--foreground)", color: "var(--background)",
            cursor: "pointer", boxShadow: "0 4px 12px rgba(16,24,40,0.15)",
            display: "flex", alignItems: "center", justifyContent: "center",
            zIndex: 50,
          }}
        >
          <Plus style={{ width: 20, height: 20 }} />
        </button>
      )}
    </div>
  );
}

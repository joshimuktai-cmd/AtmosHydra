import React, { useState, useEffect } from "react";
import {
  Camera,
  Send,
  CheckCircle,
  Clock,
  Link2,
  ArrowLeft,
  Shield,
} from "lucide-react";
import { threats, type CorrelationStatus } from "../../data/mock-data";

interface SitrepEntry {
  id: string;
  type: string;
  confidence: number;
  description: string;
  timestamp: string;
  status: "Submitted" | "Acknowledged";
  intel_id: string;
  correlation_status: CorrelationStatus;
  linked_threat_id: string | null;
}

const initialSitreps: SitrepEntry[] = [
  {
    id: "SR-041",
    type: "RF",
    confidence: 85,
    description: "Strong 2.4 GHz signal detected bearing 210, intermittent pattern consistent with FPV control link.",
    timestamp: "08:14 Z",
    status: "Acknowledged",
    intel_id: "INT_041",
    correlation_status: "ATTACHED_TO_THREAT",
    linked_threat_id: "T_2319",
  },
  {
    id: "SR-040",
    type: "Visual",
    confidence: 70,
    description: "Small fixed-wing UAV observed heading NNW at approx 100m AGL near grid 183.60.",
    timestamp: "07:52 Z",
    status: "Acknowledged",
    intel_id: "INT_040",
    correlation_status: "ATTACHED_TO_THREAT",
    linked_threat_id: "T_2320",
  },
  {
    id: "SR-039",
    type: "Acoustic",
    confidence: 45,
    description: "Buzzing sound heard from eastern perimeter, unable to confirm visual. Duration ~30s.",
    timestamp: "07:30 Z",
    status: "Submitted",
    intel_id: "INT_039",
    correlation_status: "REJECTED_LOW_CONFIDENCE",
    linked_threat_id: null,
  },
];

const OBS_TYPES = ["Visual", "Acoustic", "RF", "Other"];

let nextNewId = 1;

function getCorrelationBadgeStyle(status: CorrelationStatus): React.CSSProperties {
  switch (status) {
    case "AWAITING_CORRELATION":
      return {
        backgroundColor: "hsla(38, 92%, 50%, 0.12)",
        color: "var(--chart-amber, hsl(38, 92%, 50%))",
        border: "1px solid hsla(38, 92%, 50%, 0.25)",
      };
    case "ATTACHED_TO_THREAT":
      return {
        backgroundColor: "hsla(142, 71%, 45%, 0.12)",
        color: "var(--chart-green, hsl(142, 71%, 45%))",
        border: "1px solid hsla(142, 71%, 45%, 0.25)",
      };
    case "REJECTED_LOW_CONFIDENCE":
      return {
        backgroundColor: "hsla(0, 0%, 55%, 0.12)",
        color: "var(--muted-foreground)",
        border: "1px solid hsla(0, 0%, 55%, 0.25)",
      };
  }
}

function getCorrelationLabel(status: CorrelationStatus): string {
  switch (status) {
    case "AWAITING_CORRELATION":
      return "AWAITING";
    case "ATTACHED_TO_THREAT":
      return "LINKED";
    case "REJECTED_LOW_CONFIDENCE":
      return "REJECTED";
  }
}

export function FieldSitrepPage() {
  const [obsType, setObsType] = useState("Visual");
  const [confidence, setConfidence] = useState(50);
  const [description, setDescription] = useState("");
  const [bearing, setBearing] = useState("");
  const [altitude, setAltitude] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [sitreps, setSitreps] = useState<SitrepEntry[]>(initialSitreps);
  const [selectedSitrep, setSelectedSitrep] = useState<SitrepEntry | null>(null);

  // Simulate correlation after delay for AWAITING entries
  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];
    sitreps.forEach((sr) => {
      if (sr.correlation_status === "AWAITING_CORRELATION") {
        const timer = setTimeout(() => {
          setSitreps((prev) =>
            prev.map((s) =>
              s.id === sr.id
                ? {
                    ...s,
                    correlation_status: "ATTACHED_TO_THREAT" as CorrelationStatus,
                    linked_threat_id: "T_2319",
                    status: "Acknowledged" as const,
                  }
                : s
            )
          );
        }, 6000);
        timers.push(timer);
      }
    });
    return () => timers.forEach(clearTimeout);
  }, [sitreps.map((s) => s.id + s.correlation_status).join(",")]);

  const handleSubmit = () => {
    const newIntelId = `INT_NEW_${String(nextNewId).padStart(3, "0")}`;
    nextNewId++;
    const newSitrep: SitrepEntry = {
      id: `SR-${42 + sitreps.length - 2}`,
      type: obsType,
      confidence,
      description: description || "Field observation submitted.",
      timestamp: new Date().toISOString().slice(11, 16).replace(":", "") + " Z",
      status: "Submitted",
      intel_id: newIntelId,
      correlation_status: "AWAITING_CORRELATION",
      linked_threat_id: null,
    };

    setSitreps((prev) => [newSitrep, ...prev]);
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setDescription("");
      setBearing("");
      setAltitude("");
      setConfidence(50);
    }, 2000);
  };

  const linkedThreat = selectedSitrep?.linked_threat_id
    ? threats.find((t) => t.threat_id === selectedSitrep.linked_threat_id)
    : null;

  const inputStyle: React.CSSProperties = {
    width: "100%",
    padding: "12px 12px",
    backgroundColor: "var(--background)",
    border: "1px solid var(--border)",
    borderRadius: "var(--radius)",
    color: "var(--foreground)",
    fontSize: "var(--text-sm)",
    fontFamily: "'Figtree', sans-serif",
    outline: "none",
  };

  const labelStyle: React.CSSProperties = {
    fontSize: 12,
    fontWeight: 600,
    color: "var(--muted-foreground)",
    textTransform: "uppercase",
    letterSpacing: "0.04em",
    fontFamily: "'Figtree', sans-serif",
    marginBottom: 4,
    display: "block",
  };

  // =================== DETAIL VIEW ===================
  if (selectedSitrep) {
    return (
      <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 12, fontFamily: "'Figtree', sans-serif" }}>
        <button
          onClick={() => setSelectedSitrep(null)}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            background: "none",
            border: "none",
            color: "var(--primary)",
            fontSize: "var(--text-sm)",
            fontWeight: 600,
            fontFamily: "'Figtree', sans-serif",
            cursor: "pointer",
            padding: 0,
          }}
        >
          <ArrowLeft style={{ width: 14, height: 14 }} />
          Back to SITREPs
        </button>

        {/* Header */}
        <div
          style={{
            backgroundColor: "var(--card)",
            border: "1px solid var(--border)",
            borderRadius: "var(--radius-card)",
            padding: 16,
            display: "flex",
            flexDirection: "column",
            gap: 12,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: 16, fontWeight: 700, color: "var(--foreground)" }}>
              {selectedSitrep.id}
            </span>
            <span
              style={{
                fontSize: 12,
                fontWeight: 700,
                padding: "4px 8px",
                borderRadius: 99,
                ...getCorrelationBadgeStyle(selectedSitrep.correlation_status),
              }}
            >
              {getCorrelationLabel(selectedSitrep.correlation_status)}
            </span>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <span
              style={{
                fontSize: 12,
                fontWeight: 600,
                padding: "4px 8px",
                borderRadius: 99,
                backgroundColor: "var(--badge-indigo-bg, hsla(221, 83%, 53%, 0.1))",
                color: "var(--primary)",
              }}
            >
              {selectedSitrep.intel_id}
            </span>
            <span
              style={{
                fontSize: 12,
                fontWeight: 600,
                padding: "4px 8px",
                borderRadius: 99,
                backgroundColor: "hsla(221, 83%, 53%, 0.1)",
                color: "var(--primary)",
              }}
            >
              {selectedSitrep.type}
            </span>
          </div>

          <p style={{ fontSize: 12, color: "var(--muted-foreground)", margin: 0, lineHeight: 1.5 }}>
            {selectedSitrep.description}
          </p>

          {/* Metadata rows */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 4 }}>
            <div>
              <span style={labelStyle}>Confidence</span>
              <span style={{ fontSize: "var(--text-sm)", fontWeight: 700, color: "var(--foreground)" }}>
                {selectedSitrep.confidence}%
              </span>
            </div>
            <div>
              <span style={labelStyle}>Timestamp</span>
              <span style={{ fontSize: "var(--text-sm)", fontWeight: 700, color: "var(--foreground)" }}>
                {selectedSitrep.timestamp}
              </span>
            </div>
          </div>
        </div>

        {/* Linked Threat Detail */}
        {selectedSitrep.linked_threat_id && (
          <div
            style={{
              backgroundColor: "var(--card)",
              border: "1px solid var(--border)",
              borderRadius: "var(--radius-card)",
              padding: 16,
              display: "flex",
              flexDirection: "column",
              gap: 12,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Shield style={{ width: 14, height: 14, color: "hsl(0, 72%, 51%)" }} />
              <span style={{ fontSize: 12, fontWeight: 700, color: "var(--foreground)", textTransform: "uppercase", letterSpacing: "0.04em" }}>
                Linked Threat
              </span>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              <div>
                <span style={labelStyle}>Threat ID</span>
                <span style={{ fontSize: "var(--text-sm)", fontWeight: 700, color: "hsl(0, 72%, 51%)" }}>
                  {selectedSitrep.linked_threat_id}
                </span>
              </div>
              <div>
                <span style={labelStyle}>Classification</span>
                <span style={{ fontSize: "var(--text-sm)", fontWeight: 700, color: "var(--foreground)" }}>
                  {linkedThreat?.classification ?? "—"}
                </span>
              </div>
              <div>
                <span style={labelStyle}>Confidence Score</span>
                <span style={{ fontSize: "var(--text-sm)", fontWeight: 700, color: "var(--foreground)" }}>
                  {linkedThreat ? `${(linkedThreat.confidence_score * 100).toFixed(0)}%` : "—"}
                </span>
              </div>
              <div>
                <span style={labelStyle}>Severity Score</span>
                <span style={{ fontSize: "var(--text-sm)", fontWeight: 700, color: "var(--foreground)" }}>
                  {linkedThreat?.severity_score ?? "—"}
                </span>
              </div>
              <div style={{ gridColumn: "1 / -1" }}>
                <span style={labelStyle}>Lifecycle State</span>
                <span
                  style={{
                    fontSize: 12,
                    fontWeight: 700,
                    padding: "4px 8px",
                    borderRadius: 99,
                    backgroundColor: "hsla(0, 72%, 51%, 0.1)",
                    color: "hsl(0, 72%, 51%)",
                    display: "inline-block",
                  }}
                >
                  {linkedThreat?.lifecycle_state ?? "—"}
                </span>
              </div>
            </div>
          </div>
        )}

        {!selectedSitrep.linked_threat_id && (
          <div
            style={{
              backgroundColor: "var(--card)",
              border: "1px solid var(--border)",
              borderRadius: "var(--radius-card)",
              padding: 16,
              textAlign: "center",
              color: "var(--muted-foreground)",
              fontSize: 12,
            }}
          >
            No threat linked to this report yet.
          </div>
        )}
      </div>
    );
  }

  // =================== LIST VIEW ===================
  return (
    <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 16, fontFamily: "'Figtree', sans-serif" }}>
      {/* Form Card */}
      <div
        style={{
          backgroundColor: "var(--card)",
          border: "1px solid var(--border)",
          borderRadius: "var(--radius-card)",
          padding: 16,
          display: "flex",
          flexDirection: "column",
          gap: 16,
        }}
      >
        <span style={{ fontSize: 12, fontWeight: 700, color: "var(--foreground)", textTransform: "uppercase", letterSpacing: "0.04em" }}>
          New SITREP
        </span>

        {/* Observation Type */}
        <div>
          <label style={labelStyle}>Observation Type</label>
          <div style={{ display: "flex", gap: 8 }}>
            {OBS_TYPES.map((t) => (
              <button
                key={t}
                onClick={() => setObsType(t)}
                style={{
                  flex: 1,
                  padding: "8px 0",
                  border: obsType === t ? "1px solid var(--primary)" : "1px solid var(--border)",
                  borderRadius: "var(--radius)",
                  backgroundColor: obsType === t ? "hsla(221, 83%, 53%, 0.1)" : "var(--background)",
                  color: obsType === t ? "var(--primary)" : "var(--muted-foreground)",
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: "pointer",
                  fontFamily: "'Figtree', sans-serif",
                }}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Confidence Slider */}
        <div>
          <label style={labelStyle}>Confidence: {confidence}%</label>
          <input
            type="range"
            min={0}
            max={100}
            value={confidence}
            onChange={(e) => setConfidence(Number(e.target.value))}
            style={{ width: "100%", accentColor: "var(--primary)" }}
          />
        </div>

        {/* Location (auto-filled) */}
        <div>
          <label style={labelStyle}>Location (auto)</label>
          <div
            style={{
              ...inputStyle,
              backgroundColor: "var(--secondary)",
              color: "var(--muted-foreground)",
            }}
          >
            Grid 183.64, 179.28
          </div>
        </div>

        {/* Description */}
        <div>
          <label style={labelStyle}>Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe observation..."
            rows={3}
            style={{
              ...inputStyle,
              resize: "vertical",
            }}
          />
        </div>

        {/* Bearing + Altitude row */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div>
            <label style={labelStyle}>Bearing (deg)</label>
            <input
              type="number"
              value={bearing}
              onChange={(e) => setBearing(e.target.value)}
              placeholder="0-360"
              style={inputStyle}
            />
          </div>
          <div>
            <label style={labelStyle}>Altitude Est. (m)</label>
            <input
              type="number"
              value={altitude}
              onChange={(e) => setAltitude(e.target.value)}
              placeholder="m AGL"
              style={inputStyle}
            />
          </div>
        </div>

        {/* Timestamp (auto) */}
        <div>
          <label style={labelStyle}>Timestamp (auto)</label>
          <div
            style={{
              ...inputStyle,
              backgroundColor: "var(--secondary)",
              color: "var(--muted-foreground)",
            }}
          >
            {new Date().toISOString().slice(0, 19).replace("T", " ")} Z
          </div>
        </div>

        {/* Media upload placeholder */}
        <button
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            padding: "12px 0",
            border: "1px dashed var(--border)",
            borderRadius: "var(--radius)",
            backgroundColor: "transparent",
            color: "var(--muted-foreground)",
            fontSize: "var(--text-sm)",
            fontFamily: "'Figtree', sans-serif",
            cursor: "pointer",
          }}
        >
          <Camera style={{ width: 16, height: 16 }} />
          Attach Photo/Video
        </button>

        {/* Submit */}
        <button
          onClick={handleSubmit}
          disabled={submitted}
          style={{
            width: "100%",
            padding: "16px 0",
            border: "none",
            borderRadius: "var(--radius-card)",
            backgroundColor: submitted ? "hsl(142, 71%, 45%)" : "var(--primary)",
            color: "#fff",
            fontSize: "var(--text-sm)",
            fontWeight: 700,
            fontFamily: "'Figtree', sans-serif",
            cursor: submitted ? "default" : "pointer",
            letterSpacing: "0.02em",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
          }}
        >
          {submitted ? (
            <>
              <CheckCircle style={{ width: 16, height: 16 }} />
              SITREP Submitted
            </>
          ) : (
            <>
              <Send style={{ width: 16, height: 16 }} />
              Submit SITREP
            </>
          )}
        </button>
      </div>

      {/* Recent SITREPs */}
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <span style={{ fontSize: 12, fontWeight: 700, color: "var(--foreground)", textTransform: "uppercase", letterSpacing: "0.04em" }}>
          Recent SITREPs
        </span>
        {sitreps.map((sr) => (
          <div
            key={sr.id}
            onClick={() => setSelectedSitrep(sr)}
            style={{
              backgroundColor: "var(--card)",
              border: "1px solid var(--border)",
              borderRadius: "var(--radius-card)",
              padding: 12,
              display: "flex",
              flexDirection: "column",
              gap: 8,
              cursor: "pointer",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                <span style={{ fontSize: "var(--text-sm)", fontWeight: 700, color: "var(--foreground)" }}>
                  {sr.id}
                </span>
                {/* Intel ID badge */}
                <span
                  style={{
                    fontSize: 12,
                    fontWeight: 600,
                    padding: "0px 8px",
                    borderRadius: 99,
                    backgroundColor: "var(--badge-indigo-bg, hsla(221, 83%, 53%, 0.1))",
                    color: "var(--primary)",
                  }}
                >
                  {sr.intel_id}
                </span>
                {/* Obs type badge */}
                <span
                  style={{
                    fontSize: 12,
                    fontWeight: 600,
                    padding: "0px 8px",
                    borderRadius: 99,
                    backgroundColor: "hsla(221, 83%, 53%, 0.1)",
                    color: "var(--primary)",
                  }}
                >
                  {sr.type}
                </span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                {sr.status === "Acknowledged" ? (
                  <CheckCircle style={{ width: 12, height: 12, color: "hsl(142, 71%, 45%)" }} />
                ) : (
                  <Clock style={{ width: 12, height: 12, color: "var(--muted-foreground)" }} />
                )}
                <span style={{ fontSize: 12, color: "var(--muted-foreground)", fontFamily: "'Figtree', sans-serif" }}>
                  {sr.timestamp}
                </span>
              </div>
            </div>

            {/* Correlation status row */}
            <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
              <span
                style={{
                  fontSize: 12,
                  fontWeight: 700,
                  padding: "4px 8px",
                  borderRadius: 99,
                  ...getCorrelationBadgeStyle(sr.correlation_status),
                }}
              >
                {getCorrelationLabel(sr.correlation_status)}
              </span>
              {sr.linked_threat_id && (
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 4,
                    fontSize: 12,
                    fontWeight: 600,
                    padding: "4px 8px",
                    borderRadius: 99,
                    backgroundColor: "hsla(0, 72%, 51%, 0.1)",
                    color: "hsl(0, 72%, 51%)",
                  }}
                >
                  <Link2 style={{ width: 9, height: 9 }} />
                  {sr.linked_threat_id}
                </span>
              )}
            </div>

            <p style={{ fontSize: 12, color: "var(--muted-foreground)", margin: 0, lineHeight: 1.4, fontFamily: "'Figtree', sans-serif" }}>
              {sr.description}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

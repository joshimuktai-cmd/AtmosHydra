import React, { useState } from "react";
import {
  Star,
  Send,
  CheckCircle,
  ClipboardList,
} from "lucide-react";
import { VoiceNoteRecorder, type VoiceNote } from "./VoiceNoteRecorder";

export function FieldAARPage() {
  const [hasCompletedTask] = useState(true); // toggle to false for empty state
  const [notes, setNotes] = useState("");
  const [rating, setRating] = useState(0);
  const [equipmentIssues, setEquipmentIssues] = useState("");
  const [recommendations, setRecommendations] = useState("");
  const [voiceNotes, setVoiceNotes] = useState<VoiceNote[]>([]);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = () => {
    setSubmitted(true);
  };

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
    resize: "vertical",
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

  if (!hasCompletedTask) {
    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          height: "100%",
          padding: 32,
          textAlign: "center",
          fontFamily: "'Figtree', sans-serif",
          gap: 12,
        }}
      >
        <ClipboardList style={{ width: 40, height: 40, color: "var(--muted-foreground)", opacity: 0.5 }} />
        <span style={{ fontSize: "var(--text-sm)", fontWeight: 600, color: "var(--foreground)" }}>
          No Completed Tasks
        </span>
        <span style={{ fontSize: 12, color: "var(--muted-foreground)", maxWidth: 240 }}>
          Complete a task assignment to begin your After Action Report.
        </span>
      </div>
    );
  }

  if (submitted) {
    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          height: "100%",
          padding: 32,
          textAlign: "center",
          fontFamily: "'Figtree', sans-serif",
          gap: 12,
        }}
      >
        <CheckCircle style={{ width: 40, height: 40, color: "hsl(142, 71%, 45%)" }} />
        <span style={{ fontSize: "var(--text-sm)", fontWeight: 600, color: "var(--foreground)" }}>
          AAR Submitted
        </span>
        <span style={{ fontSize: 12, color: "var(--muted-foreground)", maxWidth: 240 }}>
          Your After Action Report for Mission Sindoor has been submitted to Command.
        </span>
      </div>
    );
  }

  return (
    <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 16, fontFamily: "'Figtree', sans-serif" }}>
      {/* Engagement Summary (pre-filled) */}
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
        <span style={{ fontSize: 12, fontWeight: 700, color: "var(--foreground)", textTransform: "uppercase", letterSpacing: "0.04em" }}>
          Engagement Summary
        </span>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          {[
            { label: "Mission", value: "Sindoor" },
            { label: "Threat", value: "T-2319" },
            { label: "Type", value: "Counter-UAS" },
            { label: "Duration", value: "18 min" },
            { label: "Asset Used", value: "CD-JAMMER-03" },
            { label: "Mode", value: "Assisted" },
          ].map((item) => (
            <div key={item.label} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <span style={{ fontSize: 12, color: "var(--muted-foreground)", textTransform: "uppercase", letterSpacing: "0.04em", fontFamily: "'Figtree', sans-serif" }}>
                {item.label}
              </span>
              <span style={{ fontSize: "var(--text-sm)", fontWeight: 600, color: "var(--foreground)", fontFamily: "'Figtree', sans-serif" }}>
                {item.value}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* AAR Form */}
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
        {/* Effectiveness Rating */}
        <div>
          <label style={labelStyle}>Effectiveness Rating</label>
          <div style={{ display: "flex", gap: 8 }}>
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                onClick={() => setRating(star)}
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  padding: 4,
                }}
              >
                <Star
                  style={{
                    width: 28,
                    height: 28,
                    color: star <= rating ? "hsl(37, 90%, 51%)" : "var(--border)",
                    fill: star <= rating ? "hsl(37, 90%, 51%)" : "none",
                    transition: "all 150ms ease",
                  }}
                />
              </button>
            ))}
          </div>
        </div>

        {/* Operator Notes */}
        <div>
          <label style={labelStyle}>Operator Notes</label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Describe engagement sequence, decisions made, and observations..."
            rows={3}
            style={inputStyle}
          />
        </div>

        {/* Equipment Issues */}
        <div>
          <label style={labelStyle}>Equipment Issues</label>
          <textarea
            value={equipmentIssues}
            onChange={(e) => setEquipmentIssues(e.target.value)}
            placeholder="Report any equipment malfunctions or limitations encountered..."
            rows={2}
            style={inputStyle}
          />
        </div>

        {/* Recommendations */}
        <div>
          <label style={labelStyle}>Recommendations</label>
          <textarea
            value={recommendations}
            onChange={(e) => setRecommendations(e.target.value)}
            placeholder="Suggested improvements for tactics, equipment, or procedures..."
            rows={2}
            style={inputStyle}
          />
        </div>

        {/* Voice Notes */}
        <VoiceNoteRecorder
          notes={voiceNotes}
          onChange={setVoiceNotes}
          label="Voice Notes"
          accent="hsl(4, 86%, 58%)"
          accentSoft="rgba(239,68,68,0.08)"
          textColor="var(--foreground)"
          mutedColor="var(--muted-foreground)"
          borderColor="var(--border)"
          bgColor="var(--background)"
          fontFamily="'Figtree', sans-serif"
        />
      </div>

      {/* Submit */}
      <button
        onClick={handleSubmit}
        style={{
          width: "100%",
          padding: "16px 0",
          border: "none",
          borderRadius: "var(--radius-card)",
          backgroundColor: "var(--primary)",
          color: "#fff",
          fontSize: "var(--text-sm)",
          fontWeight: 700,
          fontFamily: "'Figtree', sans-serif",
          cursor: "pointer",
          letterSpacing: "0.02em",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
        }}
      >
        <Send style={{ width: 16, height: 16 }} />
        Submit AAR
      </button>
    </div>
  );
}

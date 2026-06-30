/**
 * SitrepBuilder — Tab 3. List + 11-line Army FM 101-5-2 form.
 */

import React, { useState } from "react";
import { ArrowLeft, FileText } from "lucide-react";
import { C, FONT_FAMILY, S, T, card, pill, primaryCTA, secondaryCTA, inputField, textArea, pageStyle } from "./tokens";
import { sitreps2, type SitrepEntry, MISSION_NAME, CALLSIGN, OPERATOR_MGRS, formatDTG } from "./mock-data-v2";

const STATUS_COLOR: Record<string, string> = { draft: C.warningAmber, submitted: C.navy, acknowledged: C.safeGreen };

function SitrepForm({ onBack }: { onBack: () => void }) {
  const now = new Date().toISOString();
  const [lines, setLines] = useState<Record<string, string>>({
    "1": formatDTG(now), "2": CALLSIGN, "3": OPERATOR_MGRS,
    "4": "2 UAS detected. 1 neutralized.", "5": "", "6": "", "7": "", "8": "", "9": "", "10": "", "11": "",
  });
  const set = (k: string, v: string) => setLines(p => ({ ...p, [k]: v }));
  const filled = Object.values(lines).filter(v => v.trim()).length;

  const FIELDS = [
    { line: "1", label: "Date/Time (DTG)", auto: true },
    { line: "2", label: "Unit / Callsign", auto: true },
    { line: "3", label: "Own Position (MGRS)", auto: true },
    { line: "4", label: "Enemy / Threat Situation", auto: true, placeholder: "Describe UAS threats detected and actions taken." },
    { line: "5", label: "Friendly Situation", placeholder: "Describe own unit status and posture." },
    { line: "6", label: "Civilian Situation", placeholder: "Civilian activity. Enter N/A if not applicable.", optional: true },
    { line: "7", label: "Weather", placeholder: "Wind, visibility, precipitation." },
    { line: "8", label: "Communications", placeholder: "Primary Net UP/DOWN, Alt Net, Data Link." },
    { line: "9", label: "Equipment Status", placeholder: "Radar, Jammer, Optics — UP or DOWN." },
    { line: "10", label: "Logistics / Support Needed", placeholder: "Enter N/A if not applicable.", optional: true },
    { line: "11", label: "Commander's Assessment", placeholder: "Cannot be N/A. Overall assessment and recommendations.", required: true },
  ];

  return (
    <div style={{ ...pageStyle, paddingBottom: 100 }}>
      <button onClick={onBack} style={{ display: "flex", alignItems: "center", gap: 8, background: "none", border: "none", color: C.infoBlue, fontSize: 14, fontWeight: 600, fontFamily: FONT_FAMILY, cursor: "pointer", padding: 0 }}>
        <ArrowLeft style={{ width: 16, height: 16 }} /> Back
      </button>

      {/* Progress */}
      <div style={{ ...card(), display: "flex", alignItems: "center", gap: 12, padding: 12 }}>
        <div style={{ flex: 1, height: 6, borderRadius: 3, backgroundColor: C.border, overflow: "hidden" }}>
          <div style={{ height: "100%", borderRadius: 3, backgroundColor: C.navy, width: `${(filled / 11) * 100}%`, transition: "width 300ms" }} />
        </div>
        <span style={{ ...T.meta, fontWeight: 600 }}>{filled} / 11</span>
      </div>

      {FIELDS.map(f => (
        <div key={f.line} style={card()}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: S.labelGap }}>
            <span style={{ ...T.meta, fontWeight: 600, color: C.navy }}>LINE {f.line}</span>
            <span style={{ ...T.body, fontWeight: 500 }}>{f.label}</span>
            {f.optional && <span style={{ ...T.meta, fontStyle: "italic" }}>optional</span>}
            {f.required && <span style={{ fontSize: 12, fontWeight: 700, color: C.threatRed }}>REQUIRED</span>}
          </div>
          {f.auto && !f.placeholder ? (
            <div style={{ ...inputField(), display: "flex", alignItems: "center", backgroundColor: C.surfaceGray, color: C.textSecondary }}>{lines[f.line]}</div>
          ) : (
            <textarea value={lines[f.line]} onChange={e => set(f.line, e.target.value)} placeholder={f.placeholder} rows={f.line === "11" ? 4 : 2} style={textArea(f.line === "11" ? 4 : 2)} />
          )}
        </div>
      ))}

      {/* Fixed footer */}
      <div style={{ position: "fixed", bottom: 56, left: 0, right: 0, maxWidth: 430, margin: "0 auto", backgroundColor: C.white, borderTop: `1px solid ${C.border}`, padding: `12px ${S.edge}px`, display: "flex", gap: S.buttonGap, zIndex: 20 }}>
        <button style={{ ...secondaryCTA(), flex: 1 }}>SAVE DRAFT</button>
        <button disabled={!lines["11"].trim()} style={{ ...primaryCTA(), flex: 2, opacity: lines["11"].trim() ? 1 : 0.4 }}>SUBMIT SITREP</button>
      </div>
    </div>
  );
}

export function SitrepBuilder() {
  const [showForm, setShowForm] = useState(false);

  if (showForm) return <SitrepForm onBack={() => setShowForm(false)} />;

  return (
    <div style={pageStyle}>
      <button onClick={() => setShowForm(true)} style={{ ...primaryCTA(), gap: 8 }}>
        <FileText style={{ width: 18, height: 18 }} /> + NEW SITREP
      </button>

      {sitreps2.map(sr => (
        <div key={sr.id} style={card()}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span style={T.cardTitle}>SITREP {sr.id} — {sr.missionName}</span>
            <span style={pill(STATUS_COLOR[sr.status])}>{sr.status.toUpperCase()}</span>
          </div>
          <div style={{ ...T.meta, marginTop: 8 }}>Submitted by {sr.submittedBy} at {new Date(sr.time).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}</div>
        </div>
      ))}
    </div>
  );
}

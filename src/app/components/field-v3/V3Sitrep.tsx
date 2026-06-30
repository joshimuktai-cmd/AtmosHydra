/**
 * V3 SITREP — Brutalist. Plain text form with bottom-border inputs.
 */
import React, { useState } from "react";
import { BG, TEXT, GRAY, LIGHT, MONO, SANS } from "./v3-tokens";
import { sitreps2, CALLSIGN, OPERATOR_MGRS, formatDTG } from "../field-v2/mock-data-v2";

const FIELDS = [
  { line: 1, label: "DTG", auto: formatDTG(new Date().toISOString()) },
  { line: 2, label: "CALLSIGN", auto: CALLSIGN },
  { line: 3, label: "POSITION", auto: OPERATOR_MGRS },
  { line: 4, label: "THREAT SITUATION", ph: "UAS detected, actions taken" },
  { line: 5, label: "FRIENDLY SITUATION", ph: "Unit status and posture" },
  { line: 6, label: "CIVILIAN", ph: "N/A if not applicable" },
  { line: 7, label: "WEATHER", ph: "Wind, visibility, precipitation" },
  { line: 8, label: "COMMS STATUS", ph: "Primary/Alt net UP or DOWN" },
  { line: 9, label: "EQUIPMENT", ph: "Radar, Jammer, Optics status" },
  { line: 10, label: "LOGISTICS", ph: "Support needed, N/A if none" },
  { line: 11, label: "COMMANDERS ASSESSMENT", ph: "Required — cannot be N/A" },
];

export function V3Sitrep() {
  const [showForm, setShowForm] = useState(false);
  const [lines, setLines] = useState<Record<number, string>>({});

  if (showForm) {
    const filled = Object.values(lines).filter(v => v.trim()).length + 3; // 3 auto
    return (
      <div style={{ fontFamily: SANS, minHeight: "100%" }}>
        <div style={{ padding: "20px 24px 8px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <button onClick={() => setShowForm(false)} style={{ border: "none", background: "none", fontFamily: MONO, fontSize: 12, color: GRAY, cursor: "pointer", padding: 0 }}>← BACK</button>
          <span style={{ fontFamily: MONO, fontSize: 12, color: GRAY }}>{filled}/11</span>
        </div>

        {FIELDS.map(f => (
          <div key={f.line} style={{ padding: "16px 24px 12px", borderTop: `1px solid ${LIGHT}` }}>
            <div style={{ fontFamily: MONO, fontSize: 12, color: GRAY, letterSpacing: "0.15em", marginBottom: 8 }}>LINE {f.line} · {f.label}</div>
            {f.auto ? (
              <div style={{ fontFamily: MONO, fontSize: 14, fontWeight: 600, color: TEXT }}>{f.auto}</div>
            ) : (
              <textarea
                value={lines[f.line] || ""}
                onChange={e => setLines(p => ({ ...p, [f.line]: e.target.value }))}
                placeholder={f.ph}
                rows={f.line === 11 ? 4 : 2}
                style={{ width: "100%", border: "none", borderBottom: `1px solid ${LIGHT}`, padding: "8px 0", fontSize: 14, fontFamily: SANS, color: TEXT, outline: "none", resize: "none", backgroundColor: "transparent", lineHeight: "22px" }}
              />
            )}
          </div>
        ))}

        <div style={{ padding: "16px 24px 32px", display: "flex", gap: 8 }}>
          <button style={{ flex: 1, height: 48, border: `1px solid ${LIGHT}`, borderRadius: 0, backgroundColor: BG, color: GRAY, fontSize: 12, fontWeight: 600, fontFamily: MONO, cursor: "pointer" }}>SAVE DRAFT</button>
          <button style={{ flex: 2, height: 56, border: "none", borderRadius: 0, backgroundColor: TEXT, color: BG, fontSize: 16, fontWeight: 700, fontFamily: MONO, cursor: "pointer", letterSpacing: "0.06em" }}>SUBMIT</button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ fontFamily: SANS, minHeight: "100%" }}>
      <div style={{ padding: "24px 24px 16px" }}>
        <button onClick={() => setShowForm(true)} style={{ height: 56, border: "none", borderRadius: 0, backgroundColor: TEXT, color: BG, fontSize: 16, fontWeight: 700, fontFamily: MONO, cursor: "pointer", letterSpacing: "0.08em", width: "100%" }}>NEW</button>
      </div>
      {sitreps2.map(sr => (
        <div key={sr.id} style={{ padding: "16px 24px", borderTop: `1px solid ${LIGHT}`, fontFamily: MONO, fontSize: 12, color: TEXT, display: "flex", gap: 12 }}>
          <span style={{ fontWeight: 700 }}>SITREP {sr.id}</span>
          <span style={{ color: GRAY }}>{new Date(sr.time).toISOString().slice(11, 16)}Z</span>
          <span style={{ color: GRAY, textTransform: "uppercase" }}>{sr.status}</span>
        </div>
      ))}
    </div>
  );
}

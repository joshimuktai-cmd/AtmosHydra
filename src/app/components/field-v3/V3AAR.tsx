/**
 * V3 AAR — Brutalist. 4 numbered questions. Gray textarea. No decoration.
 */
import React, { useState } from "react";
import { BG, TEXT, GRAY, LIGHT, GREEN, AMBER, MONO, SANS } from "./v3-tokens";
import { aars2, CALLSIGN, formatDTG } from "../field-v2/mock-data-v2";
import { VoiceNoteRecorder, type VoiceNote } from "../field/VoiceNoteRecorder";

const QS = [
  { n: 1, q: "What did we intend to happen?", ph: "Planned objectives and expected outcomes.", bar: undefined },
  { n: 2, q: "What actually occurred?", ph: "Sequence of events as they happened.", bar: undefined },
  { n: 3, q: "What went well and why?", ph: "Strengths. Be specific — name the actions.", bar: GREEN },
  { n: 4, q: "What can we improve and how?", ph: "Areas for improvement. Focus on actions within our control.", bar: AMBER },
];

export function V3AAR() {
  const [showForm, setShowForm] = useState(false);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [voiceNotes, setVoiceNotes] = useState<VoiceNote[]>([]);

  if (showForm) {
    const filled = Object.values(answers).filter(v => v.trim()).length;
    return (
      <div style={{ fontFamily: SANS, minHeight: "100%" }}>
        <div style={{ padding: "20px 24px 8px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <button onClick={() => setShowForm(false)} style={{ border: "none", background: "none", fontFamily: MONO, fontSize: 12, color: GRAY, cursor: "pointer", padding: 0 }}>← BACK</button>
          <span style={{ fontFamily: MONO, fontSize: 12, color: GRAY }}>{filled}/4</span>
        </div>

        {/* Header */}
        <div style={{ padding: "16px 24px", borderTop: `1px solid ${LIGHT}` }}>
          <div style={{ fontFamily: MONO, fontSize: 12, color: GRAY, letterSpacing: "0.15em", marginBottom: 8 }}>MISSION</div>
          <div style={{ fontSize: 16, fontWeight: 700, color: TEXT }}>OP TRISHUL</div>
          <div style={{ fontFamily: MONO, fontSize: 12, color: GRAY, marginTop: 4 }}>{formatDTG(new Date().toISOString())} · {CALLSIGN}</div>
        </div>

        {/* 4 Questions */}
        {QS.map(q => (
          <div key={q.n} style={{ padding: "20px 24px 16px", borderTop: `1px solid ${LIGHT}`, borderLeft: q.bar ? `4px solid ${q.bar}` : "none" }}>
            <div style={{ display: "flex", alignItems: "baseline", gap: 12, marginBottom: 12 }}>
              <span style={{ fontFamily: MONO, fontSize: 24, fontWeight: 700, color: TEXT, lineHeight: 1 }}>{q.n}.</span>
              <span style={{ fontSize: 16, fontWeight: 700, color: TEXT }}>{q.q}</span>
            </div>
            <textarea
              value={answers[q.n] || ""}
              onChange={e => setAnswers(p => ({ ...p, [q.n]: e.target.value }))}
              placeholder={q.ph}
              rows={4}
              style={{ width: "100%", border: "none", padding: 16, fontSize: 14, fontFamily: SANS, color: TEXT, outline: "none", resize: "vertical", backgroundColor: "#F5F5F5", lineHeight: "22px", borderRadius: 0, minHeight: 88 }}
            />
          </div>
        ))}

        {/* Voice Notes */}
        <div style={{ padding: "20px 24px 16px", borderTop: `1px solid ${LIGHT}` }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 12, marginBottom: 16 }}>
            <span style={{ fontFamily: MONO, fontSize: 24, fontWeight: 700, color: TEXT, lineHeight: 1 }}>5.</span>
            <span style={{ fontSize: 16, fontWeight: 700, color: TEXT }}>Voice notes</span>
          </div>
          <VoiceNoteRecorder
            notes={voiceNotes}
            onChange={setVoiceNotes}
            label=""
            accent={TEXT}
            accentSoft={LIGHT}
            textColor={TEXT}
            mutedColor={GRAY}
            borderColor={LIGHT}
            bgColor={BG}
            fontFamily={SANS}
          />
        </div>

        <div style={{ padding: "16px 24px 32px" }}>
          <button disabled={filled < 4} style={{ height: 56, border: "none", borderRadius: 0, backgroundColor: filled >= 4 ? TEXT : LIGHT, color: filled >= 4 ? BG : GRAY, fontSize: 16, fontWeight: 700, fontFamily: MONO, cursor: filled >= 4 ? "pointer" : "default", letterSpacing: "0.06em", width: "100%" }}>SUBMIT AAR</button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ fontFamily: SANS, minHeight: "100%" }}>
      <div style={{ padding: "24px 24px 16px" }}>
        <button onClick={() => setShowForm(true)} style={{ height: 56, border: "none", borderRadius: 0, backgroundColor: TEXT, color: BG, fontSize: 16, fontWeight: 700, fontFamily: MONO, cursor: "pointer", letterSpacing: "0.08em", width: "100%" }}>NEW</button>
      </div>
      {aars2.map(aar => (
        <div key={aar.id} onClick={() => setShowForm(true)} style={{ padding: "16px 24px", borderTop: `1px solid ${LIGHT}`, fontFamily: MONO, fontSize: 12, color: TEXT, display: "flex", gap: 12, cursor: "pointer" }}>
          <span style={{ fontWeight: 700 }}>AAR {aar.id}</span>
          <span style={{ color: GRAY }}>{aar.missionName}</span>
          <span style={{ color: GRAY, textTransform: "uppercase" }}>{aar.status}</span>
        </div>
      ))}
    </div>
  );
}

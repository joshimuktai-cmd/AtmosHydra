/**
 * AARForm — Tab 4. US Army TC 7-0.1 four canonical questions.
 */

import React, { useState } from "react";
import { ArrowLeft, Clipboard, Paperclip } from "lucide-react";
import { C, FONT_FAMILY, S, T, card, pill, primaryCTA, secondaryCTA, inputField, textArea, pageStyle } from "./tokens";
import { aars2, type AAREntry, MISSION_NAME, CALLSIGN, OPERATOR_MGRS, formatDTG } from "./mock-data-v2";
import { VoiceNoteRecorder, type VoiceNote } from "../field/VoiceNoteRecorder";

const STATUS_COLOR: Record<string, string> = { draft: C.warningAmber, submitted: C.safeGreen };
const EVENT_TYPES = ["THREAT RESPONSE", "TRAINING", "PATROL"] as const;

function AARFormView({ initial, onBack }: { initial?: AAREntry; onBack: () => void }) {
  const [eventType, setEventType] = useState(initial?.eventType || "THREAT RESPONSE");
  const [q1, setQ1] = useState(initial?.q1 || "");
  const [q2, setQ2] = useState(initial?.q2 || "");
  const [q3, setQ3] = useState(initial?.q3 || "");
  const [q4, setQ4] = useState(initial?.q4 || "");
  const [voiceNotes, setVoiceNotes] = useState<VoiceNote[]>([]);

  const allFilled = q1.trim() && q2.trim() && q3.trim() && q4.trim();

  return (
    <div style={{ ...pageStyle, paddingBottom: 100 }}>
      <button onClick={onBack} style={{ display: "flex", alignItems: "center", gap: 8, background: "none", border: "none", color: C.infoBlue, fontSize: 14, fontWeight: 600, fontFamily: FONT_FAMILY, cursor: "pointer", padding: 0 }}>
        <ArrowLeft style={{ width: 16, height: 16 }} /> Back
      </button>

      {/* Block 1: Mission Header (auto) */}
      <div style={card()}>
        <div style={{ ...T.meta, fontWeight: 600, color: C.navy, marginBottom: 8 }}>MISSION HEADER</div>
        {[
          ["Mission", initial?.missionName || MISSION_NAME],
          ["Date/Time", formatDTG(initial?.eventDate || new Date().toISOString())],
          ["Location", OPERATOR_MGRS],
          ["Operators", initial?.operators?.join(", ") || CALLSIGN],
        ].map(([l, v]) => (
          <div key={l as string} style={{ display: "flex", justifyContent: "space-between", padding: "4px 0" }}>
            <span style={T.body}>{l}</span>
            <span style={T.dataValue}>{v}</span>
          </div>
        ))}
        <div style={{ marginTop: 12, display: "flex", gap: 8 }}>
          {EVENT_TYPES.map(et => (
            <button key={et} onClick={() => setEventType(et as any)} style={{
              flex: 1, height: 40, borderRadius: 4, fontSize: 12, fontWeight: 600, fontFamily: FONT_FAMILY, cursor: "pointer",
              border: eventType === et ? `2px solid ${C.navy}` : `1px solid ${C.border}`,
              backgroundColor: eventType === et ? `${C.navy}10` : C.white,
              color: eventType === et ? C.navy : C.textSecondary,
            }}>{et}</button>
          ))}
        </div>
      </div>

      {/* Block 2: The Four Questions */}
      {[
        { n: 1, q: "What did we intend to happen?", ph: "Describe planned objectives, tasks, and expected outcomes.", val: q1, set: setQ1, border: undefined },
        { n: 2, q: "What actually occurred?", ph: "Summarise the sequence of events as they actually happened.", val: q2, set: setQ2, border: undefined },
        { n: 3, q: "What went well and why?", ph: "Identify strengths. Be specific — name the actions, not just outcomes.", val: q3, set: setQ3, border: C.safeGreen },
        { n: 4, q: "What can we improve and how?", ph: "Identify areas for improvement. Focus on actions within our control.", val: q4, set: setQ4, border: C.warningAmber },
      ].map(item => (
        <div key={item.n} style={card(item.border)}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
            <div style={{ width: 32, height: 32, borderRadius: 4, backgroundColor: item.border ? `${item.border}15` : C.surfaceGray, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, fontWeight: 700, color: item.border || C.navy, fontFamily: FONT_FAMILY, flexShrink: 0 }}>{item.n}</div>
            <div style={{ ...T.cardTitle, color: C.textPrimary }}>{item.q}</div>
          </div>
          <textarea value={item.val} onChange={e => item.set(e.target.value)} placeholder={item.ph} rows={4} style={textArea(4)} />
        </div>
      ))}

      {/* Voice Notes */}
      <div style={card()}>
        <VoiceNoteRecorder
          notes={voiceNotes}
          onChange={setVoiceNotes}
          label="Voice Notes"
          accent={C.warningAmber}
          accentSoft={`${C.warningAmber}14`}
          textColor={C.textPrimary}
          mutedColor={C.textSecondary}
          borderColor={C.border}
          bgColor={C.white}
          fontFamily={FONT_FAMILY}
        />
      </div>

      {/* Attachments */}
      <div style={card()}>
        <button style={{ ...secondaryCTA(), gap: 8 }}>
          <Paperclip style={{ width: 16, height: 16 }} /> Attach Photo / Video
        </button>
      </div>

      {/* Fixed footer */}
      <div style={{ position: "fixed", bottom: 56, left: 0, right: 0, maxWidth: 430, margin: "0 auto", backgroundColor: C.white, borderTop: `1px solid ${C.border}`, padding: `12px ${S.edge}px`, display: "flex", gap: S.buttonGap, zIndex: 20 }}>
        <button style={{ ...secondaryCTA(), flex: 1 }}>SAVE DRAFT</button>
        <button disabled={!allFilled} style={{ ...primaryCTA(), flex: 2, opacity: allFilled ? 1 : 0.4 }}>SUBMIT AAR</button>
      </div>
    </div>
  );
}

export function AARFormPage() {
  const [editing, setEditing] = useState<AAREntry | null>(null);
  const [creating, setCreating] = useState(false);

  if (creating) return <AARFormView onBack={() => setCreating(false)} />;
  if (editing) return <AARFormView initial={editing} onBack={() => setEditing(null)} />;

  return (
    <div style={pageStyle}>
      <button onClick={() => setCreating(true)} style={{ ...primaryCTA(), gap: 8 }}>
        <Clipboard style={{ width: 18, height: 18 }} /> + NEW AAR
      </button>

      {aars2.map(aar => (
        <button key={aar.id} onClick={() => setEditing(aar)} style={{ ...card(), width: "100%", cursor: "pointer", textAlign: "left" as const }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span style={T.cardTitle}>AAR {aar.id} — {aar.missionName}</span>
            <span style={pill(STATUS_COLOR[aar.status])}>{aar.status.toUpperCase()}</span>
          </div>
          <div style={{ ...T.meta, marginTop: 8 }}>{aar.eventType} · {aar.operators.length} operators</div>
        </button>
      ))}
    </div>
  );
}

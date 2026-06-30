/**
 * ThreatLog — Tab 5. Filter chips + log entries.
 */

import React, { useState } from "react";
import { C, FONT_FAMILY, S, T, card, pill, pageStyle } from "./tokens";
import { threats2, type ThreatEntry, elapsedStr } from "./mock-data-v2";

const FILTERS = ["ALL", "DETECTED", "IDENTIFIED", "NEUTRALIZED", "FALSE ALARM", "TODAY", "LAST HOUR"] as const;

const STRIPE: Record<string, string> = {
  hostile: C.threatRed, unclassified: C.warningAmber, authorized: C.safeGreen,
};

function LogEntry({ t }: { t: ThreatEntry }) {
  const [open, setOpen] = useState(false);
  const stripe = t.status === "neutralized" ? C.safeGreen : t.status === "false_alarm" ? "#9CA3AF" : STRIPE[t.level] || C.textSecondary;
  const statusLabel = t.status === "neutralized" && t.ewMethod ? `${t.id} NEUTRALIZED (${t.ewMethod})` : `${t.id} ${t.status.toUpperCase()}`;

  return (
    <>
      <button onClick={() => setOpen(!open)} style={{ ...card(stripe), width: "100%", cursor: "pointer", textAlign: "left" as const, display: "flex", flexDirection: "column" as const, gap: 8 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ ...T.meta }}>{new Date(t.detectedAt).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit" })} · {elapsedStr(t.detectedAt)}</span>
        </div>
        <div style={{ fontSize: 16, fontWeight: 500, color: C.textPrimary }}>{statusLabel}</div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ ...T.meta }}>{t.mgrs} · {t.bearing}°</span>
          <span style={pill("#E5E7EB", C.textPrimary)}>{t.sensor}</span>
          {t.ewMethod && <span style={pill(C.safeGreen)}>{t.ewMethod}</span>}
        </div>
      </button>

      {/* Threat Detail Sheet */}
      {open && (
        <div style={{ ...card(), borderLeft: `8px solid ${stripe}`, backgroundColor: C.surfaceGray }}>
          <div style={{ ...T.meta, fontWeight: 600, color: C.navy, marginBottom: 12 }}>KILL CHAIN TIMELINE</div>
          {t.killChain.map((ev, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "8px 0", borderBottom: i < t.killChain.length - 1 ? `1px solid ${C.border}` : "none" }}>
              <div style={{ width: 8, height: 8, borderRadius: "50%", backgroundColor: ev.event === "NEUTRALIZED" ? C.safeGreen : ev.event === "DETECTED" ? C.warningAmber : C.navy, flexShrink: 0 }} />
              <span style={{ ...T.dataValue, flex: 1 }}>{ev.event}</span>
              <span style={T.meta}>{ev.time}</span>
            </div>
          ))}
          <div style={{ marginTop: 12 }}>
            {[["ID", t.id], ["Type", t.droneType], ["Classification", t.level.toUpperCase()], ["Altitude", `${t.altitude}m`], ["Sensor", t.sensor]].map(([l, v]) => (
              <div key={l as string} style={{ display: "flex", justifyContent: "space-between", padding: "4px 0" }}>
                <span style={T.body}>{l}</span>
                <span style={T.dataValue}>{v}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
}

export function ThreatLog() {
  const [filter, setFilter] = useState("ALL");

  // Include all threats (including neutralized) for log
  const allThreats = [...threats2].sort((a, b) => new Date(b.detectedAt).getTime() - new Date(a.detectedAt).getTime());

  const filtered = allThreats.filter(t => {
    if (filter === "ALL") return true;
    if (filter === "DETECTED") return t.status === "detected";
    if (filter === "IDENTIFIED") return t.status === "identified";
    if (filter === "NEUTRALIZED") return t.status === "neutralized";
    if (filter === "FALSE ALARM") return t.status === "false_alarm";
    if (filter === "TODAY") return new Date(t.detectedAt).toDateString() === new Date().toDateString();
    if (filter === "LAST HOUR") return Date.now() - new Date(t.detectedAt).getTime() < 3600000;
    return true;
  });

  return (
    <div style={pageStyle}>
      {/* Filter chips */}
      <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 4, flexShrink: 0, scrollbarWidth: "none" as any }}>
        {FILTERS.map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{
            height: 36, padding: "0 12px", borderRadius: 4, border: "none",
            backgroundColor: filter === f ? C.navy : "#E5E7EB",
            color: filter === f ? C.white : C.textPrimary,
            fontSize: 12, fontWeight: 600, fontFamily: FONT_FAMILY,
            cursor: "pointer", whiteSpace: "nowrap", flexShrink: 0,
          }}>{f}</button>
        ))}
      </div>

      {filtered.map(t => <LogEntry key={t.id + t.detectedAt} t={t} />)}

      {filtered.length === 0 && (
        <div style={{ padding: 40, textAlign: "center", color: C.textSecondary, fontSize: 14 }}>No entries match filter</div>
      )}
    </div>
  );
}

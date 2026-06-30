/**
 * V3 Log — Brutalist. Text links for filters. Monospace rows. Color dot only.
 */
import React, { useState } from "react";
import { BG, TEXT, GRAY, LIGHT, RED, AMBER, GREEN, MONO, SANS } from "./v3-tokens";
import { threats2, elapsedStr, type ThreatEntry } from "../field-v2/mock-data-v2";

const FILTERS = ["ALL", "DETECTED", "IDENTIFIED", "NEUTRALIZED"];
const DOT_COLOR: Record<string, string> = { hostile: RED, unclassified: AMBER, authorized: GREEN };

export function V3Log() {
  const [filter, setFilter] = useState("ALL");
  const [openId, setOpenId] = useState<string | null>(null);

  const all = [...threats2].sort((a, b) => new Date(b.detectedAt).getTime() - new Date(a.detectedAt).getTime());
  const filtered = all.filter(t => {
    if (filter === "ALL") return true;
    return t.status.toUpperCase() === filter;
  });

  return (
    <div style={{ fontFamily: SANS, minHeight: "100%" }}>

      {/* Filters — text links */}
      <div style={{ padding: "16px 24px 12px", display: "flex", gap: 20, overflowX: "auto" }}>
        {FILTERS.map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{
            border: "none", background: "none", cursor: "pointer", padding: 0,
            fontFamily: MONO, fontSize: 12, letterSpacing: "0.1em",
            color: filter === f ? TEXT : GRAY,
            fontWeight: filter === f ? 700 : 400,
            textDecoration: filter === f ? "underline" : "none",
            textUnderlineOffset: "4px",
            flexShrink: 0,
          }}>{f}</button>
        ))}
      </div>

      {filtered.map(t => {
        const dot = t.status === "neutralized" ? GREEN : DOT_COLOR[t.level] || GRAY;
        const isOpen = openId === t.id + t.detectedAt;
        const label = t.status === "neutralized" && t.ewMethod ? `${t.id} NEUTRALIZED (${t.ewMethod})` : `${t.id} ${t.status.toUpperCase()}`;

        return (
          <React.Fragment key={t.id + t.detectedAt}>
            <div onClick={() => setOpenId(isOpen ? null : t.id + t.detectedAt)} style={{ padding: "16px 24px", borderTop: `1px solid ${LIGHT}`, cursor: "pointer", display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ width: 8, height: 8, borderRadius: "50%", backgroundColor: dot, flexShrink: 0 }} />
              <span style={{ fontFamily: MONO, fontSize: 12, color: GRAY, flexShrink: 0 }}>{new Date(t.detectedAt).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}</span>
              <span style={{ fontSize: 14, fontWeight: 600, color: TEXT, flex: 1 }}>{label}</span>
            </div>

            {isOpen && (
              <div style={{ padding: "0 24px 16px 44px" }}>
                <div style={{ fontFamily: MONO, fontSize: 12, color: GRAY, marginBottom: 8 }}>{t.mgrs} · {t.bearing}° · {t.altitude}m · {t.sensor}</div>
                <div style={{ fontFamily: MONO, fontSize: 12, color: GRAY, letterSpacing: "0.1em", marginBottom: 8 }}>KILL CHAIN</div>
                {t.killChain.map((ev, i) => (
                  <div key={i} style={{ display: "flex", gap: 12, padding: "4px 0", fontFamily: MONO, fontSize: 12 }}>
                    <span style={{ color: GRAY, minWidth: 64 }}>{ev.time}</span>
                    <span style={{ color: TEXT, fontWeight: 600 }}>{ev.event}</span>
                  </div>
                ))}
              </div>
            )}
          </React.Fragment>
        );
      })}

      {filtered.length === 0 && (
        <div style={{ padding: "40px 24px", textAlign: "center", fontFamily: MONO, fontSize: 12, color: GRAY }}>NO ENTRIES</div>
      )}
    </div>
  );
}

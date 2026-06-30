/**
 * V3 Threat — Brutalist threat dashboard.
 * Giant red number. Monospace threat rows. Zero decoration.
 */
import React, { useState } from "react";
import { BG, TEXT, GRAY, LIGHT, RED, AMBER, GREEN, MONO, SANS } from "./v3-tokens";
import { threats2, type ThreatEntry, elapsedStr } from "../field-v2/mock-data-v2";

const LEVEL_COLOR = { hostile: RED, unclassified: AMBER, authorized: GREEN };

export function V3Threat() {
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const active = threats2.filter(t => t.status !== "neutralized" && t.status !== "false_alarm");
  const hostile = active.filter(t => t.level === "hostile");

  return (
    <div style={{ fontFamily: SANS, minHeight: "100%" }}>

      {/* Giant number */}
      <div style={{ padding: "48px 24px 32px", textAlign: "center" }}>
        {hostile.length > 0 ? (
          <>
            <div style={{ fontSize: 96, fontWeight: 700, color: RED, lineHeight: 1, fontFamily: MONO }}>{hostile.length}</div>
            <div style={{ fontSize: 12, fontWeight: 400, color: GRAY, letterSpacing: "0.2em", marginTop: 8 }}>ACTIVE THREATS</div>
          </>
        ) : (
          <>
            <div style={{ fontSize: 48, fontWeight: 700, color: GREEN, lineHeight: 1 }}>CLEAR</div>
            <div style={{ fontSize: 12, fontWeight: 400, color: GRAY, letterSpacing: "0.2em", marginTop: 8 }}>AIRSPACE</div>
          </>
        )}
      </div>

      {/* Threat rows */}
      {active.map(t => {
        const c = LEVEL_COLOR[t.level] || GRAY;
        return (
          <div key={t.id} onClick={() => setConfirmId(t.id)} style={{
            padding: "16px 24px", borderTop: `1px solid ${LIGHT}`,
            display: "flex", alignItems: "baseline", gap: 16,
            cursor: "pointer", borderLeft: `4px solid ${c}`,
          }}>
            <span style={{ fontFamily: MONO, fontSize: 16, fontWeight: 700, color: TEXT, minWidth: 64 }}>{t.id}</span>
            <span style={{ fontFamily: MONO, fontSize: 12, fontWeight: 600, color: c, minWidth: 80 }}>{t.level.toUpperCase()}</span>
            <span style={{ fontFamily: MONO, fontSize: 12, color: GRAY }}>{t.bearing}°</span>
            <span style={{ fontFamily: MONO, fontSize: 12, color: GRAY }}>{(t.altitude > 0 ? t.altitude + "m" : "—")}</span>
            <span style={{ fontFamily: MONO, fontSize: 12, color: GRAY, marginLeft: "auto" }}>{elapsedStr(t.detectedAt)}</span>
          </div>
        );
      })}

      {/* Neutralized (dimmed) */}
      {threats2.filter(t => t.status === "neutralized").map(t => (
        <div key={t.id} style={{
          padding: "16px 24px", borderTop: `1px solid ${LIGHT}`,
          display: "flex", alignItems: "baseline", gap: 16,
          opacity: 0.4, borderLeft: `4px solid ${GREEN}`,
        }}>
          <span style={{ fontFamily: MONO, fontSize: 16, fontWeight: 700, color: TEXT, minWidth: 64 }}>{t.id}</span>
          <span style={{ fontFamily: MONO, fontSize: 12, fontWeight: 600, color: GREEN }}>NEUTRALIZED</span>
          <span style={{ fontFamily: MONO, fontSize: 12, color: GRAY, marginLeft: "auto" }}>{t.ewMethod}</span>
        </div>
      ))}

      {/* Action buttons */}
      {hostile.length > 0 && (
        <div style={{ padding: "24px 24px 32px", display: "flex", flexDirection: "column", gap: 8 }}>
          <button style={{ height: 56, border: "none", borderRadius: 0, backgroundColor: TEXT, color: BG, fontSize: 16, fontWeight: 700, fontFamily: MONO, cursor: "pointer", letterSpacing: "0.08em", width: "100%" }}>
            IDENTIFY
          </button>
          <button style={{ height: 56, border: "none", borderRadius: 0, backgroundColor: RED, color: BG, fontSize: 16, fontWeight: 700, fontFamily: MONO, cursor: "pointer", letterSpacing: "0.08em", width: "100%" }}>
            NEUTRALIZE
          </button>
        </div>
      )}

      {/* Confirm sheet */}
      {confirmId && (
        <>
          <div onClick={() => setConfirmId(null)} style={{ position: "fixed", inset: 0, backgroundColor: "rgba(0,0,0,0.3)", zIndex: 90 }} />
          <div style={{ position: "fixed", bottom: 0, left: 0, right: 0, maxWidth: 430, margin: "0 auto", backgroundColor: BG, borderTop: `2px solid ${RED}`, padding: 24, zIndex: 91 }}>
            <div style={{ fontFamily: MONO, fontSize: 14, fontWeight: 700, textAlign: "center", marginBottom: 16 }}>CONFIRM NEUTRALIZE {confirmId}?</div>
            <button onClick={() => setConfirmId(null)} style={{ height: 56, border: "none", borderRadius: 0, backgroundColor: RED, color: BG, fontSize: 16, fontWeight: 700, fontFamily: MONO, cursor: "pointer", letterSpacing: "0.08em", width: "100%", marginBottom: 8 }}>CONFIRM</button>
            <button onClick={() => setConfirmId(null)} style={{ height: 48, border: `1px solid ${LIGHT}`, borderRadius: 0, backgroundColor: BG, color: GRAY, fontSize: 14, fontWeight: 500, fontFamily: SANS, cursor: "pointer", width: "100%" }}>CANCEL</button>
          </div>
        </>
      )}
    </div>
  );
}

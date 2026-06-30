/**
 * ThreatDashboard — Tab 1 (default). Open 80% of mission time.
 * Zone A: Alert banner, Zone B: Mini map, Zone C: Metrics, Zone D: Threat cards
 */

import React, { useState } from "react";
import { AlertTriangle, Crosshair, FileText, Clock, Plus, Camera, ListPlus } from "lucide-react";
import { C, FONT_FAMILY, S, T, card, pill, primaryCTA, secondaryCTA, pageStyle } from "./tokens";
import { threats2, tasks2, sitreps2, elapsedStr, type ThreatEntry } from "./mock-data-v2";

function ThreatCard({ t, onNeutralize }: { t: ThreatEntry; onNeutralize: (id: string) => void }) {
  const stripe = t.level === "hostile" ? C.threatRed : t.level === "unclassified" ? C.warningAmber : C.safeGreen;
  const elapsed = elapsedStr(t.detectedAt);

  return (
    <div style={{ ...card(stripe), display: "flex", flexDirection: "column", gap: 8, minHeight: 88 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        {/* Drone icon */}
        <div style={{ width: 32, height: 32, borderRadius: 4, backgroundColor: `${stripe}15`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <AlertTriangle style={{ width: 18, height: 18, color: stripe }} />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 16, fontWeight: 500, color: C.textPrimary }}>{t.id}</span>
            <span style={pill(stripe)}>{t.level.toUpperCase()}</span>
          </div>
          <div style={{ fontSize: 14, color: C.textSecondary, marginTop: 4 }}>{t.mgrs} · {t.bearing}° · {t.altitude}m</div>
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ fontSize: 12, color: C.textSecondary }}>Detected {elapsed}</span>
        <span style={pill("#E5E7EB", C.textPrimary)}>{t.sensor}</span>
        {t.ewMethod && <span style={pill(C.safeGreen)}>{t.ewMethod}</span>}
      </div>
      {t.status !== "neutralized" && t.level !== "authorized" && (
        <div style={{ display: "flex", gap: S.buttonGap, marginTop: 4 }}>
          <button style={{ ...secondaryCTA(), flex: 1, backgroundColor: `${C.warningAmber}15`, borderColor: C.warningAmber, color: C.warningAmber }}>IDENTIFY</button>
          <button onClick={() => onNeutralize(t.id)} style={{ ...primaryCTA(C.threatRed), flex: 1, height: 48 }}>NEUTRALIZE</button>
        </div>
      )}
    </div>
  );
}

function ConfirmSheet({ id, onConfirm, onCancel }: { id: string; onConfirm: () => void; onCancel: () => void }) {
  return (
    <div style={{ position: "fixed", bottom: 0, left: 0, right: 0, maxWidth: 430, margin: "0 auto", backgroundColor: C.white, borderTop: `2px solid ${C.threatRed}`, padding: `${S.cardPad}px`, zIndex: 100, boxShadow: "0 -4px 24px rgba(0,0,0,0.15)" }}>
      <div style={{ fontSize: 16, fontWeight: 500, color: C.textPrimary, textAlign: "center", marginBottom: 12 }}>CONFIRM NEUTRALIZE {id}?</div>
      <button onClick={onConfirm} style={primaryCTA(C.threatRed)}>CONFIRM</button>
      <button onClick={onCancel} style={{ ...secondaryCTA(), marginTop: 8 }}>CANCEL</button>
    </div>
  );
}

export function ThreatDashboard() {
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [fabOpen, setFabOpen] = useState(false);

  const activeThreats = threats2.filter(t => t.level === "hostile" && t.status !== "neutralized");
  const allActive = threats2.filter(t => t.status !== "neutralized" && t.status !== "false_alarm");
  const sorted = [...allActive].sort((a, b) => {
    const lvl = (x: ThreatEntry) => x.level === "hostile" ? 0 : x.level === "unclassified" ? 1 : 2;
    return lvl(a) - lvl(b) || new Date(a.detectedAt).getTime() - new Date(b.detectedAt).getTime();
  });

  const openTasks = tasks2.filter(t => t.status !== "completed").length;
  const lastSitrepTime = sitreps2[0]?.time;
  const lastSitrepElapsed = lastSitrepTime ? elapsedStr(lastSitrepTime) : "—";
  const sitrepWarn = lastSitrepTime && (Date.now() - new Date(lastSitrepTime).getTime()) > 3600000;

  return (
    <div style={{ ...pageStyle, position: "relative" }}>

      {/* ── Zone A: Alert Banner ── */}
      {activeThreats.length > 0 ? (
        <div style={{
          height: 64, backgroundColor: C.threatRed, borderRadius: 4,
          display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
          color: C.white, fontSize: 16, fontWeight: 700, textTransform: "uppercase",
          letterSpacing: "0.02em", cursor: "pointer",
          animation: "alertPulse 1.5s ease-in-out infinite",
        }}>
          <AlertTriangle style={{ width: 20, height: 20 }} />
          {activeThreats.length} ACTIVE THREAT{activeThreats.length > 1 ? "S" : ""} — TAP TO RESPOND
        </div>
      ) : (
        <div style={{ height: 32, backgroundColor: C.safeGreen, borderRadius: 4, display: "flex", alignItems: "center", justifyContent: "center", color: C.white, fontSize: 14, fontWeight: 600 }}>
          AIRSPACE CLEAR
        </div>
      )}

      {/* ── Zone B: Mini Map ── */}
      <div style={{ height: 200, borderRadius: 4, backgroundColor: "#2D3748", position: "relative", overflow: "hidden" }}>
        {/* Placeholder tactical map */}
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ fontSize: 12, color: "rgba(255,255,255,0.3)", fontFamily: FONT_FAMILY }}>TACTICAL MAP — SECTOR BRAVO</div>
        </div>
        {/* Grid lines */}
        {[0.25, 0.5, 0.75].map(p => (
          <React.Fragment key={p}>
            <div style={{ position: "absolute", left: `${p * 100}%`, top: 0, bottom: 0, width: 1, backgroundColor: "rgba(255,255,255,0.05)" }} />
            <div style={{ position: "absolute", top: `${p * 100}%`, left: 0, right: 0, height: 1, backgroundColor: "rgba(255,255,255,0.05)" }} />
          </React.Fragment>
        ))}
        {/* Blue dot (operator) */}
        <div style={{ position: "absolute", left: "45%", top: "55%", width: 12, height: 12, borderRadius: "50%", backgroundColor: C.infoBlue, border: "2px solid white", boxShadow: `0 0 8px ${C.infoBlue}` }} />
        {/* Threat markers */}
        {allActive.map((t, i) => {
          const x = 20 + (i * 15) + Math.random() * 10;
          const y = 20 + (i * 12) + Math.random() * 10;
          const color = t.level === "hostile" ? C.threatRed : t.level === "unclassified" ? C.warningAmber : C.safeGreen;
          return <div key={t.id} style={{ position: "absolute", left: `${x}%`, top: `${y}%`, width: 10, height: 10 }}>
            <div style={{ width: 0, height: 0, borderLeft: "5px solid transparent", borderRight: "5px solid transparent", borderBottom: `10px solid ${color}` }} />
          </div>;
        })}
        {/* Sector boundary */}
        <div style={{ position: "absolute", inset: 16, border: `1px dashed ${C.infoBlue}40`, borderRadius: 4 }} />
      </div>

      {/* ── Zone C: Metric Row ── */}
      <div style={{ display: "flex", gap: S.cardGap }}>
        {[
          { label: "ACTIVE THREATS", value: activeThreats.length, color: activeThreats.length > 0 ? C.threatRed : C.textSecondary },
          { label: "TASKS OPEN", value: openTasks, color: tasks2.some(t => t.status === "overdue") ? C.warningAmber : C.navy },
          { label: "LAST SITREP", value: lastSitrepElapsed, color: sitrepWarn ? C.threatRed : C.textSecondary },
        ].map(m => (
          <div key={m.label} style={{ ...card(), flex: 1, height: 72, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", padding: 8 }}>
            <div style={{ ...T.metricNumber, color: m.color }}>{m.value}</div>
            <div style={T.metricLabel}>{m.label}</div>
          </div>
        ))}
      </div>

      {/* ── Zone D: Threat Cards ── */}
      {sorted.map(t => <ThreatCard key={t.id} t={t} onNeutralize={id => setConfirmId(id)} />)}

      {sorted.length === 0 && (
        <div style={{ padding: 40, textAlign: "center", color: C.textSecondary, fontSize: 14 }}>No active threats</div>
      )}

      {/* ── Zone E: FAB ── */}
      <div style={{ position: "fixed", bottom: 80, right: 20, zIndex: 50, display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 8 }}>
        {fabOpen && (
          <>
            {[
              { label: "Create SITREP", icon: FileText },
              { label: "Log Threat", icon: AlertTriangle },
              { label: "Add Task", icon: ListPlus },
            ].map((item, i) => (
              <button key={item.label} style={{ display: "flex", alignItems: "center", gap: 8, padding: "12px 16px", borderRadius: 4, border: "none", backgroundColor: C.navy, color: C.white, fontSize: 12, fontWeight: 600, fontFamily: FONT_FAMILY, cursor: "pointer", boxShadow: "0 4px 12px rgba(0,0,0,0.2)", animation: `fabIn 200ms ease-out ${i * 100}ms both` }}>
                <item.icon style={{ width: 16, height: 16 }} /> {item.label}
              </button>
            ))}
          </>
        )}
        <button onClick={() => setFabOpen(!fabOpen)} style={{
          width: 56, height: 56, borderRadius: "50%", border: "none",
          backgroundColor: C.navy, color: C.white, cursor: "pointer",
          display: "flex", alignItems: "center", justifyContent: "center",
          boxShadow: "0 4px 16px rgba(0,0,0,0.2)",
          transform: fabOpen ? "rotate(45deg)" : "none", transition: "transform 200ms",
        }}>
          <Plus style={{ width: 24, height: 24 }} />
        </button>
      </div>

      {/* ── Confirm Sheet ── */}
      {confirmId && <ConfirmSheet id={confirmId} onConfirm={() => setConfirmId(null)} onCancel={() => setConfirmId(null)} />}

      <style>{`
        @keyframes alertPulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.8; } }
        @keyframes fabIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </div>
  );
}

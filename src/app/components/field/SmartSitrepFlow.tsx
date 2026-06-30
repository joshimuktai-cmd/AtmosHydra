/**
 * SmartSitrepFlow — camera → review (giant Section rows) → edit → submitted.
 */
import React, { useState } from "react";
import { MapPin, CheckCircle2 } from "lucide-react";
import {
  Section, PageIntro, PrimaryButton, SecondaryButton,
  pageWrap, stickyFooter,
  ACCENT_GREEN, ACCENT_RED, TEXT_MUTED, TEXT_DARK, BRAND_BLUE, FONT_FAM,
} from "./field-style";

const AI = {
  droneType: "FPV Quadcopter",
  confidence: 87,
  classification: "Hostile",
  bearing: 78,
  altitude: 120,
  location: "31.331°N, 75.577°E",
};
const DRONE_TYPES = ["FPV Quadcopter", "Fixed-Wing UAV", "Multirotor", "Loitering Munition", "Unknown"];
const CLASSIFICATIONS = ["Hostile", "Friendly", "Unknown", "Neutral"];
const CC: Record<string, string> = {
  Hostile: ACCENT_RED,
  Friendly: ACCENT_GREEN,
  Unknown: TEXT_MUTED,
  Neutral: BRAND_BLUE,
};

export function SmartSitrepFlow({ onDone }: { onDone: () => void }) {
  const [step, setStep] = useState<"camera" | "review" | "edit" | "submitted">("camera");
  const [droneType, setDroneType] = useState(AI.droneType);
  const [classification, setClassification] = useState(AI.classification);
  const [lat, setLat] = useState("31.331");
  const [lng, setLng] = useState("75.577");
  const [bearing, setBearing] = useState(String(AI.bearing));
  const [altitude, setAltitude] = useState(String(AI.altitude));

  if (step === "camera") {
    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          height: "100%",
          minHeight: 500,
          backgroundColor: "#0a0a0a",
          position: "relative",
          fontFamily: FONT_FAM,
        }}
      >
        <div style={{ position: "absolute", inset: 20, border: "1.5px solid rgba(255,255,255,0.15)" }}>
          <div
            style={{
              position: "absolute",
              top: "25%",
              left: "30%",
              width: "40%",
              height: "35%",
              border: `2px solid #FF9500`,
            }}
          >
            <div
              style={{
                position: "absolute",
                top: -22,
                left: 0,
                padding: "4px 8px",
                backgroundColor: "#FF9500",
                fontSize: 12,
                fontWeight: 700,
                color: "#fff",
              }}
            >
              FPV Quadcopter · 87%
            </div>
          </div>
        </div>
        <div
          style={{
            position: "absolute",
            top: 28,
            left: "50%",
            transform: "translateX(-50%)",
            display: "flex",
            gap: 8,
          }}
        >
          {[["078° NE", "#FF9500"], ["2.1 km", BRAND_BLUE], ["120m", "#fff"]].map(([t, c]) => (
            <div key={t} style={{ padding: "4px 12px", backgroundColor: "rgba(0,0,0,0.6)" }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: c }}>{t}</span>
            </div>
          ))}
        </div>
        <div style={{ position: "absolute", bottom: 90 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 4,
              padding: "4px 12px",
              backgroundColor: "rgba(255,255,255,0.1)",
            }}
          >
            <MapPin style={{ width: 10, height: 10, color: ACCENT_GREEN }} />
            <span style={{ fontSize: 12, fontWeight: 600, color: ACCENT_GREEN }}>31.331°N, 75.577°E</span>
          </div>
        </div>
        <button
          onClick={() => setStep("review")}
          style={{
            position: "absolute",
            bottom: 24,
            width: 64,
            height: 64,
            borderRadius: "50%",
            backgroundColor: "transparent",
            border: "3px solid white",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div style={{ width: 48, height: 48, borderRadius: "50%", backgroundColor: "white" }} />
        </button>
      </div>
    );
  }

  if (step === "review") {
    return (
      <div style={pageWrap}>
        <Section label="Drone">
          {droneType} {AI.confidence}%
        </Section>
        <Section label="Classification" valueColor={CC[classification]}>
          {classification}
        </Section>
        <Section label="Location">{lat}°N, {lng}°E</Section>
        <Section label="Position">
          {bearing}° · {altitude}m AGL
        </Section>

        <div style={stickyFooter}>
          <SecondaryButton variant="red" onClick={() => setStep("edit")}>Edit</SecondaryButton>
          <PrimaryButton onClick={() => setStep("submitted")}>Submit</PrimaryButton>
        </div>
      </div>
    );
  }

  if (step === "edit") {
    return (
      <div style={pageWrap}>
        <section style={{ padding: "20px 0 24px", borderTop: `2px solid ${BRAND_BLUE}` }}>
          <div
            style={{
              fontSize: 16, fontWeight: 700, color: TEXT_DARK, fontFamily: FONT_FAM,
              textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 16,
            }}
          >
            Drone Type
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {DRONE_TYPES.map(t => (
              <button
                key={t}
                onClick={() => setDroneType(t)}
                style={{
                  height: 44,
                  padding: "0 16px",
                  borderRadius: 4,
                  border: droneType === t ? `2px solid ${BRAND_BLUE}` : `2px solid #E5E4EA`,
                  backgroundColor: "#FFFFFF",
                  color: droneType === t ? BRAND_BLUE : TEXT_MUTED,
                  fontSize: 16,
                  fontWeight: 600,
                  fontFamily: FONT_FAM,
                  cursor: "pointer",
                }}
              >
                {t}
              </button>
            ))}
          </div>
        </section>

        <section style={{ padding: "20px 0 24px", borderTop: `2px solid ${BRAND_BLUE}` }}>
          <div
            style={{
              fontSize: 16, fontWeight: 700, color: TEXT_DARK, fontFamily: FONT_FAM,
              textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 16,
            }}
          >
            Classification
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            {CLASSIFICATIONS.map(c => {
              const col = CC[c] || TEXT_MUTED;
              return (
                <button
                  key={c}
                  onClick={() => setClassification(c)}
                  style={{
                    height: 52, borderRadius: 4,
                    border: classification === c ? `2px solid ${col}` : `2px solid #E5E4EA`,
                    backgroundColor: "#FFFFFF",
                    color: classification === c ? col : TEXT_MUTED,
                    fontSize: 20, fontWeight: 700, fontFamily: FONT_FAM,
                    cursor: "pointer",
                  }}
                >
                  {c}
                </button>
              );
            })}
          </div>
        </section>

        {/* Location */}
        <section style={{ padding: "20px 0 24px", borderTop: `2px solid ${BRAND_BLUE}` }}>
          <div
            style={{
              fontSize: 16, fontWeight: 700, color: TEXT_DARK, fontFamily: FONT_FAM,
              textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 16,
            }}
          >
            Location
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            {[
              { label: "Latitude (°N)", value: lat, set: setLat, placeholder: "e.g. 31.331" },
              { label: "Longitude (°E)", value: lng, set: setLng, placeholder: "e.g. 75.577" },
            ].map(({ label, value, set, placeholder }) => (
              <div key={label}>
                <div
                  style={{
                    fontSize: 12, fontWeight: 700, color: TEXT_MUTED, fontFamily: FONT_FAM,
                    textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 8,
                  }}
                >
                  {label}
                </div>
                <input
                  type="number"
                  value={value}
                  onChange={e => set(e.target.value)}
                  placeholder={placeholder}
                  style={{
                    width: "100%",
                    height: 52,
                    borderRadius: 4,
                    border: `2px solid #E5E4EA`,
                    padding: "0 12px",
                    fontSize: 20,
                    fontWeight: 600,
                    fontFamily: FONT_FAM,
                    color: TEXT_DARK,
                    backgroundColor: "#FFFFFF",
                    boxSizing: "border-box",
                    outline: "none",
                  }}
                  onFocus={e => (e.target.style.borderColor = BRAND_BLUE)}
                  onBlur={e => (e.target.style.borderColor = "#E5E4EA")}
                />
              </div>
            ))}
          </div>
        </section>

        {/* Position */}
        <section style={{ padding: "20px 0 24px", borderTop: `2px solid ${BRAND_BLUE}` }}>
          <div
            style={{
              fontSize: 16, fontWeight: 700, color: TEXT_DARK, fontFamily: FONT_FAM,
              textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 16,
            }}
          >
            Position
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            {[
              { label: "Bearing (°)", value: bearing, set: setBearing, placeholder: "0–360", min: 0, max: 360 },
              { label: "Altitude AGL (m)", value: altitude, set: setAltitude, placeholder: "e.g. 120", min: 0, max: 9999 },
            ].map(({ label, value, set, placeholder, min, max }) => (
              <div key={label}>
                <div
                  style={{
                    fontSize: 12, fontWeight: 700, color: TEXT_MUTED, fontFamily: FONT_FAM,
                    textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 8,
                  }}
                >
                  {label}
                </div>
                <input
                  type="number"
                  value={value}
                  min={min}
                  max={max}
                  onChange={e => set(e.target.value)}
                  placeholder={placeholder}
                  style={{
                    width: "100%",
                    height: 52,
                    borderRadius: 4,
                    border: `2px solid #E5E4EA`,
                    padding: "0 12px",
                    fontSize: 20,
                    fontWeight: 600,
                    fontFamily: FONT_FAM,
                    color: TEXT_DARK,
                    backgroundColor: "#FFFFFF",
                    boxSizing: "border-box",
                    outline: "none",
                  }}
                  onFocus={e => (e.target.style.borderColor = BRAND_BLUE)}
                  onBlur={e => (e.target.style.borderColor = "#E5E4EA")}
                />
              </div>
            ))}
          </div>
          {/* Bearing visual hint */}
          <div
            style={{
              marginTop: 12,
              padding: "12px 16px",
              backgroundColor: `${BRAND_BLUE}0D`,
              borderRadius: 4,
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <div
              style={{
                width: 32, height: 32, borderRadius: "50%",
                border: `2px solid ${BRAND_BLUE}`,
                display: "flex", alignItems: "center", justifyContent: "center",
                flexShrink: 0,
                position: "relative",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  width: 2,
                  height: 12,
                  backgroundColor: BRAND_BLUE,
                  borderRadius: 1,
                  bottom: "50%",
                  left: "50%",
                  transformOrigin: "bottom center",
                  transform: `translateX(-50%) rotate(${Number(bearing) || 0}deg)`,
                }}
              />
            </div>
            <span style={{ fontSize: 14, fontWeight: 600, color: BRAND_BLUE, fontFamily: FONT_FAM }}>
              {Number(bearing) || 0}° · {
                ["N","NNE","NE","ENE","E","ESE","SE","SSE","S","SSW","SW","WSW","W","WNW","NW","NNW","N"][
                  Math.round((Number(bearing) || 0) / 22.5) % 16
                ]
              }
            </span>
          </div>
        </section>

        <div style={stickyFooter}>
          <SecondaryButton onClick={() => setStep("review")}>Cancel</SecondaryButton>
          <PrimaryButton onClick={() => setStep("review")}>Save</PrimaryButton>
        </div>
      </div>
    );
  }

  // ── Submitted confirmation ──────────────────────────────────────────────
  const submittedAt = new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }) + " Z";
  const classColor = CC[classification] || TEXT_MUTED;
  const rows = [
    { label: "Drone Type",      value: droneType },
    { label: "Confidence",      value: `${AI.confidence}%` },
    { label: "Classification",  value: classification,      color: classColor },
    { label: "Latitude",        value: `${lat}°N` },
    { label: "Longitude",       value: `${lng}°E` },
    { label: "Bearing",         value: `${bearing}°` },
    { label: "Altitude AGL",    value: `${altitude} m` },
    { label: "Filed at",        value: submittedAt },
  ];

  return (
    <div style={{ ...pageWrap, paddingTop: 0 }}>

      {/* ── Hero stamp ── */}
      <div
        style={{
          background: `linear-gradient(160deg, ${ACCENT_GREEN}18 0%, ${ACCENT_GREEN}06 100%)`,
          borderBottom: `2px solid ${ACCENT_GREEN}40`,
          padding: "32px 20px 24px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 12,
          fontFamily: FONT_FAM,
        }}
      >
        <div
          style={{
            width: 64, height: 64, borderRadius: "50%",
            backgroundColor: ACCENT_GREEN,
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: `0 0 0 8px ${ACCENT_GREEN}28`,
          }}
        >
          <CheckCircle2 style={{ width: 34, height: 34, color: "#fff", strokeWidth: 2.5 }} />
        </div>
        <div style={{ fontSize: 12, fontWeight: 700, color: ACCENT_GREEN, textTransform: "uppercase", letterSpacing: "0.1em" }}>
          SITREP Filed
        </div>
        <div style={{ fontSize: 28, fontWeight: 800, color: TEXT_DARK, letterSpacing: "-0.01em" }}>
          {droneType}
        </div>
        <div
          style={{
            padding: "4px 16px",
            borderRadius: 20,
            backgroundColor: classColor,
            color: "#fff",
            fontSize: 12,
            fontWeight: 700,
            textTransform: "uppercase",
            letterSpacing: "0.06em",
          }}
        >
          {classification}
        </div>
      </div>

      {/* ── Data rows ── */}
      <div style={{ padding: "4px 20px 120px", fontFamily: FONT_FAM }}>
        {rows.map(({ label, value, color }, i) => (
          <div
            key={label}
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              paddingTop: 16,
              paddingBottom: 16,
              borderBottom: i < rows.length - 1 ? "1px solid #EEEDF2" : "none",
            }}
          >
            <span style={{ fontSize: 12, fontWeight: 600, color: TEXT_MUTED, textTransform: "uppercase", letterSpacing: "0.05em" }}>
              {label}
            </span>
            <span style={{ fontSize: 16, fontWeight: 700, color: color || TEXT_DARK }}>
              {value}
            </span>
          </div>
        ))}
      </div>

      <div style={stickyFooter}>
        <PrimaryButton onClick={onDone}>Done</PrimaryButton>
      </div>
    </div>
  );
}

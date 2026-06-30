/**
 * Atmos Hydra — Premium 3D Map Marker System
 *
 * High-fidelity SVG markers with:
 *   - Photorealistic metallic/carbon-fiber materials
 *   - Animated rotor discs with motion blur
 *   - State-driven glow, pulse, scan rings
 *   - Altitude stalks with dash animation
 *   - 2D (top-down) and 3D (isometric) variants
 *
 * Chart-token palette only (no black for markers). Figtree font. 4px grid.
 */
import React, { useState, useId } from "react";

// ===== SHARED TYPES =====
export type DroneMarkerState = "Unknown" | "Detected" | "Confirmed" | "Lost" | "Neutralized" | "Escaped";
export type DroneAllegiance = "Friendly" | "Hostile" | "Unknown";
export type MarkerSize = 20 | 24 | 32 | 40;

export type CDType = "Dome" | "Cone" | "Bubble";
export type CDStatus = "Available" | "Deploying" | "Active" | "Cooldown" | "Disabled";
export type CDOrientation = "N" | "E" | "S" | "W";

// ===== STATE COLOR MAPPINGS =====
function droneStateColors(state: DroneMarkerState) {
  switch (state) {
    case "Unknown":     return { body: "var(--chart-slate)", ring: "var(--chart-slate)", ringOp: 0.35, dash: "3 3", badge: null };
    case "Detected":    return { body: "var(--chart-amber)", ring: "var(--chart-amber)", ringOp: 0.5,  dash: "none", badge: null };
    case "Confirmed":   return { body: "var(--chart-red)",   ring: "var(--chart-red)",   ringOp: 0.55, dash: "none", badge: null };
    case "Lost":        return { body: "var(--muted-foreground)", ring: "var(--muted-foreground)", ringOp: 0.3, dash: "4 2", badge: null };
    case "Neutralized": return { body: "var(--chart-green)", ring: "var(--chart-green)", ringOp: 0.4,  dash: "none", badge: "slash" };
    case "Escaped":     return { body: "var(--chart-red)",   ring: "var(--chart-red)",   ringOp: 0.35, dash: "none", badge: "arrow-out" };
  }
}

function cdStatusColors(status: CDStatus) {
  // All engaged CDs use green (#17B26A), non-engaged use grey
  switch (status) {
    case "Available":  return { accent: "#6B7280", ring: "#6B7280", ringOp: 0.3,  dash: "none", glow: false, progress: false };
    case "Deploying":  return { accent: "#17B26A", ring: "#17B26A", ringOp: 0.55, dash: "4 3",  glow: false, progress: true  };
    case "Active":     return { accent: "#17B26A", ring: "#17B26A", ringOp: 0.7,  dash: "none", glow: true,  progress: false };
    case "Cooldown":   return { accent: "#6B7280", ring: "#6B7280", ringOp: 0.35, dash: "none", glow: false, progress: false };
    case "Disabled":   return { accent: "#6B7280", ring: "#6B7280", ringOp: 0.2,  dash: "none", glow: false, progress: false };
  }
}

function allegColor(a: DroneAllegiance) {
  return a === "Hostile" ? "var(--chart-red)" : a === "Friendly" ? "#17B26A" : "#FBBF24";
}

// ===== SHARED SVG DEFS =====
function PremiumDefs({ id }: { id: string }) {
  return (
    <defs>
      {/* Contact shadow */}
      <filter id={`${id}-sh`} x="-50%" y="-30%" width="200%" height="200%">
        <feDropShadow dx="0" dy="1.5" stdDeviation="2" floodColor="rgba(16,24,40,0.22)" />
      </filter>
      <filter id={`${id}-sh-hover`} x="-50%" y="-30%" width="200%" height="200%">
        <feDropShadow dx="0" dy="3" stdDeviation="4" floodColor="rgba(16,24,40,0.30)" />
      </filter>
      {/* Glow filter */}
      <filter id={`${id}-glow`} x="-80%" y="-80%" width="260%" height="260%">
        <feGaussianBlur stdDeviation="3" result="blur" />
        <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
      </filter>
      {/* Carbon fiber body — dark sophisticated gradient */}
      <linearGradient id={`${id}-carbon`} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#3b4252" />
        <stop offset="35%" stopColor="#2e3440" />
        <stop offset="70%" stopColor="#242933" />
        <stop offset="100%" stopColor="#1a1e26" />
      </linearGradient>
      {/* Carbon top face (lighter) */}
      <linearGradient id={`${id}-carbon-top`} x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#4c566a" />
        <stop offset="100%" stopColor="#3b4252" />
      </linearGradient>
      {/* Carbon side face (darker) */}
      <linearGradient id={`${id}-carbon-side`} x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#2e3440" />
        <stop offset="100%" stopColor="#1a1e26" />
      </linearGradient>
      {/* Brushed aluminium arm */}
      <linearGradient id={`${id}-alu`} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#d8dee9" />
        <stop offset="40%" stopColor="#b8c4d4" />
        <stop offset="100%" stopColor="#8fa0b8" />
      </linearGradient>
      {/* Rotor disc — translucent motion-blur */}
      <radialGradient id={`${id}-rotor`} cx="50%" cy="50%">
        <stop offset="0%" stopColor="rgba(216,222,233,0.65)" />
        <stop offset="60%" stopColor="rgba(216,222,233,0.20)" />
        <stop offset="100%" stopColor="rgba(216,222,233,0.04)" />
      </radialGradient>
      {/* Glass sensor lens */}
      <radialGradient id={`${id}-lens`} cx="35%" cy="30%">
        <stop offset="0%" stopColor="rgba(255,255,255,0.7)" />
        <stop offset="40%" stopColor="rgba(148,163,184,0.45)" />
        <stop offset="100%" stopColor="rgba(71,85,105,0.55)" />
      </radialGradient>
      {/* Metal ring highlight */}
      <linearGradient id={`${id}-ring-hl`} x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="rgba(255,255,255,0.3)" />
        <stop offset="100%" stopColor="rgba(255,255,255,0.05)" />
      </linearGradient>
    </defs>
  );
}

// ===== BACKDROP HALO FOR MAP CONTRAST =====
function MarkerBackdrop({ size, color }: { size: number; color?: string }) {
  return (
    <div style={{
      position: "absolute",
      top: "50%", left: "50%",
      width: size * 1.6, height: size * 1.6,
      transform: "translate(-50%, -50%)",
      borderRadius: "50%",
      backgroundColor: color || "var(--background)",
      opacity: 0.18,
      pointerEvents: "none",
      zIndex: 0,
    }} />
  );
}

// ===============================================================
//  DRONE MARKER — SOLID TRIANGLE SHAPE (tip = direction of movement)
//  Color = allegiance (Red=Hostile, Yellow=Unclassified, Green=Friendly)
// ===============================================================
export function DroneMarkerTopDown({
  state, allegiance, size = 32, heading = 0, headingIndicator = false, animateIn = false,
}: {
  state: DroneMarkerState;
  allegiance: DroneAllegiance;
  size?: MarkerSize;
  heading?: number;
  headingIndicator?: boolean;
  animateIn?: boolean;
}) {
  const sc = droneStateColors(state);
  const ac = allegColor(allegiance);
  const isDown = state === "Neutralized" || state === "Lost";
  const bodyOp = isDown ? 0.45 : 1;

  return (
    <div
      style={{
        width: size, height: size,
        cursor: "pointer",
        position: "relative",
      }}
    >
      <svg viewBox="0 0 40 40" width={size} height={size} xmlns="http://www.w3.org/2000/svg">
        {/* Outer pulse ring */}
        {!isDown && (
          <circle cx="20" cy="20" r="18" fill="none" stroke={ac} strokeWidth="1.2" opacity="0.3" strokeDasharray={sc.dash}>
            {state === "Detected" && <animate attributeName="r" values="16;19;16" dur="1.5s" repeatCount="indefinite" />}
            {state === "Confirmed" && <animate attributeName="r" values="16;19;16" dur="1s" repeatCount="indefinite" />}
          </circle>
        )}

        {/* Shadow */}
        <ellipse cx="20" cy="36" rx="8" ry="2" fill="rgba(0,0,0,0.2)" />

        {/* Solid triangle body — tip points in movement direction */}
        <g opacity={bodyOp} transform={`rotate(${heading}, 20, 20)`}>
          <polygon points="20,4 33,34 7,34" fill={ac} stroke="white" strokeWidth="1.5" strokeLinejoin="round" />
          {/* Inner triangle detail */}
          <polygon points="20,12 28,30 12,30" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="0.7" strokeLinejoin="round" />
          {/* Center dot */}
          <circle cx="20" cy="23" r="2" fill="white" opacity="0.8" />
          {/* Heading indicator at tip */}
          {headingIndicator && <line x1="20" y1="4" x2="20" y2="-1" stroke="white" strokeWidth="1.5" opacity="0.8" strokeLinecap="round" />}
        </g>

        {/* Neutralized X */}
        {sc.badge === "slash" && (
          <g>
            <line x1="12" y1="12" x2="28" y2="28" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="28" y1="12" x2="12" y2="28" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        )}

        {/* Escaped arrow */}
        {sc.badge === "arrow-out" && (
          <g transform="translate(28, 2)">
            <polygon points="0,5 5,0 5,2 10,2 10,8 5,8 5,10" fill="white" />
          </g>
        )}
      </svg>
    </div>
  );
}


// ===============================================================
//  DRONE MARKER — ISOMETRIC (3D map mode)
// ===============================================================
export function DroneMarkerIso({
  state, allegiance, size = 32, heading = 0, headingIndicator = true, animateIn = false,
}: {
  state: DroneMarkerState;
  allegiance: DroneAllegiance;
  size?: MarkerSize;
  heading?: number;
  headingIndicator?: boolean;
  animateIn?: boolean;
}) {
  const [hovered, setHovered] = useState(false);
  const uid = useId().replace(/:/g, "");
  const sc = droneStateColors(state);
  const isDown = state === "Neutralized" || state === "Lost";
  const bodyOp = isDown ? 0.45 : 1;
  const rotorSpeed = isDown ? "0s" : "0.35s";

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        width: size, height: size,
        transition: "transform 200ms cubic-bezier(.4,0,.2,1), filter 200ms",
        transform: hovered ? "scale(1.12) translateY(-3px)" : animateIn ? "scale(1.1)" : "scale(1)",
        cursor: "pointer",
        position: "relative",
      }}
    >
      <MarkerBackdrop size={size} color={sc.ring} />
      <svg viewBox="0 0 56 56" width={size} height={size} xmlns="http://www.w3.org/2000/svg" style={{ position: "relative", zIndex: 1 }}>
        <PremiumDefs id={uid} />

        {/* Ground shadow — isometric ellipse */}
        <ellipse cx="28" cy="50" rx="14" ry="4" fill="rgba(16,24,40,0.16)" />

        {/* State ring (isometric) */}
        <ellipse cx="28" cy="32" rx="22" ry="14" fill="none" stroke={sc.ring} strokeWidth="1.2" strokeDasharray={sc.dash} opacity={sc.ringOp} style={{ transition: "all 300ms" }} />

        {/* Hover ring */}
        {hovered && (
          <ellipse cx="28" cy="32" rx="23.5" ry="15" fill="none" stroke={sc.ring} strokeWidth="0.5" opacity="0.3" />
        )}

        {/* Drone body — isometric 3/4 */}
        <g opacity={bodyOp} filter={hovered ? `url(#${uid}-sh-hover)` : `url(#${uid}-sh)`} style={{ transition: "opacity 300ms" }}>
          {/* Arms */}
          <line x1="28" y1="28" x2="11" y2="19" stroke={`url(#${uid}-alu)`} strokeWidth="2.2" strokeLinecap="round" />
          <line x1="28" y1="28" x2="45" y2="19" stroke={`url(#${uid}-alu)`} strokeWidth="2.2" strokeLinecap="round" />
          <line x1="28" y1="28" x2="11" y2="39" stroke={`url(#${uid}-alu)`} strokeWidth="2.2" strokeLinecap="round" />
          <line x1="28" y1="28" x2="45" y2="39" stroke={`url(#${uid}-alu)`} strokeWidth="2.2" strokeLinecap="round" />

          {/* Rotor discs — isometric ellipses with spin */}
          {[[11,19],[45,19],[11,39],[45,39]].map(([cx,cy], i) => (
            <g key={i}>
              <ellipse cx={cx} cy={cy} rx="5.5" ry="3" fill={`url(#${uid}-rotor)`}
                style={rotorSpeed !== "0s" ? {
                  animation: `${i % 2 === 0 ? "rotor-spin" : "rotor-spin-ccw"} ${rotorSpeed} linear infinite`,
                  transformOrigin: `${cx}px ${cy}px`,
                } : {}}
              />
              <ellipse cx={cx} cy={cy} rx="2" ry="1.2" fill={`url(#${uid}-carbon)`} stroke={`url(#${uid}-alu)`} strokeWidth="0.4" />
              <ellipse cx={cx} cy={cy} rx="0.7" ry="0.4" fill="rgba(216,222,233,0.5)" />
            </g>
          ))}

          {/* Body — iso diamond top face */}
          <polygon points="28,21 37,28 28,35 19,28" fill={`url(#${uid}-carbon-top)`} stroke={`url(#${uid}-alu)`} strokeWidth="0.5" />
          {/* Body — left face */}
          <polygon points="19,28 28,35 28,38 19,31" fill={`url(#${uid}-carbon-side)`} stroke="rgba(148,163,184,0.12)" strokeWidth="0.3" />
          {/* Body — right face */}
          <polygon points="37,28 28,35 28,38 37,31" fill={`url(#${uid}-carbon)`} stroke="rgba(148,163,184,0.12)" strokeWidth="0.3" />

          {/* Panel line detail on top face */}
          <line x1="23" y1="25" x2="33" y2="31" stroke="rgba(216,222,233,0.08)" strokeWidth="0.3" />

          {/* Glass sensor lens */}
          <ellipse cx="28" cy="27" rx="3.2" ry="2" fill={`url(#${uid}-lens)`} stroke="rgba(255,255,255,0.35)" strokeWidth="0.3" />

          {/* LED allegiance dot */}
          <circle cx="28" cy="23" r="1.2" fill={allegColor(allegiance)}>
            {!isDown && <animate attributeName="opacity" values="1;0.4;1" dur="2s" repeatCount="indefinite" />}
          </circle>
        </g>

        {/* Heading indicator */}
        {headingIndicator && (
          <g transform={`rotate(${heading}, 28, 28)`} style={{ transition: "transform 700ms ease" }}>
            <polygon points="28,7 26,12.5 30,12.5" fill={sc.body} opacity="0.75" />
          </g>
        )}

        {/* Neutralized slash */}
        {sc.badge === "slash" && (
          <g>
            <line x1="20" y1="22" x2="36" y2="38" stroke="var(--chart-green)" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="36" y1="22" x2="20" y2="38" stroke="var(--chart-green)" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        )}

        {/* Escaped arrow */}
        {sc.badge === "arrow-out" && (
          <g transform="translate(38, 7)">
            <polygon points="0,5 5,0 5,2.5 10,2.5 10,7.5 5,7.5 5,10" fill="var(--chart-red)" />
          </g>
        )}
      </svg>
    </div>
  );
}


// ===============================================================
//  COUNTER-DRONE MARKER — SOLID HEXAGON (highly visible, distinct from drone diamond)
//  Color = allegiance (Cyan accent for status). Shape = hexagon for all CD types.
//  Type distinction via inner icon: Dome = ring, Cone = chevron, Bubble = crosshair
// ===============================================================
export function CounterDroneMarkerTopDown({
  type, status, size = 32, orientation = "N", allegiance = "Friendly",
}: {
  type: CDType;
  status: CDStatus;
  size?: MarkerSize;
  orientation?: CDOrientation;
  allegiance?: DroneAllegiance;
}) {
  const sc = cdStatusColors(status);
  const isEngaged = status === "Active" || status === "Deploying";
  const cdColor = isEngaged ? "#17B26A" : "#6B7280";
  const orientDeg = orientation === "N" ? 0 : orientation === "E" ? 90 : orientation === "S" ? 180 : 270;
  const isDisabled = status === "Disabled";
  const bodyOp = isDisabled ? 0.35 : isEngaged ? 1 : 0.55;

  /* Jammer = hexagon, Hardkill (Bubble) = octagon */
  const hex = "20,4 33.86,12 33.86,28 20,36 6.14,28 6.14,12";
  const hexInner = "20,10 28.66,15 28.66,25 20,30 11.34,25 11.34,15";
  /* Regular octagon (8 sides) for hardkill */
  const oct = "20,4 31.3,8.7 36,20 31.3,31.3 20,36 8.7,31.3 4,20 8.7,8.7";
  const octInner = "20,9 27.8,12.2 31,20 27.8,27.8 20,31 12.2,27.8 9,20 12.2,12.2";
  const isHardkill = type === "Bubble";
  const shape = isHardkill ? oct : hex;
  const shapeInner = isHardkill ? octInner : hexInner;

  return (
    <div
      style={{
        width: size, height: size,
        cursor: "pointer",
        position: "relative",
      }}
    >
      <svg viewBox="0 0 40 40" width={size} height={size} xmlns="http://www.w3.org/2000/svg">
        {(sc.glow || sc.progress) && (
          <circle cx="20" cy="20" r="18" fill="none" stroke={sc.accent} strokeWidth="1" opacity="0.35">
            <animate attributeName="r" values="17;19;17" dur={sc.glow ? "2s" : "1.2s"} repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.35;0.15;0.35" dur={sc.glow ? "2s" : "1.2s"} repeatCount="indefinite" />
          </circle>
        )}

        {/* Shadow */}
        <ellipse cx="20" cy="37" rx="8" ry="2" fill="rgba(0,0,0,0.2)" />

        {/* Body — hexagon (jammer) or octagon (hardkill) */}
        <g opacity={bodyOp}>
          <polygon points={shape} fill={cdColor} stroke="white" strokeWidth="1.5" strokeLinejoin="round" />
          {/* Inner shape outline */}
          <polygon points={shapeInner} fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="0.8" strokeLinejoin="round" />

          {/* Type-specific inner icon */}
          {type === "Dome" && (
            <g>
              {/* Dome = concentric rings */}
              <circle cx="20" cy="20" r="5.5" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="0.8" />
              <circle cx="20" cy="20" r="3" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="0.6" />
              <circle cx="20" cy="20" r="2" fill="white" opacity="0.7" />
            </g>
          )}
          {type === "Cone" && (
            <g transform={`rotate(${orientDeg}, 20, 20)`}>
              {/* Cone = upward chevron */}
              <polyline points="13,25 20,13 27,25" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.8" />
            </g>
          )}
          {type === "Bubble" && (
            <g>
              {/* Hardkill = crosshair (target reticle) */}
              <circle cx="20" cy="20" r="5.5" fill="none" stroke="white" strokeWidth="1" opacity="0.7" />
              <line x1="20" y1="12" x2="20" y2="16" stroke="white" strokeWidth="1.2" opacity="0.7" />
              <line x1="20" y1="24" x2="20" y2="28" stroke="white" strokeWidth="1.2" opacity="0.7" />
              <line x1="12" y1="20" x2="16" y2="20" stroke="white" strokeWidth="1.2" opacity="0.7" />
              <line x1="24" y1="20" x2="28" y2="20" stroke="white" strokeWidth="1.2" opacity="0.7" />
              <circle cx="20" cy="20" r="1.5" fill="white" opacity="0.6" />
            </g>
          )}
        </g>

        {/* Status accent — small colored dot at bottom of hexagon */}
        <circle cx="20" cy="33" r="2" fill={sc.accent} stroke="white" strokeWidth="0.5">
          {!isDisabled && <animate attributeName="opacity" values="1;0.5;1" dur="2s" repeatCount="indefinite" />}
        </circle>

        {/* Disabled state — no X overlay, just dimmed opacity */}
      </svg>
    </div>
  );
}


// ===============================================================
//  COUNTER-DRONE MARKER — ISOMETRIC (3D map mode)
// ===============================================================
export function CounterDroneMarkerIso({
  type, status, size = 32, orientation = "N",
}: {
  type: CDType;
  status: CDStatus;
  size?: MarkerSize;
  orientation?: CDOrientation;
}) {
  const [hovered, setHovered] = useState(false);
  const uid = useId().replace(/:/g, "");
  const sc = cdStatusColors(status);
  const orientDeg = orientation === "N" ? 0 : orientation === "E" ? 90 : orientation === "S" ? 180 : 270;

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        width: size, height: size,
        transition: "transform 200ms cubic-bezier(.4,0,.2,1), filter 200ms",
        transform: hovered ? "scale(1.1)" : "scale(1)",
        cursor: "pointer",
        position: "relative",
      }}
    >
      <MarkerBackdrop size={size} color={sc.ring} />
      <svg viewBox="0 0 56 56" width={size} height={size} xmlns="http://www.w3.org/2000/svg" style={{ position: "relative", zIndex: 1 }}>
        <PremiumDefs id={uid} />

        {/* Ground shadow */}
        <ellipse cx="28" cy="50" rx="12" ry="3.5" fill="rgba(16,24,40,0.14)" />

        {/* Status ring (iso) */}
        <ellipse cx="28" cy="34" rx="22" ry="14" fill="none" stroke={sc.ring} strokeWidth="1.2" strokeDasharray={sc.dash} opacity={sc.ringOp} style={{ transition: "all 300ms" }}>
          {sc.progress && <animate attributeName="stroke-dashoffset" values="0;-30" dur="1.2s" repeatCount="indefinite" />}
        </ellipse>

        {/* Active glow */}
        {sc.glow && (
          <ellipse cx="28" cy="34" rx="23" ry="15" fill="none" stroke={sc.accent} strokeWidth="0.7" opacity="0.3" style={{ animation: "cd-glow-breathe 2.5s ease infinite" }} />
        )}

        {hovered && (
          <ellipse cx="28" cy="34" rx="23.5" ry="15.5" fill="none" stroke={sc.accent} strokeWidth="0.5" opacity="0.3" />
        )}

        <g filter={hovered ? `url(#${uid}-sh-hover)` : `url(#${uid}-sh)`}>
          {type === "Dome" && (
            <g>
              {/* Cylindrical base */}
              <ellipse cx="28" cy="38" rx="10" ry="5" fill={`url(#${uid}-carbon-side)`} stroke={`url(#${uid}-alu)`} strokeWidth="0.5" />
              <rect x="18" y="30" width="20" height="8" fill={`url(#${uid}-carbon-side)`} />
              <ellipse cx="28" cy="30" rx="10" ry="5" fill={`url(#${uid}-carbon-top)`} stroke={`url(#${uid}-alu)`} strokeWidth="0.6" />
              {/* Dome top */}
              <path d="M18,30 C18,22 38,22 38,30" fill={`url(#${uid}-carbon-top)`} stroke={`url(#${uid}-alu)`} strokeWidth="0.5" />
              {/* Metal detail band */}
              <ellipse cx="28" cy="30" rx="8" ry="4" fill="none" stroke={`url(#${uid}-alu)`} strokeWidth="0.8" />
              {/* EM field rings */}
              <ellipse cx="28" cy="34" rx="14" ry="7" fill="none" stroke={sc.accent} strokeWidth="0.4" opacity="0.3" strokeDasharray="5 3" style={sc.glow ? { animation: "scan-sweep 3s linear infinite" } : {}} />
              {/* Lens on top */}
              <ellipse cx="28" cy="26" rx="2.8" ry="1.6" fill={`url(#${uid}-lens)`} stroke="rgba(255,255,255,0.3)" strokeWidth="0.3" />
              {/* Active glow beacon */}
              {sc.glow && <ellipse cx="28" cy="26" rx="1.2" ry="0.7" fill={sc.accent} opacity="0.6" style={{ animation: "beacon-glow 1.5s ease infinite" }} />}
            </g>
          )}

          {type === "Cone" && (
            <g transform={`rotate(${orientDeg}, 28, 34)`}>
              {/* Base pedestal */}
              <ellipse cx="28" cy="40" rx="7" ry="3.5" fill={`url(#${uid}-carbon-side)`} stroke={`url(#${uid}-alu)`} strokeWidth="0.5" />
              <rect x="21" y="36" width="14" height="4" fill={`url(#${uid}-carbon-side)`} />
              <ellipse cx="28" cy="36" rx="7" ry="3.5" fill={`url(#${uid}-carbon-top)`} stroke={`url(#${uid}-alu)`} strokeWidth="0.5" />
              {/* Horn antenna */}
              <polygon points="24,36 28,12 32,36" fill={`url(#${uid}-carbon-top)`} stroke={`url(#${uid}-alu)`} strokeWidth="0.5" strokeLinejoin="round" />
              <polygon points="24,36 28,12 28,14 25,36" fill={`url(#${uid}-carbon-side)`} opacity="0.8" />
              {/* Facing notch */}
              <path d="M26,16 L28,10 L30,16" fill="none" stroke={sc.accent} strokeWidth="1" strokeLinecap="round" />
              {/* Aperture */}
              <ellipse cx="28" cy="22" rx="2" ry="3" fill={`url(#${uid}-lens)`} stroke="rgba(255,255,255,0.2)" strokeWidth="0.3" />
              {/* Band detail */}
              <line x1="25" y1="28" x2="31" y2="28" stroke={`url(#${uid}-alu)`} strokeWidth="0.5" />
            </g>
          )}

          {type === "Bubble" && (
            <g>
              {/* Puck body */}
              <ellipse cx="28" cy="36" rx="10" ry="5" fill={`url(#${uid}-carbon-side)`} stroke={`url(#${uid}-alu)`} strokeWidth="0.5" />
              <rect x="18" y="32" width="20" height="4" fill={`url(#${uid}-carbon-side)`} />
              <ellipse cx="28" cy="32" rx="10" ry="5" fill={`url(#${uid}-carbon-top)`} stroke={`url(#${uid}-alu)`} strokeWidth="0.6" />
              {/* Inner ring */}
              <ellipse cx="28" cy="32" rx="6" ry="3" fill="none" stroke={`url(#${uid}-alu)`} strokeWidth="0.7" />
              {/* Thruster pods */}
              {[[19,34],[37,34],[28,28],[28,40]].map(([cx,cy], i) => (
                <ellipse key={i} cx={cx} cy={cy} rx="2.5" ry="1.5" fill={`url(#${uid}-carbon)`} stroke={sc.accent} strokeWidth="0.4" />
              ))}
              {/* Lens */}
              <ellipse cx="28" cy="32" rx="2" ry="1.2" fill={`url(#${uid}-lens)`} stroke="rgba(255,255,255,0.3)" strokeWidth="0.3" />
              {/* Active thruster glow */}
              {sc.glow && [[19,34],[37,34],[28,28],[28,40]].map(([cx,cy], i) => (
                <ellipse key={`g${i}`} cx={cx} cy={cy} rx="1" ry="0.6" fill={sc.accent} opacity="0.5">
                  <animate attributeName="opacity" values="0.5;0.15;0.5" dur="1s" begin={`${i * 0.25}s`} repeatCount="indefinite" />
                </ellipse>
              ))}
            </g>
          )}
        </g>

        {/* Disabled strike */}
        {status === "Disabled" && (
          <line x1="16" y1="22" x2="40" y2="44" stroke="var(--muted-foreground)" strokeWidth="2" strokeLinecap="round" />
        )}
      </svg>
    </div>
  );
}


// ===============================================================
//  UNIFIED MARKER WRAPPERS — auto-select TopDown vs Iso
// ===============================================================

export function DroneMarker({
  mode, state, allegiance, size = 32, heading = 0, headingIndicator, animateIn,
}: {
  mode: "2D" | "3D";
  state: DroneMarkerState;
  allegiance: DroneAllegiance;
  size?: MarkerSize;
  heading?: number;
  headingIndicator?: boolean;
  animateIn?: boolean;
}) {
  if (mode === "3D") {
    return <DroneMarkerIso state={state} allegiance={allegiance} size={size} heading={heading} headingIndicator={headingIndicator ?? true} animateIn={animateIn} />;
  }
  return <DroneMarkerTopDown state={state} allegiance={allegiance} size={size} heading={heading} headingIndicator={headingIndicator ?? false} animateIn={animateIn} />;
}

export function CounterDroneMarker({
  mode, type, status, size = 32, orientation = "N",
}: {
  mode: "2D" | "3D";
  type: CDType;
  status: CDStatus;
  size?: MarkerSize;
  orientation?: CDOrientation;
}) {
  if (mode === "3D") {
    return <CounterDroneMarkerIso type={type} status={status} size={size} orientation={orientation} />;
  }
  return <CounterDroneMarkerTopDown type={type} status={status} size={size} orientation={orientation} />;
}
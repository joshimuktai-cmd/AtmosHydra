/**
 * EWWavesShowcasePage — Comprehensive EW wave catalogue.
 * Every wave type has dedicated 2D (top-down) and 3D (perspective) animated views.
 * All waves rendered in green (#17B26A). Glass-morphism dark UI.
 */

import React, { useState } from "react";

const FG = "'Figtree', sans-serif";
const BG = "#080B11";
const G = "#17B26A";
const G3 = "#4ade80";
const GLASS = "rgba(255,255,255,0.03)";
const GB = "rgba(255,255,255,0.06)";
const DIM = "rgba(255,255,255,0.4)";
const RED = "#F04438";
const AMBER = "#F59E0B";
const HEX = "40,8 67.7,24 67.7,56 40,72 12.3,56 12.3,24";
const OCT = "40,8 62.6,17.4 72,40 62.6,62.6 40,72 17.4,62.6 8,40 17.4,17.4";

function MiniHex({ size = 8 }: { size?: number }) {
  return <svg viewBox="0 0 12 14" width={size} height={size} style={{ flexShrink: 0 }}><polygon points="6,0 12,3.5 12,10.5 6,14 0,10.5 0,3.5" fill={G} /></svg>;
}

function CDHex({ cx, cy, r = 7 }: { cx: number; cy: number; r?: number }) {
  const pts = Array.from({ length: 6 }).map((_, i) => {
    const a = (Math.PI / 3) * i - Math.PI / 2;
    return `${cx + r * Math.cos(a)},${cy + r * Math.sin(a)}`;
  }).join(" ");
  const ri = r * 0.55;
  const inner = Array.from({ length: 6 }).map((_, i) => {
    const a = (Math.PI / 3) * i - Math.PI / 2;
    return `${cx + ri * Math.cos(a)},${cy + ri * Math.sin(a)}`;
  }).join(" ");
  return <g><polygon points={pts} fill={G} stroke="rgba(255,255,255,0.25)" strokeWidth="0.8" strokeLinejoin="round" /><polygon points={inner} fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="0.4" strokeLinejoin="round" /><circle cx={cx} cy={cy} r={r * 0.2} fill="white" opacity="0.6" /></g>;
}

function Target({ cx, cy }: { cx: number; cy: number }) {
  return <polygon points={`${cx},${cy - 6} ${cx + 5},${cy + 4} ${cx - 5},${cy + 4}`} fill={RED} opacity="0.8" />;
}

/* ═══════════════════════════════════════════════════════════ */
/*  2D + 3D WAVE SCENES                                        */
/* ═══════════════════════════════════════════════════════════ */

/* ── HF Radio ── */
function HF2D() {
  return <svg viewBox="0 0 220 140" width="100%">
    {[20, 38, 56, 74].map((r, i) => <circle key={i} cx="50" cy="70" r={r} fill="none" stroke={G} strokeWidth="0.7" opacity="0.2">
      <animate attributeName="r" values={`${r};${r + 6};${r}`} dur={`${3 + i * 0.5}s`} repeatCount="indefinite" />
      <animate attributeName="opacity" values="0.25;0.08;0.25" dur={`${3 + i * 0.5}s`} repeatCount="indefinite" />
    </circle>)}
    {/* Skywave arc */}
    <path d="M50,70 Q110,0 190,50" fill="none" stroke={G3} strokeWidth="1" strokeDasharray="4 3" opacity="0.35">
      <animate attributeName="stroke-dashoffset" values="0;-14" dur="2s" repeatCount="indefinite" />
    </path>
    <CDHex cx={50} cy={70} r={7} />
    <Target cx={190} cy={50} />
    <text x="110" y="135" textAnchor="middle" style={{ fontSize: 8, fill: DIM, fontFamily: FG }}>Skywave propagation — over-the-horizon</text>
  </svg>;
}
function HF3D() {
  return <svg viewBox="0 0 220 140" width="100%">
    <defs><radialGradient id="hf3"><stop offset="0%" stopColor={G} stopOpacity="0.12" /><stop offset="100%" stopColor={G} stopOpacity="0" /></radialGradient></defs>
    <path d="M30,110 Q30,20 110,15 Q190,10 200,110" fill="url(#hf3)" stroke={G} strokeWidth="0.7" opacity="0.4" />
    {/* Skywave arc in 3D */}
    <path d="M50,110 Q90,-10 190,40" fill="none" stroke={G3} strokeWidth="1" strokeDasharray="4 3" opacity="0.3">
      <animate attributeName="stroke-dashoffset" values="0;-14" dur="2s" repeatCount="indefinite" />
    </path>
    <ellipse cx="110" cy="110" rx="80" ry="12" fill="none" stroke={G} strokeWidth="0.6" opacity="0.25" />
    {[0, 1].map(i => <ellipse key={i} cx="110" cy="110" rx={50 + i * 30} ry={8 + i * 4} fill="none" stroke={G} strokeWidth="0.5" opacity="0.15">
      <animate attributeName="opacity" values="0.2;0.06;0.2" dur={`${2 + i * 0.6}s`} repeatCount="indefinite" />
    </ellipse>)}
    <CDHex cx={50} cy={110} r={6} />
    <Target cx={190} cy={40} />
    <text x="110" y="135" textAnchor="middle" style={{ fontSize: 8, fill: DIM, fontFamily: FG }}>Huge dome + skywave path bending upward</text>
  </svg>;
}

/* ── VHF ── */
function VHF2D() {
  return <svg viewBox="0 0 220 140" width="100%">
    {[18, 34, 50].map((r, i) => <circle key={i} cx="50" cy="70" r={r} fill="none" stroke={G} strokeWidth="0.8" opacity="0.22">
      <animate attributeName="r" values={`${r};${r + 5};${r}`} dur={`${2.2 + i * 0.4}s`} repeatCount="indefinite" />
    </circle>)}
    {/* Terrain gap (hill blocks part of circle) */}
    <rect x="110" y="50" width="30" height="40" fill={BG} stroke="rgba(255,255,255,0.08)" strokeWidth="0.5" rx="2" />
    <text x="125" y="74" textAnchor="middle" style={{ fontSize: 8, fill: "rgba(255,255,255,0.25)", fontFamily: FG }}>HILL</text>
    <CDHex cx={50} cy={70} r={7} />
    <text x="110" y="135" textAnchor="middle" style={{ fontSize: 8, fill: DIM, fontFamily: FG }}>Medium circles with terrain gaps</text>
  </svg>;
}
function VHF3D() {
  return <svg viewBox="0 0 220 140" width="100%">
    <defs><radialGradient id="vhf3" cx="35%" cy="80%"><stop offset="0%" stopColor={G} stopOpacity="0.12" /><stop offset="100%" stopColor={G} stopOpacity="0" /></radialGradient></defs>
    <path d="M30,105 Q30,50 90,45 Q150,40 170,105" fill="url(#vhf3)" stroke={G} strokeWidth="0.7" opacity="0.4" />
    {/* Hill carving bite */}
    <path d="M130,105 Q145,70 165,75 Q180,78 195,105 Z" fill="#2a1f14" stroke="rgba(255,255,255,0.06)" strokeWidth="0.8" />
    <rect x="148" y="75" width="47" height="30" fill="rgba(0,0,0,0.3)" />
    <text x="172" y="95" textAnchor="middle" style={{ fontSize: 8, fill: RED, fontFamily: FG, fontWeight: 700 }}>GAP</text>
    <ellipse cx="100" cy="105" rx="70" ry="10" fill="none" stroke={G} strokeWidth="0.5" opacity="0.2" />
    <CDHex cx={40} cy={105} r={5} />
    <text x="110" y="135" textAnchor="middle" style={{ fontSize: 8, fill: DIM, fontFamily: FG }}>Short dome with terrain bites</text>
  </svg>;
}

/* ── UHF ── */
function UHF2D() {
  return <svg viewBox="0 0 220 140" width="100%">
    {[22, 40].map((r, i) => <circle key={i} cx="50" cy="80" r={r} fill="none" stroke={G} strokeWidth="0.7" opacity="0.2">
      <animate attributeName="r" values={`${r};${r + 5};${r}`} dur={`${2.5 + i * 0.5}s`} repeatCount="indefinite" />
    </circle>)}
    {/* Satcom uplink line */}
    <line x1="50" y1="80" x2="180" y2="15" stroke={G3} strokeWidth="1.2" opacity="0.5">
      <animate attributeName="opacity" values="0.3;0.6;0.3" dur="1.5s" repeatCount="indefinite" />
    </line>
    <circle r="2.5" fill={G3} opacity="0.6"><animateMotion dur="2s" repeatCount="indefinite" path="M50,80 L180,15" /></circle>
    <CDHex cx={50} cy={80} r={7} />
    {/* Satellite */}
    <rect x="174" y="8" width="12" height="12" rx="2" fill="none" stroke={G3} strokeWidth="0.8" opacity="0.5" />
    <line x1="172" y1="14" x2="168" y2="14" stroke={G3} strokeWidth="0.6" opacity="0.4" />
    <line x1="188" y1="14" x2="192" y2="14" stroke={G3} strokeWidth="0.6" opacity="0.4" />
    <text x="110" y="135" textAnchor="middle" style={{ fontSize: 8, fill: DIM, fontFamily: FG }}>Circles + direct satellite uplink</text>
  </svg>;
}
function UHF3D() {
  return <svg viewBox="0 0 220 140" width="100%">
    <defs><radialGradient id="uhf3" cx="40%" cy="85%"><stop offset="0%" stopColor={G} stopOpacity="0.1" /><stop offset="100%" stopColor={G} stopOpacity="0" /></radialGradient></defs>
    <path d="M30,110 Q30,55 90,50 Q150,45 170,110" fill="url(#uhf3)" stroke={G} strokeWidth="0.6" opacity="0.35" />
    {/* Upward path to space */}
    <line x1="60" y1="110" x2="180" y2="10" stroke={G3} strokeWidth="1" strokeDasharray="3 3" opacity="0.4">
      <animate attributeName="stroke-dashoffset" values="0;-12" dur="1.5s" repeatCount="indefinite" />
    </line>
    <ellipse cx="100" cy="110" rx="70" ry="10" fill="none" stroke={G} strokeWidth="0.5" opacity="0.2" />
    <CDHex cx={50} cy={110} r={5} />
    <rect x="174" y="4" width="10" height="10" rx="2" fill="none" stroke={G3} strokeWidth="0.7" opacity="0.4" />
    <text x="110" y="135" textAnchor="middle" style={{ fontSize: 8, fill: DIM, fontFamily: FG }}>Dome + upward path to satellite</text>
  </svg>;
}

/* ── Microwave ── */
function MW2D() {
  return <svg viewBox="0 0 220 140" width="100%">
    <defs><linearGradient id="mw2" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stopColor={G} stopOpacity="0.2" /><stop offset="100%" stopColor={G} stopOpacity="0.02" /></linearGradient></defs>
    <path d="M35,70 L200,25 L200,115 Z" fill="url(#mw2)" stroke={G} strokeWidth="0.6" opacity="0.5" />
    <line x1="35" y1="70" x2="200" y2="70" stroke={G3} strokeWidth="1.2" opacity="0.6">
      <animateTransform attributeName="transform" type="rotate" values="0 35 70;-20 35 70;20 35 70;0 35 70" dur="3s" repeatCount="indefinite" />
    </line>
    <CDHex cx={35} cy={70} r={7} />
    <Target cx={195} cy={40} />
    <text x="110" y="135" textAnchor="middle" style={{ fontSize: 8, fill: DIM, fontFamily: FG }}>Tight directional wedge / fan</text>
  </svg>;
}
function MW3D() {
  return <svg viewBox="0 0 220 140" width="100%">
    <defs><linearGradient id="mw3" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stopColor={G} stopOpacity="0.18" /><stop offset="100%" stopColor={G} stopOpacity="0.02" /></linearGradient></defs>
    <path d="M30,115 L190,25 L190,115 Z" fill="url(#mw3)" stroke={G} strokeWidth="0.6" opacity="0.5" />
    {[0, 1, 2].map(i => <line key={i} x1="30" y1="115" x2={120 + i * 28} y2={48 + i * 12} stroke={G3} strokeWidth="0.4" opacity="0.2">
      <animate attributeName="opacity" values="0.1;0.35;0.1" dur={`${1.5 + i * 0.5}s`} repeatCount="indefinite" />
    </line>)}
    <ellipse cx="130" cy="115" rx="60" ry="8" fill="none" stroke={G} strokeWidth="0.4" opacity="0.15" />
    <CDHex cx={30} cy={115} r={5} />
    <Target cx={185} cy={30} />
    <text x="110" y="135" textAnchor="middle" style={{ fontSize: 8, fill: DIM, fontFamily: FG }}>3D cone — directional beam</text>
  </svg>;
}

/* ── Infrared ── */
function IR2D() {
  return <svg viewBox="0 0 220 140" width="100%">
    <defs><linearGradient id="ir2" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stopColor={G} stopOpacity="0.18" /><stop offset="100%" stopColor={G} stopOpacity="0.02" /></linearGradient></defs>
    {/* Short narrow cone */}
    <path d="M40,70 L140,50 L140,90 Z" fill="url(#ir2)" stroke={G} strokeWidth="0.5" opacity="0.5" />
    {/* Heat shimmer */}
    {[0, 1, 2].map(i => <circle key={i} cx={90 + i * 15} cy={70 + Math.sin(i) * 5} r="2" fill={G3} opacity="0.2">
      <animate attributeName="opacity" values="0.1;0.4;0.1" dur={`${0.8 + i * 0.3}s`} repeatCount="indefinite" />
      <animate attributeName="cy" values={`${68 + i * 2};${72 + i * 2};${68 + i * 2}`} dur={`${1 + i * 0.2}s`} repeatCount="indefinite" />
    </circle>)}
    <CDHex cx={40} cy={70} r={7} />
    {/* Warm target glow */}
    <circle cx="165" cy="70" r="12" fill={G} opacity="0.05"><animate attributeName="r" values="10;14;10" dur="2s" repeatCount="indefinite" /></circle>
    <Target cx={165} cy={65} />
    <text x="110" y="135" textAnchor="middle" style={{ fontSize: 8, fill: DIM, fontFamily: FG }}>Short cone aimed at warm target</text>
  </svg>;
}
function IR3D() {
  return <svg viewBox="0 0 220 140" width="100%">
    <defs><linearGradient id="ir3" x1="0" y1="1" x2="0.6" y2="0"><stop offset="0%" stopColor={G} stopOpacity="0.15" /><stop offset="100%" stopColor={G} stopOpacity="0.02" /></linearGradient></defs>
    <path d="M35,110 L150,35 L150,85 Z" fill="url(#ir3)" stroke={G} strokeWidth="0.5" opacity="0.45" />
    {/* Heat haze lines */}
    {[0, 1, 2].map(i => <line key={i} x1={80 + i * 20} y1={80 - i * 10} x2={85 + i * 20} y2={75 - i * 10} stroke={G3} strokeWidth="0.8" opacity="0.2">
      <animate attributeName="opacity" values="0.1;0.35;0.1" dur={`${0.7 + i * 0.2}s`} repeatCount="indefinite" />
    </line>)}
    <CDHex cx={35} cy={110} r={5} />
    <circle cx="155" cy="40" r="8" fill={G} opacity="0.04"><animate attributeName="r" values="6;10;6" dur="1.5s" repeatCount="indefinite" /></circle>
    <Target cx={155} cy={38} />
    <text x="110" y="135" textAnchor="middle" style={{ fontSize: 8, fill: DIM, fontFamily: FG }}>Narrow 3D heat-view cone</text>
  </svg>;
}

/* ── Laser / Optical ── */
function Laser2D() {
  return <svg viewBox="0 0 220 140" width="100%">
    <line x1="30" y1="75" x2="190" y2="55" stroke={G} strokeWidth="2" opacity="0.8" />
    <line x1="30" y1="75" x2="190" y2="55" stroke={G3} strokeWidth="7" opacity="0.05">
      <animate attributeName="opacity" values="0.03;0.1;0.03" dur="1s" repeatCount="indefinite" />
    </line>
    <circle r="3" fill={G3} opacity="0.7"><animateMotion dur="1.5s" repeatCount="indefinite" path="M30,75 L190,55" /><animate attributeName="r" values="2;4;2" dur="1.5s" repeatCount="indefinite" /></circle>
    <CDHex cx={30} cy={75} r={7} />
    <Target cx={190} cy={52} />
    <text x="110" y="135" textAnchor="middle" style={{ fontSize: 8, fill: DIM, fontFamily: FG }}>Clean straight line — minimal divergence</text>
  </svg>;
}
function Laser3D() {
  return <svg viewBox="0 0 220 140" width="100%">
    <line x1="30" y1="105" x2="190" y2="30" stroke={G} strokeWidth="1.8" opacity="0.7" />
    <line x1="30" y1="105" x2="190" y2="30" stroke={G3} strokeWidth="6" opacity="0.04">
      <animate attributeName="opacity" values="0.02;0.08;0.02" dur="1.2s" repeatCount="indefinite" />
    </line>
    <circle r="2.5" fill={G3} opacity="0.6"><animateMotion dur="1.8s" repeatCount="indefinite" path="M30,105 L190,30" /></circle>
    {/* Ground plane reference */}
    <line x1="10" y1="115" x2="210" y2="115" stroke="rgba(255,255,255,0.06)" strokeWidth="0.5" />
    <CDHex cx={30} cy={105} r={5} />
    <Target cx={190} cy={27} />
    <text x="110" y="135" textAnchor="middle" style={{ fontSize: 8, fill: DIM, fontFamily: FG }}>Pencil-like 3D beam</text>
  </svg>;
}

/* ── Radar: Pulse ── */
function Pulse2D() {
  return <svg viewBox="0 0 220 120" width="100%">
    {[0, 1, 2].map(i => <circle key={i} cx="40" cy="60" r="15" fill="none" stroke={G} strokeWidth="1">
      <animate attributeName="r" values="12;80" dur="2.2s" begin={`${i * 0.7}s`} repeatCount="indefinite" />
      <animate attributeName="opacity" values="0.5;0" dur="2.2s" begin={`${i * 0.7}s`} repeatCount="indefinite" />
    </circle>)}
    <CDHex cx={40} cy={60} r={8} />
    <Target cx={185} cy={40} />
    {/* Echo return */}
    <circle cx="185" cy="40" r="4" fill="none" stroke={G3} strokeWidth="0.8" opacity="0">
      <animate attributeName="opacity" values="0;0.5;0" dur="2.2s" repeatCount="indefinite" />
      <animate attributeName="r" values="4;12;4" dur="2.2s" repeatCount="indefinite" />
    </circle>
  </svg>;
}
function Pulse3D() {
  return <svg viewBox="0 0 220 120" width="100%">
    {/* Expanding spherical pulses shown as ellipses */}
    {[0, 1, 2].map(i => <g key={i}>
      <ellipse cx="50" cy="85" rx="15" ry="6" fill="none" stroke={G} strokeWidth="0.8">
        <animate attributeName="rx" values="12;80" dur="2.2s" begin={`${i * 0.7}s`} repeatCount="indefinite" />
        <animate attributeName="ry" values="5;30" dur="2.2s" begin={`${i * 0.7}s`} repeatCount="indefinite" />
        <animate attributeName="opacity" values="0.4;0" dur="2.2s" begin={`${i * 0.7}s`} repeatCount="indefinite" />
      </ellipse>
    </g>)}
    <line x1="50" y1="85" x2="50" y2="45" stroke={G} strokeWidth="0.4" opacity="0.2" strokeDasharray="2 2" />
    <CDHex cx={50} cy={85} r={6} />
    <Target cx={180} cy={35} />
  </svg>;
}

/* ── Radar: CW ── */
function CW2D() {
  return <svg viewBox="0 0 220 120" width="100%">
    <path d="M40,60 Q60,30 80,60 Q100,90 120,60 Q140,30 160,60 Q180,90 200,60" fill="none" stroke={G} strokeWidth="1.5" opacity="0.5">
      <animate attributeName="d" values="M40,60 Q60,30 80,60 Q100,90 120,60 Q140,30 160,60 Q180,90 200,60;M40,60 Q60,90 80,60 Q100,30 120,60 Q140,90 160,60 Q180,30 200,60;M40,60 Q60,30 80,60 Q100,90 120,60 Q140,30 160,60 Q180,90 200,60" dur="2s" repeatCount="indefinite" />
    </path>
    <CDHex cx={40} cy={60} r={8} />
    <Target cx={200} cy={40} />
  </svg>;
}
function CW3D() {
  return <svg viewBox="0 0 220 120" width="100%">
    {/* Continuous cone beam */}
    <defs><linearGradient id="cw3g" x1="0" y1="0.5" x2="1" y2="0.5"><stop offset="0%" stopColor={G} stopOpacity="0.15" /><stop offset="100%" stopColor={G} stopOpacity="0.02" /></linearGradient></defs>
    <path d="M40,85 L190,50 L190,95 Z" fill="url(#cw3g)" stroke={G} strokeWidth="0.5" opacity="0.4" />
    {/* Continuous wave along beam */}
    <path d="M50,82 Q70,72 90,82 Q110,92 130,82 Q150,72 170,82" fill="none" stroke={G3} strokeWidth="1" opacity="0.4">
      <animate attributeName="d" values="M50,82 Q70,72 90,82 Q110,92 130,82 Q150,72 170,82;M50,82 Q70,92 90,82 Q110,72 130,82 Q150,92 170,82;M50,82 Q70,72 90,82 Q110,92 130,82 Q150,72 170,82" dur="1.5s" repeatCount="indefinite" />
    </path>
    <CDHex cx={40} cy={85} r={6} />
    <Target cx={190} cy={55} />
  </svg>;
}

/* ── Radar: Pulse-Doppler ── */
function PD2D() {
  return <svg viewBox="0 0 220 120" width="100%">
    {[0, 1].map(i => <circle key={i} cx="40" cy="60" r="15" fill="none" stroke={G} strokeWidth="1">
      <animate attributeName="r" values="12;70" dur="2s" begin={`${i * 1}s`} repeatCount="indefinite" />
      <animate attributeName="opacity" values="0.4;0" dur="2s" begin={`${i * 1}s`} repeatCount="indefinite" />
    </circle>)}
    {/* Doppler shift indicator */}
    <line x1="140" y1="40" x2="190" y2="40" stroke={G3} strokeWidth="1.5" opacity="0.5">
      <animate attributeName="y1" values="38;48;38" dur="0.6s" repeatCount="indefinite" />
      <animate attributeName="y2" values="38;48;38" dur="0.6s" repeatCount="indefinite" />
    </line>
    <CDHex cx={40} cy={60} r={8} />
    <Target cx={190} cy={38} />
  </svg>;
}
function PD3D() {
  return <svg viewBox="0 0 220 120" width="100%">
    {[0, 1].map(i => <ellipse key={i} cx="50" cy="85" rx="15" ry="6" fill="none" stroke={G} strokeWidth="0.8">
      <animate attributeName="rx" values="12;70" dur="2s" begin={`${i * 1}s`} repeatCount="indefinite" />
      <animate attributeName="ry" values="5;25" dur="2s" begin={`${i * 1}s`} repeatCount="indefinite" />
      <animate attributeName="opacity" values="0.35;0" dur="2s" begin={`${i * 1}s`} repeatCount="indefinite" />
    </ellipse>)}
    {/* Doppler frequency line */}
    <path d="M120,60 Q135,50 150,60 Q165,70 180,60" fill="none" stroke={G3} strokeWidth="1" opacity="0.4">
      <animate attributeName="d" values="M120,60 Q135,50 150,60 Q165,70 180,60;M120,60 Q135,70 150,60 Q165,50 180,60;M120,60 Q135,50 150,60 Q165,70 180,60" dur="0.8s" repeatCount="indefinite" />
    </path>
    <CDHex cx={50} cy={85} r={6} />
    <Target cx={185} cy={40} />
  </svg>;
}

/* ── Attack: Noise Jamming ── */
function Noise2D() {
  return <svg viewBox="0 0 220 120" width="100%">
    <defs><filter id="nj"><feGaussianBlur stdDeviation="8" /></filter></defs>
    <ellipse cx="130" cy="60" rx="50" ry="35" fill={G} opacity="0.06" filter="url(#nj)">
      <animate attributeName="rx" values="45;58;45" dur="3s" repeatCount="indefinite" />
    </ellipse>
    {Array.from({ length: 10 }).map((_, i) => <circle key={i} cx={100 + Math.cos(i * 0.63) * 40} cy={55 + Math.sin(i * 0.85) * 25} r="1.2" fill={G3} opacity="0.25">
      <animate attributeName="opacity" values="0.1;0.45;0.1" dur={`${0.8 + i * 0.15}s`} repeatCount="indefinite" />
    </circle>)}
    <CDHex cx={40} cy={60} r={7} />
    <Target cx={195} cy={45} />
  </svg>;
}
function Noise3D() {
  return <svg viewBox="0 0 220 120" width="100%">
    <defs><filter id="nj3"><feGaussianBlur stdDeviation="6" /></filter></defs>
    {/* 3D cloud shape */}
    <ellipse cx="130" cy="70" rx="50" ry="30" fill={G} opacity="0.05" filter="url(#nj3)">
      <animate attributeName="rx" values="45;55;45" dur="3.5s" repeatCount="indefinite" />
    </ellipse>
    <ellipse cx="130" cy="90" rx="55" ry="10" fill="none" stroke={G} strokeWidth="0.4" opacity="0.15" />
    {/* Vertical extent */}
    <path d="M80,90 Q80,35 130,30 Q180,25 180,90" fill="none" stroke={G} strokeWidth="0.5" strokeDasharray="3 3" opacity="0.15" />
    {Array.from({ length: 8 }).map((_, i) => <circle key={i} cx={105 + Math.cos(i * 0.8) * 35} cy={65 + Math.sin(i * 0.7) * 20} r="1" fill={G3} opacity="0.2">
      <animate attributeName="opacity" values="0.1;0.4;0.1" dur={`${0.9 + i * 0.12}s`} repeatCount="indefinite" />
    </circle>)}
    <CDHex cx={40} cy={85} r={6} />
  </svg>;
}

/* ── Attack: Spot Jamming ── */
function Spot2D() {
  return <svg viewBox="0 0 220 100" width="100%">
    <line x1="35" y1="50" x2="195" y2="50" stroke={G} strokeWidth="3" opacity="0.5">
      <animate attributeName="opacity" values="0.2;0.7;0.2" dur="0.5s" repeatCount="indefinite" />
    </line>
    <line x1="35" y1="50" x2="195" y2="50" stroke={G3} strokeWidth="12" opacity="0.03">
      <animate attributeName="opacity" values="0.02;0.08;0.02" dur="0.5s" repeatCount="indefinite" />
    </line>
    <CDHex cx={35} cy={50} r={7} />
    <Target cx={195} cy={45} />
  </svg>;
}
function Spot3D() {
  return <svg viewBox="0 0 220 100" width="100%">
    {/* Narrow 3D beam */}
    <path d="M35,70 L190,35 L190,55 L35,80 Z" fill={G} opacity="0.06">
      <animate attributeName="opacity" values="0.03;0.1;0.03" dur="0.5s" repeatCount="indefinite" />
    </path>
    <line x1="35" y1="75" x2="190" y2="45" stroke={G} strokeWidth="2" opacity="0.4">
      <animate attributeName="opacity" values="0.2;0.6;0.2" dur="0.5s" repeatCount="indefinite" />
    </line>
    <CDHex cx={35} cy={75} r={6} />
    <Target cx={190} cy={38} />
  </svg>;
}

/* ── Attack: Barrage Jamming ── */
function Barrage2D() {
  return <svg viewBox="0 0 220 100" width="100%">
    <defs><filter id="bb2"><feGaussianBlur stdDeviation="3" /></filter></defs>
    <rect x="55" y="10" width="155" height="80" rx="4" fill={G} opacity="0.03" filter="url(#bb2)">
      <animate attributeName="opacity" values="0.02;0.07;0.02" dur="1.5s" repeatCount="indefinite" />
    </rect>
    {[18, 30, 42, 54, 66, 78].map((y, i) => <line key={i} x1="40" y1={y} x2="200" y2={y} stroke={G} strokeWidth="1.2" opacity="0.15">
      <animate attributeName="opacity" values="0.06;0.35;0.06" dur={`${0.3 + i * 0.1}s`} repeatCount="indefinite" />
    </line>)}
    <CDHex cx={35} cy={50} r={7} />
  </svg>;
}
function Barrage3D() {
  return <svg viewBox="0 0 220 100" width="100%">
    {/* Wide 3D volume */}
    <path d="M50,85 Q50,15 130,10 Q210,5 210,85" fill={G} opacity="0.03">
      <animate attributeName="opacity" values="0.02;0.06;0.02" dur="1.8s" repeatCount="indefinite" />
    </path>
    <ellipse cx="130" cy="85" rx="80" ry="10" fill="none" stroke={G} strokeWidth="0.5" opacity="0.15" />
    {[20, 35, 50, 65, 80].map((y, i) => <ellipse key={i} cx="130" cy={y} rx={60 - i * 5} ry={3} fill="none" stroke={G} strokeWidth="0.6" opacity="0.12">
      <animate attributeName="opacity" values="0.06;0.25;0.06" dur={`${0.4 + i * 0.12}s`} repeatCount="indefinite" />
    </ellipse>)}
    <CDHex cx={40} cy={85} r={6} />
  </svg>;
}

/* ── Attack: Deception ── */
function Decept2D() {
  return <svg viewBox="0 0 220 110" width="100%">
    <Target cx={170} cy={25} />
    {[[120, 55], [155, 72], [185, 58]].map(([x, y], i) => <g key={i}>
      <rect x={x! - 5} y={y! - 5} width="10" height="10" rx="2" fill="none" stroke={AMBER} strokeWidth="0.6" strokeDasharray="2 2" opacity="0.35">
        <animate attributeName="opacity" values="0.2;0.5;0.2" dur={`${1 + i * 0.3}s`} repeatCount="indefinite" />
      </rect>
      <text x={x} y={y! + 3} textAnchor="middle" style={{ fontSize: 8, fill: AMBER, fontFamily: FG, fontWeight: 700 }}>?</text>
    </g>)}
    <line x1="40" y1="55" x2="120" y2="55" stroke={G} strokeWidth="0.7" strokeDasharray="3 3" opacity="0.2" />
    <line x1="40" y1="55" x2="155" y2="72" stroke={G} strokeWidth="0.7" strokeDasharray="3 3" opacity="0.2" />
    <CDHex cx={40} cy={55} r={7} />
  </svg>;
}
function Decept3D() {
  return <svg viewBox="0 0 220 110" width="100%">
    <Target cx={165} cy={20} />
    {/* Ghost echoes at different altitudes */}
    {[[130, 50, 8], [160, 65, 6], [145, 80, 7]].map(([x, y, s], i) => <g key={i}>
      <ellipse cx={x} cy={y! + 5} rx={s! + 2} ry="2" fill={AMBER} opacity="0.06" />
      <rect x={x! - 5} y={y! - 5} width="10" height="10" rx="2" fill="none" stroke={AMBER} strokeWidth="0.5" strokeDasharray="2 2" opacity="0.3">
        <animate attributeName="opacity" values="0.15;0.45;0.15" dur={`${1.2 + i * 0.4}s`} repeatCount="indefinite" />
      </rect>
      <text x={x} y={y! + 3} textAnchor="middle" style={{ fontSize: 8, fill: AMBER, fontFamily: FG, fontWeight: 700 }}>?</text>
    </g>)}
    <line x1="40" y1="85" x2="130" y2="50" stroke={G} strokeWidth="0.5" strokeDasharray="3 3" opacity="0.15" />
    <CDHex cx={40} cy={85} r={6} />
    <line x1="10" y1="95" x2="210" y2="95" stroke="rgba(255,255,255,0.04)" strokeWidth="0.5" />
  </svg>;
}

/* ── Attack: Chaff & Flares ── */
function Chaff2D() {
  return <svg viewBox="0 0 220 110" width="100%">
    <defs><filter id="ch2"><feGaussianBlur stdDeviation="4" /></filter></defs>
    {/* Chaff cloud */}
    <ellipse cx="100" cy="50" rx="28" ry="20" fill={G} opacity="0.05" filter="url(#ch2)">
      <animate attributeName="rx" values="24;32;24" dur="2s" repeatCount="indefinite" />
    </ellipse>
    {Array.from({ length: 8 }).map((_, i) => <line key={i} x1={88 + Math.cos(i * 0.7) * 16} y1={47 + Math.sin(i * 0.9) * 12} x2={92 + Math.cos(i * 0.7) * 18} y2={51 + Math.sin(i * 0.9) * 14} stroke={G3} strokeWidth="1" opacity="0.25">
      <animate attributeName="opacity" values="0.1;0.4;0.1" dur={`${0.6 + i * 0.1}s`} repeatCount="indefinite" />
    </line>)}
    {/* Flares */}
    {[[165, 35], [178, 55], [170, 75]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="3" fill={AMBER} opacity="0.5">
      <animate attributeName="r" values="2;4.5;2" dur={`${0.5 + i * 0.15}s`} repeatCount="indefinite" />
      <animate attributeName="opacity" values="0.3;0.8;0.3" dur={`${0.5 + i * 0.15}s`} repeatCount="indefinite" />
    </circle>)}
    <polygon points="135,50 140,60 130,60" fill={G} stroke="rgba(255,255,255,0.2)" strokeWidth="0.5" />
  </svg>;
}
function Chaff3D() {
  return <svg viewBox="0 0 220 110" width="100%">
    <defs><filter id="ch3"><feGaussianBlur stdDeviation="5" /></filter></defs>
    {/* 3D chaff cloud */}
    <ellipse cx="95" cy="55" rx="30" ry="20" fill={G} opacity="0.04" filter="url(#ch3)" />
    <ellipse cx="95" cy="70" rx="28" ry="6" fill="none" stroke={G} strokeWidth="0.4" opacity="0.12" />
    <path d="M65,70 Q65,30 95,28 Q125,26 125,70" fill="none" stroke={G} strokeWidth="0.4" strokeDasharray="2 2" opacity="0.12" />
    {Array.from({ length: 6 }).map((_, i) => <line key={i} x1={82 + Math.cos(i * 1.0) * 14} y1={48 + Math.sin(i * 0.8) * 12} x2={86 + Math.cos(i * 1.0) * 16} y2={52 + Math.sin(i * 0.8) * 14} stroke={G3} strokeWidth="0.8" opacity="0.2">
      <animate attributeName="opacity" values="0.1;0.35;0.1" dur={`${0.7 + i * 0.1}s`} repeatCount="indefinite" />
    </line>)}
    {/* 3D flares at different heights */}
    {[[165, 30], [175, 50], [168, 70]].map(([x, y], i) => <g key={i}>
      <circle cx={x} cy={y} r="3" fill={AMBER} opacity="0.5">
        <animate attributeName="r" values="2;5;2" dur={`${0.5 + i * 0.2}s`} repeatCount="indefinite" />
      </circle>
      <line x1={x! - 3} y1={y! + 4} x2={x! + 3} y2={y! + 4} stroke={AMBER} strokeWidth="0.4" opacity="0.15" />
    </g>)}
    <polygon points="140,65 145,75 135,75" fill={G} stroke="rgba(255,255,255,0.2)" strokeWidth="0.5" />
    <line x1="10" y1="90" x2="210" y2="90" stroke="rgba(255,255,255,0.04)" strokeWidth="0.5" />
  </svg>;
}

/* ── Combined scene ── */
function Combined2D() {
  return <svg viewBox="0 0 400 160" width="100%">
    <defs>
      <radialGradient id="co2"><stop offset="0%" stopColor={G} stopOpacity="0.1" /><stop offset="100%" stopColor={G} stopOpacity="0" /></radialGradient>
      <linearGradient id="cf2" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stopColor={G} stopOpacity="0.12" /><stop offset="100%" stopColor={G} stopOpacity="0.01" /></linearGradient>
      <filter id="cbl2"><feGaussianBlur stdDeviation="6" /></filter>
    </defs>
    <circle cx="55" cy="90" r="40" fill="url(#co2)" />
    {[15, 28, 40].map((r, i) => <circle key={i} cx="55" cy="90" r={r} fill="none" stroke={G} strokeWidth="0.5" opacity="0.15"><animate attributeName="r" values={`${r - 2};${r + 3};${r - 2}`} dur={`${2 + i * 0.5}s`} repeatCount="indefinite" /></circle>)}
    <CDHex cx={55} cy={90} r={5} />
    <path d="M150,100 L340,40 L340,130 Z" fill="url(#cf2)" stroke={G} strokeWidth="0.4" opacity="0.35" />
    <CDHex cx={150} cy={100} r={5} />
    <ellipse cx="245" cy="80" rx="30" ry="22" fill={G} opacity="0.04" filter="url(#cbl2)" />
    <line x1="55" y1="90" x2="360" y2="35" stroke={G3} strokeWidth="1" opacity="0.4" />
    <circle r="2" fill={G3} opacity="0.5"><animateMotion dur="2.5s" repeatCount="indefinite" path="M55,90 L360,35" /></circle>
    <Target cx={360} cy={32} />
    <text x="310" y="120" style={{ fontSize: 8, fill: AMBER, fontFamily: FG, fontWeight: 700 }}>?</text>
  </svg>;
}
function Combined3D() {
  return <svg viewBox="0 0 400 160" width="100%">
    <defs>
      <radialGradient id="co3" cx="15%" cy="85%"><stop offset="0%" stopColor={G} stopOpacity="0.08" /><stop offset="100%" stopColor={G} stopOpacity="0" /></radialGradient>
      <linearGradient id="cf3" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stopColor={G} stopOpacity="0.1" /><stop offset="100%" stopColor={G} stopOpacity="0.01" /></linearGradient>
      <filter id="cbl3"><feGaussianBlur stdDeviation="5" /></filter>
    </defs>
    <path d="M20,130 Q20,50 60,45 Q100,40 120,130" fill="url(#co3)" stroke={G} strokeWidth="0.5" opacity="0.3" />
    <ellipse cx="70" cy="130" rx="50" ry="8" fill="none" stroke={G} strokeWidth="0.4" opacity="0.15" />
    <CDHex cx={40} cy={130} r={5} />
    <path d="M160,130 L340,40 L340,130 Z" fill="url(#cf3)" stroke={G} strokeWidth="0.4" opacity="0.3" />
    <CDHex cx={160} cy={130} r={5} />
    <ellipse cx="260" cy="90" rx="28" ry="18" fill={G} opacity="0.03" filter="url(#cbl3)" />
    <line x1="40" y1="130" x2="370" y2="30" stroke={G3} strokeWidth="1" opacity="0.35" />
    <circle r="2" fill={G3} opacity="0.5"><animateMotion dur="2.5s" repeatCount="indefinite" path="M40,130 L370,30" /></circle>
    <Target cx={370} cy={27} />
    <line x1="0" y1="140" x2="400" y2="140" stroke="rgba(255,255,255,0.04)" strokeWidth="0.5" />
  </svg>;
}

/* ═══════════════════════════════════════════════════════════ */
/*  DATA + PAGE                                                */
/* ═══════════════════════════════════════════════════════════ */

interface WaveEntry {
  name: string; freq: string; desc: string; use: string; shape: "hex" | "oct";
  scene2d: React.ReactNode; scene3d: React.ReactNode;
  map2d: string; map3d: string;
}

const WAVES: WaveEntry[] = [
  { name: "HF Radio", freq: "3–30 MHz", desc: "Long-range skywave propagation over the horizon.", use: "Long-distance C2", shape: "hex", scene2d: <HF2D />, scene3d: <HF3D />, map2d: "Very large circles + skywave arcs", map3d: "Huge domes + upward bending paths" },
  { name: "VHF", freq: "30–300 MHz", desc: "Common tactical radio. Line-of-sight with terrain gaps.", use: "Infantry, vehicle, aircraft comms", shape: "hex", scene2d: <VHF2D />, scene3d: <VHF3D />, map2d: "Medium circles with terrain gaps", map3d: "Short domes with terrain bites" },
  { name: "UHF", freq: "300 MHz–3 GHz", desc: "Higher bandwidth, satellite uplinks.", use: "Air traffic, SATCOM, tac links", shape: "hex", scene2d: <UHF2D />, scene3d: <UHF3D />, map2d: "Circles + direct link to space", map3d: "Dome + upward satellite path" },
  { name: "Microwave", freq: "3–30 GHz", desc: "Tight directional beams. High data rate. Radar.", use: "Radar, high-speed data links", shape: "oct", scene2d: <MW2D />, scene3d: <MW3D />, map2d: "Wedges or fans", map3d: "Cones" },
  { name: "Infrared", freq: "300 GHz–430 THz", desc: "Thermal detection. Heat-seeking guidance.", use: "IR seekers, FLIR, thermal imaging", shape: "oct", scene2d: <IR2D />, scene3d: <IR3D />, map2d: "Short cones at warm targets", map3d: "Narrow heat-view cones" },
  { name: "Laser / Optical", freq: "430–770 THz", desc: "Coherent light. Extremely narrow divergence.", use: "Rangefinding, designation, FSO", shape: "oct", scene2d: <Laser2D />, scene3d: <Laser3D />, map2d: "Clean straight lines", map3d: "Pencil-like beams" },
];

interface RadarEntry { name: string; desc: string; scene2d: React.ReactNode; scene3d: React.ReactNode; }
const RADARS: RadarEntry[] = [
  { name: "Pulse Radar", desc: "Quick pings, waits for echo. Measures range.", scene2d: <Pulse2D />, scene3d: <Pulse3D /> },
  { name: "Continuous-Wave", desc: "Constant signal. Measures speed via Doppler.", scene2d: <CW2D />, scene3d: <CW3D /> },
  { name: "Pulse-Doppler", desc: "Pulse + Doppler combined. Finds movers in clutter.", scene2d: <PD2D />, scene3d: <PD3D /> },
];

interface AttackEntry { name: string; desc: string; scene2d: React.ReactNode; scene3d: React.ReactNode; }
const ATTACKS: AttackEntry[] = [
  { name: "Noise Jamming", desc: "Loud static cloud hiding the real signal.", scene2d: <Noise2D />, scene3d: <Noise3D /> },
  { name: "Spot Jamming", desc: "Narrow push at one exact frequency.", scene2d: <Spot2D />, scene3d: <Spot3D /> },
  { name: "Barrage Jamming", desc: "Wide blanket covering many channels.", scene2d: <Barrage2D />, scene3d: <Barrage3D /> },
  { name: "Deception", desc: "Fake echoes and ghost targets.", scene2d: <Decept2D />, scene3d: <Decept3D /> },
  { name: "Chaff & Flares", desc: "Chaff tricks radar, flares trick heat seekers.", scene2d: <Chaff2D />, scene3d: <Chaff3D /> },
];

export function EWWavesShowcasePage() {
  const [expandedWave, setExpandedWave] = useState<string | null>(null);

  const glass: React.CSSProperties = { borderRadius: 12, backgroundColor: GLASS, border: `1px solid ${GB}`, backdropFilter: "blur(12px)", overflow: "hidden", fontFamily: FG };
  const sceneBox: React.CSSProperties = { backgroundColor: "rgba(0,0,0,0.3)", padding: "8px 8px" };
  const viewLabel: React.CSSProperties = { fontSize: 8, fontWeight: 700, textTransform: "uppercase" as const, letterSpacing: "0.08em", color: G, fontFamily: FG, padding: "8px 12px 4px" };
  const sHead: React.CSSProperties = { fontSize: 12, fontWeight: 700, textTransform: "uppercase" as const, letterSpacing: "0.08em", color: G, fontFamily: FG, display: "flex", alignItems: "center", gap: 8, margin: "36px 0 16px" };

  function DualScene({ s2d, s3d, label2d = "2D TOP-DOWN", label3d = "3D PERSPECTIVE" }: { s2d: React.ReactNode; s3d: React.ReactNode; label2d?: string; label3d?: string }) {
    return (
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", borderTop: `1px solid ${GB}` }}>
        <div>
          <div style={viewLabel}>{label2d}</div>
          <div style={sceneBox}>{s2d}</div>
        </div>
        <div style={{ borderLeft: `1px solid ${GB}` }}>
          <div style={viewLabel}>{label3d}</div>
          <div style={sceneBox}>{s3d}</div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ backgroundColor: BG, height: "100%", fontFamily: FG, color: "#fff", overflowY: "auto" }}>
      <div style={{ position: "sticky", top: 0, height: 0, zIndex: 0, pointerEvents: "none" }}>
        <div style={{ width: 300, height: 300, borderRadius: "50%", background: `radial-gradient(circle, ${G}08 0%, transparent 70%)`, position: "absolute", top: -100, right: -50 }} />
      </div>

      <div style={{ position: "relative", zIndex: 1, padding: "32px 24px 80px", maxWidth: 900 }}>

        {/* Header */}
        <div style={{ marginBottom: 24 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
            <svg viewBox="0 0 80 80" width={32} height={32}><polygon points={HEX} fill={G} stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" strokeLinejoin="round" /><circle cx="40" cy="40" r="8" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="1" /><circle cx="40" cy="40" r="3" fill="white" opacity="0.7" /></svg>
            <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase" as const, color: G }}>Atmos EW Reference</span>
          </div>
          <div style={{ fontSize: 32, fontWeight: 700, letterSpacing: "-0.03em", lineHeight: 1.1 }}>Electronic Warfare<br />Wave Types</div>
          <div style={{ fontSize: 12, color: DIM, marginTop: 12, lineHeight: "20px", maxWidth: 560 }}>Every wave type with dedicated 2D (top-down) and 3D (perspective) animated visualisations. Using Atmos counter-drone icon grammar.</div>
        </div>

        {/* ══════════ 1. WAVE FAMILIES ══════════ */}
        <div style={sHead}><span style={{ width: 16, height: 2, backgroundColor: G, borderRadius: 1 }} />Wave Families — 2D & 3D</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {WAVES.map(w => {
            const open = expandedWave === w.name;
            return (
              <div key={w.name} style={glass}>
                <div onClick={() => setExpandedWave(open ? null : w.name)} style={{ padding: "16px 20px", cursor: "pointer", display: "flex", alignItems: "center", gap: 16 }}>
                  <svg viewBox="0 0 80 80" width={32} height={32}><polygon points={w.shape === "hex" ? HEX : OCT} fill={G} stroke="rgba(255,255,255,0.15)" strokeWidth="1.2" strokeLinejoin="round" opacity="0.75" /><circle cx="40" cy="40" r="5" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="0.8" /><circle cx="40" cy="40" r="2" fill="white" opacity="0.6" /></svg>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 14, fontWeight: 700 }}>{w.name}</div>
                    <div style={{ fontSize: 12, color: G, fontWeight: 600, marginTop: 0 }}>{w.freq}</div>
                  </div>
                  <span style={{ fontSize: 16, color: "rgba(255,255,255,0.2)", transition: "transform 200ms", transform: open ? "rotate(90deg)" : "none" }}>›</span>
                </div>
                {open && (
                  <>
                    <div style={{ padding: "0 20px 12px", borderTop: `1px solid ${GB}`, paddingTop: 12 }}>
                      <div style={{ fontSize: 12, color: "rgba(255,255,255,0.6)", lineHeight: "18px" }}>{w.desc}</div>
                      <div style={{ fontSize: 12, color: DIM, marginTop: 4 }}><span style={{ color: G, fontWeight: 600 }}>Use:</span> {w.use}</div>
                    </div>
                    <DualScene s2d={w.scene2d} s3d={w.scene3d} />
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", padding: "8px 20px 12px", gap: 16, borderTop: `1px solid ${GB}` }}>
                      <div><div style={{ fontSize: 8, fontWeight: 700, color: "rgba(255,255,255,0.3)", textTransform: "uppercase" as const, letterSpacing: "0.06em" }}>2D Description</div><div style={{ fontSize: 12, color: DIM, marginTop: 4 }}>{w.map2d}</div></div>
                      <div><div style={{ fontSize: 8, fontWeight: 700, color: "rgba(255,255,255,0.3)", textTransform: "uppercase" as const, letterSpacing: "0.06em" }}>3D Description</div><div style={{ fontSize: 12, color: DIM, marginTop: 4 }}>{w.map3d}</div></div>
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>

        {/* ══════════ 2. RADAR TYPES ══════════ */}
        <div style={sHead}><span style={{ width: 16, height: 2, backgroundColor: G, borderRadius: 1 }} />Radar Types — 2D & 3D</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {RADARS.map(r => (
            <div key={r.name} style={glass}>
              <div style={{ padding: "16px 20px 12px" }}>
                <div style={{ fontSize: 14, fontWeight: 700 }}>{r.name}</div>
                <div style={{ fontSize: 12, color: DIM, marginTop: 4 }}>{r.desc}</div>
              </div>
              <DualScene s2d={r.scene2d} s3d={r.scene3d} />
            </div>
          ))}
        </div>

        {/* Radar Jobs */}
        <div style={{ ...glass, marginTop: 8, padding: "16px 20px" }}>
          <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 12 }}>Radar Jobs</div>
          {[
            { job: "Search", desc: "Scans wide area" },
            { job: "Tracking", desc: "Stares at one target" },
            { job: "Guidance", desc: "Steers missile to target" },
          ].map(j => (
            <div key={j.job} style={{ display: "flex", alignItems: "center", gap: 12, padding: "4px 0" }}>
              <MiniHex />
              <span style={{ fontSize: 12, fontWeight: 700, color: G, width: 72 }}>{j.job}</span>
              <span style={{ fontSize: 12, color: DIM }}>{j.desc}</span>
            </div>
          ))}
        </div>

        {/* ══════════ 3. ATTACK TYPES ══════════ */}
        <div style={sHead}><span style={{ width: 16, height: 2, backgroundColor: G, borderRadius: 1 }} />Attack, Decoys & Protection — 2D & 3D</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {ATTACKS.map(a => (
            <div key={a.name} style={glass}>
              <div style={{ padding: "16px 20px 12px" }}>
                <div style={{ fontSize: 14, fontWeight: 700 }}>{a.name}</div>
                <div style={{ fontSize: 12, color: DIM, marginTop: 4 }}>{a.desc}</div>
              </div>
              <DualScene s2d={a.scene2d} s3d={a.scene3d} />
            </div>
          ))}
        </div>

        {/* Protection */}
        <div style={{ ...glass, marginTop: 8, padding: "16px 20px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
            <svg viewBox="0 0 80 80" width={22} height={22}><polygon points={HEX} fill={G} stroke="rgba(255,255,255,0.15)" strokeWidth="1.5" strokeLinejoin="round" /></svg>
            <span style={{ fontSize: 12, fontWeight: 700 }}>Electronic Protection</span>
          </div>
          {[
            { t: "Frequency Hopping", d: "Radio keeps changing channels" },
            { t: "Narrow Beams", d: "Less energy spills sideways" },
            { t: "Terrain Masking", d: "Hills hide you from sensors" },
            { t: "Smart Filtering", d: "Software separates real from ghost" },
          ].map(p => (
            <div key={p.t} style={{ display: "flex", alignItems: "baseline", gap: 8, padding: "4px 0" }}>
              <MiniHex size={7} />
              <span style={{ fontSize: 12, fontWeight: 600, color: G }}>{p.t}</span>
              <span style={{ fontSize: 12, color: DIM }}>{p.d}</span>
            </div>
          ))}
        </div>

        {/* ══════════ 4. COMBINED ══════════ */}
        <div style={sHead}><span style={{ width: 16, height: 2, backgroundColor: G, borderRadius: 1 }} />Everything at Once — 2D & 3D</div>
        <div style={glass}>
          <DualScene s2d={<Combined2D />} s3d={<Combined3D />} label2d="2D COMBINED" label3d="3D COMBINED" />
        </div>

        {/* ── CD Icon Reference ── */}
        <div style={sHead}><span style={{ width: 16, height: 2, backgroundColor: G, borderRadius: 1 }} />Counter-Drone Icon Reference</div>
        <div style={{ ...glass, padding: "20px 20px" }}>
          <div style={{ display: "flex", gap: 24, justifyContent: "center", flexWrap: "wrap" }}>
            {[
              { label: "Dome Jammer", shape: "hex" as const, icon: <><circle cx="40" cy="40" r="8" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="1" /><circle cx="40" cy="40" r="4" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="0.6" /><circle cx="40" cy="40" r="2" fill="white" opacity="0.7" /></> },
              { label: "Cone Jammer", shape: "hex" as const, icon: <polyline points="26,50 40,26 54,50" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.8" /> },
              { label: "Hardkill", shape: "oct" as const, icon: <><circle cx="40" cy="40" r="8" fill="none" stroke="white" strokeWidth="1.2" opacity="0.7" /><line x1="40" y1="28" x2="40" y2="34" stroke="white" strokeWidth="1.5" opacity="0.7" /><line x1="40" y1="46" x2="40" y2="52" stroke="white" strokeWidth="1.5" opacity="0.7" /><line x1="28" y1="40" x2="34" y2="40" stroke="white" strokeWidth="1.5" opacity="0.7" /><line x1="46" y1="40" x2="52" y2="40" stroke="white" strokeWidth="1.5" opacity="0.7" /><circle cx="40" cy="40" r="2" fill="white" opacity="0.6" /></> },
            ].map(cd => (
              <div key={cd.label} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
                <svg viewBox="0 0 80 80" width={56} height={56}>
                  <circle cx="40" cy="40" r="36" fill="none" stroke={G} strokeWidth="0.8" opacity="0.2">
                    <animate attributeName="r" values="34;38;34" dur="2s" repeatCount="indefinite" />
                  </circle>
                  <polygon points={cd.shape === "hex" ? HEX : OCT} fill={G} stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" strokeLinejoin="round" />
                  {cd.icon}
                  <circle cx="40" cy="66" r="2.5" fill={G} stroke="white" strokeWidth="0.4">
                    <animate attributeName="opacity" values="1;0.4;1" dur="2s" repeatCount="indefinite" />
                  </circle>
                </svg>
                <span style={{ fontSize: 8, fontWeight: 700, color: G, textTransform: "uppercase" as const, letterSpacing: "0.06em" }}>{cd.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

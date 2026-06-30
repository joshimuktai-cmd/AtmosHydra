/**
 * EWSpecStaticPage — motion-free reference sheet of all 9 EW wave families.
 *
 * Purpose: one-page high-detail snapshot for pasting into Figma as reference.
 * No <animate> elements, no CSS animations. Each animated element from the
 * live page (pulse rings, sweeps, impact rings, scanlines) is rendered as a
 * static multi-layer snapshot so every ring/arc/line is captured at once.
 */

import React from "react";

const FG   = "'Figtree', sans-serif";
const MONO = "'Figtree', sans-serif";
const G    = "#00E676";
const BG   = "#0d1117";
const GRID = "rgba(255,255,255,0.06)";
const SZ   = 210;
const H    = 186;

/* ── Shared primitives (same chrome as live page, no motion) ──────── */

function VisBg({ children }: { children: React.ReactNode }) {
  return (
    <div style={{
      backgroundColor: BG, borderRadius: 6,
      border: "1px solid rgba(255,255,255,0.08)",
      overflow: "hidden", position: "relative",
      display: "flex", alignItems: "center", justifyContent: "center",
    }}>
      <svg style={{ position:"absolute", inset:0, width:"100%", height:"100%", pointerEvents:"none" }}>
        {[0.25, 0.5, 0.75].map(f => (
          <React.Fragment key={f}>
            <line x1={`${f*100}%`} y1="0" x2={`${f*100}%`} y2="100%" stroke={GRID} strokeWidth="1"/>
            <line x1="0" y1={`${f*100}%`} x2="100%" y2={`${f*100}%`} stroke={GRID} strokeWidth="1"/>
          </React.Fragment>
        ))}
      </svg>
      {children}
    </div>
  );
}

function VisPanel({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ display:"flex", flexDirection:"column", gap:8, flex:1 }}>
      <div style={{
        fontSize:8, fontFamily:FG, fontWeight:700,
        color:"rgba(255,255,255,0.45)", letterSpacing:"0.14em",
        textTransform:"uppercase" as const, textAlign:"center" as const,
      }}>{label}</div>
      <VisBg>{children}</VisBg>
    </div>
  );
}

function SpecRow({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div style={{
      display:"flex", justifyContent:"space-between", alignItems:"center",
      padding:"padding", borderBottom:"1px solid var(--border)", fontFamily:FG,
    }}>
      <span style={{ fontSize:12, color:"var(--muted-foreground)", fontWeight:500 }}>{label}</span>
      <span style={{ fontSize:12, fontWeight:700, color:"var(--foreground)", fontFamily: mono ? MONO : FG }}>{value}</span>
    </div>
  );
}

function SubPill({ label }: { label: string }) {
  return (
    <span style={{
      display:"inline-flex", padding:"padding", borderRadius:3,
      border:`1px solid ${G}50`, backgroundColor:`${G}18`,
      fontSize:12, fontFamily:FG, fontWeight:700, color:G, letterSpacing:"0.04em",
    }}>{label}</span>
  );
}

function PhaseBadge({ phase }: { phase: 1 | 2 }) {
  const p1 = phase === 1;
  return (
    <span style={{
      display:"inline-flex", padding:"padding", borderRadius:3,
      fontSize:8, fontFamily:FG, fontWeight:700, letterSpacing:"0.08em",
      backgroundColor: p1 ? "var(--badge-indigo-bg)" : "var(--badge-warning-bg)",
      color: p1 ? "var(--badge-indigo-text)" : "var(--badge-warning-text)",
    }}>PH{phase}</span>
  );
}

function StateBar() {
  const states = ["EXPOSED","ENGAGED","DEGRADED","DISRUPTED","NEUTRALIZED"];
  const colors = ["#6b7280","#f59e0b","#f97316","#ef4444","#22c55e"];
  return (
    <div style={{ padding:"padding", borderTop:"1px solid var(--border)" }}>
      <div style={{ fontSize:8, fontFamily:FG, fontWeight:700, color:"var(--muted-foreground)", letterSpacing:"0.1em", textTransform:"uppercase" as const, marginBottom:8 }}>
        Effect States
      </div>
      <div style={{ display:"flex", gap:4 }}>
        {states.map((s,i) => (
          <div key={s} style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", gap:4 }}>
            <div style={{ height:4, width:"100%", borderRadius:2, backgroundColor:colors[i] }}/>
            <span style={{ fontSize:8, fontFamily:FG, fontWeight:600, color:colors[i], textAlign:"center" as const, letterSpacing:"0.04em", lineHeight:"10px" }}>{s}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

interface WaveCardProps {
  id: string; name: string; phase: 1 | 2;
  subsystems: string[];
  geometry: string; distribution: string; behavior: string;
  range: string; azimuth: string;
  assets: string[];
  svg2D: React.ReactNode; svg3D: React.ReactNode;
  note?: string;
}

function WaveCard(p: WaveCardProps) {
  return (
    <div style={{
      border:"1px solid var(--border)", borderRadius:"var(--radius)",
      backgroundColor:"var(--card)", overflow:"hidden", display:"flex", flexDirection:"column",
    }}>
      <div style={{
        display:"flex", alignItems:"flex-start", gap:12, padding:"padding",
        borderBottom:"1px solid var(--border)", backgroundColor:"var(--secondary)",
      }}>
        <div style={{ width:10, height:10, borderRadius:"50%", backgroundColor:G, flexShrink:0, marginTop:4, boxShadow:`0 0 8px ${G}` }}/>
        <div style={{ flex:1, minWidth:0 }}>
          <div style={{ display:"flex", alignItems:"center", gap:8, flexWrap:"wrap" as const, marginBottom:4 }}>
            <span style={{ fontSize:12, fontFamily:MONO, fontWeight:700, color:"var(--foreground)", letterSpacing:"0.04em" }}>{p.id}</span>
            <PhaseBadge phase={p.phase}/>
          </div>
          <div style={{ fontSize:12, fontFamily:FG, color:"var(--muted-foreground)", marginBottom:8 }}>{p.name}</div>
          <div style={{ display:"flex", flexWrap:"wrap" as const, gap:4 }}>
            {p.subsystems.map(s => <SubPill key={s} label={s}/>)}
          </div>
        </div>
      </div>

      <div style={{ display:"flex", gap:12, padding:"padding" }}>
        <VisPanel label="2D · TOP-DOWN">{p.svg2D}</VisPanel>
        <VisPanel label="3D · MAP VIEW">{p.svg3D}</VisPanel>
      </div>

      <div style={{ borderTop:"1px solid var(--border)" }}>
        <SpecRow label="Geometry"     value={p.geometry}/>
        <SpecRow label="Distribution" value={p.distribution}/>
        <SpecRow label="Behavior"     value={p.behavior}/>
        <SpecRow label="Range max"    value={p.range} mono/>
        <SpecRow label="Azimuth"      value={p.azimuth} mono/>
        {p.note && (
          <div style={{ padding:"padding", fontSize:12, fontFamily:FG, color:"var(--muted-foreground)", fontStyle:"italic", borderBottom:"1px solid var(--border)" }}>
            {p.note}
          </div>
        )}
        <div style={{ padding:"padding", borderBottom:"1px solid var(--border)" }}>
          <span style={{ fontSize:12, fontFamily:FG, fontWeight:700, color:"var(--muted-foreground)", textTransform:"uppercase" as const, letterSpacing:"0.06em" }}>Assets · </span>
          <span style={{ fontSize:12, fontFamily:FG, color:"var(--foreground)" }}>{p.assets.join("  ·  ")}</span>
        </div>
      </div>
      <StateBar/>
    </div>
  );
}

/* ══ SVG helpers ════════════════════════════════════════════════════ */

function wedgePath(ax: number, ay: number, halfDeg: number, range: number, dirDeg = 270): string {
  const dir  = dirDeg * Math.PI / 180;
  const half = halfDeg * Math.PI / 180;
  const lx = ax + Math.cos(dir - half) * range;
  const ly = ay + Math.sin(dir - half) * range;
  const rx = ax + Math.cos(dir + half) * range;
  const ry = ay + Math.sin(dir + half) * range;
  return `M ${ax} ${ay} L ${lx} ${ly} A ${range} ${range} 0 ${halfDeg*2>=180?1:0} 1 ${rx} ${ry} Z`;
}

function arcPath(ax: number, ay: number, halfDeg: number, r: number, dirDeg = 270): string {
  const dir  = dirDeg * Math.PI / 180;
  const half = halfDeg * Math.PI / 180;
  const lx = ax + Math.cos(dir - half) * r;
  const ly = ay + Math.sin(dir - half) * r;
  const rx = ax + Math.cos(dir + half) * r;
  const ry = ay + Math.sin(dir + half) * r;
  return `M ${lx} ${ly} A ${r} ${r} 0 ${halfDeg*2>=180?1:0} 1 ${rx} ${ry}`;
}

/* ══ 1. RF_DIRECTIONAL ═════════════════════════════════════════════ */

function RfDir2D() {
  const ax = 105, ay = 175;
  return (
    <svg width={SZ} height={H} viewBox={`0 0 ${SZ} ${H}`}>
      <defs>
        <radialGradient id="s-rfd2g" cx="50%" cy="100%" r="70%">
          <stop offset="0%"   stopColor={G} stopOpacity="0.55"/>
          <stop offset="60%"  stopColor={G} stopOpacity="0.18"/>
          <stop offset="100%" stopColor={G} stopOpacity="0"/>
        </radialGradient>
      </defs>
      <path d={arcPath(ax,ay,12,155)} fill="none" stroke={G} strokeWidth="1.2" strokeDasharray="6 4" opacity="0.5"/>
      <path d={wedgePath(ax,ay,12,155)} fill="url(#s-rfd2g)"/>
      <path d={arcPath(ax,ay,12,110)} fill="none" stroke={G} strokeWidth="1.5" opacity="0.8"/>
      <line x1={ax} y1={ay} x2={ax} y2={ay-158} stroke={G} strokeWidth="4"   opacity="0.1"/>
      <line x1={ax} y1={ay} x2={ax} y2={ay-158} stroke={G} strokeWidth="1.5" strokeDasharray="5 3" opacity="0.9"/>
      <line x1={ax} y1={ay} x2={ax+Math.cos((270-12)*Math.PI/180)*155} y2={ay+Math.sin((270-12)*Math.PI/180)*155} stroke={G} strokeWidth="0.8" opacity="0.6"/>
      <line x1={ax} y1={ay} x2={ax+Math.cos((270+12)*Math.PI/180)*155} y2={ay+Math.sin((270+12)*Math.PI/180)*155} stroke={G} strokeWidth="0.8" opacity="0.6"/>
      <circle cx={ax} cy={ay} r={5} fill={G}/>
      <circle cx={ax} cy={ay} r={9} fill="none" stroke={G} strokeWidth="1" opacity="0.5"/>
      <text x={ax+10} y={ay-162} fontSize="9" fontFamily={FG} fill={G} opacity="0.8">2,000 m</text>
      <text x={ax+14} y={ay-80}  fontSize="9" fontFamily={FG} fill={G} opacity="0.7">24°</text>
    </svg>
  );
}

function RfDir3D() {
  return (
    <svg width={SZ} height={H} viewBox={`0 0 ${SZ} ${H}`}>
      <defs>
        <linearGradient id="s-rfd3g" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%"   stopColor={G} stopOpacity="0.75"/>
          <stop offset="100%" stopColor={G} stopOpacity="0.06"/>
        </linearGradient>
        <radialGradient id="s-rfd3cap" cx="50%" cy="50%" r="50%">
          <stop offset="0%"   stopColor={G} stopOpacity="0.4"/>
          <stop offset="100%" stopColor={G} stopOpacity="0.06"/>
        </radialGradient>
      </defs>
      <ellipse cx="135" cy="166" rx="62" ry="8" fill={G} opacity="0.06"/>
      <ellipse cx="174" cy="93" rx="13" ry="36" fill="url(#s-rfd3cap)" stroke={G} strokeWidth="1.2" opacity="0.8"/>
      <path d="M 36 148 L 174 57 A 13 36 0 0 1 174 129 Z" fill="url(#s-rfd3g)"/>
      <line x1="36" y1="148" x2="174" y2="57"  stroke={G} strokeWidth="1"   opacity="0.75"/>
      <line x1="36" y1="148" x2="174" y2="129" stroke={G} strokeWidth="1"   opacity="0.75"/>
      <line x1="36" y1="148" x2="182" y2="93" stroke={G} strokeWidth="1.5" strokeDasharray="6 3" opacity="0.9"/>
      <ellipse cx="110" cy="106" rx="8" ry="22" fill="none" stroke={G} strokeWidth="0.8" strokeDasharray="3 3" opacity="0.45"/>
      <rect x="24" y="140" width="18" height="16" rx="2" fill={G} opacity="0.95"/>
      <text x="178" y="88"  fontSize="8" fontFamily={FG} fill={G} opacity="0.75">2 km</text>
      <text x="44"  y="138" fontSize="8" fontFamily={FG} fill={G} opacity="0.6">24°</text>
    </svg>
  );
}

/* ══ 2. RF_SECTOR ═════════════════════════════════════════════════════ */

function RfSec2D() {
  const ax = 105, ay = 185;
  /* STATIC SNAPSHOT: replace rotating sweep edge with three captured positions
     (−38°, 0°, +38°) — shows the full sweep range at once. */
  return (
    <svg width={SZ} height={H} viewBox={`0 0 ${SZ} ${H}`}>
      <defs>
        <radialGradient id="s-rfs2g" cx="50%" cy="100%" r="80%">
          <stop offset="0%"   stopColor={G} stopOpacity="0.45"/>
          <stop offset="50%"  stopColor={G} stopOpacity="0.18"/>
          <stop offset="100%" stopColor={G} stopOpacity="0.04"/>
        </radialGradient>
      </defs>
      <path d={wedgePath(ax,ay,40,162)} fill={`${G}10`}/>
      <path d={wedgePath(ax,ay,40,110)} fill={`${G}18`}/>
      <path d={wedgePath(ax,ay,40,62)}  fill="url(#s-rfs2g)"/>
      <path d={arcPath(ax,ay,40,162)} fill="none" stroke={G} strokeWidth="1.2" strokeDasharray="6 4" opacity="0.5"/>
      <path d={arcPath(ax,ay,40,110)} fill="none" stroke={G} strokeWidth="0.8" opacity="0.4"/>
      <path d={arcPath(ax,ay,40,62)}  fill="none" stroke={G} strokeWidth="0.8" opacity="0.6"/>
      <line x1={ax} y1={ay} x2={ax+Math.cos((270-40)*Math.PI/180)*162} y2={ay+Math.sin((270-40)*Math.PI/180)*162} stroke={G} strokeWidth="1" opacity="0.7"/>
      <line x1={ax} y1={ay} x2={ax+Math.cos((270+40)*Math.PI/180)*162} y2={ay+Math.sin((270+40)*Math.PI/180)*162} stroke={G} strokeWidth="1" opacity="0.7"/>
      {/* Three static sweep positions */}
      {[-32, 0, 32].map(a => {
        const x2 = ax + Math.cos((270 + a) * Math.PI / 180) * 162;
        const y2 = ay + Math.sin((270 + a) * Math.PI / 180) * 162;
        return <line key={a} x1={ax} y1={ay} x2={x2} y2={y2} stroke={G} strokeWidth="1.5" opacity={a === 0 ? 0.85 : 0.55}/>;
      })}
      <circle cx={ax} cy={ay} r={5} fill={G}/>
      <text x={ax+8}  y={ay-168} fontSize="9" fontFamily={FG} fill={G} opacity="0.8">5,000 m</text>
      <text x={ax+62} y={ay-75}  fontSize="9" fontFamily={FG} fill={G} opacity="0.7">80°</text>
    </svg>
  );
}

function RfSec3D() {
  return (
    <svg width={SZ} height={H} viewBox={`0 0 ${SZ} ${H}`}>
      <defs>
        <linearGradient id="s-rfs3g" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%"   stopColor={G} stopOpacity="0.55"/>
          <stop offset="100%" stopColor={G} stopOpacity="0.05"/>
        </linearGradient>
        <radialGradient id="s-rfs3cap" cx="50%" cy="50%" r="50%">
          <stop offset="0%"   stopColor={G} stopOpacity="0.3"/>
          <stop offset="100%" stopColor={G} stopOpacity="0.05"/>
        </radialGradient>
      </defs>
      <ellipse cx="145" cy="168" rx="68" ry="9" fill={G} opacity="0.06"/>
      <ellipse cx="178" cy="93" rx="11" ry="70" fill="url(#s-rfs3cap)" stroke={G} strokeWidth="1.2" opacity="0.75"/>
      <path d="M 34 148 L 178 23 A 11 70 0 0 1 178 163 Z" fill="url(#s-rfs3g)"/>
      <line x1="34" y1="148" x2="178" y2="23"  stroke={G} strokeWidth="1.2" opacity="0.75"/>
      <line x1="34" y1="148" x2="178" y2="163" stroke={G} strokeWidth="1.2" opacity="0.75"/>
      <line x1="178" y1="23" x2="178" y2="163" stroke={G} strokeWidth="1.5" opacity="0.6"/>
      <ellipse cx="108" cy="98" rx="7"  ry="48" fill="none" stroke={G} strokeWidth="0.7" strokeDasharray="3 3" opacity="0.35"/>
      <ellipse cx="148" cy="95" rx="9"  ry="60" fill="none" stroke={G} strokeWidth="0.7" strokeDasharray="3 3" opacity="0.28"/>
      <line x1="34" y1="148" x2="184" y2="93" stroke={G} strokeWidth="1" strokeDasharray="5 3" opacity="0.6"/>
      <rect x="23" y="140" width="18" height="16" rx="2" fill={G} opacity="0.95"/>
      <text x="105" y="178" textAnchor="middle" fontSize="8" fontFamily={FG} fill={G} opacity="0.6">80° sector · 5 km</text>
    </svg>
  );
}

/* ══ 3. RF_OMNI ═══════════════════════════════════════════════════════ */

function RfOmni2D() {
  const cx = 105, cy = 95;
  /* STATIC SNAPSHOT: show 3 captured pulse rings at staggered radii. */
  return (
    <svg width={SZ} height={H} viewBox={`0 0 ${SZ} ${H}`}>
      <defs>
        <radialGradient id="s-rfo2g" cx="50%" cy="50%" r="50%">
          <stop offset="0%"   stopColor={G} stopOpacity="0.55"/>
          <stop offset="60%"  stopColor={G} stopOpacity="0.18"/>
          <stop offset="100%" stopColor={G} stopOpacity="0"/>
        </radialGradient>
      </defs>
      <circle cx={cx} cy={cy} r={95} fill="url(#s-rfo2g)"/>
      <circle cx={cx} cy={cy} r={95} fill="none" stroke={G} strokeWidth="1.2" strokeDasharray="6 4" opacity="0.45"/>
      <circle cx={cx} cy={cy} r={68} fill="none" stroke={G} strokeWidth="1"   opacity="0.55"/>
      <circle cx={cx} cy={cy} r={42} fill="none" stroke={G} strokeWidth="1"   opacity="0.75"/>
      {/* 3 captured pulse rings (previously animated) */}
      {[30, 55, 82].map((rr, i) => (
        <circle key={i} cx={cx} cy={cy} r={rr} fill="none" stroke={G} strokeWidth="1.8" opacity={0.6 - i * 0.15}/>
      ))}
      <circle cx={cx} cy={cy} r={6}  fill={G}/>
      <circle cx={cx} cy={cy} r={11} fill="none" stroke={G} strokeWidth="1" opacity="0.6"/>
      <text x={cx+44} y={cy+3} fontSize="8" fontFamily={FG} fill={G} opacity="0.7">DEGRADED</text>
      <text x={cx+70} y={cy+3} fontSize="8" fontFamily={FG} fill={G} opacity="0.55">DISRUPTED</text>
      <text x={cx+96} y={cy-4} fontSize="8" fontFamily={FG} fill={G} opacity="0.45">1,500 m</text>
    </svg>
  );
}

function RfOmni3D() {
  const cx = 105, cy = 155, rx = 80, ry = 18, h = 90;
  const apex = cy - h;
  /* STATIC SNAPSHOT: replace rising animated pulse ellipses with 2 captured
     positions along the dome (mid-climb + near-apex). */
  return (
    <svg width={SZ} height={H} viewBox={`0 0 ${SZ} ${H}`}>
      <defs>
        <radialGradient id="s-rfo3g" cx="50%" cy="95%" r="62%">
          <stop offset="0%"   stopColor={G} stopOpacity="0.42"/>
          <stop offset="100%" stopColor={G} stopOpacity="0.04"/>
        </radialGradient>
      </defs>
      <path d={`M ${cx-rx} ${cy} A ${rx} ${ry} 0 0 1 ${cx+rx} ${cy}`}
            fill="none" stroke={G} strokeWidth="0.9" strokeDasharray="3 3" opacity="0.38"/>
      <path d={`M ${cx-rx} ${cy} A ${rx} ${h} 0 0 1 ${cx+rx} ${cy}`}
            fill="url(#s-rfo3g)" stroke={G} strokeWidth="1.5" opacity="0.9"/>
      <path d={`M ${cx-rx} ${cy} A ${rx} ${ry} 0 0 0 ${cx+rx} ${cy}`}
            fill="none" stroke={G} strokeWidth="1.3" opacity="0.78"/>
      {[1/3, 2/3].map((f, i) => {
        const k = Math.sqrt(1 - f*f);
        return (
          <ellipse key={i} cx={cx} cy={cy - h*f} rx={rx*k} ry={ry*k}
            fill="none" stroke={G} strokeWidth="0.9"
            strokeDasharray={i === 0 ? "5 3" : "4 3"} opacity={0.52 - i*0.14}/>
        );
      })}
      <line x1={cx} y1={cy} x2={cx} y2={apex}
            stroke={G} strokeWidth="0.9" strokeDasharray="3 3" opacity="0.42"/>
      {/* Two captured pulse positions */}
      <ellipse cx={cx} cy={cy - h*0.4} rx={rx * Math.sqrt(1 - 0.16)} ry={ry * Math.sqrt(1 - 0.16)}
        fill="none" stroke={G} strokeWidth="1.3" opacity="0.4"/>
      <ellipse cx={cx} cy={cy - h*0.75} rx={rx * Math.sqrt(1 - 0.5625)} ry={ry * Math.sqrt(1 - 0.5625)}
        fill="none" stroke={G} strokeWidth="1.3" opacity="0.25"/>
      <circle cx={cx} cy={cy} r="5"  fill={G}/>
      <circle cx={cx} cy={cy} r="10" fill="none" stroke={G} strokeWidth="0.8" opacity="0.5"/>
      <circle cx={cx} cy={apex} r="3" fill={G} opacity="0.75"/>
      <text x={cx} y="178" textAnchor="middle" fontSize="8" fontFamily={FG} fill={G} opacity="0.6">360° · 1,500 m dome</text>
    </svg>
  );
}

/* ══ 4. GNSS_DENIAL ══════════════════════════════════════════════════ */

function GnssDen2D() {
  const cx = 105, cy = 95;
  return (
    <svg width={SZ} height={H} viewBox={`0 0 ${SZ} ${H}`}>
      <defs>
        <radialGradient id="s-gnss2g" cx="50%" cy="50%" r="50%">
          <stop offset="0%"   stopColor={G} stopOpacity="0.4"/>
          <stop offset="100%" stopColor={G} stopOpacity="0"/>
        </radialGradient>
      </defs>
      <circle cx={cx} cy={cy} r={90} fill="url(#s-gnss2g)"/>
      {/* Rotating dashed ring → static dashed ring */}
      <circle cx={cx} cy={cy} r={90} fill="none" stroke={G} strokeWidth="1.5" strokeDasharray="8 5" opacity="0.6"/>
      <circle cx={cx} cy={cy} r={62} fill="none" stroke={G} strokeWidth="1"   opacity="0.5"/>
      <circle cx={cx} cy={cy} r={36} fill="none" stroke={G} strokeWidth="1.2" opacity="0.7"/>
      <rect x={cx-6} y={cy-8} width={12} height={9} rx="2" fill="none" stroke={G} strokeWidth="1.5"/>
      <line x1={cx-14} y1={cy-4} x2={cx-6}  y2={cy-4} stroke={G} strokeWidth="1.5"/>
      <line x1={cx+6}  y1={cy-4} x2={cx+14} y2={cy-4} stroke={G} strokeWidth="1.5"/>
      <line x1={cx-10} y1={cy+5}  x2={cx+10} y2={cy+18} stroke="#ef4444" strokeWidth="2"/>
      <line x1={cx+10} y1={cy+5}  x2={cx-10} y2={cy+18} stroke="#ef4444" strokeWidth="2"/>
      <text x={cx} y={cy+36} textAnchor="middle" fontSize="9" fontFamily={FG} fill={G} fontWeight="700" opacity="0.9">GNSS DENIED</text>
      <text x={cx} y={cy-96} textAnchor="middle" fontSize="8" fontFamily={FG} fill={G} opacity="0.6">2,000 m</text>
    </svg>
  );
}

function GnssDen3D() {
  const cx = 105, cy = 155, rx = 80, ry = 18, h = 90;
  const apex = cy - h;
  return (
    <svg width={SZ} height={H} viewBox={`0 0 ${SZ} ${H}`}>
      <defs>
        <radialGradient id="s-gnss3g" cx="50%" cy="95%" r="62%">
          <stop offset="0%"   stopColor={G} stopOpacity="0.36"/>
          <stop offset="100%" stopColor={G} stopOpacity="0.04"/>
        </radialGradient>
      </defs>
      <path d={`M ${cx-rx} ${cy} A ${rx} ${ry} 0 0 1 ${cx+rx} ${cy}`}
            fill="none" stroke={G} strokeWidth="0.9" strokeDasharray="3 3" opacity="0.38"/>
      <path d={`M ${cx-rx} ${cy} A ${rx} ${h} 0 0 1 ${cx+rx} ${cy}`}
            fill="url(#s-gnss3g)" stroke={G} strokeWidth="1.5" opacity="0.88"/>
      <path d={`M ${cx-rx} ${cy} A ${rx} ${ry} 0 0 0 ${cx+rx} ${cy}`}
            fill="none" stroke={G} strokeWidth="1.3" opacity="0.78"/>
      {[1/3, 2/3].map((f, i) => {
        const k = Math.sqrt(1 - f*f);
        return (
          <ellipse key={i} cx={cx} cy={cy - h*f} rx={rx*k} ry={ry*k}
            fill="none" stroke={G} strokeWidth="0.9"
            strokeDasharray={i === 0 ? "5 3" : "4 3"} opacity={0.5 - i*0.13}/>
        );
      })}
      <line x1={cx} y1={cy} x2={cx} y2={apex}
            stroke={G} strokeWidth="0.9" strokeDasharray="3 3" opacity="0.4"/>
      <line x1="78"  y1="14" x2={cx - 14} y2={apex + 4} stroke={G} strokeWidth="0.8" strokeDasharray="3 2" opacity="0.45"/>
      <line x1={cx}  y1="8"  x2={cx}      y2={apex}     stroke={G} strokeWidth="0.8" strokeDasharray="3 2" opacity="0.45"/>
      <line x1="132" y1="14" x2={cx + 14} y2={apex + 4} stroke={G} strokeWidth="0.8" strokeDasharray="3 2" opacity="0.45"/>
      <line x1="89"  y1="30" x2="99"  y2="42" stroke="#ef4444" strokeWidth="1.5"/>
      <line x1="99"  y1="30" x2="89"  y2="42" stroke="#ef4444" strokeWidth="1.5"/>
      <circle cx={cx} cy={cy} r="5"  fill={G}/>
      <circle cx={cx} cy={cy} r="10" fill="none" stroke={G} strokeWidth="0.8" opacity="0.5"/>
      <circle cx={cx} cy={apex} r="3" fill={G} opacity="0.75"/>
      <text x={cx} y="178" textAnchor="middle" fontSize="8" fontFamily={FG} fill={G} opacity="0.6">GNSS denial dome · 2,000 m</text>
    </svg>
  );
}

/* ══ 5. C2_DENIAL ════════════════════════════════════════════════════ */

function C2Den2D() {
  const ax = 105, ay = 175;
  return (
    <svg width={SZ} height={H} viewBox={`0 0 ${SZ} ${H}`}>
      <defs>
        <radialGradient id="s-c2d2g" cx="50%" cy="100%" r="70%">
          <stop offset="0%"   stopColor={G} stopOpacity="0.5"/>
          <stop offset="100%" stopColor={G} stopOpacity="0"/>
        </radialGradient>
      </defs>
      <path d={wedgePath(ax,ay,12,155)} fill="url(#s-c2d2g)"/>
      <path d={arcPath(ax,ay,12,155)} fill="none" stroke={G} strokeWidth="1.2" strokeDasharray="6 4" opacity="0.5"/>
      <path d={arcPath(ax,ay,12,110)} fill="none" stroke={G} strokeWidth="1.5" opacity="0.8"/>
      <line x1={ax} y1={ay} x2={ax} y2={ay-158} stroke={G} strokeWidth="1.5" strokeDasharray="5 3"/>
      <rect x={ax-32} y={ay-90} width={64} height={16} rx={3} fill={G} opacity="0.9"/>
      <text x={ax} y={ay-79} textAnchor="middle" fontSize="9" fontFamily={FG} fontWeight="700" fill={BG}>C2 DENIED</text>
      <line x1={ax} y1={ay} x2={ax+Math.cos((270-12)*Math.PI/180)*155} y2={ay+Math.sin((270-12)*Math.PI/180)*155} stroke={G} strokeWidth="0.8" opacity="0.6"/>
      <line x1={ax} y1={ay} x2={ax+Math.cos((270+12)*Math.PI/180)*155} y2={ay+Math.sin((270+12)*Math.PI/180)*155} stroke={G} strokeWidth="0.8" opacity="0.6"/>
      <circle cx={ax} cy={ay} r={5} fill={G}/>
    </svg>
  );
}

function C2Den3D() {
  return (
    <svg width={SZ} height={H} viewBox={`0 0 ${SZ} ${H}`}>
      <defs>
        <linearGradient id="s-c2d3g" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%"   stopColor={G} stopOpacity="0.65"/>
          <stop offset="100%" stopColor={G} stopOpacity="0.05"/>
        </linearGradient>
        <radialGradient id="s-c2d3cap" cx="50%" cy="50%" r="50%">
          <stop offset="0%"   stopColor={G} stopOpacity="0.38"/>
          <stop offset="100%" stopColor={G} stopOpacity="0.05"/>
        </radialGradient>
      </defs>
      <ellipse cx="174" cy="93" rx="13" ry="36" fill="url(#s-c2d3cap)" stroke={G} strokeWidth="1.2" opacity="0.75"/>
      <line x1="36" y1="148" x2="174" y2="57"  stroke={G} strokeWidth="1" opacity="0.7"/>
      <line x1="36" y1="148" x2="174" y2="129" stroke={G} strokeWidth="1" opacity="0.7"/>
      <path d="M 36 148 L 174 57 A 13 36 0 0 1 174 129 Z" fill="url(#s-c2d3g)"/>
      <line x1="36" y1="148" x2="182" y2="93" stroke={G} strokeWidth="1.5" strokeDasharray="6 3"/>
      <circle cx="174" cy="93" r="11" fill="none" stroke={G} strokeWidth="2"/>
      <text x="174" y="97" textAnchor="middle" fontSize="8" fontFamily={FG} fontWeight="700" fill={G}>C2</text>
      <rect x="24" y="140" width="18" height="16" rx="2" fill={G} opacity="0.95"/>
    </svg>
  );
}

/* ══ 6. VIDEO_DENIAL ═════════════════════════════════════════════════ */

function VideoDen2D() {
  const ax = 105, ay = 175;
  return (
    <svg width={SZ} height={H} viewBox={`0 0 ${SZ} ${H}`}>
      <defs>
        <radialGradient id="s-vid2g" cx="50%" cy="100%" r="70%">
          <stop offset="0%"   stopColor={G} stopOpacity="0.5"/>
          <stop offset="100%" stopColor={G} stopOpacity="0"/>
        </radialGradient>
      </defs>
      <path d={wedgePath(ax,ay,12,155)} fill="url(#s-vid2g)"/>
      <path d={arcPath(ax,ay,12,155)} fill="none" stroke={G} strokeWidth="1.2" strokeDasharray="6 4" opacity="0.5"/>
      <path d={arcPath(ax,ay,12,110)} fill="none" stroke={G} strokeWidth="1.5" opacity="0.8"/>
      <line x1={ax} y1={ay} x2={ax} y2={ay-158} stroke={G} strokeWidth="1.5" strokeDasharray="5 3"/>
      <rect x={ax-36} y={ay-90} width={72} height={16} rx={3} fill={G} opacity="0.9"/>
      <text x={ax} y={ay-79} textAnchor="middle" fontSize="9" fontFamily={FG} fontWeight="700" fill={BG}>VIDEO DENIED</text>
      <line x1={ax} y1={ay} x2={ax+Math.cos((270-12)*Math.PI/180)*155} y2={ay+Math.sin((270-12)*Math.PI/180)*155} stroke={G} strokeWidth="0.8" opacity="0.6"/>
      <line x1={ax} y1={ay} x2={ax+Math.cos((270+12)*Math.PI/180)*155} y2={ay+Math.sin((270+12)*Math.PI/180)*155} stroke={G} strokeWidth="0.8" opacity="0.6"/>
      <circle cx={ax} cy={ay} r={5} fill={G}/>
    </svg>
  );
}

function VideoDen3D() {
  return (
    <svg width={SZ} height={H} viewBox={`0 0 ${SZ} ${H}`}>
      <defs>
        <linearGradient id="s-vid3g" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%"   stopColor={G} stopOpacity="0.62"/>
          <stop offset="100%" stopColor={G} stopOpacity="0.05"/>
        </linearGradient>
        <radialGradient id="s-vid3cap" cx="50%" cy="50%" r="50%">
          <stop offset="0%"   stopColor={G} stopOpacity="0.38"/>
          <stop offset="100%" stopColor={G} stopOpacity="0.05"/>
        </radialGradient>
      </defs>
      <ellipse cx="174" cy="93" rx="13" ry="36" fill="url(#s-vid3cap)" stroke={G} strokeWidth="1.2" opacity="0.75"/>
      <line x1="36" y1="148" x2="174" y2="57"  stroke={G} strokeWidth="1" opacity="0.7"/>
      <line x1="36" y1="148" x2="174" y2="129" stroke={G} strokeWidth="1" opacity="0.7"/>
      <path d="M 36 148 L 174 57 A 13 36 0 0 1 174 129 Z" fill="url(#s-vid3g)"/>
      <line x1="36" y1="148" x2="182" y2="93" stroke={G} strokeWidth="1.5" strokeDasharray="6 3"/>
      <rect x="163" y="85" width="14" height="10" rx="2" fill="none" stroke={G} strokeWidth="1.5"/>
      <polygon points="177,87 183,83 183,103 177,100" fill={G} opacity="0.75"/>
      <rect x="24" y="140" width="18" height="16" rx="2" fill={G} opacity="0.95"/>
      <text x="170" y="108" textAnchor="middle" fontSize="7" fontFamily={FG} fill={G} opacity="0.8">BLIND</text>
    </svg>
  );
}

/* ══ 7. RF_COMPOSITE ═════════════════════════════════════════════════ */

function RfComp2D() {
  const cx = 105, cy = 95;
  const bands = [
    { r:92, op:0.45, label:"GNSS" },
    { r:74, op:0.55, label:"5.8G" },
    { r:57, op:0.65, label:"2.4G" },
    { r:40, op:0.75, label:"915M" },
    { r:24, op:0.9,  label:"433M" },
  ];
  /* STATIC SNAPSHOT: rotating sweep → 3 static sweep lines at 12 / 4 / 8 o'clock. */
  return (
    <svg width={SZ} height={H} viewBox={`0 0 ${SZ} ${H}`}>
      {bands.map((b,i) => (
        <React.Fragment key={b.label}>
          <circle cx={cx} cy={cy} r={b.r} fill={`${G}12`} stroke={G} strokeWidth={i===0?"1.2":"1"} opacity={b.op} strokeDasharray={i===0?"6 4":undefined}/>
          <text x={cx+b.r+3} y={cy+3} fontSize="8" fontFamily={FG} fill={G} fontWeight="700" opacity="0.8">{b.label}</text>
        </React.Fragment>
      ))}
      {[0, 120, 240].map(a => {
        const rad = (a - 90) * Math.PI / 180;
        const x2 = cx + Math.cos(rad) * 92;
        const y2 = cy + Math.sin(rad) * 92;
        return <line key={a} x1={cx} y1={cy} x2={x2} y2={y2} stroke={G} strokeWidth="1.5" opacity={a === 0 ? 0.8 : 0.4}/>;
      })}
      <circle cx={cx} cy={cy} r={6} fill={G}/>
      <text x={cx} y={cy+108} textAnchor="middle" fontSize="8" fontFamily={FG} fill={G} opacity="0.6">3,000 m · 360°</text>
    </svg>
  );
}

function RfComp3D() {
  const cx = 105, cy = 155, rx = 80, ry = 18, h = 90;
  const apex = cy - h;
  return (
    <svg width={SZ} height={H} viewBox={`0 0 ${SZ} ${H}`}>
      <defs>
        <radialGradient id="s-comp3g" cx="50%" cy="95%" r="62%">
          <stop offset="0%"   stopColor={G} stopOpacity="0.32"/>
          <stop offset="100%" stopColor={G} stopOpacity="0.04"/>
        </radialGradient>
      </defs>
      <path d={`M ${cx-rx} ${cy} A ${rx} ${ry} 0 0 1 ${cx+rx} ${cy}`}
            fill="none" stroke={G} strokeWidth="0.9" strokeDasharray="3 3" opacity="0.35"/>
      <path d={`M ${cx-rx} ${cy} A ${rx} ${h} 0 0 1 ${cx+rx} ${cy}`}
            fill="url(#s-comp3g)" stroke={G} strokeWidth="1.5" opacity="0.65"/>
      {[0.8, 0.6, 0.4, 0.22].map((f, i) => (
        <path key={i}
          d={`M ${cx - rx*f} ${cy} A ${rx*f} ${h*f} 0 0 1 ${cx + rx*f} ${cy}`}
          fill="none" stroke={G} strokeWidth="1"
          opacity={0.48 + i*0.1} strokeDasharray="4 3"/>
      ))}
      <path d={`M ${cx-rx} ${cy} A ${rx} ${ry} 0 0 0 ${cx+rx} ${cy}`}
            fill="none" stroke={G} strokeWidth="1.3" opacity="0.75"/>
      {(() => {
        const f = 1/3, k = Math.sqrt(1 - f*f);
        return (
          <ellipse cx={cx} cy={cy - h*f} rx={rx*k} ry={ry*k}
            fill="none" stroke={G} strokeWidth="0.8" strokeDasharray="4 3" opacity="0.4"/>
        );
      })()}
      <line x1={cx} y1={cy} x2={cx} y2={apex}
            stroke={G} strokeWidth="0.8" strokeDasharray="3 3" opacity="0.35"/>
      <circle cx={cx} cy={cy} r="5" fill={G}/>
      <circle cx={cx} cy={apex} r="3" fill={G} opacity="0.7"/>
      <text x={cx} y="178" textAnchor="middle" fontSize="8" fontFamily={FG} fill={G} opacity="0.6">5 band layers · 3,000 m</text>
    </svg>
  );
}

/* ══ 8. HPM_PULSE ════════════════════════════════════════════════════ */

function HpmPulse2D() {
  const ax = 105, ay = 175;
  /* STATIC SNAPSHOT: animated pulse arcs → 3 static arcs at successive radii. */
  return (
    <svg width={SZ} height={H} viewBox={`0 0 ${SZ} ${H}`}>
      <defs>
        <radialGradient id="s-hpm2g" cx="50%" cy="100%" r="70%">
          <stop offset="0%"   stopColor={G} stopOpacity="0.75"/>
          <stop offset="55%"  stopColor={G} stopOpacity="0.28"/>
          <stop offset="100%" stopColor={G} stopOpacity="0"/>
        </radialGradient>
      </defs>
      <path d={wedgePath(ax,ay,10,140)} fill="url(#s-hpm2g)"/>
      <path d={arcPath(ax,ay,10,140)} fill="none" stroke={G} strokeWidth="1.2" strokeDasharray="5 4" opacity="0.5"/>
      <line x1={ax} y1={ay} x2={ax+Math.cos((270-10)*Math.PI/180)*140} y2={ay+Math.sin((270-10)*Math.PI/180)*140} stroke={G} strokeWidth="0.8" opacity="0.7"/>
      <line x1={ax} y1={ay} x2={ax+Math.cos((270+10)*Math.PI/180)*140} y2={ay+Math.sin((270+10)*Math.PI/180)*140} stroke={G} strokeWidth="0.8" opacity="0.7"/>
      {/* Three captured pulse arcs */}
      {[40, 80, 120].map((rr, i) => (
        <path key={rr} d={arcPath(ax, ay, 10, rr)} fill="none" stroke={G} strokeWidth={2.5 - i * 0.7} opacity={0.8 - i * 0.22}/>
      ))}
      <circle cx={ax} cy={ay} r={6}  fill={G} opacity="0.9"/>
      <circle cx={ax} cy={ay} r={11} fill="none" stroke={G} strokeWidth="1" opacity="0.5"/>
      <text x={ax} y={ay-144} textAnchor="middle" fontSize="8" fontFamily={FG} fill={G} opacity="0.6">1,000 m · 20°</text>
      <rect x={ax-22} y={ay-64} width={44} height={13} rx={2} fill={G} opacity="0.85"/>
      <text x={ax} y={ay-54} textAnchor="middle" fontSize="8" fontFamily={FG} fontWeight="700" fill={BG}>PULSE</text>
    </svg>
  );
}

function HpmPulse3D() {
  /* STATIC SNAPSHOT: traveling pulse ellipses → 3 captured positions along axis. */
  return (
    <svg width={SZ} height={H} viewBox={`0 0 ${SZ} ${H}`}>
      <defs>
        <linearGradient id="s-hpm3g" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%"   stopColor={G} stopOpacity="0.85"/>
          <stop offset="55%"  stopColor={G} stopOpacity="0.3"/>
          <stop offset="100%" stopColor={G} stopOpacity="0"/>
        </linearGradient>
        <radialGradient id="s-hpm3cap" cx="50%" cy="50%" r="50%">
          <stop offset="0%"   stopColor={G} stopOpacity="0.45"/>
          <stop offset="100%" stopColor={G} stopOpacity="0.06"/>
        </radialGradient>
      </defs>
      <ellipse cx="174" cy="93" rx="8" ry="22" fill="url(#s-hpm3cap)" stroke={G} strokeWidth="1" opacity="0.75"/>
      <line x1="36" y1="148" x2="174" y2="71"  stroke={G} strokeWidth="1" opacity="0.75"/>
      <line x1="36" y1="148" x2="174" y2="115" stroke={G} strokeWidth="1" opacity="0.75"/>
      <path d="M 36 148 L 174 71 A 8 22 0 0 1 174 115 Z" fill="url(#s-hpm3g)"/>
      <line x1="36" y1="148" x2="180" y2="93" stroke={G} strokeWidth="2.2" opacity="0.95"/>
      {/* Three captured pulse rings traveling from emitter to tip */}
      {[0.3, 0.55, 0.8].map((t, i) => {
        const cx = 36 + (174 - 36) * t;
        const cy = 148 + (93 - 148) * t;
        const rx = 2 + 6 * t;
        const ry = 2 + 20 * t;
        return <ellipse key={i} cx={cx} cy={cy} rx={rx} ry={ry}
          fill="none" stroke={G} strokeWidth="1.5" opacity={0.8 - i * 0.2}/>;
      })}
      <rect x="24" y="140" width="18" height="16" rx="2" fill={G} opacity="0.95"/>
      <text x="105" y="174" textAnchor="middle" fontSize="8" fontFamily={FG} fill={G} opacity="0.6">Pulse front · 20° · 1 km</text>
    </svg>
  );
}

/* ══ 9. DEW_BEAM ═════════════════════════════════════════════════════ */

function DewBeam2D() {
  /* STATIC: dew-glow animation removed, beam at full opacity. */
  return (
    <svg width={SZ} height={H} viewBox={`0 0 ${SZ} ${H}`}>
      <line x1="105" y1="168" x2="105" y2="16" stroke={G} strokeWidth="8"   opacity="0.08"/>
      <line x1="105" y1="168" x2="105" y2="16" stroke={G} strokeWidth="1.8"/>
      <circle cx="105" cy="168" r="6" fill={G}/>
      <circle cx="105" cy="168" r="11" fill="none" stroke={G} strokeWidth="1" opacity="0.5"/>
      <circle cx="105" cy="16" r="10" fill="none" stroke={G} strokeWidth="1.5"/>
      <circle cx="105" cy="16" r="5"  fill={G} opacity="0.8"/>
      <rect x="112" y="10" width="46" height="14" rx="3" fill={G} opacity="0.9"/>
      <text x="135" y="20" textAnchor="middle" fontSize="9" fontFamily={FG} fontWeight="700" fill={BG}>DWELL: 3.2s</text>
      <text x="112" y="92" fontSize="8" fontFamily={FG} fill={G} opacity="0.7">2,500 m</text>
      <path d="M 90 168 A 15 15 0 0 0 120 168" fill="none" stroke={G} strokeWidth="0.8" opacity="0.5"/>
      <text x="105" y="182" textAnchor="middle" fontSize="8" fontFamily={FG} fill={G} opacity="0.6">~2°</text>
    </svg>
  );
}

function DewBeam3D() {
  /* STATIC: glow loop removed, impact ring shown as 3 concentric rings. */
  return (
    <svg width={SZ} height={H} viewBox={`0 0 ${SZ} ${H}`}>
      <line x1="35" y1="158" x2="185" y2="28" stroke={G} strokeWidth="10" opacity="0.07"/>
      <line x1="35" y1="158" x2="185" y2="28" stroke={G} strokeWidth="1.8"/>
      <rect x="22" y="150" width="22" height="16" rx="3" fill={G} opacity="0.95"/>
      <circle cx="185" cy="28" r="9"  fill={`${G}20`} stroke={G} strokeWidth="1.5"/>
      <circle cx="185" cy="28" r="4"  fill={G} opacity="0.85"/>
      {/* Three impact ring positions */}
      <circle cx="185" cy="28" r="14" fill="none" stroke={G} strokeWidth="1"   opacity="0.5"/>
      <circle cx="185" cy="28" r="20" fill="none" stroke={G} strokeWidth="0.9" opacity="0.3"/>
      <circle cx="185" cy="28" r="26" fill="none" stroke={G} strokeWidth="0.8" opacity="0.18"/>
      <text x="105" y="100" textAnchor="middle" fontSize="8" fontFamily={FG} fill={G} opacity="0.55"
        style={{ transform:"rotate(-37deg)", transformOrigin:"105px 90px" }}>
        LOS · 2,500 m
      </text>
      <text x="105" y="174" textAnchor="middle" fontSize="8" fontFamily={FG} fill={G} opacity="0.6">Hard-stop on terrain</text>
    </svg>
  );
}

/* ══ Wave family data ═════════════════════════════════════════════════ */

const WAVES: WaveCardProps[] = [
  {
    id:"RF_DIRECTIONAL", name:"Directional RF Jamming", phase:1,
    subsystems:["C2","GNSS","Video"],
    geometry:"Cone / Sector", distribution:"Centerline", behavior:"Hold (primary) · Pulse",
    range:"2,000 m", azimuth:"24°",
    assets:["DroneGun Tactical","DroneGun-02"],
    svg2D:<RfDir2D/>, svg3D:<RfDir3D/>,
  },
  {
    id:"RF_SECTOR", name:"Sector RF Jamming", phase:1,
    subsystems:["C2","GNSS","Video","RF Stack"],
    geometry:"Cone / Sector", distribution:"Layered", behavior:"Static / Sweep",
    range:"5,000 m", azimuth:"80°",
    assets:["Sector Jammer Mast","Vehicle Sector Jammer","Fixed-Site Sector Jammer"],
    svg2D:<RfSec2D/>, svg3D:<RfSec3D/>,
  },
  {
    id:"RF_OMNI", name:"Omni RF Denial Dome", phase:1,
    subsystems:["C2","GNSS","Video"],
    geometry:"Hemisphere", distribution:"Radial", behavior:"Static (primary) · Pulse",
    range:"1,500 m", azimuth:"360° (omni)",
    assets:["Omni RF Shield Node","Perimeter RF Dome Node"],
    svg2D:<RfOmni2D/>, svg3D:<RfOmni3D/>,
  },
  {
    id:"GNSS_DENIAL", name:"GNSS Denial Wave", phase:1,
    subsystems:["GNSS"],
    geometry:"Hemisphere / Cone / Sector", distribution:"Radial / Centerline", behavior:"Static / Hold",
    range:"2,000 m", azimuth:"360° or sector",
    assets:["GNSS Denial Node","DroneGun Tactical (GNSS mode)","Sector Jammer (GNSS mode)"],
    svg2D:<GnssDen2D/>, svg3D:<GnssDen3D/>,
  },
  {
    id:"C2_DENIAL", name:"Control-Link Denial Wave", phase:1,
    subsystems:["C2"],
    geometry:"Inherited (parent jammer)", distribution:"Inherited", behavior:"Inherited",
    range:"Inherited", azimuth:"Inherited",
    assets:["Component of DroneGun Tactical","Component of Sector Jammer Mast","Component of Composite RF Jammer"],
    svg2D:<C2Den2D/>, svg3D:<C2Den3D/>,
    note:"Not a standalone asset — component effect of parent RF jammer. Geometry shown as RF_DIRECTIONAL for illustration.",
  },
  {
    id:"VIDEO_DENIAL", name:"Video / Telemetry Denial Wave", phase:1,
    subsystems:["Video"],
    geometry:"Inherited (parent jammer)", distribution:"Inherited", behavior:"Inherited",
    range:"Inherited", azimuth:"Inherited",
    assets:["Component of DroneGun Tactical","Component of Sector Jammer Mast","Component of Composite RF Jammer"],
    svg2D:<VideoDen2D/>, svg3D:<VideoDen3D/>,
    note:"Not a standalone asset — component effect blinding drone payload. Geometry shown as RF_DIRECTIONAL for illustration.",
  },
  {
    id:"RF_COMPOSITE", name:"Broadband Composite RF Jam", phase:2,
    subsystems:["C2","GNSS","Video","RF Stack"],
    geometry:"Hemisphere / Cone / Sector", distribution:"Layered", behavior:"Static / Hold / Sweep",
    range:"3,000 m", azimuth:"360° or sector",
    assets:["Composite RF Jammer","Broadband RF Jammer","Multi-Band Jammer Node"],
    svg2D:<RfComp2D/>, svg3D:<RfComp3D/>,
  },
  {
    id:"HPM_PULSE", name:"High-Power Microwave Pulse", phase:2,
    subsystems:["RF Stack","Flight Ctrl","Sensors"],
    geometry:"Cone / Beam / Cylinder", distribution:"Centerline / Uniform", behavior:"Pulse only",
    range:"1,000 m", azimuth:"20°",
    assets:["HPM Emitter","Microwave Pulse Turret"],
    svg2D:<HpmPulse2D/>, svg3D:<HpmPulse3D/>,
  },
  {
    id:"DEW_BEAM", name:"Directed-Energy Beam", phase:2,
    subsystems:["Airframe","Optics","Flight Ctrl"],
    geometry:"Beam", distribution:"Centerline", behavior:"Hold only",
    range:"2,500 m", azimuth:"~2° (beam)",
    assets:["DEW Turret","Laser Intercept Unit"],
    svg2D:<DewBeam2D/>, svg3D:<DewBeam3D/>,
  },
];

const CANONICAL = [
  { name:"Radial dome",       geometry:"Hemisphere",  distribution:"Radial",     behavior:"Static" },
  { name:"Directional cone",  geometry:"Cone",         distribution:"Centerline", behavior:"Hold" },
  { name:"Cylindrical field", geometry:"Cylinder",     distribution:"Uniform",    behavior:"Static" },
  { name:"Pulsing field",     geometry:"Inherited",    distribution:"Inherited",  behavior:"Pulse" },
  { name:"Lobed field",       geometry:"Inherited",    distribution:"Lobed",      behavior:"Static / Sweep" },
  { name:"Moving bubble",     geometry:"Sphere",       distribution:"Radial",     behavior:"Moving" },
  { name:"Layered combined",  geometry:"Composite",    distribution:"Layered",    behavior:"Static" },
];

const EQUATIONS = [
  { label:"Geometry test",        eq:"R ≤ R_max  AND  θ ∈ azimuth  AND  φ ∈ elevation" },
  { label:"Distance attenuation", eq:"I(R) = P_peak / (1 + (R / R₀)^α)" },
  { label:"Effective intensity",  eq:"I_eff = I(R) × G(θ,φ) × F_match × F_los × F_weather" },
  { label:"Exposure accum.",      eq:"E(t+dt) = E(t) + I_eff × dt" },
  { label:"Neutralization score", eq:"S = (E × V_em) / Resist  →  S≥16: NEUTRALIZED" },
];

/* ══ Main page ════════════════════════════════════════════════════════ */

export function EWSpecStaticPage() {
  return (
    <div style={{ height:"100%", overflowY:"auto", backgroundColor:"var(--background)", fontFamily:FG }}>
      {/* Page header */}
      <div style={{
        padding:"padding", borderBottom:"1px solid var(--border)",
        backgroundColor:"var(--card)",
        display:"flex", alignItems:"flex-start", justifyContent:"space-between", flexWrap:"wrap", gap:12,
      }}>
        <div>
          <div style={{ fontSize:8, fontFamily:FG, fontWeight:700, letterSpacing:"0.14em", textTransform:"uppercase", color:"var(--muted-foreground)", marginBottom:4 }}>
            Atmos Hydra · Internal Spec · v1 · Figma Reference
          </div>
          <h1 style={{ margin:0, fontSize:24, fontWeight:800, color:"var(--foreground)", letterSpacing:"-0.02em" }}>
            EW Wave Spectrum · Static Reference
          </h1>
          <p style={{ margin:"margin", fontSize:12, color:"var(--muted-foreground)" }}>
            Motion-free snapshot of all 9 wave families. Every ring, arc, sweep and pulse position rendered as a final frame for Figma capture.
          </p>
        </div>
        <div style={{ display:"flex", alignItems:"center", gap:8 }}>
          <span style={{ fontSize:8, fontWeight:700, letterSpacing:"0.12em", textTransform:"uppercase" as const, color:"var(--muted-foreground)", padding:"padding", border:"1px solid var(--border)", borderRadius:6, backgroundColor:"var(--secondary)" }}>
            NO MOTION
          </span>
        </div>
      </div>

      <div style={{ padding:"padding", display:"flex", flexDirection:"column", gap:24 }}>

        {/* Colour note */}
        <div style={{
          border:"1px solid var(--border)", borderRadius:"var(--radius)",
          backgroundColor:"var(--card)", overflow:"hidden",
        }}>
          <div style={{ padding:"padding", borderBottom:"1px solid var(--border)", backgroundColor:"var(--secondary)" }}>
            <span style={{ fontSize:12, fontWeight:700, letterSpacing:"0.1em", textTransform:"uppercase" as const, color:"var(--card-foreground)" }}>
              Map Colour Convention
            </span>
          </div>
          <div style={{ padding:"padding", display:"flex", alignItems:"center", gap:16 }}>
            <div style={{ width:48, height:12, borderRadius:3, backgroundColor:G, boxShadow:`0 0 12px ${G}80`, flexShrink:0 }}/>
            <div>
              <div style={{ fontSize:12, fontWeight:700, color:"var(--foreground)" }}>Tactical Green — all EW wave families</div>
              <div style={{ fontSize:12, color:"var(--muted-foreground)", marginTop:4 }}>
                All 9 families share a unified green (#00E676) for map overlay legibility. Effect type is distinguished by shape — dome, cone, beam, or sector.
              </div>
            </div>
          </div>
        </div>

        {/* Canonical patterns */}
        <div style={{ border:"1px solid var(--border)", borderRadius:"var(--radius)", backgroundColor:"var(--card)", overflow:"hidden" }}>
          <div style={{ padding:"padding", borderBottom:"1px solid var(--border)", backgroundColor:"var(--secondary)" }}>
            <span style={{ fontSize:12, fontWeight:700, letterSpacing:"0.1em", textTransform:"uppercase" as const, color:"var(--card-foreground)" }}>
              Canonical Functional Patterns  ·  Geometry + Distribution + Behavior
            </span>
          </div>
          <div style={{ overflowX:"auto" }}>
            <table style={{ width:"100%", borderCollapse:"collapse", fontFamily:FG }}>
              <thead>
                <tr style={{ backgroundColor:"var(--secondary)" }}>
                  {["Pattern Name","Geometry","Distribution","Behavior"].map(h => (
                    <th key={h} style={{ padding:"padding", textAlign:"left" as const, fontSize:12, fontWeight:700, color:"var(--muted-foreground)", letterSpacing:"0.08em", textTransform:"uppercase" as const, borderBottom:"1px solid var(--border)" }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {CANONICAL.map((row,i) => (
                  <tr key={row.name} style={{ borderBottom: i < CANONICAL.length-1 ? "1px solid var(--border)" : "none" }}>
                    <td style={{ padding:"padding", fontSize:12, fontWeight:600, color:"var(--foreground)" }}>{row.name}</td>
                    <td style={{ padding:"padding", fontSize:12, color:"var(--muted-foreground)", fontFamily:MONO }}>{row.geometry}</td>
                    <td style={{ padding:"padding", fontSize:12, color:"var(--muted-foreground)", fontFamily:MONO }}>{row.distribution}</td>
                    <td style={{ padding:"padding", fontSize:12, color:"var(--muted-foreground)", fontFamily:MONO }}>{row.behavior}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Effect model equations */}
        <div style={{ border:"1px solid var(--border)", borderRadius:"var(--radius)", backgroundColor:"var(--card)", overflow:"hidden" }}>
          <div style={{ padding:"padding", borderBottom:"1px solid var(--border)", backgroundColor:"var(--secondary)" }}>
            <span style={{ fontSize:12, fontWeight:700, letterSpacing:"0.1em", textTransform:"uppercase" as const, color:"var(--card-foreground)" }}>
              Effect Model  ·  Canonical Equations
            </span>
          </div>
          {EQUATIONS.map((eq,i) => (
            <div key={eq.label} style={{
              display:"flex", alignItems:"center", gap:16, padding:"padding",
              borderBottom: i < EQUATIONS.length-1 ? "1px solid var(--border)" : "none",
            }}>
              <div style={{ width:155, flexShrink:0, fontSize:12, fontWeight:600, color:"var(--muted-foreground)" }}>{eq.label}</div>
              <div style={{
                flex:1, fontFamily:MONO, fontSize:12, fontWeight:600, color:"var(--foreground)",
                backgroundColor:"var(--secondary)", padding:"padding", borderRadius:4, letterSpacing:"0.02em",
              }}>{eq.eq}</div>
            </div>
          ))}
        </div>

        {/* Wave family grid — all 9, always visible for Figma capture */}
        <div>
          <div style={{ marginBottom:16 }}>
            <span style={{ fontSize:12, fontWeight:700, letterSpacing:"0.1em", textTransform:"uppercase" as const, color:"var(--muted-foreground)" }}>
              Wave Families · {WAVES.length} families · static
            </span>
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(480px, 1fr))", gap:16 }}>
            {WAVES.map(w => <WaveCard key={w.id} {...w}/>)}
          </div>
        </div>

      </div>
    </div>
  );
}
